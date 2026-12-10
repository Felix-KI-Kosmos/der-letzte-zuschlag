# Der letzte Zuschlag

Ein Kriminalfall in der Hamburger Speicherstadt: ein Escape Game für den Browser mit 5 Räumen, Rätseln, einer Begleitfigur am Telefon und vollständiger deutscher Vertonung. Läuft am Desktop, auf dem Tablet (quer und hoch) und auf dem Smartphone (quer).

## Spielen

**Online spielen:** https://felix-ki-kosmos.github.io/der-letzte-zuschlag/

Lokal:

Das Spiel liegt fertig in `spiel/` und braucht keinen Build-Schritt. Es muss über einen Webserver laufen, weil es ES-Module nutzt:

```bash
python3 -m http.server 8123
```

Danach im Browser öffnen: `http://localhost:8123/spiel/`

Zum Veröffentlichen genügt der Ordner `spiel/` auf einem beliebigen statischen Webspace.

## Entwickeln

```bash
npm install          # Schriften und playwright-core (für die Tests)
npm run assets       # Bilder, Ton, Icons und Schriften aus media/ nach spiel/assets/ bauen
```

| Befehl | Prüft |
|---|---|
| `npm test` | Spiellogik, Lösungen, Daten, Spielstand |
| `npm run test:e2e` | komplettes Durchspielen in Chrome |
| `npm run test:ui` | Oberfläche bei 1280 und 1920 px, auch mit großer Schrift |
| `npm run test:mobil` | 22 Telefon- und Tablet-Ansichten, Touch-Durchläufe, Ladezeiten |
| `npm run test:gegenprobe` | ob die UI-Prüfungen eingeschleuste Fehler erkennen |

Die Tests brauchen ein installiertes Google Chrome. Ihre Ausgaben landen in `testausgabe/`.

## Ordner

| Ordner | Inhalt |
|---|---|
| `spiel/` | das fertige Spiel (HTML, CSS, JS, Daten, gebaute Assets) |
| `media/` | Quellmedien: Bilder (PNG), Sprachaufnahmen (MP3), Icons |
| `docs/` | Konzept, Geschichte, Rätsel, Texte, Design, Technik, Prüfberichte (00–16) |
| `design/` | Styleguide und Bildwerkzeuge |
| `werkzeuge/` | Asset-Build und Tests |
| `tts/` | Skripte für die lokale Vertonung (Qwen3-TTS, siehe docs/09) |

Einstieg in die Doku: `docs/00_projektentscheidungen.md`, Technik in `docs/10_technik.md`.

## Lizenzen und Herkunft

- **Schriften:** Nunito, Courier Prime, Caveat, JetBrains Mono, alle unter der SIL Open Font License, selbst gehostet.
- **Stimmen:** lokal erzeugt mit Qwen3-TTS (Apache 2.0) und mit Whisper geprüft (MIT). Keine Aufnahmen echter Sprecher.
- **Bilder:** KI-generiert nach den Prompts in `docs/08` und `docs/12`.
- **Klänge und Atmosphäre:** zur Laufzeit per Web Audio erzeugt, keine fremden Dateien.

Alle Figuren und Ereignisse sind frei erfunden.
