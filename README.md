# Österreich 2040 – Mission Energiewende

Browser-Regierungssimulation für 10–15 Schüler/innen (Physik-Escape-Room, 45 Minuten). Keine Installation, kein Download.

## So spielt ihr
1. **Beamer-Laptop (Lehrkraft):** Seite öffnen → „Ich leite das Spiel“ → **Neues Spiel erstellen**. Am Beamer erscheint ein **Spielcode** (z. B. `K7Q2`).
2. Oben rechts **„Steuerung öffnen“** → Lehrer-Dashboard im zweiten Fenster (am besten auf dem Laptop-Bildschirm, Beamer als erweiterter Bildschirm). Dort den **Escape-Code** eures Schlosses eintragen.
3. **Schüler:** dieselbe Seite öffnen, Code eingeben, Namen eingeben → automatisch in der Lobby mit eigenem Ministerium.
4. Im Dashboard **Spiel starten**.

Das Beamer-Fenster ist das „Gehirn“ des Spiels: Es muss die ganze Zeit offen bleiben. Wird es versehentlich geschlossen oder neu geladen: wieder öffnen → „Laufendes Spiel fortsetzen“ – die Schüler kommen mit demselben Code automatisch zurück. Schüler, die ihren Tab schließen, kommen beim erneuten Öffnen automatisch zurück (oder mit ihrer 4-stelligen Spiel-ID).

## Technik
Statische Webseite. Die Spiellogik läuft im Browser des Beamer-Laptops. Die Laptops verbinden sich über einen kostenlosen öffentlichen MQTT-Vermittlungsserver (HiveMQ, mit EMQX und Mosquitto als Ausweich). Deshalb funktioniert es auch in Schul-WLANs, in denen sich Geräte nicht gegenseitig sehen. Benötigt Internet auf allen Geräten.
