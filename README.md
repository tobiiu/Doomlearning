# DoomLearning – Japanisch lernen beim Doomscrollen

Du wischst durch japanische YouTube Shorts. Über jedem Video liegt eine Vokabelkarte
(Wort, Lesung, Romaji, Übersetzung, Beispielsatz zum Anhören). Alle paar Videos kommt ein
Mini-Quiz. Was du kannst, kommt seltener wieder (Lernkartei mit Wiederholungs-Abständen).

- 321 Karten in 11 Themen: Hiragana, Katakana, Shorts-Japanisch (Slang aus Videos),
  Alltagssätze, Essen, Tiere & Natur, Menschen, Orte, Zeit & Zahlen, Verben, Adjektive
- Video-Titel lassen sich per Knopf ins Deutsche übersetzen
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

## 3. YouTube-Schlüssel (für den endlosen Feed)

Ohne Schlüssel gibt es nur Vokabelkarten oder deine eigenen Shorts-Links.
Mit Schlüssel sucht die App selbst japanische Shorts zu deinen Themen.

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

## Am PC testen

```powershell
python -m http.server 8642 --directory D:\DoomLearning
```

Dann <http://localhost:8642> im Browser öffnen. Mit Pfeil hoch/runter wischst du, die Leertaste pausiert.

## Gut zu wissen

- Manche Videos erlauben kein Einbetten. Die App überspringt sie automatisch.
- Fortschritt und Einstellungen liegen nur im Browser deines Handys. Wenn du die
  Website-Daten von Chrome löschst, ist der Fortschritt weg.
- Für die Titel-Übersetzung schickt die App nur den Videotitel an den kostenlosen Dienst MyMemory.
- Eigene Vokabeln ergänzen: in `vocab.js` eine Zeile im Format
  `Wort|Lesung|Romaji|Deutsch|Beispielsatz|Beispiel-Romaji|Beispiel-Deutsch` hinzufügen.
