/* DoomLearning – japanische Shorts + Vokabel-Overlay */
{
'use strict';

/* ---------- Helfer ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const decode = s => { const t = document.createElement('textarea'); t.innerHTML = s || ''; return t.value; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => fmt(new Date());
const LS = {
  get(k, d) { try { const v = localStorage.getItem('dl.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('dl.' + k, JSON.stringify(v)); } catch (e) { /* voll oder gesperrt */ } }
};
const RUBY = /\{([^|}]+)\|([^}]+)\}/g, KANJI = /[\u3400-\u9fff々〆ヶ]/;
function rubyHTML(s) {
  let out = '', last = 0, m; s = String(s || ''); RUBY.lastIndex = 0;
  while ((m = RUBY.exec(s))) { out += esc(s.slice(last, m.index)) + `<ruby>${esc(m[1])}<rt>${esc(m[2])}</rt></ruby>`; last = RUBY.lastIndex; }
  return out + esc(s.slice(last));
}
const plainJA = s => String(s || '').replace(RUBY, '$1');
const MIN = 60e3, DAY = 864e5;
const IV = [3 * MIN, 20 * MIN, DAY, 3 * DAY, 7 * DAY, 16 * DAY, 35 * DAY]; // Leitner-Abstände je Box

const sv = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  sound: sv('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
  mute: sv('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>'),
  eye: sv('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  eyeOff: sv('<path d="m3 3 18 18M10.6 5.1Q11.3 5 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
  chart: sv('<path d="M4 20V11M10 20V4M16 20v-6M21 20H3"/>'),
  gear: sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  down: sv('<path d="m6 9 6 6 6-6"/>'),
  flame: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2s5.5 4.6 5.5 10.2a5.5 5.5 0 0 1-11 0c0-2.4 1-4.2 2.2-5.5.2 1.7 1 2.8 2 3.3C10.6 6.6 11.2 4 12 2z"/></svg>',
  close: sv('<path d="M18 6 6 18M6 6l12 12"/>'),
  replay: sv('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="m10 9 5 3-5 3z"/>')
};

/* ---------- Zustand ---------- */
const DEF = {
  onboarded: false, key: '', links: '', topics: ['funny', 'animals', 'food', 'japan', 'street'],
  decks: ['hira', 'shorts', 'phrases', 'food', 'nature'], romaji: true, furi: true, reveal: 4, quiz: 5,
  perDay: 15, speak: false, pos: 'bottom', cc: false, safe: 'moderate', hide: false, muted: false,
  level: 'A', subs: 'both', v: 2
};
const S = Object.assign({}, DEF, LS.get('settings', {}));
if (S.v !== 2) { S.cc = false; S.v = 2; LS.set('settings', S); }   // eigene Untertitel statt YouTube-Untertitel
const P = LS.get('progress', {});               // Karten-ID → {b: Box, d: fällig, s: gesehen, c: richtig, w: falsch, t: zuletzt}
const ST = Object.assign({ days: [], nd: '', nn: 0, qr: 0, qw: 0 }, LS.get('stats', {}));
const CFG_KEY = (window.DL_CONFIG && window.DL_CONFIG.youtubeKey) || '';   // optional aus config.js
const apiKey = () => S.key || CFG_KEY;
const saveS = () => LS.set('settings', S), saveP = () => LS.set('progress', P), saveST = () => LS.set('stats', ST);

const DECKS = window.DL_DECKS || [];
const CARDS = {};
for (const d of DECKS) d.cards = d.items.map(raw => {
  const [jp, kana, ro, de, ex, exRo, exDe] = raw.split('|');
  const c = { id: d.id + ':' + jp, deck: d.id, kind: d.kind, jp, kana, ro, de, ex, exRo, exDe };
  CARDS[c.id] = c; return c;
});

/* Wörter aus Videos: eigener Stapel, gespeichert sobald einmal gesehen */
const LV = { A: 'Anfänger', B: 'Mittelstufe', C: 'Fortgeschritten' }, LVN = { A: 0, B: 1, C: 2 };
const LVJ = { A: 'N5–N4', B: 'N3–N2', C: 'N1' }, JL2LV = { 5: 'A', 4: 'A', 3: 'B', 2: 'B', 1: 'C' };
const VDECK = { id: 'video', name: 'Aus Videos', kind: 'word', cards: [] };
const VC = LS.get('vcards', {});
const VF = ['jp', 'kana', 'ro', 'de', 'ex', 'exM', 'exRo', 'exDe', 'lv', 'jl', 'h'];
function vCard(id, f) { const c = CARDS[id] || (CARDS[id] = { id, deck: 'video', kind: 'word' }); return Object.assign(c, f); }
function vKeep(c) {
  VC[c.id] = Object.fromEntries(VF.map(k => [k, c[k] || '']));
  LS.set('vcards', VC);
  if (!VDECK.cards.includes(c)) VDECK.cards.push(c);
}
for (const id in VC) VDECK.cards.push(vCard(id, VC[id]));
function lineOf(vd, li) {        // Satz aus dem Video als Beispiel auf der Karte
  const l = vd.lines[li] || { t: [] }, ex = l.t.map(t => t[0]).join('');
  return { ex: plainJA(ex), exM: ex, exRo: l.ro || '', exDe: l.de || '', ls: l.s || 0, src: vd.id };
}
function vcardFrom(vd, k, li) {   // Lernwort: Bedeutung im Zusammenhang (vom KI-Modell)
  const v = vd.vocab[k];
  return vCard('v:' + v.w + '|' + v.r, Object.assign({
    jp: v.w, kana: KANJI.test(v.w) ? v.r : '', ro: v.ro, de: v.de, lv: v.lv, jl: v.jl || 0, h: v.h || ''
  }, lineOf(vd, li ?? v.l)));
}
function dcardFrom(vd, d, li) {   // beliebiges Wort: Bedeutungen aus dem Wörterbuch
  const k = vd.vocab.findIndex(v => v.d === d);
  if (k >= 0) return vcardFrom(vd, k, li);
  const [w, r, ro, de, jl, lv] = vd.wl[d], id = 'v:' + w + '|' + r;
  if (CARDS[id] && CARDS[id].de) return vCard(id, lineOf(vd, li));   // schon bekannt: Bedeutung behalten
  return vCard(id, Object.assign({ jp: w, kana: KANJI.test(w) ? r : '', ro, de, lv: JL2LV[jl] || lv || '', jl: jl || 0, h: '' }, lineOf(vd, li)));
}
const deckOf = c => c.deck === 'video' ? VDECK : DECKS.find(d => d.id === c.deck);

const TOPICS = [
  { id: 'funny', de: 'Lustig', q: ['おもしろ動画', '爆笑', 'ドッキリ'] },
  { id: 'animals', de: 'Tiere', q: ['猫 かわいい', '犬 かわいい', '動物 癒し'] },
  { id: 'food', de: 'Essen', q: ['日本 グルメ', '簡単レシピ', '屋台 グルメ'] },
  { id: 'japan', de: 'Japan-Alltag', q: ['日本の日常', '東京 散歩', '日本 旅行'] },
  { id: 'street', de: 'Straßeninterviews', q: ['街頭インタビュー', 'インタビュー 渋谷'] },
  { id: 'anime', de: 'Anime & Manga', q: ['アニメ 名シーン', '声優', 'アニメ あるある'] },
  { id: 'games', de: 'Gaming', q: ['ゲーム実況', 'マイクラ', 'スプラトゥーン'] },
  { id: 'facts', de: 'Wissen', q: ['雑学', '豆知識', '科学 実験'] },
  { id: 'music', de: 'Musik', q: ['歌ってみた', '弾いてみた', 'J-POP'] },
  { id: 'sport', de: 'Sport', q: ['神プレー', 'サッカー スーパープレー', '野球 好プレー'] },
  { id: 'learn', de: 'Japanisch lernen', q: ['日本語 勉強', '日本語レッスン', '日本語 会話'] },
  { id: 'life', de: 'Lifehacks', q: ['ライフハック', '便利グッズ', '100均'] }
];

/* ---------- Lernlogik (Leitner) ---------- */
function newCount() { if (ST.nd !== today()) { ST.nd = today(); ST.nn = 0; } return ST.nn; }
function active() { const ds = DECKS.filter(d => S.decks.includes(d.id)); return ds.length ? ds : DECKS.slice(0, 1); }
let rr = 0;
function nextCard(ex) {
  const now = Date.now(), ds = active();
  let best = null;
  for (const d of ds) for (const c of d.cards) {
    const p = P[c.id]; if (!p || ex.has(c.id) || p.d > now) continue;
    const q = best && P[best.id];
    if (!best || p.b < q.b || (p.b === q.b && p.d < q.d)) best = c;
  }
  if (best) return best;
  if (newCount() < S.perDay) for (let k = 0; k < ds.length; k++) {
    const d = ds[(rr + k) % ds.length], c = d.cards.find(c => !P[c.id] && !ex.has(c.id));
    if (c) { rr = (rr + k + 1) % ds.length; return c; }
  }
  for (const d of ds) for (const c of d.cards) {      // vorziehen: was am ehesten fällig wird
    const p = P[c.id]; if (!p || ex.has(c.id)) continue;
    if (!best || p.d < P[best.id].d) best = c;
  }
  if (best) return best;
  for (const d of ds) { const c = d.cards.find(c => !ex.has(c.id)); if (c) return c; }
  return ds[0].cards[0];
}
function markDay() { const t = today(); if (!ST.days.includes(t)) { ST.days.push(t); ST.days = ST.days.slice(-400); } }
function seen(c) {
  if (c.deck === 'video') vKeep(c);
  const now = Date.now(); let p = P[c.id];
  if (!p) { newCount(); ST.nn++; p = P[c.id] = { b: 0, d: now + 5 * MIN, s: 0, c: 0, w: 0 }; }
  else if (p.d <= now) p.d = now + Math.max(5 * MIN, IV[p.b] / 3);
  p.s++; p.t = now; markDay(); saveP(); saveST();
}
function grade(c, ok) {
  const now = Date.now(), p = P[c.id] || (P[c.id] = { b: 0, d: now, s: 1, c: 0, w: 0 });
  if (ok) { p.b = Math.min(p.b + 1, IV.length - 1); p.c++; } else { p.b = 0; p.w++; }
  p.d = now + IV[p.b]; p.t = now; markDay(); saveP(); saveST(); updateTop();
}
function streak() {
  const set = new Set(ST.days), d = new Date(); let n = 0;
  if (!set.has(fmt(d))) d.setDate(d.getDate() - 1);
  while (set.has(fmt(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const learnedCount = () => Object.values(P).filter(p => p.b >= 3).length;
const dueCount = () => { const now = Date.now(); return active().concat(VDECK).reduce((n, d) => n + d.cards.filter(c => P[c.id] && P[c.id].d <= now).length, 0); };

/* ---------- Vorlesen ---------- */
let jaVoice = null;
const pickVoice = () => { jaVoice = speechSynthesis.getVoices().find(v => /^ja/i.test(v.lang)) || null; };
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(c, text) {
  if (!c && !text) return;
  if (!('speechSynthesis' in window)) return toast('Vorlesen wird auf diesem Gerät nicht unterstützt.');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance((text || c.kana || c.jp).replace(/[〜…]/g, ''));
  u.lang = 'ja-JP'; u.rate = .85; if (jaVoice) u.voice = jaVoice;
  if (ytReady) { try { yt.setVolume(15); } catch (e) {} u.onend = u.onerror = () => { try { yt.setVolume(100); } catch (e) {} }; }
  speechSynthesis.speak(u);
}

/* ---------- Toast + Dialog ---------- */
let toastT;
function toast(msg, action, fn) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action)}</button>` : ''}`;
  if (action) t.querySelector('button').onclick = () => { t.classList.remove('on'); fn(); };
  t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), action ? 6000 : 3200);
}
function confirmBox(msg, yesLabel, yes) {
  const d = $('#dlg');
  d.innerHTML = `<div class="dbox" role="alertdialog" aria-modal="true"><p>${esc(msg)}</p><div class="two"><button class="btn sec" data-d="0">Abbrechen</button><button class="btn" data-d="1">${esc(yesLabel)}</button></div></div>`;
  d.hidden = false; d.querySelector('[data-d="0"]').focus();
  d.onclick = e => { const b = e.target.closest('[data-d]'); if (!b && e.target !== d) return; d.hidden = true; if (b && b.dataset.d === '1') yes(); };
}

/* ---------- YouTube-Player (ein Player für alle Slides) ---------- */
let yt = null, ytReady = false, want = null, userPaused = false, playT;
function loadYT() {
  return new Promise((res, rej) => {
    if (window.YT && YT.Player) return res();
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev && prev(); res(); };
    if ($('script[data-yt]')) return;
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api'; s.dataset.yt = 1;
    s.onerror = () => { s.remove(); toast('YouTube konnte nicht geladen werden. Bist du online?'); rej(); };
    document.head.append(s);
  });
}
let ytMaking = null;
function makePlayer() {
  if (ytMaking) return ytMaking;
  ytMaking = loadYT().then(() => new Promise(res => {
    const vars = { playsinline: 1, controls: 0, rel: 0, iv_load_policy: 3, disablekb: 1, fs: 0, cc_load_policy: S.cc ? 1 : 0, cc_lang_pref: 'ja', hl: 'de' };
    if (/^https?:/.test(location.protocol)) vars.origin = location.origin;
    yt = new YT.Player('player', {
      width: '100%', height: '100%', playerVars: vars,
      events: {
        onReady: () => { ytReady = true; syncMute(); res(); if (want) { const w = want; want = null; play(w); } },
        onStateChange: onState, onError: onErr
      }
    });
  })).catch(() => { ytMaking = null; });
  return ytMaking;
}
function recreatePlayer() {
  if (!yt) return;
  try { yt.destroy(); } catch (e) {}
  yt = null; ytReady = false; ytMaking = null;
  $('#pw').innerHTML = '<div id="player"></div>';
  const it = items[cur];
  if (it && it.v) want = it.v.id;
  makePlayer();
}
function play(id) {
  userPaused = false;
  if (!ytReady) { want = id; makePlayer(); return; }
  yt.loadVideoById({ videoId: id });
  S.muted ? yt.mute() : yt.unMute();
  clearTimeout(playT);
  playT = setTimeout(() => {               // Autoplay mit Ton blockiert? → stumm weiter
    const it = items[cur];
    if (!it || !it.v || it.v.id !== id || userPaused || !sheetClosed()) return;
    const st = yt.getPlayerState();
    if (st !== 1 && st !== 3 && !it.el.classList.contains('broken')) {
      if (!S.muted) { S.muted = true; saveS(); syncMute(); toast('Autoplay mit Ton wurde blockiert.', 'Ton an', () => { S.muted = false; saveS(); syncMute(); }); }
      yt.playVideo();
    }
  }, 2500);
}
function pauseVideo() { if (ytReady) try { yt.pauseVideo(); } catch (e) {} }
function onState(e) {
  const it = items[cur]; if (!it || !it.v) return;
  const id = yt.getVideoData && yt.getVideoData().video_id;
  if (e.data === 1 && id === it.v.id) {
    it.el.classList.add('live'); it.el.classList.remove('is-paused');
    if (!sheetClosed()) pauseVideo();
  }
  if (e.data === 0) { yt.seekTo(0, true); yt.playVideo(); }   // Endlosschleife wie bei Shorts
}
function onErr() {
  const it = items[cur]; if (!it || !it.v) return;
  bad.add(it.v.id); LS.set('bad', [...bad].slice(-1000));
  it.el.classList.add('broken');
  toast('Dieses Video darf nicht eingebettet werden – weiter geht’s.');
  setTimeout(() => { if (items[cur] === it) go(cur + 1); }, 1100);
}
function togglePause() {
  const it = items[cur]; if (!ytReady || !it || !it.v) return;
  const st = yt.getPlayerState();
  if (st === 1 || st === 3) { yt.pauseVideo(); userPaused = true; it.el.classList.add('is-paused'); }
  else { yt.playVideo(); userPaused = false; it.el.classList.remove('is-paused'); }
}
function syncMute() {
  if (ytReady) S.muted ? yt.mute() : yt.unMute();
  const b = $('#bMute'); b.innerHTML = S.muted ? I.mute : I.sound; b.setAttribute('aria-label', S.muted ? 'Ton an' : 'Ton aus');
}

/* ---------- Vorbereitete Shorts mit Untertiteln (vom PC-Generator) ---------- */
let FEED = [], FEEDID = {};
const usedF = new Set(), VDC = new Map();
const feedLoaded = fetch('feed/index.json', { cache: 'no-cache' })
  .then(r => r.ok ? r.json() : { v: [] })
  .then(j => { FEED = (j.v || []).filter(v => v && v.id); for (const v of FEED) FEEDID[v.id] = v; })
  .catch(() => {})
  .then(() => {
    if ($('#home').hidden) return;
    if (S.onboarded) renderHome(); else if (FEED.length) { const n = $('#noKeyNote'); if (n) n.remove(); }
  });
const feedV = v => ({ id: v.id, title: v.t, ch: v.c, tde: v.tde, feed: true });
function loadVD(id) {
  if (!VDC.has(id)) VDC.set(id, fetch('feed/v/' + encodeURIComponent(id) + '.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .catch(e => { VDC.delete(id); throw e; }));
  return VDC.get(id);
}
function takeFeed(n) {
  const L = LVN[S.level] || 0;
  const fit = v => { const lv = v.lv || {}; return (lv.A || 0) + (L >= 1 ? lv.B || 0 : 0) + (L >= 2 ? lv.C || 0 : 0); };
  const fresh = FEED.filter(v => !seenV.has(v.id) && !bad.has(v.id) && !usedF.has(v.id));
  const mine = v => !S.topics.length || S.topics.includes(v.th);
  // erst Lieblingsthemen, darin erst Videos mit genug Wörtern für dein Level
  const order = arr => shuffle(arr.slice()).sort((a, b) => (fit(b) >= 3) - (fit(a) >= 3));
  const out = order(fresh.filter(mine)).concat(order(fresh.filter(v => !mine(v)))).slice(0, n);
  out.forEach(v => usedF.add(v.id));
  return out.map(feedV);
}
function recycleFeed(n) {   // alles gesehen: die am längsten nicht gesehenen nochmal
  let ids = [...seenV].filter(id => FEEDID[id] && !usedF.has(id) && !bad.has(id));
  if (!ids.length) { usedF.clear(); ids = [...seenV].filter(id => FEEDID[id] && !bad.has(id)); }
  return ids.slice(0, n).map(id => { usedF.add(id); return feedV(FEEDID[id]); });
}

/* ---------- Videos besorgen ---------- */
let queue = LS.get('queue', []), tokens = LS.get('tokens', {}), loading = null, pending = [], apiPause = 0;
const seenV = new Set(LS.get('seenV', [])), bad = new Set(LS.get('bad', []));
const iso = d => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || ''); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
function ytIds(text) {
  const out = [], re = /(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/|live\/)|youtu\.be\/)([\w-]{11})/g; let m;
  while ((m = re.exec(text || ''))) out.push(m[1]);
  for (const line of (text || '').split(/\s+/)) if (/^[\w-]{11}$/.test(line)) out.push(line);
  return [...new Set(out)];
}
function apiError(err) {
  apiPause = Date.now() + 10 * MIN;
  const r = (err.errors && err.errors[0] && err.errors[0].reason) || '';
  const msg = r === 'quotaExceeded' ? 'Dein YouTube-Kontingent für heute ist aufgebraucht – morgen geht’s weiter.'
    : /keyInvalid|badRequest/.test(r) || /API key/i.test(err.message || '') ? 'Der YouTube-Schlüssel ist ungültig. Prüfe ihn in den Einstellungen.'
    : /accessNotConfigured|SERVICE_DISABLED/i.test(r + (err.message || '')) ? 'Die „YouTube Data API v3“ ist für deinen Schlüssel noch nicht aktiviert.'
    : 'YouTube-Fehler: ' + (err.message || r);
  toast(msg);
}
async function fetchShorts() {
  const list = TOPICS.filter(t => S.topics.includes(t.id));
  const tops = list.length ? list : TOPICS;
  for (let attempt = 0; attempt < 3; attempt++) {
    const t = pick(tops), q = pick(t.q) + ' #shorts', page = tokens[q] || '';
    const u = new URL('https://www.googleapis.com/youtube/v3/search');
    const params = { part: 'snippet', type: 'video', maxResults: 50, q, relevanceLanguage: 'ja', regionCode: 'JP', videoDuration: 'short', videoEmbeddable: 'true', safeSearch: S.safe, key: apiKey() };
    if (page) params.pageToken = page;
    for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
    const j = await (await fetch(u)).json();
    if (j.error) { apiError(j.error); return false; }
    tokens[q] = j.nextPageToken || ''; LS.set('tokens', tokens);
    const inQ = new Set(queue.map(v => v.id));
    const found = (j.items || []).filter(x => x.id && x.id.videoId && !seenV.has(x.id.videoId) && !bad.has(x.id.videoId) && !inQ.has(x.id.videoId));
    if (!found.length) continue;
    // Nur echte Shorts: hochkant, max. 3 Minuten, einbettbar (kostet 1 Einheit)
    const u2 = new URL('https://www.googleapis.com/youtube/v3/videos');
    for (const [k, v] of Object.entries({ part: 'contentDetails,player,status', id: found.map(x => x.id.videoId).join(','), maxHeight: 1280, key: apiKey() })) u2.searchParams.set(k, v);
    let ok = null;
    try {
      const j2 = await (await fetch(u2)).json();
      if (!j2.error) { ok = new Set(); for (const v of j2.items || []) {
        const w = +(v.player && v.player.embedWidth), h = +(v.player && v.player.embedHeight);
        if (v.status && v.status.embeddable === false) continue;
        if (iso(v.contentDetails && v.contentDetails.duration) > 185) continue;
        if (w && h && w > h) continue;
        ok.add(v.id);
      } }
    } catch (e) { ok = null; }
    const add = found.filter(x => !ok || ok.has(x.id.videoId))
      .map(x => ({ id: x.id.videoId, title: decode(x.snippet.title), ch: decode(x.snippet.channelTitle) }));
    if (!add.length) continue;
    queue.push(...shuffle(add)); LS.set('queue', queue.slice(0, 300));
    return true;
  }
  return false;
}
function takeQueue(n) {
  const out = [];
  while (queue.length && out.length < n) { const v = queue.shift(); if (!seenV.has(v.id) && !bad.has(v.id)) out.push(v); }
  LS.set('queue', queue);
  return out;
}
const asVideo = (id, ch) => FEEDID[id] ? feedV(FEEDID[id]) : { id, title: '', ch };
function linkVideos() { return shuffle(ytIds(S.links).filter(id => !bad.has(id))).map(id => asVideo(id, 'Dein Short')); }
let feedEmptyNote = false;
function loadMore() {
  if (loading) return loading;
  loading = (async () => {
    await feedLoaded;
    let got = pending.splice(0).map(id => asVideo(id, 'Geteilt'));
    got = got.concat(takeFeed(10 - got.length));
    if (FEED.length && got.length < 4 && !feedEmptyNote) { feedEmptyNote = true; toast('Alle vorbereiteten Shorts gesehen – neue kommen, wenn dein PC den Generator laufen lässt.'); }
    if (got.length < 4 && apiKey()) {
      got = got.concat(takeQueue(12));
      if (got.length < 6 && Date.now() > apiPause) {
        try { await fetchShorts(); } catch (e) { toast('Keine Verbindung zu YouTube.'); }
        got = got.concat(takeQueue(12 - got.length));
      }
    }
    if (!got.length) got = recycleFeed(8);
    if (!got.length) got = linkVideos();
    if (!got.length) got = Array(8).fill(null);        // ohne Videos: reine Vokabelkarten
    got.forEach(addVideo);
  })().finally(() => { loading = null; });
  return loading;
}

/* ---------- Feed ---------- */
const feedEl = $('#feed');
const items = [];
let cur = -1, sinceQuiz = 0, revealT;
function addVideo(v) {
  push({ type: 'video', v });
  if (S.quiz && ++sinceQuiz >= S.quiz) { sinceQuiz = 0; push({ type: 'quiz' }); }
}
function push(it) {
  const i = items.length, el = document.createElement('section');
  el.className = 'slide ' + it.type; el.dataset.i = i;
  if (it.type === 'video') {
    const v = it.v;
    if (v) el.classList.add('has-v');
    if (v && v.feed) el.classList.add('has-subs');
    el.innerHTML = (v ? `<img class="thumb" alt="" loading="lazy" src="https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/hqdefault.jpg">` : '<div class="thumb art" aria-hidden="true"></div>')
      + `<div class="tap"></div><div class="spin"></div><div class="paused">${I.play}</div><div class="dock">`
      + (v && v.feed ? '<div class="subs"></div>' : '')
      + (v ? `<div class="meta"><b>${esc(v.ch)}</b>${v.title ? `<p class="ttl" lang="ja">${esc(v.title)}</p>${v.tde ? `<p class="trd">${esc(v.tde)}</p>` : '<button class="tr" type="button">Titel übersetzen</button><p class="trd" hidden></p>'}` : ''}</div>` : '')
      + '<div class="card"></div></div>';
  } else el.innerHTML = '<div class="qwrap"></div>';
  it.el = el; items.push(it); feedEl.append(el);
}
function trimAfter(i) { while (items.length > i + 1) items.pop().el.remove(); sinceQuiz = 0; }
function pickVWord(vd, ex) {
  const now = Date.now(), L = LVN[S.level] || 0;
  let best = -1, bs = 1e9;
  vd.vocab.forEach((v, k) => {
    const id = 'v:' + v.w + '|' + v.r, p = P[id], d = LVN[v.lv] ?? 1;
    if (ex.has(id)) return;
    let sc = d > L ? 100 + (d - L) * 10            // zu schwer: nur als Notlösung
      : !p ? 10 + (L - d) * 3                       // neu, passend zum Level
      : p.b < 3 && p.d <= now ? 0                    // fällig: im neuen Zusammenhang wiederholen
      : p.b < 3 ? 25 : 60;                           // in Arbeit / schon gelernt
    sc += v.l * .01;                                 // früh gesprochene Wörter zuerst
    if (sc < bs) { bs = sc; best = k; }
  });
  return best < 0 ? 0 : best;
}
function setVWord(it, k) {
  it.cd = it.vd.vocab[k].d; it.card = vcardFrom(it.vd, k);
  renderCard(it); renderSubs(it);
}
function prepare(i) {
  const it = items[i]; if (!it) return;
  if (it.type === 'video' && !it.card) {
    const ex = new Set();
    for (let k = Math.max(0, i - 5); k < Math.min(items.length, i + 5); k++) if (items[k].card) ex.add(items[k].card.id);
    if (it.v && it.v.feed && it.vd) setVWord(it, pickVWord(it.vd, ex));
    else if (it.v && it.v.feed) {
      if (!it.vdP) it.vdP = loadVD(it.v.id)
        .then(vd => { it.vd = vd; it.li = -2; if (!it.card) setVWord(it, pickVWord(vd, ex)); })
        .catch(() => { if (!it.card) { it.card = nextCard(ex); renderCard(it); } })
        .then(() => { if (items[cur] === it) startCard(it); });
    } else {
      it.card = nextCard(ex);
      renderCard(it);
      if (!it.v) it.el.querySelector('.art').textContent = [...it.card.jp.replace(/[〜]/g, '')][0] || '';
    }
  }
  if (it.type === 'quiz' && !it.q) { it.q = makeQuiz(); it.el.querySelector('.qwrap').innerHTML = quizHTML(it.q); }
}
function wordHTML(c) { return c.kana ? `<ruby>${esc(c.jp)}<rt>${esc(c.kana)}</rt></ruby>` : esc(c.jp); }
function renderCard(it) {
  const c = it.card, isKana = c.kind === 'kana', el = it.el.querySelector('.card');
  const fromHere = c.deck === 'video' && it.vd && c.src === it.vd.id;
  const label = c.deck === 'video' ? `${fromHere ? 'Im Video' : 'Aus Videos'}${c.jl ? ' · JLPT N' + c.jl : c.lv ? ' · ' + LV[c.lv] : ''}` : deckOf(c).name;
  el.innerHTML = `<div class="c-top"><span>${esc(label)}</span>${P[c.id] && it.shown !== 'new' ? '' : '<span class="new">neu</span>'}${fromHere ? `<button class="ic seek" type="button" aria-label="Stelle im Video anhören" title="Stelle im Video anhören">${I.replay}</button>` : ''}<button class="ic speak" type="button" aria-label="Vorlesen">${I.sound}</button></div>
    <div class="w ${isKana ? 'kana' : ''}" lang="ja">${wordHTML(c)}</div>
    ${S.romaji && !isKana ? `<div class="ro">${esc(c.ro)}</div>` : ''}
    <div class="back"><div class="de">${esc(c.de)}</div>${c.h ? `<p class="hn">${esc(c.h)}</p>` : ''}
      ${c.ex ? `<div class="ex"><p class="ej" lang="ja">${c.exM ? rubyHTML(c.exM) : esc(c.ex)}</p>${S.romaji || isKana ? `<p class="er">${esc(c.exRo)}</p>` : ''}<p class="ed">${esc(c.exDe)}</p><button class="ic speak-ex" type="button" aria-label="Beispiel vorlesen">${I.sound}</button></div>` : ''}
      ${it.rated ? `<p class="rated">${it.rated}</p>` : '<div class="rate"><button class="again" type="button">Nochmal</button><button class="good" type="button">Gewusst</button></div>'}
    </div>
    <div class="hint">Tippen zum Aufdecken</div><i class="bar"></i>`;
}
function openCard(it, on) {
  const el = it.el.querySelector('.card'); if (!el) return;
  if (it === items[cur]) clearTimeout(revealT);
  el.classList.remove('timing'); el.classList.toggle('open', on);
}
function rate(it, ok) {
  grade(it.card, ok);
  it.rated = ok ? 'Super – kommt erst später wieder.' : 'Okay – kommt bald nochmal.';
  const r = it.el.querySelector('.rate'); if (r) r.outerHTML = `<p class="rated">${it.rated}</p>`;
}

/* ---------- Quiz ---------- */
function makeQuiz() {
  const pool = active().flatMap(d => d.cards).concat(VDECK.cards);
  const known = pool.filter(c => P[c.id]).sort((a, b) => (P[a.id].b - P[b.id].b) || ((P[b.id].t || 0) - (P[a.id].t || 0)));
  const c = known.length ? pick(known.slice(0, 6)) : pick(pool);
  const same = deckOf(c).cards.length >= 4 ? deckOf(c).cards : pool;
  const rev = Math.random() < (c.kind === 'kana' ? .3 : .4);
  const key = o => rev ? o.jp : o.de;
  const opts = [c], keys = new Set([key(c)]);
  for (const o of shuffle(same.slice())) { if (opts.length >= 4) break; if (!keys.has(key(o))) { keys.add(key(o)); opts.push(o); } }
  return { c, rev, opts: shuffle(opts), done: false };
}
function quizHTML(q) {
  const c = q.c, kana = c.kind === 'kana';
  const ask = q.rev ? (kana ? `Welches Zeichen ist „${esc(c.ro)}“?` : `Wie sagt man „${esc(c.de)}“?`) : (kana ? 'Wie liest man das?' : 'Was bedeutet das?');
  const big = q.rev ? '' : `<div class="qw" lang="ja">${wordHTML(c)}</div>${S.romaji && !kana ? `<p class="qro">${esc(c.ro)}</p>` : ''}`;
  const opt = o => q.rev ? `<span class="jp" lang="ja">${esc(o.jp)}</span>${o.kana ? `<small>${esc(o.kana)}</small>` : ''}` : esc(o.de);
  return `<p class="qk">Mini-Quiz</p><h2>${ask}</h2>${big}
    <div class="opts">${q.opts.map((o, k) => `<button class="opt" type="button" data-k="${k}">${opt(o)}</button>`).join('')}</div>
    <div class="qres" aria-live="polite"></div><p class="swipe">${I.down} Weiterwischen</p>`;
}
function answer(it, k) {
  const q = it.q; if (q.done) return; q.done = true;
  const ok = q.opts[k] === q.c, c = q.c;
  grade(c, ok); ok ? ST.qr++ : ST.qw++; saveST();
  it.el.querySelectorAll('.opt').forEach((b, j) => { b.disabled = true; if (q.opts[j] === c) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
  it.el.querySelector('.qres').innerHTML = `${ok ? '<b class="okk">Richtig!</b>' : '<b class="nok">Knapp daneben.</b>'} <span class="jp" lang="ja">${esc(c.jp)}</span> = ${esc(c.de)}`
    + (c.ex ? `<p class="jp" lang="ja">${esc(c.ex)}</p><p class="mut">${esc(c.exDe)}</p>` : '');
  speak(c);
  if (ok) setTimeout(() => { if (items[cur] === it && sheetClosed()) go(cur + 1); }, 1900);
}

/* ---------- Aktivieren + Scrollen ---------- */
function activate(i) {
  if (i < 0 || i >= items.length) return;
  const prev = items[cur];
  if (prev) prev.el.classList.remove('active', 'live', 'is-paused');
  cur = i; const it = items[i];
  it.el.classList.add('active');
  prepare(i); prepare(i + 1);
  clearTimeout(revealT); clearTimeout(playT);
  if (it.type === 'video') {
    it.li = -2;
    startCard(it);
    if (it.v) { seenV.add(it.v.id); LS.set('seenV', [...seenV].slice(-3000)); play(it.v.id); }
    else pauseVideo();
  } else pauseVideo();
  if (items.length - i < 6) loadMore();
}
function startCard(it) {
  if (it !== items[cur] || !it.card) return;
  if (!it.shown) { it.shown = P[it.card.id] ? 'seen' : 'new'; seen(it.card); updateTop(); if (S.speak) speak(it.card); }
  const ce = it.el.querySelector('.card');
  clearTimeout(revealT);
  if (S.reveal && !ce.classList.contains('open')) {
    ce.style.setProperty('--rt', S.reveal + 's'); ce.classList.remove('timing'); void ce.offsetWidth; ce.classList.add('timing');
    revealT = setTimeout(() => ce.classList.add('open'), S.reveal * 1000);
  }
}

/* ---------- Live-Untertitel ---------- */
function renderSubs(it) {
  const el = it.el.querySelector('.subs'); if (!el || !it.vd) return;
  const l = it.vd.lines[it.li];
  if (!l || S.subs === 'off') { el.classList.remove('on'); el.innerHTML = ''; return; }
  const long = l.t.reduce((n, t) => n + plainJA(t[0]).length, 0) > 22;
  el.innerHTML = `<p class="sj${long ? ' long' : ''}" lang="ja">${l.t.map(t => t.length > 1
      ? `<span class="${t.length > 2 ? 'vw' : 'dw'}${t[1] === it.cd ? ' cur' : ''}" data-d="${t[1]}" role="button" tabindex="0">${rubyHTML(t[0])}</span>` : rubyHTML(t[0])).join('')}</p>`
    + (S.romaji ? `<p class="sr">${esc(l.ro)}</p>` : '') + (S.subs === 'both' && l.de ? `<p class="sd">${esc(l.de)}</p>` : '');
  el.classList.add('on');
}
function tick() {
  const it = items[cur];
  if (!it || !it.vd || !ytReady || !sheetClosed()) return;
  let t;
  try { if (yt.getVideoData().video_id !== it.v.id) return; t = yt.getCurrentTime(); } catch (e) { return; }
  const L = it.vd.lines; let k = -1;
  for (let j = 0; j < L.length && L[j].s <= t + .15; j++) k = j;
  if (k === it.li) return;
  it.li = k; renderSubs(it);
  const l = L[k], ce = it.el.querySelector('.card');   // Kartenwort wird gerade gesprochen → kurz aufleuchten
  if (l && ce && it.cd != null && l.t.some(x => x[1] === it.cd)) { ce.classList.remove('hear'); void ce.offsetWidth; ce.classList.add('hear'); }
}
setInterval(tick, 150);
function chooseWord(it, d) {     // Wort im Untertitel angetippt → wird zur Karte
  if (d === it.cd) { const ce = it.el.querySelector('.card'); openCard(it, !ce.classList.contains('open')); return; }
  if (!it.vd.wl || !it.vd.wl[d]) return;
  it.rated = null; it.shown = null; it.cd = d;
  it.card = dcardFrom(it.vd, d, it.li);
  renderCard(it); renderSubs(it);
  startCard(it); openCard(it, true);
}
function seekWord(it) {
  if (!ytReady || !it.card) return;
  try { yt.seekTo(Math.max(0, it.card.ls - .3), true); yt.playVideo(); } catch (e) {}
  userPaused = false; it.el.classList.remove('is-paused');
}

function go(i) { if (i < 0) return; if (i >= items.length) return loadMore(); feedEl.scrollTo({ top: i * feedEl.clientHeight, behavior: 'smooth' }); }
let moving = false, scrollT;
const hasEnd = 'onscrollend' in window;
function settle() {
  moving = false; document.body.classList.remove('moving');
  const i = Math.round(feedEl.scrollTop / feedEl.clientHeight);
  if (i !== cur) activate(i);
}
feedEl.addEventListener('scroll', () => {
  if (!moving) { moving = true; document.body.classList.add('moving'); }
  if (!hasEnd) { clearTimeout(scrollT); scrollT = setTimeout(settle, 160); }
}, { passive: true });
if (hasEnd) feedEl.addEventListener('scrollend', settle);
new ResizeObserver(() => { if (cur >= 0) feedEl.scrollTop = cur * feedEl.clientHeight; }).observe(feedEl);

feedEl.addEventListener('click', e => {
  const sl = e.target.closest('.slide'); if (!sl) return;
  const it = items[+sl.dataset.i]; if (!it) return;
  const vw = e.target.closest('.vw, .dw');
  if (vw && it.vd) { chooseWord(it, +vw.dataset.d); return; }
  const b = e.target.closest('button');
  if (b) {
    const cl = b.classList;
    if (cl.contains('seek')) seekWord(it);
    else if (cl.contains('speak')) speak(it.card);
    else if (cl.contains('speak-ex')) speak(it.card, it.card.ex);
    else if (cl.contains('good') || cl.contains('again')) rate(it, cl.contains('good'));
    else if (cl.contains('tr')) translate(it, b);
    else if (cl.contains('opt')) answer(it, +b.dataset.k);
    return;
  }
  if (e.target.closest('.card')) { const ce = it.el.querySelector('.card'); openCard(it, !ce.classList.contains('open')); return; }
  if (e.target.closest('.tap')) { if (it.v) togglePause(); else if (it.card) { const ce = it.el.querySelector('.card'); openCard(it, !ce.classList.contains('open')); } }
});

async function translate(it, btn) {
  btn.disabled = true; btn.textContent = 'Übersetze …';
  try {
    const r = await fetch('https://api.mymemory.translated.net/get?langpair=' + encodeURIComponent('ja|de') + '&q=' + encodeURIComponent(it.v.title.slice(0, 400)));
    const j = await r.json(), t = j && j.responseData && j.responseData.translatedText;
    if (!t || String(j.responseStatus) !== '200') throw new Error('x');
    const p = it.el.querySelector('.trd'); p.textContent = decode(t); p.hidden = false; btn.remove();
  } catch (e) { btn.disabled = false; btn.textContent = 'Titel übersetzen'; toast('Übersetzung gerade nicht verfügbar.'); }
}

/* ---------- Oberfläche ---------- */
function updateTop() {
  $('#streak').innerHTML = I.flame + '<b>' + streak() + '</b>';
  $('#streak').setAttribute('aria-label', streak() + ' Tage Serie');
  $('#learned').textContent = learnedCount() + ' gelernt';
}
function applyUI() {
  const cl = document.body.classList;
  cl.toggle('pos-top', S.pos === 'top'); cl.toggle('nofuri', !S.furi); cl.toggle('hidecards', S.hide); cl.toggle('nosubs', S.subs === 'off');
  const b = $('#bCards'); b.innerHTML = S.hide ? I.eyeOff : I.eye; b.setAttribute('aria-label', S.hide ? 'Vokabeln einblenden' : 'Vokabeln ausblenden');
  $('#bStats').innerHTML = I.chart; $('#bSet').innerHTML = I.gear;
  syncMute(); updateTop();
}

function settingsHTML(first) {
  const chip = (name, id, label, on) => `<label class="chip"><input type="checkbox" name="${name}" value="${id}" ${on ? 'checked' : ''}><span>${esc(label)}</span></label>`;
  const sel = (id, label, opts) => `<label class="row"><span>${label}</span><select id="f_${id}">${opts.map(([v, t]) => `<option value="${v}" ${String(v) === String(S[id]) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const sw = (id, label) => `<label class="row"><span>${label}</span><input type="checkbox" class="sw" id="f_${id}" ${S[id] ? 'checked' : ''}></label>`;
  return `<form class="set" id="setForm">
    <h3>Worauf hast du Lust?</h3><p class="sub">Daraus wird dein Feed – alles japanische Shorts.</p>
    <div class="chips">${TOPICS.map(t => chip('topic', t.id, t.de, S.topics.includes(t.id))).join('')}</div>
    <h3>Wie gut kannst du schon Japanisch?</h3><p class="sub">Danach wählt die App die Wörter aus dem Video aus (JLPT-Stufen N5 = leicht bis N1 = schwer). Jedes Wort im Untertitel kannst du antippen.</p>
    <div class="chips">${Object.entries(LV).map(([k, t]) => `<label class="chip"><input type="radio" name="level" value="${k}" ${S.level === k ? 'checked' : ''}><span>${t} · ${LVJ[k]}</span></label>`).join('')}</div>
    <h3>Grundlagen-Karten</h3><p class="sub">Für Videos ohne Untertitel und fürs Mini-Quiz. Zahl = Anzahl Karten.</p>
    <div class="chips">${DECKS.map(d => chip('deck', d.id, `${d.name} · ${d.cards.length}`, S.decks.includes(d.id))).join('')}</div>
    <h3>Mehr Videos (optional)</h3><p class="sub">Die Shorts mit Untertiteln bereitet dein PC vor. Mit eigenem Schlüssel kommen zusätzlich Shorts ohne Untertitel dazu.</p>
    <label class="fld"><span>YouTube-API-Schlüssel</span><input type="text" id="fKey" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${CFG_KEY ? 'Schlüssel aus config.js aktiv' : 'AIza…'}" value="${esc(S.key)}"></label>
    <details class="how"><summary>So bekommst du kostenlos einen Schlüssel (ca. 5 Min.)</summary><ol>
      <li>Öffne <a href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noopener">die Google Cloud Console</a> und melde dich mit deinem Google-Konto an.</li>
      <li>Lege oben über „Projekt auswählen“ → „Neues Projekt“ ein Projekt an (Name egal).</li>
      <li>Bei „YouTube Data API v3“ auf „Aktivieren“ tippen.</li>
      <li>Links „Anmeldedaten“ → „Anmeldedaten erstellen“ → „API-Schlüssel“.</li>
      <li>Schlüssel kopieren und oben einfügen. Tipp: Den Schlüssel unter „Bearbeiten“ auf „YouTube Data API v3“ beschränken.</li>
    </ol><p class="mut">Kostenlos. Das Tageskontingent reicht für rund 100 Nachlade-Runden – also mehrere Tausend Shorts am Tag.</p></details>
    <details class="how" ${S.links.trim() ? 'open' : ''}><summary>Ohne Schlüssel: eigene Shorts-Links</summary>
      <p>In der YouTube-App bei einem Short auf „Teilen“ → „Link kopieren“ und hier einfügen, ein Link pro Zeile. Ist DoomLearning installiert, geht auch direkt „Teilen“ → „DoomLearning“.</p>
      <textarea id="fLinks" rows="4" placeholder="https://youtube.com/shorts/…">${esc(S.links)}</textarea></details>
    ${first ? '' : `<h3>Lernen</h3>
      ${sel('subs', 'Untertitel', [['both', 'Japanisch + Deutsch'], ['ja', 'nur Japanisch'], ['off', 'aus']])}
      ${sw('romaji', 'Romaji anzeigen')}${sw('furi', 'Lesung (Furigana) sofort zeigen')}
      ${sel('reveal', 'Karte automatisch aufdecken', [[0, 'aus'], [2, 'nach 2 s'], [4, 'nach 4 s'], [6, 'nach 6 s'], [10, 'nach 10 s']])}
      ${sel('quiz', 'Mini-Quiz', [[0, 'aus'], [3, 'alle 3 Videos'], [5, 'alle 5 Videos'], [8, 'alle 8 Videos'], [12, 'alle 12 Videos']])}
      ${sel('perDay', 'Neue Karten pro Tag', [[5, 5], [10, 10], [15, 15], [25, 25], [40, 40]])}
      ${sw('speak', 'Karten automatisch vorlesen')}
      <h3>Anzeige</h3>
      ${sel('pos', 'Vokabelkarte', [['bottom', 'unten'], ['top', 'oben']])}
      ${sw('cc', 'Zusätzlich YouTube-Untertitel (falls vorhanden)')}
      ${sel('safe', 'Jugendschutz-Filter', [['moderate', 'normal'], ['strict', 'streng']])}
      <h3>Daten</h3><button type="button" class="btn sec" id="reset">Lernfortschritt zurücksetzen</button>
      <p class="sub" style="margin:4px 0 0">Wortbedeutungen: JMdict (EDRDG, CC BY-SA 4.0). JLPT-Stufen: Jonathan Waller (CC BY), JMdict-Zuordnung von yomitan-jlpt-vocab. Übersetzungen der Sätze: lokales KI-Modell, nicht immer fehlerfrei.</p>`}
  </form>`;
}
function readForm(r) {
  const f = r.querySelector('#setForm'); if (!f) return;
  const g = n => [...f.querySelectorAll(`input[name=${n}]:checked`)].map(x => x.value);
  S.topics = g('topic'); const d = g('deck'); S.decks = d.length ? d : ['hira'];
  S.key = f.querySelector('#fKey').value.trim(); S.links = f.querySelector('#fLinks').value;
  for (const k of ['romaji', 'furi', 'speak', 'cc']) { const e = f.querySelector('#f_' + k); if (e) S[k] = e.checked; }
  for (const k of ['reveal', 'quiz', 'perDay']) { const e = f.querySelector('#f_' + k); if (e) S[k] = +e.value; }
  for (const k of ['pos', 'safe', 'subs']) { const e = f.querySelector('#f_' + k); if (e) S[k] = e.value; }
  const lv = f.querySelector('input[name=level]:checked'); if (lv) S.level = lv.value;
  saveS();
}
function applySettings(old) {
  applyUI();
  const ch = k => JSON.stringify(old[k]) !== JSON.stringify(S[k]);
  const feedCh = ch('key') || ch('links') || ch('topics') || ch('safe');
  if (feedCh) { queue = []; LS.set('queue', queue); tokens = {}; LS.set('tokens', tokens); apiPause = 0; }
  if (items.length && (feedCh || ch('quiz'))) { trimAfter(cur); loadMore().then(() => prepare(cur + 1)); }
  if (ch('decks') || ch('level')) for (let k = cur + 1; k < items.length; k++) { const it = items[k]; if (it.type === 'video' && !it.shown) it.card = null; else if (it.type === 'quiz' && !(it.q && it.q.done)) it.q = null; }
  if (ch('romaji') || ch('subs')) for (const it of items) if (it.vd) renderSubs(it);
  if (ch('romaji') || ch('furi') || ch('decks') || ch('level')) {
    for (let k = Math.max(cur, 0); k < items.length; k++) { const it = items[k]; if (it.card) renderCard(it); }
    if (cur >= 0) prepare(cur + 1);
  }
  if (ch('cc')) recreatePlayer();
}
function statsHTML() {
  const vals = Object.values(P), learned = learnedCount(), qt = ST.qr + ST.qw;
  const k = (n, l, hot) => `<div class="kpi ${hot ? 'hot' : ''}"><b>${n}</b><span>${l}</span></div>`;
  const rows = (VDECK.cards.length ? [VDECK] : []).concat(DECKS).map(d => {
    const t = d.cards.length || 1, s = d.cards.filter(c => P[c.id]).length, l = d.cards.filter(c => P[c.id] && P[c.id].b >= 3).length;
    return `<div class="drow"><div class="dn"><span>${esc(d.name)}</span><span class="mut">${s} gesehen · ${l} von ${t} gelernt</span></div><div class="dbar"><i style="width:${s / t * 100}%"></i><b style="width:${l / t * 100}%"></b></div></div>`;
  }).join('');
  const hard = Object.entries(P).filter(([id, p]) => p.w > 0 && CARDS[id]).sort((a, b) => b[1].w - a[1].w || a[1].b - b[1].b).slice(0, 10);
  return `<div class="kpis">${k(streak(), 'Tage Serie', true)}${k(learned, 'gelernt')}${k(vals.length - learned, 'in Arbeit')}${k(dueCount(), 'jetzt fällig')}${k(newCount() + '/' + S.perDay, 'neu heute')}${k(qt ? Math.round(ST.qr / qt * 100) + '%' : '–', 'Quiz richtig')}</div>
    <p class="sub" style="margin:0">„Gelernt“ heißt: dreimal an verschiedenen Tagen gewusst (per „Gewusst“ oder im Quiz).</p>
    <h3>Pro Kartenstapel</h3>${rows}
    <h3>Knifflige Karten</h3>${hard.length ? `<ul class="hard">${hard.map(([id, p]) => { const c = CARDS[id]; return `<li><span class="jp" lang="ja">${esc(c.jp)}</span><span>${esc(c.de)}</span><button class="ic speak" type="button" data-id="${esc(id)}" aria-label="Vorlesen">${I.sound}</button><span class="mut">${esc(c.ro)} · ${p.w}× falsch</span></li>`; }).join('')}</ul>` : '<p class="sub" style="margin:0">Noch keine – Fehler im Quiz landen hier.</p>'}`;
}

/* ---------- Start- und Einstellungs-Screens ---------- */
const sheetClosed = () => $('#sheet').hidden && $('#home').hidden;
function renderHome() {
  const first = !S.onboarded, noVids = !apiKey() && !ytIds(S.links).length && !FEED.length;
  $('#home').innerHTML = `<div class="wrap">
    <div class="brand big"><span class="logo">学</span><b>DoomLearning</b></div>
    <div class="hero" aria-hidden="true"><div class="art">見</div><div class="demo"><div class="c-top"><span>Shorts-Japanisch</span><span class="new">neu</span></div><div class="w" lang="ja">やばい</div><div class="ro">yabai</div><div class="de">krass, heftig</div></div></div>
    <h1>${first ? 'Doomscrollen – aber du lernst Japanisch.' : 'Weiterscrollen, weiterlernen.'}</h1>
    ${first ? `<p class="lead">Du wischst durch japanische Shorts mit Untertiteln: Japanisch mit Lesung, Romaji und Deutsch. Die Vokabeln kommen aus dem, was im Video gesagt wird – passend zu deinem Level. Was du schon kannst, kommt seltener wieder.</p>
      <ol class="steps"><li><b>1</b>Shorts wischen wie gewohnt</li><li><b>2</b>Wörter aus dem Video lernen</li><li><b>3</b>Alle paar Videos ein Mini-Quiz</li></ol>
      ${settingsHTML(true)}`
    : `<div class="kpis"><div class="kpi hot"><b>${streak()}</b><span>Tage Serie</span></div><div class="kpi"><b>${learnedCount()}</b><span>gelernt</span></div><div class="kpi"><b>${dueCount()}</b><span>jetzt fällig</span></div></div>
      ${noVids ? '<div class="note"><p>Gerade sind keine Shorts verfügbar – es gibt nur Vokabelkarten.</p><button class="btn sec" type="button" data-open="set">Videos einrichten</button></div>' : ''}`}
    <button class="btn" id="go" type="button">${I.play} ${first ? 'Los geht’s' : 'Feed starten'}</button>
    ${first ? (apiKey() || FEED.length ? '' : '<p class="sub" id="noKeyNote" style="margin:0;text-align:center">Gerade sind keine Shorts verfügbar – du startest mit reinen Vokabelkarten.</p>') : `<div class="two"><button class="btn sec" type="button" data-open="stats">${I.chart} Fortschritt</button><button class="btn sec" type="button" data-open="set">${I.gear} Einstellungen</button></div>`}
  </div>`;
}
let started = false, sheetOld = null, wasPlaying = false;
async function start() {
  const btn = $('#go'); if (btn) { btn.disabled = true; btn.innerHTML = 'Lädt …'; }
  if (!S.onboarded) { readForm($('#home')); S.onboarded = true; saveS(); }
  applyUI();
  makePlayer();  // jetzt, solange der Tipp als Nutzer-Geste zählt
  if (!started) {
    started = true;
    await loadMore();
    $('#home').hidden = true; $('#home').innerHTML = '';
    feedEl.scrollTop = 0; activate(0);
  } else {
    $('#home').hidden = true;
    const it = items[cur]; if (it && it.v && ytReady && !userPaused) yt.playVideo();
  }
}
function openSheet(kind) {
  const s = $('#sheet');
  wasPlaying = ytReady && [1, 3].includes(yt.getPlayerState());
  pauseVideo();
  sheetOld = kind === 'set' ? JSON.parse(JSON.stringify(S)) : null;
  s.dataset.kind = kind;
  s.innerHTML = `<div class="wrap"><div class="sh-head"><h2>${kind === 'set' ? 'Einstellungen' : 'Dein Fortschritt'}</h2><button class="ic" id="shClose" type="button" aria-label="Schließen">${I.close}</button></div>${kind === 'set' ? settingsHTML(false) : statsHTML()}</div>`;
  s.hidden = false; s.scrollTop = 0;
  history.pushState({ sheet: 1 }, '');
}
function closeSheet(fromPop) {
  const s = $('#sheet'); if (s.hidden) return;
  if (s.dataset.kind === 'set') { readForm(s); applySettings(sheetOld); }
  s.hidden = true; s.innerHTML = '';
  if (!fromPop && history.state && history.state.sheet) history.back();
  if (!$('#home').hidden) renderHome();
  else {
    if (!yt) makePlayer();
    const it = items[cur];
    if (wasPlaying && it && it.v && ytReady && !userPaused) yt.playVideo();
  }
}
window.addEventListener('popstate', () => closeSheet(true));

document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.id === 'go') return start();
  if (t.dataset.open) return openSheet(t.dataset.open);
  if (t.id === 'shClose') return closeSheet();
  if (t.id === 'bStats') return openSheet('stats');
  if (t.id === 'bSet') return openSheet('set');
  if (t.id === 'bMute') { S.muted = !S.muted; saveS(); syncMute(); return; }
  if (t.id === 'bCards') { S.hide = !S.hide; saveS(); applyUI(); return; }
  if (t.id === 'reset') return confirmBox('Wirklich den ganzen Lernfortschritt löschen? Das lässt sich nicht rückgängig machen.', 'Löschen', () => {
    for (const k in P) delete P[k];
    for (const k in VC) delete VC[k]; VDECK.cards.length = 0; LS.set('vcards', VC);
    Object.assign(ST, { days: [], nd: '', nn: 0, qr: 0, qw: 0 }); saveP(); saveST(); updateTop(); toast('Fortschritt zurückgesetzt.');
  });
  if (t.classList.contains('speak') && t.dataset.id) return speak(CARDS[t.dataset.id]);
});
document.addEventListener('keydown', e => {
  const vw = e.target.closest && e.target.closest('.vw, .dw');
  if (vw && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); vw.click(); return; }
  if (!sheetClosed() || !$('#dlg').hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); go(cur + 1); }
  else if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); go(cur - 1); }
  else if (e.key === ' ') { e.preventDefault(); togglePause(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseVideo(); });

/* ---------- Teilen aus der YouTube-App (PWA share target) ---------- */
{
  const sp = new URLSearchParams(location.search);
  const ids = ytIds([sp.get('url'), sp.get('text'), sp.get('title')].join(' '));
  if (ids.length) {
    const have = new Set(ytIds(S.links));
    S.links = ids.filter(id => !have.has(id)).map(id => 'https://youtube.com/shorts/' + id + '\n').join('') + S.links;
    saveS(); pending = ids;
    history.replaceState(null, '', location.pathname);
    setTimeout(() => toast(ids.length > 1 ? ids.length + ' Shorts gespeichert.' : 'Short gespeichert – er kommt als Nächstes.'), 300);
  }
}

if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
applyUI();
renderHome();
}
