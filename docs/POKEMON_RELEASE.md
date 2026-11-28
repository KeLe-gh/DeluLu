# Pokémon: aktueller Entwicklungsstand und spätere Freigabe

Die Entwicklung bleibt auf dev/pokemon, mit dem bestehenden Supabase-Projekt wxedrnhdoodthdqvoymu und Kevins bisherigem Konto. ZIP-Importe führen keine Veröffentlichung aus.

## Aktuelles Pokédex-Update installieren

Auf Inkrement 6 plus Handy-ID-Fix anwenden. Nur die neue Datei 01-pokemon-pokedex-update.sql aus dem ZIP in Supabase ausführen; sie entspricht Migration 20261128190000_pokemon_pokedex.sql. Frühere Migrationen sind bereits installiert und werden nicht erneut ausgeführt. Das neue SQL ist wiederholbar und ändert keine Event-Freigabe.

Danach npm run build und node scripts/pokemon-dev.mjs --connected starten. Der Launcher öffnet die echte App mit bestehenden Zugangsdaten und regulärer Zeit. Testknöpfe, erzwungene Shinys/Arten und das beschleunigte 10-Sekunden-Intervall sind entfernt. Alte Test-Umgebungsvariablen sind wirkungslos; der alte Test-RPC ist für Browserkonten gesperrt.

Der gemeinsame Countdown wartet zufällig 30 Sekunden bis 5 Minuten, auch beim ersten Auftauchen. Navigation zwischen allen App-Bereichen setzt ihn nicht zurück. Versteckte Tabs pausieren ihn; Eingaben, Ziehen und Dialoge verschieben eine fällige Begegnung. Ein vollständiges Neuladen beginnt eine neue Wartezeit.

## Auf dem iPhone prüfen

Die vom Mac-Server gedruckte Network-Adresse im selben WLAN öffnen oder die getrennte dev/pokemon-Vercel-Preview verwenden. Für eine verbundene Preview reicht VITE_ENABLE_POKEMON=true; VITE_POKEMON_LAB bleibt aus. Bestehende Supabase-/Chat-/Push-Werte erhalten.

- Legendäre Ziele beim Fangen bewegen sich 30 % schneller als zuvor (2.21 statt 1.7 relativ zu normalen Zielen). Mysteriöse und normale Pokémon bleiben unverändert. Reduzierte Bewegung bleibt berücksichtigt.
- Im Pokédex auf ein gefangenes Pokémon tippen: Eine kurze deutsche Beschreibung, Typen, typbedingte Schwächen, Grösse/Gewicht und sechs Basiswerte erscheinen. 2× und 4× berücksichtigen beide Typen und Immunitäten, jedoch keine Fähigkeiten oder Kampf-Transformationen.
- Mit einem gefangenen Shiny zwischen Normal und Shiny wechseln. Detail und Übersicht zeigen die Wahl; nach Neuladen bzw. auf einem zweiten Gerät bleibt sie pro Konto erhalten. Auch wenn bisher nur das Shiny gefangen wurde, lässt sich das normale Bild ansehen; dadurch wird kein normaler Fang vergeben.
- Die Tagesbegegnung bleibt einmal pro Schweizer Tag verfügbar; fehlgeschlagene/abgebrochene/abgelaufene Besuche verbrauchen sie. Wiederholte Anfragen vergeben keinen zweiten Fang.
- Poké-Deko und das kleine Teddiursa am Logo bleiben optional und folgen der gespeicherten Wahl. Modus ausblenden, Listen-/Tier-Gesten und neue Einträge weiter prüfen.

Ein tatsächlicher Safari/PWA-Test bleibt beim Nutzer; lokale automatisierte Browsertests verwenden Chromium mit Touch-Emulation.

## Freigabe erst nach Zustimmung

Die beiden Freigaben bleiben unabhängig: VITE_ENABLE_POKEMON=true für einen späteren main-/Production-Build und das bewusste Ausführen von supabase/setup/pokemon_release.sql für normale Konten. Erst nach Abschluss und Zustimmung dev/pokemon nach main übernehmen. Der Installer macht das nicht.

supabase/setup/pokemon_pause.sql schränkt den Zugriff wieder auf bisher eingeschriebene Konten ein, ohne Fänge zu löschen. Die Freigabe-/Pause-Schalter sind keine Datenbank-Wiederherstellung.

## Speicher

Pokédex-Informationen stehen einmalig als kompakter lokaler Datensatz in der App. Ungefangene Einträge bleiben gesperrt; ihre Detailansicht wird nicht gerendert. Für vorhandene deutsche Sonne-/Mond-Einträge lädt die App auf Wunsch beim Öffnen der gefangenen Art den Originaltext aus dem offiziellen PokéAPI-Datenarchiv, mit Sitzungs-Cache und lokalem Text als Fallback. Die Normal-/Shiny-Wahl speichert nur boolesche Werte je Art/Konto in pokemon_settings, begrenzt auf 8192 Bytes. Es werden weder neue Bilddateien noch Katalogkopien dafür erzeugt. Bestehende Fangzähler, tägliche Quittung und Bildbereinigung gelten weiter.

## Zusatz nach dem Text-Update

Das ZIP delulu-pokedex-caught fügt den Fang-Guard, bevorzugte Sonne-/Mond-Texte und zehn weitere Arten hinzu. Nur die neue 01-pokemon-more-species.sql im bestehenden Supabase-Projekt ausführen; sie entspricht 20261128200000_pokemon_roster_additions.sql und ist wiederholbar. Sie fügt ausschliesslich neue Arten/Bildzuordnungen hinzu und verändert weder bestehende Fänge noch den Freigabeschalter. Alle früheren Migrationen sind bereits vorhanden und werden nicht erneut ausgeführt. Die Entwicklung bleibt auf dev/pokemon.

## Nach einem Fang direkt zum Pokédex

Nach erfolgreich bestätigtem Speichern zeigt das Fang-Popup den zusätzlichen Knopf «Pokédex-Eintrag ansehen». Er ersetzt das Fangfenster durch den Eintrag genau dieser Art, auch wenn die Begegnung in einer Liste, Tierliste oder einem anderen App-Bereich stattfand. Die aktuelle Seite bleibt erhalten; Schliessen führt zurück zu ihr, der Zurück-Pfeil zur Pokédex-Übersicht. Der Vorgang speichert den Fang nicht erneut. Während des Speicherns oder bei unbestätigtem Ergebnis bleibt der neue Knopf gesperrt. Die bisherigen Fertig-/Wiederholen-Aktionen bleiben bestehen. Keine SQL-Änderung erforderlich; auf delulu-pokedex-caught aufbauen.
