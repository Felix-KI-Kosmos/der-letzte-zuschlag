# Schritt 1b – Spielkonzept, Spielablauf und Mechaniken

Bezieht sich auf: [01_storyline.md](01_storyline.md)

---

## 1. Eckdaten

| | |
|---|---|
| Titel | **Der letzte Zuschlag** |
| Untertitel | Ein Kriminalfall in der Speicherstadt |
| Spieldauer | 45–60 Minuten (Ziel: ca. 55 Min. ohne Hinweise) |
| Räume | 5 aufeinanderfolgende Räume, dazu Prolog und Epilog |
| Perspektive | Ich-Perspektive, illustrierte Standbilder (Point-and-Click) |
| Plattform | Desktop-Browser, Maus und Tastatur, Querformat; empfohlen ab 1280 × 720, spielbar ab 960 × 540 (darunter und im Hochformat erscheint der Hinweis „Bitte Fenster vergrößern“) |
| Sprache | Deutsch, vollständig vertont, mit Untertiteln |
| Speichern | Automatisch im Browser (localStorage), „Fortsetzen“ auf dem Startbildschirm |
| Scheitern | Kein Game Over. Ungeduld wird nicht bestraft, eine gute Ermittlung wird belohnt. |

---

## 2. Spielablauf (Gesamtschleife)

```
Startbildschirm
  └─ Prolog (vertonte Bildsequenz: Anruf von Hanne, Ankunft, Bernd)
      └─ Fallpfad (Übersicht der 5 Räume als Pfad)
          └─ Raum 1 → Zwischensequenz → Raum 2 → Zwischensequenz → Raum 3
             → Zwischensequenz → Raum 4 → Zwischensequenz → Raum 5 (Finale)
              └─ Epilog (vertonte Bildsequenz)
                  └─ Ermittlungsbericht (Bewertung, Statistik, Neustart)
```

**Ablauf in jedem Raum:**
1. **Einstieg:** kurze vertonte Erzählung, die Uhrzeit im Spiel springt weiter, das Raumziel wird angezeigt (z. B. „Finde heraus, ob es ein Unfall war“).
2. **Erkunden:** Raumansicht mit anklickbaren Stellen (Hotspots). Ein Klick öffnet eine Nahansicht oder einen Gegenstand.
3. **Sammeln:** Gegenstände wandern ins **Inventar**, Erkenntnisse in die **Fallakte**.
4. **Rätseln:** 3–4 Rätsel pro Raum. Mehrere davon laufen parallel, damit niemand an einer Stelle feststeckt.
5. **Kombinieren:** Gegenstände miteinander oder mit Stellen im Raum benutzen, Erkenntnisse verknüpfen.
6. **Ausgang:** Mit Konrads Eselsbrücke und dem Wissen aus dem Raum den Code für die nächste Tür ermitteln.
7. **Abschluss:** Raum-Zusammenfassung („Was wir jetzt wissen“), Fortschrittsanimation, Zwischensequenz.

---

## 3. Spielmechaniken

### 3.1 Raumansicht und Nahansichten
- Jeder Raum hat **eine Hauptansicht** (16:9-Illustration) und **4–7 Nahansichten** (Schreibtisch, Regal, Monitor usw.).
- Hotspots reagieren beim Darüberfahren sichtbar (dezenter Rahmen und Cursorwechsel). Damit gibt es kein frustrierendes Pixelsuchen.
- Über „Zurück“ oder die Escape-Taste kehrt man aus jeder Nahansicht zurück.

### 3.2 Inventar („Beweismitteltasche“)
- Leiste am unteren Bildschirmrand, maximal ca. 8 Gegenstände pro Raum gleichzeitig.
- **Ansehen:** Großansicht mit Beschreibungstext, drehbar, wo es Sinn ergibt (z. B. Gästekarte Vorder- und Rückseite).
- **Benutzen:** Gegenstand auswählen und auf einen Hotspot klicken (z. B. UV-Lampe auf Gemälde).
- **Kombinieren:** zwei Gegenstände kombinieren (z. B. Schlüssel und Kästchen).
- **Beweismittel** (z. B. Gästekarte G-07, RFA-Bericht) bleiben **raumübergreifend** erhalten, denn man braucht sie im Finale. Reine Werkzeuge verschwinden nach Gebrauch.

### 3.3 Fallakte
Ein Notizbuch-Menü mit vier Reitern:
- **Personen:** Steckbriefe aller Figuren. Sie füllen sich mit neuen Erkenntnissen (Alibi, Motiv, Widersprüche).
- **Aussagen:** alle Vernehmungen als Text **und** als Audio zum erneuten Anhören.
- **Spuren:** gefundene Dokumente zum erneuten Lesen (E-Mail-Entwurf, Protokolle usw.).
- **Zeitleiste:** wächst automatisch mit jedem belegten Zeitpunkt. In Raum 4 wird sie selbst zum Rätsel.

Die Fallakte verhindert, dass man sich Dinge außerhalb des Spiels notieren muss. Alles Relevante ist jederzeit nachlesbar.

### 3.4 Konrads Eselsbrücken-Notizbuch (Kernmechanik für die Türen)
- Gefunden in Raum 1. Es enthält **eine Eselsbrücke pro verschlossener Tür**.
- Jede Eselsbrücke bezieht sich auf etwas, das man **erst im vorherigen Raum** sieht oder erfährt. Dadurch ist die Reihenfolge der Räume in der Geschichte begründet und kann nicht übersprungen werden.
- Die Codes sind lösbar, wenn man aufmerksam erkundet hat. Raten bringt nichts.
- Ausgearbeitet werden die Eselsbrücken in Schritt 2.

### 3.5 Schlösser und Eingaben
Verschiedene Eingabetypen sorgen für Abwechslung (Details in Schritt 2):
Zahlenfeld (Tür-Codes), Zahlenschloss mit Walzen, Buchstabenschloss, Passwortfeld (PC), Schieberegler und Drehscheiben, Auswahl oder Zuordnung (Zeitleiste, Beweiswand).
- **Falsche Eingaben:** freundliche Rückmeldung mit kurzem Wackeln, keine Sperre und keine Strafe. Nach 3 Fehlversuchen bietet Hanne von sich aus einen Denkanstoß an.

### 3.6 Hinweissystem: „Hanne anrufen“
- Hanne ist jederzeit per Telefon-Knopf erreichbar.
- **Drei Stufen pro Rätsel:**
  1. **Denkanstoß:** Wohin soll ich schauen? („Hast du dir den Schreibtisch genau angesehen?“)
  2. **Konkreter Hinweis:** Was soll ich verknüpfen? („Die Wunde ist dreieckig. Was im Raum hat diese Form?“)
  3. **Lösung:** mit Erklärung, damit niemand die Geschichte verpasst.
- Hanne erkennt, welches Rätsel gerade offen ist, und gibt den Hinweis zum nächsten sinnvollen Schritt.
- Hinweise kosten **Spürsinn-Punkte** (siehe 3.8). Hanne kommentiert das humorvoll, nie herablassend.

### 3.7 Vernehmungen und Zwischensequenzen
- Zwischen den Räumen schickt Hanne Aussagen als **Sprachnachricht mit Transkript**. Danach stehen sie in der Fallakte.
- Die Aussagen enthalten Behauptungen, die man später überprüfen muss (Uhrzeiten, Wege). Sie sind deshalb spielrelevant und kein bloßes Beiwerk.

### 3.8 Fortschritt und Bewertung
- **Fallpfad:** Übersicht der 5 Räume als Pfad. Ein Raum ist gesperrt, offen oder gelöst, wie ein Lernpfad in einer Lern-App).
- **Spielzeit:** Echtzeit wird mitgezählt und am Ende angezeigt. Es gibt **keinen** Countdown, der das Spiel beendet.
- **Spielinterne Uhr:** zeigt die Nacht von 23:40 bis 09:30 als Stimmungselement und springt raumweise.
- **Spürsinn-Punkte:** gelöste Rätsel bringen Punkte. Hinweise und falsche Anschuldigungen im Finale kosten Punkte.
- **Ermittlungsbericht am Ende:** Rang von 1 bis 3 Sternen mit Titel („Spürnase“, „Scharfer Blick“, „Legende der Mordkommission“), Spielzeit, genutzte Hinweise, gefundene optionale Spuren.

### 3.9 Finale: Beweiswand und Konfrontation (Raum 5)
Zwei Phasen:
1. **Beweiswand:** Man legt sich fest auf **Täter*in, Motiv, Tatwaffe und Tatzeit**. Bei einer falschen Festlegung widerspricht Hanne mit einem Beweis aus der Fallakte („Wolff? Der war um 21:05 schon in der Tiefgarage.“). Das kostet Punkte, man kann es aber erneut versuchen.
2. **Konfrontation:** Alle sind im Auktionssaal versammelt. Sander stellt nacheinander Behauptungen auf. Man widerlegt jede, indem man das **passende Beweismittel aus dem Inventar oder der Fallakte vorlegt**. Eine Behauptung enthält **Täterwissen** (die „Leiter“), das man selbst erkennen muss.

### 3.10 Optionale Spuren
Pro Raum gibt es 1–2 **optionale Fundstücke**, z. B. ein Foto von Konrad und der jungen Miriam Sander oder Bernds Wachbuch-Einträge. Sie vertiefen die Geschichte und geben Bonuspunkte, sind aber nicht nötig zum Lösen.

### 3.11 Audio
- **Sprachausgabe:** sämtliche Erzähltexte, Dialoge, Aussagen und Hinweise, erzeugt mit Qwen TTS. Jede Figur hat eine eigene Stimme.
- **Untertitel:** immer verfügbar. Text lässt sich überspringen.
- **Atmosphäre** (in Schritt 3 klären): Regen und Sturm, Hafengeräusche, Bedienklänge für Erfolg und Fehler.
- Lautstärke getrennt einstellbar für Sprache, Atmosphäre und Effekte.

### 3.12 Bedienung und Barrierefreiheit
- Vollständig mit Maus spielbar. Tastatur: Escape (zurück), I (Inventar), F (Fallakte), H (Hanne anrufen), Ziffern in Zahlenfeldern.
- Kein Zeitdruck, keine Reaktionsrätsel.
- Farbcodierte Rätsel haben immer zusätzlich eine Form- oder Textkennzeichnung (farbenblindfreundlich).
- Textgröße einstellbar.

---

## 4. Die Räume

Alle Räume liegen im Auktionshaus. Die Reihenfolge ergibt sich aus Konrads Notizbuch: Jede Eselsbrücke setzt Wissen aus dem vorherigen Raum voraus.

### Raum 1 – Konrads Büro (2. OG) · *„Unfall oder Mord?“*
**Bedeutung in der Geschichte:** der Tatort. Hier startet die Ermittlung, hier findet man Konrads Notizbuch.
**Stimmung:** dunkles Holz, Bücherwände, Sturm an den Sprossenfenstern, Schreibtischlampe, Beweismarker der Spurensicherung auf dem Teppich.
**Erkenntnisse (müssen gewonnen werden):**
- Es war **Mord**: dreieckige Kopfwunde laut Skizze der Rechtsmedizin, das Kristallprisma steht verkehrt herum, die Leiter passt nicht.
- **Tatzeit 22:12** (Smartwatch-Verlauf, E-Mail-Entwurf zuletzt um 22:04 gespeichert).
- Konrad wollte eine **Fälschung bei Los 47** melden (E-Mail-Entwurf an das LKA, PC muss entsperrt werden).
- **Konrads Handy fehlt** (leeres Ladekabel).
- **Gästekarte G-07** unter der Heizkörperverkleidung. Wem sie gehört, ist noch unbekannt.
- **Eselsbrücken-Notizbuch** im Geheimfach des Sekretärs, mit Konrads Notiz „Werkstatt 21:22 – wer? V.? J.?“.

**Ausgang:** Code für die Werkstatt, ermittelt aus der ersten Eselsbrücke und Details aus dem Büro.
**Rätselschwerpunkt** (Ausarbeitung in Schritt 2): Beobachtung, Formvergleich, Geheimfach-Mechanik, PC-Passwort.

### Raum 2 – Restaurierungswerkstatt (Dachgeschoss) · *„Warum musste Konrad sterben?“*
**Bedeutung in der Geschichte:** Hier wurde die Fälschung entdeckt. Hier liegen die Messdaten und Proben, deshalb wollte die Täterin um 21:22 hinein.
**Stimmung:** Oberlichter mit Regen, Staffeleien, Pigmentgläser, Mikroskop, UV-Lampe, Geruch nach Lösungsmitteln (Erzähltext).
**Erkenntnisse:**
- **Titanweiß** in der Grundierung der „Nachtfähre“, also kann sie nicht von 1913 sein.
- Elifs Laborbuch (herausgerissene Seite, Abdruck sichtbar) und die Messdaten im RFA-Gerät, aus denen der RFA-Befund entsteht.
- Hinweis, dass **Sander das Bild nie im Labor untersucht** hat, nur anhand von Fotos (Elifs Notiz oder Laborbuch).
- **Elifs Sprachnachricht** (sie meldet sich um 02:10) und **Konrads Mailbox-Nachricht** von 21:47.

**Ausgang:** Code für das Archiv.
**Rätselschwerpunkt:** naturwissenschaftliche Deduktion (Pigment-Datierung), UV-Licht, Zuordnung.

### Raum 3 – Archiv (1. OG) · *„Wer profitiert vom Betrug?“*
**Bedeutung in der Geschichte:** Hier liegt die Provenienzakte, also der Beweis, dass nicht nur das Bild, sondern die ganze Herkunftsgeschichte erfunden ist. Hier finden sich auch die Motive der falschen Verdächtigen.
**Stimmung:** Rollregale, Hängeregister, Leuchttisch, Karteikästen, Neonlicht.
**Erkenntnisse:**
- **Provenienzbrief von 1938** mit einer **Postleitzahl**, die es damals nicht gab (fünfstellige Postleitzahlen erst seit 1993).
- **Muster:** „Hafenkräne“ (2019), „Bildnis M.“ (2022) und „Nachtfähre“ stammen alle aus dem „Nachlass Lund“, eingeliefert über Lund Kunst ApS, begutachtet von Sander.
- **CVR-Auszug** (dänisches Handelsregister), den Konrad angefordert hatte: Direktor Henrik Lund.
- Sanders Werkverzeichnis mit der Widmung **„Für Henrik“** sowie die Gästeliste der Vorbesichtigung 2022 („Dr. Miriam Sander, Begleitung: Henrik Lund“).
- **Falsche Fährten:** Mahnschreiben der Bank an Wolff (Kredit fällig 31.12.), Investorenbrief an Jonas.

**Ausgang:** Code für die Sicherheitszentrale.
**Rätselschwerpunkt:** Dokumentenanalyse, Anachronismus erkennen, Verknüpfung von Personen.

### Raum 4 – Sicherheitszentrale (Untergeschoss) · *„Wer war um 22:12 im Haus?“*
**Bedeutung in der Geschichte:** Hier liegen die unbestechlichen Daten: Zutritte, Alarme, WLAN, Wächterrundgänge.
**Stimmung:** Monitorwand, Serverschrank mit blinkenden LEDs, kaltes blaues Licht, Brummen der Lüftung.
**Erkenntnisse:**
- **Gästekarte G-07 = Dr. Miriam Sander:** Eingang 17:52, kein Ausgang, keine Rückgabe.
- **„iPhone von Miriam“** im Gäste-WLAN bis 22:21.
- **Notausgang Ost: Alarm 22:19.**
- **Werkstatt-Codeschloss: 3 Fehlversuche um 21:22.** Zu dieser Zeit stritt Jonas mit Konrad, Wolff war weg. Also war noch jemand im Haus.
- **Alibis** von Wolff, Jonas, Elif und Bernd werden bestätigt (Garage, Drehkreuz und Kamera, Kontrollpunkte).

**Ausgang:** Code für den Auktionssaal.
**Rätselschwerpunkt:** Logikrätsel und Zeitleiste (wer war wann wo), Datenabgleich zwischen mehreren Protokollen.

### Raum 5 – Auktionssaal (Erdgeschoss) · *„Der letzte Zuschlag“*
**Bedeutung in der Geschichte:** Der Ort, an dem um 11:00 Uhr die Fälschung verkauft werden soll. Um 09:30 Uhr versammelt Hanne hier alle Beteiligten.
**Stimmung:** Stuhlreihen, Auktionspult mit Hammer, die „Nachtfähre“ hinter Glas, Morgenlicht durch hohe Fenster nach dem Sturm.
**Ablauf:** Beweiswand, dann Konfrontation mit Sander (siehe 3.9).
**Erkenntnisse:** Geständnis. Hanne liefert die Bestätigung (Hotel-Schlüsselkarte 22:47, Konrads Handy in Sanders Tasche).
**Rätselschwerpunkt:** Synthese aller Beweise, Täterwissen erkennen.

---

## 5. Zeitplanung (Richtwerte)

| Abschnitt | Dauer |
|---|---|
| Prolog | 3 Min. |
| Raum 1 – Büro | 12 Min. |
| Raum 2 – Werkstatt | 10 Min. |
| Raum 3 – Archiv | 11 Min. |
| Raum 4 – Sicherheitszentrale | 11 Min. |
| Raum 5 – Auktionssaal | 7 Min. |
| Zwischensequenzen und Epilog | 5 Min. |
| **Summe** | **ca. 59 Min.** (geübte Spieler: ca. 45 Min.) |

---

## 6. Abgrenzung zu späteren Schritten

| Thema | Wird festgelegt in |
|---|---|
| Konkrete Rätsel, Codes, Lösungen, alle Dialogtexte | Schritt 2 |
| UI-Design, Bild-Prompts, Stimmen für die Vertonung | Schritt 3 |
| Technologie, Architektur, Speicherformat | Schritt 4 |
