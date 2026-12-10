# Bildvarianten ohne Gegenstand – Prompts

Stand: 9. Dezember 2026, passend zu den Bildern aus Revision 3.

**Status:** Alle 10 Prompts sind gerendert (Rohfassungen in `media/bilder/varianten-roh/`, Protokoll `generierung.jsonl`). Alle 13 Varianten sind eingepasst und im Spiel. Laut `varianten-roh/pruefbericht.json` ist außerhalb der Masken kein Pixel verändert. Prompt 5 und 6 wurden nachträglich präzisiert: silberne Zwinge, dahinter Fensterglas und Fensterrahmen bzw. der Holzpfosten. Die vorhandenen Rohfassungen haben beides bereits richtig ergänzt.

Nimmt der Spieler einen Gegenstand an sich, zeigt die Ansicht danach ein eigenes Bild, in dem er fehlt. Bisher wurde der Gegenstand mit einer Farbfläche überdeckt. Das sah aus, als wäre er ausradiert, und entfällt jetzt. Bis eine Variante vorliegt, zeigt das Spiel das Grundbild.

## So gehst du vor

1. **Grundbild als Bildeingabe anhängen** (Bearbeitungsmodus): `media/bilder/<Grundbild>.png`. Ohne diese Eingabe zeichnet das Modell ein neues Bild, und die Variante passt nicht mehr.
2. **Prompt unverändert einfügen.** Größe **1536×1024**, deckend (nicht transparent).
3. **Speichern** unter `media/bilder/varianten-roh/<ID>.png`. Das ist die Rohfassung, noch nicht `media/bilder/` selbst.
4. **Einpassen:**
   ```bash
   python3 design/varianten_einpassen.py
   ```
   Das Skript übernimmt aus der Rohfassung nur den Bereich um den Gegenstand, mit einem auf die Objektfläche begrenzten, innen weich auslaufenden Übergang. Alles andere stammt pixelgenau aus dem Grundbild. Verändert das Modell anderswo etwas (Farbe, Lage, Details), landet das nicht im Spiel. Das Skript misst außerdem, wie stark das Modell außerhalb abgewichen ist. Bei einer Warnung (unter 30 dB) hat es das Bild verschoben oder umgezeichnet. Dann den Übergang ansehen und das Bild notfalls neu erzeugen.
5. **Ins Spiel übernehmen:**
   ```bash
   npm run assets
   ```
   Die Variante erscheint dann ohne weitere Änderung.

**Prompts 1–10 sind gerendert, 11–14 stehen noch aus.** **14 Prompts für 17 Varianten:** Die drei Varianten, in denen zwei Gegenstände fehlen (`R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER_PRISMA`, `R2_WERKBANK_OHNE_UVLAMPE_BLEISTIFT`, `R2_MAIN_OHNE_UVLAMPE_BLEISTIFT`), setzt das Skript aus den beiden Einzelvarianten zusammen. Ihre Masken überlappen nicht (bei `R2_MAIN` liegen sie nur knapp auseinander). So passen die Kombinationen garantiert zu den Einzelbildern.

**Prüfen:** Gegenstand samt Schatten und Lichtreflex vollständig weg? Die Fläche darunter (Holz, Kork, Becher) läuft natürlich weiter? Kein neuer Gegenstand, kein Text, keine Zahlen?

## Übersicht

| # | ID (Dateiname) | Grundbild (anhängen) | Entfernt | Bereich im Bild (x / y in %) | Im Spiel, sobald … |
|---|---|---|---|---|---|
| 1 | `R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER` | `R1_SCHREIBTISCH` | Messing-Brieföffner | 58,5–76 / 42–58,5 | der Brieföffner aufgenommen ist |
| 2 | `R1_SCHREIBTISCH_OHNE_PRISMA` | `R1_SCHREIBTISCH` | Kristallprisma | 31–46 / 18,5–40 | das Prisma im Inventar ist |
| – | `R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER_PRISMA` | – | beides | – | wird aus 1 und 2 zusammengesetzt |
| 3 | `R1_MAIN_OHNE_PRISMA` | `R1_MAIN` | Kristallprisma samt Sockel neben dem Monitor | 58,5–64,2 / 51,5–63 | das Prisma im Inventar ist |
| 4 | `R2_WERKBANK_OHNE_UVLAMPE` | `R2_WERKBANK` | UV-Handlampe | 0–25 / 54,5–83 | die UV-Lampe eingesteckt ist |
| 5 | `R2_WERKBANK_OHNE_BLEISTIFT` | `R2_WERKBANK` | gelber Bleistift mit rosa Radiergummi im Becher | 18,5–24 / 24–37 | der Bleistift genommen ist |
| – | `R2_WERKBANK_OHNE_UVLAMPE_BLEISTIFT` | – | beides | – | wird aus 4 und 5 zusammengesetzt |
| 6 | `R2_MAIN_OHNE_UVLAMPE` | `R2_MAIN` | UV-Taschenlampe auf dem Werktisch | 39,5–51 / 60,5–69 | die UV-Lampe eingesteckt ist |
| 7 | `R2_MAIN_OHNE_BLEISTIFT` | `R2_MAIN` | linker gelber Bleistift im Becher | 35,2–37,1 / 56,8–61,8 | der Bleistift genommen ist |
| – | `R2_MAIN_OHNE_UVLAMPE_BLEISTIFT` | – | beides | – | wird aus 6 und 7 zusammengesetzt |
| 8 | `R2_PINNWAND_OHNE_VISITENKARTE` | `R2_PINNWAND` | kleine Visitenkarte unten rechts (Pinnnadel bleibt) | 70–85 / 73–90 | die Visitenkarte gefunden ist |
| 9 | `R3_FAX_OHNE_CVR` | `R3_FAX` | Faxblatt, das aus dem Gerät ragt | 20–51,5 / 27,5–54 | der CVR-Auszug im Inventar ist |
| 10 | `R3_MAIN_OHNE_CVR` | `R3_MAIN` | Faxblatt am kleinen Faxgerät rechts | 72,2–77,5 / 53,3–58,5 | der CVR-Auszug im Inventar ist |
| 11 | `R3_LEUCHTTISCH_OHNE_PROVENIENZ` | `R3_LEUCHTTISCH` | vergilbter Brief von 1938, linke Mappenhälfte (Ledertasche bleibt) | 15,5–51,5 / 33,5–78,5 | der Provenienzbrief im Inventar ist |
| 12 | `R2_RFA_OHNE_AUSDRUCK` | `R2_RFA` | Papierstreifen aus dem kleinen Drucker | 65,5–79 / 52–67,5 | praktisch immer (Ausdruck wird beim Lösen sofort eingesteckt) |
| 13 | `R4_MAIN_DARK_OHNE_AUSDRUCK` | `R4_MAIN_DARK` | cremefarbenes Blatt im Ausgabeschacht (Blatt oben im Einzug bleibt) | 64,7–70,7 / 66–69,2 | praktisch immer |
| 14 | `R4_MAIN_POWER_OHNE_AUSDRUCK` | `R4_MAIN_POWER` | wie 13, Fassung mit Strom | 64,7–70,7 / 66–69,2 | praktisch immer |

Die Prozentbereiche dienen der groben Orientierung. Die tatsächlich verwendeten Konturen stehen unter `KONTUREN`, geschützte Nachbarobjekte unter `GESCHUETZT` in `design/varianten_einpassen.py`. Der weiche Rand liegt vollständig innerhalb dieser Masken. Die violette Pinnnadel wird aus dem Original erhalten. Das Skript prüft für jede fertige Variante, dass außerhalb ihrer Maske exakt null Pixel verändert wurden. Die drei Kombinationen übernehmen die fertigen Einzelbereiche ohne einen zweiten weichen Übergang.

Bei den Raumübersichten (3, 6, 7, 10) ist der Gegenstand nur wenige Pixel groß. Das Modell zeichnet kleine Stellen gern ungenau. Das Skript übernimmt aber nur den kleinen Bereich, deshalb fällt das kaum auf.

## Prompts

### 1 · `R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER`

Bildeingabe: `media/bilder/R1_SCHREIBTISCH.png`

```text
Image edit. Input image: the attached illustration (antique wooden desk seen from above, green banker's lamp, triangular crystal prism, evidence bag with a smartwatch, folded blank paper, brass letter opener, white charging cable, two open drawers).

Reproduce the attached image EXACTLY, pixel for pixel, with one single change: remove the brass letter opener that lies diagonally on the desk in the centre-right, between the folded blank paper and the white charging cable. Also remove its cast shadow and its highlights.

Where the letter opener was, continue the desk surface seamlessly: the same reddish-brown wood with the same grain direction and grain lines, the same inlaid border line, the same warm amber lamp-light falloff and the same cel-shading steps as the surrounding desk. The patch must be invisible.

Everything else stays completely identical and untouched: same framing, camera angle, image size 1536x1024, every object in exactly the same position, size, shape and colour (lamp, prism, monitor, evidence bag with smartwatch, folded paper including its right corner, charging cable, drawers, papers, plant, books, rug), same lighting, same line weight, same colours, same level of detail. Do not add anything. Do not redraw, restyle, sharpen, recolour, crop, zoom or shift the image. No text, no letters, no numbers, no logos, no watermark.
```

### 2 · `R1_SCHREIBTISCH_OHNE_PRISMA`

Bildeingabe: `media/bilder/R1_SCHREIBTISCH.png`

```text
Image edit. Input image: the attached illustration (antique wooden desk seen from above, green banker's lamp, triangular crystal prism, evidence bag with a smartwatch, folded blank paper, brass letter opener, white charging cable, two open drawers).

Reproduce the attached image EXACTLY, pixel for pixel, with one single change: remove the upright triangular crystal prism with violet edges that stands on the desk in the upper middle, right of the green banker's lamp and left of the monitor. Also remove its cast shadow, its reflections and any light it throws onto the desk.

Where the prism was, continue the desk surface seamlessly: the same reddish-brown wood with the same grain lines, the same warm amber pool of light from the banker's lamp with the same soft falloff and cel-shading steps as the surrounding desk. The patch must be invisible.

Everything else stays completely identical and untouched: same framing, camera angle, image size 1536x1024, every object in exactly the same position, size, shape and colour (banker's lamp and its light cone, monitor and stand, evidence bag with smartwatch, folded paper, letter opener, charging cable, drawers, papers, plant, books, rug), same lighting, same line weight, same colours, same level of detail. Do not add anything. Do not redraw, restyle, sharpen, recolour, crop, zoom or shift the image. No text, no letters, no numbers, no logos, no watermark.
```

### 3 · `R1_MAIN_OHNE_PRISMA`

Bildeingabe: `media/bilder/R1_MAIN.png`

```text
Image edit. Input image: the attached illustration (wide view of a detective-story office: bookshelves with a ladder, framed pictures, a large arched rainy window, a big wooden desk with a green banker's lamp, a monitor, papers, a small crystal prism award and a letter tray, a red leather chair, a writing bureau on the right, an open blue door, a teal rug with yellow evidence markers).

Reproduce the attached image EXACTLY, pixel for pixel, with one single change: remove the small triangular crystal prism award on its dark navy base that stands on the green desk top, right of the monitor and left of the dark blue letter tray. Also remove its small shadow and its reflections.

Where the prism and its base were, show what is behind them: the green leather desk top with its yellow stitched border and, above the desk, the red leather chair back and the brown radiator in the background, all matching the surrounding colours, lighting and cel-shading exactly. The patch must be invisible.

Everything else stays completely identical and untouched: same framing, camera angle, image size 1536x1024, every object in exactly the same position, size, shape and colour (desk, monitor, lamp, papers, letter tray, chair, radiator, window, shelves, ladder, pictures, bureau, door, rug, evidence markers), same lighting, same line weight, same colours, same level of detail. Do not add anything. Do not redraw, restyle, sharpen, recolour, crop, zoom or shift the image. No text, no letters, no numbers, no logos, no watermark.
```

### 4 · `R2_WERKBANK_OHNE_UVLAMPE`

Bildeingabe: `media/bilder/R2_WERKBANK.png`

```text
Image edit. Input image: the attached illustration (wooden workbench with an open lab notebook, ceramic pen cup with three pencils, a hand-held UV lamp, a magnifying lamp, cotton swabs, brushes, rainy window and shelf in the background).

Reproduce the attached image EXACTLY, pixel for pixel, with one single change: remove the hand-held UV lamp (dark navy body, teal grip, small orange button, glowing violet lens) that lies on the workbench in the lower left, left of the open notebook. Also remove its cast shadow and the violet glow.

Where the UV lamp was, continue the workbench seamlessly: the same warm orange-brown wooden planks with the same plank joints, grain lines and knots running in the same direction, the same front edge of the bench, the same lighting and cel-shading steps as the surrounding wood. The patch must be invisible.

Everything else stays completely identical and untouched: same framing, camera angle, image size 1536x1024, every object in exactly the same position, size, shape and colour (open notebook with its red cover and torn page edge, pen cup with all three pencils, magnifying lamp, shelf with jars, window with rain, cotton swabs, brushes), same lighting, same line weight, same colours, same level of detail. Do not add anything. Do not redraw, restyle, sharpen, recolour, crop, zoom or shift the image. No text, no letters, no numbers, no logos, no watermark.
```

### 5 · `R2_WERKBANK_OHNE_BLEISTIFT`

Bildeingabe: `media/bilder/R2_WERKBANK.png`

```text
Image edit. Input image: the attached illustration (wooden workbench with an open lab notebook, ceramic pen cup with three pencils, a hand-held UV lamp, a magnifying lamp, cotton swabs, brushes, rainy window and shelf in the background).

Reproduce the attached image EXACTLY, pixel for pixel, with one single change: remove ONE pencil from the ceramic pen cup on the left: the leftmost pencil, the yellow pencil with the pink eraser and the silver metal ferrule. The cup then holds only the two remaining pencils (the yellow pencil in the middle and the red pencil on the right), which stay exactly as they are.

Where the removed pencil was, show what is behind it: the dark blue rainy window pane with its rain streaks, the teal window frame and window sill below it and, lower down, the inside rim of the cup, matching the surrounding colours, lighting and cel-shading exactly. The patch must be invisible.

Everything else stays completely identical and untouched: same framing, camera angle, image size 1536x1024, every object in exactly the same position, size, shape and colour (pen cup with its teal pattern, the two remaining pencils, window with rain, magnifying lamp, open notebook, UV lamp, shelf with jars, cotton swabs, brushes), same lighting, same line weight, same colours, same level of detail. Do not add anything. Do not redraw, restyle, sharpen, recolour, crop, zoom or shift the image. No text, no letters, no numbers, no logos, no watermark.
```

### 6 · `R2_MAIN_OHNE_UVLAMPE`

Bildeingabe: `media/bilder/R2_MAIN.png`

```text
Image edit. Input image: the attached illustration (attic restoration workshop: wooden roof beams and rainy skylights, a glass pigment cabinet on the left, a wooden workbench with a purple book, a small cream pen cup with three pencils and a black UV flashlight with a violet lens, a yellow handheld analyser on a stool, a cork pinboard with photos, wall lamps, an easel covered with a white cloth).

Reproduce the attached image EXACTLY, pixel for pixel, with one single change: remove the black UV flashlight with the round violet lens that lies on the wooden workbench right of the pen cup. Also remove its shadow and its violet glow.

Where the flashlight was, continue the workbench seamlessly: the same light-brown wooden top with its plank lines and front edge, and above it the vertical wooden roof post and the same red brick wall with the same bricks and mortar lines, matching the surrounding colours, lamp light and cel-shading exactly. The patch must be invisible.

Everything else stays completely identical and untouched: same framing, camera angle, image size 1536x1024, every object in exactly the same position, size, shape and colour (workbench, purple book, pen cup with all its pencils, analyser and stool, pinboard, lamps, cabinet, easel, beams, windows), same lighting, same line weight, same colours, same level of detail. Do not add anything. Do not redraw, restyle, sharpen, recolour, crop, zoom or shift the image. No text, no letters, no numbers, no logos, no watermark.
```

### 7 · `R2_MAIN_OHNE_BLEISTIFT`

Bildeingabe: `media/bilder/R2_MAIN.png`

```text
Image edit. Input image: the attached illustration (attic restoration workshop: wooden roof beams and rainy skylights, a glass pigment cabinet on the left, a wooden workbench with a purple book, a small cream pen cup with three pencils and a black UV flashlight with a violet lens, a yellow handheld analyser on a stool, a cork pinboard with photos, wall lamps, an easel covered with a white cloth).

Reproduce the attached image EXACTLY, pixel for pixel, with one single change: remove ONE pencil from the small cream pen cup on the workbench: the LEFT yellow pencil. The cup then holds only the two remaining pencils (the purple pencil in the middle and the yellow pencil on the right), which stay exactly as they are.

Where the removed pencil was, show what is behind it: the red brick wall with the same bricks and mortar lines and, lower down, the inside rim of the cup, matching the surrounding colours, lamp light and cel-shading exactly. The patch must be invisible.

Everything else stays completely identical and untouched: same framing, camera angle, image size 1536x1024, every object in exactly the same position, size, shape and colour (pen cup, the two remaining pencils, workbench, purple book, UV flashlight, analyser and stool, pinboard, lamps, cabinet, easel, beams, windows), same lighting, same line weight, same colours, same level of detail. Do not add anything. Do not redraw, restyle, sharpen, recolour, crop, zoom or shift the image. No text, no letters, no numbers, no logos, no watermark.
```

### 8 · `R2_PINNWAND_OHNE_VISITENKARTE`

Bildeingabe: `media/bilder/R2_PINNWAND.png`

```text
Image edit. Input image: the attached illustration (cork pinboard with an orange frame on a red brick wall, a teal clamp lamp on top, four empty white photo frames pinned in a row, a large blank index card below, a small blank business card in the lower right corner).

Reproduce the attached image EXACTLY, pixel for pixel, with one single change: remove the small blank business card in the lower right of the cork board, right of the large index card. Also remove the card's cast shadow. Keep the purple push pin that held it: it stays exactly in the same place, now stuck directly into the bare cork, with its own small shadow on the cork.

Where the card was, continue the cork surface seamlessly: the same warm orange-brown cork colour, the same scattered small dark cork dots, the same lighting gradient and cel-shading as the surrounding cork, and the same orange frame edge below. The patch must be invisible.

Everything else stays completely identical and untouched: same framing, camera angle, image size 1536x1024, every object in exactly the same position, size, shape and colour (brick wall, clamp lamp and its light, the four photo frames with their pins, the large index card with its orange pin, the frame), same lighting, same line weight, same colours, same level of detail. Do not add anything. Do not redraw, restyle, sharpen, recolour, crop, zoom or shift the image. No text, no letters, no numbers, no logos, no watermark.
```

### 9 · `R3_FAX_OHNE_CVR`

Bildeingabe: `media/bilder/R3_FAX.png`

```text
Image edit. Input image: the attached illustration (close-up of a cream-coloured fax machine with purple buttons and a coiled purple cord on a wooden desk, a long blank sheet of fax paper curling up out of it, a purple two-tier letter tray with paper stacks on the right, a shelf with a plant and books, an arched rainy window, dark navy wall).

Reproduce the attached image EXACTLY, pixel for pixel, with one single change: remove the blank sheet of fax paper that curls up out of the top of the fax machine. The fax machine itself stays, with its paper slot now empty.

Where the paper was, show what is behind it: the dark navy wall above the machine and, at the bottom, the top of the fax machine with an empty dark paper slot, matching the surrounding colours, lighting and cel-shading exactly. The patch must be invisible.

Everything else stays completely identical and untouched: same framing, camera angle, image size 1536x1024, every object in exactly the same position, size, shape and colour (fax machine body, buttons, handset and cord, letter tray with paper stacks, shelf with plant and books, window, desk), same lighting, same line weight, same colours, same level of detail. Do not add anything. Do not redraw, restyle, sharpen, recolour, crop, zoom or shift the image. No text, no letters, no numbers, no logos, no watermark.
```

### 10 · `R3_MAIN_OHNE_CVR`

Bildeingabe: `media/bilder/R3_MAIN.png`

```text
Image edit. Input image: the attached illustration (basement archive: metal shelves with archive boxes, three arched rainy windows in a brick wall, a filing cabinet with an open drawer on the left, a bookshelf, a glowing light table in the centre with an open purple folder, a small desk on the right with a grey fax machine and a purple letter tray, a pinned note on the wall, a wooden card-index cabinet on the right, pipes and ceiling lamps).

Reproduce the attached image EXACTLY, pixel for pixel, with one single change: remove the small blank sheet of paper that sticks up out of the grey fax machine on the small desk on the right. The fax machine itself stays, with its paper slot now empty.

Where the paper was, show what is behind it: the red brick wall with the same bricks and mortar lines and, at the bottom, the top of the fax machine with an empty paper slot, matching the surrounding colours, lighting and cel-shading exactly. The patch must be invisible.

Everything else stays completely identical and untouched: same framing, camera angle, image size 1536x1024, every object in exactly the same position, size, shape and colour (fax machine, letter tray, small desk, light table and folder, shelves and boxes, filing cabinet, bookshelf, card-index cabinet, pinned note, windows, pipes, lamps), same lighting, same line weight, same colours, same level of detail. Do not add anything. Do not redraw, restyle, sharpen, recolour, crop, zoom or shift the image. No text, no letters, no numbers, no logos, no watermark.
```

## Ergänzte Varianten (11–14, fertig seit 10. Dezember 2026)

Vorgehen wie oben. Rohfassung nach `media/bilder/varianten-roh/<ID>.png`, dann `python3 design/varianten_einpassen.py` und `npm run assets`. Die vier Varianten sind erstellt und im Spiel eingebaut.

### 11 · `R3_LEUCHTTISCH_OHNE_PROVENIENZ`

Bildeingabe: `media/bilder/R3_LEUCHTTISCH.png`

```text
Image edit. Reproduce the attached image EXACTLY, pixel for pixel, with one single change: remove the old yellowed, torn-edged letter lying in the LEFT half of the open brown leather folder on the light table. The brown leather pocket at the bottom of the left half stays exactly as it is, now empty.

Where the letter was, show the inside of the left folder half: the same smooth brown leather with the same dashed stitching, soft light and cel-shading as the rest of the folder. The patch must be invisible.

Everything else stays completely identical and untouched: same framing, camera angle, image size 1536x1024, every object in exactly the same position, size, shape and colour, same lighting, same line weight, same colours, same level of detail. Do not add anything. Do not redraw, restyle, sharpen, recolour, crop, zoom or shift the image. No text, no letters, no numbers, no logos, no watermark.
```

### 12 · `R2_RFA_OHNE_AUSDRUCK`

Bildeingabe: `media/bilder/R2_RFA.png`

```text
Image edit. Reproduce the attached image EXACTLY, pixel for pixel, with one single change: remove the curled strip of white paper that sticks out of the small cream receipt printer on the right of the desk. The printer stays, its dark paper slot now empty.

Where the paper was, show the beige plaster wall behind it with the same diagonal warm light and, at the bottom, the empty dark printer slot. The patch must be invisible.

Everything else stays completely identical and untouched: same framing, camera angle, image size 1536x1024, every object in exactly the same position, size, shape and colour, same lighting, same line weight, same colours, same level of detail. Do not add anything. Do not redraw, restyle, sharpen, recolour, crop, zoom or shift the image. No text, no letters, no numbers, no logos, no watermark.
```

### 13 · `R4_MAIN_DARK_OHNE_AUSDRUCK`

Bildeingabe: `media/bilder/R4_MAIN_DARK.png`

```text
Image edit. Reproduce the attached image EXACTLY, pixel for pixel, with one single change: remove the cream sheet of paper lying in the output tray at the front of the grey printer on the small desk. The grey sheet standing in the paper feeder on top of the printer stays.

Where the sheet was, show the empty dark output opening of the printer and the same dim grey desk top, matching the dark, unlit scene. The patch must be invisible.

Everything else stays completely identical and untouched: same framing, camera angle, image size 1536x1024, every object in exactly the same position, size, shape and colour, same lighting, same line weight, same colours, same level of detail. Do not add anything. Do not redraw, restyle, sharpen, recolour, crop, zoom or shift the image. No text, no letters, no numbers, no logos, no watermark.
```

### 14 · `R4_MAIN_POWER_OHNE_AUSDRUCK`

Bildeingabe: `media/bilder/R4_MAIN_POWER.png`

```text
Image edit. Reproduce the attached image EXACTLY, pixel for pixel, with one single change: remove the cream sheet of paper lying in the output tray at the front of the grey printer on the small desk (the printer with the green light). The grey sheet standing in the paper feeder on top of the printer stays.

Where the sheet was, show the empty dark output opening of the printer and the same desk top with the same blue monitor glow. The patch must be invisible.

Everything else stays completely identical and untouched: same framing, camera angle, image size 1536x1024, every object in exactly the same position, size, shape and colour, same lighting, same line weight, same colours, same level of detail. Do not add anything. Do not redraw, restyle, sharpen, recolour, crop, zoom or shift the image. No text, no letters, no numbers, no logos, no watermark.
```

## Fertige Varianten und Prüfung

Alle 17 Varianten 1–14 (samt der drei Kombinationen) sind unter `media/bilder/<ID>.png` gespeichert und mit `npm run assets` ins Spiel übernommen. Zugehörige Grundbilder und Varianten werden verlustfrei als WebP gespeichert, damit auch im Browser außerhalb der entfernten Gegenstände identische Pixel angezeigt werden. Die Grundbild-PNGs wurden nicht verändert.

Pixelprüfung: `media/bilder/varianten-roh/pruefbericht.json`. Die mit Imagegen tatsächlich verwendeten Prompts inklusive der gezielten Fax-Korrektur stehen in `media/bilder/varianten-roh/generierung.jsonl`; die ursprünglichen zehn Prompts sind in `prompts.json` erhalten.

Der Prüfbericht vom 10. Dezember bestätigt unveränderte Grundbild-PNGs, unveränderte bisherige 13 Varianten, null geänderte Pixel außerhalb der Masken und pixelidentische verlustfreie WebP-Dateien der vier neuen Varianten und ihrer Grundbilder.
