# Prompt-Serie: Neues Escape Game im gleichen Stil

Zuerst den Startprompt schicken, danach die Schritt-Prompts einzeln. Nach jedem Schritt das Ergebnis prüfen und erst dann den nächsten Schritt schicken. `[…]` ersetzt du durch dein Thema.

---

## Startprompt

> Das Ziel ist ein digitaler Escape Room. Der Spieler klärt einen spannenden Kriminalfall auf: Er löst Rätsel, kombiniert Hinweise und denkt logisch. Thema: [Ort/Thema].
>
> Dafür brauchen wir eine spannende, schlüssige, in sich geschlossene Storyline und passende, abwechslungsreiche Rätsel. Alle Bilder generiere nicht du: Du schreibst die Bild-Prompts, ich rendere sie. Alle Spieltexte vertonst du lokal mit Qwen3-TTS auf Deutsch.
>
> Ergebnis: eine voll funktionsfähige, interaktive, ansprechende Webseite, die veröffentlicht werden kann. Sie läuft am Desktop, am Tablet (quer und hoch) und am Smartphone (quer). Das Spiel hat 4–5 Räume, die nacheinander kommen und genau in die Storyline passen.
>
> **Vorgehen:**
> - Führe nur den Schritt aus, den ich dir ausdrücklich erteile. Beginne nicht selbst mit dem nächsten.
> - Dokumentiere Ergebnisse und Entscheidungen in `docs/NN_name.md`, alle Entscheidungen zusätzlich in `docs/00_projektentscheidungen.md`.
> - Baue auf den vorherigen Schritten auf.
> - Prüfe und verbessere deine Arbeit selbst. Bei Umsetzung und Tests arbeitest du mit zwei Agenten: Der Entwickler baut, der Feedback-Agent prüft unabhängig und meldet nummerierte Befunde (blockierend/wichtig/klein). Das wiederholt sich bis „KEINE EINWÄNDE“, höchstens 15 Runden.
> - Fasse nach jedem Schritt zusammen und warte dann auf meinen nächsten Auftrag.
> - Bei Unklarheiten frag nach.
>
> Hast du alles verstanden?

---

## Stil-Bausteine (in Schritt 3 einsetzen)

**UI-STIL**
> Dunkler Nachtblau-Grund (#0B1324/#14213D). Kräftige Akzente: Gelb #FFB020 (Primär), Grün #3DCC7A (richtig), Rot #E5533D (falsch), Türkis #2EC4C9 (Begleitfigur), Violett #9B7BFF (Beweise). Schrift Nunito 700–900. Dicke runde 3D-Knöpfe mit dunklerer Unterkante, die beim Klick eindrückt. Pro Ansicht eine Fläche und eine gelbe Primäraktion. Fortschritt als Pfad aus runden Stationen, Feedback-Band von unten, Begleitfigur mit Sprechblase, kurze Sätze. Keine weichen Schatten, keine Seitenstriche, keine Karten in Karten, keine Emoji-Icons, keine KI-typische Optik.

**BILD-STIL**
> Premium 2D illustrated detective adventure, friendly rounded geometric character language. Crisp rounded contours, clean cel shading with 3 tones per material, no outlines. Warm amber key light, cool navy/teal shadows. Palette: navy #14213D, teal #2EC4C9, amber #FFB020, brick red, cream #F7F1E3, muted violet. Matte, dimensional 2D. Adult stylized characters with expressive oval eyes. No 3D render, no photorealism, no text in image.

---

## Schritt 1: Storyline und Spielkonzept
> Führe Schritt 1 aus:
> - Entwickle den Fall: Handlung, Figuren, Schauplätze, Motiv und Auflösung.
> - Plane eine Begleitfigur, die per Telefon in 3 Stufen Hinweise gibt.
> - Lege die 4–5 Räume und ihre Rolle in der Geschichte fest. Das Finale ist eine Konfrontation, in der Lügen mit Beweisen widerlegt werden.
> - Beschreibe Spielablauf und Mechaniken: Fallpfad, Hotspots, Inventar, Fallakte, Wertung. Keine Leben, kein Zeitdruck.
> - Prüfe alles auf Logikfehler und Widersprüche.

## Schritt 2: Rätsel und Inhalte
> Führe Schritt 2 aus:
> - Entwickle pro Raum 4–6 abwechslungsreiche Rätsel, die mit der Story verknüpft sind. Lege dazu Gegenstände, Beweise, Hinweise, Lösungswege, Lösungen und 3 Hinweisstufen fest.
> - Schreib alle Texte als Textbuch mit IDs (`ID · SPRECHER · Text`). Formuliere geräteneutral: „wähl“, „untersuch“, nie „klick“ oder „Maus“.
> - Simuliere den ganzen Spielablauf als Erstspieler. Schreib ein Prüfskript, das jede Lösung nachrechnet.

## Schritt 3: Design und Medien
> Führe Schritt 3 aus:
> - **Design:** UI-Konzept und Design-System nach [UI-STIL]. Tokens für Farbe, Schrift (6 Stufen), Radien, Abstände und Bewegung, dazu ein Styleguide als HTML. Kontrast mindestens 4,5:1 und eine Option für große Schrift.
> - **Bilder:** Schreib einen Prompt pro Bild: [BILD-STIL] + Motiv. Dazu gehören Räume (16:9), Figuren (freigestellt), Gegenstände, Dokumente und Zwischensequenzen. Ich rendere die Bilder. Für jeden Gegenstand, den man aufnimmt, schreib zusätzlich einen Prompt für eine exakte Kopie des Raumbilds ohne diesen Gegenstand.
> - **Ton:** Vertone das Textbuch lokal mit Qwen3-TTS auf Deutsch. Jede Figur bekommt eine Referenzstimme, die Zeilen werden per Stimmklon erzeugt. Whisper prüft das Ergebnis. Ausgabe als MP3 mit Manifest.

## Schritt 4: Technische Umsetzung
> Führe Schritt 4 aus:
> - Wähle Architektur und Technik. Empfohlen: HTML/CSS/JS ohne Framework, eine 1280×720-Bühne, die Daten als JSON.
> - Setz die Oberfläche, die Mechaniken und die Rätsellogik um. Binde Bilder und Ton ein.
> - Inventar, Hinweissystem und Speicherstand gehören dazu.
> - Smartphone und Tablet:
>   - Texte mindestens 14 px, Tippziele mindestens 44 px, Safe Areas beachten.
>   - Touch statt Hover, ein eigenes Tastenfeld statt der Systemtastatur.
>   - Am Telefon im Hochformat erscheint „Bitte quer halten“.
> - Plane die Veröffentlichung als statische Webseite mit ein.

## Schritt 5: Testen und Verbessern
> Führe Schritt 5 aus, mit Entwickler- und Feedback-Agent:
> - Tests:
>   - Logiktests;
>   - ein automatischer Komplettdurchlauf am Desktop und per Touch;
>   - Bildschirmfotos aller Ansichten auf Desktop, Tablet und Telefon mit Prüfungen auf Kontrast, Überlappung, Zielgrößen und Scrollen;
>   - eine Gegenprobe, die absichtlich Fehler einbaut.
> - Raumwechsel unter 3 s.
> - Überarbeite die Oberfläche, bis nichts mehr KI-generisch wirkt.
> - Nach jeder Verbesserung laufen alle Tests erneut.

## Schritt 6: Veröffentlichung
> Führe Schritt 6 aus:
> - Optimiere für den Betrieb.
> - Räume den Ordner auf: Testausgaben, Rohdaten und alte Archive kommen weg. Zeig mir vorher die Liste.
> - Vervollständige die Projektdokumentation.
> - Schreib eine README mit lokalem Start, Tests, Veröffentlichung und Lizenzen.
> - Mach eine abschließende Qualitätskontrolle mit allen Tests.
