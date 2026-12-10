# Schritt 3a – Visuelles Design und UI-Konzept

Bezieht sich auf: [02_spielkonzept.md](02_spielkonzept.md), [04_raetseldesign.md](04_raetseldesign.md). Verbindliche Gestaltungsregeln: [13_ui_ueberarbeitung.md](13_ui_ueberarbeitung.md)
Vorschau: [design/styleguide.html](../design/styleguide.html) · Icons: `media/icons/`

---

## 1. Recherche und Quellen

- **Mobbin:** wurde wie vereinbart angefragt. Jede Suche wurde abgelehnt, weil der Zugriff über die Schnittstelle einen bezahlten Mobbin-Tarif voraussetzt. Auf Wunsch des Nutzers geht es ohne Mobbin weiter.
- **Grundlage:** allgemeine, öffentlich beschriebene Gestaltungsgrundsätze spielerischer Apps (runde Formen, taktile Knöpfe, sofortige Rückmeldung, Fortschrittspfad, Begleitfigur).
- **Grundsatz:** Wir übernehmen nur allgemeine **Prinzipien**, keine fremden Markenelemente, Schriften, Farben oder Figuren. Das Spiel hat eine eigene Identität.

## 2. Gestaltungsprinzipien

| Prinzip | Umsetzung in „Der letzte Zuschlag“ |
|---|---|
| Fortschritt als **Pfad** mit runden Stationen | **Fallpfad:** 5 Räume als runde Knoten im Zickzack über einem Gebäudeschnitt des Speichers |
| **Dicke, runde 3D-Knöpfe** (dunklere Unterkante, „drücken“ beim Klick) | Alle Knöpfe, Tastenfelder und Inventarfelder |
| Sofortiges **Feedback-Panel** von unten (grün/rot) | „Richtig erkannt!“ / „Das passt noch nicht“ mit Hannes Porträt |
| **Begleitfigur** mit Sprechblase, ermutigend | Hanne Voss als Figur mit Sprechblasen, immer freundlich, nie herablassend |
| **Kräftige, gesättigte Farben** auf ruhigem Grund | Leuchtende Akzente (Laternen-Gelb, Signal-Grün, Backstein-Rot) auf Nachtblau |
| **Runde, freundliche Schrift**, sehr fette Überschriften | Nunito (Open Source) in den Gewichten 700, 800 und 900 |
| **Flache, geometrische Illustrationen** ohne Konturlinien | Bildstil „Speicherstadt Noir“: flach, geometrisch, aber mit nächtlicher Lichtstimmung |
| **Fortschrittsbalken** und **Belohnungsmomente** | Spuren-Balken pro Raum, Sterne, „Raum gelöst!“-Animation mit Konfetti |
| **Kurze, freundliche Texte** | Raumziele in einem Satz, Rückmeldungen in einem Satz |

## 3. Was wir bewusst anders machen

| Thema | Unterschied | Grund |
|---|---|---|
| Grundton | Dunkles **Nachtblau** statt Weiß | Krimi für Erwachsene, Nachtszene, Atmosphäre |
| Stimmung | Kein Daueroptimismus. Hanne bleibt freundlich, aber die Geschichte ist ernst. | Es geht um einen Mord |
| Gamification | Keine Streaks, keine Leben, kein Zeitdruck | Ein abgeschlossenes Spiel, keine tägliche Lern-App |
| Dokumente | Papier-Optik mit Schreibmaschinen- und Handschrift | Beweisstücke sollen sich „echt“ anfühlen |

---

## 4. Design-System (seit der UI-Überarbeitung)

Die verbindlichen Gestaltungsregeln stehen in [13_ui_ueberarbeitung.md](13_ui_ueberarbeitung.md), Abschnitt 4. Dieses Kapitel beschreibt, wie sie im Code umgesetzt sind. Alle Tokens und Bausteine liegen in `spiel/css/basis.css`. Die Vorschau zeigt [design/styleguide.html](../design/styleguide.html).

**Kurz gefasst:**
- Jede Ansicht hat **eine** Fläche (Container-Ebene). Darin stehen die Inhalte frei und werden über Abstand und Schrift gegliedert.
- Jede Ansicht hat **eine** Primäraktion (gelber 3D-Knopf). Alles andere ist leiser.
- Tiefe entsteht nur über die feste Unterkante in der dunkleren Tonstufe derselben Farbe. Es gibt keine weichen Schatten, keine Zierrahmen und keine Seitenstriche.
- Eine Auswahl zeigt sich über Füllung und Eindrücken, nicht über einen Rahmen. Ausnahme ist der Tastaturfokus (siehe 4.6).
- Es gibt keine fest gesetzten Hex-Farben außerhalb von `:root`. Ausgenommen sind Farben der Spielwelt (Papiersorten, Monitor, Fax, UV-Licht, Messing-Drehscheibe, Szenen-Überlagerungen). Sie sind im CSS als solche kommentiert.

### 4.1 Farben

**Nacht (Grund):**

| Token | Hex | Verwendung |
|---|---|---|
| `--nacht-950` | `#070D1A` | Unterkante dunkler Elemente, Abdunklung |
| `--nacht-900` | `#0B1324` | Hintergrund, Eingabefelder, Unterkante der Flächen |
| `--nacht-800` | `#14213D` | Spielleiste, Banner |
| `--nacht-700` | `#1E2F52` | **Fläche** (`--flaeche`) für Dialoge und Panels |
| `--nacht-600` | `#2A3F69` | Sekundärknopf, wählbare Elemente, gesperrte Knoten |
| `--nacht-550` | `#33497A` | Hover auf wählbaren Elementen und Tasten |
| `--nacht-500` | `#3B5285` | leere Sterne |
| `--text-hell` | `#F4F6FB` | Text auf dunklem Grund |
| `--text-gedimmt` | `#B4C0DA` | Nebentext. Aufgehellt von `#A9B6D3`, damit er auch auf Nacht-600 die Schwelle von 4,5:1 schafft. |
| `--spur` | `rgba(244,246,251,.38)` | leere Spur von Balken und Reglern. Hebt sich als Grafik auf Nacht-900 mit 3,56:1 und auf Nacht-700 mit 3,08:1 ab (Befund 57). Die früheren Spuren in Nacht-900 bzw. Nacht-600 kamen nur auf 1,0 bis 1,8:1. |
| `--abdunkeln` | `rgba(7,13,26,.86)` | Abdunklung über Bildern |
| `--blase-kante` | `#C3CCE0` | Unterkante der weißen Sprechblase |

**Akzente:** Jede Akzentfarbe hat eine Unterkante, eine Textstufe für Schrift auf dunklem Grund und eine tiefe Stufe für getönte Flächen.

| Rolle | Farbe | Unterkante | Text auf Dunkel | Tief | Verwendung |
|---|---|---|---|---|---|
| Laternen-Gelb (Primär) | `#FFB020` | `#C98500` | `--gelb-hell` `#FFE2A6` | – | Primärknopf, aktive Station, Punkte, gewählter Zustand (`--gelb-hell`) |
| Signal-Grün (Erfolg) | `#3DCC7A` | `#239551` | `#6BE39E` | `#143D2B` | richtig, gelöst, Fortschrittsbalken, Rückmeldungsband (Tief) |
| Backstein-Rot (Fehler) | `#E5533D` | `#A8341F` | `#FF8F7A` | `#45191C` | falsch, Widerspruch, Auflegen, Rückmeldungsband (Tief) |
| Fleet-Türkis (Hanne) | `#2EC4C9` | `#1A8E92` | – | `#12464A` | Hanne, Hinweisstufen, aktiver Reiter |
| Beweis-Violett | `#9B7BFF` | `#6E4FDB` | `#C4B2FF` | `#2B2152` | Inventar, Fallakte, Beweise |

**Akzentschrift auf Papier oder weißer Blase** (Stufe `-tinte`): `--gruen-tinte` `#1C6A3B` (Alibi, „überführt“), `--rot-tinte` `#8E2A17` (Widerspruch), `--tuerkis-tinte` `#0E6A6E` („Denkanstoß“ in Hannes Blase).

**Papier (Dokumente und Fallakte):** `--papier` `#F7F1E3`, `--papier-alt` `#EADFC4`, `--papier-kante` `#D9CBA8` (Unterkante), `--tinte` `#22252B`, `--papier-tinte-2` `#5E5035` (Nebentext, 6,9:1), `--tinte-blau` `#2B4C9B`.

**Kontrast (WCAG AA):** Auf den Akzentfarben steht immer dunkler Text (Nacht-900). Auf Nacht-Flächen steht heller oder gedimmter Text, Akzentschrift nutzt die Text-Stufe. Die E2E-Prüfung `pruefeKontraste` misst bei jedem Foto alle sichtbaren Texte nach (4,5:1, große Schrift 3:1). Liegt unter einem Text ein Bild, ein Verlauf oder eine verringerte Deckkraft, misst `pruefeKontrastPixel` im Bildschirmfoto nach. Das betrifft zum Beispiel die Spielleiste über dem Raumbild. Maßgeblich ist das 5-%-Quantil der Pixel. Dieselbe Messung prüft die Balken-Spur auf 3:1 (siehe [10_technik.md](10_technik.md)).

### 4.2 Schrift

Nunito bleibt die Schrift, dazu Courier Prime, Caveat und JetBrains Mono für die Dokumente. Alle sind selbst gehostet. Die Typo-Staffel hat sechs Stufen:

| Token | Größe | Rolle |
|---|---|---|
| `--t-titel` | 40 px / 900 | Bildschirmtitel („Fall Albers“, „Raum gelöst!“) |
| `--t-1` | 28 px / 900 | Dialogtitel, Berichtsrang |
| `--t-2` | 20 px / 900 | Zwischenüberschrift, Kennzahl, Rückmeldung |
| `--t-text` | 17 px / 700 | Fließtext, Primärknopf |
| `--t-klein` | 15 px / 800 | Sekundärknopf, Listen |
| `--t-mini` | 13 px / 800 | Beschriftungen |

**Große Schrift:** Die Einstellung setzt `--text-faktor: 1.2` auf `<body>`. Die Tokens rechnen sich daraus selbst: `--t-2` bis `--t-mini` wachsen um 20 %, `--t-titel` und `--t-1` nur halb so stark (10 %), damit Titel nicht umbrechen. Alle Schriftgrößen der Oberfläche nutzen diese Tokens. Kleiner als `--t-mini` ist kein UI-Text. Fest gesetzte Pixelgrößen gibt es nur noch in den Überlagerungen der Szenen (Spielwelt). Breite Rätsel (Auswahl, Craquelé, Verträge, Kette, Zuordnung, Raster, Beweiswand, Konfrontation) werden mit großer Schrift breiter (1040 bzw. 1220 px), damit PRÜFEN auch dann ohne Scrollen erreichbar bleibt. `ui_fotos.js` prüft das mit `GROSS=1`.

Überschriften stehen in normaler Schreibung. **Großbuchstaben** gibt es nur bei Primärknöpfen (und farbigen Varianten wie WEITER/NOCHMAL), nicht bei Etiketten.

### 4.3 Form, Tiefe, Abstand

- **Radius-Staffel:** außen `--r-aussen` 24 px (Flächen), innen `--r-innen` 16 px (Knöpfe, Sprechblasen, Bilder), Felder `--r-feld` 12 px (Tasten, Eingaben, Reiter, Hotspots), `--r-mini` 8 px (Chips, auch die wählbaren `.chip-wahl`, Marken), `--r-pille` für Balken, Umschalter und Hotspot-freie Leisten. Innere Elemente sind nie runder als ihr Container.
- **Unterkante:** `--kante` 4 px (Knöpfe, Tasten), `--kante-gross` 6 px (Flächen, Fallpfad-Knoten). Beim Drücken rückt das Element um die Kante nach unten.
- **Abstände:** `--a1` bis `--a7` = 4, 8, 12, 16, 24, 32, 48 px.
- **Verläufe** nur als Abdunklung über Bildern (Start, Spielleiste, Hanne-Hintergrund, Fallpfad-Bildrand). Die Spielleiste dunkelt bis 60 px mit mindestens 0,82 ab, die Hanne-Abdunklung links mit mindestens 0,62.

### 4.4 Bewegung

| Token | Wert | Einsatz |
|---|---|---|
| `--kurz` | 90 ms | Drücken |
| `--mittel` | 220 ms | Dialog von unten (`von-unten`) |
| `--lang` | 420 ms | Balken, Bericht, Abschluss |
| `--feder` | `cubic-bezier(.2,1.4,.4,1)` | leichtes Überschwingen |
| `--weich` | `cubic-bezier(.2,.8,.2,1)` | Balken füllen |

Keyframes: `wackeln` (falsche Eingabe), `puls` (aktive Station), `von-unten`, `hochfahren`, `ploppen` (Sterne nacheinander), `banner-ein`/`banner-weg`, `konfetti`. `prefers-reduced-motion` und der Testmodus schalten alle Animationen und Übergänge ab.

### 4.5 Bausteine (`basis.css`)

| Klasse | Aussehen | Einsatz |
|---|---|---|
| `.knopf` | gelb, 3D-Kante, GROSS | die eine Primäraktion |
| `.knopf.gruen/.rot/.tuerkis/.violett` | Akzentfarbe mit Kante | Rückmeldungsband, Hanne-Stufe, UV-Lampe |
| `.knopf.zweit` | Nacht-600 mit Kante, normale Schreibung, Symbol in Akzentfarbe (`.symbol-tuerkis`, `.symbol-violett`) | Sekundäraktionen |
| `.knopf.gesperrt` | deckend Nacht-800 mit Schloss-Symbol, normale Schreibung | später kaufbare Hinweisstufen (statt halb durchsichtig) |
| `.knopf.klein`, `.rund`, `.breit` | Größen | Leisten, Spielleiste |
| `.textknopf` | ohne Fläche, gedimmt; `.textknopf.rot` | Menü, Hauptmenü, Auflegen, Reset |
| `.scheibchen` | runder Farbkreis mit Kante (`--f`/`--k`) | Symbolträger in Banner, Bericht, Spurenliste, Rückmeldung |
| `.flaeche` | Nacht-700, Radius 24, Kante 6 px | Container-Ebene |
| `.blase` | weiß, Radius 16, Spitze links | Hanne, Sander |
| `.balken` + `i` | 16 px Spur in `--spur` (auch bei 0 sichtbar), grüner Füllstand mit Glanz und Kante | Spuren, Fallfortschritt |
| `.reiter` + `button.an` | Segmente, aktiv türkis gefüllt (in der Fallakte violett) | Admin-PC, Fallakte |
| `.waehlbar` + `.an`/`[aria-pressed=true]` | Nacht-600 mit Kante; gewählt hellgelb gefüllt und eingedrückt | Auswahlkarten, Chips, Verträge, Beweise |
| `.chip` | Sprecherfarbe, Radius 8 | Untertitel |
| `.regler` | `input[type=range]`: Spur in `--spur`, gelber Füllstand (`--wert`), runder gelber Griff mit Kante | Lautstärken |
| `.umschalter` | Checkbox mit `role="switch"`: Pille, an = grün mit Griff rechts | Ton aus, Untertitel |
| `.segmente` + `.segment` | Optionsfelder als Segmente; das echte Radio liegt unsichtbar darüber, gewählt gelb gefüllt | Textgröße |
| `.auswahl-feld` | eigenes `select` (ohne Systempfeil), Pfeil `zurueck` aus dem Sprite um −90° gedreht | Kette, Zuordnung, Raster |
| `.mehr-marke` | Marke „Nach unten scrollen“ mit Sprite-Pfeil; steht in der Knopfzeile (`.aktionszeile`) oder in einem freien Streifen unter dem Scrollbereich | Dialoge mit Überlauf |
| `.scrollbereich` | einziger scrollender Teil eines Dialogs; Kopf, Reiter und Knopfzeile stehen fest | Dokumente, Admin-PC, Fallakte |

### 4.6 Tastaturfokus

Ein Ring für alles: `outline: 3px solid var(--gelb)` mit `outline-offset: 6px`, also außerhalb der 4-px-Unterkante. Auf Papier und hellen Flächen (Dokumente, Fallakte, Bericht, Sanders Sprechblase in der Konfrontation) ist der Ring dunkelblau (`--tinte-blau`), weil Gelb dort kaum sichtbar ist. Ein fokussiertes Element liegt mit `z-index: 1` über seinen Nachbarn, damit kein Nachbar (Listenzeile, Karte, Schalter, Knopf darunter) den Ring verdeckt; Bedienelemente in Scrollbereichen haben am Rand 12 px Luft, damit der Ring nicht abgeschnitten wird. Eigene Fokusregeln einzelner Bausteine gibt es nicht mehr.

`ui/dom.js` merkt sich die letzte Eingabeart. Nach Maus oder Touch trägt `<html>` die Klasse `.eingabe-zeiger`, dann bleibt der Ring aus. Das gilt auch, wenn das Spiel den Fokus per Skript setzt (Fokus-Rückgabe nach einem Dialog, Hotspot-Marke). Beim Laden und nach Bildschirmwechseln setzt das Spiel den Fokus nur nach Tastaturbedienung auf die Primäraktion (`fokusBeiTastatur`).

Über Bildern liegt um den Ring ein 12 px breiter Hof in Nachtblau-950, damit er auf jedem Bildausschnitt mindestens 3:1 erreicht. Das gilt für alle Bedienelemente über einem Bild: Szene (Rätsel-Overlays wie Rosette und Sicherungsfeld), „Zurück“ in Teilansichten, Spielleiste, Inventar, Fallpfad, Sequenz, Start und Raum gelöst. „Zurück“ liegt mit Fokus über dem Verlauf der Spielleiste. Auch Vertragszeilen (R3) tragen den Hof, damit sich der Ring neben einer gewählten, hellen Zeile abhebt. Runde Bedienelemente (Fallpfad-Stationen, runde Knöpfe, Rosettenfelder) haben selbst einen runden Kasten, Ring und Hof folgen also dem Kreis.

Hotspots zeigen statt des Rings ihre Marke: gelber Rand mit leichter gelber Fläche und einer 3 px breiten dunklen Kontur innen und außen (Nachtblau-950, 90 %), damit sie sich auf jedem Bildausschnitt abhebt.

Reiter (Fallakte, Admin-PC) folgen dem WAI-ARIA-Muster: Nur der aktive Reiter steht in der Tab-Reihenfolge, ←/→ wechseln sofort zum vorigen bzw. nächsten Reiter (umlaufend), Pos1 und Ende zum ersten bzw. letzten.

Lange Inhalte bleiben per Tastatur lesbar: Ein überlaufender Scrollbereich (Dokumentpapier, Admin-PC-Tabelle, Fallakte, Spurenliste) ist eine benannte Region im Tab-Kreis und trägt dann denselben Ring (gelb auf Nacht, dunkelblau auf Papier). ↑/↓, Bild↑/Bild↓, Pos1 und Ende scrollen ihn, solange kein Eingabefeld den Fokus hat. Esc oder Zurück aus einer Teilansicht setzen den Fokus auf den Hotspot, der sie geöffnet hat (bei Tastatur mit Marke, nach Mausklick ohne).

---

## 8. Bildschirme und Aufbau

### Bühne
- Feste Bühne im Format **16:9**. Basis 1280 × 720, skaliert bis 1920 × 1080. Auf anderen Formaten steht die Bühne mittig auf Nachtblau-900.
- Die Raumillustration füllt die Bühne. Bedienelemente liegen darüber.
- Auf Telefonen und Tablets bekommt die Bühne eine eigene logische Größe und einen eigenen Aufbau (Abschnitt 8.12). Der Desktop bleibt wie hier beschrieben.

### 8.1 Startbildschirm
Logo, Unterzeile und Knöpfe stehen links auf dem ruhigen Himmel des Keyarts, darunter eine Abdunklung von links. Das Gebäude bleibt frei. Mit Spielstand ist **FORTSETZEN** die Primäraktion, „Neues Spiel“ ist ein Sekundärknopf. Ohne Spielstand gibt es nur **NEUES SPIEL**. Einstellungen und Mitwirkende sind Textknöpfe.

### 8.2 Fallpfad
- Der Gebäudeschnitt steht links und läuft rechts weich in den Grund aus. Die Etagen haben kleine Schilder am linken Rand.
- Die Statusspalte ist 340 px breit, bei großer Schrift 380 px, damit die Primäraktion (z. B. ZUM ERMITTLUNGSBERICHT) einzeilig bleibt. Knopftexte brechen im ganzen Spiel nicht um (die UI-Prüfung meldet jeden Umbruch).
- 7 Stationen als runde 3D-Knöpfe (76 px): **gesperrt** (Nacht-600, Schloss), **aktiv** (gelb, pulsiert, gelbes Namensschild), **gelöst** (grün, Häkchen).
- Namensschild und Sterne sitzen je Station an einer festen Seite (`KNOTEN` in `bildschirme.js`: unten, oben, links oder rechts). So überdeckt sich bei 1280 × 720 und 1920 × 1080 nichts (Befund 52).
- Rechts die Statusspalte ohne Kasten: Titel „Fall Albers“, Fortschrittsbalken x/5, zwei Kennzahlen mit Symbol, „Als Nächstes“ mit Raumsymbol und Uhrzeit, **WEITER ERMITTELN**, darunter Fallakte (Sekundär) und Menü (Textknopf).

### 8.3 Raumansicht (Spielleiste)
```
┌──────────────────────────────────────────────────────────────────┐
│ (≡) Konrads Büro   ▓▓▓▓▓▓▓░░░ 4/6 Spuren    (◷ 23:52) 🔍450 [Tür] (📞)│
│   ┌─(🔍) Raumziel ───────────────────────┐   ← Banner, rückt nach   │
│   │ Finde heraus, ob …                   │     4 s nach oben weg    │
│   └──────────────────────────────────────┘                         │
│                    (Raumillustration mit Hotspots)               │
│ ┌──────────────────────────── Untertitel ─────────────────────┐  │
│ │ [Erzähler] Ein schwerer Eichenschreibtisch …                 │  │
│ └──────────────────────────────────────────────────────────────┘  │
│ [■][■][■][■][■][■][■][■]                               [Fallakte]  │
└──────────────────────────────────────────────────────────────────┘
```
- **Links** Menü (rund) und Raumname. Der Raumname ist ein Knopf und zeigt das Raumziel erneut.
- **Mitte** der dicke Spuren-Balken mit „x/y Spuren“ (öffnet die Liste der Pflichtspuren).
- **Rechts** die Uhr als Zifferblatt-Feld, Punkte, Tür bzw. Fallpfad (gelb, sobald alles gefunden ist) und Hanne (türkis, rund).
- Hinter der Leiste liegt eine Abdunklung über dem Bild, keine Fläche.
- **Hotspots:** Beim Überfahren erscheinen ein gelber Rand (Radius 12) und ein Namensschild. Das ist die einzige Kontur im Spiel, weil sie im Bild die Interaktion markiert.
- **Raumziel-Banner:** kommt von oben herein, steht 3,5 s und rückt dann nach oben weg. Danach ist es über den Raumnamen und das Menü abrufbar.

### 8.4 Inventar
Felder ohne Rahmen mit Kante. Der gewählte Gegenstand ist violett gefüllt und eingedrückt. Darüber steht die violette Auswahlleiste mit Ansehen und Ablegen. Großansicht: Bild, Beschreibung, darunter Drehen (eigenes Symbol `drehen`) und Lesen als Sekundärknöpfe.

### 8.5 Fallakte
Eine Papierfläche (die eine Container-Ebene) mit Reitern. Der aktive Reiter ist violett gefüllt. Die Höhe richtet sich nach dem Inhalt (mindestens 560 px), die Akte ist oben angeschlagen, damit die Reiter beim Wechsel nicht springen. Nur die Seite scrollt.
- **Personen** stehen frei im Raster ohne Karten. Widersprüche sind rot mit Kreuz-Symbol, Alibis grün mit Häkchen. Das Wort steht für Screenreader dabei.
- **Spuren** sind eine zweispaltige Liste mit „Lesen“. Die Beweismittel stehen als Bildleiste darunter; ihre Namen brechen nicht um.
- **Zeitleiste:** Uhrzeit als kleines Papierfeld und Text ohne Seitenlinie. Aussagen sind kursiv mit Quelle.

### 8.6 Hanne anrufen (Hinweise)
Hanne steht als Figur rechts: Porträt auf Türkis, Name und Rolle. Daneben spricht sie in weißen Sprechblasen („Es geht um …“, gekaufte Hinweise als „Denkanstoß: …“). Die nächste Hinweisstufe ist ein großer türkiser 3D-Knopf mit Preis, die späteren sind deckend Nacht-800 mit Schloss-Symbol (`.knopf.gesperrt`). „Auflegen“ ist ein roter Textknopf und neben Esc der einzige Weg aus dem Gespräch; ein × gibt es nicht. Die Rolle („Mordkommission, am Telefon“) bricht ausgewogen um (`text-wrap: balance`). Links dunkelt der Hintergrund mit mindestens 0,62 ab, damit Menü und Raumname darunter nicht bedienbar wirken.

### 8.7 Rätsel-Panels
Eine Fläche mit Titel, rechts im Kopf „Hanne anrufen“ (Sekundär mit türkisem Telefon) und Schließen. Die Aufgabe steht als Fließtext ohne Box. Darunter die Eingabe, unten links die Unterlagen als kleine Sekundärknöpfe und rechts **PRÜFEN** als einzige Primäraktion. Alles passt ohne Scrollen.
- **Tasten:** 72 × 54 px, ohne Rand, mit Kante. Die Anzeige ist ein eingelassenes Feld in JetBrains Mono. Es gibt keine ✓-Taste: Neben der 0 stehen ein Leerfeld und die Löschtaste, geprüft wird mit PRÜFEN oder Enter. Das Zahlenschloss ist 720 px breit, damit Titel und „Hanne anrufen“ in eine Zeile passen.
- **Auswahl, Chips, Verträge:** `.waehlbar`, gewählt hellgelb und eingedrückt.
- **Kette, Zuordnung, Raster:** Formularzeilen ohne Kästen, Fragen in gelber Schrift. Auswahllisten sind `.auswahl-feld`. In der Kette bilden Pfeil und folgendes Glied einen Schritt (`.kettenschritt`), so steht nie ein Pfeil am Zeilenende. Die Raster-Chips haben mindestens `--t-mini`.
- **Beweiswand:** Wandfoto abgedunkelt, Felder ohne Kästen. Ein falsches Feld ist rot getönt.

### 8.8 Rückmeldungsband
Ein Band fährt von unten ein, volle Breite. Links Hannes Porträt mit grünem Häkchen- bzw. rotem Kreuz-Scheibchen, daneben Titel und ein Satz, rechts ein großer Knopf (**WEITER** grün, **NOCHMAL** rot).

### 8.9 Konfrontation (Finale)
Oben der Stand als Segmentbalken („Behauptung n von 6“). Links Sander als runde Figur mit Sprechblase, rechts „Wähle ein Beweismittel“ und die Beweise als Wortbank (unterschiedlich breite Chips mit Bild und Name). Darunter **BEWEIS VORLEGEN** als Primäraktion. Bei Behauptung 6 werden die Wörter der Sprechblase anklickbar.

### 8.10 Raum gelöst und Ermittlungsbericht
- **Raum gelöst:** ohne Kasten auf dem abgedunkelten Raumbild. Drei Sterne ploppen nacheinander auf, dazu „Raum gelöst!“ in Grün, „Was wir jetzt wissen“, Punkte und **WEITER** (grün).
- **Bericht:** Hanne steht rechts im Bild und ist frei. Links liegt ein Aktenblatt (Papier) mit großen Sternen, Rang und „überführt“. Die Kennzahlen stehen in einer Zeile mit vier Spalten (Punkte, Spielzeit, Hinweise, optionale Spuren), jeweils Scheibchen, Zahl und Beschriftung; alle Zahlen stehen auf einer Grundlinie (Subgrid). Darunter **NOCH EINMAL SPIELEN** und „Hauptmenü“ als Textknopf; Knopftexte bleiben einzeilig, reicht die Breite bei großer Schrift nicht, rückt „Hauptmenü“ in die nächste Zeile.

### 8.11 Dokumente und Admin-PC
Eine Fläche mit Titel. Darin liegt das Papier als einziger Scrollbereich, darunter eine feste Knopfzeile: links „Anhören“ und die UV-Lampe (Sekundär), rechts die Aktion des Dokuments (z. B. „Mit Gegenstand vergleichen“, „Zur Zeitleiste in der Fallakte“) als gelbe Primäraktion. Sie ist immer ohne Scrollen klickbar. Ist im Papier noch mehr Text, steht die Marke „Nach unten scrollen“ mit Pfeil in der Knopfzeile. Der Admin-PC ist ein Monitor-Papier ohne Rand; seine Reiter heißen „Zutritt“, „Alarm“, „Wächter“ und „WLAN“, der Tag steht nur im Titel („Admin-PC: Protokolle vom Freitag“). Dokumenttitel trennen Gegenstand und Inhalt mit Doppelpunkt oder „vom/von“ („Smartwatch: Herzfrequenz“, „Zutrittsprotokoll vom Freitag“), nicht mit „·“.

### 8.12 Aufbau je Geräteklasse (Smartphone und Tablet, Auftrag docs/14)

Die Bühne behält ihr DOM. Je nach Fenster trägt `<html>` ein Format, und nur dort gelten eigene Regeln (`spiel/css/mobil.css`, Technik: docs/10 Abschnitt 13). Die Szene bleibt ein vollständiges 1280 × 720-Bild mit allen Hotspots, sie wird nur in ihren Bereich eingepasst. Schrift, Knöpfe und Trefferflächen schrumpfen nicht mit dem Bild: wirksam mindestens 14 px Fließtext, 12 px Beschriftung, 44 × 44 px Touch-Ziele.

| Format | Geräte | Aufbau |
|---|---|---|
| klassisch | Desktop, Fenster ab 94 % von 1280 × 720; große Tablets quer mit etwa 16:10 (1280 × 800) | wie Abschnitt 8, am Desktop pixelgleich zu vorher. Mit Touch gelten zusätzlich die Mindestgrößen (Schrift, Ziele) und die dichtere Vertragstabelle |
| breit | Tablet quer, kleine Fenster; mit Touch auch große Tablets, deren Balken über und unter der Szene mindestens so hoch wie die Spielleiste (76 px) wären (iPad Pro 1366 × 1024, Mobil-Feedback 88) | Aufbau wie am Desktop; die Szene steht mittig, die Bühne ist etwas breiter oder höher. Fallpfad-Statusspalte 320 px. Vertragstabelle (R3-P2) mit festen Spalten und dichteren Zeilen, damit sie ohne Scrollen passt |
| kompakt | Telefon quer | eigener dichter Aufbau (unten) |
| kompakt + niedrig | kleine Telefone quer (z. B. Android 800 × 360) und Telefone mit sichtbaren Safari-Leisten (logische Höhe unter 390 px) | noch dichter (unten) |
| hoch | Tablet hoch | Spielleiste oben, Szene in voller Breite darunter, freier Bereich unten |
| Hinweis „Bitte quer halten“ | Telefon hoch (nach der Gerätegröße, nicht nach dem Fenster) | gestalteter Hinweis, Spiel pausiert |
| Hinweis „Fenster vergrößern“ | zu kleine Fenster, auch ein Tablet mit geteiltem Bildschirm (z. B. 375 × 1024) | Hinweis, Spiel pausiert |

**Telefon quer (kompakt)**
- **Spielleiste** 62 px hoch: links Menü und Raumname (mit Auslassungspunkten), rechts Spurenbalken mit „x/y Spuren“, Tür und Hanne. Die Mitte bleibt frei, weil dort oben im Bild Hotspots liegen (Notlicht in R4, Oberlicht in R2; Mobil-Feedback 89).
- **Rosette (R1):** PRÜFEN hängt mit der Oberkante direkt unter der Plakette statt mittig darauf; der Touch-Knopf ist höher und verdeckte sonst die Plakette. Uhr und Punkte stehen im Menü oben (`.menue-status`).
- **Inventar** unten als Leiste mit 6 sichtbaren Plätzen (54 px) und Blättern. Ein runder Schalter links (54 px, so hoch wie die Plätze) klappt sie ein und aus (`UI_INVENTAR_OEFFNEN`/`UI_INVENTAR_SCHLIESSEN`). Eingeklappt zeigt er einen Koffer mit der Zahl der Gegenstände in einem gelben Abzeichen, damit er nicht wie das Schloss der Tür aussieht (Mobil-Feedback 84). Der Koffer steht in `hud.js`, weil das Sprite aus `media/` erzeugt wird.
- **Gewählter Gegenstand:** kein Bild am Finger. Die Plätze klappen ein, und die violette Auswahlleiste steht in der Inventarzeile: „In der Hand: … Tippe auf eine Stelle im Raum.“, Ansehen und ein beschrifteter Knopf „Ablegen“. So verdeckt sie nichts im Bild. Der Schalter öffnet die Plätze wieder (anderen Gegenstand wählen); dann steht die Leiste schmal darüber. Ein zweiter Tipp auf den Gegenstand legt ihn ebenfalls ab.
- **Hotspots:** Ein Tipp öffnet sofort; Rand und Namensschild erscheinen dabei 1,2 s lang. Kleine Hotspots haben eine unsichtbar erweiterte Trefferfläche, die sich mit keiner anderen überschneidet.
- **Dialoge:** Dokumente, Admin-PC, Fallakte, Rätsel und Konfrontation werden zu Vollbild-Blättern ohne Radius. Die Knopfleiste (Unterlagen, „Nach unten scrollen“, PRÜFEN bzw. die Dokumentaktion) steht fest unten. Die Unterlagen stehen in einer Zeile und lassen sich seitlich wischen; rechts blendet die Zeile aus. Kleine Dialoge (Menü, Einstellungen, Gegenstand, Hanne) bleiben Karten; Menü und Einstellungen sind zweispaltig, damit nichts scrollt. Der Kopf hat oben 14 px Luft, damit der Fokusring der Kopfknöpfe ganz im Bild bleibt. Weil der Inhalt bis unter die Kopfknöpfe scrollt (auch Bilder), liegt um ihren Ring der dunkle Hof wie über der Szene (nicht in der Fallakte: Dort ist der Ring dunkelblau auf Papier). Der Unterlagen-Streifen in der festen Leiste ragt nicht über deren Oberkante.
- **Untertitel und Meldungen** stehen im Raum über dem Inventar, bei offenem Dialog oben links neben den Kopf-Knöpfen.
- **Rätsel:** Zahlen- und Wertefelder haben das Tastenfeld rechts über die ganze Höhe; Aufgabe, Anzeige und Leiste stehen links. Das Buchstabenschloss zeigt 9 Tasten je Zeile ohne Türbild. Auswahlkarten stehen 2 × 2 (Profil links, Text rechts). Drehscheiben: − Scheibe + nebeneinander. Das Sicherungsfeld nutzt fast die ganze Bildbreite.
- **Konfrontation:** Das Blatt scrollt nicht; nur die Beweiskarten scrollen, „Beweis vorlegen“ steht immer unten. Bei Behauptung 6 (Wort markieren) stehen Stand und Aufgabe in einer Zeile, darunter Sanders Sprechblase über die volle Breite mit Porträt 64 px; der Satz steht in Fließtextgröße (Mobil-Feedback 83).
- **Hanne:** Karte mit Porträt 88 px links und Gespräch rechts.
- **Fallpfad:** Die Karte steht links so groß wie möglich, die Statusspalte (248 px) rechts auf dem Himmel. Knoten 48 px, Namensschilder deckend. Unter 720 px Breite entfallen die Etagenschilder; die Räume tragen ihre Namen selbst.
- **Start:** Logo 320 px, Knöpfe darunter, das Gebäude bleibt frei.

**Niedrige Telefone quer, auch mit Safari-Leisten (niedrig)**

Im iOS-Simulator gemessen: Safari quer mit Tableiste lässt auf dem iPhone 17 nur 874 × 292 CSS-Pixel frei. Dafür gilt zusätzlich:
- Das Inventar startet eingeklappt; der Schalter steht unten links. Hannes Sprechblase und Untertitel stehen dann unten neben dem Schalter statt über der Bildmitte.
- **Fallpfad:** Die Karte ist größer als die Bühne hoch ist; oben und unten wird nur Himmel und Kai angeschnitten. Sie wird höchstens so groß, dass Gebäude und Schilder links neben der Statusspalte bleiben. Etagenschilder entfallen, einzelne Namensschilder (Epilog, R4, R5) stehen seitlich. Statusspalte 300 px, auf schmalen Telefonen bis 264 px, dichter.
- **Raumabschluss** und **Ermittlungsbericht** sind zweispaltig: links Sterne, Titel und Weiter bzw. Rang, rechts Zusammenfassung bzw. Kennzahlen.
- **Sicherungsfeld:** Anzeige und Knöpfe stehen rechts neben dem Bild über „Fallakte“, wenn dort mindestens 70 px frei sind (`.seitenrand`). Heizt die Überlast, steht das Thermometer links unter „Zurück“. Ist die Szene fast so breit wie die Bühne (z. B. 667 × 320), stehen Anzeige und Knöpfe links unter „Zurück“ und das Feld rechts daneben.
- **Zahlen- und Wertefelder:** Tastenfeld mit 6 Spalten in 2 Reihen (1–6 / 7 8 9 0 ‹), die leere Taste entfällt; Anzeige 38 px hoch. Alle Tasten stehen ohne Scrollen ganz über der festen Leiste, auch bei 874 × 292 (Mobil-Feedback 82).
- **Buchstabenschloss:** eine Tastatur mit 10 Spalten rechts (Ziffern, A–J, K–T, U–Z und ‹), links daneben Anzeige, Unterlagen und PRÜFEN statt einer Leiste darunter. So passen alle 37 Tasten ohne Scrollen.
- **Start:** Logo 260 px.

**Tablet hoch**
- Spielleiste 76 px oben, darunter die Szene in voller Breite. Punkte stehen im Menü.
- Inventar, Auswahlleiste, Hannes Sprechblase und der Untertitel stehen direkt unter dem Bild untereinander (mit Auswahlleiste eine Zeile tiefer); bei offenem Dialog steht der Untertitel unten im freien Streifen. Banner und Meldungen stehen oben im Bild (Mobil-Feedback 85).
- Dialoge bleiben zentrierte Karten. Rätsel stapeln Bild und Eingabe untereinander; die Konfrontation ist einspaltig.
- Fallpfad: Die Karte ist so vergrößert, dass das Gebäude die Breite füllt und mittig steht (rechts läuft der Himmel aus dem Bild); die Statuskarte steht direkt darunter (Mobil-Feedback 85). Start und Bericht stehen unten auf einer Abdunklung von unten; der Bericht zeigt Hanne darüber im vollen Bild.

**Telefon hoch:** Hinweis „Bitte quer halten“ (`UI_QUER_HALTEN_TITEL`, `UI_QUER_HALTEN_TEXT`) mit gezeichnetem Telefon, das sich nach links dreht (bei reduzierter Bewegung steht es schon gedreht). Er liegt innerhalb der sicheren Ränder.

**Für alle Touch-Geräte**
- Hover-Stile stehen unter `@media (hover: hover)`. Nichts ist nur per Hover erreichbar.
- Wörter zum Markieren (Konfrontation, Dokumente wie der Provenienzbrief) sind mindestens 44 px hoch und breit, mit 4 px Innenabstand seitlich; die Punktlinie ist eine Unterstreichung, der Fokusring liegt innen (Mobil-Feedback 83).
- In den Einstellungen ist jede Zeile mit Umschalter („Ton aus“, „Untertitel“, „Vollbild“) ganz antippbar und mindestens 44 px hoch (Mobil-Feedback 87).
- Die Tastenhilfe (`UI_TASTEN`) erscheint erst, wenn eine Tastatur benutzt wurde.
- Texte, die Maus oder Tastatur voraussetzen, haben Touch-Fassungen: „Weiter: antippen“, „In der Hand: … Tippe auf eine Stelle im Raum.“ usw. (docs/10, Abschnitt 11).
- Im Menü gibt es „Vollbild“, wo der Browser es kann (Android, iPad). Auf dem iPhone steht in den Einstellungen stattdessen der Hinweis auf „Zum Home-Bildschirm“; als Web-App startet das Spiel im Vollbild quer.
- Bedienelemente am Rand halten die sicheren Ränder ein (Dynamic Island, Kameraloch, Home-Leiste).

---

## 9. Ikonografie

Eigene, flache Icons (SVG, 48 × 48 Raster, gefüllt, runde Ecken, einfarbig über `currentColor`). Abgelegt in `media/icons/`. Erzeugt werden sie mit `python3 design/icons_erzeugen.py`: einzelne Dateien, ein Sprite (`media/icons/sprite.svg`) und das Logo (`media/icons/logo.svg`). Das Skript setzt den Sprite auch in den Styleguide ein.

| Gruppe | Icons |
|---|---|
| Spielleiste | `inventar`, `fallakte`, `telefon`, `lupe`, `uhr`, `menue`, `zurueck`, `lautsprecher`, `stern`, `haken`, `kreuz`, `schloss` |
| Gegenstand | `drehen` (Pfeil im Kreis; in UI-Schleife 1 ergänzt, im Sprite angehängt, die übrigen Symbole sind unverändert) |
| Fallpfad (Räume) | `raum-buero`, `raum-werkstatt`, `raum-archiv`, `raum-zentrale`, `raum-saal` |
| Rätsel R1 (Rosette) | `sym-kirchturm`, `sym-leuchtturm`, `sym-faehre`, `sym-bake`, `sym-windmuehle`, `sym-moewe` |
| Marke | `logo.svg` (Wortmarke mit Auktionshammer) |

## 10. Bildstil für alle generierten Bilder

**„Speicherstadt Noir“:** flache, geometrische Vektor-Illustration, aufgebaut aus einfachen runden Formen, **ohne Konturlinien**, zweistufige Schattierung (Licht/Schatten) statt weicher Verläufe, begrenzte Palette aus Nachtblau, Petrol und Backsteinrot, warme Lichtquellen in Laternen-Gelb. Figuren sind leicht stilisiert (etwas größere Köpfe, ausdrucksstarke einfache Gesichter), aber erwachsen und ernst. **Kein Text** in den Bildern, denn alle Schrift setzt das Spiel selbst.

Die vollständigen Bild-Prompts stehen in [08_bild_prompts.md](08_bild_prompts.md).

## 11. Audio-Design

| Ebene | Inhalt | Quelle |
|---|---|---|
| Sprache | 354 Zeilen, 8 Stimmen | Qwen3-TTS lokal (siehe [09_vertonung.md](09_vertonung.md)) |
| Untertitel | Sprechername als farbiger Chip (Farbe je Figur, normale Schreibung), Text in Nunito 700 / 20 px | Textbuch |
| Atmosphäre | Regen und Sturm (R1, R2, Prolog), Neonsummen (R3), Serverlüftung (R4), Morgenstille und Möwen (R5) | in Schritt 4 aus CC0-Quellen, dokumentiert in den Credits |
| Effekte | Klick, Richtig, Falsch, Tür auf, Papier, Telefon, Konfetti | in Schritt 4 aus CC0-Quellen oder per Web Audio erzeugt |

**Farben der Sprecher-Chips:**

| Figur | Farbe |
|---|---|
| Erzähler | `#A9B6D3` |
| Hanne | `#2EC4C9` |
| Bernd | `#FFB020` |
| Wolff | `#7FA7FF` |
| Jonas | `#3DCC7A` |
| Elif | `#FF8FB1` |
| Sander | `#9B7BFF` |
| Konrad | `#E5533D` |
