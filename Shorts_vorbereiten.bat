@echo off
rem DoomLearning: neue Shorts mit Transkript, Uebersetzung und Vokabeln vorbereiten und hochladen.
rem Doppelklick = 40 neue Shorts. Mit Argumenten z. B.:  Shorts_vorbereiten.bat --neu 80
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
  echo Erster Start: richte Python-Umgebung ein ...
  python -m venv .venv || goto fehler
  ".venv\Scripts\python.exe" -m pip install --timeout 120 -r generator\requirements.txt || goto fehler
)
if not exist "generator\daten" mkdir "generator\daten"
if not exist "generator\daten\JMdict.gz" (
  echo Lade das Woerterbuch JMdict ^(22 MB^) ...
  curl -L -o "generator\daten\JMdict.gz" http://ftp.edrdg.org/pub/Nihongo/JMdict.gz || goto fehler
)
if not exist "generator\daten\jlpt\n5.csv" (
  echo Lade die JLPT-Wortlisten ...
  if not exist "generator\daten\jlpt" mkdir "generator\daten\jlpt"
  for %%n in (1 2 3 4 5) do curl -sfL -o "generator\daten\jlpt\n%%n.csv" https://raw.githubusercontent.com/stephenmk/yomitan-jlpt-vocab/HEAD/original_data/n%%n.csv || goto fehler
)
".venv\Scripts\python.exe" -X utf8 generator\feed.py --hochladen %*
if "%~1"=="" pause
exit /b

:fehler
echo Einrichtung fehlgeschlagen.
pause
exit /b 1
