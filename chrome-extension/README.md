# Kleinanzeigen Gratis-Verlängerer

Version 0.5 verlängert nacheinander alle aktuell aktiven Anzeigen über alle sichtbaren Ergebnisseiten. Zwischen zwei Anzeigen wartet die Erweiterung eine selbst einstellbare Zeit von 1 bis 3600 Sekunden. Der Standardwert beträgt 10 Sekunden und wird lokal gespeichert.

Während der Pause zeigt die Erweiterung die verbleibenden Sekunden an. Der Ablauf kann auch während der Pause gestoppt werden. Bei jedem Fehler stoppt die Automatik und speichert die genaue Meldung.

## Installation

1. `chrome://extensions` öffnen.
2. Entwicklermodus aktivieren.
3. Bei der vorhandenen Erweiterung `Neu laden` klicken oder den Ordner erneut laden.
4. Unter `Meins > Anzeigen` Seite 1 öffnen.
5. Gewünschte Pause in Sekunden eintragen.
6. `Alle kostenlosen Verlängerungen starten` wählen.

Die Erweiterung wählt ausschließlich `Nur verlängern` und bucht keine kostenpflichtige Hochschieb-Option.
