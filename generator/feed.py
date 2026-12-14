"""DoomLearning-Feed-Generator: japanische Shorts mit Transkript, Übersetzung und Vokabeln.

Läuft auf dem PC (nicht auf dem Handy):
  1. sucht neue japanische Shorts über die YouTube Data API (Schlüssel aus config.js),
  2. holt deren japanisches Transkript,
  3. zerlegt die Sätze mit MeCab (UniDic) in Wörter, Lesungen und Romaji,
  4. schlägt die Wörter in JMdict nach (Bedeutung, Häufigkeit -> Level A/B/C),
  5. lässt das lokale Modell in Ollama die Sätze übersetzen und die passende Wortbedeutung wählen,
  6. schreibt feed/index.json und feed/v/<id>.json und lädt sie auf Wunsch zu GitHub hoch.

Aufruf:  .venv\\Scripts\\python.exe -X utf8 generator\\feed.py [--neu 40] [--hochladen]
"""
import argparse
import gzip
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path

import fugashi
from youtube_transcript_api import NoTranscriptFound, TranscriptsDisabled, YouTubeTranscriptApi

ROOT = Path(__file__).resolve().parent.parent
DATEN = ROOT / 'generator' / 'daten'
FEED = ROOT / 'feed'
VDIR = FEED / 'v'
STAND = DATEN / 'stand.json'
OLLAMA = 'http://127.0.0.1:11434'
MAX_VIDEOS = 1000

# gleiche Themen wie in app.js
TOPICS = {
    'funny': ['おもしろ動画', '爆笑', 'ドッキリ'],
    'animals': ['猫 かわいい', '犬 かわいい', '動物 癒し'],
    'food': ['日本 グルメ', '簡単レシピ', '屋台 グルメ'],
    'japan': ['日本の日常', '東京 散歩', '日本 旅行'],
    'street': ['街頭インタビュー', 'インタビュー 渋谷'],
    'anime': ['アニメ 名シーン', '声優', 'アニメ あるある'],
    'games': ['ゲーム実況', 'マイクラ', 'スプラトゥーン'],
    'facts': ['雑学', '豆知識', '科学 実験'],
    'music': ['歌ってみた', '弾いてみた', 'J-POP'],
    'sport': ['神プレー', 'サッカー スーパープレー', '野球 好プレー'],
    'learn': ['日本語 勉強', '日本語レッスン', '日本語 会話'],
    'life': ['ライフハック', '便利グッズ', '100均'],
}
ORDERS = ['relevance', 'viewCount', 'date']


def log(*a):
    print(*a, flush=True)


# ---------- Kana & Romaji ----------
KANJI = re.compile(r'[㐀-䶿一-鿿々〆ヶ]')
JA = re.compile(r'[぀-ヿ㐀-䶿一-鿿]')
ROMA = dict(zip(
    'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわゐゑをん'
    'がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽぁぃぅぇぉゃゅょゎゔ',
    'a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho '
    'ma mi mu me mo ya yu yo ra ri ru re ro wa i e o n ga gi gu ge go za ji zu ze zo da ji zu de do '
    'ba bi bu be bo pa pi pu pe po a i u e o ya yu yo wa vu'.split()))
MACRON = dict(zip('aiueo', 'āīūēō'))


def hira(s):
    return ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in s or '')


def romaji(kana):
    s, out, i = hira(kana), '', 0
    while i < len(s):
        c, nx = s[i], s[i + 1] if i + 1 < len(s) else ''
        if c == 'っ':
            r = romaji(s[i + 1:i + 3])[:1]
            out += 't' if r == 'c' else (r if r.isalpha() and r not in 'aiueon' else '')
        elif c == 'ん':
            out += "n'" if nx and romaji(nx)[:1] in tuple('aiueoy') else 'n'
        elif c == 'ー':
            out = out[:-1] + MACRON[out[-1]] if out and out[-1] in MACRON else out
        elif c in ROMA:
            r = ROMA[c]
            if nx in 'ゃゅょ' and nx and r.endswith('i') and len(r) > 1:
                r = (r[:-1] if r[:-1] in ('sh', 'ch', 'j') else r[:-1] + 'y') + ROMA[nx][1]
                i += 1
            elif nx in 'ぁぃぅぇぉ' and nx and c not in 'ぁぃぅぇぉゃゅょ':
                r = ('w' if c == 'う' else r[:-1]) + ROMA[nx]
                i += 1
            out += r
        else:
            out += c
        i += 1
    return out


def ruby(surface, reading):
    """Furigana nur über den Kanji: '{食|た}べる'."""
    if not KANJI.search(surface) or not reading:
        return surface
    s, r = surface, hira(reading)
    pre = suf = ''
    while s and r and not KANJI.match(s[-1]) and hira(s[-1]) == r[-1]:
        suf, s, r = s[-1] + suf, s[:-1], r[:-1]
    while s and r and not KANJI.match(s[0]) and hira(s[0]) == r[0]:
        pre, s, r = pre + s[0], s[1:], r[1:]
    if not s or not r:
        return surface
    return f'{pre}{{{s}|{r}}}{suf}'


# ---------- Wörterbuch ----------
class Woerterbuch:
    def __init__(self):
        pfad = DATEN / 'jmdict.json.gz'
        if not pfad.exists():
            subprocess.run([sys.executable, '-X', 'utf8', str(ROOT / 'generator' / 'jmdict_bauen.py'),
                            str(DATEN / 'JMdict.gz'), str(pfad)], check=True)
        with gzip.open(pfad, 'rt', encoding='utf-8') as f:
            d = json.load(f)
        self.e, self.i = d['e'], d['i']

    def suche(self, *keys, lesung=''):
        for k in keys:
            ids = self.i.get(k) if k else None
            if ids:
                best = min(ids, key=lambda n: (lesung not in self.e[n][1], not self.e[n][3], self.e[n][2]))
                return best, self.e[best]
        return None, None


def level(rang):
    return 'A' if rang <= 6 else 'B' if rang <= 20 else 'C'


STOP = {'する', '為る', 'いる', '居る', 'ある', '有る', 'なる', '成る', 'こと', '事', 'もの', '物', 'とこ', '所',
        'ところ', 'よう', '様', 'の', 'ん', 'そう', 'わけ', '訳', 'はず', 'ため', '為', 'これ', 'それ', 'あれ',
        'ここ', 'そこ', 'あそこ', 'どれ', 'ない', '無い', 'いう', 'おく', 'しまう', 'くれる', 'もらう', 'あげる', 'うん', 'ええ', 'えー', 'あー', 'はい', 'おー', 'まあ', 'ちゃん', 'さん'}


def ist_inhaltswort(f, vorher):
    if f.pos1 == '名詞':
        return f.pos2 == '普通名詞'
    if f.pos1 == '動詞':  # 見る/来る/行く zählen nur als Hauptverb, nicht nach 〜て (食べてみる)
        return f.pos2 == '一般' or (f.pos2 == '非自立可能' and vorher not in ('て', 'で'))
    return f.pos1 in ('形容詞', '形状詞', '副詞')


# ---------- Transkript -> Zeilen ----------
def zeilen_aus(snips):
    """Schnipsel zu Sätzen zusammenfügen; jedes Zeichen bekommt eine geschätzte Sprechzeit."""
    roh = []
    for s in snips:
        t = re.sub(r'\[[^\]]*\]|\([^)]*\)|（[^）]*）', '', s.text).replace('\n', ' ').strip()
        if t:
            roh.append((t, s.start, s.start + s.duration))
    zeichen = []  # (zeichen, zeit, pause_davor)
    for i, (t, a, e) in enumerate(roh):
        ende = min(e, roh[i + 1][1]) if i + 1 < len(roh) and roh[i + 1][1] > a else e
        pause = i > 0 and a - roh[i - 1][2] > 1.2
        for k, c in enumerate(t):
            zeichen.append((c, a + (ende - a) * k / len(t), pause and k == 0))
    out, buf = [], []

    def flush():
        nonlocal buf
        t = ''.join(c for c, _, _ in buf).strip(' 　')
        if t and JA.search(t):
            out.append({'s': round(buf[0][1], 2), 'ja': t})
        buf = []

    for z in zeichen:
        if z[2] and buf:
            flush()
        buf.append(z)
        if z[0] in '。！？!?':
            flush()
        elif len(buf) > 30:
            text = ''.join(c for c, _, _ in buf)
            m = max(text.rfind('、', 0, 30), text.rfind(' ', 0, 30))
            if m > 8:
                rest, buf = buf[m + 1:], buf[:m + 1]
                flush()
                buf = rest
            elif len(buf) > 48:
                flush()
    flush()
    letzte = roh[-1][2] if roh else 0
    for i, z in enumerate(out):
        z['e'] = round(out[i + 1]['s'] if i + 1 < len(out) else max(letzte, z['s'] + 1), 2)
    return out


# ---------- YouTube ----------
def youtube_schluessel():
    k = os.environ.get('YOUTUBE_API_KEY', '')
    if not k:
        cfg = ROOT / 'config.js'
        m = re.search(r"youtubeKey\s*:\s*['\"]([^'\"]+)['\"]", cfg.read_text(encoding='utf-8')) if cfg.exists() else None
        k = m.group(1) if m else ''
    if not k:
        sys.exit('Kein YouTube-Schlüssel: config.js anlegen oder YOUTUBE_API_KEY setzen.')
    return k


def yt(key, pfad, **params):
    params['key'] = key
    url = 'https://www.googleapis.com/youtube/v3/' + pfad + '?' + urllib.parse.urlencode(params)
    try:
        with urllib.request.urlopen(url, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:  # Meldung ohne URL ausgeben (enthält den Schlüssel)
        try:
            msg = json.load(e)['error']['message']
        except Exception:
            msg = e.reason
        raise RuntimeError(f'YouTube API {e.code}: {msg}') from None


def iso_sek(d):
    m = re.match(r'P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?', d or '')
    if not m:
        return 9999
    t, h, mi, s = (int(x or 0) for x in m.groups())
    return t * 86400 + h * 3600 + mi * 60 + s


def kandidaten(key, stand, bekannt, thema):
    """Eine Suchseite für ein Thema holen und auf hochkante, einbettbare Shorts filtern."""
    qi = stand['q'].get(thema, 0)
    q = TOPICS[thema][qi % len(TOPICS[thema])]
    order = ORDERS[(qi // len(TOPICS[thema])) % len(ORDERS)]
    stand['q'][thema] = qi + 1
    sk = f'{q}|{order}'
    p = dict(part='snippet', type='video', maxResults=50, q=q + ' #shorts', relevanceLanguage='ja',
             regionCode='JP', videoDuration='short', videoEmbeddable='true', safeSearch='moderate', order=order)
    if stand['seiten'].get(sk):
        p['pageToken'] = stand['seiten'][sk]
    r = yt(key, 'search', **p)
    stand['seiten'][sk] = r.get('nextPageToken', '')
    ids = [it['id']['videoId'] for it in r.get('items', []) if it['id'].get('videoId')]
    ids = [i for i in ids if i not in bekannt]
    if not ids:
        return []
    d = yt(key, 'videos', part='snippet,contentDetails,player,status', id=','.join(ids), maxHeight=1280)
    out = []
    for v in d.get('items', []):
        pl, st = v.get('player', {}), v.get('status', {})
        w, h = int(pl.get('embedWidth') or 0), int(pl.get('embedHeight') or 0)
        if not st.get('embeddable') or (w and h and w > h) or iso_sek(v['contentDetails'].get('duration')) > 185:
            continue
        ton = v['snippet'].get('defaultAudioLanguage', '')
        if ton and not ton.startswith('ja'):
            continue
        out.append({'id': v['id'], 't': v['snippet']['title'], 'c': v['snippet']['channelTitle'], 'th': thema,
                    'dur': iso_sek(v['contentDetails'].get('duration')),
                    'cc': v['contentDetails'].get('caption') == 'true'})
    log(f'  Suche „{q}“ ({order}): {len(ids)} neu, {len(out)} passende')
    out.sort(key=lambda v: not v['cc'])   # mit echten Untertiteln zuerst
    return out


def transkript(api, vid):
    try:
        tl = api.list(vid)
    except TranscriptsDisabled:
        return None
    for finde in (tl.find_manually_created_transcript, tl.find_generated_transcript):
        try:
            tr = finde(['ja'])
        except NoTranscriptFound:
            continue
        return tr.fetch().snippets   # Sperren (IpBlocked …) gehen nach oben
    return None


# ---------- lokales Modell ----------
SYSTEM = (
    'You are a Japanese teacher for German-speaking learners. You receive the title and the numbered '
    'sentences of an auto-generated transcript of a short Japanese video (it may contain dialect, slang, '
    'filler words or speech-recognition errors), plus a numbered list of words from it with dictionary meanings.\n'
    'Return JSON:\n'
    '"titel": natural German translation of the title (without hashtags).\n'
    '"saetze": one object per sentence {"nr": its number, "de": natural, idiomatic German translation}. Translate '
    'EVERY sentence, use the surrounding sentences for context; if a sentence is a fragment, translate the fragment.\n'
    '"woerter": one object per listed word: "nr" = its number; "bedeutung" = short German meaning (1-4 words) '
    'exactly as the word is used in this video; "ok" = false if the word is a recognition error, a name, or '
    'does not make sense here, else true; "stufe" = how early a learner needs this word: "A" = beginner '
    '(JLPT N5/N4, everyday basics like 猫, 食べる, 今日), "B" = intermediate (N3/N2), "C" = advanced (N1, rare, '
    'slang or dialect); "hinweis" = very short German note only if the word is slang, dialect (e.g. Kansai-ben) '
    'or used in a special way, else "".'
)
SCHEMA = {
    'type': 'object',
    'properties': {
        'titel': {'type': 'string'},
        'saetze': {'type': 'array', 'items': {'type': 'object', 'properties': {
            'nr': {'type': 'integer'}, 'de': {'type': 'string'}}, 'required': ['nr', 'de']}},
        'woerter': {'type': 'array', 'items': {'type': 'object', 'properties': {
            'nr': {'type': 'integer'}, 'bedeutung': {'type': 'string'}, 'ok': {'type': 'boolean'},
            'stufe': {'type': 'string', 'enum': ['A', 'B', 'C']}, 'hinweis': {'type': 'string'}},
            'required': ['nr', 'bedeutung', 'ok', 'stufe', 'hinweis']}},
    },
    'required': ['titel', 'saetze', 'woerter'],
}


def ollama_bereit(modell):
    for versuch in range(2):
        try:
            with urllib.request.urlopen(OLLAMA + '/api/tags', timeout=5) as r:
                namen = [m['name'] for m in json.load(r)['models']]
            if modell not in namen:
                sys.exit(f'Modell {modell} fehlt in Ollama. Laden mit:  ollama pull {modell}')
            return
        except urllib.error.URLError:
            if versuch == 0:
                log('Ollama läuft nicht, starte es …')
                subprocess.run(['ollama', 'list'], capture_output=True)
                time.sleep(3)
    sys.exit('Ollama ist nicht erreichbar.')


def frag_modell(modell, titel, zeilen, woerter, temperatur=0.2):
    text = (f'Titel: {titel}\n\nSätze:\n' + '\n'.join(f'{i}: {z["ja"]}' for i, z in enumerate(zeilen)) +
            '\n\nWörter:\n' + '\n'.join(f'{i}: {w["w"]} ({w["r"]}) – Wörterbuch: {"; ".join(w["_de"][:4]) or "; ".join(w["_en"][:3])}'
                                       for i, w in enumerate(woerter)))
    body = {'model': modell, 'stream': False, 'think': False, 'format': SCHEMA, 'keep_alive': '15m',
            'options': {'temperature': temperatur, 'num_ctx': 8192, 'num_predict': 4096},
            'messages': [{'role': 'system', 'content': SYSTEM}, {'role': 'user', 'content': text}]}
    req = urllib.request.Request(OLLAMA + '/api/chat', json.dumps(body).encode(), {'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=900) as r:
        return json.loads(json.load(r)['message']['content'])


# ---------- ein Video verarbeiten ----------
def verarbeite(meta, snips, tagger, wb, modell):
    zeilen = zeilen_aus(snips)
    ja_zeichen = sum(len(JA.findall(z['ja'])) for z in zeilen)
    if len(zeilen) < 2 or ja_zeichen < 20:
        return None, 'zu wenig japanischer Text'

    woerter, nach_eintrag = [], {}
    for zi, z in enumerate(zeilen):
        toks, ro, vor, vorher = [], [], '', ''
        for w in tagger(z['ja']):
            f = w.feature
            lesung = hira(f.kana) if f.kana and f.kana != '*' else ''
            vi = None
            if ist_inhaltswort(f, vorher) and f.orthBase not in STOP and f.lemma not in STOP and lesung:
                lemma = (f.lemma or '').split('-')[0]
                nr, e = wb.suche(f.orthBase, lemma, hira(f.kanaBase), lesung=hira(f.kanaBase))
                if e is not None and (e[3] or e[4]):
                    if nr not in nach_eintrag:
                        nach_eintrag[nr] = len(woerter)
                        basis = f.orthBase if f.orthBase and f.orthBase != '*' else w.surface
                        # Kanji-Wort: Standardlesung aus JMdict (言う -> いう, auch wenn ゆう gesprochen)
                        r = e[1][0] if basis in e[0] and e[1] else hira(f.kanaBase)
                        woerter.append({'w': basis, 'r': r, 'ro': romaji(r), 'lv': level(e[2]),
                                        'rang': e[2], 'l': zi, 'n': 0, '_de': e[3], '_en': e[4]})
                    vi = nach_eintrag[nr]
                    woerter[vi]['n'] += 1
            toks.append([ruby(w.surface, lesung)] + ([vi] if vi is not None else []))
            # Romaji: Endungen ans vorige Wort hängen, Partikel は/へ/を wie gesprochen
            kana = lesung or w.surface
            anhaengen = ro and (f.pos1 in ('接尾辞', '補助記号') or (f.pos1 == '助動詞' and vor in ('動詞', '形容詞', '助動詞'))
                                or (f.pos1 == '助詞' and f.pos2 == '接続助詞' and w.surface in ('て', 'で')))
            if anhaengen and ro[-1][1] is None:
                ro[-1][0] += kana
            elif f.pos1 == '助詞' and w.surface in ('は', 'へ', 'を'):
                ro.append(['', {'は': 'wa', 'へ': 'e', 'を': 'o'}[w.surface]])
            else:
                ro.append([kana, None])
            vor, vorher = f.pos1, w.surface
        z['t'] = toks
        z['ro'] = ' '.join(fest or romaji(k) for k, fest in ro).replace(' 。', '。').replace(' 、', '、')

    if len(woerter) < 3:
        return None, 'zu wenige Lernwörter'

    # Auswahl fürs Modell: alle Wörter, aber höchstens 18 (häufigste zuerst)
    wahl = sorted(range(len(woerter)), key=lambda i: (woerter[i]['rang'], -woerter[i]['n']))[:18]
    gefragt = [woerter[i] for i in wahl]
    res, de = None, {}
    for temp in (0.2, 0.5):
        try:
            res = frag_modell(modell, meta['t'], zeilen, gefragt, temp)
        except Exception as e:
            log(f'    Modell-Fehler: {e}')
            res = None
        de = {a['nr']: a['de'].strip() for a in (res or {}).get('saetze') or []
              if isinstance(a.get('nr'), int) and isinstance(a.get('de'), str) and a['de'].strip()}
        if len([i for i in range(len(zeilen)) if i in de]) >= len(zeilen) * 0.9:
            break
        log('    Übersetzung unvollständig, zweiter Versuch …')
    if not res:
        return None, 'Modell hat nicht geantwortet'
    for i, z in enumerate(zeilen):
        z['de'] = de.get(i, '')

    behalten = {}
    for a in res.get('woerter') or []:
        n = a.get('nr')
        if isinstance(n, int) and 0 <= n < len(gefragt) and a.get('ok') and a.get('bedeutung', '').strip():
            behalten[wahl[n]] = a
    vocab, neu_index = [], {}
    for alt in sorted(behalten, key=lambda i: woerter[i]['l']):
        w, a = woerter[alt], behalten[alt]
        neu_index[alt] = len(vocab)
        lv = a.get('stufe') if a.get('stufe') in ('A', 'B', 'C') else w['lv']
        v = {'w': w['w'], 'r': w['r'], 'ro': w['ro'], 'de': a['bedeutung'].strip(), 'lv': lv, 'l': w['l']}
        if a.get('hinweis', '').strip():
            v['h'] = a['hinweis'].strip()
        vocab.append(v)
    if len(vocab) < 3:
        return None, 'zu wenige brauchbare Wörter'
    for z in zeilen:
        z['t'] = [[t[0], neu_index[t[1]]] if len(t) > 1 and t[1] in neu_index else [t[0]] for t in z['t']]
        del z['ja']
    daten = dict(meta, tde=(res.get('titel') or '').strip(), lines=zeilen, vocab=vocab)
    return daten, None


# ---------- Ablauf ----------
def lade_json(p, leer):
    try:
        return json.loads(p.read_text(encoding='utf-8'))
    except (FileNotFoundError, json.JSONDecodeError):
        return leer


def hochladen(anzahl):
    git = lambda *a: subprocess.run(['git', '-C', str(ROOT), *a], capture_output=True, text=True)
    git('add', 'feed')
    if not git('diff', '--cached', '--quiet').returncode:
        log('Nichts Neues zum Hochladen.')
        return
    r = git('commit', '-m', f'Feed: +{anzahl} Shorts ({date.today().isoformat()})')
    if r.returncode:
        log('git commit fehlgeschlagen:', r.stderr.strip())
        return
    r = git('push')
    log('Hochgeladen zu GitHub.' if r.returncode == 0 else 'git push fehlgeschlagen: ' + r.stderr.strip())


def main():
    ap = argparse.ArgumentParser(description='Shorts mit Transkript, Übersetzung und Vokabeln vorbereiten.')
    ap.add_argument('--neu', type=int, default=40, help='so viele neue Shorts verarbeiten (Standard 40)')
    ap.add_argument('--suchen', type=int, default=20, help='höchstens so viele Suchanfragen (je 100 Quota-Einheiten)')
    ap.add_argument('--abrufe', type=int, default=150, help='höchstens so viele Transkript-Abfragen (Schutz vor YouTube-Sperre)')
    ap.add_argument('--modell', default='qwen3.5:9b', help='Ollama-Modell (Standard qwen3.5:9b)')
    ap.add_argument('--themen', default=','.join(TOPICS), help='Themen, durch Komma getrennt')
    ap.add_argument('--ids', default='', help='nur diese Video-IDs verarbeiten (zum Testen)')
    ap.add_argument('--hochladen', action='store_true', help='Ergebnis per git zu GitHub hochladen')
    args = ap.parse_args()

    VDIR.mkdir(parents=True, exist_ok=True)
    stand = lade_json(STAND, {})
    stand.setdefault('q', {}), stand.setdefault('seiten', {}), stand.setdefault('ohne', [])
    index = lade_json(FEED / 'index.json', {'v': []})
    bekannt = {v['id'] for v in index['v']} | set(stand['ohne'])

    ollama_bereit(args.modell)
    log('Lade Wörterbuch …')
    wb, tagger, api = Woerterbuch(), fugashi.Tagger(), YouTubeTranscriptApi()
    key = youtube_schluessel()
    themen = [t for t in args.themen.split(',') if t in TOPICS]

    if args.ids:
        d = yt(key, 'videos', part='snippet,contentDetails', id=args.ids)
        warteschlange = [{'id': v['id'], 't': v['snippet']['title'], 'c': v['snippet']['channelTitle'], 'th': 'japan',
                          'dur': iso_sek(v['contentDetails'].get('duration'))} for v in d.get('items', [])]
    else:
        warteschlange = []
    neu, suchen, ti, t0, abrufe = 0, 0, 0, time.time(), 0
    while neu < args.neu:
        if abrufe >= args.abrufe:
            log(f'{abrufe} Transkript-Abfragen erreicht, Pause bis zum nächsten Lauf (Schutz vor YouTube-Sperre).')
            break
        if not warteschlange:
            if args.ids or suchen >= args.suchen:
                break
            thema = themen[ti % len(themen)]
            ti += 1
            suchen += 1
            try:
                warteschlange = kandidaten(key, stand, bekannt, thema)
            except RuntimeError as e:
                log(e)
                break
            continue
        meta = warteschlange.pop(0)
        abrufe += 1
        try:
            snips = transkript(api, meta['id'])
        except Exception as e:
            name = type(e).__name__
            if 'Blocked' in name or 'TooMany' in name or 'Captcha' in name:
                log('YouTube sperrt gerade Transkript-Abrufe von diesem Anschluss (meist für einige Stunden). '
                    'Abbruch, der nächste Lauf macht weiter.')
                break
            log(f'    Transkript-Fehler ({name}), übersprungen')
            snips = None
        bekannt.add(meta['id'])
        time.sleep(2.0)
        if not snips:
            stand['ohne'].append(meta['id'])
            continue
        log(f'[{neu + 1}/{args.neu}] {meta["id"]}  {meta["t"][:50]}')
        t = time.time()
        daten, grund = verarbeite(meta, snips, tagger, wb, args.modell)
        if not daten:
            log(f'    übersprungen: {grund}')
            stand['ohne'].append(meta['id'])
            continue
        (VDIR / f'{meta["id"]}.json').write_text(json.dumps(daten, ensure_ascii=False, separators=(',', ':')),
                                                 encoding='utf-8')
        lv = {k: sum(1 for v in daten['vocab'] if v['lv'] == k) for k in 'ABC'}
        index['v'] = [v for v in index['v'] if v['id'] != meta['id']]
        index['v'].insert(0, {'id': meta['id'], 't': meta['t'], 'tde': daten['tde'], 'c': meta['c'], 'th': meta['th'],
                              'dur': meta['dur'], 'lv': lv, 'd': date.today().isoformat()})
        neu += 1
        log(f'    {len(daten["lines"])} Sätze, Wörter A/B/C: {lv["A"]}/{lv["B"]}/{lv["C"]}  ({time.time() - t:.0f} s)')
        if neu % 5 == 0:  # Zwischenstand sichern
            (FEED / 'index.json').write_text(json.dumps(index, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

    for alt in index['v'][MAX_VIDEOS:]:
        (VDIR / f'{alt["id"]}.json').unlink(missing_ok=True)
    index['v'] = index['v'][:MAX_VIDEOS]
    index['stand'] = date.today().isoformat()
    stand['ohne'] = stand['ohne'][-5000:]
    (FEED / 'index.json').write_text(json.dumps(index, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    STAND.write_text(json.dumps(stand, ensure_ascii=False), encoding='utf-8')
    log(f'Fertig: {neu} neue Shorts, {len(index["v"])} insgesamt, {suchen} Suchanfragen, {time.time() - t0:.0f} s.')
    if args.hochladen and neu:
        hochladen(neu)


if __name__ == '__main__':
    main()
