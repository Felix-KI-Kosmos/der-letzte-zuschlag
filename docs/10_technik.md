# 10 · Technik: Umsetzung von „Der letzte Zuschlag“

Schritt 4 des Projekts. Dieses Dokument beschreibt, wie das spielbare Browserspiel aufgebaut ist, wie man es startet, testet und inhaltlich ändert, und wo die Umsetzung bewusst von den Schritten 02–07 abweicht.

---

## 1. Überblick

- Reines HTML, CSS und JavaScript (ES-Module), kein Framework, kein Build-Schritt für den Code.
- Webroot ist `spiel/`. Alle Pfade sind relativ, der Ordner lässt sich unverändert auf jeden statischen Webserver legen (auch in einen Unterordner).
- Alle Inhalte (Räume, Hotspots, Rätsel, Dokumente, Sequenzen, Fallakte, stumme Texte) liegen als JSON in `spiel/daten/`. Der Code kennt keine Inhalte, nur Mechaniken.
- Bilder kommen aus `media/` und werden einmalig per Skript nach `spiel/assets/` übertragen. Alle Rätselinhalte (Zahlen, Texte, Schalter, Codes) liegen als HTML/SVG über den Bildern, die Bilder selbst enthalten keine Schrift.
- Bühne: feste logische Größe 1280 × 720 (16:9), per CSS-Transform auf das Fenster skaliert. Die 3:2-Bilder füllen die Bühne mit `object-fit: cover`.

---

## 2. Architektur und Datenfluss

```
main.js ──lädt──► daten.js (JSON aus spiel/daten + assets/audio/untertitel.json)
   │
   ├─ Speicher (localStorage) ◄── Spielstand.aendere() ──► Beobachter ──► Oberflaeche.planeNeuzeichnen()
   ├─ Klang (Sprachwarteschlange, Effekte, Atmosphäre) ──beiZeile──► Untertitel
   ├─ Spiel (Regeln und Ablauf) ──fuehreAus()──► aktionen.js ──► Spiel-Methoden
   └─ Oberflaeche (Ebenen der Bühne) ──Klicks──► Spiel
```

- **Spielstand** (`zustand.js`) hält den gesamten Zustand in einem einfachen Objekt. Jede Änderung läuft über `aendere(fn)`: danach wird automatisch gespeichert und die Oberfläche benachrichtigt. Die Oberfläche zeichnet höchstens einmal pro Animationsbild neu und stellt den Tastaturfokus danach wieder her.
- **Spiel** (`spiel.js`) setzt die Regeln um: Räume betreten, Hotspots, Inventar, Rätsel prüfen, Punkte, Hinweise, Türen, Sequenzen, Bericht. Es spricht die Oberfläche nur über wenige Methoden an (`zeigeRaum`, `raetselPanel`, `dokument`, `toast` …).
- **Aktionen** (`aktionen.js`): Hotspots, Rätselabschlüsse und Sequenzen beschreiben ihr Verhalten in den Daten als Liste von Aktionen. Bekannte Aktionen: `sage`, `sage_einmal`, `hanne_einmal`, `meldung`, `nah`, `nimm`, `weg`, `setze`, `raetsel`, `dokument`, `uv`, `optional`, `loese`, `sequenz`, `fallakte`, `mappe`, `tuer`, `bericht` sowie `wenn`/`dann`/`sonst`.
- **Bedingungen** (`logik/bedingungen.js`): Zeichenketten wie `geloest:R1_P3`, `item:I_UVLAMPE`, `flag:r4_eingetreten`, `optional:R1_FOTO`, `raum:R5`, `pflicht:R1`, `bild:R2_PINNWAND_OHNE_VISITENKARTE` (nur in Raumansichten: gezeigtes Bild, siehe Abschnitt 4). `!` verneint, `a|b` ist „oder“, ein Array ist „und“.
- **Prüfung** (`logik/pruefen.js`): reine Funktionen je Rätseltyp (code, auswahl, rosette, werte, klassifizieren, mehrfach, kette, schalter, zuordnung, raster, drehscheiben, beweiswand) plus Konfrontation. Sie liefern `richtig` und bei Fehlern die passende Rückmeldungs-ID aus 05.
- **Wertung** (`logik/wertung.js`): Rang, Raumsterne, Statistik, Hinweisziel und bedingte Hinweiszeilen. Ebenfalls reine Funktionen.
- **Blockierende Abläufe**: Sprechen Figuren nach einer Lösung, sperrt `Spiel.ablauf()` die Szene. Klick, Leertaste, Enter oder Escape springen zur nächsten Zeile. Noch nicht abgeschlossene Abläufe stehen in `ausstehend` und werden nach einem Neuladen fortgesetzt, so geht kein Fund und kein Raumabschluss verloren.

### Ebenen der Bühne (z-Reihenfolge)

szene 1 · hud / inventar / zurück 3 · blocker 4 · bildschirm 5 · banner / blase 6 · dialoge 7 · feedback 8 · untertitel 9 · toasts 10 · cursor 11.

---

## 3. Ordnerstruktur

```
spiel/                     Webroot (wird veröffentlicht)
  index.html
  css/                     basis, buehne, dialoge, raetsel, bildschirme
  js/
    main.js                Start, Skalierung, Tastatur, Verdrahtung
    daten.js               Laden der Daten, Text- und Pfadhelfer
    zustand.js             Zustand, Speichern, Versionen, Einstellungen
    spiel.js               Spielregeln und Ablauf
    aktionen.js            Ausführung der Aktionslisten
    audio.js               Sprache, Effekte, Atmosphäre
    pausenuhr.js           anhaltbare Zeitgeber (Fenster-Hinweis)
    logik/                 bedingungen, pruefen, wertung (ohne DOM, in Node testbar)
    ui/                    oberflaeche, szene, hud, dialog, feedback, dokument, fallakte,
                           hanne, sequenz, bildschirme, menue, untertitel, dom
    ui/raetsel/            panel, eingaben, zuordnen, konfrontation
  daten/                   spiel, raetsel, gegenstaende, dokumente, sequenzen, fallakte, texte, raeume/R1–R5
  assets/                  erzeugt von werkzeuge/assets_bauen.py (bilder, audio, icons, schriften)
werkzeuge/
  assets_bauen.py          Asset-Pipeline
  tests/logik/             node --test
  tests/e2e/durchspielen.js  kompletter Durchlauf im echten Chrome
  tests/e2e/ui_pruefungen.js Prüfungen der Oberfläche: Kontrast (auch per Pixel), Balken, Überlauf, Textüberlappung, Dokumente, Fallpfad
  tests/e2e/ui_fotos.js      Kontrollfotos aller Bildschirme und Dialoge (auch mit großer Schrift)
  tests/e2e/ui_gegenprobe.js schleust Fehler ein und prüft, dass jede UI-Prüfung anschlägt
testausgabe/               Bildschirmfotos der E2E-Tests (nicht veröffentlichen)
package.json               Skripte und Entwicklungsabhängigkeiten
```

---

## 4. Datenformat

| Datei | Inhalt |
|---|---|
| `spiel.json` | Raumreihenfolge, Startinventar, Punktwerte, Ränge, Maximum, optionale Funde, allgemeine Hanne-Zeilen, Atmosphäre je Raum, Sprecher mit Farben |
| `raeume/Rn.json` | Raum mit Bild(varianten), Ziel, Einstieg, Pflichtspuren, Rätselreihenfolge, Tür, Hotspots, Nahansichten, Overlays, Abschluss |
| `raetsel.json` | alle Rätsel: Typ, Lösung, Rückmeldungen, Voraussetzung, Hinweise (3 Stufen), Folgeaktionen, Unterlagen |
| `gegenstaende.json` | Inventar: Name, Bild, Beschreibung, Rückseite |
| `dokumente.json` | Dokumente als Blöcke (kopf, p, hand, daten, tabelle, puls, bild, trenner, aktion), Papierstil, UV-Ebene, anklickbare Wörter `[[Wort|schluessel]]` |
| `sequenzen.json` | Zwischensequenzen: Bilder mit Zeilen (optional `ausschnitt` als CSS `object-position`, z. B. `"50% 30%"`, wenn sonst Köpfe oben angeschnitten wären), Uhrzeit, Folgeaktionen |
| `fallakte.json` | Personen, Aussagen, Spuren, Zeitleiste mit Fragen |
| `texte.json` | stumme Oberflächentexte (`UI_…`) |
| `assets/audio/untertitel.json` | erzeugt: vertonte Zeilen mit Sprecher, Dauer und Text |

Texte werden immer über IDs referenziert. `t(id)` sucht erst in den vertonten Zeilen, dann in den stummen Texten. Gesprochen werden nur IDs mit Tondatei.

Positionen von Hotspots und Overlays sind Prozentangaben auf der 1280 × 720-Bühne (`x`, `y`, `b`, `h`). Die Koordinaten sind auf **Bildstand Revision 3** ausgerichtet (die PNGs in `media/bilder`, Stand 09.12.2026; Kontrollfotos aller Ansichten mit umrandeten Hotspots: `node werkzeuge/tests/e2e/ansichten_fotos.js` → `testausgabe/bilder-rev3/`). Ein neuer Bildstand verlangt eine neue Ausrichtung. Weitere Felder einer Ansicht:

- `versatz` (Pixel, höchstens 66): verschiebt Bild, Overlays und Hotspots gemeinsam nach oben und zeigt dafür den sonst abgeschnittenen unteren Bildrand. So liegen Gegenstände am Boden nicht unter der Inventarleiste (R1 Bibliothek, Fenster; R2 Werkbank, Pinnwand; R4 Admin-PC).
- **Bildvarianten** statt Abdeckungen: Wird ein Gegenstand aufgenommen, zeigt die Ansicht ein eigenes Bild ohne ihn. Statt `bild` steht dann eine Liste `bilder`:

  ```json
  "bilder": [
    {"wenn": ["flag:brieffoeffner_genommen", "item:I_PRISMA"], "bild": "R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER_PRISMA"},
    {"wenn": "flag:brieffoeffner_genommen", "bild": "R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER"},
    {"wenn": "item:I_PRISMA", "bild": "R1_SCHREIBTISCH_OHNE_PRISMA"},
    {"bild": "R1_SCHREIBTISCH"}
  ]
  ```

  - *Bedingungen:* die übliche `wenn`-Syntax, eine Liste ist UND-verknüpft. Name der Variante: `<GRUNDBILD>_OHNE_<GEGENSTAND>[_<GEGENSTAND>]`.
  - *Auswahlregel* (`waehleBild` in `logik/bedingungen.js`): der erste Eintrag, dessen Bedingung erfüllt ist **und** dessen Bild gebaut wurde. Deshalb stehen die spezifischsten Varianten (Kombinationen) vorn und das Grundbild ohne Bedingung als letzter Eintrag (der Abschlussbildschirm nutzt ebenfalls den letzten Eintrag).
  - *Rückfall:* Fehlt eine Variante, greift die nächste passende (z. B. nur „ohne Brieföffner“ statt der Kombination), am Ende das Grundbild. Der Gegenstand ist dann noch zu sehen, sein Hotspot aber schon weg.
  - *Keine Anfrage ins Leere:* Das Spiel lädt beim Start `assets/bilder/verfuegbar.json` (`ladeBildliste` → `daten.verfuegbareBilder`). Varianten, die dort fehlen, werden weder angezeigt noch vorgeladen; es entsteht also kein 404 und kein Konsolenfehler. Fehlt die Datei, ist sie kein gültiges JSON oder keine Liste von Texten, startet das Spiel trotzdem: Die Liste gilt dann als leer, alle Varianten (IDs mit `_OHNE_`) gelten als fehlend und es werden nur Grundbilder gezeigt. Bilder ohne `_OHNE_` (z. B. R4_MAIN_POWER, R1_FENSTER_LICHT, R5_MAIN_TAG) sind keine Varianten und werden immer angefragt.
  - *Vorladen:* `ui/szene.js` lädt beim Zeigen einer Ansicht nur die Varianten vor, die schon mit der nächsten Aufnahme gezeigt würden (`naechsteVarianten` in `logik/bedingungen.js`): gebaut, genau eine Teilbedingung des `wenn` offen (ein `a|b`-Teil zählt als einer) und keine weiter vorn stehende Variante wartet auf dieselbe Teilbedingung. Beispiel R1_SCHREIBTISCH ohne Funde: „ohne Brieföffner“ und „ohne Prisma“; mit Prisma nur die Kombination. Jedes Bild wird höchstens einmal vorgeladen. Grund: Varianten sind verlustfrei und je 1,3–1,7 MB groß.
  - *Neue Variante liefern:* PNG unter `media/bilder/<ID>.png` ablegen und `npm run assets` ausführen. Code und Raumdaten müssen nicht geändert werden.
  - *Manifest:* Jede Variante steht in `media/bilder/manifest.json` mit `variante_von` (Grundbild), gleicher Gruppe, Größe und Hintergrund, Referenz auf das Grundbild, der Bedingung `wenn` und unter `ohne` dem Gegenstand mit seiner Lage im Bild (in % und in Pixeln des 1536 × 1024-Bildes; bei gelieferten Varianten die Maskenkontur inklusive Schatten). `design/bild_prompts.py` erzeugt diese Einträge nicht, erhält sie aber beim Neuschreiben des Manifests.
  - *Bedingung `bild:<ID>`:* gilt nur innerhalb einer Ansicht und ist erfüllt, wenn dort genau dieses Bild gezeigt wird. Damit verschwinden Texte auf einem Gegenstand erst, wenn das Bild ihn wirklich nicht mehr zeigt (z. B. `"wenn": "!bild:R2_PINNWAND_OHNE_VISITENKARTE"` am Text der Visitenkarte).
  - Gelieferte Varianten (13): R1_MAIN_OHNE_PRISMA; R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER, _OHNE_PRISMA, _OHNE_BRIEFOEFFNER_PRISMA; R2_MAIN_OHNE_UVLAMPE, _OHNE_BLEISTIFT, _OHNE_UVLAMPE_BLEISTIFT; R2_WERKBANK_OHNE_UVLAMPE, _OHNE_BLEISTIFT, _OHNE_UVLAMPE_BLEISTIFT; R2_PINNWAND_OHNE_VISITENKARTE; R3_MAIN_OHNE_CVR; R3_FAX_OHNE_CVR.
  - Angelegte, noch nicht gelieferte Varianten (4): R3_LEUCHTTISCH_OHNE_PROVENIENZ (Brief von 1938, `item:I_PROVENIENZ`); R2_RFA_OHNE_AUSDRUCK (Papierstreifen im Befund-Drucker, `!geloest:R2_P2|item:I_RFA`); R4_MAIN_DARK_OHNE_AUSDRUCK und R4_MAIN_POWER_OHNE_AUSDRUCK (Ausdruck im Ausgabeschacht, `!geloest:R4_P4|item:I_ZUTRITT`, POWER zusätzlich `flag:strom`). Bis zur Lieferung zeigt das Spiel das Grundbild; Brief-Hotspot und Brief-Text im Leuchttisch hängen an `!bild:R3_LEUCHTTISCH_OHNE_PROVENIENZ` und bleiben so lange erhalten.
- Hotspot-Namensschilder werden beim Hover/Fokus neu gelegt (`platziereSchild` in `ui/szene.js`): bevorzugt oben im Hotspot (bei hohen Hotspots unten), sonst waagerecht verschoben, unter oder über dem störenden Knopf, in der Mitte oder knapp außerhalb des Hotspots. Sie bleiben ganz auf der Bühne und berühren keinen festen Knopf (`FESTE_BEDIENELEMENTE`: Spielleiste inkl. Auswahlleiste, Inventar mit FALLAKTE, Zurück). Gemessen wird in Bühnenpixeln, Skalierung und `versatz` sind eingerechnet.

Beispiel: ein Hotspot und ein Rätsel:

```json
{"id": "wand", "name": "Bilderwand", "x": 0, "y": 2, "b": 22.5, "h": 47, "aktionen": [{"nah": "R1_WAND"}]}
```

```json
"R1_T": {
  "raum": "R1", "titel": "Codeschloss Werkstatt", "typ": "code", "format": "ziffern", "laenge": 4,
  "tuer": true, "bild": "TUER_CODESCHLOSS", "loesung": "5102", "unterlagen": ["D_NOTIZBUCH"],
  "falsch": "DOOR_WRONG", "richtig": ["R1_DOOR_OPEN"], "voraussetzung": "pflicht:R1",
  "hinweise": ["H_R1T_1", "H_R1T_2", "H_R1T_3"]
}
```

Ablauf eines Panel-Rätsels: richtige Eingabe → grüne Leiste mit `richtig[0]` → WEITER → restliche `richtig`-Zeilen, dann `bei_loesung`, bei Türen der Raumabschluss. Falsche Eingabe → Wackeln, rote Leiste mit der Rückmeldung, Fehlversuch zählt; ab drei Fehlversuchen bietet Hanne einmal per Sprechblase Hilfe an (kein Punktabzug). In jedem Panel gibt es „Hanne anrufen“ (auch Taste H); ihr Dialog legt sich über das Panel, die Eingaben bleiben erhalten. In Zahlenschlössern liegt der Fokus auf der Anzeige: Ziffern tippen, Enter prüft.

### Bedienung und Lesbarkeit

- Spielleiste, Inventarleiste, Banner und Sprechblase fangen nur auf ihren Knöpfen Klicks ab; freie Flächen lassen Hotspots darunter erreichbar.
- Der Hinweis zum gewählten Gegenstand steht als violette Auswahlleiste direkt über dem Inventar (`.auswahlleiste` in `renderInventar`; Text lässt Klicks durch, kleine Knöpfe Ansehen/Ablegen). Ablegen auch per Rechtsklick in die Szene oder Esc.
- Bei offenem Dialog bleibt unten ein Streifen von 80 px frei: Dort stehen ein kompakter Untertitel und Meldungen (Toasts), nie über dem Dialoginhalt. Passt ein Panel trotzdem nicht, erscheint unten im Dialog „Nach unten scrollen“.
- Lange Untertitel werden an Satzgrenzen in Seiten von höchstens 170 Zeichen geteilt und im Verhältnis zur Sprechdauer weitergeblättert.
- Überspringen: Klick auf den Untertitel oder die Szene; Leertaste/Enter/Esc bei gesperrter Szene (auch wenn ein Hotspot den Fokus hat); in Dialogen Esc (das erste Esc beendet die Zeile, das zweite schließt den Dialog). Der Hinweis im Untertitel nennt jeweils die passende Taste.
- Der Spuren-Zähler im HUD ist ein Knopf: Er listet die Pflichtspuren des Raums mit „gesichert“ bzw. „noch offen“. Die verschlossene Tür nennt die offenen Spuren zusätzlich als Meldung, Hanne ohne offenes Rätsel ebenso.
- Gelöste Räume: Klick auf den Raum im Fallpfad zeigt die Zusammenfassung und „Raum noch einmal betreten“ (z. B. für verpasste optionale Funde). Im gelösten Raum führen der HUD-Knopf „Fallpfad“ und die Tür zurück zum Fallpfad. Beim Betreten zeigt das Banner dort statt des alten Raumziels „Gelöst“ mit `UI_RAUM_GELOEST_EXTRAS` (noch ein Extra offen), `UI_RAUM_GELOEST_EXTRAS_MEHR` (noch {n} Extras, Zahl als Wort, z. B. „drei“ in R3) bzw. `UI_RAUM_GELOEST_FERTIG` (alle Extras gefunden, weiter über den Fallpfad); der Menüpunkt „Raumziel“ zeigt weiterhin das ursprüngliche Ziel. Hanne sagt dort nach derselben Bedingung `H_GEN_ROOMDONE` (Extra offen; `allgemeine_hinweise.raum_geloest`) bzw. `H_GEN_ROOMDONE_ALL` (alles gefunden; `raum_geloest_alles`), beide vertont und mit Verweis auf den Fallpfad. Die Zahl offener Extras liefert für Banner und Hanne gemeinsam `offeneExtras()` in `logik/bedingungen.js`; `H_GEN_ALLDONE` („… durch die Tür“) bleibt für „Pflichtspuren komplett, Tür noch zu“.

### Tastatur, Fokus und Barrierefreiheit

- **Fokusfalle in Dialogen:** Tab und Shift+Tab behandelt `dialogTaste` (`ui/dialog.js`) immer selbst und springt zyklisch durch die fokussierbaren Elemente des obersten Dialogs; der Fokus verlässt den Dialog nie (auch nicht auf `body`). `fokussierbare()` zählt nur sichtbare, aktivierbare HTML-Elemente (`button`, `a[href]`, `input`, `select`, `textarea`, `tabIndex ≥ 0`); SVG-`<use href>` in Icon-Knöpfen nimmt keinen Fokus an und wird nicht mitgezählt. Liegt der Fokus auf einem nur per Skript fokussierbaren Element (z. B. dem aufgedeckten Hinweis), geht es von dort in Dokumentreihenfolge weiter. Von einer Radiogruppe zählt wie im Browser nur das gewählte Feld.
- **Fokus-Rückgabe:** Beim Schließen bekommt der Auslöser den Fokus zurück. Wurde er inzwischen neu gezeichnet (z. B. Hotspot nach Kurzbefund oder Dokument), wird er über seinen Selektor (`wiederfindSelektor` in `ui/dom.js`, erstes `data-`Attribut, z. B. `[data-hotspot="katalog"]`) wiedergefunden. Sonst bekommt der darunterliegende Dialog bzw. die Raumansicht den Fokus.
- **Startfokus im Raum:** Nach dem Raumbetreten (und wenn ein fokussierter Hotspot beim Ansichtswechsel verschwindet) liegt der Fokus unsichtbar auf der Raumansicht (`[data-ebene="szene"]`, `tabindex="-1"`); das erste Tab führt zum ersten Hotspot. Rahmen und Namensschild eines Hotspots erscheinen beim Fokus nur bei Tastaturbedienung (`:focus-visible`), nicht nach Mausklick oder Fokus-Rückgabe per Skript.
- **Eingabeart und Fokusring:** `ui/dom.js` merkt sich, ob zuletzt Tastatur oder Zeiger (Maus, Touch) benutzt wurde, und setzt bei Zeigerbedienung `.eingabe-zeiger` auf `<html>`. Dann zeigt kein Element einen Fokusring, auch nicht nach Fokus per Skript. Start, Fallpfad, Raum gelöst und Bericht setzen den Fokus nur nach Tastaturbedienung auf ihre Primäraktion (`fokusBeiTastatur`); beim Laden bleibt er sonst auf `body`. Der Ring ist überall gleich (3 px gelb, 6 px Abstand), auf Papier dunkelblau (docs/07 Abschnitt 4.6).
- **Lange Inhalte per Tastatur lesen (UI-Schleife 2, Befund 70):** Läuft der Scrollbereich eines Dialogs über (`beobachteUeberlauf` in `ui/dialog.js`, Dokumente, Admin-PC-Tabelle, Fallakte, Spurenliste), bekommt er `tabindex="0"`, `role="region"` und als `aria-label` den Dialogtitel (eigene Rolle oder eigenes Label bleiben erhalten); ohne Überlauf wird das zurückgenommen. Er ist damit Teil der Fokusfalle, wird aber nie Startfokus. Solange der Fokus nicht in einem Eingabefeld, Schieberegler oder einer Reiterleiste liegt, scrollen ↑/↓ (48 px), Bild↑/Bild↓ (Höhe − 48 px), Pos1 und Ende den Scrollbereich des obersten Dialogs (bzw. den überlaufenden Vorfahren des Fokus); Leertaste und Enter auf Knöpfen bleiben unverändert, eigene Tastenbelegungen (z. B. Drehscheiben) haben Vorrang (`defaultPrevented`). Tab scrollt das fokussierte Element in den sichtbaren Bereich. Der Ring ist auf dunkler Fläche gelb, auf Papier dunkelblau; die Marke „Nach unten scrollen“ hält 12 px Abstand, damit der Ring frei bleibt.
- **Reiter (UI-Schleife 3, Befund 79):** `reiterMuster(leiste, panel)` in `ui/dom.js` setzt für Fallakte und Admin-PC das WAI-ARIA-Reitermuster um: wandernder `tabindex` (nur der aktive Reiter 0, die anderen −1), `aria-selected`, `aria-controls` auf das Panel, das Panel heißt nach dem aktiven Reiter (`aria-labelledby`, beim Admin-PC bleibt sein eigenes `aria-label` mit dem Dokumenttitel). ←/→ (umlaufend), Pos1 und Ende wechseln sofort (automatische Aktivierung über den Klick des Reiters); der neue Reiter behält den Fokus. Die Scrolltasten des Dialogs ruhen in der Reiterleiste.
- **Fokusring über Bildern (Befunde 75–77):** Der Hof (`box-shadow` 12 px Nachtblau-950) gilt für Bedienelemente in `.szene`, `.zurueck-ebene`, `.hud`, `.inventar`, `.fallpfad`, `.sequenz`, `.start` und `.abschluss-karte` sowie für Vertragszeilen; `.zurueck-ebene:focus-within` hebt „Zurück“ über den Verlauf der Spielleiste. `:focus-visible:not(.hotspot) { z-index: 1 }` legt ein fokussiertes Element über seine Nachbarn (Sicherungsfeld: Schalter 9/10 über NOTSTROM ZUSCHALTEN). Fallakte-Seite und Beweiskarten-Stapel haben am Rand 12 px Innenabstand für den Ring. Fallpfad-Stationen (`.knoten`) sind rund (`border-radius: 50%`). Hotspot-Marken tragen eine dunkle Kontur innen und außen.
- **Fokus nach Zurück (Befund 72):** `ui/szene.js` merkt sich zu jeder geöffneten Teilansicht den Selektor des öffnenden Hotspots (`[data-hotspot="…"]`). Führen Esc oder Zurück eine Ebene höher, bekommt dieser Hotspot den Fokus, mit Rahmen und Namensschild nur bei Tastaturbedienung, nach Mausklick ohne Ring.
- **Lautstärkeregler (Befund 71):** `aria-valuetext` nennt den Wert als „35 %“ und wird bei jeder Änderung nachgeführt.
- **Hinweise kaufen:** Nach dem Kauf springt der Fokus auf den aufgedeckten Hinweistext (`tabindex="-1"`), nicht auf die nächste kostenpflichtige Stufe. Zusätzlich sperrt eine kurze Pause (600 ms) weitere Käufe gegen Tastenwiederholung.
- **Kontrast:** Auf allen Akzentfarben steht dunkler Text (Nachtblau-900). Rote und violette Knöpfe (NOCHMAL, UV-Lampe …) und das Kreuz im roten Rückmeldungs-Scheibchen erreichen so 5,0:1 bzw. 5,9:1 (WCAG AA). Akzentschrift auf dunklem Grund nutzt die hellen Text-Stufen (`--gruen-text`, `--rot-text`, `--violett-text`, `--gelb-hell`), siehe docs/07 Abschnitt 4.1. Der E2E-Test misst alle sichtbaren Texte nach (siehe Abschnitt 8).
- **R4-P1 Überhitzung (wie docs/04):** Ist die Schaltung sonst gültig (keine Überlast, Notlicht an), fehlt aber die Lüftung bei laufendem Server, prüft NOTSTROM ZUSCHALTEN nicht sofort: Die Anzeige wechselt auf „Strom an · Server fahren hoch“ und die Servertemperatur steigt über 10 s sichtbar von 24 auf 92 °C (Zahl und Balken Gelb→Rot, `role="progressbar"`). Erst dann kommt `R4_P1_HOT` als normaler Fehlversuch (Zählung und Punkte wie bei jeder falschen Prüfung), die Schalter bleiben wie eingestellt. Währenddessen ist ZUSCHALTEN gesperrt; jeder Schalter oder ZURÜCKSETZEN, das Verlassen der Ansicht (Zurück/Esc) und jeder geöffnete Dialog brechen ohne spätere Meldung ab. Die Zeit läuft über die Pausenuhr (`nachZeit`), steht also hinter dem Fenster-Hinweis still. Bei reduzierter Bewegung steigt die Anzeige in Sekundenschritten ohne Übergang. Im Testmodus dauert es 2 s. Prüfreihenfolge Überlast → Notlicht → Lüftung → Vollständigkeit unverändert (`pruefe()`). Stumme Texte `UI_STROM_AN`, `UI_SERVERTEMPERATUR`.
- **Mindestgröße:** Ist die logische Bühne kleiner als 640 × 270 (im Hochformat schmaler als 600), zeigt `skaliere()` in `main.js` den Hinweis „Bitte Fenster vergrößern“; ein Telefon hochkant zeigt stattdessen „Bitte quer halten“ (seit docs/14, Abschnitt 13; vorher galt: unter 960 × 540 oder Hochformat) (`#zu-klein`, Texte `UI_FENSTER_KLEIN_*`) über der abgedunkelten Bühne. Das Spiel bleibt unverändert im Hintergrund und steht still: Die Bühne ist `inert` (keine Klicks, kein Fokus), Tastenkürzel ruhen, die Spielzeit pausiert, die laufende Sprachzeile hält an (`Klang.pausieren()`, die nächste Zeile beginnt erst nach `fortsetzen()`), Atmosphäre und Effekte schweigen (AudioContext `suspend`), CSS-Animationen halten an. Alle Zeitgeber, die von selbst weiterliefen (Untertitel-Seiten, Ersatzdauer und Sicherheitsnetz der Sprachzeilen (Sprechdauer + 4 s), Toasts, Banner, Sprechblase, Hannes Angebot nach Fehlversuchen), laufen über die Pausenuhr `spiel/js/pausenuhr.js` (`nachZeit`, `anhalten`, `weiterlaufen`) und behalten ihre Restzeit. Wird das Fenster wieder groß genug, verschwindet der Hinweis, der vorherige Fokus kehrt zurück und Sprache, Sequenz und Untertitel laufen an derselben Stelle weiter. Der E2E-Test läuft mit 1280 × 720 und wird nicht blockiert.

### Oberfläche nach der UI-Überarbeitung (docs/13)

Design-Tokens und Bausteine stehen in `spiel/css/basis.css` und sind in docs/07 Abschnitt 4 beschrieben. Die Markup-Strukturen der Ansichten:

- **Spielleiste** (`ui/hud.js`, `renderHud`): drei Spalten `.hud-links` (Menü `.knopf.zweit.rund`, `button.raumname[data-hud=raumziel]` → `ui.zeigeRaumziel()`), `.hud-mitte` (`button.spuren[data-hud=spuren]` mit `.balken[role=progressbar]` und „x/y Spuren“), `.hud-rechts` (`.feld.uhr` mit `.zifferblatt`, `.feld.punkte[data-punkte]`, Tür bzw. Fallpfad, Hanne). Die Leiste selbst hat keine Fläche, nur eine Abdunklung (`.hud::before`); `.hud > div` lässt Klicks durch.
- **Raumziel-Banner** (`zielBanner` in `ui/oberflaeche.js`): `.banner` mit `.scheibchen` (Lupe bzw. Häkchen) und `small` (Titel) + `b` (Text). Nach 3,5 s bekommt es die Klasse `weg` (rückt nach oben weg), nach 4 s `hidden`. `zeigeRaumziel()` zeigt es erneut (im gelösten Raum den Gelöst-Text); Menüpunkt „Raumziel“ nutzt dieselbe Methode.
- **Inventar** (`renderInventar`): `.slots` (Toolbar) → `.auswahlleiste` (nur bei gewähltem Gegenstand) → `.spacer` → Fallakte (`.knopf.zweit.symbol-violett[data-hud=fallakte]`). `FESTE_BEDIENELEMENTE` in `ui/szene.js` enthält deshalb `.auswahlleiste` ohne `.hud`-Präfix.
- **Hanne** (`ui/hanne.js`): `.hanne-figur` (Porträt, Name, Rolle) und `.hanne-spalte` mit `.blase`-Elementen: `.blase.hinweis-ziel` („Es geht um …“), gekaufte Stufen als `.blase.hinweis-gekauft.benutzt[data-hinweis-text][tabindex=-1]`, ohne Ziel `.blase.benutzt` mit Hannes Satz. Die Stufenknöpfe stehen in `.stufen` (`.knopf.stufe[data-stufe]`; nächste Stufe `.tuerkis`, spätere `.gesperrt` mit Schloss-Symbol und `disabled`). „Auflegen“ ist `.textknopf.rot.auflegen`. Der Dialog öffnet mit `schliessenKnopf: false` (kein ×); Auflegen und Esc beenden das Gespräch, die Fokusfalle bleibt. Der Dialogkopf bleibt für Screenreader im DOM, ist aber visuell verborgen.
- **Rückmeldungsband** (`ui/feedback.js`): `.feedback.gut|schlecht > .feedback-innen > [.figur (Hannes Porträt + .scheibchen.kreis), .txt (b + span), Knopf [data-feedback]]`.
- **Fallpfad** (`ui/bildschirme.js`): `KNOTEN` legt pro Station Position und Lage des Namensschilds fest (`[x, y, "unten"|"oben"|"links"|"rechts"]`). Knoten: `button.knoten.{zustand}.schild-{lage}[data-knoten] > span.kreis + span.name(Name, .sterne)`. Statusspalte `.status-karte`: `h2`, `.fall-fortschritt` (Balken x/5), `dl.kennzahlen`, `.als-naechstes`, Knopf `[data-weiter]`, `.status-knoepfe`.
- **Raum gelöst** (`.abschluss-karte`) ohne Fläche auf dem abgedunkelten Raumbild; **Bericht** `.bericht` (Papierblatt links) mit `.werte > .wert.{gelb|tuerkis|violett}` (Scheibchen, Zahl, Beschriftung; Punkte mit `[data-endpunkte]`); das Bild steht rechts versetzt, damit Hanne frei bleibt.
- **Konfrontation** (`ui/raetsel/konfrontation.js`): `.konfrontation > .konf-stand (Segmentbalken + „Behauptung n von 6“) + .konf-buehne > [.links (Sander + .behauptung.blase), .beweisstapel (h3, .karten mit .beweiskarte.waehlbar, Vorlegen)]`.
- **Fallakte** (`ui/fallakte.js`): Widerspruch/Alibi als Symbol (`svg.markierung`, Kreuz bzw. Häkchen) vor dem Fakt; steht das Wort nicht schon im Fakt, ergänzt ein `.unsichtbar`-Span es für Screenreader. Aussagen in der Zeitleiste tragen `.quelle`.
- **Auswahlzustand:** Auswahlkarten, Chips, Verträge und Beweiskarten haben zusätzlich die Klasse `.waehlbar`; gewählt über `.an` bzw. `aria-pressed="true"`.
- **Primäraktion:** In Admin-PC-Mappe, Fallakte-Spuren und Dokumentaktionen ist nur der erste Knopf gelb, weitere sind `.zweit`. Im Menü ist „Weiter“ primär; „Spielstand zurücksetzen“ ist ein roter Textknopf.
- **Dokumente und Admin-PC** (`ui/dokument.js`): `.dialog-inhalt > [Aufgabe], .dokument-rolle.scrollbereich (Papier), .dokument-leiste.aktionszeile`. Nur das Papier scrollt. Aktionsblöcke im Dokument (`aktion`, z. B. „Mit Gegenstand vergleichen“) rendert `renderBlatt` nicht mehr ins Papier; `zeigeDokument` setzt sie als Primäraktion (`.knopf.primaer[data-aktion]`) rechts in die feste Knopfzeile, Anhören und UV-Lampe stehen links. Die Admin-PC-Reiter heißen kurz (`kurzname()`: „Zutritt“, „Alarm“, „Wächter“, „WLAN“), der Tag steht einmal im Titel (`UI_ADMIN_TITEL` „Admin-PC: Protokolle vom Freitag“).
- **Überlauf-Marke** (`beobachteUeberlauf` in `ui/dialog.js`): beobachtet den tatsächlichen Scrollbereich (`.scrollbereich`, sonst `.dialog-inhalt`). Die Marke `.mehr-marke` (Sprite-Pfeil und „Nach unten scrollen“) steht in der `.aktionszeile`, sonst in einem frei gehaltenen Streifen unter dem Scrollbereich (`.hat-mehr`). So überdeckt sie keinen Text.
- **Fallakte:** Höhe nach Inhalt (mindestens 560 px), oben angeschlagen, damit die Reiter beim Wechsel nicht springen. Die Seite ist der Scrollbereich.
- **Spuren-Knopf der Spielleiste:** Nur Zahl und Text (`b`) fangen Klicks ab, der Balken hat `pointer-events: none`. So bleiben Hotspots am oberen Bildrand frei.
- **Zahlenschloss:** ohne ✓-Taste (Leerfeld links neben der 0); PRÜFEN ist die einzige Primäraktion, Enter prüft weiterhin. Das Panel ist 720 px breit wie das Tür-Panel.
- **Einstellungen** (`ui/menue.js`): `input.regler[type=range]` (Füllstand als `--wert`), `input.umschalter[type=checkbox][role=switch]`, Textgröße als `fieldset > .segmente > label.segment > input[type=radio] + span`.

---

## 5. Spielstand

- Schlüssel `der-letzte-zuschlag/spielstand` in `localStorage`, gespeichert nach jeder Änderung und alle 5 Sekunden (Spielzeit).
- Inhalt: `version`, `phase` (prolog, fallpfad, raum, bericht), `raum`, `ansichten` (Stapel der Nahansichten), `ausstehend` (laufende Folgen einer Lösung mit `ab` = nächste Sprachzeile und `schritt` = nächste Folgeaktion, bzw. ein offener Raumabschluss), `inventar`, `flags`, `geloest`, `optional`, `fehlversuche`, `hinweise` (gekaufte Stufe je Rätsel bzw. `R5_P2:Cn`), `teil` (Fortschritt der Konfrontation), `punkte`, `punktelog` (mit Raum, für die Sterne), `fokus`, `spielzeit`, `beendet`.
- Versionierung: `VERSION = 1`. Für ältere Stände sieht `MIGRATIONEN` je Version eine Funktion vor. Fehlt eine Migration oder ist der Stand neuer oder beschädigt, wird er verworfen und das Spiel beginnt neu.
- Stimmigkeit: `stimmigerZustand()` prüft beim Laden Phase, Pflichtfelder, Raum, Ansichten, Inventar, gelöste Rätsel, optionale Funde und `ausstehend` gegen die Inhaltsdaten. Ein unstimmiger Stand wird verworfen; „Fortsetzen“ führt so nie zu einem schwarzen Bildschirm.
- Nach dem Neuladen setzt das Spiel offene Folgen genau an der gespeicherten Stelle fort (z. B. mitten in der Konfrontation ohne erneute Versammlungs-Sequenz).
- Die Spielzeit läuft nur im Spiel, nicht auf dem Startbildschirm, im Bericht oder bei verdecktem Tab.
- Einstellungen liegen getrennt unter `der-letzte-zuschlag/einstellungen` und überleben „Neues Spiel“ und „Spielstand zurücksetzen“.
- Ist `localStorage` gesperrt (privater Modus), läuft das Spiel ohne Speichern weiter.
- Startbildschirm: „Fortsetzen“ erscheint nur bei vorhandenem Stand; „Neues Spiel“ fragt dann vorher nach.

---

## 6. Asset-Pipeline

`python3 werkzeuge/assets_bauen.py` (oder `npm run assets`), Option `--neu` baut alles neu. Benötigt Python 3 und `cwebp` (libwebp) sowie die per npm installierten `@fontsource`-Pakete.

- Bilder aus `media/bilder` → WebP in `spiel/assets/bilder` (Szenen max. 1920 px breit, Freisteller 768 px, Qualität 80).
- Bildvarianten (Manifest-Eintrag mit `variante_von`) ohne PNG werden übersprungen und nur gemeldet, der Bau bricht nicht ab. Fehlt dagegen ein Grundbild, bricht er ab.
- Gelieferte Varianten und ihre Grundbilder werden verlustfrei kodiert (`cwebp -lossless -exact`, ohne Verkleinerung, 1536 × 1024). Grund: Beim Wechsel vom Grundbild zur Variante darf außerhalb des entfernten Gegenstands kein Pixel springen; zwei verlustbehaftet kodierte Bilder weichen an Kanten und in Flächen sichtbar voneinander ab. Kosten: ca. 1,3–1,7 MB je Bild statt 0,1–0,2 MB (20 Bilder, zusammen 30,1 MB). Geprüft und verworfen wurde `-near_lossless` (60 bzw. 40): 23,0 bzw. 21,3 MB, aber außerhalb der Masken weichen Grundbild und Variante je Paar um 1.100–25.500 Pixel ab. Grundbilder, zu denen noch keine Variante geliefert ist, bleiben verlustbehaftet (q80); sobald die erste Variante kommt, baut der nächste Lauf das Grundbild automatisch verlustfrei neu (und umgekehrt).
- `spiel/assets/bilder/verfuegbar.json`: sortierte Liste aller gebauten Bild-IDs. Das Spiel fragt nur Bilder aus dieser Liste an. WebP-Dateien, deren PNG fehlt oder die nicht mehr im Manifest stehen, werden entfernt.
- Sprachdateien aus `media/audio` → `spiel/assets/audio/sprache/<ID>.mp3`, dazu `untertitel.json` aus dem Manifest (Sprecher, Dauer, Text).
- Icons (Sprite, Logo) und die selbst gehosteten Schriften (Nunito, Courier Prime, Caveat, JetBrains Mono, nur benötigte Schnitte, latin) werden übernommen.
- Nur geänderte Dateien werden neu gebaut; verwaiste WebP- und MP3-Dateien (nicht mehr in den Manifesten) werden entfernt. `media/` bleibt unverändert.

Effekte und Atmosphäre sind nicht als Dateien enthalten, sondern werden zur Laufzeit per Web Audio erzeugt (siehe Abschnitt 10).

---

## 7. Lokal starten

```
npm install                        # einmalig: Schriften und playwright-core
python3 werkzeuge/assets_bauen.py  # einmalig bzw. nach neuen Medien
python3 -m http.server 8123        # im Projektordner
```

Dann `http://localhost:8123/spiel/` öffnen. Ein direkter Aufruf von `index.html` als Datei funktioniert wegen der ES-Module und `fetch` nicht.

Testmodus: `?test=1` an die Adresse hängen. Dann dauert jede Sprachzeile nur 30 ms ohne Ton, Animationen und Übergänge sind aus, und `window.spielTest` gibt den Zustand für die Tests frei. Ohne den Parameter ändert sich am Spiel nichts.

---

## 8. Tests

- `npm test`: Logiktests mit `node --test` (keine Abhängigkeiten, kein Browser). Sie laden die echten Daten von der Platte.
  - `loesungen.test.js`: Referenzlösungen jedes Rätsels stehen wörtlich so in docs/04 und werden vom Spiel als richtig erkannt; falsche Eingaben liefern die richtige Rückmeldung; Schreibweisen (22.12, 2212, ti1921); Regeln des Sicherungsfelds, der Beweiswand und der Konfrontation.
  - `zustand.test.js`: Speichern/Laden, fremde Version, kaputtes JSON, gesperrter Speicher, Einstellungen, unstimmige Stände (unbekannter Raum, Ansicht, Gegenstand …).
  - `wertung.test.js`: Punktwerte laut docs/04, Maximum 2.600 aus den Daten berechnet, Rangschwellen, Raumsterne, Hinweisziele, drei Hinweisstufen überall.
  - `spiel.test.js`: Spielregeln mit Attrappen für Oberfläche und Ton (Punkte, Hinweiskosten auch bei 0 Punkten, Hanne nach drei Fehlversuchen, Beweiswand und Konfrontation, Fortsetzen mitten in der Konfrontation ohne doppelte Sequenz).
  - `untertitel.test.js`: Seitenaufteilung aller vertonten Zeilen (höchstens 170 Zeichen, kein Textverlust, „22.12“ bleibt zusammen).
  - `daten.test.js`: jede Text-ID in Daten und Code ist vertont oder stummer Text; jede vertonte Zeile hat eine MP3; jedes Bild existiert (bei Bildvarianten: das Grundbild); alle Aktionen und Bedingungen sind gültig; Querverweise auf Rätsel, Dokumente, Gegenstände, Ansichten, Sequenzen und Icons stimmen.
  - `bildvarianten.test.js`: Pflichtvarianten vorhanden; Manifest und Raumdaten passen zusammen (Grundbild, Name, Bedingung, Grundbild hinter seinen Varianten, keine unerreichbare Variante); `verfuegbar.json` entspricht genau den gebauten WebP-Dateien; Variante fehlt → Grundbild; fehlende Kombination → passende Einzelvariante; Bedingung `bild:`; kein `verdecken` mehr in Daten, Code und CSS; `verfuegbar.json` fehlt (404), ist kaputt, keine Liste oder nicht erreichbar → leere Liste, nur Grundbilder, Bilder ohne `_OHNE_` (R4 mit Strom) bleiben; Vorladen nur für die Varianten der nächsten Aufnahme (`naechsteVarianten`), nur gebaute, bei fehlender Kombination die Einzelvariante.
  - `pause.test.js`: Pausenuhr (angehaltene Zeitgeber feuern nicht, laufen mit Restzeit weiter) und Sprachspur (pausiert bleibt die Zeile stehen, keine neue beginnt, danach geht es weiter).
  - `sprache.test.js` (seit 11.12.2026): Sprachausgabe mit einer Audio-Attrappe. Alle Zeilen laufen über dasselbe Element; abgelehntes `play()` lässt die Zeile stumm stehen und meldet „Kein Ton?“; die nächste Berührung startet die Zeile mit Ton und überspringt sie nicht; bei „Ton aus“ wird nichts abgespielt, und die Zeile steht für ihre Sprechdauer; nach einer Pause läuft die Zeile weiter.
  - `geraet.test.js` (seit 11.12.2026): Erkennung von Safari auf iPhone und iPad (`touchWebkit`), Schrittzahl der Drehscheibe je Zug (`zugSchritte`) und der Schutz für alte Browser in `index.html` (alte Schreibweise, steht vor dem Modul, zeigt die Meldung nur ohne `noModule`/`:has()`/Subgrid oder wenn das Modul nicht startet; ein Ladefehler zählt nicht).
- `npm run test:e2e`: spielt das komplette Spiel in Chrome durch (playwright-core mit `channel: "chrome"`, kein eigener Browser-Download). Eigener kleiner Webserver auf zufälligem Port, Fenster 1280 × 720, Testmodus. Der Durchlauf enthält absichtlich einen falschen PIN, einen gekauften Hinweis, Neuladen mit „Fortsetzen“, eine falsche Beweiswand und ein falsches Beweismittel und erwartet am Ende genau 2.515 Punkte und 6/6 optionale Spuren. Konsolenfehler, Warnungen, Seitenfehler und HTTP-Fehler lassen den Test scheitern, ebenso jede Anfrage auf ein Bild, das nicht in `verfuegbar.json` steht. Nach jedem Hotspot-Klick vergleicht er das gezeigte Szenenbild mit dem Sollbild, das er selbst mit `waehleBild` aus dem aktuellen Spielstand, den Raumdaten und `verfuegbar.json` berechnet (also Variante, wenn gebaut, sonst Grundbild); nach Prisma und Brieföffner prüft er den Schreibtisch zusätzlich gegen die erwartete Variante. Die Zahl der Bildprüfungen steht am Ende im Log. Bildschirmfotos landen in `testausgabe/e2e/`.
  - Bedienbarkeit: Vor jedem Hotspot-Klick prüft der Test für **alle** Hotspots der aktuellen Ansicht per `elementFromPoint`, ob ihre Mitte wirklich den Hotspot trifft (nicht Spielleiste, Inventar, Banner …), und klickt dann echt mit der Maus auf die Mitte. Außerdem hovert er jeden dieser Hotspots: Das Namensschild muss sichtbar sein, ganz auf der Bühne liegen und darf keinen festen Knopf (Spielleiste, Inventar, FALLAKTE, Zurück) überlappen. Im wieder betretenen Raum 1 prüft er zusätzlich das Banner („Gelöst“ und „alle Extras gefunden“, nicht das Raumziel), Hannes Satz (muss `H_GEN_ROOMDONE_ALL` sein, da alle Extras gefunden; kein TÜR-Knopf) sowie Bilderwand und Elbkarte. Jedes Rätsel-Panel wird beim Öffnen geprüft: kein Scrollen nötig, jedes Bedienelement liegt sichtbar im Inhaltsbereich und ist an seiner Mitte anklickbar. Alle Befunde werden gesammelt und lassen den Test scheitern.
  - Tastatur und Fokus: Für jeden Dialog, der im Durchlauf aufgeht, ermittelt der Test unabhängig vom Spielcode die Liste der sichtbaren, aktivierbaren Bedienelemente (`button`, `input`, `select`, `textarea`, `a[href]`, `[tabindex]` ≥ 0, je Radiogruppe nur das gewählte Feld). Ab dem ersten Element muss jedes Tab den Fokus auf das nächste, jedes Shift+Tab auf das vorige Element der Liste bewegen (zyklisch, je eine Runde plus ein Schritt). So erreicht eine Runde jedes Element genau einmal, ein hängender Fokus oder ein Sprung aus dem Dialog fällt auf. Hanne: Denkanstoß per Enter kaufen, sofort und nach einer Pause erneut Enter, es darf nur eine Stufe gekauft sein, der Fokus liegt auf dem Hinweistext. Im wieder betretenen Raum 1: Startfokus in der Raumansicht, erstes Tab auf einem Hotspot, Fokus zurück auf den Hanne-Knopf nach dem Auflegen, Bilderwand per Enter (Fokus bleibt in der Szene), Katalogseite per Enter öffnen und mit Esc schließen (Fokus wieder auf ihrem Hotspot), Bilderwand mit Esc verlassen (Fokus mit Marke auf ihrem Hotspot) und nach Mausklick mit Zurück verlassen (Fokus auf dem Hotspot, ohne Marke). Reiter (`reiterPerTastatur`, Fallakte und Admin-PC): nur der aktive Reiter in der Tab-Folge, →, Ende, → (umlaufend), ←, Pos1 wechseln Fokus und Auswahl sofort, `aria-controls` zeigt auf das Panel, Tab verlässt die Leiste. Lange Inhalte (`liesPerTastatur`): Smartwatch-Dokument, Admin-PC-Tabelle und Fallakte (in Raum 4 per Taste F geöffnet, Reiter „Personen“) werden nur per Tastatur gelesen: Tab erreicht den Scrollbereich als Region mit Namen, Bild↓ bis `scrollTop` das Maximum erreicht, Pos1 zurück auf 0, Ende ans Ende, ↓ auf einem Knopf scrollt ebenfalls.
  - R4-P1 Überhitzung: Kreise 1, 2, 4, 5, 6 (ohne Lüftung) zuschalten; die Temperatur muss sichtbar steigen, die Meldung darf nicht sofort kommen, danach muss `R4_P1_HOT` als ein Fehlversuch folgen. Zweites Zuschalten, dann Kreis 3 umlegen: Abbruch ohne Meldung und ohne weiteren Fehlversuch.
  - Absicherung: Am Ende lädt der Test einen künstlichen Stand „Fallpfad, alle Räume gelöst“ und wählt den R5-Knoten; statt eines Laufzeitfehlers erscheint `UI_FINALE_GELOEST` (das Finale hat keinen Raumabschluss).
  - Mindestgröße im Prolog: Gleich nach „Neues Spiel“ verkleinert der Test auf 600 × 500 (mit `GERAET`: Gerät hochkant drehen); nach 1,5 s muss dieselbe Sprachzeile laufen (`spielTest.zeile()`) und die Phase noch „prolog“ sein. Nach dem Vergrößern muss der Prolog bis zum Fallpfad weiterlaufen.
  - Mindestgröße im Raum: Fenster 600 × 600, 1100 × 240 und 500 × 900 (Hochformat) zeigen den Hinweis, 800 × 600, 1100 × 500 und 800 × 1100 nicht (dort ist das Spiel im Format „breit“ bzw. „hoch“ spielbar); Esc bewirkt dabei nichts; bei 1280 × 720 verschwindet er, Raum, Ansicht und Punkte sind unverändert und der Fokus ist zurück.
  - Außerdem: Zahlenschloss per Tastatur mit Enter, gelösten Raum über den Fallpfad erneut betreten, Hanne aus einem offenen Panel anrufen, Neuladen mitten in der Konfrontation.
  - Oberfläche: Bei jedem Bildschirmfoto prüft der Test außerdem mit `werkzeuge/tests/e2e/ui_pruefungen.js`:
    - `pruefeKontraste`: Textkontrast aller sichtbaren Texte (WCAG AA: 4,5:1, große Schrift 3:1), Hintergrund aus den Farben der Vorfahren zusammengesetzt. Texte, über denen ein anderes Element liegt (z. B. hinter der Abdunklung eines Dialogs), sind inaktiv und werden nicht gemessen.
    - `pruefeKontrastPixel`: Texte mit unbekanntem Hintergrund werden im Bildschirmfoto gemessen. Unbekannt heißt: Bild oder Verlauf unter dem Text, auch als `::before`/`::after` eines Vorfahren, ein fremdes Element mit Bild oder Fläche darunter (z. B. das Szenenbild unter der Spielleiste) oder eine Deckkraft unter 0,99. Die Texte werden per Inline-Stil durchsichtig gestellt. Jedes Pixel unter ihnen wird mit der darüber gemischten Textfarbe verglichen; maßgeblich ist das 5-%-Quantil. Ebenso wird die leere Spur jedes `.balken` gegen ihre Umgebung gemessen (Grafik, ≥ 3:1). Das läuft in allen Räumen R1–R5 bei jedem Foto.
    - `pruefeUeberlauf`: Kein Element ragt aus der Bühne, kein Text wird durch `overflow` in der Breite abgeschnitten. Elemente mit `overflow: hidden|clip` (auch Dialoginhalte mit festem Scrollbereich) dürfen unten nichts verlieren.
    - `pruefeUeberlauf` meldet außerdem jeden Knopf, dessen Text auf mehr als eine Zeile umbricht.
    - `pruefeTextUeberlappung`: Innerhalb jeder Gruppe (oberster Dialog, Spielleiste, Startbildschirm, Fallpfad-Statuskarte, Raum gelöst, Bericht, Rückmeldungsband) überlappt kein Text einen anderen; Untertitel und Meldungen (Toasts) werden zusätzlich gegen alle Gruppen außer dem Rückmeldungsband geprüft. Gezählt werden die Rechtecke der Textknoten, in Scrollbereichen nur der sichtbare Teil.
    - `pruefeDokumentDialog`: In jedem obersten Dialog (auch Fallakte, Spurenliste, Admin-PC) ist jeder überlaufende Scrollbereich per Tastatur erreichbar (`tabIndex ≥ 0` oder fokussierbare Elemente darin). Bei Dokumenten und am Admin-PC außerdem: genau ein Scrollbereich, kein Knopf im Papier, jeder Knopf der Knopfzeile (also die Primäraktion) ohne Scrollen per `elementFromPoint` klickbar.
    - im Fallpfad `pruefeFallpfad`: Stationen, Namensschilder, Sterne, Etagenschilder und Statusspalte überdecken sich nicht.
    Die Zahl der geprüften Fotos steht am Ende im Log.
- `node werkzeuge/tests/e2e/ui_fotos.js <ordner> [breite] [hoehe]`: Kontrollfotos aller Bildschirme und Dialoge (55 Ansichten, u. a. Start, Fallpfad früh/spät/Ende, Raum mit Banner, Hanne, Menü, Dokumente, Fallakte-Reiter, jedes Rätsel-Panel, Konfrontation, Rückmeldungsband, Admin-PC, Abschluss, Bericht, Sequenz, Hinweis bei zu kleinem Fenster). Die Zustände werden als Spielstand in `localStorage` gesetzt; einzelne Dialoge öffnet das Skript über `window.spielTest.oberflaeche` (nur im Testmodus vorhanden). Bei jedem Foto laufen dieselben Prüfungen wie oben; Befunde führen zu Exit-Code 1. Zusätzlich prüft es bei jeder Ansicht:
  - `pruefeRaetselOhneScrollen`: Jedes Rätsel-Panel passt ohne Scrollen; weder Inhalt noch Dialog selbst laufen über, und jedes Bedienelement (PRÜFEN, Eingaben, Tasten, Unterlagen) ist an seiner Mitte per Treffertest anklickbar. So fällt auch ein von `overflow: hidden` abgeschnittenes PRÜFEN auf.
  - `pruefePrimaeraktion`: Die Primäraktion der obersten Ebene ist sichtbar (Deckkraft über alle Vorfahren ≥ 0,5) und anklickbar.
  - `pruefeGrosseSchrift` (nur mit `GROSS=1`): Aufgabe und Dialogtitel sind mit großer Schrift mindestens 1,15× so groß wie ohne.
  - `pruefeFokusring`: misst **jedes** Bedienelement der obersten Ebene (ohne Dialog also Szene, Hotspots, Zurück, Spielleiste, Inventar, Fallpfad, Sequenz). Nach Zeigerbedienung zeigt ein per Skript fokussiertes Element weder Ring noch Hof oder anderen Schatten als ohne Fokus, ein Hotspot keine Marke. Nach Tab trägt jedes Element einen Ring ≥ 3 px (Hotspots: ihre Randmarke). Im Bildausschnitt um das Element (Schrift ausgeblendet, Übergänge aus) wird die Ringlinie abgetastet: Sie muss zu mindestens 85 % in Ringfarbe sichtbar sein (sonst „verdeckt oder abgeschnitten“; nicht bei Hotspots, die laut Raumdaten teils unter Spielleiste oder Inventar liegen), und an den sichtbaren Stellen hebt sie sich mit ≥ 3:1 von der Fläche direkt innen oder außen ab (5-%-Quantil). Mit `FOKUS_BILDER=<ordner>` legt die Prüfung bei jedem Befund den Ausschnitt mit den fehlenden Ringpunkten (magenta) ab.
  - `pruefeRundeBedienelemente`: Füllt ein rundes Kind ein Bedienelement fast ganz aus, muss das Element selbst rund sein (sonst eckiger Ring um einen Kreis).
  - `pruefeDokumentDialog` verlangt außerdem für jeden fokussierbaren Scrollbereich eine Rolle und einen zugänglichen Namen (`aria-label` oder `aria-labelledby` mit Text). `pruefeGrosseSchrift` misst zusätzlich `.knopf` und `.taste`.
  `npm run test:ui` erzeugt die Fotos in `testausgabe/ui-rev/nachher/1280`, `1920` und (mit `GROSS=1`) `gross1280` und `gross1920` und scheitert bei jedem Befund. Mit `NUR=<regex>` werden nur passende Ansichten fotografiert (der Ordner bleibt dann erhalten). Mit `GROSS=1` läuft alles mit der Einstellung „Große Schrift“. Die Fotos der UI-Überarbeitung liegen in `testausgabe/ui-rev/vorher/` und `testausgabe/ui-rev/nachher/{1280,1920,gross1280}/`.
- `npm run test:gegenprobe` (`werkzeuge/tests/e2e/ui_gegenprobe.js`): schleust für jede UI-Prüfung einen typischen Fehler per CSS oder Skript ein und verlangt, dass sie anschlägt. Vorher muss die Ansicht ohne den Fehler sauber sein. Derzeit 73 Fälle (mit den Touch-Fällen), darunter die Spielleiste im Stand vor Befund 56 (R3), ein Verlauf als `::before`, eine Deckkraft von 0,25, eine unsichtbare Balken-Spur, verschachtelte Scrollbereiche, ein verdeckter Knopf der Dokumentleiste und unten abgeschnittener Inhalt; seit UI-Schleife 2 außerdem Scrollbereich ohne Tastaturzugang (Dokument, Fallakte), Textüberlappung in Startbildschirm, Statuskarte und Bericht, Untertitel und Meldung über der Spielleiste, abgeschnittenes PRÜFEN, überlaufender Rätseldialog, wirkungslose große Schrift, Fokusring nach Mausklick, zu schwacher Ring auf dunkler Fläche und auf Papier, zu dünner Ring und unsichtbare Primäraktion; seit UI-Schleife 3 außerdem „Zurück“ in der Teilansicht ohne Hof, Hotspot-Marke ohne Kontur, Ring im Sicherungsfeld unter dem Knopf, Ring von einem fremden Element verdeckt, eckiger Kasten um einen runden Fallpfad-Knoten, Hof nach Mausklick, Scrollbereich ohne Rolle und Namen und große Schrift ohne Wirkung auf Knöpfe und Tasten.
- `npm run test:mobil` (`werkzeuge/tests/e2e/ui_mobil.js`, Auftrag docs/14 Abschnitt 4): Smartphone und Tablet, Geräte aus `werkzeuge/tests/e2e/geraete.js` (die 20 Größen aus docs/14 Abschnitt 2 und „iPhone 17 mit Safari-Tableiste“ 874 × 292 und mit Adressleiste 874 × 338; Playwright mit `isMobile`, `hasTouch`, Pixeldichte des Geräts und simulierten sicheren Rändern über `--sicher-*`).
  1. `ui_fotos.js` mit `GERAET=<name>` für jedes Gerät: alle Ansichten per Antippen, Fotos als JPEG (Qualität 70) nach `testausgabe/mobil/<gerät>/`. Jeder Lauf ersetzt den Ordner des Geräts. Telefon hoch prüft nur den Hinweis „Bitte quer halten“ (sichtbar, Spiel gesperrt und angehalten). Neben allen Prüfungen oben laufen dabei:
     - `pruefeSchriftgroesse`: wirksam jeder Text ≥ 12 px, Fließtext (über 40 Zeichen) ≥ 14 px. Texte im Szenenbild (`.overlay-text`) zählen zum Bild.
     - `pruefeZielgroesse`: jedes Bedienelement ≥ 44 × 44 wirksame Pixel und an seiner Mitte antippbar; dichte Spielwelt-Elemente ≥ 24 px und ein 44-px-Kreis um die Mitte trifft kein anderes Ziel.
     - `pruefeHotspotFlaechen`: jede Trefferfläche samt Erweiterung ≥ 44 × 44, keine Überlappung (sonst gewinnt der kleinere Hotspot), Antippen zeigt das Namensschild.
     - `pruefeHoverRegeln`: jede `:hover`-Regel steht in `@media (hover: hover)`.
     - `pruefeSeiteFest`: Seite scrollt nicht, `touch-action` nicht `auto`, Viewport erlaubt Zoomen.
     - `pruefeSichereFlaeche`: Bühne, Bedienelemente und Texte liegen innerhalb der sicheren Ränder.
  2. `durchspielen.js` mit `GERAET` auf „telefon-quer-844x390“ und „tablet-hoch-768x1024“: das ganze Spiel per Antippen (Drehen mitten im Prolog statt Fenster verkleinern). Auf dem Telefon genügt für jeden Hotspot eine freie, antippbare Fläche von 44 × 44 px (Spielleiste und Inventar liegen dort auf mehr Bildrand); die Plätze der einklappbaren Inventarleiste zählen nicht als Verdeckung, solange kein Gegenstand gewählt ist.
  3. Ladezeit: jeder Raumwechsel auf Telefon quer und Tablet quer mit leerem Cache, CPU 4× gedrosselt und „Fast 4G“ höchstens 3 s, bis Szenenbild und Hotspots bereit sind.
  4. Verhalten (`mobil_verhalten.js`, seit Schleife 17, auch einzeln aufrufbar): was Fotos nicht zeigen. Sichere Ränder, die erst nach dem Start gemeldet werden; aktives Wertefeld nach dem Sprung ins zweite Feld; gehaltene Tasten; Drehscheibe mit einem schnellen Zug; Vollbild-Eintrag bzw. Hinweis je Gerät (die Apple-Kennung wird in Chrome nur vorgetäuscht); Meldung für alte Browser; Hannes Angebot nach drei Fehlversuchen. 19 Prüfungen.
  Seit Schleife 17 laufen bei jedem Foto außerdem (Desktop und Touch):
     - `pruefeSpielleiste`: Menü, Raumname, Spurenbalken, Zähler, Uhr, Punkte, Tür, Fallpfad und Hanne überdecken sich nicht und liegen in der Bühne (Rechtecke der Elemente, nicht nur Text). Im Sicherungsfeld liegt kein fester Knopf über Schaltern, Anzeige oder Knöpfen.
     - `pruefeFesteLeiste`: Ein Scrollbereich mit klebender Knopfleiste hat oben und unten keinen Innenabstand (Ursache von Befund 95 in Safari, in Chrome nicht sichtbar), die Leiste schließt unten ab und hat ihren deckenden Schatten, und unter oder neben ihr ist kein Inhalt zu treffen; das aktive Wertefeld steht über der Leiste; „Auflegen“ ist ohne Scrollen antippbar.
     - `pruefeUntertitelImSheet` (Telefon): Der Untertitel über einem Sheet überdeckt weder Kopfknöpfe noch sichtbaren Titel oder Text des Inhalts; der Weiter-Hinweis liegt im Kasten.
     - Vier weitere Ansichten: `55` zweites Wertefeld aktiv, `56` Hanne-Anruf mit zwei Hinweisen, `57` Untertitel über einem Dokument, `58` längste Untertitel-Seite über einem Rätsel.
     - Die Prüfungen bestimmen den Scrollbereich eines Elements jetzt nach dem wirklichen Verhalten (`overflow-y` nicht `visible`), nicht mehr nur nach der Klasse `.scrollbereich`. `pruefeTextUeberlappung` lässt Text aus, der ganz unter einem deckenden Dialog liegt (Spielleiste unter einem Sheet), und misst gekürzte Namen nur, soweit sie zu sehen sind.
  Übersicht in `testausgabe/mobil/ergebnis.txt`. Mit `NUR_GERAETE=<regex>` nur bestimmte Geräte, mit `OHNE=fotos,durchlauf,ladezeit,verhalten` ohne einzelne Teile. `DPR=1` verkleinert die Fotos für eine schnelle Durchsicht (nicht für die Abnahme: Kontraste werden dann ungenau gemessen).
  `npm run test:gegenprobe` enthält dafür eigene Fälle auf emulierten Touchgeräten (`MOBIL_FAELLE`).
- `node werkzeuge/tests/e2e/ansichten_fotos.js [ordner]`: kein Test, sondern Kontrollfotos: Fallpfad und jede Raumansicht im Anfangszustand, dazu die Zustände mit anderem Bild oder anderen Overlays (Gegenstände genommen, Ausdrucke genommen, Licht, Strom, Tag, gelöste Rätsel), Hotspots rot umrandet und beschriftet, Teilflächen gestrichelt; außerdem Fallakte-Reiter „Spuren“ und die Spurenliste der Spielleiste sowie jedes Sequenzbild mit Ausschnitt und seiner längsten Untertitelseite (`SEQ_<Sequenz>_<Nr>_<Bild>.png`). Läuft ein Text auf Papier, Bildschirm oder Karte (`.overlay-text`) über seinen Rahmen, bricht das Skript mit einer Meldung ab. Standardordner `testausgabe/bilder-rev3/`.

---

## 9. Inhalte ändern

- **Text ändern:** vertonte Zeilen im Textbuch (05) und in der TTS-Pipeline ändern, neu vertonen, dann `assets_bauen.py`. Stumme Texte direkt in `spiel/daten/texte.json`.
- **Hotspot verschieben:** `x`, `y`, `b`, `h` (Prozent) im Raum-JSON anpassen. Der Prüfblick gelingt am schnellsten im Spiel mit `?test=1`.
- **Rätsellösung ändern:** `loesung` in `raetsel.json`, docs/04 und die Referenztabelle in `werkzeuge/tests/logik/loesungen.test.js` gemeinsam ändern; `npm test` meldet jede Abweichung.
- **Neues Dokument:** Eintrag in `dokumente.json`, dann per Aktion `{"dokument": "D_…"}` an einen Hotspot hängen.
- **Neue Bedingung oder Aktion:** in `logik/bedingungen.js` bzw. `aktionen.js` ergänzen; `daten.test.js` meldet unbekannte Einträge.
- Nach jeder Änderung `npm test` und `npm run test:e2e` laufen lassen.

---

## 10. Bewusste Abweichungen von docs/02–07

| Thema | Umsetzung | Grund |
|---|---|---|
| Effekte und Atmosphäre (07) | Per Web Audio erzeugt (Klick, Richtig, Falsch, Tür, Papier, Telefon, Konfetti, Aufnehmen; Sturm, Regen, Neon, Server, Morgen mit Möwen) statt CC0-Dateien | 07 lässt Web Audio für Effekte ausdrücklich zu; für die Atmosphäre gilt dasselbe, weil keine externen Downloads erlaubt waren. Keine Lizenzfragen, kein Speicherplatz. |
| Tür-Knopf im HUD | Sobald eine Tür offen ist, zeigt das HUD in jedem Raum einen Tür-Knopf | Die Tür liegt in manchen Bildern am Rand bzw. unter der Inventarleiste; so bleibt sie immer erreichbar. |
| Raumsterne auf dem Fallpfad | 3 Sterne ohne Abzug im Raum, 2 bei höchstens 50 Punkten Abzug, sonst 1 | 07 zeigt Sterne je Raum, legt aber keine Regel fest. |
| Konfrontation C6 | Ein falsch markiertes Wort kostet keine Punkte, nur Sanders Konter | 04 nennt −25 nur für falsche Beweismittel; ein Wort ist kein Beweismittel. |
| Unterlagen im Rätsel-Panel | Knöpfe öffnen die zum Rätsel gehörenden Dokumente direkt aus dem Panel (Feld `unterlagen`), das Notizbuch nur, wenn es im Inventar ist | Kein Hin- und Herwechseln zwischen Panel und Szene, besonders bei Datenrätseln. |
| Inventarleiste | Leere Plätze werden nicht angezeigt, bei mehr als 8 Gegenständen wird geblättert; der Hinweis zum gewählten Gegenstand steht direkt über dem Inventar | Die Leiste verdeckt so weniger vom Bild. |
| Punkte ohne Untergrenze | Der Punktestand kann unter 0 fallen (z. B. Hinweis gleich zu Beginn: −10) | 04 nennt keine Untergrenze; mit Untergrenze 0 wären Hinweise zu Spielbeginn gratis. Ein durchgespieltes Spiel endet praktisch immer deutlich im Plus. |
| Hanne im Rätsel-Panel | Knopf „Hanne anrufen“ im Panelkopf und Taste H | Sonst müsste man das Panel schließen und verlöre die Eingaben. |
| Esc in Dialogen | Das erste Esc beendet eine laufende Sprachzeile, erst das nächste schließt den Dialog | Leertaste würde in Dialogen den fokussierten Knopf auslösen; so lässt sich überall überspringen. |
| Spurenliste | Klick auf den Spuren-Zähler listet die Pflichtspuren des Raums (`UI_SPUR_*`) | 05 nennt die Spurennamen, 07 zeigt nur den Zähler; ohne Liste blieb eine fehlende Spur ohne Rätsel (z. B. UV-Lampe in R2) unauffindbar. |
| Bildvarianten statt Abdeckflächen | Aufgenommene Gegenstände verschwinden über eigene Bilder (`bilder` mit `wenn`), nicht über farbige Flächen | Abdeckflächen passten nie genau zum Bild; Varianten lassen sich nachliefern, ohne Code zu ändern. |
| Bildversatz `versatz` | Einige Nahansichten zeigen den unteren statt des mittleren Bildausschnitts | Gegenstände am Boden lagen sonst unter der Inventarleiste. |
| Aktion `meldung` | Kurze stumme Meldung als Toast (z. B. `UI_DRUCKER_LEER`) | Für Rückmeldungen ohne Sprachzeile. |
| Mindestgröße | docs/02 nennt „Querformat ab 1280 × 720“; das Spiel skaliert die Bühne; unter 94 % Maßstab bekommt sie eine eigene logische Größe und einen eigenen Aufbau (Abschnitt 13). Spielbar ab 640 × 270 logischen Pixeln, auch im Hochformat (Tablet); Telefone hochkant zeigen „Bitte quer halten“ | Kleinere Fenster, Telefone quer und Tablets sollen nicht ausgesperrt werden (Auftrag docs/14); Schrift und Ziele bleiben dabei in Mindestgröße. |
| Testmodus `?test=1` | siehe Abschnitt 7 | Für schnelle, stabile E2E-Tests; ohne Parameter wirkungslos. |

### Ergänzte Inhalte, die 04/05 nicht wörtlich vorgeben

Diese Füllinhalte sind stumm, ändern keine Lösung und wurden für glaubwürdige Dokumente ergänzt:

- RFA-Messliste: zusätzliche Ablenker-Messungen neben den Werten aus 04.
- Zutrittsprotokoll: weitere unverdächtige Einträge des Abends.
- Brief von 1937 (UV-Ebene der Provenienz) und Auszug aus dem Gutachten: Wortlaut ausformuliert.
- Gästeliste 2022: einige zusätzliche Namen neben Henrik Lund.
- Neue stumme Texte: `UI_DRUCKER_LEER`, `UI_SPUR_GESICHERT`, `UI_SPUREN_ZEIGEN`, `UI_SPUREN_TITEL`, `UI_SPUR_GEFUNDEN`, `UI_SPUR_OFFEN`, `UI_OFFENE_SPUREN`, `UI_RAUM_BETRETEN`, `UI_MEHR_UNTEN`, `UI_WEITER_ZEILE_DIALOG`, `UI_ABLEGEN_HINWEIS`, `UI_FENSTER_KLEIN_TITEL`, `UI_FENSTER_KLEIN_TEXT` (Hinweis bei zu kleinem Fenster), `UI_STROM_AN`, `UI_SERVERTEMPERATUR` (R4-P1 Überhitzung), `UI_RAUM_GELOEST_TITEL`, `UI_RAUM_GELOEST_EXTRAS`, `UI_RAUM_GELOEST_EXTRAS_MEHR`, `UI_RAUM_GELOEST_FERTIG` (Banner im wieder betretenen, gelösten Raum), `UI_FINALE_GELOEST` (Zusammenfassung des gelösten Finales im Fallpfad); geändert: `UI_WEITER_ZEILE`, `UI_BENUTZEN_HINWEIS`.
- R4-P3 hat als Unterlagen jetzt WLAN- **und** Zutrittsprotokoll (laut 04 vergleicht man beide).
- Die Sequenz VERSAMMLUNG heißt „Versammlung im Auktionssaal“ (vorher stand die Uhrzeit doppelt im Kopf).

---

## 11. Änderungen an früheren Schritten

| Dokument | Änderung | Grund | Betroffene Audio-IDs |
|---|---|---|---|
| docs/04_raetseldesign.md, R1-P2 | Pulswert „22:04 = 73“ korrigiert auf „22:04 = 72“ | Die vertonte Zeile `R1_P2_SOLVED_02` und docs/01 (Zeitleiste 22:05) nennen einen Anstieg „von 72 auf 128“; die Smartwatch-Anzeige im Spiel zeigt deshalb 72. | keine (die Vertonung war bereits richtig) |
| docs/05_texte_dialoge.md, Abschnitt 10 | `END_3` „Kein Detail ist dir entgangen.“ geändert in „Ein Fall wie aus dem Lehrbuch.“ | ★★★ gibt es laut docs/04 ab 1.955 Punkten, also auch mit nur 1 von 6 optionalen Spuren; der alte Satz versprach mehr, als die Wertung misst (Hinweis aus Feedbackschleife 3, Entscheidung des Nutzers am 08.12.2026). | `END_3` neu vertont (08.12.2026) |
| docs/10_technik.md, Abschnitt 10 (Abweichungen) | Abweichung „R4-P1 Überhitzung sofort“ entfernt; das Spiel folgt jetzt docs/04 (Meldung nach 10 s mit sichtbar steigender Temperatur, siehe Abschnitt 4) | Entscheidung des Nutzers vom 08.12.2026: „Korrigiere alles“ | keine (`R4_P1_HOT` unverändert) |
| Hanne im gelösten Raum | stummer Text `UI_HANNE_RAUM_GELOEST` durch die vertonte Zeile `H_GEN_ROOMDONE` ersetzt (gleicher Wortlaut, docs/05 Abschnitt 11, docs/09) | Entscheidung des Nutzers vom 08.12.2026 | `H_GEN_ROOMDONE` neu vertont; außerdem `R5_C6_OK_03` und `H_R4P2_3` neu vertont (nur per ID im Spiel genutzt, Untertitel kommen aus `untertitel.json`) |
| docs/07_design_ui_konzept.md, Abschnitt 4 (Akzentfarben, Kontrast) | Textfarbe auf Backstein-Rot und Beweis-Violett von `#FFFFFF` auf Nachtblau-900 `#0B1324` geändert; Kontrastregel neu formuliert (dunkler Text auf allen Akzentfarben) | Weiß auf Violett (3,15:1) und Weiß auf Rot (3,73:1) liegen bei 14–17 px Knopftext unter WCAG AA 4,5:1; dunkle Schrift erreicht 5,9:1 bzw. 5,0:1 und passt zu Gelb, Grün und Türkis, die schon dunkle Schrift tragen (Feedbackschleife 4, Befund 26). Der Styleguide `design/styleguide.html` wurde ebenfalls angepasst (Knöpfe Rot/Violett und Feedback-Kreuz mit Nachtblau-900). | keine |
| `spiel/daten/texte.json`, `UI_ADMIN_TITEL` (stummer UI-Text) | „Admin-PC · Protokolle“ geändert in „Admin-PC: Protokolle vom Freitag“ | UI-Schleife 1, Befund 62: Der Tag steht einmal im Titel, die Reiter heißen nur noch „Zutritt“, „Alarm“, „Wächter“, „WLAN“ (aus den Dokumenttiteln abgeleitet, Dokumente selbst unverändert) | keine (nicht vertont) |
| `spiel/daten/dokumente.json`, Dokumenttitel (stumme Texte) | Mittelpunkt „·“ ersetzt: „Smartwatch: Herzfrequenz“, „RFA-Gerät: Messungen“, „Pigmentschrank: Etiketten“, „Johannes Kerber: Werkverzeichnis“, „Zutrittsprotokoll vom Freitag“, „Alarmprotokoll vom Freitag“, „Wächterprotokoll von B. Kowalski“, „WLAN-Protokoll vom Freitag“ (vorher jeweils „A · B“) | UI-Schleife 2, Befund 74. Vorher geprüft: Keiner dieser Titel ist vertont oder steht in `untertitel.json` oder `media/audio/manifest.json`. Die Reiter des Admin-PC (`kurzname()` in `ui/dokument.js`) heißen weiter „Zutritt“, „Alarm“, „Wächter“, „WLAN“. | keine (nicht vertont) |
| docs/07_design_ui_konzept.md, Abschnitt 4 | Fokusring (4.6), Tokens mit Textfaktor, Balken-Spur `--spur`, Tinten-Stufen, Formular-Bausteine, Radius der Chips auf `--r-mini` | UI-Schleife 1, Befunde 54–69 | keine |
| `spiel/daten/texte.json`, neue stumme UI-Texte (Smartphone und Tablet, docs/14) | Touch-Fassungen `UI_WEITER_ZEILE_TOUCH` („Weiter: antippen“), `UI_WEITER_ZEILE_DIALOG_TOUCH` („Weiter: Untertitel antippen“), `UI_BENUTZEN_HINWEIS_TOUCH` („In der Hand: {name}. Tippe auf eine Stelle im Raum.“), `UI_ABLEGEN_HINWEIS_TOUCH`; außerdem `UI_QUER_HALTEN_TITEL`, `UI_QUER_HALTEN_TEXT`, `UI_VOLLBILD`, `UI_VOLLBILD_BEENDEN`, `UI_HOMESCREEN_HINWEIS`, `UI_INVENTAR_OEFFNEN`, `UI_INVENTAR_SCHLIESSEN`. Die Maus- und Tastaturtexte (`UI_WEITER_ZEILE`, `UI_WEITER_ZEILE_DIALOG`, `UI_BENUTZEN_HINWEIS`, `UI_ABLEGEN_HINWEIS`) bleiben unverändert und gelten weiter am Desktop; `UI_TASTEN` erscheint am Touch-Gerät erst nach einem Tastendruck | docs/14, Abschnitt 3.3. Vorher geprüft: Keiner dieser Texte steht in `spiel/assets/audio/untertitel.json` oder `media/audio/manifest.json` (keiner der neuen UI-Texte ist vertont; vertonte Hanne-Zeilen sind davon nicht erfasst) | keine (nicht vertont) |
| `docs/05_texte_dialoge.md`, vertonte Hanne-Zeilen (Smartphone und Tablet) | Geräteneutral umformuliert: `H_GEN_EXPLORE` „… leuchtet auf, wenn du darauf zeigst oder es antippst“ (vorher „… mit der Maus drüberfährst“), `H_R1P1_3` „wähl ‚Mit Gegenstand vergleichen‘ und dann das Prisma“, `H_R1P6_3` „Untersuch das leere Ladekabel …“, `H_R3P1_3` „Markier die Postleitzahl 20457 …“ (vorher jeweils „Klick auf …“) | Mobil-Befund 86: Maus- und Klick-Anweisungen passen nicht zu Touch-Geräten. Eine Fassung für alle Geräte statt getrennter Touch-Zeilen. Whisper-Prüfung: WER 0,10 / 0,00 / 0,08 / 0,17; bei `H_R3P1_3` nur Schreibweise der Erkennung („2, 0, 4, 5, 7“, „U-Wau“), Inhalt vollständig gesprochen | `H_GEN_EXPLORE`, `H_R1P1_3`, `H_R1P6_3`, `H_R3P1_3` (neu vertont 10.12.2026) |

Hinweis: Auch `docs/pruefskripte/raetsel_pruefung.py` wurde auf 72 angepasst; das Skript meldet weiterhin „GESAMT: ALLES OK“ (die Lösung 22:12 bleibt gleich).

---

## 12. Bekannte Grenzen

- Die Inventarleiste liegt über den unteren ca. 12 % des Bildes. Wo Gegenstände dort liegen, verschiebt `versatz` den Bildausschnitt; die Leiste selbst lässt Klicks zwischen den Knöpfen durch. Bei sehr vollem Inventar (mehr als 8 Gegenstände) können einzelne Bodenobjekte optisch teilweise hinter Inventarplätzen liegen; ihre Hotspot-Mitte bleibt frei (vom E2E-Test geprüft).
- Die Bilder haben das Format 3:2 und werden auf 16:9 beschnitten (oben und unten je ca. 8 %).
- Solange eine Bildvariante fehlt (derzeit die vier `…_OHNE_PROVENIENZ`/`…_OHNE_AUSDRUCK`), bleibt der aufgenommene Gegenstand im Bild sichtbar; nur sein Hotspot verschwindet (beim Leuchttisch bleibt der Brief-Hotspot bis zur Lieferung).

---

## 13. Smartphone und Tablet (Auftrag docs/14)

### 13.1 Architekturentscheidung (vor der Umsetzung festgehalten)

**Gewählt: logische Bühnengröße je Fenster, die Szene bleibt eine feste 1280 × 720-Fläche.**

- `skaliere()` (main.js) misst die sichere Fläche (Fenster ohne `env(safe-area-inset-*)`, über `visualViewport`) und wählt einen Maßstab `s`. Die Bühne bekommt die logische Größe `sichere Fläche / s` und füllt das Fenster.
  - Desktop im 16:9-Format: `s = min(B/1280, H/720)`, die Bühne bleibt genau 1280 × 720. Damit bleibt der Desktop pixelgleich.
  - Wäre die Schrift damit kleiner als erlaubt (`s < 0,94`), gilt ein fester Maßstab: 0,94 auf Telefonen, 1,0 auf Tablets und kleinen Fenstern. So bleibt Fließtext ≥ 14 px und die kleinste Beschriftung ≥ 12 px.
- Je nach logischer Größe trägt die Bühne ein Format, und nur in diesem Format gelten eigene CSS-Regeln:
  - `format-breit`: Querformat ab 560 px Höhe, Aufbau wie am Desktop.
  - `format-kompakt`: Telefon quer.
  - `format-hoch`: Tablet hoch.
  - Telefon hoch zeigt einen gestalteten Hinweis „Bitte quer halten“ und pausiert (bisheriger Pausenmechanismus).
- Die Szene ist weiter eine 1280 × 720-Fläche. Bildausschnitt, Prozent-Koordinaten der Hotspots und Überlagerungen sowie `versatz` gelten unverändert. Sie wird mit `--szene-k` vollständig in einen Bereich der Bühne eingepasst:
  - breit: mittig;
  - kompakt: volle Höhe;
  - hoch: volle Breite oben unter der Spielleiste.
- Bedienelemente im Bild liegen in einer eigenen Ebene `.szene-ui`. Dazu gehören Hotspots mit Namensschild, Rosette und Sicherungsfeld. Diese Ebene deckt dieselbe Fläche ab, rechnet aber in Bühnenpixeln. So bleiben Prozent-Positionen gültig, während Schrift, Ränder und Trefferflächen nicht mit dem Bild schrumpfen. Am Desktop ist `--szene-k = 1`, die Ebene ist dann ohne Transformation und alles bleibt wie bisher.
- **Begründung:**
  - Eine einzige skalierte Bühne für alle Geräte ergibt auf Telefonen 9 px Schrift.
  - Ein zweites, getrenntes Layout (eigene DOM-Struktur fürs Telefon) würde Spielablauf, Fokusführung und Tests verdoppeln.
  - Die logische Bühne behält das bestehende DOM, alle Tests und die Testschnittstelle. Telefon und Tablet unterscheiden sich nur über Formatklassen in CSS und ein paar Messwerte in JS.

### 13.2 Umsetzung

**Bühne und Formate** (`spiel/js/main.js`, `skaliere()`)
- Gemessen wird `visualViewport` (sonst `innerWidth/innerHeight`) abzüglich der sicheren Ränder. Die Ränder liest eine unsichtbare Probe (`.sicher-probe`) aus `env(safe-area-inset-*)`; Tests setzen stattdessen `--sicher-links/-rechts/-oben/-unten`.
- Grenzen: Telefon, wenn die kürzere Seite des Geräts (`screen.width`/`screen.height`) unter 600 px liegt. Bis Mobil-Feedback 90 zählte die kürzere Fensterseite; damit galt ein iPad mit geteiltem Bildschirm (z. B. 375 × 1024) als Telefon und zeigte „Bitte quer halten“ statt „Fenster vergrößern“. `kompakt` unter 560 logischen Pixeln Höhe, zusätzlich `niedrig` unter 390 (kleine Telefone wie 800 × 360 und alle mit sichtbaren Safari-Leisten). Kleinste spielbare Bühne 640 × 270 logische Pixel (`MIN_LOGISCH`); darunter erscheint „Bitte Fenster vergrößern“. Die Höhe 270 deckt Safari quer mit Tableiste ab (im iOS-Simulator gemessen: 874 × 292 CSS-Pixel; ohne Home-Leiste und bei Maßstab 0,94 bleiben 288 logische Pixel Höhe, siehe 13.4).
- Auf Touch-Geräten (`pointer: coarse`) trägt `<html>` auch im Format „klassisch“ (große Tablets quer) die Klasse `.angepasst`; so gelten dort dieselben Mindestgrößen.
- Ebenfalls nur mit grobem Zeiger: Wären die Balken über und unter der eingepassten Bühne mindestens so hoch wie die Spielleiste (`HOCH_KOPF`, 76 px), gilt „breit“ mit demselben Maßstab statt „klassisch“ (iPad Pro quer 1366 × 1024: vorher 128 px leere Balken, Mobil-Feedback 88). Der Desktop bleibt „klassisch“.
- Telefon hoch mit grobem Zeiger (`pointer: coarse`) zeigt „Bitte quer halten“. Wie beim zu kleinen Fenster ist die Bühne dann `inert`, und die Pausenuhr hält alles an.
- **Nachmessen (Schleife 17, Befund 100):** Safari meldet `env(safe-area-inset-*)` beim Laden manchmal erst nach der ersten Messung und ohne `resize`. Deshalb misst `nachmessen()` nach `load`, `pageshow`, `orientationchange` und beim Wiedersichtbarwerden (`visibilitychange`) erneut, sofort und nach 80, 300, 800, 1600 und 3000 ms; zusätzlich beobachtet ein `ResizeObserver` die Probe. Umgebaut wird nur, wenn sich Fenstergröße, Ränder oder Maßstab geändert haben (`letzteMessung`).
- `resize`, `orientationchange` und `visualViewport.resize` lösen höchstens einmal pro Bild eine neue Messung aus. Ist mit zwei Fingern hineingezoomt (`visualViewport.scale > 1`), wird nichts umgebaut.
- Neue CSS-Variablen auf der Bühne: `--s` (Maßstab), `--szene-k`, `--szene-x`, `--szene-y`, `--szene-unten` (Lage der eingepassten Szene), `--buehne-b`, `--buehne-h`, `--ziel` (44 wirksame Pixel in Bühnenpixeln).
- Die Seite ist fest: `body { position: fixed }`, `overscroll-behavior: none`, `touch-action: manipulation` (kein Doppeltipp-Zoom, Zwei-Finger-Zoom bleibt), kein iOS-Callout, keine Textmarkierung außer in Dokumenten, Bilder nicht ziehbar. `user-scalable=no` ist nicht gesetzt.

**Touch-Bedienung**
- Eingabeart (`spiel/js/ui/dom.js`): `pointerdown` mit `pointerType` touch oder pen setzt `.eingabe-touch`. `touchEingabe()` wählt die Touch-Texte, `tastaturBenutzt()` blendet die Tastenhilfe erst nach einem Tastendruck ein.
- Hotspots (`spiel/js/ui/szene.js`): Hover nur bei `pointerType === "mouse"`. Ein Tipp zeigt Rand und Schild 1,2 s und wirkt wie ein Klick. `weiteTrefferflaechen()` erweitert bei grobem Zeiger die unsichtbare Trefferfläche (`::after`, Variablen `--weit-l/-o/-r/-u`) auf mindestens 44 wirksame Pixel, vom kleinsten zum größten Hotspot, ohne Überlappung. Erweiterungen dürfen bis an den Bühnenrand reichen und ergänzen am Bildrand zur anderen Seite. Sie weichen Rosette und Sicherungsfeld aus; kürzt ein solches Bedienelement eine Seite, wird das Fehlende zur freien Gegenseite ergänzt (seit Mobil-Feedbackschleife 1, Plakette über PRÜFEN). Wo es nicht ohne Überlappung geht, liegt der kleinere Hotspot oben.
- Gewählter Gegenstand: Das Bild am Zeiger folgt nur der Maus. Mit Touch nennt die Auswahlleiste den Gegenstand („In der Hand: …“) und hat den Knopf „Ablegen“. Im Format „kompakt“ klappen die Inventarplätze dabei ein (`renderInventar`, `ui.inventarZu` wird bei jeder neuen Auswahl zurückgesetzt), und die Leiste steht in der Inventarzeile. Vorher lag sie über dem Bild und verdeckte u. a. Kartenleser und USV in Raum 4 (Touch-Durchlauf).
- Werte-Panel (`raetsel/eingaben.js`): Mit grobem Zeiger `inputmode="none"` und ein Tastenfeld des Spiels; das gewählte Feld ist hell markiert. Das Buchstabenschloss hat schon eigene Tasten. So öffnet sich keine Systemtastatur.
- Gesten: Gezogen wird nur an den Drehscheiben (Pointer Events mit `setPointerCapture`); daneben stehen + und − als Tipp-Alternative. Regler sind native Schieberegler. Rosette, Sicherungsfeld, Zuordnen, Kette und Beweiswand werden per Antippen und Auswahllisten bedient.
- Hover-Stile stehen unter `@media (hover: hover)`.

**Ton, Hintergrund, Vollbild**
- **Sprache in Safari (geändert am 11.12.2026, Schleife 17):** Safari erlaubt `play()` nur aus einer Nutzergeste heraus, und die Freigabe gilt je Audio-Element. Deshalb gibt es genau **ein** Sprach-Element für alle Zeilen (`Klang.stimme` in `spiel/js/audio.js`).
  - Es wird bei der ersten Berührung mit einem stillen Ton freigegeben. Danach spielt es jede Zeile, auch ohne neue Geste.
  - Vorher entstand je Zeile ein neues Element. Das spielte nur, wenn es höchstens etwa 1 s nach dem Ende der vorigen Zeile startete. Nach jeder längeren Lücke (langsames Netz oder Gerät, übersprungene Zeile, Pause) lehnte Safari mit `NotAllowedError` ab, und alle weiteren Zeilen liefen stumm nach Zeit durch. Im Simulator gemessen: Lücke 4 s, danach jede Zeile abgelehnt.
  - Lehnt der Browser trotzdem ab, bleibt die Zeile für ihre Sprechdauer als Untertitel stehen, und es erscheint die Meldung `UI_TON_TIPPEN` bzw. `UI_TON_KLICKEN` (stumme Texte, höchstens alle 8 s, nicht bei „Ton aus“). Die nächste Berührung startet die Zeile mit Ton von vorn. Dieser Tipp überspringt die Zeile nicht (700 ms Schutz in `weiter()`).
  - Die Lauscher für die Freigabe (`pointerdown`, `pointerup`, `touchend`, `click`, `keydown`) bleiben dauerhaft. So läuft auch der Web-Audio-Kontext wieder an, wenn Safari ihn nach einem Anruf oder App-Wechsel angehalten hat.
  - `navigator.audioSession.type = "playback"` (Safari ab 16.4): Sprache, Effekte und Atmosphäre teilen sich eine Tonsitzung und sind auch bei stummgeschaltetem Klingelton zu hören.
  - Safari meldet nach einem abgelehnten `play()` trotzdem `playing`, während das Element angehalten und leer ist (Befund 109). Dieses Ereignis zählt nur, wenn das Element wirklich läuft (`!paused`, `readyState >= 3`); sonst ginge der Neustart beim nächsten Tipp verloren.
  - **„Ton aus“ und Sprach-Lautstärke 0:** Neue Zeilen werden gar nicht abgespielt, sie stehen für ihre Sprechdauer als Untertitel. Nie ein Element mit `muted = true` starten: Safari meldet dann nach wenigen Millisekunden `ended`, und der ganze Prolog liefe in 4 Sekunden durch (Befund 108). `muted` gilt nur für eine Zeile, die beim Umschalten schon läuft (iPhone und iPad ignorieren `volume`). Der stille Ton zur Freigabe läuft immer unstumm.
  - Das Sicherheitsnetz richtet sich nach dem echten Start des Tons: Sprechdauer + 8 s bis zum Start, danach Restzeit + 3 s. Vorher galt Sprechdauer + 4 s ab Zeilenbeginn; bei langsamem Netz konnte das Zeilenende fehlen.
- `visibilitychange`, `pagehide` und `pageshow` halten Spielzeit, Sprache, Sequenzen und Klänge über die Pausenuhr an und setzen sie exakt fort.
- Menü und Einstellungen: „Vollbild“, wo die Fullscreen API existiert, **außer in Safari auf iPhone und iPad** (`touchWebkit()` in `ui/dom.js`: Apple-Kennung in `navigator.vendor` oder `-webkit-touch-callout`, dazu `maxTouchPoints > 0`; das iPad nennt sich „Macintosh“ und ist nur so zu erkennen). Dort verschob das Vollbild die Bühne, ein Wisch beendete es, und der Schließen-Knopf des Systems lag über der Spielleiste (Befunde 92, 93). Stattdessen steht der Hinweis `UI_HOMESCREEN_HINWEIS`, wie bisher schon auf dem iPhone. Desktop und Android bleiben beim Vollbild-Knopf.
- Web-App: `spiel/manifest.webmanifest` (`display: fullscreen`, `orientation: any`, weil Tablet hoch voll spielbar ist und Telefon hoch den Dreh-Hinweis zeigt), `apple-mobile-web-app-capable`, `apple-touch-icon`. Die Symbole in `spiel/assets/icons/app-icon-*` erzeugt `node werkzeuge/app_symbole.js` aus dem vorhandenen Logo.

**Leistung:** Bilder bleiben 1536 × 1024 WebP. Die Messung (13.4) zeigt jeden Raumwechsel auf Telefon und Tablet unter 3 s, deshalb gibt es keine eigenen Telefon-Fassungen. Vorgeladen wird wie bisher nur die nächste Aufnahme, und zwar erst, wenn das sichtbare Bild geladen ist: Varianten nach dem Szenenbild (`ui/szene.js`), das nächste Sequenzbild nach dem gezeigten (`ui/sequenz.js`). Beginnt ein Raum mit einer Sequenz (Raum 4), lädt das verdeckte Szenenbild erst, wenn das erste Sequenzbild da ist (`stelleSzenenbilderZurueck`).

**Gemeinsame Änderungen mit Wirkung auch am Desktop**
- `spiel/js/ui/dialog.js`: Die Marke „Nach unten scrollen“ (`.hat-mehr`) bleibt stehen, solange der Bereich noch scrollt. Vorher wuchs der Bereich am Ende, und der Inhalt sprang unter dem Fokus.
- `.hotspot`: Die dunkle Kontur der Fokusmarke wächst mit dem Rand (`var(--rand)`). Am Desktop ist `--rand` 3 px, dort bleibt alles gleich.
- Jede Dialogebene ist ein eigener Stapelkontext (`isolation: isolate`).
- `spiel/js/main.js`: Nach dem Hinweis „Fenster vergrößern“ kehrt der Fokus auch dann zurück, wenn die Bühne inzwischen neu gezeichnet wurde. Das Element wird über seinen `data`-Selektor wiedergefunden (`wiederfindSelektor`). Vorher ging der Fokus verloren, wenn das Fenster über ein spielbares Zwischenformat wieder groß wurde.
- Kleine Desktop-Fenster: Bisher wurde die Bühne bis 960 × 540 verkleinert, darunter und im Hochformat kam „Fenster vergrößern“. Jetzt spielt der Desktop unter 1203 × 677 (Maßstab 0,94) im Format `breit` oder `hoch` mit Maßstab 1. Erst unter 640 × 270 logischen Pixeln erscheint der Hinweis. 1280 × 720 und größer bleiben pixelgleich (`npm run test:ui`, 0 Befunde).

### 13.3 Bekannte Grenzen

- **Telefon hoch** ist nicht spielbar. Es erscheint „Bitte quer halten“, und das Spiel pausiert (Auftrag docs/14, Abschnitt 2).
- **Safari quer mit Tableiste** (iPhone 17: 874 × 292 CSS-Pixel) ist spielbar, aber eng (`niedrig`):
  - Das Inventar startet eingeklappt.
  - Die Fallpfad-Karte ist oben und unten angeschnitten (nur Himmel und Kai).
  - Rätselblätter scrollen öfter.
  - Mit Vollbild oder Web-App vom Home-Bildschirm entfällt die Leiste.
- **Vollbild:** In Safari auf iPhone und iPad gibt es keinen Vollbild-Knopf (iPhone: keine Fullscreen API für Seitenelemente; iPad: seit Schleife 17 abgeschaltet, Befunde 92, 93). Dort steht der Hinweis `UI_HOMESCREEN_HINWEIS` (Web-App mit `display: fullscreen`). Android-Browser und Desktop haben den Knopf.
- **Alte Browser:** Das Spiel braucht ES-Module, `:has()` und Subgrid, also Safari ab 16, Chrome und Edge ab 117, Firefox ab 121. Ältere Browser zeigen eine Meldung (klassisches Skript in `index.html`, Abschnitt 13.6). Sehr alte Browser ohne `addEventListener` oder ohne `position: fixed` sind nicht bedacht.
- **Fenster unter 640 × 270 logischen Pixeln** zeigen „Bitte Fenster vergrößern“. Das betrifft auch geteilte Bildschirme auf dem Tablet mit schmalem Spielfenster (z. B. 375 × 1024); dort steht nicht „Bitte quer halten“, weil das Gerät selbst kein Telefon ist (Testgerät `tablet-geteilt-375x1024`).
- **Durchgespielt** wird automatisch nur auf zwei Geräten: Telefon quer 844 × 390 und Tablet hoch 768 × 1024. Für alle anderen Geräte gelten die Prüfungen der 55 Ansichten (`npm run test:mobil`).
- **Echte Geräte** wurden nicht geprüft, nur der iOS-Simulator (13.4). Für Android gibt es nur die Playwright-Emulation.
- **Sprach-Lautstärke auf iPhone und iPad:** Der Regler wirkt dort nicht (das System lässt nur die Gerätetasten zu). „Ton aus“ und Stellung 0 wirken.
- **Bilder:** Es gibt keine eigenen kleineren Fassungen für Telefone. Der erste Raum lädt bei Fast 4G mit vierfach gedrosselter CPU in rund 2,1 s. Bei langsamerem Netz kann das länger dauern.
- **Zwei-Finger-Zoom** ist erlaubt, damit niemand am Lesen gehindert wird. Solange hineingezoomt ist, baut die Bühne nicht um. Teile des Spiels liegen dann außerhalb des Bildes, bis wieder herausgezoomt ist.

### 13.4 Prüfergebnisse (Stand 10.12.2026, nach Mobil-Feedbackschleife 1 und der Raum-4-Ladezeit)

**Automatisch**
- `npm test`: 64 von 64 bestanden (nach der Raum-4-Änderung).
- `npm run test:e2e` (Desktop): 256 Schritte, erfolgreich (nach der Raum-4-Änderung).
- `npm run test:ui` (Desktop 1280 × 720 und 1920 × 1080, je mit normaler und großer Schrift): 4 × 55 Fotos, 0 Befunde (nach der Raum-4-Änderung).
- `npm run test:gegenprobe`: alle 58 eingeschleusten Fehler gemeldet (5 neue aus der Feedbackschleife; nach der Raum-4-Änderung).
- `npm run test:mobil`, voller Lauf vor der Raum-4-Änderung: Ansichten und Durchläufe ohne Befund, Raum 4 damals über der Grenze. Nach der Änderung nur die Ladezeit gemessen, alle Räume unter 3 s (siehe unten).
  - Telefone quer (8 Geräte, auch mit Safari-Leisten und Tableiste) und Tablets quer und hoch (10 Geräte): je 54 Fotos, 0 Befunde.
  - Telefon hoch (3 Geräte): Hinweis „Bitte quer halten“, 0 Befunde. Tablet mit geteiltem Bildschirm (375 × 1024): Hinweis „Fenster vergrößern“, 0 Befunde.
  - Touch-Durchlauf: Telefon quer 844 × 390 und Tablet hoch 768 × 1024, je 252 Schritte, erfolgreich.
  - Raumwechsel mit vierfach gedrosselter CPU, Fast 4G und leerem Cache (Grenze 3 s):

    | Gerät | R1 | R2 | R3 | R4 | R5 |
    |---|---|---|---|---|---|
    | Telefon 844 × 390 | 2,10 s | 1,99 s | 1,89 s | 1,74 s¹ | 0,57 s |
    | Tablet 1024 × 768 | 2,09 s | 1,99 s | 1,89 s | 1,74 s¹ | 0,58 s |

    Gemessen nach der Raum-4-Änderung, nur die Ladezeit (`OHNE=fotos,durchlauf`, Telefon und Tablet). ¹ erstes Sequenzbild, das den Raum verdeckt. Vor der Änderung: R4 3,31 s bzw. 3,29 s (Szenenbild unter der Sequenz). Ansichten und Touch-Durchläufe wurden nach der Änderung nicht mehr mobil gemessen (Lauf auf Wunsch des Nutzers abgebrochen); ihre Werte unten stammen vom Lauf davor.

  - **Raum 4 über 3 s, behoben im Code (Bilder unverändert):** Die Raumbilder von R4 wurden am 10.12.2026 gegen 18:40 neu gebaut (je etwa 1,4 MB). Danach luden beim Betreten gleichzeitig das Szenenbild `R4_MAIN_DARK_OHNE_AUSDRUCK`, das erste Sequenzbild `R4_MAIN_POWER`, das nächste Sequenzbild `CS_R4_STROMAUSFALL` und die Variante `R4_MAIN_POWER_OHNE_AUSDRUCK` und teilten sich die Leitung (3,31 s bzw. 3,29 s). Die Variante lud schon vorher erst nach dem Szenenbild; das Zurückstellen allein half nicht (3,2 s), weil zwei Bilder von je 1,4 MB bei Fast 4G zusammen fast 3 s brauchen. Änderung in `ui/sequenz.js`: Solange eine Sequenz den Raum verdeckt, wartet das noch ladende Szenenbild, bis das erste Sequenzbild geladen ist; das nächste Sequenzbild lädt erst, wenn das gezeigte da ist. Die Messung in `ui_mobil.js` wartet seitdem auf das sichtbare Bild: das Szenenbild oder, wenn eine Sequenz läuft, deren Bild (Ausgabe nennt, welches). R4 zeigt das erste Sequenzbild nach 1,74 s; das verdeckte Szenenbild ist nach etwa 3,5 s da, gebraucht wird es erst nach den beiden Intro-Zeilen (zusammen etwa 21 s).

**iOS-Simulator (Safari)**, Belege in `testausgabe/mobil/ios/`

iPhone 17:
- Hochkant erscheint „Bitte quer halten“.
- Quer mit Tableiste bleiben nur 874 × 292 CSS-Pixel. Daraus folgen `MIN_LOGISCH.h = 270`, die Klasse `niedrig` und das Testgerät `telefon-quer-874x292-leisten`.
- Prolog, Fallpfad und Raum sind so spielbar.

iPad Pro 13-inch (M5):
- **Hoch:** Start, Fallpfad und Raum stimmen mit der Playwright-Emulation überein. Spielleiste oben, Szene in voller Breite, Inventar und Untertitel darunter.
- **Ton-Entsperrung:** Nach dem ersten Antippen von „Neues Spiel“ spielt die Sprache. Safari zeigt das Lautsprechersymbol in der Adressleiste.
- **Drehen nach quer** mitten im Raum: Die Bühne wechselte damals ins Format „klassisch“ (mit `.angepasst`), und die Sprache lief weiter. Seit Mobil-Feedback 88 gilt dort „breit“ (in der Emulation `tablet-quer-1366x1024` geprüft, im Simulator nicht erneut).
- **Vollbild:** Das Menü zeigt „Vollbild“, Safari wechselt in den Vollbildmodus. Dessen Schließen-Knopf liegt über dem dunklen Rand, nicht über Bedienelementen.
- **Hotspots:** Ein Tipp auf den Schreibtisch löst seine Beschreibung aus.
- Nicht geprüft: sichere Bereiche des iPad (das iPad Pro hat keine Notch) und der Hinweis `UI_HOMESCREEN_HINWEIS` auf dem iPhone.

### 13.5 Mobil-Feedbackschleife 1 (10.12.2026)

Befunde 82 bis 91 des Feedback-Agenten (Belege in `testausgabe/feedback-mobil/`). Gestaltung: docs/07 Abschnitt 8.12.

| Befund | Änderung | Prüfung (`ui_pruefungen.js`) und Gegenprobe (`ui_gegenprobe.js`) |
|---|---|---|
| 82 Tastenfeld auf niedrigen Telefonen abgeschnitten (874 × 292, 667 × 320) | `mobil.css`, `.niedrig`: Zahlen- und Wertefelder mit 6 Spalten in 2 Reihen, leere Taste entfällt. Buchstabenschloss als eine Tastatur mit 10 Spalten (Ziffern, A–J, K–T, U–Z, ‹ per `order`), Anzeige, Unterlagen und PRÜFEN links daneben | `pruefeRaetselOhneScrollen`: jede `.taste` ohne Scrollen ganz über der festen Leiste und antippbar. Gegenprobe: 3 Spalten auf 874 × 292 |
| 83 Wörter der Konfrontation zu klein | `mobil.css` mit grobem Zeiger: `.wort` mindestens 44 × 44 wirksame Pixel (gilt auch für die Wörter in Dokumenten), Punktlinie als Unterstreichung, Fokusring innen. Kompakt: Stand und Aufgabe in einer Zeile, Sprechblase über die volle Breite in Fließtextgröße | `pruefeZielgroesse`: mit Touch zählen Wörter als dichte Ziele (vorher ausgenommen). Gegenprobe: Wörter ohne Innenabstand im Provenienzbrief |
| 84 Inventar-Schalter sah aus wie das Tür-Schloss und war oval (45 × 51) | `hud.js`: Koffer-Symbol (eigenes SVG, das Sprite kommt aus `media/`) mit gelber Zahl der Gegenstände; `aria-label` „Inventar öffnen (n)“. `mobil.css`: 54 × 54 px, kreisrund | `pruefeRundeBedienelemente`: Knöpfe mit `.rund` müssen kreisrund sein (höchstens 6 % Unterschied). Gegenprobe: Schalter 45 × 51 |
| 85 Tablet hoch mit großen Leerflächen | `mobil.css`, nur CSS für `.format-hoch` (keine Struktur in `bildschirme.js`): Fallpfad-Karte vergrößert und auf das Gebäude zugeschnitten, Status direkt darunter; im Raum Untertitel und Sprechblase direkt unter dem Inventar | Fotos `06`–`14` auf `tablet-hoch-*` |
| 86 vertonte Sätze mit „Maus“/„Klick“ (`H_GEN_EXPLORE`, `H_R1P1_3`, `H_R1P6_3`, `H_R3P1_3`) | geräteneutral umformuliert und neu vertont (docs/05, Abschnitt 11) | – |
| 87 Umschalter in den Einstellungen unter 44 px | `menue.js`: Zeilen mit Umschalter sind ein `<label class="einstellung">`; mit grobem Zeiger mindestens 44 px hoch | `pruefeZielgroesse`: mit Touch wird ein Umschalter mit seiner Etikett-Zeile gemessen. Gegenprobe: Zeile ohne Mindesthöhe |
| 88 iPad Pro quer mit 128 px Balken | `main.js`: mit grobem Zeiger „breit“, sobald die Balken mindestens 76 px hoch wären | Fotos auf `tablet-quer-1366x1024` |
| 89 Hotspot „Notlicht“ (R4) unter „Spuren“ | `mobil.css`, kompakt: Spurenbalken und „x/y Spuren“ stehen rechts vor der Tür, die Mitte der Spielleiste bleibt frei (ein erster Versuch mit der Zahl links vom Balken verdeckte das Oberlicht in R2, gemeldet vom Touch-Durchlauf). Dieselbe neue Prüfung fand die Plakette der Rosette unter PRÜFEN (874 × 292): PRÜFEN hängt jetzt unter der Plakette (`.angepasst .rosette-pruefen`), und `weiteTrefferflaechen()` ergänzt eine gekürzte Trefferfläche zur freien Seite | `pruefeHotspotFlaechen`: Die Mitte jedes Hotspots liegt nicht unter einem Bedienelement. Neue Ansicht `54_raum_r4`. Gegenprobe: Knopf über einer Hotspot-Mitte |
| 90 iPad mit geteiltem Bildschirm zeigte „Bitte quer halten“ | `main.js`: Telefon nach der Gerätegröße (`screen`) | neues Testgerät `tablet-geteilt-375x1024` (Playwright-Option `screen`): erwartet „Fenster vergrößern“ |
| 91 Manifest nur quer | `manifest.webmanifest`: `orientation: any`; docs/14 Abschnitt 3 | – |

### 13.6 Mobil-Feedbackschleife 2 (Schleife 17, 11. bis 14.12.2026)

Befunde 92 bis 120 aus echtem Safari im iOS-Simulator (iPad Pro 13, iPad mini, iPhone 17). Die Tabelle beschreibt die erste Korrekturrunde (92 bis 107), danach folgen die zweite (95, 96, 107 nachgebessert, 108 bis 116) und die dritte (117 bis 120). Der Entwickler prüfte in Chrome (Playwright-Emulation), der Tester in Safari.

| Befund | Änderung | Prüfung |
|---|---|---|
| 92, 93 Vollbild auf dem iPad unbrauchbar | `ui/dom.js` `touchWebkit()`, `ui/menue.js`: in Safari auf iPhone und iPad kein Vollbild-Eintrag, dafür `UI_HOMESCREEN_HINWEIS` in Menü und Einstellungen | `geraet.test.js`; `mobil_verhalten.js` (iPad und iPhone mit vorgetäuschter Apple-Kennung: kein Eintrag, Hinweis da; Android-Tablet und Desktop: Eintrag da) |
| 94 Werte-Rätsel: zweites Feld unter der Knopfzeile | `ui/dom.js` `holeInSicht()`: scrollt jeden senkrechten Scroll-Vorfahren so, dass das Element mit 8 px Abstand über der klebenden Leiste steht. `eingaben.js` ruft es bei jedem Feldwechsel, `dialog.js` nach Tab, `hanne.js` nach einem gekauften Hinweis. Auf niedrigen Telefonen klebt außerdem das Tastenfeld oben (`.niedrig … .tasten { position: sticky }`) und bleibt beim Scrollen erreichbar | `pruefeFesteLeiste` (aktives Feld), Ansicht `55`, `mobil_verhalten.js`, Gegenprobe |
| 95 Inhalt scheint unter der Knopfzeile durch | `mobil.css`: Scrollbereiche mit klebender Leiste haben oben und unten keinen Innenabstand mehr (Abstand an den Kindern und in der Leiste); die Leiste hat einen deckenden Schatten nach unten (`box-shadow: 0 24px 0`) und ist seitlich 6 px breiter. **Ursache hergeleitet, nicht in Safari gemessen:** WebKit zieht den Innenabstand des Scrollbereichs vom Bezugsrahmen klebender Elemente ab, die Leiste stand dort um diesen Betrag zu hoch | `pruefeFesteLeiste` prüft die Ursache (Innenabstand 0, Leiste am unteren Rand, Schatten vorhanden), Gegenprobe |
| 96 Bei 292 px Höhe nur eine Zeile Inhalt | `mobil.css`, `.niedrig`: Kopf 4 px flacher, Aufgabe mit Zeilenhöhe 1,3, engere Abstände. Dokument mit Aufgabe (Brief): Aufgabe und Papier scrollen zusammen. Drehscheiben: ohne Türbild, Aufgabe neben den Scheiben, passt ohne Scrollen. Konfrontation: Stand und Aussage links, Beweise rechts über die volle Höhe (zwei Reihen sichtbar). Raster, Kette und Beweiswand scrollen weiter und gewinnen nur etwa 10 px (**teilweise behoben**) | Ansichten `25`, `38`–`43` auf `telefon-quer-874x292-leisten`, alle Tippziele weiter ≥ 44 px (`pruefeZielgroesse`) |
| 97 Lastanzeige am Sicherungsfeld verdeckt und umbrochen | `mobil.css`: `.schalter-anzeige` einzeilig (`white-space: nowrap`), auf niedrigen Telefonen mit Seitenrand unter dem Hanne-Knopf, Schrift passt sich der Randbreite an | Ansicht `48` |
| 98 „Auflegen“ erst nach Scrollen | `ui/hanne.js`: Gespräch (`.hanne-verlauf`, scrollt auf dem Telefon) und Fuß mit „Auflegen“ (`.hanne-fuss`) sind getrennt; am Desktop unverändert. `dialog.js` `scrollbereichVon()`: Ein `.scrollbereich` zählt nur, wenn er wirklich scrollt | `pruefeFesteLeiste`, Ansicht `56`, Gegenprobe |
| 99 Untertitel über Titel und Aufgabe | `mobil.css`: Über einem Sheet ist der Untertitel deckend, sein Text läuft über die ganze Breite, der Weiter-Hinweis steht am Ende der letzten Zeile; der Titel darunter ist so lange ausgeblendet. `ui/untertitel.js` setzt `--untertitel-h`; ist der Kasten höher als der Kopf, wächst der Kopf mit. Rechts bleiben 264 px für die Kopfknöpfe frei | `pruefeUntertitelImSheet`, Ansichten `57`, `58`, drei Gegenproben |
| 100 Sichere Ränder beim Laden verpasst | `main.js`: Nachmessen (siehe 13.2) | `mobil_verhalten.js`: Ränder ohne `resize` nachträglich gesetzt, mit und ohne `ResizeObserver`; unveränderte Werte bauen nichts um |
| 101 Spurenzähler unter der Uhr (iPad mini hoch) | `mobil.css`, `.format-hoch .hud`: eine Zeile aus drei Teilen, Mitte und rechte Seite behalten ihre Breite, der Balken richtet sich nach der Bühnenbreite (48 bis 160 px), der Raumname wird bei Platzmangel mit Auslassungspunkten gekürzt (mindestens 72 px). Derselbe Fehler im Querformat (`.format-breit`, iPad 1024 × 768 mit „Fallpfad“-Knopf: Uhr 13 px über dem Zähler) fiel erst der neuen Prüfung auf und ist ebenso behoben: Die rechte Spalte behält ihre Breite, links gibt nach | `pruefeSpielleiste` auf allen Geräten, zwei Gegenproben; `pruefeUeberlauf` lässt genau diesen gekürzten Raumnamen zu |
| 103 Gehaltene Taste überspringt Zeilen | `main.js` `tastatur()`: `e.repeat` überspringt nichts, öffnet und schließt nichts | `mobil_verhalten.js` |
| 105 Kein Hinweis in alten Browsern | `index.html`: klassisches Skript in alter Schreibweise vor dem Modul. Es zeigt `#alter-browser`, wenn `noModule`, `:has()` oder Subgrid fehlen oder wenn `main.js` bis `load` nicht gestartet ist (`window.spielModulLaeuft`); ein Ladefehler zählt nicht. Der Text steht im HTML, weil `texte.json` dann nicht geladen wird | `geraet.test.js`, `mobil_verhalten.js` (vier Fälle) |
| 107 a Marke „Nach unten scrollen“ über den Unterlagen | `mobil.css`: bei zwei oder mehr Unterlagen nur der Pfeil | Ansicht `55` |
| 107 b Drehscheibe dreht je Ereignis nur einen Schritt | `eingaben.js` `zugSchritte()`: so viele Schritte, wie der Weg hergibt | `geraet.test.js`, `mobil_verhalten.js` |
| 107 c Untertitel bei offenem Dialog unten rechts (Tablet hoch) | `mobil.css`: über die volle Breite am unteren Rand. Der Abstand zum Dialog bleibt (**teilweise**) | Fotos `tablet-hoch-*` |

Nicht geändert: 102, 104, 106, das Messingschild an der Rosette und der Bericht-Hintergrund im Hochformat (Auftrag).

**Prüfergebnisse (11.12.2026, alles in Chrome)**
- `npm test`: 73 von 73 (5 neue in `geraet.test.js`).
- `npm run test:e2e` (Desktop): 256 Schritte, erfolgreich.
- `npm run test:ui`: 4 × 59 Fotos, 0 Befunde. Der Hanne-Anruf am Desktop (Ansichten 14 bis 17, 1280 × 720) ist mit altem und neuem Aufbau bytegleich.
- `npm run test:gegenprobe`: alle 68 eingeschleusten Fehler gemeldet (10 neue).
- `npm run test:mobil`: 22 Geräteansichten ohne Befund (18 Geräte mit je 58 Fotos, 4 mit dem Hinweis; `telefon-quer-800x360` nach der Korrektur am Test einzeln wiederholt), beide Touch-Durchläufe mit je 252 Schritten, Raumwechsel 0,58 bis 2,16 s, Verhalten 16 von 16 (Stand der ersten Runde).
  - Die neuen Prüfungen fanden dabei drei Dinge, die behoben sind: die Spielleiste auf 1024 × 768 quer (siehe 101), einen 2 px hohen Streifen des Unterlagen-Bereichs über der Leiste (844 × 340) und eine Rundung im Test selbst (`pruefeZielgroesse`: 1 px Spielraum an der Kante der Leiste, 800 × 360).
- **Nachprüfung in Safari (11.12.2026):** 92 bis 94 und 97 bis 100 bestätigt (100: 30 Ladevorgänge in Folge mit richtigen Rändern), 101 nur in nachgestellter Fenstergröße, 105 erschien in über 60 Ladevorgängen nie fälschlich. 95, 96 und 107 waren nur teilweise behoben, dazu kamen 108 bis 116.

**Zweite Korrekturrunde (11. bis 14.12.2026)**

| Befund | Änderung | Prüfung |
|---|---|---|
| 108 „Ton aus“ lässt jede Zeile sofort enden (schwer, Folge der neuen Stummschaltung) | `audio.js`: bei „Ton aus“ wird nichts abgespielt, die Zeile steht für ihre Sprechdauer (siehe 13.2) | `sprache.test.js`; Safari auf dem iPad Pro: Titel 4,4 s, PRO_01 11,7 s |
| 109 Tipp nach abgelehntem Ton überspringt die Zeile | `audio.js`: unechtes `playing` nach einer Ablehnung zählt nicht (siehe 13.2) | `sprache.test.js` mit Gegenprobe; in Safari ausgelöst und bestätigt |
| 95 Rest: 1 bis 2 px Inhalt unter der Knopfzeile, Leuchtrahmen des Briefs neben ihr | `mobil.css`: Leiste reicht seitlich bis an den Rand des Scrollbereichs (10 px), ein fester Streifen in Flächenfarbe (`::after` am Sheet) deckt die Naht am unteren Rand | `pruefeFesteLeiste` prüft jetzt auch die Wirkung (Treffertest in den untersten 3 px und an den Seiten), Gegenprobe |
| 96 Rest: Raster, Kette und Beweiswand mit einer Zeile | `panel.js` Klasse `aktionen-oben`, `mobil.css` unter `.niedrig`: PRÜFEN steht im Kopf neben „Hanne anrufen“, die Unterlagen stehen als Spalte rechts und bleiben beim Scrollen stehen. Bei 874 × 292 sichtbar: Raster drei Personen (vorher eine; in Safari erst nach der dritten Runde), Kette zwei Reihen, Beweiswand zwei bis drei Reihen | Ansichten `38`, `40`, `42`; `pruefePanel` (PRÜFEN antippbar, nicht über Titel oder Knöpfen, Spalte wandert nicht), drei Gegenproben |
| 107 Rest: dritte Unterlage mitten im Wort abgeschnitten | `mobil.css`: Namen enden mit Auslassungspunkten, ab drei Unterlagen ohne Blatt-Symbol | Ansichten `34`, `40`, `55` |
| 110 „Zurücksetzen“ ragt aus dem Knopf (874 × 338) | `mobil.css`: Spalte mindestens 120 px breit, das Feld weicht aus. Beim Durchsehen der Fotos fiel auf, dass „Zurück“ dort 8 px über Schalter 1 lag: Der Knopf ist im Sicherungsfeld jetzt schmaler | Ansicht `48`, neues Gerät `telefon-quer-874x338-leisten`; `pruefeSpielleiste` meldet überdeckte Schalter (Gegenprobe von Hand) |
| 111 „Hanne meldet sich“ hinter dem Rätsel nicht zu lesen | `untertitel.js`: Bei offenem Dialog erscheint die Zeile als Untertitel statt als Sprechblase, auch wenn Untertitel abgeschaltet sind | Safari |
| 112 E2E schlägt bei Schritt 255 fehl | Kein Spielfehler: Die ruhende Maus lag nach „Zurück“ über dem Hotspot, die Prüfung hielt den Hover-Rahmen für den Fokusring. `durchspielen.js` fährt die Maus vor der Messung auf eine freie Stelle | Gegenprobe: ein echter Fokusring wird weiter gemeldet |
| 113 Menü scrollt bei 874 × 292 | `mobil.css` `.niedrig`: drei Spalten; der Hinweis auf den Home-Bildschirm steht dort nur in den Einstellungen | Ansicht `18` |
| 114 Meldung verdeckt den Dialogtitel | `mobil.css`: Meldungen stehen bei offenem Dialog mittig über der Knopfzeile | Safari |
| 115 „Konrads Büro“ gekürzt (744 px) | `main.js` Klasse `schmal` (Hochformat unter 820 Bühnenpixeln), `mobil.css`: Mit „Fallpfad“-Knopf entfällt dort das Wort „Spuren“ hinter dem Zähler. `pruefeUeberlauf` erlaubt eine Kürzung nur noch ab 110 px Breite und bei langen Namen | Ansichten `tablet-hoch-744x1133` |
| 116 Marke „Nach unten scrollen“ am Ende des Hanne-Anrufs | `dialog.js`: Der untere Innenabstand zählt nicht als Inhalt | Ansicht `56` |

Nicht geändert: der Text „Mit Ton und Untertiteln“ auf der Startseite bei „Ton aus“ und das Schließverhalten der Einstellungen (beides aus 116).

**Zweite Nachprüfung in Safari und dritte Korrekturrunde (14.12.2026)**

Ein neuer Tester bestätigte auf iPhone 17 (874 × 292 und 874 × 338) und iPad Pro 13: volle Länge jeder Zeile, ein Tipp gleich eine Zeile, Ton auch nach 3 s Pause, „Ton aus“ im Sprechtempo, Neustart nach abgelehntem Ton (iPhone), 95, 96, 107, 110, 113, 114, Drehen und Drehscheiben auf dem iPad. 111 galt nur, wenn man schnell weitertippte. Neu waren 117 bis 120:

| Befund | Änderung | Prüfung |
|---|---|---|
| 117 Hannes Angebot unsichtbar, solange „Das passt noch nicht“ offen ist; „Nochmal“ bricht es ab | `spiel.js`: Hanne wartet über `ui.nachRueckmeldung()` (`feedback.js`), bis die Rückmeldung zu ist, und meldet sich 0,4 s danach; ist das Rätsel gelöst, gar nicht. `mobil.css`: Der Titel bleibt während einer Rückmeldung stehen | `spiel.test.js`, `mobil_verhalten.js`; in Safari bestätigt |
| 118 Tür-Rätsel im Tablet-Hochformat nach links gerückt | `mobil.css` `.format-hoch`: Bild und Körper gehen über die volle Breite | `pruefeRaetselOhneScrollen` mit Gegenprobe; in Safari bestätigt |
| 119 PRÜFEN bleibt nach „Nochmal“ gelb, obwohl das Feld leer ist | `panel.js`: Knopfzustand nach dem Leeren neu bestimmt | `mobil_verhalten.js`; in Safari bestätigt |
| 120 Dreizeiliger Untertitel schiebt „Hanne anrufen“ und das Kreuz 9 px nach unten | `mobil.css` `.aktionen-oben`: Kopfknöpfe und Titel stehen oben fest. Der Inhalt weicht dem Untertitel weiter aus | in Safari nachgemessen (0 px) |

Dazu ohne Nummer: Im Raster brach bei 874 × 292 in Safari der dritte Antwortknopf um (die Schrift läuft dort breiter als in Chrome), es war nur eine Person ganz zu sehen. Mit engeren Knöpfen sind es jetzt auch in Safari drei.

**Ergebnisse (14.12.2026)**

- `npm test`: 75 von 75.
- `npm run test:e2e` (Desktop): 256 Schritte, erfolgreich.
- `npm run test:ui`: 4 × 59 Fotos, 0 Befunde.
- `npm run test:gegenprobe`: alle 73 eingeschleusten Fehler gemeldet.
- `npm run test:mobil`: 23 Geräteansichten ohne Befund (19 mit je 58 Fotos, 4 mit dem Hinweis „Bitte quer halten“), beide Touch-Durchläufe mit je 252 Schritten, Raumwechsel 0,61 bis 2,11 s, Verhalten 19 von 19.
- Nach dem Start dieser Läufe änderten sich nur noch drei Regeln in `mobil.css` für sehr niedrige Telefone (`.niedrig`: engere Raster-Knöpfe, Titel mittig). Die fünf niedrigen Geräte und die sieben zugehörigen Gegenproben liefen danach erneut, ohne Befund.

- **Nicht geprüft:** echtes Gerät, ältere iOS-Versionen, hörbarer Ton (das Protokoll zeigt nur, dass jede Datei in voller Länge läuft), Beweiswand und Verbindungskette bis zur Lösung in Safari.
