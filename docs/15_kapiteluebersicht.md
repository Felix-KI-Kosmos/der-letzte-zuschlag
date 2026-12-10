# Schritt 8: Kapitelübersicht (Fallpfad) überarbeiten

Auftrag des Nutzers (10.12.2026): Die Kapitelübersicht wird überarbeitet.
- Räume, in denen man noch nicht war, sind ausgegraut und noch nicht freigeschaltet.
- Der nächste Raum wird erst freigeschaltet, wenn das Kapitel davor gelöst ist.
- Die runden Knöpfe über dem Haus sollen weg.

Umsetzung wieder mit Entwickler-Agent und Feedback-Agent, bis „KEINE EINWÄNDE“, höchstens 15 Schleifen. Protokoll in docs/11.

**Reihenfolge:** Die Arbeit beginnt erst, wenn die Smartphone- und Tablet-Schleifen (docs/14) abgeschlossen sind. Beide Aufträge ändern den Fallpfad, auch in `spiel/css/mobil.css`. Die Kapitelübersicht baut auf dem fertigen Mobil-Stand auf und gilt für alle Geräteklassen aus docs/14.

## 1. Ist-Stand

- `fallpfadBildschirm()` in `spiel/js/ui/bildschirme.js` legt auf das Bild `FALLPFAD` sieben runde Knöpfe (`KNOTEN`): Prolog, R1–R5, Epilog.
  - Dazu kommen eine gepunktete Weglinie (`svg.weg`) und Etagen-Schilder am linken Rand (`ETAGEN`).
- Zustände der Knöpfe: `geloest` (grüner Haken), `aktiv` (gelb, pulsiert), `gesperrt` (Schloss).
- **Die Freischaltung ist schon der Reihe nach umgesetzt:**
  - `Spiel.aktiverRaum()` liefert das erste ungelöste Kapitel in der Reihenfolge von `daten.spiel.raeume`.
  - Nur dieses Kapitel und gelöste Kapitel lassen sich anklicken.
  - Gesperrte Räume sind im Bild aber voll farbig. Nur der kleine Knopf zeigt ein Schloss.
- Die Knöpfe verdecken Bildteile (Möbel, Fenster). Mit Weglinie, Schildern und Etagen-Schildern wirkt die Karte unruhig. Siehe `testausgabe/ui-rev/nachher/1280/06_fallpfad_frueh.png`.
- Kapitelreihenfolge und Etagen:

| Kapitel | Raum | Etage |
|---|---|---|
| 1 | R1 Konrads Büro | 2. OG |
| 2 | R2 Restaurierungswerkstatt | Dachgeschoss |
| 3 | R3 Archiv | 1. OG |
| 4 | R4 Sicherheitszentrale | Untergeschoss |
| 5 | R5 Auktionssaal | Erdgeschoss |

## 2. Ziel

Das Haus selbst ist die Kapitelübersicht. Jede Etage ist **ein** Kapitel, und die Etage selbst ist das Bedienelement. Runde Knöpfe gibt es keine mehr.

### 2.1 Etagen als Flächen
- Für jede Etage wird ihr Innenraum im Bild `FALLPFAD` als Fläche bestimmt: Polygon in Bildpixeln (1536 × 1024), umgerechnet in Prozent. Beim Dachgeschoss folgt die Fläche der Dachschräge.
  - Die Außenmauern, Ziegelpfeiler und Geschossdecken liegen außerhalb der Flächen.
  - Das Archiv im 1. OG umfasst beide Bildteile (Regale und Büro).
- Die Etage ist das Bedienelement, z. B. ein `button` mit `clip-path` oder ein SVG-Polygon mit Rolle `button`. Der Klick- bzw. Tippbereich ist die ganze Etage. Auf Touch-Geräten entsteht so automatisch ein großes Ziel.

### 2.2 Zustände

| Zustand | Bild | Schild | Bedienung |
|---|---|---|---|
| **Gesperrt**: Kapitel davor nicht gelöst | Etage **ausgegraut**: entsättigt und abgedunkelt. Die Lichter im Raum wirken aus. Kein Hover-Effekt | Name gedimmt, Schloss-Symbol, Zusatz „Noch verschlossen“ | nicht bedienbar (`aria-disabled`). Ein Tipp zeigt höchstens kurz „Löse zuerst Kapitel X“ |
| **Offen**: aktuelles Kapitel | Etage in voller Farbe, deutlich hervorgehoben, z. B. heller als der Rest oder mit sanft atmendem Licht. Kein Zierrahmen | gelbes Schild, Kapitelnummer und Name. Das ist der eine Blickfang | betritt den Raum (wie „Weiter ermitteln“) |
| **Gelöst** | Etage in voller Farbe | Name, Haken, Sterne | öffnet die Zusammenfassung (wie heute) |

- Das Ausgrauen entsteht im Spiel selbst, etwa als zweite Bildebene mit Filter und per `clip-path` freigestellten farbigen Etagen. **Es gibt keine neuen Bilddateien und keine Änderungen in `media/`.**
- Außen (Himmel, Speicherstadt, Wasser, Fassade) bleibt die Stimmung erhalten. Ausgegraut werden nur die Innenräume gesperrter Etagen.
- Hover, Fokus und Drücken beziehen sich auf die ganze Etage, etwa als Aufhellung und leichtes Anheben des Schilds. Fokusring nach docs/07 4.6, folgt der Etagenform.
- **Freischalten als Belohnung:** Kommt man nach einem gelösten Kapitel zurück auf die Übersicht, wird die nächste Etage sichtbar freigeschaltet. Das Grau weicht der Farbe, das Licht geht an, das Schloss verschwindet. Danach erscheint das gelbe Schild. Kurz (unter 1,5 s), nur einmal pro Kapitel, und bei reduzierter Bewegung ohne Animation.

### 2.3 Schilder
- Ein Schild je Etage an einer **festen, einheitlichen Stelle** innerhalb der Etage, z. B. links oben im Innenraum. Es verdeckt keine wichtigen Bildteile.
- Inhalt: kleine Zeile „Kapitel 1“ und darunter der Raumname, dazu der Zustand (Schloss, gelbe Hervorhebung oder Haken mit Sternen). Die Etagenbezeichnung („2. Obergeschoss“) wandert ins Schild als kleine Zeile oder fällt weg. Die getrennten Etagen-Schilder am Bildrand entfallen.
  - Keine „·“-Trenner, keine kleinen Großbuchstaben-Etiketten (docs/13).
- Neue Texte sind **stumm**: `UI_KAPITEL` („Kapitel {n}“), `UI_KAPITEL_VERSCHLOSSEN` („Noch verschlossen“), `UI_KAPITEL_ZUERST` („Löse zuerst Kapitel {n}.“), `UI_PROLOG_ANSEHEN` („Prolog ansehen“) u. ä. Sie werden in docs/10 Abschnitt 11 eingetragen.

### 2.4 Weg, Prolog, Epilog
- Die Weglinie entfällt. Die Kapitelnummern auf den Schildern geben die Reihenfolge an.
- Prolog und Epilog sind keine Knöpfe im Haus mehr.
  - Prolog: leiser Textknopf „Prolog ansehen“ in der Statusspalte.
  - Epilog: Nach dem letzten Kapitel führt die Primäraktion „Zum Ermittlungsbericht“ dorthin, wie heute.

### 2.5 Statusspalte
- Sie bleibt: Titel, Fortschritt, Kennzahlen, das aktuelle Kapitel und genau eine Primäraktion. Die Primäraktion und die offene Etage führen zum selben Ziel. Doppelte Blickfänge sind zu vermeiden: Die Spalte nennt das Kapitel nur einmal.
- „Fallakte“, „Menü“ und neu „Prolog ansehen“ bleiben Nebenaktionen.

### 2.6 Geräteklassen
- Das gilt für Desktop, Tablet quer und hoch sowie Telefon quer, auch im niedrigen Format mit Safari-Leisten (docs/14).
- Schilder müssen auf allen Größen lesbar bleiben: effektiv ≥ 14 px Name, ≥ 12 px Zusatz.
- Auf kleinen Größen dürfen Schilder auf Kapitelnummer und Name schrumpfen. Der Zustand bleibt dann am Grau, Schloss oder Haken erkennbar.

## 3. Unverändert
- Spiellogik und Freischaltregel (`aktiverRaum`, `raumGeloest`), Spielstände, vertonte Texte, Bilder, `media/`.
- Gestaltungsregeln docs/13, Barrierefreiheit:
  - Tastatur: Etagen in Kapitelreihenfolge per Tab erreichbar, gesperrte überspringen oder mit `aria-disabled` ansagen.
  - Screenreader: Name „Kapitel 1, Konrads Büro, gelöst, 3 von 3 Sternen“.
  - Kontraste: Schilder ≥ 4,5:1, auch auf grauen Etagen.
  - Große Schrift, reduzierte Bewegung.

## 4. Prüfung und Abnahme
- Fotos aller Fallpfad-Zustände außerhalb des Projektordners, weil der Ordner für die Veröffentlichung aufgeräumt ist. Was Testläufe unter `testausgabe/` oder als `node_modules/` neu anlegen, wird am Ende wieder entfernt. Abzulichten sind auf Desktop 1280 und 1920, Tablet hoch und quer sowie Telefon quer und niedrig:
  - Spielbeginn (nur Kapitel 1 offen)
  - jedes Zwischenstadium 1–4 gelöst
  - alles gelöst
  - der Moment des Freischaltens
  - Hover und Fokus
- Automatische Prüfungen:
  - Gesperrte Etagen sind wirklich grau: mittlere Sättigung der Pixel in der Etage deutlich unter der von offenen und gelösten Etagen.
  - Gesperrte Etagen lassen sich nicht anklicken oder antippen.
  - Keine runden Knöpfe und keine Weglinie mehr.
  - Schilder ohne Überdeckung, Kontrast ≥ 4,5:1.
  - Etagenflächen überlappen nicht und liegen innerhalb des Hauses.
  - Dazu Gegenprobe-Fälle.
- Bestehende Prüfungen anpassen, nicht abschwächen (`pruefeFallpfad` usw.).
- Grün am Ende: `npm test`, `npm run test:e2e`, `npm run test:gegenprobe`, `npm run test:ui`, `npm run test:mobil`.
- docs/07 (Fallpfad), docs/10 und `design/styleguide.html` sind nachgezogen.
