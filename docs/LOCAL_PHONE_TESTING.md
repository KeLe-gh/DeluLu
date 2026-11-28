# Lokale Handy-Tests

Mac und iPhone im selben WLAN, den Entwicklungsserver auf dem Mac laufen lassen und die von Vite gedruckte Network-Adresse auf dem iPhone öffnen:

```bash
node scripts/pokemon-dev.mjs --connected
```

`localhost` auf dem iPhone bezeichnet das iPhone selbst. Beim Aufruf einer HTTP-WLAN-Adresse stehen manche Browserfunktionen nicht zur Verfügung. Insbesondere ist `crypto.randomUUID()` dort nicht verfügbar, obwohl es auf dem Mac unter localhost funktioniert.

## Korrigierte ID-Erzeugung

Alle Anlegeformulare, Bild-Uploads und Chat-Nachrichten verwenden `src/shared/ids/createId.ts`. Der Helfer bevorzugt die native UUID-Funktion; falls sie fehlt, erzeugt er eine UUID v4 mit `crypto.getRandomValues()`. Die bestehende Pokémon-Ausweichlösung verwendet denselben Helfer. Es werden keine schwachen Zufallszahlen aus Math.random verwendet.

Damit werden insbesondere der leere/schwarze Bildschirm beim Hinzufügen eines Tierlisten-Eintrags und die Toplisten-Meldung «Speichern konnte nicht bestätigt werden» beim lokalen Handy-Test behoben. Der Fehler wurde vor dem Fix an einer echten HTTP-IP-Origin mit fehlender randomUUID-Funktion reproduziert. Die Datenbank-Schnittstellen und das UUID-Format ändern sich nicht; es gibt keinen SQL-Schritt.

Nach dem Import den Server neu starten und die Safari-Seite neu laden. In einer Topliste einen neuen Eintrag speichern, in einer klassischen Tierliste und einem Kuchen jeweils einen neuen Eintrag anlegen und danach die Seite neu laden. Die Einträge sollen erhalten bleiben. Auch das Anlegen aus dem Katalog und Bildänderungen sind im lokalen Browser-Test geprüft.

Optionaler Test des gemeinsamen ID-Helfers:

```bash
node scripts/test-ids.mjs
```

Testberichte verwenden lokale Datenbank-/Browser-Fixtures. Ein abschliessender Check auf dem tatsächlichen iPhone bleibt erforderlich. Es erfolgt keine automatische Veröffentlichung.
