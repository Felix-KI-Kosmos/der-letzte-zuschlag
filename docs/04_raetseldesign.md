# Schritt 2a – Rätseldesign, Gegenstände und Lösungen

Bezieht sich auf: [01_storyline.md](01_storyline.md), [02_spielkonzept.md](02_spielkonzept.md)
Alle Texte, Dialoge und Hinweise (mit IDs) stehen in [05_texte_dialoge.md](05_texte_dialoge.md).

> **Achtung, Spoiler:** Dieses Dokument enthält alle Lösungen.

---

## 0. Grundregeln des Rätseldesigns

1. **Jedes Rätsel erzählt die Geschichte weiter.** Jede Lösung liefert eine Erkenntnis zum Fall, nie nur einen Code.
2. **Fair Play:** Jede Information, die man zum Lösen braucht, steht im Spiel. Allgemeinwissen ist nie nötig. Fachwissen (Pigmente, Postleitzahlen, Craquelé) liefert das Spiel selbst über Spickzettel, Regeln oder Notizen.
3. **Keine Sackgassen:** Gelöste Räume bleiben über den Fallpfad betretbar, Beweismittel bleiben im Inventar.
7. **Türsperre bis zur Spurensicherung:** Ein Türcode wird erst angenommen, wenn alle Pflichtspuren des Raums gefunden sind. Sonst bittet Hanne, erst alle Spuren zu sichern (`DOOR_NOT_YET`). So kann niemand mit einem erratenen oder vorzeitig abgelesenen Code einen Teil der Geschichte überspringen.
8. **Eingaben großzügig auswerten:** Uhrzeiten werden als „22:12“, „22.12“ und „2212“ akzeptiert, Buchstabencodes ohne Rücksicht auf Groß- und Kleinschreibung.
4. **Parallelität:** Pro Raum lassen sich mindestens zwei Rätsel gleichzeitig angehen.
5. **Abwechslung:** Jeder Rätseltyp kommt höchstens zweimal im ganzen Spiel vor.
6. **Pflicht und optional:** Pro Raum zeigt ein Zähler die **Pflichtspuren** an (z. B. „Spuren 4/6“). Optionale Funde geben Bonuspunkte.

### Rätsel-Bausteine (für die Umsetzung in Schritt 4)

| Baustein | Einsatz |
|---|---|
| Zahlen- oder Buchstabenfeld | Türen R1, R2, R3, PC-PIN |
| Drehscheiben-Schloss | Tür Auktionssaal |
| Symbol-Rosette (Reihenfolge) | Sekretär R1 |
| Auswahl mit Vergleich | Tatwaffe R1, Craquelé R2 |
| Werteingabe mit Datenquelle | Tatzeit R1, Pigment-Datierung R2 |
| Gegenstand benutzen oder kombinieren | Taschenlampe + Brieföffner, Bleistift + Laborbuch, UV-Lampe, Gästekarte + Kartenleser |
| Fehler im Dokument anklicken | Provenienzbrief R3 |
| Mehrfachauswahl („welche gehören zusammen?“) | Einlieferungsverträge R3 |
| Verbindungskette | Sander → Lund R3 |
| Schalter mit Lastsumme | Notstrom R4 |
| Zuordnung | WLAN-Geräte R4 |
| Logik-Raster | Zeitleiste R4 |
| Beweiswand (4 Auswahlfelder) | R5 |
| Beweis vorlegen / Wort markieren | Konfrontation R5 |

---

## 1. Startinventar und Notizbuch

**Startinventar:** Taschenlampe (Werkzeug, bleibt dauerhaft). Das Diensthandy ist kein Inventargegenstand, sondern der Knopf „Hanne anrufen“.

### Konrads Eselsbrücken-Notizbuch (Fund in R1, Lösung von R1-P5)

| Seite | Inhalt (Konrads Handschrift) |
|---|---|
| 1 | „Neue Codes, Fr. 21:48 – nur für mich.“ |
| | **Werkstatt:** „Das Jahr, in dem man mich ehrte – von hinten gelesen.“ |
| | **Archiv:** „Elifs Weiß – erst sein Zeichen, dann sein Jahrgang.“ |
| | **Zentrale:** „Lunds Konto – die letzten sechs.“ |
| | **Saal:** „Wie lange mein Haus schläft – erst die Stunden, dann die Minuten.“ |
| 2 | „Werkstatt 21:22 – drei Fehlversuche. Wer? V.? J.?“ |
| letzte | „Falls mir etwas zustößt: Folgen Sie den Brücken. – K. A.“ |

| Tür | Code | Herleitung | Wissen aus |
|---|---|---|---|
| Werkstatt | **5102** | Gravur des Kristallprismas „2015“, rückwärts | Raum 1 |
| Archiv | **TI1921** | Titanweiß: Elementsymbol Ti, im Handel seit 1921 | Raum 2 |
| Zentrale | **116243** | Letzte 6 Ziffern der IBAN DK50 0040 0440 1162 43 | Raum 3 |
| Saal | **11 – 16** | Tresormodus 21:44 bis 09:00 = 11 Std. 16 Min. | Raum 4 |

---

## 2. Raum 1 – Konrads Büro (2. OG) · 23:40 Uhr

**Raumziel:** „Finde heraus, ob Konrad Albers verunglückt ist – oder ermordet wurde.“
**Pflichtspuren (6):** Tatwaffe · Tatzeit · fehlendes Handy · E-Mail-Entwurf · Gästekarte G-07 · Notizbuch

### Hotspots
| Hotspot | Nahansicht / Inhalt |
|---|---|
| Schreibtisch | Kurzbefund der Rechtsmedizin, Kristallprisma, Asservatenbeutel mit Smartwatch, PC-Monitor, leeres Ladekabel, Brieföffner, durchwühlte Schubladen |
| Bibliothekswand | Rollleiter, Buch auf dem Boden, Beweismarker 1–4 |
| Sekretär (Antiquität) | Symbol-Rosette mit 4 Drehfeldern, Messingplakette |
| Wand links | Gerahmte Elbkarte (antik), gerahmte Katalogseite „Erste Auktion 1989“, Pressefoto 2015 |
| Fenster mit Heizkörper | Sturm, dunkle Lücke unter der Heizkörperverkleidung |
| Schublade (in Schreibtisch-Nahansicht) | optional: Foto Konrad und Miriam (2011) |
| Tür zum Flur | Codeschloss Werkstatt (ist im Flur, aber vom Büro aus erreichbar) |

### R1-P1 · Tatwaffe bestimmen *(Auswahl mit Vergleich)*
- **Ausgangslage:** Bernd und die Spurensicherung gehen von einem Sturz von der Leiter aus.
- **Material:**
  - *Kurzbefund (Dr. Lena Okafor, Rechtsmedizin):* „Einzelne Verletzung am Hinterkopf. Abdruck einer geraden, scharfen Kante, Eckwinkel ca. 60°, Kantenlänge ca. 6 cm. Hände und Knie unverletzt – keine typischen Abwehr- oder Abstützverletzungen eines Sturzes.“
  - Prüfbare Gegenstände (jeweils mit Profilzeichnung in der Nahansicht): **Leiterholm** (rechteckig, 90°), **Schreibtischkante** (abgerundet), **Buch vom Boden** (Buchrücken, weich gerundet), **Kristallprisma** (gleichseitiges Dreieck, Kante 6 cm).
- **Aufgabe:** Im Kurzbefund auf „Mit Gegenstand vergleichen“ klicken und den passenden Gegenstand wählen. Der Vergleichsdialog zeigt immer alle vier Kandidaten mit Profilzeichnung, auch wenn man sie noch nicht angeklickt hat.
- **Lösung:** **Kristallprisma** (60° = gleichseitiges Dreieck, 6 cm).
- **Zusatzbeobachtung** (beim Ansehen des Prismas): Die Gravur zeigt zur Wand. Auf dem Pressefoto 2015 steht sie nach vorn → „Jemand hat den Preis bewegt.“
- **Ergebnis:** Fallakte „Mord, kein Unfall“, Tatwaffe Kristallprisma. Das Prisma kommt als Beweismittel ins Inventar.

### R1-P2 · Tatzeit *(Werteingabe mit Datenquelle)*
- **Material:** Smartwatch im Asservatenbeutel. Die Herzfrequenz-Ansicht (21:50–22:20) zeigt: 21:50 = 71 · 22:00 = 74 · 22:04 = 72 · 22:05 = 88 · 22:07 = 104 · 22:09 = 115 · 22:11 = 128 · **ab 22:12: „Keine Messung“**.
- **Aufgabe:** In der Fallakte-Zeitleiste die Frage „Wann starb Konrad Albers?“ beantworten (Eingabe hh:mm).
- **Lösung:** **22:12**
- **Ergebnis:** Fallakte „Tatzeit 22:12. Der Puls stieg 7 Minuten lang, also gab es eine Aufregung oder einen Streit, keinen plötzlichen Sturz.“

### R1-P3 · PC entsperren *(Zahlenfeld)*
- **Material:** Sperrbildschirm „PIN (4 Ziffern) – Hinweis: *Mein erster Zuschlag*“. Gerahmte Katalogseite an der Wand: „Auktionshaus Albers – 1. Auktion, 14. Oktober 1989 – Los 1: Johannes Kerber, ‚Möwen über dem Fleet‘, Holzschnitt, 1911 – Schätzung 3.000–4.000 DM – **Zuschlag: 4.200 DM**“, handschriftlich: „Mein erster Hammerschlag! K.“
- **Denkschritt:** Der „Zuschlag“ ist im Auktionswesen der Preis, bei dem der Hammer fällt.
- **Ablenkungen:** 1989, 1911, 1410, 3000, 4000
- **Lösung:** **4200**
- **Ergebnis:**
  - Der *E-Mail-Entwurf an das LKA* (zuletzt gespeichert 22:04) öffnet sich: Fälschungsverdacht bei Los 47 → Beweismittel „E-Mail-Entwurf“.
  - Systemmeldungen: „21:22 Codeschloss Werkstatt: 3 Fehlversuche“ und „Tresormodus aktiv – Ende Sa 09:00“ → Fallakte.

### R1-P4 · Gästekarte *(Gegenstand benutzen, zweistufig)*
- **Material:** Unter der Heizkörperverkleidung ist es dunkel.
- **Schritt 1:** Taschenlampe auf den Heizkörper → ein Plastikrand glänzt im Spalt.
- **Schritt 2:** Der Spalt ist zu schmal für Finger. **Brieföffner** (vom Schreibtisch) auf den Spalt → Gästekarte **G-07** mit abgerissenem Clip des Schlüsselbands.
- **Ergebnis:** Beweismittel „Gästekarte G-07“. Fallakte: „Wem gehört G-07? Laut Bernd stehen die Kartennummern nur im System der Sicherheitszentrale.“

### R1-P5 · Der Sekretär *(Symbol-Rosette)*
- **Material:**
  - Rosette mit 4 Drehfeldern. Mögliche Symbole je Feld: Kirchturm, Leuchtturm, Fähre, Bake, Windmühle, Möwe.
  - Messingplakette: „Wie die Elbe fließt – von der Stadt zum Meer.“
  - Antike Elbkarte an der Wand mit Bildsymbolen: **Windmühle** bei Lauenburg (flussaufwärts, also Ablenkung), **Kirchturm** (Hamburg, Michel), **Leuchtturm** (Blankenese), **Fähre** (Glückstadt), **Bake** (Cuxhaven, Kugelbake). Die Beschriftungen „Hamburg“ und „Nordsee“ zeigen die Flussrichtung.
- **Lösung:** **Kirchturm – Leuchtturm – Fähre – Bake**
- **Ergebnis:** Das Geheimfach springt auf: Konrads **Eselsbrücken-Notizbuch** (Beweismittel und Werkzeug).

### R1-P6 · Das fehlende Handy *(Beobachtung)*
- Ein Klick auf das leere Ladekabel → Fallakte „Konrads Handy fehlt. Bernd: ‚Das hatte er immer dabei.‘“ (Pflichtspur, kein Rätsel im engeren Sinn)

### R1-Tür · Werkstatt *(Zahlenfeld, 4-stellig)*
- **Eselsbrücke:** „Das Jahr, in dem man mich ehrte – von hinten gelesen.“
- **Benötigt:** Gravur auf dem Prisma (sichtbar, wenn man es in der Inventaransicht dreht): „Hamburger Kunsthandelspreis 2015 – Konrad Albers – für Verdienste um den Hamburger Kunsthandel“
- **Lösung:** **5102**

### Optional R1
- **Foto in der Schublade:** Konrad mit einer jungen Frau, auf der Rückseite: „Für Konrad, der mir das Sehen beigebracht hat. – Miriam, Praktikum 2011“ (+50 Punkte)

---

## 3. Raum 2 – Restaurierungswerkstatt (Dachgeschoss) · 01:00 Uhr

**Raumziel:** „Finde heraus, was Konrad über die ‚Nachtfähre‘ wusste.“
**Pflichtspuren (5):** Laborbuch-Eintrag · RFA-Befund · Craquelé-Vergleich · Elifs Sprachnachricht (automatisch) · UV-Lampe eingesteckt

### Hotspots
| Hotspot | Inhalt |
|---|---|
| Werkbank | Laborbuch (letzte Seite herausgerissen), Stiftebecher mit **Bleistift**, **UV-Lampe** |
| RFA-Gerät (Handgerät in Ladestation) | Messungsliste 0343–0350, Datierungsassistent |
| Pigmentschrank | 13 beschriftete Gläser, Elifs Aufkleber mit Regel |
| Pinnwand | 4 Mikroskop-Fotos (Craquelé), Elifs Kriterienkarte, optional Visitenkarte Henrik Lund |
| Staffelei | Abgedeckte Leinwand (Elifs aktuelle Restaurierung, ein unbeteiligtes Bild, Atmosphäre) |
| Oberlichter | Regen (Atmosphäre) |

### R2-P1 · Die herausgerissene Seite *(Gegenstände kombinieren)*
- **Material:** Die letzte beschriebene Seite des Laborbuchs fehlt, auf der nächsten sind Schreibspuren eingedrückt.
- **Aufgabe:** **Bleistift + Laborbuch** (flach über die Seite schraffieren).
- **Sichtbarer Text:** „Fr. 17:05 – Los 47 ‚Nachtfähre‘ · Probe 47-A (Grundierung, Rand unten links) → **Messung 0347** · Probe 47-B (Malschicht, Himmel) → **Messung 0348** · Ergebnis 0347: Ti!! Das kann nicht sein. · 17:30 K. informiert. Er sagt: zu niemandem ein Wort. · Nachtrag: Dr. Sander hat am 18.11. meine Laboruntersuchung abgelehnt – ‚nicht nötig, die Fotos genügen‘.“
- **Ergebnis:** Fallakte „Laborbuch: Messungen 0347/0348. Sander lehnte die Untersuchung im Labor ab.“

### R2-P2 · Wie alt kann die Farbe sein? *(Werteingabe mit Datenquelle, Haupträtsel)*
- **RFA-Gerät, Messungsliste:** nur Nummern 0343–0350, keine Bezeichnungen. Man braucht die Nummern aus P1.
  - **0347:** Ti (hoch) · Zn (mittel) · Ca (mittel)
  - **0348:** Pb (hoch) · Co (mittel) · Fe (gering)
  - (0343–0346, 0349, 0350: andere Lose, als Ablenkung)
- **Pigmentschrank** (Name – Element(e) – im Handel seit):

| Pigment | Elemente | seit |
|---|---|---|
| Bleiweiß | Pb | Antike |
| Kreide | Ca | Antike |
| Eisenoxidrot | Fe | Antike |
| Preußischblau | Fe | 1706 |
| Kobaltblau | Co | 1802 |
| Chromgelb | Pb, Cr | 1816 |
| Ultramarin (synth.) | Na, Al, Si, S | 1828 |
| Zinkweiß | Zn | 1834 |
| Chromoxidgrün | Cr | 1862 |
| Lithopone | Zn, Ba | 1874 |
| Cadmiumrot | Cd, Se | 1910 |
| Titanweiß | Ti | 1921 |
| Phthaloblau | Cu | 1935 |

- **Elifs Aufkleber am Schrank:** „Regel: Eine Farbschicht ist nie älter als ihr jüngstes Pigment.“
- **Datierungsassistent des Geräts:** „Frühestmögliches Entstehungsjahr – Messung 0347: ____ · Messung 0348: ____“
- **Denkweg:**
  - 0347: Ti → Titanweiß 1921. Zn ohne Ba → Zinkweiß 1834 (nicht Lithopone). Ca → Kreide. Das jüngste Pigment ergibt **1921**.
  - 0348: Pb ohne Cr → Bleiweiß. Co → Kobaltblau 1802. Fe → Preußischblau 1706 oder Eisenoxid. Das jüngste Pigment ergibt **1802**.
- **Lösung:** **0347 = 1921 · 0348 = 1802**
- **Ergebnis:** Das Gerät druckt den **RFA-Befund Los 47** (Beweismittel): „Grundierung frühestens 1921. Eine Datierung auf 1913 ist ausgeschlossen.“ Fallakte: „Die ‚Nachtfähre‘ ist eine Fälschung. Die Farben passen zu 1913, die Grundierung nicht. Der Fälscher hat sorgfältig gemalt, aber auf einer modernen Grundierung.“
- **Auslöser:** Nach dem Befund kommt Elifs Sprachnachricht (02:10).

### R2-P3 · Echt oder künstlich gealtert? *(Auswahl mit Vergleich)*
- **Material:** Elifs Kriterienkarte:
  - *Echtes Alterscraquelé:* (1) unregelmäßiges Netz, Schollen unterschiedlich groß · (2) Risse reichen bis in die Grundierung · (3) Risskanten leicht aufgewölbt
  - *Künstliches Craquelé (Ofen und Rollen):* (1) auffallend gleichmäßiges Muster · (2) Risse nur in Firnis und oberster Schicht · (3) Risse mit dunkler Tusche eingefärbt
- **4 Mikroskop-Fotos** (Zustandsfotos vor der Versteigerung, je mit Elifs Randnotiz zur Risstiefe):
  - A „Elbstrand-Studie, 2017“: unregelmäßig, Risstiefe „bis Grundierung“, Kanten aufgewölbt → **echt**
  - B „Hafenkräne, 2019“: gleichmäßiges Rautenmuster, „nur Firnis“, Risse schwarz gefüllt → **künstlich**
  - C „Bildnis M., 2022“: gleichmäßig, „nur Firnis“, dunkel gefüllt → **künstlich**
  - D „Nachtfähre, 2026“: gleichmäßig, „nur Firnis“, dunkel gefüllt → **künstlich**
- **Aufgabe:** Jedes Foto als „echt“ oder „künstlich“ markieren.
- **Ergebnis:** Fallakte „Gleiches Fälschungsmuster bei ‚Hafenkräne‘ (2019), ‚Bildnis M.‘ (2022) und ‚Nachtfähre‘ (2026). Ein und derselbe Fälscher?“

### R2-Tür · Archiv *(Buchstaben-Zahlen-Feld, 6 Zeichen)*
- **Eselsbrücke:** „Elifs Weiß – erst sein Zeichen, dann sein Jahrgang.“
- **Lösung:** **TI1921** (Groß-/Kleinschreibung egal)

### Werkzeug für später
- **UV-Lampe** (Werkbank) wird in R3 gebraucht. Deshalb zählt das Einstecken als Pflichtspur in R2, und niemand muss zurücklaufen.

### Optional R2
- **Visitenkarte** an der Pinnwand: „Henrik Lund – Maler & Konservator – København“, auf der Rückseite Elifs Notiz „Hat 2022 ‚Bildnis M.‘ persönlich angeliefert“ (+50 Punkte, erleichtert R3-P3)

---

## 4. Raum 3 – Archiv (1. OG) · 02:30 Uhr

**Raumziel:** „Finde heraus, woher die ‚Nachtfähre‘ angeblich stammt – und wer daran verdient.“
**Pflichtspuren (3):** Provenienzbrief als Fälschung entlarvt · Lund-Einlieferungen gefunden · Verbindungskette Sander → Lund

### Hotspots
| Hotspot | Inhalt |
|---|---|
| Leuchttisch | Provenienzakte Los 47 (von Konrad aufgeschlagen): Provenienzbrief 1938, Sanders Gutachten, Haftnotiz „Mit Brandes-Originalen vergleichen! (Register B)“ |
| Hängeregister B | Echter Brief der Kunsthandlung Brandes von 1937 |
| Wand | Konrads Spickzettel „Datierungshilfen Provenienzforschung“ |
| Hängeregister „Einlieferungen Kerber“ | 8 Einlieferungsverträge |
| Ablage Konrad | Fax: CVR-Auszug (dänisches Unternehmensregister) |
| Bücherregal „Kerber-Literatur“ | Sanders Werkverzeichnis (2016) mit Widmung |
| Ordner „Veranstaltungen“ | Gästeliste Vorbesichtigung 2022 |
| Ablage Geschäftsführung | optional: Bankbrief an Wolff, Investorenangebot an Jonas |
| Karteischrank | optional: Einbruchsanzeige 2011 |

### R3-P1 · Der Brief von 1938 *(Fehler anklicken und Werkzeug benutzen)*
- **Provenienzbrief (angeblich 1938):**
  „Kunsthandlung Carl Brandes · Kehrwieder 4 · **20457 Hamburg** · Fernruf 36 41 22
  Hamburg, den 3. Mai 1938
  Fru Ingrid Lund, Bredgade 12, København
  Sehr verehrte gnädige Frau, hiermit bestätige ich Ihnen den Erwerb des Gemäldes ‚Nachtfähre‘ von Johannes Kerber (1913, Öl auf Leinwand) zum Preis von RM 2.400,–. […] Hochachtungsvoll, Carl Brandes“
- **Vergleichsbrief (echt, 1937):** „Kunsthandlung Carl Brandes · Kehrwieder 4 · **Hamburg 11** · Fernruf 36 41 22“
- **Spickzettel:** „Postleitzahlen: vor 1941 keine · 1941 zweistellige Leitgebiete · 1962 vierstellig (z. B. 2000 Hamburg) · seit 1.7.1993 fünfstellig. – Papier: Optische Aufheller ab ca. 1950. Unter UV leuchtet modernes Papier hell bläulich-weiß, altes Papier bleibt matt. – Reichsmark: 1924–1948. – ‚Fernruf‘ = Telefon, bis in die 1950er üblich.“
- **Aufgabe:** Zwei Beweise finden, dass der Brief nicht von 1938 sein kann.
  1. Im Brief auf **„20457“** klicken (klickbar sind auch Datum, „RM“, „Fernruf“, „Fru“ und die Unterschrift; das sind Ablenkungen mit kurzer Begründung, warum sie zeitlich passen).
  2. **UV-Lampe** auf den Brief → er leuchtet bläulich-weiß. Zum Vergleich der echte Brief: matt.
- **Ergebnis:** Beweismittel „Provenienzbrief 1938 (gefälscht)“. Fallakte: „Die Herkunft der ‚Nachtfähre‘ ist erfunden.“

### R3-P2 · Wer steckt hinter dem „Nachlass Lund“? *(Mehrfachauswahl)*
- **Aufgabe:** „Welche drei Einlieferungen stammen aus derselben Quelle wie die ‚Nachtfähre‘?“ (drei Verträge auswählen)
- **Konrads Haftnotiz auf Vertrag 7:** „Konto prüfen! Wo noch?“
- **Die 8 Verträge:**

| # | Jahr | Werk | Einlieferer | Gutachten | Auszahlungskonto |
|---|---|---|---|---|---|
| 1 | 2017 | Elbstrand-Studie | Familie Petersen, Hamburg | Prof. Hollmann | DE12 2005 0550 1234 5678 90 |
| 2 | 2018 | Zeichnung „Fischer“ | Galerie Nordlicht, Kiel | Dr. M. Sander | DE44 2004 0000 0987 6543 21 |
| 3 | 2019 | **Hafenkräne** | **Nordisk Kunstforvaltning ApS**, København | Dr. M. Sander | **DK50 0040 0440 1162 43** |
| 4 | 2020 | Aquarell „Alster“ | Privat, München | Prof. Hollmann | DE71 7015 0000 0011 2233 44 |
| 5 | 2022 | **Bildnis M.** | **Lund Kunst ApS** (Nachlass Ingrid Lund) | Dr. M. Sander | **DK50 0040 0440 1162 43** |
| 6 | 2024 | Holzschnitt „Möwen“ | Nachlass Brandt, Lübeck | Dr. M. Sander | DE27 2305 0101 0000 4455 66 |
| 7 | 2026 | **Nachtfähre** | **Lund Kunst ApS** (Nachlass Ingrid Lund) | Dr. M. Sander | **DK50 0040 0440 1162 43** |
| 8 | 2026 | Skizzenbuch | Lundgren & Søn, Aarhus (Nachlass Lundgren) | Prof. Hollmann | DK18 5301 0004 8827 91 |

- **Fallen:** Sander begutachtet auch echte Werke (2, 6). „Lundgren“ klingt ähnlich (8). Der Vertrag von 2019 läuft unter einem anderen Firmennamen (3).
- **Lösung:** **3, 5, 7** (gleiche IBAN)
- **Ergebnis:** Fallakte „Drei Kerbers, ein Konto: DK50 0040 0440 1162 43. Das passt zum Craquelé-Befund aus der Werkstatt.“

### R3-P3 · Die Verbindungskette *(Verbindungskette)*
- **Material:**
  - *CVR-Auszug (Fax, Dänisch):* „Navn: Lund Kunst ApS · Tidligere navn: Nordisk Kunstforvaltning ApS (indtil 14.06.2021) · Direktør: **Henrik Lund** · Stiftet: 2018 · Formål: Handel med kunst og antikviteter“. Konrads Randnotiz: „tidligere navn = früherer Name“.
  - *Sanders Werkverzeichnis (2016), Widmung:* „Für Henrik. Ohne dich gäbe es dieses Buch nicht.“
  - *Gästeliste Vorbesichtigung 2022:* „… Dr. Miriam Sander, Begleitung: **Henrik Lund** …“
- **Aufgabe:** Kette ergänzen: **Dr. Miriam Sander → [Person] → [Firma] → drei gefälschte Kerbers**, für jede Verbindung ein Beweisstück wählen.
  - Person: Henrik Lund / Ingrid Lund / Carl Brandes / Viktor Wolff
  - Firma: Lund Kunst ApS / Lundgren & Søn / Galerie Nordlicht / Albers & Wolff
  - Beweise: Werkverzeichnis-Widmung, Gästeliste 2022, CVR-Auszug, Einlieferungsverträge, Provenienzbrief, Bankbrief. Zur Auswahl stehen nur Beweise, die man schon angesehen hat. Fehlt einer, hilft Hinweis H_R3P3_2.
- **Lösung:**
  - Sander → **Henrik Lund** (Beweis: **Gästeliste 2022** *oder* **Widmung**; beide werden akzeptiert)
  - Henrik Lund → **Lund Kunst ApS** (Beweis: **CVR-Auszug**)
  - Lund Kunst ApS → drei Kerbers (Beweis: **Einlieferungsverträge**)
- **Ergebnis:** Beweismittel „Dossier Sander–Lund“. Fallakte: „Sander hat Bilder als echt bestätigt, die ihr Lebensgefährte eingeliefert hat. Motiv: Kunstbetrug, 3,6 Mio. € schon kassiert, rund 4 Mio. € erwartet.“

### R3-Tür · Sicherheitszentrale *(Zahlenfeld, 6-stellig)*
- **Eselsbrücke:** „Lunds Konto – die letzten sechs.“
- **Lösung:** **116243**

### Optional R3
- **Bankbrief an Wolff** (vom 01.12.): „Darlehen 2,1 Mio. €, fällig 31.12.“, handschriftlich: „Rückruf Fr. Krüger, Fr. 20:45 – Verlängerung?!“ → erklärt Wolffs Lüge (+50)
- **Investorenangebot an Jonas:** „NordInvest Kunst GmbH: 6 Mio. € für 51 %“, darauf Konrads Notiz: „NIEMALS.“ → erklärt den Streit (+50)
- **Einbruchsanzeige 2011** → erklärt Konrads Eselsbrücken (+50)

---

## 5. Raum 4 – Sicherheitszentrale (Untergeschoss) · 04:00 Uhr

**Raumziel:** „Finde heraus, wer um 22:12 im Haus war.“
**Pflichtspuren (4):** Notstrom · Gästekarte zugeordnet · WLAN-Geräte zugeordnet · Zeitleiste gelöst (dabei werden Zutritts- und WLAN-Protokoll gedruckt)

**Ereignis beim Betreten:** Sturm, Stromausfall in der Speicherstadt. Nur die USV (Notstrom) liefert noch Strom.

### Hotspots
| Hotspot | Inhalt |
|---|---|
| Sicherungsfeld (USV) | 10 Schalter mit Ampere-Angabe, Display „Last: x,x / 10,0 A“ |
| Serverschrank | Aufkleber „Betrieb nur mit Serverlüftung (Kreis 3)!“ |
| Notbeleuchtung | Schild „Notbeleuchtung darf nicht abgeschaltet werden!“ |
| USV-Gerät | Aufkleber „Notbetrieb max. 10 A. Für Protokollabruf: Server, Admin-PC.“ |
| Admin-PC | Protokoll-Ansicht mit 4 Reitern: Zutritt, Alarme, Wächter, WLAN |
| Kartenleser | Lesegerät für Ausweis- und Gästekarten |
| Drucker | druckt Protokolle |
| Monitorwand | Kamera-Livebilder (Atmosphäre, im Notbetrieb aus) |
| Pinnwand | optional: Kopie aus Bernds Wachbuch (frühere Fehlalarme) |

### R4-P1 · Notstrom *(Schalter mit Lastsumme)*
- **Stromkreise:**

| Kreis | Verbraucher | Ampere | Pflicht laut Hinweisschild |
|---|---|---|---|
| 1 | Notbeleuchtung | 1,0 | ja („darf nicht abgeschaltet werden“) |
| 2 | Server | 4,0 | ja (USV-Aufkleber) |
| 3 | Serverlüftung | 2,0 | ja (Aufkleber am Serverschrank) |
| 4 | Admin-PC | 1,0 | ja (USV-Aufkleber) |
| 5 | Drucker | 1,5 | ja (für Ausdrucke, Hinweis von Bernd am Telefon) |
| 6 | Kartenleser | 0,5 | ja (für G-07, Hinweis von Bernd am Telefon) |
| 7 | Monitorwand | 5,0 | nein |
| 8 | Kameras live | 1,5 | nein (Aufzeichnungen liegen auf dem Server) |
| 9 | Klimaanlage | 6,0 | nein |
| 10 | Kaffeemaschine | 2,0 | nein |

- **Regel:** Über 10,0 A schaltet die USV ab (zurücksetzen per Knopf, keine Strafe).
- **Lösung:** Kreise **1–6** an, alle anderen aus. Das ergibt genau **10,0 A**.
- **Falle:** Wer die Lüftung vergisst, bekommt nach 10 Sekunden die Meldung „Server überhitzt – Notabschaltung“.
- **Ergebnis:** Admin-PC, Kartenleser und Drucker laufen.

### R4-P2 · Wem gehört G-07? *(Gegenstand benutzen)*
- **Aufgabe:** Gästekarte G-07 (aus R1) auf den Kartenleser legen.
- **Anzeige:** „G-07 · ausgegeben 17:52 · an: **Dr. Miriam Sander** (Ausweis geprüft) · Drehkreuz EIN 17:52 · Drehkreuz AUS: — · Rückgabe: —“
- **Ergebnis:** Fallakte „G-07 gehört Dr. Sander. Laut System hat sie das Haus nie durchs Drehkreuz verlassen, aber auf der Gästeliste steht ‚Abgang 20:55‘.“

### R4-P3 · Wessen Handy ist das? *(Zuordnung)*
- **WLAN-Protokoll (Freitag):**

| Gerät | verbunden | getrennt |
|---|---|---|
| iPhone von Konrad | 08:13 | **22:21** |
| iPhone von Miriam | 17:54 | **22:21** |
| Galaxy-JA | 09:05 · 22:35 | 21:41 · 22:38 |
| VW-iPhone | 08:40 | 21:05 |
| Pixel 8 | 08:58 | 19:31 |
| KB-Dienst | 19:56 | (verbunden) |
| android-7f3a, android-22c1, iPad-Catering | 17:20 | 21:10 |
| 37 weitere Gastgeräte | ab 17:45 | bis 20:58 |

- **Aufgabe A:** Die sechs benannten Geräte den Personen zuordnen (Konrad, Sander, Jonas, Wolff, Elif, Bernd). Dazu die Zeiten mit dem Zutrittsprotokoll abgleichen, z. B. Pixel 8 getrennt 19:31 ↔ Elif raus 19:30.
- **Aufgabe B:** „Welches Gerät hat das Haus zur selben Zeit verlassen wie ‚iPhone von Miriam‘?“
- **Lösung A:** Konrad = iPhone von Konrad · Sander = iPhone von Miriam · Jonas = Galaxy-JA · Wolff = VW-iPhone · Elif = Pixel 8 · Bernd = KB-Dienst
- **Lösung B:** **iPhone von Konrad**
- **Ergebnis:** Fallakte „Sanders Handy war bis 22:21 im Haus. Konrads Handy verschwand in derselben Minute. Sie hat es mitgenommen.“

### R4-P4 · Die Zeitleiste *(Logik-Raster, Haupträtsel)*
- **Quellen:** Zutrittsprotokoll, Alarmprotokoll, Wächterprotokoll, WLAN (alle am Admin-PC) und die Aussagen aus der Fallakte.
- **Zutrittsprotokoll (Auszug):** 17:52 EIN G-07 · 19:30 AUS M-14 (Demir) · 19:55 EIN M-20 (Kowalski) · 20:45–20:58 AUS und Rückgabe G-01 bis G-40 **außer G-07** · 21:05 Garage AUS M-02 (Wolff) · 21:10 AUS C-01 bis C-04 · 21:40 AUS M-07 (J. Albers) · 22:35 EIN M-07 · 22:38 AUS M-07 · M-01 (K. Albers) EIN 08:12, kein AUS
- **Alarmprotokoll:** 21:22:10 / 21:22:31 / 21:22:52 Codeschloss Werkstatt, Fehlversuch 1–3 · 21:44 Tresormodus aktiviert (Admin K. Albers, Ende Sa 09:00) · 22:19 Notausgang Ost geöffnet · 22:20 Alarm quittiert (Loge)
- **Wächterprotokoll:** 21:00 Loge · 21:09 EG Saal · 21:18 2.OG West · **21:22:30 1.OG Mitte** · 21:25 1.OG Ost · 21:30 Loge · 22:02 Loge · 22:08 UG Lager West · **22:12 UG Tresorvorraum** · 22:16 UG Lager Ost · 22:23 EG Notausgang Ost · 22:30 Loge · 22:41 2.OG Ost
- **Raster, Teil 1:** Für jede Person den Status um **22:12** wählen: „außer Haus“ / „im Haus, nachweislich woanders“ / „im Haus, ohne Alibi“

| Person | Lösung | Beleg |
|---|---|---|
| Viktor Wolff | außer Haus | Garage AUS 21:05, kein EIN |
| Jonas Albers | außer Haus | AUS 21:40, EIN erst 22:35 |
| Elif Demir | außer Haus | AUS 19:30 |
| Bernd Kowalski | im Haus, nachweislich woanders | 22:12 UG Tresorvorraum |
| Dr. Miriam Sander | **im Haus, ohne Alibi** | G-07 kein AUS, WLAN bis 22:21 |

- **Raster, Teil 2:** zwei Fragen
  - „Wer versuchte um 21:22, die Werkstatt zu öffnen?“ → **Dr. Miriam Sander** (Wolff war weg, Jonas stritt mit Konrad, Bernd scannte um 21:22:30, mitten in den Fehlversuchen von 21:22:10 bis 21:22:52, einen Kontrollpunkt im 1. OG, Elif war weg)
  - „Wer öffnete um 22:19 den Notausgang Ost?“ → **Dr. Miriam Sander** (WLAN getrennt 22:21, Bernd kam erst 22:23)
- **Ergebnis:** Der Drucker gibt **Zutrittsprotokoll (Ausdruck)** und **WLAN-Protokoll (Ausdruck)** aus (Beweismittel). Fallakte: „Nur Sander kann es gewesen sein.“

### R4-Tür · Auktionssaal *(Drehscheiben-Schloss, 2 Scheiben 00–23 / 00–59)*
- **Eselsbrücke:** „Wie lange mein Haus schläft – erst die Stunden, dann die Minuten.“
- **Benötigt:** Alarmprotokoll „Tresormodus aktiviert 21:44, Ende Sa 09:00“
- **Rechnung:** 21:44 → 09:00 = 11 Std. 16 Min.
- **Lösung:** **11 · 16**

### Optional R4
- **Wachbuch-Kopie:** „Mo 23:10 Notausgang Ost Alarm – Sturm, Tür zu. Mi 02:40 dto.“ → bestätigt Bernds Aussage (+50)

---

## 6. Raum 5 – Auktionssaal (EG) · 05:30 Uhr und 09:30 Uhr

**Raumziel:** „Überführe die Täterin, bevor der Hammer fällt.“

### R5-P1 · Die Beweiswand (05:30) *(4 Auswahlfelder)*
| Feld | Optionen | Lösung |
|---|---|---|
| Täter*in | Viktor Wolff · Jonas Albers · Elif Demir · Bernd Kowalski · Dr. Miriam Sander | **Dr. Miriam Sander** |
| Motiv | Erbschaft · Rettung des Hauses (Provision) · Vertuschung des Kunstbetrugs · Fehler bei der eigenen Analyse vertuschen · Kränkung und Rache | **Vertuschung des Kunstbetrugs** |
| Tatwaffe | Bibliotheksleiter · Kristallprisma · Auktionshammer · Brieföffner | **Kristallprisma** |
| Tatzeit | 21:22 · 21:44 · 22:04 · 22:12 · 22:19 · 22:41 | **22:12** |

- Bei falscher Auswahl widerspricht Hanne mit einem konkreten Gegenbeweis (Texte in 05). −50 Punkte, dann neuer Versuch.
- Hanne prüft auch, ob alle Beweismittel für die Konfrontation im Inventar sind. Fehlt eines, nennt sie den Raum, in dem es liegt.

### R5-P2 · Die Konfrontation (09:30) *(Beweis vorlegen / Wort markieren)*
Sander stellt nacheinander sechs Behauptungen auf. Man legt ein Beweismittel vor oder markiert bei Behauptung 6 ein Wort.

| # | Sanders Behauptung (Kurzform) | Akzeptierte Beweise |
|---|---|---|
| 1 | „Die Nachtfähre ist echt, mein Gutachten ist unangreifbar.“ | **RFA-Befund** *oder* **Provenienzbrief (gefälscht)** |
| 2 | „Dann wurde ich getäuscht. Diese Lund Kunst ApS kenne ich nicht.“ | **Dossier Sander–Lund** |
| 3 | „Mit Konrads Tod habe ich nichts zu tun. Ich bin um 20:55 gegangen, so steht es auf der Gästeliste.“ | **Zutrittsprotokoll (Ausdruck)** |
| 4 | „Dann habe ich vergessen, die Karte abzugeben. Um Viertel nach neun war ich im Hotel.“ | **WLAN-Protokoll (Ausdruck)** |
| 5 | „Vielleicht war ich noch im Haus, aber nicht in Konrads Büro.“ | **Gästekarte G-07** |
| 6 | „Konrad war 67! Er hätte nie auf diese alte **Bibliotheksleiter** steigen dürfen. Es war ein Unfall!“ | Wort **„Bibliotheksleiter“** markieren → **Täterwissen** |

- Falsches Beweismittel: Sander kontert spöttisch, −25 Punkte, neuer Versuch.
- Bei Behauptung 6 kann man in der Behauptung Wörter anklicken. Grundlage: Hanne erwähnt nach Raum 4, dass die Pressemitteilung nur „Todesfall im Auktionshaus“ nennt.
- **Ergebnis:** Geständnis, dann Epilog.

---

## 7. Gegenstände und Beweismittel (Übersicht)

| ID | Name | Typ | Fundort | Gebraucht in | Bleibt im Inventar |
|---|---|---|---|---|---|
| I_TASCHENLAMPE | Taschenlampe | Werkzeug | Start | R1-P4 | ja |
| I_BRIEFOEFFNER | Brieföffner | Werkzeug | R1 Schreibtisch | R1-P4 | nein (nach Gebrauch) |
| I_PRISMA | Kristallprisma | Beweis | R1 Schreibtisch | R1-P1, R1-Tür, R5 | ja |
| I_NOTIZBUCH | Konrads Notizbuch | Beweis und Werkzeug | R1 Sekretär | alle Türen | ja |
| I_G07 | Gästekarte G-07 | Beweis | R1 Heizkörper | R4-P2, R5 | ja |
| I_EMAIL | E-Mail-Entwurf (Ausdruck) | Beweis | R1 PC | Fallakte | ja |
| I_FOTO_2011 | Foto Konrad und Miriam | optional | R1 Schublade | – | ja |
| I_BLEISTIFT | Bleistift | Werkzeug | R2 Werkbank | R2-P1 | nein |
| I_UVLAMPE | UV-Lampe | Werkzeug | R2 Werkbank | R3-P1 | ja (bis R3 gelöst) |
| I_RFA | RFA-Befund Los 47 | Beweis | R2 Gerät | R5 | ja |
| I_VISITENKARTE | Visitenkarte Henrik Lund | optional | R2 Pinnwand | R3-P3 (Bonus) | ja |
| I_PROVENIENZ | Provenienzbrief (gefälscht) | Beweis | R3 Leuchttisch | R5 | ja |
| I_CVR | CVR-Auszug | Beweis | R3 Ablage | R3-P3 | ja |
| I_DOSSIER | Dossier Sander–Lund | Beweis | R3-P3 | R5 | ja |
| I_ZUTRITT | Zutrittsprotokoll (Ausdruck) | Beweis | R4 Drucker | R5 | ja |
| I_WLAN | WLAN-Protokoll (Ausdruck) | Beweis | R4 Drucker | R5 | ja |

Werkverzeichnis, Gästeliste 2022 und die Einlieferungsverträge kommen nicht ins Inventar. Sie liegen in der Fallakte unter „Spuren“ und lassen sich in der Verbindungskette auswählen.

---

## 8. Punkte und Bewertung

| Aktion | Punkte |
|---|---|
| Pflichträtsel gelöst | +100 |
| Tür geöffnet | +50 |
| Optionaler Fund | +50 |
| Behauptung in der Konfrontation widerlegt | +50 |
| Hinweis Stufe 1 / 2 / 3 | −10 / −25 / −50 |
| Falsche Beweiswand | −50 |
| Falsches Beweismittel in der Konfrontation | −25 |

**Maximum:** 18 Pflichträtsel (R1: 6, R2: 3, R3: 3, R4: 4, R5: Beweiswand und Abschluss der Konfrontation) × 100 = 1.800 · 4 Türen × 50 = 200 · 6 Behauptungen × 50 = 300 · 6 optionale Funde × 50 = 300 → **2.600 Punkte**. Die Pflichtspur R2 „Sprachnachricht“ wird automatisch ausgelöst und gibt keine Punkte.

**Ränge (gemessen an den Punkten ohne optionale Funde, also 2.300; optionale Funde zählen als Bonus obendrauf):**
- ★★★ „Legende der Mordkommission“: ab 85 % (≥ 1.955)
- ★★ „Scharfer Blick“: ab 60 % (≥ 1.380)
- ★ „Spürnase“: darunter

---

## 9. Abwechslung (Übersicht)

| Raum | Beobachtung | Deduktion | Werkzeug/Kombination | Mechanik | Daten/Logik | Sprache/Dokument |
|---|---|---|---|---|---|---|
| R1 | Handy, Prisma | Tatwaffe | Lampe + Brieföffner | Rosette | Tatzeit | PIN (Wortbedeutung) |
| R2 | Craquelé | Pigmente | Bleistift + Laborbuch | – | RFA-Werte | – |
| R3 | – | Muster (IBAN) | UV-Lampe | – | – | Anachronismus, Kette |
| R4 | – | Zeitleiste | Karte + Leser | Notstrom | WLAN, Protokolle | – |
| R5 | Täterwissen | Beweiswand | Beweise vorlegen | – | – | Konfrontation |
