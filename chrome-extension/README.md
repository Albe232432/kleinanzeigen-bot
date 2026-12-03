# Kleinanzeigen Gratis-Verlängerer

Version 0.6 schließt nach einer erfolgreichen Verlängerung den nachgeschalteten Hochschieben-Hinweis, bevor die nächste Anzeige bearbeitet wird. Für den Seitenwechsel werden nur Steuerelemente innerhalb der echten Seitennavigation berücksichtigt. Nach dem Klick wird geprüft, ob URL oder aktive Seitennummer tatsächlich geändert wurden. Bleibt die Seite unverändert, stoppt die Erweiterung mit einer Fehlermeldung statt in einer Schleife weiterzuklicken.

Die Pause zwischen Anzeigen ist von 1 bis 3600 Sekunden einstellbar und wird lokal gespeichert. Die Erweiterung wählt ausschließlich `Nur verlängern`.
