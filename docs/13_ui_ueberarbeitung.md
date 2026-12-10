# UI-Überarbeitung: weg vom KI-Look

Stand: 9. Dezember 2026. Auftrag des Nutzers: Die App wirkt noch „KI-generisch“, zum Beispiel durch Striche an den Seiten von Boxen. Ziel ist ein vollständiges, hochwertiges Produkt im Geist freundlicher, spielerischer App-Gestaltung, mit eigener Identität. Dieser Brief ist der Arbeitsauftrag für den Entwickler-Agenten und der Prüfmaßstab für den Feedback-Agenten.

## 1. Recherche: Woran man KI-generierte Oberflächen erkennt

Die Quellen sind Fachartikel, Design-Blogs und Musterkataloge, keine Studien. Sie nennen übereinstimmend dieselben Muster. Kein Muster beweist allein KI. Zusammen erzeugen sie den Eindruck „Vorlage, nicht gestaltet“.

| Muster | Beschreibung laut Quellen |
|---|---|
| **Farbige Seitenstriche** | Jeder Block bekommt einen farbigen Balken an der linken Kante, oft in wechselnden Farben ohne erkennbare Logik ([Fountain Institute](https://www.thefountaininstitute.com/blog/signs-vibe-coded-ui)) |
| **Karten in Karten** | Inhalt kommt in eine abgerundete Box mit Schatten, darin wieder Boxen: „verschachtelt bis ganz unten“ ([Fountain Institute: 7 Tells](https://pages.thefountaininstitute.com/posts/7-tells-that-a-ui-is-ai-generated), [Brainy](https://brainy.ink/paper/make-ai-ui-look-less-generic)) |
| **Reihen identischer Kacheln** | Drei oder vier gleich große Karten nebeneinander, gleichmäßige Abstände, kein klarer Blickfang ([Brainy](https://brainy.ink/paper/make-ai-ui-look-less-generic), [Laith0003: Anti-AI-slop ban list](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list)) |
| **Status-Punkte und Etiketten überall** | Kleine Punkte, Pillen und Badges an Navigation, Überschriften und Labels, ohne dass die Farbe etwas bedeutet ([Fountain Institute](https://www.thefountaininstitute.com/blog/signs-vibe-coded-ui)) |
| **Standard-Verläufe und Standardfarben** | Violett-Blau-Verläufe, Indigo als Standardfarbe, dieselbe Standardschrift ([dev.to: Tailwind indigo-500](https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p), [Pixelslop-Katalog](https://cdn.jsdelivr.net/npm/pixelslop@0.3.8/dist/skill/resources/ai-slop-patterns.md)) |
| **Emoji oder zusammengewürfelte Icons** | Emoji statt Icons, gefüllte und Kontur-Icons gemischt, „Icon im farbigen Kreis“ ([Laith0003: How to detect AI slop](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design), [Brainy](https://brainy.ink/paper/make-ai-ui-look-less-generic)) |
| **Gleicher Radius innen wie außen** | Innere Elemente sind so rund wie ihr Container und wirken dadurch „leicht daneben“ ([Brainy](https://brainy.ink/paper/make-ai-ui-look-less-generic)) |
| **Austauschbares Grundgerüst** | Zentriert, symmetrisch, alles gleich gewichtet. Die Oberfläche ist „flüssig, aber ohne Haltung“ ([UX Collective](https://uxdesign.cc/ai-design-isnt-ugly-it-s-fluent-and-thats-the-problem-131b2f4eb78c), [UX Collective: de-slopify](https://uxdesign.cc/how-to-de-slopify-your-designs-4c40c57c1dc9)) |

Gegenmittel laut Quellen: Standardentscheidungen bewusst ersetzen, an einer echten Referenz gestalten, eine klare Hierarchie mit einem einzigen Blickfang pro Ansicht, ein einheitliches Icon-Set, Farbe nur mit Bedeutung.

## 2. Befund: Diese Muster stecken heute im Spiel

Grundlage sind die Fotos in `testausgabe/e2e/` und eine Suche im CSS.

| # | Muster | Wo |
|---|---|---|
| A | Farbiger Seitenstrich `border-left: 4px` | `dialoge.css` `.aufgabe` (Z. 70), `.stufe.benutzt` (Z. 125), `.zeitleiste ol` (Z. 106); `raetsel.css` `.zuordnung-zeile.frage` (Z. 77), `.raster-zeile.frage` (Z. 79); Konfrontation „Wähle ein Beweismittel“ |
| B | Karte in Karte | Hanne-Panel (Panel → Hinweisstufen-Kasten mit Rahmen → Text), Konfrontation (Panel → Sprechblase, Kopfzeile, Raster aus Karten), Admin-PC (Panel → Reiter → Tabellenkasten) |
| C | Reihe identischer Kacheln | Bericht: vier gleiche weiße Statistik-Kacheln. Konfrontation: Beweisraster aus gleichen Kacheln |
| D | Kleine GROSS-Etiketten mit „·“ | „RAUMZIEL“, „DENKANSTOSS · BENUTZT“, „BEHAUPTUNG 1 VON 6“, „ERMITTLUNGSBERICHT · FALL ALBERS“, Reiter „… · Freitag“ |
| E | Alles in gleichen dunklen Pillen | Spielleiste oben: Raumname, Spuren, Uhr, Punkte, Tür, Telefon wiegen alle gleich viel, kein Schwerpunkt |
| F | Schwebende Mittelbox ohne Bezug zum Bild | Bericht liegt über Hannes Gesicht. Raumziel-Banner liegt mitten im Bild. Startbildschirm: Logo und Knopf zentriert auf dem unruhigen Keyart ohne Ruhefläche |
| G | Weiße Konturen und Rahmen als Auswahlzeichen | Gewählte Hinweisstufe und gewähltes Beweisstück mit weißem 2-px-Rahmen |
| H | Fast alle Knöpfe in GROSSBUCHSTABEN | Primär-, Sekundär- und Text-Knöpfe gleich laut |

## 3. Zielbild: spielerische Prinzipien in eigener Identität

Wir übernehmen nur allgemeine **Prinzipien**, keine fremden Markenelemente, Schriften, Figuren oder nachgebauten Bildschirme. Farbpalette und Schrift aus `docs/07` bleiben: Nachtblau, Laternen-Gelb, Signal-Grün, Backstein-Rot, Fleet-Türkis, Beweis-Violett, Papier, Nunito.

Die Prinzipien:

1. **Formensprache aus einfachen, runden Formen.** Spitze Formen werden vermieden, und Formen wiederholen sich.
2. **Schatten sind eine dunklere Fassung der Fläche darunter**, kein grauer Weichzeichner. Grau ist verboten, es wirkt neben der kräftigen Palette leblos.
3. **Taktile 3D-Knöpfe:** feste Unterkante (~4 px) in der dunkleren Tonstufe derselben Farbe, beim Drücken ~2–4 px nach unten. Sehr fette, runde Schrift.
4. **Rückmeldung zu jeder Handlung:** Nach „Prüfen“ kommt ein farbiges Band von unten (richtig/falsch) mit großem Weiter-Knopf, dazu Klang und Bewegung.
5. **Dicker, einfacher Fortschrittsbalken** oben. Genauigkeit ist nicht nötig, Vorwärtsbewegung schon.
6. **Pfad mit runden Stationen** und klarer „Du bist hier“-Markierung.
7. **Figur statt Kasten:** Die Begleitfigur spricht direkt (Porträt plus Sprechblase). Es gibt keinen Info-Kasten mit Überschrift.

## 4. Gestaltungsregeln (verbindlich)

**Verboten:**
- `border-left`/`border-right` als Akzentstrich an Boxen. Hervorhebung geht über Fläche, Größe oder Figur.
- Karten in Karten. Eine Ansicht hat höchstens **eine** Container-Ebene. Darin stehen Inhalte frei auf der Fläche und werden durch Abstand und Typografie gegliedert.
- Weiße oder helle 1–3-px-Konturen als Auswahl- oder Zierrahmen. Die Auswahl zeigt sich über Farbe, Füllung und 3D-Tiefe, etwa als eingedrückter, farbig gefüllter Zustand. Ausnahme: der Tastaturfokus (`:focus-visible`), der muss sichtbar bleiben.
- Kleine GROSS-Etiketten mit „·“-Trennern über Überschriften. Stattdessen echte Überschriften oder eine Zeile Fließtext.
- Weiche, graue, unscharfe `box-shadow`-Schatten auf Flächen. Erlaubt ist nur die feste Unterkante in dunklerer Tonstufe.
- Reihen gleich großer Kacheln für Kennzahlen.
- Neue Verläufe als Flächenfüllung. Erlaubt ist die Abdunklung über Bildern, um Text lesbar zu machen.
- Emoji als Icons. Es gilt nur das vorhandene Sprite `media/icons/sprite.svg`.

**Gefordert:**
- **Ein Blickfang pro Ansicht:** Eine Primäraktion (gelber 3D-Knopf). Alles andere ist sichtbar leiser: Sekundärknopf flach in Nachtblau mit Unterkante, Textknöpfe ohne Fläche und in normaler Schreibung.
- **Radius-Staffel:** Außen 24 px, innen 16 px, Felder 12 px. Innere Elemente sind nie runder als ihr Container.
- **Typo-Staffel** mit wenigen, deutlichen Stufen, z. B. 40/28/20/17/15 px. Überschriften in normaler Schreibung, Großbuchstaben nur für Knopftexte der Primär- und Sekundärknöpfe.
- **Rückmeldung als Band von unten** (richtig grün, falsch rot) mit Hannes kleinem Porträt, einem kurzen Satz und großem Knopf. Gilt einheitlich für alle Rätsel-Prüfungen und die Konfrontation, soweit der Ablauf das heute schon vorsieht. Am Ablauf selbst ändert sich nichts.
- **Hanne spricht als Figur:** Porträt mit Sprechblase. Hinweisstufen sind große, wählbare 3D-Knöpfe. Ein schon gekaufter Hinweis erscheint als Sprechblase, nicht als umrandeter Kasten.
- **Spielleiste mit Hierarchie:** links Menü und Raumname, in der Mitte ein dicker Spuren-Fortschrittsbalken, rechts nur, was man häufig braucht. Die Uhr wirkt als Teil der Geschichte (etwa wie ein Uhren-Ziffernblatt-Chip), nicht als weitere Pille.
- **Bericht als Belohnungsmoment:** Hanne sichtbar und nicht verdeckt, Sterne groß und animiert. Kennzahlen als **ein** gegliederter Block, z. B. eine Zeile mit großen Zahlen und farbigen Symbolen, statt vier gleicher Kacheln.
- **Startbildschirm:** Logo und Knopf auf einer ruhigen Fläche des Keyarts, z. B. links mit gezielter Abdunklung. Nicht zentriert auf dem Gebäude.
- **Raumziel-Banner:** Es kommt herein, bleibt kurz stehen und rückt dann an den Rand bzw. in die Spielleiste. Es darf das Bild nicht dauerhaft mittig verdecken.
- **Bewegung mit Bedeutung:** kurze Federbewegung beim Drücken, Einblenden von unten. `prefers-reduced-motion` wird respektiert.

## 5. Umfang

Alle Bildschirme und Dialoge: Start, Einstellungen, Mitwirkende, Fallpfad, Spielleiste, Raumansicht mit Hotspot-Schildern und Raumziel, Inventar, Hanne-Panel, Dokumente und Papier-Dialoge, Fallakte mit allen Reitern, alle Rätsel-Panels (Code-Eingabe, Zuordnung, Raster, Kette, Craquelé, Rosette, Sicherungsfeld), Admin-PC, Konfrontation, Sequenzen und Untertitel, Bericht, Pausenmenü, Fenster-zu-klein-Hinweis, Toasts.

**Nicht ändern:** Spiellogik, Rätsel, Texte und Vertonung, Bilder und Hotspot-Koordinaten. Die Papier-Dokumente behalten ihre Papier-Optik, denn sie sind Teil der Fiktion. Ihre Rahmung (Dialog drumherum) folgt den neuen Regeln. Barrierefreiheit bleibt mindestens auf dem heutigen Stand: Kontraste ≥ 4,5:1, Fokusfalle, Fokus-Rückgabe, Tastaturbedienung, große Schrift.

## 6. Abnahme

- `grep -rnE "border-(left|right)\s*:" spiel/css` findet nur noch technische Sonderfälle (Sprechblasen-Spitze, Fenster-Symbol), keine Akzentstriche.
- Jede Ansicht hat genau eine Primäraktion, höchstens eine Container-Ebene und keine Kachelreihe.
- Bei 1280×720 und 1920×1080 ohne Überlauf, abgeschnittene Texte oder Überdeckung wichtiger Bildteile.
- `npm test` und `npm run test:e2e` grün. Die E2E-Prüfungen zu Klickbarkeit, Fokusfalle und Kontrasten bleiben aktiv.
- `docs/07_design_ui_konzept.md` und `design/styleguide.html` sind auf die neuen Regeln aktualisiert.
- Vorher-/Nachher-Fotos aller Ansichten liegen unter `testausgabe/ui-rev/`.

## 7. Stand der Umsetzung (10.12.2026)

Umgesetzt und abgenommen nach 4 Feedbackschleifen (Protokoll: docs/11, Schleifen 12–15, Befunde 54–81). Das neue Design-System steht in docs/07 (Abschnitte 4 und 8), die Technik und alle Prüfungen in docs/10, die Bausteine in `design/styleguide.html`.

Bewusste Abweichungen vom Brief, vom Feedback-Agenten als vertretbar bewertet:

1. Gelbe Marke an Hotspots bei Hover und Tastaturfokus (mit dunkler Kontur) als einzige Kontur; sie trägt Bedeutung und ist kein Zierrahmen.
2. Hannes Hinweisstufen sind türkis statt gelb, weil Türkis überall für Hanne steht.
3. Gegenständliche Einfassungen der Spielwelt (Messing der Drehscheiben, Rosette) bleiben. Der Monitor-Rand der Bildschirm-Dokumente ist entfernt.
4. Der Spuren-Knopf in der Spielleiste ist flacher, damit der Hotspot „regen“ in R1_FENSTER frei bleibt; nur Zahl und Text sind klickbar.
5. Das Zahlenschloss-Panel ist 720 px breit wie das Tür-Panel.

Offen und optional: Namen für die Tab-Leisten (80), Einblenden des Fokus-Hofs (81).
