# Kleinanzeigen Gratis-Verlängerer

Version 0.4 verlängert nacheinander alle aktuell aktiven Anzeigen. Nach jeder erfolgreichen Verlängerung wird auf derselben Seite erneut gesucht. Sind dort keine aktiven Buttons mehr vorhanden, wird über die sichtbare Seitennavigation zur nächsten Seite gewechselt. Bei jedem Fehler stoppt der Ablauf und speichert die genaue Meldung.

## Installation

1. `chrome://extensions` öffnen.
2. Entwicklermodus aktivieren.
3. `Entpackte Erweiterung laden` wählen.
4. Diesen Ordner auswählen oder bei einer bestehenden Installation auf `Neu laden` klicken.
5. Unter `Meins > Anzeigen` Seite 1 öffnen.
6. Erweiterung öffnen und `Alle kostenlosen Verlängerungen starten` wählen.

Das Protokoll bleibt in `chrome.storage.local` gespeichert. Die Erweiterung wählt ausschließlich `Nur verlängern` und bucht keine kostenpflichtige Hochschieb-Option.
