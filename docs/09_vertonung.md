# Schritt 3c – Vertonung mit Qwen3-TTS

Bezieht sich auf: [05_texte_dialoge.md](05_texte_dialoge.md) (Textbuch), Ergebnis: `media/audio/`

---

## 1. Werkzeuge

| Zweck | Modell / Werkzeug | Lizenz |
|---|---|---|
| Stimmen entwerfen | `mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit` (Stimme aus Textbeschreibung) | Apache 2.0 |
| Zeilen sprechen | `mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16` (Stimmklon aus Referenzaufnahme) | Apache 2.0 |
| Automatische Hörprüfung | `mlx-community/whisper-large-v3-turbo` (Spracherkennung), Tokenizer aus `openai/whisper-large-v3-turbo` | MIT |
| Laufzeit | `mlx-audio` auf Apple Silicon, Python 3.12 in `tts/.venv` (per `uv`) | MIT |
| Nachbearbeitung | `ffmpeg` (Stille kürzen, Lautheit, MP3) | LGPL/GPL (nur Werkzeug, nicht ausgeliefert) |

Alles läuft lokal. Es werden keine Texte an externe Dienste geschickt.

## 2. Ablauf

```
05_texte_dialoge.md
   │  texte_vorbereiten.py   Sprechfassung: Zahlen, Uhrzeiten, Abkürzungen ausschreiben
   ▼
tts/texte.json  (356 Zeilen)
   │  stimmen_entwerfen.py   je Figur 3 Kandidaten aus stimmen.json, Whisper wählt den verständlichsten
   ▼
media/audio/stimmen/<KÜRZEL>.wav + auswahl.json
   │  vertonen.py            jede Zeile mit der Referenzstimme klonen, Whisper prüft, bis zu 3 Versuche
   ▼
media/audio/sprache/<ID>.mp3 + media/audio/manifest.json
```

**Warum zwei Modelle?** VoiceDesign erzeugt bei jedem Aufruf eine leicht andere Stimme. Würde man jede Zeile damit sprechen, klänge Hanne in jeder Zeile etwas anders. Deshalb entsteht pro Figur einmal eine Referenzstimme, und alle Zeilen werden mit dem Base-Modell aus dieser Referenz geklont. So bleibt jede Figur im ganzen Spiel gleich.

## 3. Sprechfassung (texte_vorbereiten.py)

Das Textbuch bleibt die einzige Quelle. Für die Sprachausgabe wird es automatisch umgeformt:

| Regel | Beispiel |
|---|---|
| Uhrzeiten | 22:12 → „zweiundzwanzig Uhr zwölf“ · 17 Uhr 05 → „siebzehn Uhr fünf“ |
| Daten | 3. Mai 1938 → „dritten Mai neunzehnhundertachtunddreißig“ |
| Jahreszahlen (1100–2099) | 2015 → „zweitausendfünfzehn“ |
| Codes und Nummern mit führender Null oder ab 5 Stellen | 0347 → „null drei vier sieben“ |
| Abkürzungen | LKA → „El-Ka-A“, RFA → „Er-Eff-A“, ApS → „Ah-Peh-Ess“, G-07 → „Geh null sieben“ |
| Namen | Albers & Wolff → „Albers und Wolff“, København → „Kopenhagen“ |
| Satzzeichen | Anführungszeichen und Sternchen entfernt, Regieanweisungen in eigenes Feld |

Einzelne Hinweistexte haben eine eigene Sprechfassung (`SPRECH_OVERRIDES`), wo eine wörtliche Lesung missverständlich wäre.

Die **Untertitel** zeigen immer den Originaltext aus dem Textbuch, nicht die Sprechfassung.

## 4. Stimmen

Die Beschreibungen stehen in `tts/stimmen.json` (englisch, weil das Modell so am genauesten reagiert). Jede Figur spricht einen eigenen deutschen Referenzsatz, der zu ihr passt.

**Ergebnis des Stimmentwurfs (07.12.2026)** – je Figur 3 Kandidaten, gewählt nach Stimmlage, Verständlichkeit und Sprechtempo:

| Figur | Gewählt | Stimmlage (F0) | WER | Anmerkung |
|---|---|---|---|---|
| Erzähler (ERZ) | `ERZ_kandidat1.wav` | 84 Hz | 0.00 |  |
| Hanne Voss (HAN) | `HAN_kandidat2.wav` | 179 Hz | 0.08 | Abweichung nur „woll'n“ → „wollen“ (Schreibweise). |
| Bernd Kowalski (BER) | `BER_kandidat3.wav` | 109 Hz | 0.00 |  |
| Viktor Wolff (WOL) | `WOL_kandidat3.wav` | 137 Hz | 0.00 | Automatisch gewählt war Kandidat 1 (208 Hz, zu hoch für die Rolle), deshalb Kandidat 3. |
| Jonas Albers (JON) | `JON_kandidat3.wav` | 116 Hz | 0.00 |  |
| Elif Demir (ELI) | `ELI_kandidat2.wav` | 222 Hz | 0.00 | Automatisch gewählt war Kandidat 1 (300 Hz, zu hoch für einen Mezzosopran), deshalb Kandidat 2. Seitdem prüft der Entwurf die Stimmlage selbst. |
| Dr. Miriam Sander (SAN) | `SAN_kandidat3.wav` | 178 Hz | 0.00 |  |
| Konrad Albers (KON) | `KON_kandidat2.wav` | 137 Hz | 0.00 |  |

Die nicht gewählten Kandidaten bleiben in `media/audio/stimmen/` liegen. **Bitte reinhören.** Wenn eine Figur nicht passt, reicht `stimme_waehlen.py` (siehe Abschnitt 6).


## 5. Qualitätsprüfung

- **Verständlichkeit:** Whisper schreibt jede erzeugte Zeile mit. Die Wortfehlerrate (WER) gegenüber der Sprechfassung muss ≤ 0,15 sein. Sonst wird mit einem anderen Zufallswert neu erzeugt (bis zu 3 Versuche). Der beste Versuch bleibt.
- **Lange Zeilen:** Zeilen über 280 Zeichen werden an Satzgrenzen geteilt, einzeln gesprochen und mit 0,28 s Pause zusammengesetzt. Das verhindert, dass die Stimme bei langen Texten abdriftet.
- **Stimmlage:** `stimmlage.py` misst die Grundfrequenz jedes Kandidaten und prüft, ob sie zur Figur passt (Männer ca. 75–165 Hz, Frauen ca. 145–270 Hz).
- **Lautheit:** Alle Dateien auf −16 LUFS (True Peak −1,5 dB) normalisiert, damit keine Figur lauter ist als eine andere.
- **Markierung:** Zeilen, die nach 3 Versuchen noch über der Grenze liegen, stehen im Manifest mit `"pruefen": true`.

### Ergebnis der Vertonung (07.12.2026)

| Kennzahl | Wert |
|---|---|
| Zeilen | 356 von 356 vertont (354 am 07.12., `H_GEN_ROOMDONE` am 08.12. und `H_GEN_ROOMDONE_ALL` am 09.12.2026 ergänzt) |
| Gesamtdauer | 43,3 min (Median 5,8 s je Zeile, längste: `R3_SPICK` mit 36,4 s) |
| Dateigröße | 21 MB (`media/audio/sprache/`) |
| Versuche | 324 Zeilen im 1. Versuch, 7 im 2., 23 im 3. |
| WER | 251 Zeilen fehlerfrei, 82 bis 0,15, 21 darüber, Mittelwert 0,033 |

| Figur | Zeilen | Dauer |
|---|---|---|
| Hanne Voss (HAN) | 152 | 15,6 min |
| Erzähler (ERZ) | 145 | 18,3 min |
| Dr. Miriam Sander (SAN) | 20 | 2,5 min |
| Bernd Kowalski (BER) | 11 | 2,1 min |
| Konrad Albers (KON) | 10 | 1,9 min |
| Elif Demir (ELI) | 6 | 1,7 min |
| Jonas Albers (JON) | 5 | 0,7 min |
| Viktor Wolff (WOL) | 5 | 0,4 min |

**Die 21 markierten Zeilen wurden einzeln geprüft.** Erkannter Text und Sprechfassung wurden verglichen. In allen Fällen ist der Inhalt vollständig gesprochen. Whisper schreibt nur anders:

- Ziffern statt Zahlwörtern: „5102“ statt „fünf, eins, null, zwei“, „17.52 Uhr“.
- Abkürzungen als Buchstaben: „APS“, „G07“, „CWR“.
- Zusammen- oder Getrenntschreibung: „Lundkunst“, „nochmal“, „Detektiv-Trick“.
- Lautschrift einzelner Buchstaben: „Wau“ für „Vau“.

Inhaltliche Abweichungen gibt es nur zwei, beide unkritisch: „hab“ wurde als „habe“ erkannt (`R5_C6_OK_03`) und „Benutz“ als „Benutzt“ (`H_R4P2_3`). Neu vertont wurde deshalb nichts. Im Manifest steht bei diesen Zeilen `"pruefen": false` mit einem `pruefvermerk`.

**Sprechtempo:** Der Median liegt bei 16,1 Zeichen/s. Nur zwei Zeilen fallen deutlich heraus, beide gewollt: die diktierte Ziffernfolge `H_R3T_3` und Wolffs stockendes „Nein. Ich … nein.“ (`R5_C6_OK_02`).

**Grenzen der automatischen Prüfung:** Whisper prüft Verständlichkeit, nicht Betonung oder Gefühl. Ein Probehören der Schlüsselszenen (Prolog, Konfrontation `R5_C*`, Geständnis, Epilog) ist trotzdem sinnvoll. Einzelne Zeilen lassen sich mit `vertonen.py --nur ID --neu` neu erzeugen, dabei entsteht eine neue Zufallsvariante.

**Nachvertonung (08.12.2026):** `END_3` wurde nach einer Textänderung in docs/05 neu erzeugt („Drei Sterne: Legende der Mordkommission. Ein Fall wie aus dem Lehrbuch.“). Ergebnis: 5,2 s, WER 0,00 im 1. Versuch, Lautheit wie die übrigen Bewertungszeilen. Gesamtzahl unverändert 354.

**Nachvertonung (08.12.2026, „Korrigiere alles“):**

- `H_GEN_ROOMDONE` (Hanne, neu, 8,1 s, WER 0,00): ersetzt den bisher stummen Text `UI_HANNE_RAUM_GELOEST` für wieder betretene, gelöste Räume. Damit sind es 355 Zeilen.
- `R5_C6_OK_03` und `H_R4P2_3`: Mit dem alten Wortlaut lieferten je drei weitere Versuche wieder „habe“ bzw. „Benutzt“; die Erkennung gleicht „hab“ an und hört bei „Benutz die“ ein t. Der Wortlaut wurde deshalb in docs/05 leicht geändert: „Ich habe mit niemandem gesprochen.“ (WER 0,00) und „Leg die Gästekarte G-07 auf den Kartenleser.“ (passt zu docs/04 „auf den Kartenleser legen“; Rest-WER 0,22 nur durch die Schreibweise „G07“, manuell geprüft). Damit ist keine Zeile mehr mit inhaltlicher Abweichung im Manifest.
- `H_GEN_ROOMDONE_ALL` (Hanne, neu, 09.12.2026, 5,9 s, WER 0,00): Variante für wieder betretene Räume, in denen alle Extras gefunden sind (Feedbackschleife 8, Befund 31). Damit sind es 356 Zeilen.

`tts/roh/` (142 MB, alle Rohversuche) wurde vor der Veröffentlichung am 10.12.2026 entfernt; `vertonen.py` legt den Ordner bei Bedarf neu an.

## 6. Neu erzeugen und ändern

Alle Befehle im Ordner `tts/`:

```bash
# Textbuch geändert → Sprechfassung neu erzeugen, dann nur geänderte oder neue Zeilen vertonen
.venv/bin/python texte_vorbereiten.py
.venv/bin/python vertonen.py --nur R1_INTRO_01 R1_INTRO_02 --neu

# Eine Figur klingt nicht passend → anderen Kandidaten wählen und ihre Zeilen neu vertonen
.venv/bin/python stimme_waehlen.py SAN 2
.venv/bin/python vertonen.py --sprecher SAN --neu

# Ganz neue Stimme → Beschreibung in stimmen.json ändern, neu entwerfen, neu vertonen
.venv/bin/python stimmen_entwerfen.py --nur SAN --kandidaten 4
.venv/bin/python vertonen.py --sprecher SAN --neu

# Stimmlage aller Kandidaten prüfen
.venv/bin/python stimmlage.py
```

`vertonen.py` überspringt fertige Zeilen und kann jederzeit abgebrochen und fortgesetzt werden.

## 7. Dateien

| Pfad | Inhalt |
|---|---|
| `tts/texte_vorbereiten.py` | Textbuch → Sprechfassung |
| `tts/stimmen.json` | Stimmbeschreibungen und Referenzsätze |
| `tts/gemeinsam.py` | Pfade, Modelle, Prüf- und Audiohilfen |
| `tts/stimmen_entwerfen.py` | Referenzstimmen entwerfen |
| `tts/stimme_waehlen.py` | anderen Kandidaten als Referenz wählen |
| `tts/stimmlage.py` | Stimmlage messen |
| `tts/vertonen.py` | alle Zeilen vertonen |
| `tts/roh/` | Rohaufnahmen (WAV) aller Versuche; entsteht beim Vertonen, nicht Teil der Veröffentlichung |
| `media/audio/stimmen/` | Kandidaten, Referenzstimmen, `auswahl.json` |
| `media/audio/sprache/<ID>.mp3` | fertige Sprachdateien fürs Spiel |
| `media/audio/manifest.json` | je Zeile: Datei, Sprecher, Dauer, Untertitel, WER, Prüfvermerk |
