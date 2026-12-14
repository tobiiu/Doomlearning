# DoomLearning – Japanisch lernen beim Doomscrollen

Du wischst durch japanische YouTube Shorts mit Live-Untertiteln: Japanisch mit Furigana,
Romaji und deutscher Übersetzung. Die Vokabelkarte zeigt ein Wort, das **im Video gesagt wird**,
passend zu deinem Level (Anfänger, Mittelstufe, Fortgeschritten), mit dem Satz aus dem Video und einem
Knopf, der genau diese Stelle noch einmal abspielt. Alle paar Videos kommt ein Mini-Quiz. Was du kannst,
kommt seltener wieder (Lernkartei mit Wiederholungs-Abständen).

- Untertitel und Vokabeln kommen aus den Transkripten der Shorts, vorbereitet von deinem PC (Abschnitt 4)
- Jedes Wort im Untertitel antippen: Es wird zur Karte, mit Lesung, Bedeutung und JLPT-Stufe (N5 bis N1).
  Rot unterstrichen sind die ausgewählten Lernwörter, deren Bedeutung zum Satz passt.
- Dazu 321 Grundlagen-Karten in 11 Themen (Hiragana, Katakana, Alltagssätze …) für Videos ohne Untertitel
- Vorlesen mit der japanischen Stimme deines Handys
- Fortschritt, Serie (Tage am Stück) und knifflige Karten
- Läuft als App auf Android (Web-App, installierbar über Chrome)

## 1. App ins Netz stellen (einmalig, kostenlos, ca. 5 Min.)

Die App braucht eine HTTPS-Adresse, damit Chrome sie als App installieren kann.
Am einfachsten mit GitHub Pages:

1. Auf <https://github.com> anmelden (oder kostenloses Konto anlegen).
2. Oben rechts **+ → New repository**, Name z. B. `doomlearning`, **Public**, **Create repository**.
3. Auf der leeren Repo-Seite **uploading an existing file** anklicken und diese Dateien
   hineinziehen: `index.html`, `app.js`, `vocab.js`, `style.css`, `sw.js`,
   `manifest.webmanifest` und den Ordner `icons`. Dann **Commit changes**.
4. Im Repo **Settings → Pages**: Unter „Branch“ `main` und `/ (root)` wählen, **Save**.
5. Nach ca. einer Minute steht oben die Adresse, z. B.
   `https://DEINNAME.github.io/doomlearning/`.

**Achtung, `config.js`:** In dieser Datei steht dein YouTube-Schlüssel. Ein Public-Repo
kann jeder lesen. Lade sie deshalb nur hoch, wenn der Schlüssel eingeschränkt ist (siehe Abschnitt 3).
Am besten legst du dafür einen **zweiten Schlüssel nur für DoomLearning** an. So funktionieren andere
Projekte, die deinen ersten Schlüssel nutzen, weiter wie bisher.
Ohne `config.js` läuft die App genauso. Dann trägst du den Schlüssel einmal in der App auf dem Handy ein.

## 2. Auf dem Handy installieren

1. Die Adresse in **Chrome** auf dem Android-Handy öffnen.
2. Menü **⋮ → App installieren** (oder „Zum Startbildschirm hinzufügen“).
3. DoomLearning öffnet sich jetzt im Vollbild wie eine normale App.

Bonus: In der YouTube-App bei einem Short **Teilen → DoomLearning** tippen. Der Short wird
dann gespeichert und als Nächstes abgespielt.

## 3. YouTube-Schlüssel

Den Schlüssel braucht vor allem der PC-Generator (Abschnitt 4), er liest ihn aus `config.js`.
**Auf dem Handy ist er optional:** Dort kommen die Shorts mit Untertiteln aus dem Repo. Mit eigenem
Schlüssel sucht die App zusätzlich selbst Shorts, dann aber ohne Untertitel.

1. <https://console.cloud.google.com/apis/library/youtube.googleapis.com> öffnen und anmelden.
2. Oben ein neues Projekt anlegen (Name egal).
3. **YouTube Data API v3 → Aktivieren**.
4. **Anmeldedaten → Anmeldedaten erstellen → API-Schlüssel**.
5. Schlüssel in der App unter **Einstellungen → YouTube-API-Schlüssel** einfügen,
   oder in `config.js` eintragen (`youtubeKey: '…'`). Ein Schlüssel in den Einstellungen hat Vorrang.

Empfohlen: Den Schlüssel unter „Bearbeiten“ einschränken auf
- **Websites**: `https://DEINNAME.github.io/*`
- **API**: YouTube Data API v3

Das kostenlose Tageskontingent reicht für rund 100 Nachlade-Runden, also mehrere Tausend Shorts am Tag.

## 4. Shorts mit Untertiteln vorbereiten (auf dem PC)

Eine Web-App auf dem Handy kommt nicht an die Transkripte der Videos. Darum bereitet dein PC sie vor:
**`Shorts_vorbereiten.bat` doppelklicken.** Das Programm (`generator/feed.py`)

1. sucht neue japanische Shorts zu allen Themen (YouTube-Schlüssel aus `config.js`),
2. holt das japanische Transkript; Videos ohne Transkript werden übersprungen,
3. zerlegt die Sätze mit MeCab (UniDic) in Wörter mit Lesung und Romaji,
4. schlägt jedes Wort im Wörterbuch JMdict nach und ordnet es einer JLPT-Stufe zu,
5. lässt das lokale KI-Modell **Qwen3.5 9B** in Ollama die Sätze übersetzen, die passende Bedeutung wählen
   und das Level von Wörtern ohne JLPT-Stufe einschätzen. Für jedes Wort macht es außerdem einmal eine kurze
   deutsche Grundbedeutung (gespeichert in `generator/daten/kurz_de.json`), weil die deutschen JMdict-Einträge
   oft mit seltenen Bedeutungen anfangen. Passt eine Bedeutung des Modells nur zu einem anderen Wort im Video,
   nimmt der Generator die aus dem Wörterbuch,
6. lädt den Ordner `feed/` zu GitHub hoch. Etwa eine Minute später hat die App die neuen Shorts.

Voraussetzungen: Python, [Ollama](https://ollama.com) mit `ollama pull qwen3.5:9b` und git mit
Schreibzugriff auf das Repo. Beim ersten Start richtet die bat-Datei MeCab ein und lädt JMdict und die JLPT-Listen (ca. 70 MB).

Dauer: etwa 30 Sekunden pro Short auf einer RTX 4060, also rund 20 Minuten für 40 Shorts.
Der YouTube-Schlüssel wird dabei mit höchstens 12 Suchanfragen belastet (1.200 von 10.000 Einheiten am Tag).

Optionen (an die bat-Datei anhängen):

| Option | Bedeutung |
|---|---|
| `--neu 80` | so viele neue Shorts (Standard 40) |
| `--themen food,animals` | nur diese Themen (`funny, animals, food, japan, street, anime, games, facts, music, sport, learn, life`) |
| `--modell qwen3:8b` | anderes Ollama-Modell |
| `--auffrischen` | vorhandene Shorts neu zerlegen (Wörterbuch, JLPT), ohne YouTube und ohne KI |

**Täglich automatisch:** Windows-Aufgabenplanung → „Einfache Aufgabe erstellen“ → täglich →
„Programm starten“: `D:\DoomLearning\Shorts_vorbereiten.bat`, Argumente `--neu 40`.
Der PC muss zu der Zeit an sein.

Gut zu wissen: Die automatischen Transkripte von YouTube sind nicht fehlerfrei, und das lokale Modell
übersetzt Dialekt (z. B. Kansai-ben) oder Slang manchmal daneben. Die Wortbedeutungen stammen aus JMdict
und sind deshalb meist zuverlässiger als die Satz-Übersetzungen.

## Am PC testen

```powershell
python -m http.server 8642 --directory D:\DoomLearning
```

Dann <http://localhost:8642> im Browser öffnen. Mit Pfeil hoch/runter wischst du, die Leertaste pausiert.

## Gut zu wissen

- Manche Videos erlauben kein Einbetten. Die App überspringt sie automatisch.
- Fortschritt und Einstellungen liegen nur im Browser deines Handys. Wenn du die
  Website-Daten von Chrome löschst, ist der Fortschritt weg.
- Für die Titel-Übersetzung (nur bei Shorts ohne vorbereitete Daten) schickt die App den Videotitel an den kostenlosen Dienst MyMemory.
- Wörterbuch: [JMdict](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project) der
  Electronic Dictionary Research and Development Group, Lizenz CC BY-SA 4.0. Wortzerlegung: MeCab mit UniDic.
- JLPT-Stufen: Listen von [Jonathan Waller](http://www.tanos.co.uk/jlpt/) (CC BY), den JMdict-Einträgen zugeordnet von
  [yomitan-jlpt-vocab](https://github.com/stephenmk/yomitan-jlpt-vocab) (CC BY-SA 4.0). Offizielle JLPT-Listen gibt es nicht,
  die Stufen sind eine Schätzung.
- Eigene Vokabeln ergänzen: in `vocab.js` eine Zeile im Format
  `Wort|Lesung|Romaji|Deutsch|Beispielsatz|Beispiel-Romaji|Beispiel-Deutsch` hinzufügen.
