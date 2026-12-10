# Projektentscheidungen – Digitaler Krimi-Escape-Room

Stand: 07.12.2026

## Rahmen
| Thema | Entscheidung |
|---|---|
| Genre | Kriminalfall-Escape-Room |
| Zielgruppe | Erwachsene |
| Spieldauer | 45–60 Minuten |
| Räume | 4–5 separate, aufeinanderfolgende Räume |
| Zeit / Epoche | Gegenwart (Schauplatz wird in Schritt 1 festgelegt) |
| Sprache | Deutsch |
| Plattform | Desktop-Browser (Computer) |
| Hosting | Statische Webseite für Vercel oder GitHub Pages |

## Medien
| Thema | Entscheidung |
|---|---|
| Bilder | Claude schreibt die Bild-Prompts, der Nutzer erzeugt die Bilder mit einem eigenen Bildmodell |
| Vertonung | Qwen TTS, lokal installiert, Deutsch; Claude erzeugt die Audiodateien |
| UI-Design | Eigene Gestaltungsprinzipien (freundlich, rund, spielerisch, docs/07 und docs/13). Mobbin war nicht nutzbar (Schnittstelle nur mit bezahltem Tarif), daher öffentliche Quellen zu allgemeinen UI-Grundsätzen |

## Entscheidungen aus Schritt 1 (Storyline und Spielkonzept)
| Thema | Entscheidung |
|---|---|
| Titel | „Der letzte Zuschlag – Ein Kriminalfall in der Speicherstadt“ |
| Schauplatz | Fiktives Auktionshaus „Albers & Wolff“ in der Hamburger Speicherstadt, eine Sturmnacht im Dezember |
| Fall | Mord am Auktionator Konrad Albers. Täterin: Gutachterin Dr. Miriam Sander (Vertuschung eines Kunstfälschungsbetrugs) |
| Räume | 1 Büro → 2 Restaurierungswerkstatt → 3 Archiv → 4 Sicherheitszentrale → 5 Auktionssaal (Finale) |
| Escape-Rahmen | „Tresormodus“ mit Codes, die als Eselsbrücken in Konrads Notizbuch stehen. Frist: 09:00 Uhr |
| Perspektive | Ich-Perspektive, Point-and-Click mit illustrierten Standbildern |
| Ansprache | Erzählung und Partnerin „du“, Verdächtige „Sie“. Spielfigur ohne Namen und Geschlecht. |
| Hinweissystem | Partnerin KHK Hanne Voss per Telefon, 3 Stufen pro Rätsel |
| Scheitern | Kein Game Over, kein harter Countdown. Bewertung über Spürsinn-Punkte und Sterne. |
| Finale | Beweiswand (Täter, Motiv, Waffe, Zeit), danach Konfrontation durch Vorlegen von Beweisen |

Details: [01_storyline.md](01_storyline.md), [02_spielkonzept.md](02_spielkonzept.md), [03_logikpruefung.md](03_logikpruefung.md)

## Entscheidungen aus Schritt 2 (Rätsel und Spielinhalte)
| Thema | Entscheidung |
|---|---|
| Umfang | 18 Pflichträtsel, 4 Türcodes, 6 optionale Funde, ca. 355 Textzeilen mit IDs (davon rund 340 zu vertonen) |
| Türcodes | Werkstatt 5102 · Archiv TI1921 · Zentrale 116243 · Saal 11/16 |
| Türsperre | Ein Code wird erst angenommen, wenn alle Pflichtspuren des Raums gefunden sind. Verhindert das Überspringen der Geschichte. |
| Räume | Bleiben nach dem Lösen über den Fallpfad betretbar |
| Vertonung | Alle Erzähl-, Dialog- und Hinweistexte sowie vorgelesene Dokumente (Notizbuch, E-Mail, Laborbuch, Spickzettel). Datentabellen und Bedienelemente nur als Text. |
| Sprecher | 8 Stimmen: Erzähler*in, Hanne, Bernd, Wolff, Jonas, Elif, Sander, Konrad |
| Dateinamen Audio | Text-ID = Dateiname (z. B. `R1_INTRO_01`) |
| Punkte | max. 2.600 (2.300 ohne optionale Funde). Ränge: Legende der Mordkommission / Scharfer Blick / Spürnase |
| Qualitätssicherung | Prüfskript `docs/pruefskripte/raetsel_pruefung.py` belegt Korrektheit und Eindeutigkeit der rechnerischen Rätsel |

Details: [04_raetseldesign.md](04_raetseldesign.md), [05_texte_dialoge.md](05_texte_dialoge.md), [06_spieldurchlauf_simulation.md](06_spieldurchlauf_simulation.md)

## Entscheidungen aus Schritt 3 (Design und Medien)
| Thema | Entscheidung |
|---|---|
| Designquellen | Mobbin lehnte jede Anfrage ab (bezahlter Tarif nötig). Auf Wunsch des Nutzers: öffentlich dokumentierte, allgemeine Gestaltungsgrundsätze für spielerische Apps, Quellen in 07 |
| Leitidee | Spielerische App-Mechanik (3D-Knöpfe, Pfad, Feedback-Leiste, Begleitfigur, runde Schrift) auf nächtlichem Krimi-Grund (Nachtblau statt Weiß) |
| Farben | Nacht #14213D, Laternen-Gelb #FFB020 (Primär), Signal-Grün #3DCC7A, Backstein-Rot #E5533D, Fleet-Türkis #2EC4C9 (Hanne), Beweis-Violett #9B7BFF (Inventar) |
| Schriften | Nunito (UI), Courier Prime (Dokumente), Caveat (Handschrift), JetBrains Mono (Daten). Alle OFL, selbst gehostet (DSGVO) |
| Icons | 24 eigene SVG-Icons + Logo, erzeugt per `design/icons_erzeugen.py`, abgelegt in `media/icons/` |
| Bildstil | „Speicherstadt Noir“: flach, geometrisch, ohne Konturen, zweistufig schattiert. Kein Text in Bildern, alle Schrift per HTML |
| Bilder | 83 Prompts für OpenAI Image 2.5 (`docs/08_bild_prompts.md`), Figuren zuerst als Referenz. Ablage `media/bilder/<ID>.png` |
| Elbkarte | Symbole der Rosette werden als SVG auf die generierte Karte gelegt, damit die Reihenfolge sicher stimmt |
| Gewalt | Der Leichnam wird nie gezeigt |
| Vertonung | Qwen3-TTS über mlx-audio (Apple Silicon). Je Figur eine entworfene Referenzstimme (VoiceDesign), alle Zeilen per Stimmklon (Base-Modell) für gleichbleibenden Klang. Automatische Prüfung jeder Zeile mit Whisper |
| Audioformat | MP3 mono, 24 kHz, 64 kbit/s, Lautheit −16 LUFS, Stille an den Rändern gekürzt |
| Stand Bilder (07.12.2026) | Alle 83 Bilder vom Nutzer erzeugt und geprüft: Dateinamen vollständig, alle 24 Freisteller mit Transparenz, kein Text im Bild, Figuren in allen Szenen wiedererkennbar. Quadrate kamen als 1254×1254 statt 1024×1024, das ist unkritisch. Die Hauptansichten von Werkstatt, Archiv und Zentrale sowie die Szenen `CS_ZW2` und `CS_GEST` sind etwas detailreicher als das Büro, wirken aber im selben Stil. Gesamtgröße 109 MB PNG: In Schritt 4 nach WebP umwandeln und verkleinern |
| Stand Vertonung (07.12.2026) | Alle 354 Zeilen vertont, 43 min, 21 MB. Die 21 auffälligen Zeilen waren nur Schreibweisen-Abweichungen der Spracherkennung, nichts neu vertont. Details in 09, Abschnitt 5 |

Details: [07_design_ui_konzept.md](07_design_ui_konzept.md), [08_bild_prompts.md](08_bild_prompts.md), [09_vertonung.md](09_vertonung.md), Vorschau [design/styleguide.html](../design/styleguide.html)

## Entscheidungen aus Schritt 4 (Technische Umsetzung)
| Thema | Entscheidung |
|---|---|
| Vorgehen | Ein Entwickler-Agent baut, ein Feedback-Agent testet und begutachtet den Code. Höchstens 15 Feedbackschleifen, Protokoll in [11_feedbackschleifen.md](11_feedbackschleifen.md) |
| Technik | Reines HTML, CSS und JavaScript (ES-Module), ohne Framework und ohne Build-Schritt zur Laufzeit. Begründung: statisches Hosting auf GitHub Pages oder Vercel ohne Konfiguration, keine Abhängigkeiten im ausgelieferten Spiel, lange wartbar |
| Ordner | `spiel/` ist das Web-Wurzelverzeichnis und wird so ausgeliefert. `werkzeuge/` enthält Skripte zur Vorbereitung (nicht ausgeliefert) |
| Medien | `werkzeuge/assets_bauen` erzeugt aus `media/` die ausgelieferten Dateien in `spiel/assets/`: Bilder als WebP (verkleinert), Audio als MP3 (kopiert), Icons, Schriften (selbst gehostet). Wiederholbar, damit neu erzeugte Bilder oder Stimmen einfach nachgezogen werden |
| Inhalte | Räume, Hotspots, Rätsel, Lösungen und Texte als Daten getrennt von der Spiellogik. Untertitel kommen aus `media/audio/manifest.json`, damit Text und Audio nie auseinanderlaufen |
| Speichern | localStorage mit Versionsnummer, automatisches Speichern nach jeder Aktion |
| Tests | Logik mit dem Node-Testrunner (`node --test`). Durchspieltest im echten Browser mit `playwright-core` und dem installierten Chrome (kein Browser-Download, nur Entwicklungsabhängigkeit) |
| Lokale Vorschau | `http://localhost:8123/spiel/` über den vorhandenen Vorschau-Server |

## Vorgehen
- Sechs Schritte (Storyline → Rätsel → Design/Medien → Implementierung → Tests → Veröffentlichung).
- Es wird nur der Schritt bearbeitet, den der Nutzer ausdrücklich beauftragt.
- Ergebnisse und Entscheidungen werden im Ordner `docs/` festgehalten.
- Nach jedem Schritt: Zusammenfassung, dann auf den nächsten Auftrag warten.
