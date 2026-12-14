# Schritt 7: Smartphone und Tablet

Auftrag des Nutzers (10.12.2026): „Optimiere das Spiel auch für Smartphone und Tablet mit beiden KI-Agenten.“ Ein Entwickler-Agent setzt um, ein Feedback-Agent prüft. Die Schleifen laufen bis „KEINE EINWÄNDE“, höchstens 15. Das Protokoll steht in docs/11.

## 1. Ist-Stand

- Die Bühne ist fest 1280 × 720 groß und wird per `transform: scale()` ins Fenster eingepasst (`spiel/css/buehne.css`, `skaliere()` in `spiel/js/main.js`).
- Unter 960 × 540 und im Hochformat zeigt das Spiel nur den Hinweis „Bitte Fenster vergrößern“ und hält an (`MIN_BREITE`/`MIN_HOEHE` in `main.js`). **Damit ist heute jedes Smartphone und jedes Tablet im Hochformat ausgesperrt.**
- Würde man die Sperre einfach entfernen, käme bei einem iPhone quer (844 × 390) ein Maßstab von 0,54 heraus:
  - Fließtext 17 px → 9 px
  - Knöpfe 44 px → 24 px
  - Hotspots teils unter 20 px
  - Das ist nicht spielbar.
- Die Bedienung setzt eine Maus voraus:
  - Hotspot-Schilder erscheinen nur bei Hover.
  - Ein gewählter Gegenstand folgt dem Mauszeiger (`.cursor-item`, `mousemove` in `oberflaeche.js`).
  - Abgelegt wird per Rechtsklick (`UI_ABLEGEN_HINWEIS`).
  - Mehrere Texte sprechen von „Klick“ und „Leertaste“ (`UI_BENUTZEN_HINWEIS`, `UI_WEITER_ZEILE`, `UI_WEITER_ZEILE_DIALOG`, `UI_TASTEN`).
- Das Werte-Panel nutzt `<input inputmode="numeric">`. Auf Touch-Geräten öffnet sich dadurch die System-Tastatur und verdeckt die Hälfte des Bildschirms.
- Die Bilder sind 1536 × 1024 WebP, insgesamt 97 Dateien mit 36 MB.

## 2. Zielgeräte (CSS-Pixel)

| Klasse | Ausrichtung | Prüfgrößen | Anspruch |
|---|---|---|---|
| Smartphone | quer | 667 × 375 (iPhone SE), 844 × 390, 932 × 430 (Pro Max), 915 × 412 (Pixel 7), 800 × 360 (kleines Android). **Mit Browserleisten** zusätzlich 667 × 320 und 844 × 340 | voll spielbar |
| Smartphone | hoch | 375 × 667, 390 × 844, 412 × 915 | gestalteter Hinweis „Bitte quer halten“, das Spiel pausiert (wie heute). Startbildschirm, Einstellungen und Mitwirkende dürfen im Hochformat funktionieren |
| Tablet | quer | 1024 × 768, 1133 × 744 (iPad mini), 1180 × 820 (iPad Air), 1366 × 1024 (iPad Pro 13″), 1280 × 800 (Android) | voll spielbar |
| Tablet | hoch | 768 × 1024, 744 × 1133, 820 × 1180, 1024 × 1366, 800 × 1280 | voll spielbar mit eigenem Hochformat-Aufbau |
| Desktop | – | 1280 × 720, 1920 × 1080 | **unverändert**. Die bestehenden Prüfungen bleiben bei 0 Befunden |

Begründung für „Smartphone nur quer“: Die Szenen sind 3:2-Querbilder mit über 70 Hotspots. Hochkant wäre ein Raum auf einem Telefon nur etwa 260 px hoch. Querformat-Pflicht ist bei Wimmelbild- und Escape-Spielen auf Telefonen üblich.

## 3. Anforderungen

### 3.1 Größen auf dem Gerät (effektiv, also nach Skalierung)
- Fließtext, Untertitel, Dokumente, Hinweise und Aufgaben: mindestens 14 px, besser 15–16 px. Kleinste Beschriftung mindestens 12 px. Das gilt auch bei normaler Schriftgröße. „Große Schrift“ vergrößert weiter.
- Touch-Ziele mindestens 44 × 44 px. Quellen: Apple HIG 44 pt, WCAG 2.5.5, Android 48 dp.
  - Ausnahmen sind nur dichte Bedienelemente der Spielwelt (z. B. Kippschalter, Raster-Felder). Sie brauchen mindestens 24 × 24 px und so viel Abstand, dass ein 44-px-Kreis keinen Nachbarn trifft (WCAG 2.5.8).
- Hotspots: Die wirksame Trefferfläche wird auf Touch-Geräten auf mindestens 44 px erweitert, **ohne die Koordinaten in den Raum-JSONs zu ändern**. Erweiterte Flächen dürfen sich nicht überlappen. Wo das nicht geht, gewinnt der kleinere Hotspot.

### 3.2 Aufbau
- Die Bühne bleibt das Prinzip. Für kleine Geräte darf sie aber nicht einfach verkleinert werden. Möglicher Weg (der Entwickler entscheidet und begründet):
  - eine **logische Bühnengröße je Geräteklasse**, z. B. etwa 760 × 428 für Telefone quer und 1280 × 720 für Tablets und Desktop;
  - dazu ein **kompakter Aufbau** für Telefone.
- Das Szenenbild bleibt vollständig. Kein Hotspot darf abgeschnitten werden. Die Hotspot-Prozentkoordinaten bleiben gültig.
- **Telefon quer:**
  - Die Spielleiste wird kompakt: Menü, Raumname oder Ziel, Spuren und Hanne. Zeit und Punkte dürfen ins Menü oder in eine aufklappbare Zeile.
  - Das Inventar wird zu einer einklappbaren Leiste oder Schublade.
  - Dialoge, Dokumente und Rätsel werden zu Vollbild-Blättern mit fester Knopfleiste.
  - Hannes Panel, Fallakte, Konfrontation und Bericht bekommen eigene kompakte Aufbauten. Inhalte nicht einfach weiter verkleinern.
- **Tablet hoch:**
  - Das Szenenbild steht oben in voller Breite, die Spielleiste darüber.
  - Inventar, Rückmeldungsband, Sprechblasen und Untertitel stehen im freien Bereich darunter, nicht über dem Bild.
  - Dialoge sind zentriert oder werden zu Blättern von unten.
  - Fallpfad, Start, Bericht und Konfrontation nutzen die Höhe.
- **Telefon hoch:** Der Hinweis „Bitte quer halten“ ist im Stil des Spiels gestaltet (docs/13), mit Dreh-Symbol. Die Pause-Mechanik bleibt wie bisher.
- **Sichere Bereiche:** `viewport-fit=cover` und `env(safe-area-inset-*)` für alle Bedienelemente am Rand. Auf dem iPhone quer betrifft das links und rechts die Dynamic Island und unten den Home-Balken.
  - Safari meldet die Ränder beim Laden manchmal verspätet und ohne `resize`. Das Spiel misst deshalb nach `load`, `pageshow`, Drehen und Wiedersichtbarwerden mehrmals nach (bis 3 s) und baut nur um, wenn sich die Werte geändert haben (Schleife 17, Befund 100).
- **Telefon quer mit Safari-Tableiste (874 × 292, Bühne 804 × 288):** Verhalten seit Schleife 17 (Befunde 94 bis 99):
  - Die Knopfzeile eines Sheets klebt unten und deckt alles darunter ab. Das aktive Eingabefeld wird immer über sie gescrollt.
  - Kopf, Aufgabe und Abstände sind enger. Beim Brief scrollen Aufgabe und Papier zusammen. Drehscheiben und Konfrontation haben einen eigenen, breiteren Aufbau.
  - Raster, Kette und Beweiswand haben keine eigene Knopfzeile: PRÜFEN steht im Kopf neben „Hanne anrufen“, die Unterlagen stehen als Spalte rechts. So bleiben mindestens zwei Zeilen Inhalt sichtbar.
  - Meldungen stehen bei offenem Dialog über der Knopfzeile, nicht über dem Titel. Meldet sich Hanne bei offenem Dialog, erscheint ihr Satz als Untertitel, nach einer Rückmeldung erst, wenn diese geschlossen ist.
  - Das Menü zeigt alle Einträge ohne Scrollen (drei Spalten).
  - Im Hanne-Anruf scrollt nur das Gespräch; „Auflegen“ steht fest darunter.
  - Untertitel liegen über dem Kopf des Sheets und ersetzen dort den Titel; sie überdecken weder Knöpfe noch Inhalt.
- **Tablet hoch, schmale Geräte (iPad mini, 744 px):** Die Spielleiste kürzt bei Platzmangel den Raumnamen mit Auslassungspunkten; Zähler, Uhr und Knöpfe überdecken sich nicht (Schleife 17, Befund 101).
- **Viewport:**
  - Die Größe kommt aus `visualViewport` bzw. `dvh`/`svh`, und auf `resize`/`orientationchange` wird reagiert.
  - Kein Springen, wenn die Safari-Leisten ein- oder ausfahren.
  - Kein Seiten-Scrollen, kein Gummiband und kein Pull-to-Refresh (`overscroll-behavior: none`).
- Der Desktop-Aufbau bleibt pixelgleich, außer wo eine Änderung beiden zugutekommt. Solche Änderungen nennt der Entwickler im Bericht.

### 3.3 Touch-Bedienung
- Keine Information darf nur per Hover erreichbar sein. Hover-Stile stehen unter `@media (hover: hover)`, damit auf Touch-Geräten kein Hover „kleben“ bleibt.
- Ein Tipp auf einen Hotspot wirkt wie ein Klick. Das Hotspot-Schild erscheint dabei kurz als Rückmeldung.
- **Gewählter Gegenstand:**
  - Er folgt keinem Zeiger. Stattdessen erscheint ein deutlicher Zustand „In der Hand: …“ mit Ablegen-Knopf.
  - Ein Tipp auf einen Hotspot benutzt den Gegenstand.
  - Abgelegt wird per Tipp auf den gewählten Gegenstand oder per Ablegen-Knopf.
  - Rechtsklick und Esc bleiben am Desktop.
- **Gesten in Rätseln** (Drehscheiben, Regler, Rosette, Zuordnen, Kette, Sicherungsfeld, Beweiswand) funktionieren mit dem Finger: Pointer Events, `setPointerCapture`, `touch-action` passend. Dazu gibt es eine Tipp-Alternative zu jedem Ziehen.
- **Kein unbeabsichtigtes Browserverhalten:**
  - kein Doppeltipp-Zoom (`touch-action: manipulation`)
  - kein Kontextmenü oder iOS-Callout bei langem Druck auf Bilder und Knöpfe
  - keine Textmarkierung außerhalb von Dokumenten
  - kein Ziehen von Bildern
- `user-scalable=no` wird **nicht** gesetzt (Barrierefreiheit). Zoomt jemand mit zwei Fingern, darf nichts kaputtgehen.
- **Eingaben:** Auf Touch-Geräten öffnet sich keine System-Tastatur, wo eine Bildschirm-Tastatur des Spiels genügt (Werte-Panel, Alnum-Tür). Wo die System-Tastatur nötig ist, bleibt das Feld sichtbar (`visualViewport`).
- **Texte, die Maus oder Tastatur voraussetzen,** bekommen Touch-Fassungen als neue **stumme** UI-Texte in `texte.json`, z. B. „Tippe auf eine Stelle im Raum.“. Betroffen sind `UI_BENUTZEN_HINWEIS`, `UI_ABLEGEN_HINWEIS`, `UI_WEITER_ZEILE`, `UI_WEITER_ZEILE_DIALOG`. Die Tastaturzeile `UI_TASTEN` erscheint nur, wenn eine Tastatur benutzt wurde.
  - Vor jeder Textänderung prüfen, ob der Text vertont ist (`untertitel.json`, `media/audio/manifest.json`). Vertonte Texte nicht ändern, sondern melden.
  - Änderungen in docs/10, Abschnitt 11 eintragen.

### 3.4 Browser, Ton, Vollbild, Leistung
- **Ton:**
  - Auf iOS wird Audio beim ersten Tipp entsperrt.
  - Bei `visibilitychange`/`pagehide` (App-Wechsel, Sperrbildschirm) halten Ton, Spielzeit und Sequenzen an und laufen danach exakt weiter. Dafür die bestehende Pausenuhr nutzen.
- **Vollbild:**
  - Wo die Fullscreen API existiert, gibt es einen Knopf „Vollbild“ im Menü: am Desktop und in Android-Browsern.
  - **Nicht in Safari auf iPhone und iPad** (geändert in Schleife 17, Befunde 92 und 93). Auf dem iPad verschob das Vollbild die Bühne, ein Wisch beendete es, und der Schließen-Knopf des Systems lag über der Spielleiste. Dort steht stattdessen der Hinweis „Zum Home-Bildschirm“ (`UI_HOMESCREEN_HINWEIS`) in Menü und Einstellungen.
  - Für das iPhone gibt es ein Web-App-Manifest (`display: fullscreen`, `orientation: any`; Tablet hoch ist voll spielbar, Telefon hoch zeigt ohnehin den Dreh-Hinweis. Geändert in Mobil-Feedbackschleife 1, Befund 91; vorher `landscape`) mit `apple-mobile-web-app-capable` und `apple-touch-icon`. Die Icons werden nur aus dem vorhandenen Logo abgeleitet, und zwar nach `spiel/assets/`.
- **Alte Browser** (Schleife 17, Befund 105): Wer das Spiel nicht ausführen kann (vor Safari 16, Chrome/Edge 117, Firefox 121), sieht eine Meldung statt einer leeren Seite.
- **Leistung:**
  - Raumwechsel auf einem Mittelklasse-Telefon (Playwright, CPU-Drosselung 4×, „Fast 4G“) brauchen höchstens 3 s, bis man bedienen kann.
  - Nur der nächste Raum wird vorgeladen.
  - Kleinere Bildfassungen für Telefone sind erlaubt, wenn die Messung sie nötig macht. Sie werden nur in `spiel/assets/` erzeugt (über `werkzeuge/assets_bauen.py`). Grundbild und Varianten bleiben dabei paarweise pixelgleich (verlustfrei), damit der Wechsel unsichtbar bleibt.
- Animationen bleiben flüssig: keine teuren Filter auf großen Flächen während Bewegungen.

### 3.5 Unverändert
- Spiellogik, Rätsel, vertonte Texte und Vertonung.
- Bilder in `media/` und Hotspot-Koordinaten. **Nichts in `media/` schreiben oder löschen.**
- Die Gestaltungsregeln aus docs/13 gelten weiter: keine Seitenstriche, keine Karten in Karten, ein Blickfang je Ansicht, Radius- und Typo-Staffel.
- Barrierefreiheit mindestens wie heute: Fokusführung bei Tastatur (auch iPad mit Tastatur), Kontraste, Fokusfalle, große Schrift, reduzierte Bewegung.

## 4. Prüfung

- **Playwright mit Geräteemulation** (`isMobile`, `hasTouch`, passender `deviceScaleFactor`, Bedienung per `tap`) für alle Größen aus Abschnitt 2:
  - alle 55 Ansichten (seit Mobil-Feedbackschleife 1 mit Raum 4) als Fotos nach `testausgabe/mobil/<gerät>/`;
  - alle Prüfungen aus `ui_pruefungen.js`, dazu neue Prüfungen:
    - effektive Schriftgröße
    - effektive Zielgröße und Abstand
    - Hotspot-Trefferflächen ohne Überlappung
    - keine reine Hover-Information
    - kein Seiten-Scrollen
    - Elemente innerhalb der sicheren Bereiche (für Tests simulierbar über eine CSS-Variable als Ersatz für `env()`)
  - zusätzlich ein vollständiger Durchlauf (`durchspielen.js`) per Touch auf einem Telefon quer und einem Tablet hoch;
  - Gegenprobe-Fälle für jede neue Prüfung.
- **Echter Safari im iOS-Simulator** (`xcrun simctl`):
  - Geräte „iPhone 17“ und „iPad Pro 13-inch (M5)“. Die Geräte „NotenApp Import iPhone“ und „iPad Screenshots“ gehören dem Nutzer und werden **nicht** benutzt.
  - Der Simulator erreicht den Server unter http://127.0.0.1:8123/spiel/.
  - Bildschirmfotos quer und hoch, Ton-Entsperrung, Safari-Leisten, sichere Bereiche.
  - Simulatoren danach wieder herunterfahren.
- Am Ende grün: `npm test`, `npm run test:e2e`, `npm run test:gegenprobe`, `npm run test:ui` (Desktop unverändert 0 Befunde) und ein neues Skript `npm run test:mobil`.

## 5. Abnahme

- Auf allen Zielgeräten aus Abschnitt 2 ist das Spiel per Touch vollständig durchspielbar, ohne Hover, Rechtsklick oder Tastatur.
- Alle effektiven Größen aus 3.1 sind eingehalten und werden automatisch geprüft.
- Kein Bedienelement liegt unter Notch, Dynamic Island oder Home-Balken. Nichts springt, wenn die Browserleisten ein- oder ausfahren.
- Telefon hoch zeigt den gestalteten Dreh-Hinweis, Tablet hoch einen eigenen, vollständigen Aufbau.
- Desktop unverändert, alle bestehenden Tests grün.
- docs/07 (Aufbau je Geräteklasse), docs/10 (Technik, Tests, Textänderungen) und `design/styleguide.html` sind nachgezogen.

## 5a. Stand der Umsetzung (10.12.2026)

- Umgesetzt laut docs/10 §13 und docs/07 §8.12. Feedbackschleife 16 (docs/11): Befunde 82–91 alle behoben.
- Vertonte Hanne-Zeilen mit „Maus“/„Klick“ sind geräteneutral neu vertont (docs/10 §11).
- Ladezeit: Raum 1–5 bei Fast 4G und CPU 4× zwischen 0,57 und 2,10 s. Raum 4 misst seit der Korrektur das erste sichtbare Bild (Sequenzbild, 1,74 s); das verdeckte Szenenbild folgt nach etwa 3,5 s, wird aber erst nach der Intro gebraucht.
- Nicht mehr geprüft: Mobil-Ansichten und Touch-Durchläufe nach den letzten Korrekturen (Nutzerwunsch). Desktop, Logik, E2E und Gegenprobe sind grün.

## 5b. Stand nach Schleife 17 (14.12.2026)

- Auslöser: Meldung des Nutzers, das Spiel laufe in Safari auf dem iPad nicht und „skippe“ schnell durch.
- Befunde 92 bis 120 aus echtem Safari im iOS-Simulator. Änderungen, Prüfungen und Ergebnisse stehen in docs/10 §13.2 (Ton) und §13.6, das Protokoll in docs/11.
- Offen: 102 (sehr schnelle Doppeltipps, vermutlich Werkzeug), 104 (`?test=1` ist auch auf der veröffentlichten Seite aktiv), 106 (leere Fläche unten im Tablet-Hochformat). 104 und 106 entscheidet der Nutzer.
- Nicht geprüft: echtes Gerät, ältere iOS-Versionen, hörbarer Ton, iPad mini und iPad (A16) per Finger.

## 6. Quellen

- W3C, WCAG 2.2, Zielgröße minimal (2.5.8): https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- W3C, WCAG 2.2, Zielgröße erweitert (2.5.5): https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html
- Apple Human Interface Guidelines, Accessibility (Mindestgröße 44 × 44 pt): https://developer.apple.com/design/human-interface-guidelines/accessibility
- MDN, `env()` und sichere Bereiche: https://developer.mozilla.org/en-US/docs/Web/CSS/env
- MDN, `touch-action`: https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action
- MDN, Visual Viewport API: https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport
- web.dev, neue Viewport-Einheiten (`dvh`, `svh`): https://web.dev/blog/viewport-units
