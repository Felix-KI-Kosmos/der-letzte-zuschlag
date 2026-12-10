# Schritt 3b – Bild-Prompts für OpenAI Image 2.5

Erzeugt aus [design/bild_prompts.py](../design/bild_prompts.py). Änderungen bitte dort machen und das Skript neu ausführen (`python3 design/bild_prompts.py`). Die Bildliste für die Umsetzung steht in `media/bilder/manifest.json`.

## So gehst du vor

1. **Reihenfolge:** zuerst die Gruppe **1 Figuren**, dann **KEYART** und **R1_MAIN**. Prüfe an diesen Bildern, ob der Stil stimmt, bevor du den Rest erzeugst.
2. **Referenzbilder:** Wo „Referenz“ steht, das genannte, bereits erzeugte Bild als Bildeingabe anhängen. So bleiben Gesichter, Kleidung und Raumaufbau gleich.
3. **Prompt kopieren:** Jeder Codeblock ist ein vollständiger Prompt (Stilblock + Motiv). Bitte unverändert verwenden, Englisch funktioniert bei Bildmodellen am zuverlässigsten.
4. **Größe und Hintergrund** wie angegeben einstellen. *Transparent* heißt: PNG mit transparentem Hintergrund (Option „background: transparent“). Bietet das Modell andere Größen an, das Seitenverhältnis beibehalten (3:2 quer, 1:1, 2:3 hoch).
5. **Speichern** als `media/bilder/<ID>.png` (genau die ID als Dateiname). Das Spiel lädt die Bilder über diesen Namen. Umwandlung in WebP und Verkleinerung passieren in Schritt 4.
6. **Prüfen:** kein Text, keine Buchstaben oder Zahlen im Bild (Modelle schmuggeln gern welche ein). Alle Schrift setzt das Spiel selbst, damit sie lesbar, korrekt und vertont ist. Bei Textresten bitte neu erzeugen oder die Stelle ausbessern lassen.

**Bildausschnitt:** Die Bühne ist 16:9, die Querbilder sind 3:2. Oben und unten werden je etwa 8 % abgeschnitten. Wichtige Dinge daher nicht an den oberen oder unteren Rand legen.

**Warum so viele Stellen leer bleiben:** Codes, Gravuren, Briefe, Protokolle, Bildschirme und Etiketten sind Teil der Rätsel. Sie müssen exakt stimmen und werden deshalb als HTML über das Bild gelegt. Die Elbkarte bekommt ihre Symbole aus den eigenen SVG-Icons, damit die Reihenfolge garantiert richtig ist.

**Keine Gewaltdarstellung:** Der Leichnam wird nie gezeigt. Die Tat wird nur erzählt.

## Übersicht

| # | ID | Gruppe | Größe | Hintergrund | Referenz | Verwendung |
|---|---|---|---|---|---|---|
| 1 | `P_HANNE` | 1 Figuren | 1024x1024 | transparent | – | Hinweis-Panel, Sprechblasen, Zwischensequenzen |
| 2 | `P_HANNE_TELEFON` | 1 Figuren | 1024x1024 | transparent | P_HANNE | Anruf-Animation, Prolog |
| 3 | `P_BERND` | 1 Figuren | 1024x1024 | transparent | – | Prolog, Fallakte |
| 4 | `P_WOLFF` | 1 Figuren | 1024x1024 | transparent | – | Vernehmung, Fallakte, Konfrontation |
| 5 | `P_JONAS` | 1 Figuren | 1024x1024 | transparent | – | Vernehmung, Fallakte, Konfrontation |
| 6 | `P_ELIF` | 1 Figuren | 1024x1024 | transparent | – | Sprachnachricht, Fallakte, Epilog |
| 7 | `P_SANDER` | 1 Figuren | 1024x1024 | transparent | – | Vernehmung, Fallakte, Konfrontation (Behauptungen 1–5) |
| 8 | `P_SANDER_ERSCHUETTERT` | 1 Figuren | 1024x1024 | transparent | P_SANDER | Konfrontation (ab Behauptung 6), Geständnis |
| 9 | `P_KONRAD` | 1 Figuren | 1024x1024 | transparent | – | Fallakte (Opfer), Rückblenden |
| 10 | `KEYART` | 2 Titel und Fallpfad | 1536x1024 | deckend | – | Startbildschirm (Logo wird oben links per HTML gesetzt) |
| 11 | `FALLPFAD` | 2 Titel und Fallpfad | 1536x1024 | deckend | – | Fallpfad-Hintergrund (Knoten per HTML) |
| 12 | `CS_PRO_01` | 3 Zwischensequenzen | 1536x1024 | deckend | – | Prolog PRO_01 |
| 13 | `CS_PRO_02` | 3 Zwischensequenzen | 1536x1024 | deckend | P_HANNE_TELEFON | Prolog PRO_02–PRO_04 (Hannes Anruf) |
| 14 | `CS_PRO_03` | 3 Zwischensequenzen | 1536x1024 | deckend | P_BERND | Prolog PRO_05–PRO_14 (Foyer) |
| 15 | `CS_PRO_04` | 3 Zwischensequenzen | 1536x1024 | deckend | P_BERND | Prolog PRO_15 (vor dem Büro) |
| 16 | `CS_ZW1` | 3 Zwischensequenzen | 1536x1024 | deckend | P_WOLFF, P_HANNE | Zwischensequenz 1 (Vernehmung Wolff, 00:30) |
| 17 | `CS_ZW2` | 3 Zwischensequenzen | 1536x1024 | deckend | P_SANDER | Zwischensequenz 2 (Telefonat Sander, 02:20) |
| 18 | `CS_ZW3` | 3 Zwischensequenzen | 1536x1024 | deckend | P_JONAS, P_HANNE | Zwischensequenz 3 (Vernehmung Jonas, 03:45) |
| 19 | `CS_R2_ELIF` | 3 Zwischensequenzen | 1536x1024 | deckend | P_ELIF | Elifs Sprachnachricht (02:10) |
| 20 | `CS_R4_STROMAUSFALL` | 3 Zwischensequenzen | 1536x1024 | deckend | – | Einstieg Raum 4 (Stromausfall) |
| 21 | `CS_R5_VERSAMMLUNG` | 3 Zwischensequenzen | 1536x1024 | deckend | P_WOLFF, P_JONAS, P_ELIF, P_BERND, P_HANNE, P_SANDER | Einstieg Konfrontation (09:30); falls das Modell nicht alle 6 Referenzen annimmt: ohne Referenzen erzeugen, die Szene ist kurz zu sehen |
| 22 | `CS_GEST` | 3 Zwischensequenzen | 1536x1024 | deckend | P_SANDER_ERSCHUETTERT | Geständnis |
| 23 | `CS_EPI_01` | 3 Zwischensequenzen | 1536x1024 | deckend | – | Epilog EPI_03 (Atelier Kopenhagen) |
| 24 | `CS_EPI_02` | 3 Zwischensequenzen | 1536x1024 | deckend | P_ELIF | Epilog EPI_06 (Elif ein Jahr später) |
| 25 | `CS_EPI_03` | 3 Zwischensequenzen | 1536x1024 | deckend | – | Epilog EPI_07 (Der Auktionshammer) |
| 26 | `CS_EPI_04` | 3 Zwischensequenzen | 1536x1024 | deckend | P_HANNE | Epilog EPI_08 (Franzbrötchen) |
| 27 | `R1_MAIN` | 4 Raum 1 – Büro | 1536x1024 | deckend | – | Raumansicht R1 (Hotspots per HTML) |
| 28 | `R1_SCHREIBTISCH` | 4 Raum 1 – Büro | 1536x1024 | deckend | – | Nahansicht Schreibtisch |
| 29 | `R1_BIBLIOTHEK` | 4 Raum 1 – Büro | 1536x1024 | deckend | – | Nahansicht Bibliothekswand |
| 30 | `R1_SEKRETAER` | 4 Raum 1 – Büro | 1536x1024 | deckend | – | Nahansicht Sekretär (Rosette per SVG) |
| 31 | `R1_WAND` | 4 Raum 1 – Büro | 1536x1024 | deckend | – | Nahansicht Bilderwand (Inhalte per HTML) |
| 32 | `R1_ELBKARTE` | 4 Raum 1 – Büro | 1536x1024 | deckend | – | Antike Elbkarte (Symbole und Beschriftung per SVG/HTML) |
| 33 | `R1_HEIZKOERPER_DUNKEL` | 4 Raum 1 – Büro | 1536x1024 | deckend | – | Nahansicht Heizkörper (ohne Licht) |
| 34 | `R1_HEIZKOERPER_LICHT` | 4 Raum 1 – Büro | 1536x1024 | deckend | R1_HEIZKOERPER_DUNKEL | Nahansicht Heizkörper (Taschenlampe) |
| 35 | `FOTO_2015` | 4 Raum 1 – Büro | 1536x1024 | deckend | P_KONRAD | Pressefoto 2015 (Prisma, Gravur nach vorn) |
| 36 | `FOTO_2011` | 4 Raum 1 – Büro | 1536x1024 | deckend | P_KONRAD, P_SANDER | Optionaler Fund: Foto Konrad und Miriam 2011 |
| 37 | `ART_MOEWEN` | 4 Raum 1 – Büro | 1536x1024 | deckend | – | Katalogseite: Holzschnitt „Möwen über dem Fleet“ (1911) |
| 38 | `R2_MAIN` | 5 Raum 2 – Werkstatt | 1536x1024 | deckend | – | Raumansicht R2 |
| 39 | `R2_WERKBANK` | 5 Raum 2 – Werkstatt | 1536x1024 | deckend | – | Nahansicht Werkbank |
| 40 | `R2_RFA` | 5 Raum 2 – Werkstatt | 1536x1024 | deckend | – | Nahansicht RFA-Gerät (Display per HTML) |
| 41 | `R2_PIGMENTSCHRANK` | 5 Raum 2 – Werkstatt | 1536x1024 | deckend | – | Nahansicht Pigmentschrank (Etiketten per HTML) |
| 42 | `R2_PINNWAND` | 5 Raum 2 – Werkstatt | 1536x1024 | deckend | – | Nahansicht Pinnwand (Fotos per HTML) |
| 43 | `CRAQUELE_A` | 5 Raum 2 – Werkstatt | 1024x1024 | deckend | – | Mikroskop-Foto A: Elbstrand-Studie, 2017 – echt |
| 44 | `CRAQUELE_B` | 5 Raum 2 – Werkstatt | 1024x1024 | deckend | – | Mikroskop-Foto B: Hafenkräne, 2019 – künstlich |
| 45 | `CRAQUELE_C` | 5 Raum 2 – Werkstatt | 1024x1024 | deckend | – | Mikroskop-Foto C: Bildnis M., 2022 – künstlich |
| 46 | `CRAQUELE_D` | 5 Raum 2 – Werkstatt | 1024x1024 | deckend | – | Mikroskop-Foto D: Nachtfähre, 2026 – künstlich |
| 47 | `ART_NACHTFAEHRE` | 5 Raum 2 – Werkstatt | 1536x1024 | deckend | – | Das Gemälde „Nachtfähre“ (R2, R5, Epilog) |
| 48 | `R3_MAIN` | 6 Raum 3 – Archiv | 1536x1024 | deckend | – | Raumansicht R3 |
| 49 | `R3_LEUCHTTISCH` | 6 Raum 3 – Archiv | 1536x1024 | deckend | – | Nahansicht Leuchttisch (Dokumente per HTML) |
| 50 | `R3_HAENGEREGISTER` | 6 Raum 3 – Archiv | 1536x1024 | deckend | – | Nahansicht Hängeregister |
| 51 | `R3_BUECHERREGAL` | 6 Raum 3 – Archiv | 1536x1024 | deckend | – | Nahansicht Bücherregal |
| 52 | `R3_FAX` | 6 Raum 3 – Archiv | 1536x1024 | deckend | – | Nahansicht Fax / Ablage Konrad |
| 53 | `R3_WAND` | 6 Raum 3 – Archiv | 1536x1024 | deckend | – | Nahansicht Wand mit Spickzettel (Text per HTML) |
| 54 | `R4_MAIN_DARK` | 7 Raum 4 – Sicherheitszentrale | 1536x1024 | deckend | – | Raumansicht R4 im Stromausfall |
| 55 | `R4_MAIN_POWER` | 7 Raum 4 – Sicherheitszentrale | 1536x1024 | deckend | R4_MAIN_DARK | Raumansicht R4 mit Notstrom |
| 56 | `R4_SICHERUNGSFELD` | 7 Raum 4 – Sicherheitszentrale | 1536x1024 | deckend | – | Nahansicht Sicherungsfeld (Schalter per HTML) |
| 57 | `R4_SERVER` | 7 Raum 4 – Sicherheitszentrale | 1536x1024 | deckend | – | Nahansicht Serverschrank |
| 58 | `R4_ADMINPC` | 7 Raum 4 – Sicherheitszentrale | 1536x1024 | deckend | – | Nahansicht Admin-Arbeitsplatz (Bildschirm per HTML) |
| 59 | `R5_MAIN_NACHT` | 8 Raum 5 – Auktionssaal | 1536x1024 | deckend | – | Raumansicht R5 um 05:30 (Beweiswand) |
| 60 | `R5_MAIN_TAG` | 8 Raum 5 – Auktionssaal | 1536x1024 | deckend | R5_MAIN_NACHT | Raumansicht R5 um 09:30 (Konfrontation) |
| 61 | `R5_BEWEISWAND` | 8 Raum 5 – Auktionssaal | 1536x1024 | deckend | – | Hintergrund Beweiswand (Karten per HTML) |
| 62 | `R5_PODIUM` | 8 Raum 5 – Auktionssaal | 1536x1024 | deckend | – | Nahansicht Podium |
| 63 | `TUER_CODESCHLOSS` | 9 Türen | 1024x1536 | deckend | – | Tür-Rätsel Werkstatt, Archiv, Zentrale (Tastenfeld per HTML) |
| 64 | `TUER_SAAL` | 9 Türen | 1024x1536 | deckend | – | Tür-Rätsel Auktionssaal (Drehscheiben per HTML) |
| 65 | `I_TASCHENLAMPE` | 10 Gegenstände | 1024x1024 | transparent | – | Inventar und Großansicht |
| 66 | `I_BRIEFOEFFNER` | 10 Gegenstände | 1024x1024 | transparent | – | Inventar und Großansicht |
| 67 | `I_PRISMA` | 10 Gegenstände | 1024x1024 | transparent | – | Inventar und Großansicht |
| 68 | `I_NOTIZBUCH` | 10 Gegenstände | 1024x1024 | transparent | – | Inventar und Großansicht |
| 69 | `I_G07` | 10 Gegenstände | 1024x1024 | transparent | – | Inventar und Großansicht |
| 70 | `I_EMAIL` | 10 Gegenstände | 1024x1024 | transparent | – | Inventar und Großansicht |
| 71 | `I_BLEISTIFT` | 10 Gegenstände | 1024x1024 | transparent | – | Inventar und Großansicht |
| 72 | `I_UVLAMPE` | 10 Gegenstände | 1024x1024 | transparent | – | Inventar und Großansicht |
| 73 | `I_RFA` | 10 Gegenstände | 1024x1024 | transparent | – | Inventar und Großansicht |
| 74 | `I_VISITENKARTE` | 10 Gegenstände | 1024x1024 | transparent | – | Inventar und Großansicht |
| 75 | `I_PROVENIENZ` | 10 Gegenstände | 1024x1024 | transparent | – | Inventar und Großansicht |
| 76 | `I_CVR` | 10 Gegenstände | 1024x1024 | transparent | – | Inventar und Großansicht |
| 77 | `I_DOSSIER` | 10 Gegenstände | 1024x1024 | transparent | – | Inventar und Großansicht |
| 78 | `I_ZUTRITT` | 10 Gegenstände | 1024x1024 | transparent | – | Inventar und Großansicht |
| 79 | `I_WLAN` | 10 Gegenstände | 1024x1024 | transparent | – | Inventar und Großansicht |
| 80 | `TEX_PAPIER_ALT` | 11 Papier-Texturen | 1024x1536 | deckend | – | Briefe von 1937/1938 |
| 81 | `TEX_PAPIER_NEU` | 11 Papier-Texturen | 1024x1536 | deckend | – | Moderne Dokumente, Ausdrucke, Gutachten |
| 82 | `TEX_NOTIZBUCH` | 11 Papier-Texturen | 1024x1536 | deckend | – | Konrads Notizbuch, Laborbuch |
| 83 | `TEX_FAX` | 11 Papier-Texturen | 1024x1536 | deckend | – | CVR-Auszug (Fax) |

**Gesamt: 83 Bilder.**

## Stilblöcke

Diese Blöcke stecken bereits in jedem Prompt unten. Hier stehen sie nur zur Übersicht.

**szene**
```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.
```

**nah**
```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.
```

**figur**
```
Character portrait in a flat geometric vector style: simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the left and a cool navy shadow side. Slightly stylised proportions (head a little larger than realistic) but clearly adult and serious, expressive simple face with readable eyes and eyebrows. Bust from mid-chest up, three-quarter view toward the viewer, centred with some space above the head. Fully transparent background, no ground shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, no logos, no lettering on clothing.
```

**objekt**
```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.
```

**textur**
```
Flat, straight-on, evenly lit texture of a single sheet filling the entire canvas edge to edge, no perspective, no objects on it, no shadows, no text, no letters, no numbers, no lines of writing. Subtle realistic grain so that text can later be placed on top and stay readable.
```

## Figuren-Steckbriefe

Diese Beschreibungen werden in allen Prompts wörtlich gleich verwendet.

- **HAN:** Hanne Voss, a 58-year-old Hamburg police detective: short silver-grey practical pixie cut, reading glasses pushed up into her hair, warm crinkled eyes, faint smile lines, dark navy wool pea coat with the collar turned up over a petrol-teal knitted sweater
- **BER:** Bernd Kowalski, a 61-year-old night watchman: stocky and broad-shouldered, short grey buzz cut, grey stubble, kind tired eyes, plain dark navy security jacket with an empty blank patch on the chest
- **WOL:** Viktor Wolff, a 54-year-old auction house partner: slim, dark hair slicked back and greying at the temples, thin rimless glasses, expensive charcoal suit, loosened burgundy tie, light shine of sweat on his forehead
- **JON:** Jonas Albers, a 31-year-old man: messy dark-blond hair, three-day beard, red-rimmed tired eyes, grey hoodie under a dark green casual bomber jacket
- **ELI:** Elif Demir, a 38-year-old Turkish-German art restorer: dark curly hair in a loose bun with a pencil stuck through it, round tortoiseshell glasses, white lab coat over a mustard-yellow sweater
- **SAN:** Dr. Miriam Sander, a 46-year-old art historian: sleek dark auburn chin-length bob, sharp cheekbones, pearl stud earrings, thin gold necklace, tailored camel coat over a black turtleneck
- **KON:** Konrad Albers, a 67-year-old Hanseatic gentleman and auctioneer: silver hair combed back, neatly trimmed white beard, tweed three-piece suit, deep red bow tie and pocket square

## 1 Figuren

### 1. `P_HANNE`

*Hinweis-Panel, Sprechblasen, Zwischensequenzen* · 1024x1024 · transparent · Datei: `media/bilder/P_HANNE.png`

```
Character portrait in a flat geometric vector style: simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the left and a cool navy shadow side. Slightly stylised proportions (head a little larger than realistic) but clearly adult and serious, expressive simple face with readable eyes and eyebrows. Bust from mid-chest up, three-quarter view toward the viewer, centred with some space above the head. Fully transparent background, no ground shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, no logos, no lettering on clothing.

Subject: Hanne Voss, a 58-year-old Hamburg police detective: short silver-grey practical pixie cut, reading glasses pushed up into her hair, warm crinkled eyes, faint smile lines, dark navy wool pea coat with the collar turned up over a petrol-teal knitted sweater. Calm, attentive expression with a dry, wry half-smile, holding a white enamel coffee mug at chest height.
```

### 2. `P_HANNE_TELEFON`

*Anruf-Animation, Prolog* · 1024x1024 · transparent · Referenz: `P_HANNE` · Datei: `media/bilder/P_HANNE_TELEFON.png`

```
Character portrait in a flat geometric vector style: simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the left and a cool navy shadow side. Slightly stylised proportions (head a little larger than realistic) but clearly adult and serious, expressive simple face with readable eyes and eyebrows. Bust from mid-chest up, three-quarter view toward the viewer, centred with some space above the head. Fully transparent background, no ground shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, no logos, no lettering on clothing.

Subject: Hanne Voss, a 58-year-old Hamburg police detective: short silver-grey practical pixie cut, reading glasses pushed up into her hair, warm crinkled eyes, faint smile lines, dark navy wool pea coat with the collar turned up over a petrol-teal knitted sweater. Holding a smartphone to her ear, eyebrows slightly raised, listening and thinking.
```

### 3. `P_BERND`

*Prolog, Fallakte* · 1024x1024 · transparent · Datei: `media/bilder/P_BERND.png`

```
Character portrait in a flat geometric vector style: simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the left and a cool navy shadow side. Slightly stylised proportions (head a little larger than realistic) but clearly adult and serious, expressive simple face with readable eyes and eyebrows. Bust from mid-chest up, three-quarter view toward the viewer, centred with some space above the head. Fully transparent background, no ground shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, no logos, no lettering on clothing.

Subject: Bernd Kowalski, a 61-year-old night watchman: stocky and broad-shouldered, short grey buzz cut, grey stubble, kind tired eyes, plain dark navy security jacket with an empty blank patch on the chest. Holding his dark cap in both hands in front of his chest, shoulders slightly hunched, sad and shaken but honest expression.
```

### 4. `P_WOLFF`

*Vernehmung, Fallakte, Konfrontation* · 1024x1024 · transparent · Datei: `media/bilder/P_WOLFF.png`

```
Character portrait in a flat geometric vector style: simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the left and a cool navy shadow side. Slightly stylised proportions (head a little larger than realistic) but clearly adult and serious, expressive simple face with readable eyes and eyebrows. Bust from mid-chest up, three-quarter view toward the viewer, centred with some space above the head. Fully transparent background, no ground shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, no logos, no lettering on clothing.

Subject: Viktor Wolff, a 54-year-old auction house partner: slim, dark hair slicked back and greying at the temples, thin rimless glasses, expensive charcoal suit, loosened burgundy tie, light shine of sweat on his forehead. Arms crossed defensively, jaw tense, looking slightly away, nervous and irritated.
```

### 5. `P_JONAS`

*Vernehmung, Fallakte, Konfrontation* · 1024x1024 · transparent · Datei: `media/bilder/P_JONAS.png`

```
Character portrait in a flat geometric vector style: simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the left and a cool navy shadow side. Slightly stylised proportions (head a little larger than realistic) but clearly adult and serious, expressive simple face with readable eyes and eyebrows. Bust from mid-chest up, three-quarter view toward the viewer, centred with some space above the head. Fully transparent background, no ground shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, no logos, no lettering on clothing.

Subject: Jonas Albers, a 31-year-old man: messy dark-blond hair, three-day beard, red-rimmed tired eyes, grey hoodie under a dark green casual bomber jacket. Hands in his jacket pockets, defiant chin but grieving eyes.
```

### 6. `P_ELIF`

*Sprachnachricht, Fallakte, Epilog* · 1024x1024 · transparent · Datei: `media/bilder/P_ELIF.png`

```
Character portrait in a flat geometric vector style: simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the left and a cool navy shadow side. Slightly stylised proportions (head a little larger than realistic) but clearly adult and serious, expressive simple face with readable eyes and eyebrows. Bust from mid-chest up, three-quarter view toward the viewer, centred with some space above the head. Fully transparent background, no ground shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, no logos, no lettering on clothing.

Subject: Elif Demir, a 38-year-old Turkish-German art restorer: dark curly hair in a loose bun with a pencil stuck through it, round tortoiseshell glasses, white lab coat over a mustard-yellow sweater. Holding a smartphone close to her chest with both hands, anxious, gentle, eyes wide.
```

### 7. `P_SANDER`

*Vernehmung, Fallakte, Konfrontation (Behauptungen 1–5)* · 1024x1024 · transparent · Datei: `media/bilder/P_SANDER.png`

```
Character portrait in a flat geometric vector style: simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the left and a cool navy shadow side. Slightly stylised proportions (head a little larger than realistic) but clearly adult and serious, expressive simple face with readable eyes and eyebrows. Bust from mid-chest up, three-quarter view toward the viewer, centred with some space above the head. Fully transparent background, no ground shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, no logos, no lettering on clothing.

Subject: Dr. Miriam Sander, a 46-year-old art historian: sleek dark auburn chin-length bob, sharp cheekbones, pearl stud earrings, thin gold necklace, tailored camel coat over a black turtleneck. Composed and confident, chin slightly raised, a cool, polite, superior smile.
```

### 8. `P_SANDER_ERSCHUETTERT`

*Konfrontation (ab Behauptung 6), Geständnis* · 1024x1024 · transparent · Referenz: `P_SANDER` · Datei: `media/bilder/P_SANDER_ERSCHUETTERT.png`

```
Character portrait in a flat geometric vector style: simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the left and a cool navy shadow side. Slightly stylised proportions (head a little larger than realistic) but clearly adult and serious, expressive simple face with readable eyes and eyebrows. Bust from mid-chest up, three-quarter view toward the viewer, centred with some space above the head. Fully transparent background, no ground shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, no logos, no lettering on clothing.

Subject: Dr. Miriam Sander, a 46-year-old art historian: sleek dark auburn chin-length bob, sharp cheekbones, pearl stud earrings, thin gold necklace, tailored camel coat over a black turtleneck, now shaken: face pale, eyes wide and glassy, one hand at her throat, a few strands of her bob out of place, composure broken.
```

### 9. `P_KONRAD`

*Fallakte (Opfer), Rückblenden* · 1024x1024 · transparent · Datei: `media/bilder/P_KONRAD.png`

```
Character portrait in a flat geometric vector style: simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the left and a cool navy shadow side. Slightly stylised proportions (head a little larger than realistic) but clearly adult and serious, expressive simple face with readable eyes and eyebrows. Bust from mid-chest up, three-quarter view toward the viewer, centred with some space above the head. Fully transparent background, no ground shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, no logos, no lettering on clothing.

Subject: Konrad Albers, a 67-year-old Hanseatic gentleman and auctioneer: silver hair combed back, neatly trimmed white beard, tweed three-piece suit, deep red bow tie and pocket square. Warm, dignified, slightly melancholic expression, as in an official portrait.
```

## 2 Titel und Fallpfad

### 10. `KEYART`

*Startbildschirm (Logo wird oben links per HTML gesetzt)* · 1536x1024 · deckend · Datei: `media/bilder/KEYART.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: A tall five-storey red-brick warehouse of the Hamburg Speicherstadt at night during a storm, seen from across a narrow canal (Fleet). Gothic-revival gables, green copper roof, a small arched iron bridge on the right. Heavy diagonal rain, dark clouds. Only one window glows warm amber, on the second floor. The canal reflects the light in broken stripes. Keep the upper left third calm and dark (space for the title logo).
```

### 11. `FALLPFAD`

*Fallpfad-Hintergrund (Knoten per HTML)* · 1536x1024 · deckend · Datei: `media/bilder/FALLPFAD.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: A cut-away cross-section of the same red-brick Speicherstadt warehouse at night, like a doll's house seen from the front, exactly five floors stacked evenly, each taking one fifth of the height, from bottom to top: basement with a dim security room full of monitors and a server rack; ground floor with an elegant auction hall with rows of chairs and a podium; first floor with an archive of metal shelves and a small office; second floor with a wood-panelled private office with bookshelves and a desk lamp; attic with a restoration workshop under sloped skylights and an easel. Rooms are softly lit, the walls between them are thick brick. Rain outside on both sides. Keep the right quarter of the image quiet (space for a status card).
```

## 3 Zwischensequenzen

### 12. `CS_PRO_01`

*Prolog PRO_01* · 1536x1024 · deckend · Datei: `media/bilder/CS_PRO_01.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: Hamburg Speicherstadt at night in a December storm: rows of red-brick warehouses along a canal, wind whipping rain across old lanterns, water high in the canal. Atmospheric establishing shot, no people.
```

### 13. `CS_PRO_02`

*Prolog PRO_02–PRO_04 (Hannes Anruf)* · 1536x1024 · deckend · Referenz: `P_HANNE_TELEFON` · Datei: `media/bilder/CS_PRO_02.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: Hanne Voss, a 58-year-old Hamburg police detective: short silver-grey practical pixie cut, reading glasses pushed up into her hair, warm crinkled eyes, faint smile lines, dark navy wool pea coat with the collar turned up over a petrol-teal knitted sweater, sitting at her desk in a police headquarters office at night, phone to her ear, desk lamp on, a coffee mug and a stack of blank folders, rainy window with city lights behind her. Use the attached character portrait(s) as reference for faces, hair and clothing.
```

### 14. `CS_PRO_03`

*Prolog PRO_05–PRO_14 (Foyer)* · 1536x1024 · deckend · Referenz: `P_BERND` · Datei: `media/bilder/CS_PRO_03.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: Foyer of the auction house inside the brick warehouse at night: polished stone floor, a reception desk, a waist-high card-reader turnstile, cast-iron columns. Bernd Kowalski, a 61-year-old night watchman: stocky and broad-shouldered, short grey buzz cut, grey stubble, kind tired eyes, plain dark navy security jacket with an empty blank patch on the chest stands in the foyer holding his cap in both hands, looking toward the viewer. Only emergency and desk lights are on. Use the attached character portrait(s) as reference for faces, hair and clothing.
```

### 15. `CS_PRO_04`

*Prolog PRO_15 (vor dem Büro)* · 1536x1024 · deckend · Referenz: `P_BERND` · Datei: `media/bilder/CS_PRO_04.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: A dim corridor on the second floor of the warehouse, brick walls, a wooden office door slightly ajar with warm lamp light spilling out. Bernd Kowalski, a 61-year-old night watchman: stocky and broad-shouldered, short grey buzz cut, grey stubble, kind tired eyes, plain dark navy security jacket with an empty blank patch on the chest stands a step back from the door, seen from behind at a three-quarter angle, hesitating. Use the attached character portrait(s) as reference for faces, hair and clothing.
```

### 16. `CS_ZW1`

*Zwischensequenz 1 (Vernehmung Wolff, 00:30)* · 1536x1024 · deckend · Referenz: `P_WOLFF`, `P_HANNE` · Datei: `media/bilder/CS_ZW1.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: A plain interrogation room in Hamburg police headquarters at night: grey table, two chairs, a recording device. Viktor Wolff, a 54-year-old auction house partner: slim, dark hair slicked back and greying at the temples, thin rimless glasses, expensive charcoal suit, loosened burgundy tie, light shine of sweat on his forehead sits at the table, tense, fingers interlaced. In the foreground, seen from behind over her shoulder, Hanne Voss, a 58-year-old Hamburg police detective: short silver-grey practical pixie cut, reading glasses pushed up into her hair, warm crinkled eyes, faint smile lines, dark navy wool pea coat with the collar turned up over a petrol-teal knitted sweater. Use the attached character portrait(s) as reference for faces, hair and clothing.
```

### 17. `CS_ZW2`

*Zwischensequenz 2 (Telefonat Sander, 02:20)* · 1536x1024 · deckend · Referenz: `P_SANDER` · Datei: `media/bilder/CS_ZW2.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: An elegant hotel room at night with a large window overlooking a canal and lit warehouses. Dr. Miriam Sander, a 46-year-old art historian: sleek dark auburn chin-length bob, sharp cheekbones, pearl stud earrings, thin gold necklace, tailored camel coat over a black turtleneck stands by the window in a silk blouse with the camel coat thrown over a chair, phone to her ear, calm face, a glass of water on the side table. Use the attached character portrait(s) as reference for faces, hair and clothing.
```

### 18. `CS_ZW3`

*Zwischensequenz 3 (Vernehmung Jonas, 03:45)* · 1536x1024 · deckend · Referenz: `P_JONAS`, `P_HANNE` · Datei: `media/bilder/CS_ZW3.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: The same plain interrogation room as before. Jonas Albers, a 31-year-old man: messy dark-blond hair, three-day beard, red-rimmed tired eyes, grey hoodie under a dark green casual bomber jacket sits slumped at the grey table, elbows on the table, rubbing his face. In the foreground, seen from behind over her shoulder, Hanne Voss, a 58-year-old Hamburg police detective: short silver-grey practical pixie cut, reading glasses pushed up into her hair, warm crinkled eyes, faint smile lines, dark navy wool pea coat with the collar turned up over a petrol-teal knitted sweater. Use the attached character portrait(s) as reference for faces, hair and clothing.
```

### 19. `CS_R2_ELIF`

*Elifs Sprachnachricht (02:10)* · 1536x1024 · deckend · Referenz: `P_ELIF` · Datei: `media/bilder/CS_R2_ELIF.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: A small dark kitchen in a Hamburg apartment at night. Elif Demir, a 38-year-old Turkish-German art restorer: dark curly hair in a loose bun with a pencil stuck through it, round tortoiseshell glasses, white lab coat over a mustard-yellow sweater, now in a cardigan instead of the lab coat, sits at the kitchen table, her face lit only by the cold glow of her phone screen (screen not visible). Rain on the window. Use the attached character portrait(s) as reference for faces, hair and clothing.
```

### 20. `CS_R4_STROMAUSFALL`

*Einstieg Raum 4 (Stromausfall)* · 1536x1024 · deckend · Datei: `media/bilder/CS_R4_STROMAUSFALL.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: The Speicherstadt canal at night during the storm at the exact moment of a power cut: all street lanterns and windows are dark, only a faint red emergency light glows in one basement window just above the water line. Lightning far away.
```

### 21. `CS_R5_VERSAMMLUNG`

*Einstieg Konfrontation (09:30); falls das Modell nicht alle 6 Referenzen annimmt: ohne Referenzen erzeugen, die Szene ist kurz zu sehen* · 1536x1024 · deckend · Referenz: `P_WOLFF`, `P_JONAS`, `P_ELIF`, `P_BERND`, `P_HANNE`, `P_SANDER` · Datei: `media/bilder/CS_R5_VERSAMMLUNG.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: The elegant auction hall in the morning: tall arched windows with pale winter light, cast-iron columns, rows of empty chairs, a large painting on an easel under a spotlight. Standing in a loose semicircle: Viktor Wolff, a 54-year-old auction house partner: slim, dark hair slicked back and greying at the temples, thin rimless glasses, expensive charcoal suit, loosened burgundy tie, light shine of sweat on his forehead; Jonas Albers, a 31-year-old man: messy dark-blond hair, three-day beard, red-rimmed tired eyes, grey hoodie under a dark green casual bomber jacket; Elif Demir, a 38-year-old Turkish-German art restorer: dark curly hair in a loose bun with a pencil stuck through it, round tortoiseshell glasses, white lab coat over a mustard-yellow sweater; Bernd Kowalski, a 61-year-old night watchman: stocky and broad-shouldered, short grey buzz cut, grey stubble, kind tired eyes, plain dark navy security jacket with an empty blank patch on the chest; Hanne Voss, a 58-year-old Hamburg police detective: short silver-grey practical pixie cut, reading glasses pushed up into her hair, warm crinkled eyes, faint smile lines, dark navy wool pea coat with the collar turned up over a petrol-teal knitted sweater; and slightly apart Dr. Miriam Sander, a 46-year-old art historian: sleek dark auburn chin-length bob, sharp cheekbones, pearl stud earrings, thin gold necklace, tailored camel coat over a black turtleneck. Two uniformed police officers wait at the door (plain uniforms, no lettering). Use the attached character portrait(s) as reference for faces, hair and clothing.
```

### 22. `CS_GEST`

*Geständnis* · 1536x1024 · deckend · Referenz: `P_SANDER_ERSCHUETTERT` · Datei: `media/bilder/CS_GEST.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: Dr. Miriam Sander, a 46-year-old art historian: sleek dark auburn chin-length bob, sharp cheekbones, pearl stud earrings, thin gold necklace, tailored camel coat over a black turtleneck, seen from the side, standing very still in the auction hall in front of a large expressionist painting of a night ferry, staring at it. Her shoulders have dropped. Pale morning light, everything else dark and blurred. Use the attached character portrait(s) as reference for faces, hair and clothing.
```

### 23. `CS_EPI_01`

*Epilog EPI_03 (Atelier Kopenhagen)* · 1536x1024 · deckend · Datei: `media/bilder/CS_EPI_01.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: A cluttered painter's studio in Copenhagen in grey afternoon light: two half-finished paintings in an early 20th-century expressionist manner on easels, stacked blank canvases with fresh white priming, a metal drying cabinet with its door open, jars of brushes. Silhouettes of police officers at the doorway (no lettering on uniforms).
```

### 24. `CS_EPI_02`

*Epilog EPI_06 (Elif ein Jahr später)* · 1536x1024 · deckend · Referenz: `P_ELIF` · Datei: `media/bilder/CS_EPI_02.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: A bright, modern provenance research lab inside the brick warehouse, a year later, daylight through large windows. Elif Demir, a 38-year-old Turkish-German art restorer: dark curly hair in a loose bun with a pencil stuck through it, round tortoiseshell glasses, white lab coat over a mustard-yellow sweater stands confidently at a light table examining a painting with a magnifier, a calm proud smile. Use the attached character portrait(s) as reference for faces, hair and clothing.
```

### 25. `CS_EPI_03`

*Epilog EPI_07 (Der Auktionshammer)* · 1536x1024 · deckend · Datei: `media/bilder/CS_EPI_03.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: Konrad's oak desk in morning light, tidy now. An old wooden auction gavel lies on the desk exactly where a glass prism used to stand. A young man's hand (sleeve of a dark green bomber jacket) is just letting go of it. The banker's lamp is off, dust dancing in the sunlight.
```

### 26. `CS_EPI_04`

*Epilog EPI_08 (Franzbrötchen)* · 1536x1024 · deckend · Referenz: `P_HANNE` · Datei: `media/bilder/CS_EPI_04.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: Early morning after the storm at the harbour promenade, clear pale-gold sky over the river and cranes. Hanne Voss, a 58-year-old Hamburg police detective: short silver-grey practical pixie cut, reading glasses pushed up into her hair, warm crinkled eyes, faint smile lines, dark navy wool pea coat with the collar turned up over a petrol-teal knitted sweater holds out a small paper bakery bag with a cinnamon pastry toward the viewer, tired but warmly smiling. Use the attached character portrait(s) as reference for faces, hair and clothing.
```

## 4 Raum 1 – Büro

### 27. `R1_MAIN`

*Raumansicht R1 (Hotspots per HTML)* · 1536x1024 · deckend · Datei: `media/bilder/R1_MAIN.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: Interior of a wood-panelled private office on the second floor of a converted red-brick warehouse, at night, seen from the doorway. Layout from left to right: (1) a wall with three framed pictures hanging above a low sideboard (an antique map, a framed catalogue page, a press photo); (2) a floor-to-ceiling library bookshelf with a wooden rolling library ladder on a brass rail, the ladder standing slightly askew, one book lying open on the floor and four small yellow evidence marker tents on the rug; (3) in the centre a large antique oak desk with a green banker's lamp that is still on, a computer monitor, a small triangular crystal prism award, drawers pulled open and papers rummaged; (4) behind the desk a tall arched warehouse window with storm and rain outside and a cast-iron radiator with a wooden slatted cover below it; (5) on the right an antique mahogany secretary desk with a round brass rosette ornament on its front; (6) at the far right edge an open door to the dark corridor. No people, no body.
```

### 28. `R1_SCHREIBTISCH`

*Nahansicht Schreibtisch* · 1536x1024 · deckend · Datei: `media/bilder/R1_SCHREIBTISCH.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: High-angle close-up of the antique oak desk top: green banker's lamp casting a warm circle of light, a computer monitor with a dark screen, a small equilateral triangular crystal prism award standing upright (blank side toward the viewer), a clear plastic evidence bag with a black smartwatch inside, a folded sheet of paper, a brass letter opener, an empty phone charging cable lying loose with nothing connected, two drawers pulled open with rummaged papers.
```

### 29. `R1_BIBLIOTHEK`

*Nahansicht Bibliothekswand* · 1536x1024 · deckend · Datei: `media/bilder/R1_BIBLIOTHEK.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Close-up of a floor-to-ceiling library bookshelf full of art books with blank spines, a wooden rolling library ladder with rectangular side rails on a brass rail, pushed slightly askew. On the rug in front: a heavy art book lying open face-down and four small yellow evidence marker tents (blank).
```

### 30. `R1_SEKRETAER`

*Nahansicht Sekretär (Rosette per SVG)* · 1536x1024 · deckend · Datei: `media/bilder/R1_SEKRETAER.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Close-up front view of an antique mahogany secretary desk with inlaid wood. In the centre of its closed front flap: a large round brass rosette mechanism divided into four empty circular dials arranged in a row, each dial blank and smooth. Below the rosette a small rectangular brass plaque, blank. Warm lamp light from the left.
```

### 31. `R1_WAND`

*Nahansicht Bilderwand (Inhalte per HTML)* · 1536x1024 · deckend · Datei: `media/bilder/R1_WAND.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Close-up of a wood-panelled wall with three empty picture frames hanging side by side above a low sideboard: a wide gilded antique frame on the left, a simple black frame in the middle, a silver photo frame on the right. The inside of each frame is plain cream, completely empty.
```

### 32. `R1_ELBKARTE`

*Antike Elbkarte (Symbole und Beschriftung per SVG/HTML)* · 1536x1024 · deckend · Datei: `media/bilder/R1_ELBKARTE.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: An antique hand-coloured map on aged parchment, straight-on view filling the canvas: a broad river enters from the right edge, winds westward and widens into an estuary that opens into the sea at the upper left. Soft green marshland, tiny painted waves in the sea, a decorative compass rose in the lower left corner. No towns, no symbols, no labels, no writing at all.
```

### 33. `R1_HEIZKOERPER_DUNKEL`

*Nahansicht Heizkörper (ohne Licht)* · 1536x1024 · deckend · Datei: `media/bilder/R1_HEIZKOERPER_DUNKEL.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Close-up at floor level of a wooden slatted radiator cover under a storm-lashed window at night. The narrow gap between the cover and the floor is pitch black. Rain streaks on the glass above.
```

### 34. `R1_HEIZKOERPER_LICHT`

*Nahansicht Heizkörper (Taschenlampe)* · 1536x1024 · deckend · Referenz: `R1_HEIZKOERPER_DUNKEL` · Datei: `media/bilder/R1_HEIZKOERPER_LICHT.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: The same close-up of the wooden radiator cover, now lit by a bright round flashlight beam pointed into the narrow gap at floor level: in the gap the edge of a white plastic card glints, with a small torn piece of black lanyard clip attached. The card is blank.
```

### 35. `FOTO_2015`

*Pressefoto 2015 (Prisma, Gravur nach vorn)* · 1536x1024 · deckend · Referenz: `P_KONRAD` · Datei: `media/bilder/FOTO_2015.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: A slightly faded press photograph: Konrad Albers, a 67-year-old Hanseatic gentleman and auctioneer: silver hair combed back, neatly trimmed white beard, tweed three-piece suit, deep red bow tie and pocket square at a festive award ceremony, smiling, holding up a small triangular crystal prism award; a small engraved plate on the front of the prism faces the camera (no readable text, only fine lines). Stage curtain behind him.
```

### 36. `FOTO_2011`

*Optionaler Fund: Foto Konrad und Miriam 2011* · 1536x1024 · deckend · Referenz: `P_KONRAD`, `P_SANDER` · Datei: `media/bilder/FOTO_2011.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: A warm, slightly faded snapshot photograph: Konrad Albers, a 67-year-old Hanseatic gentleman and auctioneer: silver hair combed back, neatly trimmed white beard, tweed three-piece suit, deep red bow tie and pocket square, fifteen years younger, standing in a gallery next to a young woman of about 31 with a dark auburn ponytail and a simple blazer (the young Miriam Sander), both looking at a painting together and laughing. Visible photo print border.
```

### 37. `ART_MOEWEN`

*Katalogseite: Holzschnitt „Möwen über dem Fleet“ (1911)* · 1536x1024 · deckend · Datei: `media/bilder/ART_MOEWEN.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: A black-and-cream woodcut print in an early 20th-century expressionist manner: seagulls with angular wings flying over a narrow canal between warehouse gables, strong carved lines and visible wood grain. Straight-on, filling the canvas, no signature, no text.
```

## 5 Raum 2 – Werkstatt

### 38. `R2_MAIN`

*Raumansicht R2* · 1536x1024 · deckend · Datei: `media/bilder/R2_MAIN.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: Interior of a restoration workshop in the attic of the brick warehouse at night, wooden roof beams and two sloped skylights with rain running down. Layout from left to right: (1) a tall wooden pigment cabinet with glass doors and rows of jars of coloured powder; (2) a long workbench with a hardbound lab notebook, a pen cup with pencils and a hand-held UV lamp; (3) in the centre, on a small side table, a pistol-shaped hand-held X-ray fluorescence analyser standing in its charging dock with a dark screen; (4) a cork pinboard with four small photographs and a few cards pinned on it; (5) on the right a wooden easel with a canvas covered by a cloth. Warm clamp lamps, cold blue light from the skylights. No people.
```

### 39. `R2_WERKBANK`

*Nahansicht Werkbank* · 1536x1024 · deckend · Datei: `media/bilder/R2_WERKBANK.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Close-up of the wooden workbench: an open hardbound lab notebook with blank cream pages and a torn paper edge where a page was ripped out, a ceramic pen cup with pencils, a hand-held UV lamp with a dark violet lens, a magnifying lamp, cotton swabs and small brushes.
```

### 40. `R2_RFA`

*Nahansicht RFA-Gerät (Display per HTML)* · 1536x1024 · deckend · Datei: `media/bilder/R2_RFA.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Close-up of a pistol-shaped hand-held X-ray fluorescence analyser standing in a charging dock on a side table, with a large rectangular screen that is plain dark and empty. A small receipt printer next to it.
```

### 41. `R2_PIGMENTSCHRANK`

*Nahansicht Pigmentschrank (Etiketten per HTML)* · 1536x1024 · deckend · Datei: `media/bilder/R2_PIGMENTSCHRANK.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Straight-on close-up of an open wooden pigment cabinet: three shelves holding exactly 13 identical glass jars with cork lids in a neat row (5, 4 and 4 jars), each filled with powder pigment, in this order: lead white, chalk white, iron oxide red, Prussian blue, cobalt blue / chrome yellow, ultramarine blue, zinc white, chromium oxide green / pale grey-white lithopone, cadmium red, brilliant titanium white, phthalo blue-green. Each jar has a blank cream label. A blank sticker on the cabinet door.
```

### 42. `R2_PINNWAND`

*Nahansicht Pinnwand (Fotos per HTML)* · 1536x1024 · deckend · Datei: `media/bilder/R2_PINNWAND.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Straight-on close-up of a cork pinboard on a brick wall: four empty white photo-print frames pinned in a row with coloured pins (photos are added later, frames plain white inside), below them a blank index card and, in the corner, a small blank business card. A clamp lamp above.
```

### 43. `CRAQUELE_A`

*Mikroskop-Foto A: Elbstrand-Studie, 2017 – echt* · 1024x1024 · deckend · Datei: `media/bilder/CRAQUELE_A.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Extreme macro view through a microscope of the surface of an old oil painting, filling the whole square: an irregular, organic crack network with islands of very different sizes, cracks deep and wide, island edges slightly lifted and curled; sandy ochre and pale blue paint. Circular microscope vignette at the edges. Stylised but clearly readable.
```

### 44. `CRAQUELE_B`

*Mikroskop-Foto B: Hafenkräne, 2019 – künstlich* · 1024x1024 · deckend · Datei: `media/bilder/CRAQUELE_B.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Extreme macro view through a microscope of the surface of an old oil painting, filling the whole square: a strikingly regular diamond-shaped crack grid with almost identical small islands, cracks thin and shallow and filled with black ink; grey-blue and rust paint. Circular microscope vignette at the edges. Stylised but clearly readable.
```

### 45. `CRAQUELE_C`

*Mikroskop-Foto C: Bildnis M., 2022 – künstlich* · 1024x1024 · deckend · Datei: `media/bilder/CRAQUELE_C.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Extreme macro view through a microscope of the surface of an old oil painting, filling the whole square: a strikingly regular grid of almost identical small islands, cracks thin and shallow and filled with dark ink; warm flesh-tone and dark green paint. Circular microscope vignette at the edges. Stylised but clearly readable.
```

### 46. `CRAQUELE_D`

*Mikroskop-Foto D: Nachtfähre, 2026 – künstlich* · 1024x1024 · deckend · Datei: `media/bilder/CRAQUELE_D.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Extreme macro view through a microscope of the surface of an old oil painting, filling the whole square: a strikingly regular grid of almost identical small islands, cracks thin and shallow and filled with dark ink; deep night blue paint with a fleck of amber. Circular microscope vignette at the edges. Stylised but clearly readable.
```

### 47. `ART_NACHTFAEHRE`

*Das Gemälde „Nachtfähre“ (R2, R5, Epilog)* · 1536x1024 · deckend · Datei: `media/bilder/ART_NACHTFAEHRE.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: An oil painting in the style of early German Expressionism around 1913 (original composition): a small steam ferry crossing a dark harbour river at night, angular jagged waves, a crooked lantern-lit pier, warehouse gables leaning in, a violent amber and cobalt sky with a thin crescent moon. Thick visible brushstrokes, bold flat colour fields, dark contours typical of the period. Straight-on, the painting fills the whole canvas, no frame, no signature.
```

## 6 Raum 3 – Archiv

### 48. `R3_MAIN`

*Raumansicht R3* · 1536x1024 · deckend · Datei: `media/bilder/R3_MAIN.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: Interior of a long archive room on the first floor of the brick warehouse at night, lit by cold fluorescent tubes, one of them flickering. Layout from left to right: (1) a tall wooden bookshelf with art books; (2) a grey metal hanging-file cabinet with one drawer pulled out; (3) in the centre a large glowing light table with an open document folder on it; (4) behind it rows of grey metal shelving with identical archive boxes; (5) a wall with a single handwritten note pinned to it; (6) on the right a small desk with an old fax machine and paper trays, next to a wooden card-index cabinet. No people.
```

### 49. `R3_LEUCHTTISCH`

*Nahansicht Leuchttisch (Dokumente per HTML)* · 1536x1024 · deckend · Datei: `media/bilder/R3_LEUCHTTISCH.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: High-angle close-up of a glowing white light table with an open cardboard document folder on it. Inside: a yellowed old letter (blank), a stapled modern report (blank) and a small yellow sticky note (blank).
```

### 50. `R3_HAENGEREGISTER`

*Nahansicht Hängeregister* · 1536x1024 · deckend · Datei: `media/bilder/R3_HAENGEREGISTER.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Close-up from above into a pulled-out metal drawer of hanging file folders in green and grey, all tabs blank, several folders slightly raised.
```

### 51. `R3_BUECHERREGAL`

*Nahansicht Bücherregal* · 1536x1024 · deckend · Datei: `media/bilder/R3_BUECHERREGAL.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Close-up of a wooden bookshelf with art monographs (blank spines). One thick book lies face-up on the shelf; its cover shows only a small expressionist harbour painting and no text.
```

### 52. `R3_FAX`

*Nahansicht Fax / Ablage Konrad* · 1536x1024 · deckend · Datei: `media/bilder/R3_FAX.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Close-up of a small office desk with an old beige fax machine; a single sheet of thermal fax paper curls out of it (blank). Next to it two stacked wire paper trays with blank letters.
```

### 53. `R3_WAND`

*Nahansicht Wand mit Spickzettel (Text per HTML)* · 1536x1024 · deckend · Datei: `media/bilder/R3_WAND.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Close-up of a painted brick wall under cold fluorescent light with a single large cream sheet of paper pinned to it with four pins, the sheet completely blank.
```

## 7 Raum 4 – Sicherheitszentrale

### 54. `R4_MAIN_DARK`

*Raumansicht R4 im Stromausfall* · 1536x1024 · deckend · Datei: `media/bilder/R4_MAIN_DARK.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: Interior of a windowless security control room in the brick basement of the warehouse during a power cut: almost dark, only small red emergency lights and the green glow of an emergency exit lamp (no text). Layout from left to right: (1) a wall-mounted grey electrical fuse panel with a row of switches next to a UPS unit with a small lit display; (2) a tall server rack with a few blinking lights; (3) in the centre an admin desk with a dark computer monitor, a card reader and a printer; (4) a wall of eight dark CCTV monitors; (5) a pinboard on the right. Low vaulted brick ceiling, pipes along the walls.
```

### 55. `R4_MAIN_POWER`

*Raumansicht R4 mit Notstrom* · 1536x1024 · deckend · Referenz: `R4_MAIN_DARK` · Datei: `media/bilder/R4_MAIN_POWER.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: The same security control room after emergency power is restored: the admin monitor glows bright blue, server rack lights blink blue and green, the card reader and printer have small green status lights; the CCTV monitor wall stays dark; red emergency lights still on. Same layout and camera angle as the dark version.
```

### 56. `R4_SICHERUNGSFELD`

*Nahansicht Sicherungsfeld (Schalter per HTML)* · 1536x1024 · deckend · Datei: `media/bilder/R4_SICHERUNGSFELD.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Straight-on close-up of an open grey metal electrical panel with an empty white mounting rail across the middle where switches will be placed, and a small rectangular black display at the top, dark. Red emergency light from above.
```

### 57. `R4_SERVER`

*Nahansicht Serverschrank* · 1536x1024 · deckend · Datei: `media/bilder/R4_SERVER.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Close-up of a black server rack with blinking status lights and a blank warning sticker on its side, cooling fans at the top.
```

### 58. `R4_ADMINPC`

*Nahansicht Admin-Arbeitsplatz (Bildschirm per HTML)* · 1536x1024 · deckend · Datei: `media/bilder/R4_ADMINPC.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Close-up of a basement admin desk: a large monitor with a plain dark-blue empty screen, a keyboard, a flat card reader pad with a small green light, and a compact office printer on the right.
```

## 8 Raum 5 – Auktionssaal

### 59. `R5_MAIN_NACHT`

*Raumansicht R5 um 05:30 (Beweiswand)* · 1536x1024 · deckend · Datei: `media/bilder/R5_MAIN_NACHT.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: An elegant auction hall on the ground floor of the brick warehouse before dawn: tall arched windows with deep blue early light, slender cast-iron columns, rows of empty upholstered chairs, an auctioneer's wooden podium with a gavel on the right, and on the left a large painting on a display wall behind protective glass under a single spotlight. In the foreground a wide empty dark board on an easel (evidence wall). No people.
```

### 60. `R5_MAIN_TAG`

*Raumansicht R5 um 09:30 (Konfrontation)* · 1536x1024 · deckend · Referenz: `R5_MAIN_NACHT` · Datei: `media/bilder/R5_MAIN_TAG.png`

```
Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, sign and book spine is blank or shows only abstract lines.

Subject: The same auction hall at 09:30 in pale winter morning light through the arched windows, chandeliers on, chairs in rows, podium on the right, the painting on the left under its spotlight. Empty of people (the characters are added as separate portraits). Same layout as the dawn version.
```

### 61. `R5_BEWEISWAND`

*Hintergrund Beweiswand (Karten per HTML)* · 1536x1024 · deckend · Datei: `media/bilder/R5_BEWEISWAND.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Straight-on close-up of a large dark navy fabric board with a thin brass frame, completely empty, with a few loose brass pins and red string coiled at the lower edge. Soft spotlight from above.
```

### 62. `R5_PODIUM`

*Nahansicht Podium* · 1536x1024 · deckend · Datei: `media/bilder/R5_PODIUM.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Close-up of a polished wooden auctioneer's podium with a classic wooden gavel and its round sound block on top, a blank lot card beside it. Dramatic spotlight.
```

## 9 Türen

### 63. `TUER_CODESCHLOSS`

*Tür-Rätsel Werkstatt, Archiv, Zentrale (Tastenfeld per HTML)* · 1024x1536 · deckend · Datei: `media/bilder/TUER_CODESCHLOSS.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Straight-on view of a heavy grey steel fire door set into a red-brick wall, with a vertical metal push handle. On the wall to the right an empty dark rectangular panel where a keypad will be placed, with a small red light above it. Cold corridor light.
```

### 64. `TUER_SAAL`

*Tür-Rätsel Auktionssaal (Drehscheiben per HTML)* · 1024x1536 · deckend · Datei: `media/bilder/TUER_SAAL.png`

```
Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines.

Subject: Straight-on view of a tall, reinforced double door of dark polished wood with brass fittings in a brick-walled foyer, with a round brass plate in the middle where two dials will be placed (plate empty).
```

## 10 Gegenstände

### 65. `I_TASCHENLAMPE`

*Inventar und Großansicht* · 1024x1024 · transparent · Datei: `media/bilder/I_TASCHENLAMPE.png`

```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.

Subject: A black metal police flashlight, switched off.
```

### 66. `I_BRIEFOEFFNER`

*Inventar und Großansicht* · 1024x1024 · transparent · Datei: `media/bilder/I_BRIEFOEFFNER.png`

```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.

Subject: An antique brass letter opener with an ornamented handle and a thin flat blade.
```

### 67. `I_PRISMA`

*Inventar und Großansicht* · 1024x1024 · transparent · Datei: `media/bilder/I_PRISMA.png`

```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.

Subject: A solid crystal award shaped as an upright equilateral triangular prism, clear glass with pale blue facets; on one face a small rectangular engraved plate with only fine abstract lines.
```

### 68. `I_NOTIZBUCH`

*Inventar und Großansicht* · 1024x1024 · transparent · Datei: `media/bilder/I_NOTIZBUCH.png`

```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.

Subject: A worn dark brown leather notebook, closed, with an elastic band and a ribbon bookmark.
```

### 69. `I_G07`

*Inventar und Großansicht* · 1024x1024 · transparent · Datei: `media/bilder/I_G07.png`

```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.

Subject: A white plastic guest card on a short piece of black lanyard whose clip is torn off; the card is completely blank.
```

### 70. `I_EMAIL`

*Inventar und Großansicht* · 1024x1024 · transparent · Datei: `media/bilder/I_EMAIL.png`

```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.

Subject: A single printed A4 page, slightly curled, with only grey abstract lines instead of text.
```

### 71. `I_BLEISTIFT`

*Inventar und Großansicht* · 1024x1024 · transparent · Datei: `media/bilder/I_BLEISTIFT.png`

```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.

Subject: A sharpened yellow graphite pencil with a pink eraser.
```

### 72. `I_UVLAMPE`

*Inventar und Großansicht* · 1024x1024 · transparent · Datei: `media/bilder/I_UVLAMPE.png`

```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.

Subject: A compact hand-held UV lamp with a dark violet lens glowing faintly purple.
```

### 73. `I_RFA`

*Inventar und Großansicht* · 1024x1024 · transparent · Datei: `media/bilder/I_RFA.png`

```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.

Subject: A short curled strip of white receipt paper from a measuring device, with abstract grey lines.
```

### 74. `I_VISITENKARTE`

*Inventar und Großansicht* · 1024x1024 · transparent · Datei: `media/bilder/I_VISITENKARTE.png`

```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.

Subject: A single cream business card, blank.
```

### 75. `I_PROVENIENZ`

*Inventar und Großansicht* · 1024x1024 · transparent · Datei: `media/bilder/I_PROVENIENZ.png`

```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.

Subject: An old yellowed folded letter with a faded wax seal, the paper blank.
```

### 76. `I_CVR`

*Inventar und Großansicht* · 1024x1024 · transparent · Datei: `media/bilder/I_CVR.png`

```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.

Subject: A curled sheet of thermal fax paper with faint grey abstract lines.
```

### 77. `I_DOSSIER`

*Inventar und Großansicht* · 1024x1024 · transparent · Datei: `media/bilder/I_DOSSIER.png`

```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.

Subject: A thick beige cardboard folder tied with red string, a few blank papers sticking out.
```

### 78. `I_ZUTRITT`

*Inventar und Großansicht* · 1024x1024 · transparent · Datei: `media/bilder/I_ZUTRITT.png`

```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.

Subject: A stack of continuous-form computer printout paper with perforated edges and abstract lines.
```

### 79. `I_WLAN`

*Inventar und Großansicht* · 1024x1024 · transparent · Datei: `media/bilder/I_WLAN.png`

```
Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or numbers on the object: any label, plaque or paper is blank or shows only abstract lines.

Subject: A second, shorter stack of continuous-form printout paper with a single amber highlighter mark.
```

## 11 Papier-Texturen

### 80. `TEX_PAPIER_ALT`

*Briefe von 1937/1938* · 1024x1536 · deckend · Datei: `media/bilder/TEX_PAPIER_ALT.png`

```
Flat, straight-on, evenly lit texture of a single sheet filling the entire canvas edge to edge, no perspective, no objects on it, no shadows, no text, no letters, no numbers, no lines of writing. Subtle realistic grain so that text can later be placed on top and stay readable.

Subject: Aged, yellowed laid writing paper from the 1930s with faint foxing spots and slightly darker edges.
```

### 81. `TEX_PAPIER_NEU`

*Moderne Dokumente, Ausdrucke, Gutachten* · 1024x1536 · deckend · Datei: `media/bilder/TEX_PAPIER_NEU.png`

```
Flat, straight-on, evenly lit texture of a single sheet filling the entire canvas edge to edge, no perspective, no objects on it, no shadows, no text, no letters, no numbers, no lines of writing. Subtle realistic grain so that text can later be placed on top and stay readable.

Subject: Clean, bright white modern office paper with an extremely subtle fibre texture.
```

### 82. `TEX_NOTIZBUCH`

*Konrads Notizbuch, Laborbuch* · 1024x1536 · deckend · Datei: `media/bilder/TEX_NOTIZBUCH.png`

```
Flat, straight-on, evenly lit texture of a single sheet filling the entire canvas edge to edge, no perspective, no objects on it, no shadows, no text, no letters, no numbers, no lines of writing. Subtle realistic grain so that text can later be placed on top and stay readable.

Subject: A cream notebook page with faint pale blue horizontal ruled lines and a thin red margin line on the left, slight soft wear at the corners.
```

### 83. `TEX_FAX`

*CVR-Auszug (Fax)* · 1024x1536 · deckend · Datei: `media/bilder/TEX_FAX.png`

```
Flat, straight-on, evenly lit texture of a single sheet filling the entire canvas edge to edge, no perspective, no objects on it, no shadows, no text, no letters, no numbers, no lines of writing. Subtle realistic grain so that text can later be placed on top and stay readable.

Subject: Thermal fax paper with a slightly grey tint and faint horizontal streaks from the print head.
```
