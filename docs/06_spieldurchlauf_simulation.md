# Schritt 2c – Simulierter Spieldurchlauf und Prüfung der Lösbarkeit

Bezieht sich auf: [04_raetseldesign.md](04_raetseldesign.md), [05_texte_dialoge.md](05_texte_dialoge.md)
Prüfskript: [pruefskripte/raetsel_pruefung.py](pruefskripte/raetsel_pruefung.py)

---

## 1. Abhängigkeiten der Rätsel

```mermaid
flowchart TD
  START([Prolog]) --> R1P1[R1-P1 Tatwaffe] & R1P2[R1-P2 Tatzeit] & R1P3[R1-P3 PC-PIN] & R1P4[R1-P4 Gästekarte] & R1P5[R1-P5 Sekretär] & R1P6[R1-P6 Handy fehlt]
  R1P1 -->|Prisma im Inventar, Gravur 2015| R1T{{Tür Werkstatt 5102}}
  R1P5 -->|Notizbuch| R1T
  R1P2 & R1P3 & R1P4 & R1P6 -->|Pflichtspuren komplett| R1T
  R1T --> R2P1[R2-P1 Laborbuch] & R2P3[R2-P3 Craquelé] & R2UV[UV-Lampe einstecken]
  R2P1 -->|Messnummern 0347/0348| R2P2[R2-P2 Pigmente]
  R2P2 -->|Titanweiß 1921| R2T{{Tür Archiv TI1921}}
  R2P2 --> ELIF[Elifs Sprachnachricht]
  R2P3 & ELIF & R2UV --> R2T
  R2T --> R3P1[R3-P1 Provenienzbrief] & R3P2[R3-P2 Einlieferungen]
  R2UV -->|UV-Lampe| R3P1
  R3P2 -->|IBAN| R3P3[R3-P3 Verbindungskette]
  R3P2 -->|IBAN …116243| R3T{{Tür Zentrale 116243}}
  R3P1 & R3P3 --> R3T
  R3T --> R4P1[R4-P1 Notstrom]
  R4P1 --> R4P2[R4-P2 G-07 lesen] & R4P3[R4-P3 WLAN]
  R1P4 -->|Gästekarte G-07| R4P2
  R4P2 & R4P3 --> R4P4[R4-P4 Zeitleiste]
  R4P4 -->|Alarmprotokoll 21:44| R4T{{Tür Saal 11·16}}
  R4T --> R5P1[R5-P1 Beweiswand] --> R5P2[R5-P2 Konfrontation] --> ENDE([Epilog])
```

**Bewertung:**
- In jedem Raum lassen sich mindestens zwei Rätsel gleichzeitig angehen. R1: 6 parallel · R2: 3 parallel · R3: 2 parallel · R4: erst Notstrom, danach 2 parallel · R5 ist bewusst linear (Finale).
- Zwei Rätsel verbinden Räume über Gegenstände: Die Gästekarte aus R1 wird in R4 gebraucht, die UV-Lampe aus R2 in R3. Dazu kommen die Notizbuch-Brücken zwischen allen Räumen.
- Es gibt keine zyklischen Abhängigkeiten.

---

## 2. Durchlauf A – aufmerksame Spielerin, keine Hinweise

| Uhrzeit im Spiel | Echtzeit | Aktion | Wissen danach |
|---|---|---|---|
| Prolog | 0–3 Min. | Anruf Hanne, Bernd erklärt Tresormodus, Eselsbrücken, Streit 21:18, Alarm 22:19, Jonas 22:35 | Rahmen, erste Verdächtige |
| 23:40 | 3 Min. | R1: liest Kurzbefund, sieht Prisma (Gravur zur Wand, Foto zeigt sie vorn) | 60° / 6 cm |
| | 5 Min. | Vergleich → Prisma ✔ (R1-P1) | Mord |
| | 6 Min. | Smartwatch: Kurve bricht 22:12 ab → Eingabe 22:12 ✔ (R1-P2) | Tatzeit, Streit davor |
| | 7 Min. | Ladekabel leer ✔ (R1-P6) | Handy fehlt |
| | 8 Min. | PC: Hinweis „Mein erster Zuschlag“ → Katalogseite → 4200 ✔ (R1-P3) | E-Mail: Fälschung Los 47, Alarm 21:22 |
| | 10 Min. | Heizkörper: Lampe, dann Brieföffner → G-07 ✔ (R1-P4) | Unbekannte Gästekarte |
| | 12 Min. | Sekretär: Plakette und Elbkarte → Kirchturm, Leuchtturm, Fähre, Bake ✔ (R1-P5) | Notizbuch mit allen vier Eselsbrücken, „V.? J.?“ |
| | 14 Min. | Prisma im Inventar drehen → „2015“ → rückwärts 5102 ✔ | Tür offen |
| ZW1 | 15 Min. | Wolff: „Viertel vor neun“, weicht bei Finanzen aus | Wolff verdächtig |
| 01:00 | 16 Min. | R2: steckt UV-Lampe ein, Bleistift + Laborbuch ✔ (R2-P1) | Messungen 0347/0348, Sander lehnte Labor ab |
| | 20 Min. | RFA-Werte und Pigmentschrank → 1921 / 1802 ✔ (R2-P2) | Fälschung bewiesen, RFA-Befund |
| | 21 Min. | Elifs Sprachnachricht und Konrads Mailbox | Elif entlastet, Konrad misstraut Viktor |
| | 24 Min. | Craquelé: A echt, B/C/D künstlich ✔ (R2-P3) | Drei Fälschungen |
| | 25 Min. | Eselsbrücke „Elifs Weiß, Zeichen, Jahrgang“ → TI1921 ✔ | Tür offen |
| ZW2 | 26 Min. | Sander: „20:55 gegangen, ab 21:15 im Hotel“ | Sanders Alibi notiert |
| 02:30 | 27 Min. | R3: Provenienzbrief und Spickzettel; 20457 angeklickt, UV-Lampe → leuchtet ✔ (R3-P1) | Provenienz gefälscht |
| | 32 Min. | Verträge: Haftnotiz „Konto prüfen“ → IBAN-Abgleich → 3, 5, 7 ✔ (R3-P2) | Ein Konto, drei Bilder |
| | 35 Min. | CVR-Fax (Henrik Lund), Werkverzeichnis „Für Henrik“, Gästeliste 2022 → Kette ✔ (R3-P3) | Motiv Sander |
| | 37 Min. | „Lunds Konto, die letzten sechs“ → 116243 ✔ | Tür offen |
| ZW3 | 38 Min. | Jonas: Streit, gibt Rückkehr um 22:35 zu, hörte Konrad 20:10 mit Sander | Sander wusste Bescheid |
| 04:00 | 39 Min. | R4: Stromausfall, Bernd am Telefon, Aufkleber lesen → Kreise 1–6 = 10 A ✔ (R4-P1) | Technik läuft |
| | 42 Min. | G-07 auf Leser → Sander, kein Ausgang ✔ (R4-P2) | Gästeliste ist gelogen |
| | 45 Min. | WLAN-Zuordnung, Konrads Handy geht mit Miriams ✔ (R4-P3) | Sander bis 22:21 im Haus, hat Handy |
| | 50 Min. | Zeitleiste ✔ (R4-P4), Ausdrucke | Nur Sander ohne Alibi |
| | 52 Min. | Alarmprotokoll 21:44 → bis 09:00 = 11:16 ✔ | Saal offen |
| 05:30 | 53 Min. | Beweiswand ✔ (R5-P1) | – |
| 09:30 | 54–58 Min. | Konfrontation 1–6 ✔, Geständnis | Fall gelöst |
| Epilog | 58–60 Min. | Epilog und Bewertung | ★★★ |

**Ergebnis:** gelöst in etwa 60 Minuten, ohne Hinweise, ohne Sackgasse. ✔

---

## 3. Durchlauf B – Spieler mit typischen Fehlern

| Situation | Was passiert | Bewertung |
|---|---|---|
| Probiert in R1 sofort die Tür | `R1_DOOR_NOBOOK`. Gibt er einen Code ein, solange Pflichtspuren fehlen: `DOOR_NOT_YET`. | ✔ kein Durchschlüpfen |
| Hält die Leiter für die Tatwaffe | `R1_P1_WRONG_LEITER` erklärt 90° gegen 60°. | ✔ lehrreiche Rückmeldung |
| Gibt die PIN 1989 ein | `R1_P3_WRONG`. Nach 3 Fehlversuchen bietet Hanne einen Denkanstoß an. | ✔ |
| Probiert in R1 die Tür mit 2015 statt 5102 | `DOOR_WRONG`. Hinweis Stufe 2 erklärt „von hinten gelesen“. | ✔ |
| Will in R2 das RFA-Gerät ohne Messnummern benutzen | `R2_P2_NOID`, das Laborbuch ist erst zu entziffern. | ✔ erzwingt die richtige Reihenfolge |
| Hält Zn für Lithopone (1874) | Ergebnis bleibt 1921, weil Ti das jüngste Pigment ist. Bei 0348 hält Chromgelb nicht stand, weil kein Cr gemessen wurde. Das Prüfskript bestätigt, dass jede zulässige Deutung dasselbe Jahr ergibt. | ✔ robust |
| Lässt die UV-Lampe liegen | Ist nicht möglich: Die UV-Lampe ist Pflichtspur in R2 (`R2_TAKE_UV`). | ✔ behoben (siehe F4) |
| Wählt in R3 die Verträge 2, 6, 7 („Sander als Gutachterin“) | `R3_P2_WRONG`: „Namen kann man ändern …“ lenkt auf die IBAN. | ✔ |
| Wählt in R3 Lundgren & Søn | Falsch, denn die IBAN weicht ab. | ✔ Falle funktioniert |
| Liest die IBAN in R3 sofort ab und will in die Zentrale | Der Code wird erst angenommen, wenn alle Pflichtspuren da sind (`DOOR_NOT_YET`). | ✔ behoben (siehe F3) |
| Vergisst in R4 die Serverlüftung | `R4_P1_HOT`, neuer Versuch. | ✔ |
| Schaltet in R4 die Monitorwand ein | Überlast, Zurücksetzen. | ✔ |
| Rechnet in R4 mit 21:48 (aus dem Notizbuch) | Ergibt 11:12 → falsch. Hinweis Stufe 2 sagt ausdrücklich: „21:44, nicht 21:48“. | ✔ bewusst gesetzte Falle mit fairem Hinweis |
| Wählt Wolff an der Beweiswand | `R5_W_WOLFF` (Garage 21:05), −50 Punkte, neuer Versuch. | ✔ |
| Legt bei Behauptung 3 die Gästekarte vor | `R5_C_WRONG_xx`, −25 Punkte. Die Gästekarte wird erst bei Behauptung 5 gebraucht. | ✔ |
| Markiert bei Behauptung 6 „Unfall“ statt „Bibliotheksleiter“ | `R5_C6_WRONG_WORD`. | ✔ |

---

## 4. Lösbarkeit: Ist jede Information rechtzeitig verfügbar?

| Rätsel | Benötigte Information | Quelle | Vor dem Rätsel verfügbar? |
|---|---|---|---|
| R1-P1 | 60°, 6 cm · Profile der Gegenstände | Kurzbefund · Vergleichsdialog | ✔ |
| R1-P2 | Herzfrequenzkurve | Smartwatch | ✔ |
| R1-P3 | Bedeutung von „Zuschlag“ · 4.200 DM | Katalogseite (Wort „Zuschlag“ steht dort) · Hinweis Stufe 2 | ✔ |
| R1-P4 | Taschenlampe · Brieföffner | Start · Schreibtisch | ✔ |
| R1-P5 | Flussrichtung · Symbole | Plakette · Elbkarte (Hamburg und Nordsee beschriftet) | ✔ |
| R1-Tür | Eselsbrücke · Gravur 2015 | Notizbuch · Prisma (Inventar) | ✔ |
| R2-P1 | Bleistift · Laborbuch | Werkbank | ✔ |
| R2-P2 | Messnummern · Elemente · Pigmentdaten · Regel | R2-P1 · RFA-Gerät · Schrank · Aufkleber | ✔ |
| R2-P3 | Kriterien · Risstiefe | Karteikarte · Randnotizen | ✔ |
| R2-Tür | „Ti“ · 1921 | Pigmentschrank (Etikett „Ti“) · R2-P2 | ✔ |
| R3-P1 | Postleitzahl-Geschichte · Aufheller · UV-Lampe | Spickzettel · Vergleichsbrief · R2 | ✔ |
| R3-P2 | IBANs | Verträge · Haftnotiz | ✔ |
| R3-P3 | Henrik Lund als Direktor · „Für Henrik“ · Gästeliste 2022 | CVR-Fax · Werkverzeichnis · Ordner | ✔ |
| R3-Tür | IBAN der Lund-Firma | R3-P2 | ✔ |
| R4-P1 | Pflichtverbraucher · Ampere | 3 Aufkleber · Bernds Anruf · Sicherungsfeld | ✔ |
| R4-P2 | Gästekarte G-07 · Strom am Leser | R1 · R4-P1 | ✔ |
| R4-P3 | WLAN- und Zutrittsprotokoll | Admin-PC | ✔ |
| R4-P4 | Alle Protokolle · Aussagen | Admin-PC · Fallakte (ZW1–ZW3, Prolog) | ✔ |
| R4-Tür | 21:44 · Ende 09:00 | Alarmprotokoll · Prolog / R1 | ✔ |
| R5-P1 | Täter, Motiv, Waffe, Zeit | Fallakte | ✔ |
| R5-P2 | 5 Beweismittel · „nur Todesfall gemeldet“ | Inventar · `R4_OUTRO_02` | ✔ |

---

## 5. Sackgassen-Analyse

| Risiko | Absicherung |
|---|---|
| Ein Gegenstand wird verbraucht, bevor er gebraucht wird | Verbraucht werden nur Brieföffner und Bleistift, und zwar erst bei ihrer einzigen Verwendung. |
| Ein Beweis fehlt im Finale | Die Türsperre bis zur vollständigen Spurensicherung macht das praktisch unmöglich. Zusätzlich prüft Hanne an der Beweiswand und nennt den Raum (`R5_W_MISSING_Rx`). Alle Räume bleiben betretbar. |
| Raum wird verlassen, bevor ein Werkzeug eingesteckt ist | UV-Lampe ist Pflichtspur, Gästekarte ist Pflichtspur. |
| Spielstand wird mitten in einem Rätsel gespeichert | Wird in Schritt 4 umgesetzt: Speichern nach jeder Zustandsänderung, Teilfortschritt (z. B. erste Hälfte von R3-P1) bleibt erhalten. |
| Rätsel unlösbar wegen falscher Eingabe | Unbegrenzte Versuche, Hinweise in 3 Stufen, Stufe 3 nennt die Lösung. |

---

## 6. Ergebnisse des Prüfskripts

`python3 docs/pruefskripte/raetsel_pruefung.py` prüft alle rechnerischen Rätsel auf Korrektheit **und Eindeutigkeit**:

| Prüfung | Ergebnis |
|---|---|
| R1-P1: genau ein Gegenstand mit 60°-Kante | ✔ Kristallprisma |
| R1-P2: Tatzeit, 7 Minuten Pulsanstieg | ✔ 22:12 |
| R1-P5: Reihenfolge flussabwärts (Elbe-Kilometer) | ✔ Kirchturm → Leuchtturm → Fähre → Bake |
| R1-Tür: 2015 rückwärts | ✔ 5102 |
| R2-P2: alle zulässigen Pigmentdeutungen | ✔ 0347 = 1921, 0348 = 1802 (eindeutig) |
| R3-P2: Verträge mit gleicher IBAN | ✔ 3, 5, 7 |
| R3-Tür: letzte 6 Ziffern, IBAN-Länge DK = 18 | ✔ 116243 |
| R4-P1: alle 1.024 Schalterkombinationen | ✔ genau eine gültige Lösung (Kreise 1–6) |
| R4-P4: Status um 22:12 aus den Protokollen | ✔ genau eine Person ohne Alibi: Sander |
| R4-P4: 21:22 | ✔ nur Sander ohne Beleg |
| R4-Tür: 21:44 → 09:00 | ✔ 11:16 (mit der Falle 21:48 ergäbe sich 11:12) |
| WLAN-Zeiten passen zum Zutrittsprotokoll (≤ 2 Min.) | ✔ |
| Chronologie (Entwurf < PC-Sperre < Tod, Notausgang < WLAN < Hotel) | ✔ |

**Gesamt: alle Prüfungen bestanden.**

---

## 7. In der Simulation gefundene Probleme und Korrekturen

| # | Problem | Korrektur | Geändert in |
|---|---|---|---|
| F1 | Kobaltblau war mit „Co, Al“ gelistet, gemessen wurde nur Co. Wer die Lithopone-Logik („Ba fehlt, also kein Lithopone“) anwendet, hätte Kobaltblau fälschlich ausschließen können. | Kobaltblau nur mit „Co“ gelistet. Die Logik ist jetzt einheitlich: Ein Pigment kommt nur infrage, wenn alle seine Elemente gemessen wurden. | 04, Prüfskript |
| F2 | Bernds Kontrollpunkte 21:21 und 21:24 ließen ein Zeitfenster offen, in dem er theoretisch selbst an der Werkstatt gewesen sein könnte. | Kontrollpunkt **21:22:30 im 1. OG**, mitten in den Fehlversuchen von 21:22:10 bis 21:22:52. Das Alarmprotokoll zeigt jetzt Sekunden. | 01, 03, 04 |
| F3 | Die Zentrale-IBAN war schon auf Vertrag 7 lesbar, bevor R3-P2 und R3-P3 gelöst waren. So hätte man das Motiv überspringen können, und Hannes Abschlusssatz hätte nicht mehr gepasst. | **Türsperre:** Codes werden erst angenommen, wenn alle Pflichtspuren gefunden sind (`DOOR_NOT_YET`). | 04, 05 |
| F4 | Eine vergessene UV-Lampe hätte in R3 zum Zurücklaufen gezwungen. | UV-Lampe ist Pflichtspur in R2, mit Kommentar von Hanne (`R2_TAKE_UV`). | 04, 05 |
| F5 | Logiklücke: Warum hat Elif das künstliche Craquelé von 2019 und 2022 nicht damals bemerkt? | Sie hat am Dienstag ihre alten Zustandsfotos herausgesucht. Damals hatte sie nur Schäden dokumentiert (`R2_ELIF_03`). Außerdem fordert Konrad daraufhin den CVR-Auszug an. Das erklärt das Fax um 16:40. | 01, 05 |
| F6 | Sanders Vernehmung (02:30) überschnitt sich mit dem Beginn von R3 (02:30). | Vernehmung auf 02:20 vorverlegt. | 05 |
| F7 | Der „Analysebericht“ wäre sinnlos zu vernichten, da die Daten im Gerät liegen. | Sanders Ziel heißt jetzt „Messdaten und Proben vernichten“. Der Befund entsteht im Spiel aus den Gerätedaten. | 01, 02, 03 |
| F8 | Die Gesamtsumme „7,5 Mio. €“ zählte die noch nicht verkaufte „Nachtfähre“ mit. | Jetzt: 3,6 Mio. € kassiert, rund 4 Mio. € erwartet. | 01, 04 |
| F9 | Ein Newsletterfoto war geplant, im Rätsel wird aber die Gästeliste 2022 genutzt. | Einheitlich Gästeliste 2022. | 02, 03 |
| F10 | Die Punkteformel nannte 19 Pflichträtsel und 7 optionale Funde, tatsächlich sind es 18 und 6. | Korrigiert auf maximal 2.600 Punkte, Rangschwellen neu berechnet. | 04 |
| F11 | „Kommissar*in mit Durchblick“ ist schwer vorzulesen. | Rang umbenannt in „Scharfer Blick“. | 02, 04, 05 |
| F12 | Juristisch: Ein Mord, um eine andere Straftat zu verdecken, gilt als Mord (Verdeckungsabsicht), nicht als Totschlag. | Hanne nimmt Sander wegen Mordes fest (`R5_GEST_05`). Das passt zur Mordkommission. | 05 |

---

## 8. Schwierigkeitskurve

| Raum | Schwierigkeit | Begründung |
|---|---|---|
| R1 Büro | ●●○○○ | Einstieg: viele kleine, parallele Rätsel, Bedienung lernen |
| R2 Werkstatt | ●●●○○ | Pigment-Deduktion mit zwei Fallen (Lithopone, Chromgelb) |
| R3 Archiv | ●●●●○ | Anachronismus, IBAN-Falle mit Umfirmierung, Kette aus drei Quellen |
| R4 Zentrale | ●●●●○ | Exakte Lastsumme, Abgleich mehrerer Protokolle, Logik-Raster |
| R5 Saal | ●●●○○ | Synthese, Täterwissen als „Aha“-Moment |

Die Kurve steigt bis R4 an und endet mit einem befriedigenden, nicht frustrierenden Finale. ✔

---

## 9. Fazit

- **Lösbarkeit:** Alle 18 Pflichträtsel und 4 Türen sind mit den Informationen im Spiel eindeutig lösbar. Das ist per Skript und Simulation belegt.
- **Sackgassen:** keine. Räume bleiben betretbar, Werkzeuge sind abgesichert, Hinweise führen bis zur Lösung.
- **Geschichte:** Jedes Rätsel liefert eine Erkenntnis zum Fall. Die Reihenfolge Tatort → Motiv → Herkunft → Gelegenheit → Überführung folgt der Logik einer echten Ermittlung.
- **Spieldauer:** etwa 60 Minuten ohne Hinweise (Ziel 45–60 Min.). Mit Hinweisen und geübten Spielern sind es etwa 45 Minuten.
