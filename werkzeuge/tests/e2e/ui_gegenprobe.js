// Gegenprobe der UI-Prüfungen (ui_pruefungen.js): Für jede Prüfung wird ein typischer Fehler per CSS oder Skript
// eingeschleust; die Prüfung muss ihn melden. Schlägt eine Prüfung nicht an, endet das Skript mit Fehlercode 1.
// Aufruf: node werkzeuge/tests/e2e/ui_gegenprobe.js
// Die Prüfungen für Smartphone und Tablet (docs/14 §4) laufen in eigenen Fällen auf emulierten Touchgeräten (MOBIL_FAELLE).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { neuerZustand, SPEICHER_SCHLUESSEL } from "../../../spiel/js/zustand.js";
import { pruefeKontraste, pruefeKontrastPixel, pruefeUeberlauf, pruefeFallpfad, pruefeTextUeberlappung, pruefeDokumentDialog, pruefeRaetselOhneScrollen,
  pruefePrimaeraktion, pruefeGrosseSchrift, pruefeFokusring, pruefeRundeBedienelemente,
  pruefeSchriftgroesse, pruefeZielgroesse, pruefeHotspotFlaechen, pruefeHoverRegeln, pruefeSeiteFest, pruefeSichereFlaeche,
  pruefeSpielleiste, pruefeFesteLeiste, pruefeUntertitelImSheet } from "./ui_pruefungen.js";
import { GERAETE, kontextOptionen, sicherSkript } from "./geraete.js";

const WURZEL = fileURLToPath(new URL("../../../", import.meta.url));
const TYPEN = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".mp3": "audio/mpeg", ".woff2": "font/woff2" };
const server = createServer(async (anfrage, antwort) => {
  const pfad = normalize(decodeURIComponent(new URL(anfrage.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  const datei = join(WURZEL, pfad.endsWith("/") ? `${pfad}index.html` : pfad);
  try {
    const inhalt = await readFile(datei);
    antwort.writeHead(200, { "content-type": TYPEN[extname(datei)] ?? "application/octet-stream" });
    antwort.end(inhalt);
  } catch {
    antwort.writeHead(404);
    antwort.end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const basis = `http://127.0.0.1:${server.address().port}/spiel/?test=1`;
const spielDaten = JSON.parse(await readFile(join(WURZEL, "spiel/daten/spiel.json"), "utf8"));
const start = spielDaten.startinventar;
const r1 = { ...neuerZustand(start), phase: "raum", raum: "R1", flags: { "betreten:R1": true }, punkte: 120,
  inventar: [...start, "I_PRISMA"], geloest: { R1_P1: true } };
const fallpfad = { ...neuerZustand(start), phase: "fallpfad", raum: "R1" };
const r3 = { ...neuerZustand(start), phase: "raum", raum: "R3", flags: { "betreten:R3": true } };
const r1wand = { ...r1, ansichten: ["R1_WAND"] };
const raetselDaten = JSON.parse(await readFile(join(WURZEL, "spiel/daten/raetsel.json"), "utf8"));
const alleRaetsel = raetselDaten.raetsel ?? raetselDaten;
const geloestBis = (raeume) => Object.fromEntries(Object.keys(alleRaetsel).filter((k) => raeume.some((r) => k.startsWith(`${r}_`))).map((k) => [k, true]));
const r4sicherung = { ...neuerZustand(start), phase: "raum", raum: "R4", ansichten: ["R4_SICHERUNGSFELD"], geloest: geloestBis(["R1", "R2", "R3"]),
  flags: { "betreten:R1": true, "betreten:R2": true, "betreten:R3": true, "betreten:R4": true } };

const browser = await chromium.launch({ channel: "chrome", headless: true });
const desktop = await browser.newPage({ viewport: { width: 1280, height: 720 } });
let page = desktop;
let geraet = null; // aktuelles Touchgerät (null: Desktop)
const touchSeiten = new Map();
/** Wechselt auf ein emuliertes Touchgerät aus geraete.js (null: Desktop 1280 × 720). */
async function nimmGeraet(name) {
  geraet = name ? GERAETE[name] : null;
  if (!name) { page = desktop; return; }
  if (!touchSeiten.has(name)) {
    const kontext = await browser.newContext({ ...kontextOptionen(geraet), deviceScaleFactor: 1 });
    await kontext.addInitScript(sicherSkript(geraet));
    touchSeiten.set(name, await kontext.newPage());
  }
  page = touchSeiten.get(name);
}

async function ruhe() {
  for (let stabil = 0, ende = Date.now() + 20000; stabil < 3;) {
    if (Date.now() > ende) throw new Error("Spiel kommt nicht zur Ruhe");
    stabil = (await page.evaluate(() => window.spielTest?.ruhig() ?? false)) ? stabil + 1 : 0;
    await page.waitForTimeout(40);
  }
}
async function lade(stand) {
  await page.goto(basis);
  await page.waitForSelector("[data-start]");
  await page.evaluate(([k, s]) => { localStorage.clear(); localStorage.setItem(k, JSON.stringify(s)); }, [SPEICHER_SCHLUESSEL, stand]);
  await page.reload();
  const fortsetzen = page.locator('[data-start="fortsetzen"]');
  await (geraet ? fortsetzen.tap() : fortsetzen.click());
  await ruhe();
  await page.waitForTimeout(4300); // Raumbanner abwarten
}
const ui = (code) => page.evaluate((c) => new Function("ui", c)(window.spielTest.oberflaeche), code); // eslint-disable-line no-new-func

/** Alle Prüfungen auf der aktuellen Ansicht */
async function allePruefungen() {
  return [
    ...(await page.evaluate(pruefeKontraste)), ...(await pruefeKontrastPixel(page)), ...(await page.evaluate(pruefeUeberlauf)),
    ...(await page.evaluate(pruefeTextUeberlappung)), ...(await page.evaluate(pruefeDokumentDialog)), ...(await page.evaluate(pruefeRaetselOhneScrollen)),
    ...((await page.locator(".fallpfad").count()) ? await page.evaluate(pruefeFallpfad) : []),
    ...(await page.evaluate(pruefePrimaeraktion)), ...(await page.evaluate(pruefeGrosseSchrift)), ...(await page.evaluate(pruefeRundeBedienelemente)),
    ...(await pruefeFokusring(page)), // zuletzt: verändert den Fokus
  ];
}
/** Prüfungen für Touchgeräte wie in ui_fotos.js mit GERAET */
async function mobilPruefungen() {
  return [
    ...(await page.evaluate(pruefeSeiteFest)), ...(await page.evaluate(pruefeSichereFlaeche, geraet.sicher)),
    ...(await page.evaluate(pruefeSchriftgroesse)), ...(await page.evaluate(pruefeHoverRegeln)),
    ...(await page.evaluate(pruefeZielgroesse)), ...(await page.evaluate(pruefeHotspotFlaechen)),
    ...(await page.evaluate(pruefeRaetselOhneScrollen)), ...(await page.evaluate(pruefeUeberlauf)),
    ...(await page.evaluate(pruefeRundeBedienelemente)),
    ...(await page.evaluate(pruefeSpielleiste)), ...(await page.evaluate(pruefeFesteLeiste)), ...(await page.evaluate(pruefeUntertitelImSheet)),
  ];
}
const r1Tisch = { ...r1, ansichten: ["R1_SCHREIBTISCH"] };
const TELEFON = "telefon-quer-844x390";
const TABLET = "tablet-hoch-768x1024";
const NIEDRIG = "telefon-quer-874x292-leisten";
// [Prüfung, Gerät, Spielstand, Ansicht öffnen, eingeschleuster Fehler, erwartete Meldung]
// Rätsel-Sheet öffnen und einen Untertitel darüber zeigen, sobald das Spiel still ist (eine Sprachzeile des Panels
// würde ihn sonst wieder ausblenden)
const UNTERTITEL_IM_SHEET = `ui.raetselPanel('R4_P4');
  return new Promise((fertig) => {
    let still = 0;
    const warte = () => {
      still = window.spielTest.ruhig() ? still + 1 : 0;
      if (still < 5) { setTimeout(warte, 100); return; }
      ui.untertitel.zeige('H_GEN_EXPLORE');
      fertig();
    };
    setTimeout(warte, 300);
  });`;
const MOBIL_FAELLE = [
  ["Touch: Fließtext unter 14 px", TELEFON, r1, "ui.raetselPanel('R1_P2')", { css: ".raetsel-dialog .aufgabe { font-size: 12px !important; }" }, /Schrift [\d.]+ px < 14 px \(Fließtext\)/],
  ["Touch: Beschriftung unter 12 px", TABLET, r1, "", { css: ".hud .raumname { font-size: 10px !important; }" }, /Schrift [\d.]+ px < 12 px/],
  ["Touch: Ziel kleiner als 44 px", TELEFON, r1, "", { css: ".hud [data-hud='hanne'] { width: 30px !important; height: 30px !important; min-width: 0 !important; min-height: 0 !important; padding: 0 !important; }" }, /Ziel \d+ × \d+ px < 44 px: button\.knopf\.tuerkis\.rund/],
  ["Touch: Ziel von anderem Element verdeckt", TABLET, r1, "", { js: "const k = document.querySelector('[data-hud=\"hanne\"]'); const r = k.getBoundingClientRect(); const d = document.createElement('div'); Object.assign(d.style, { position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, zIndex: 99 }); document.body.append(d);" }, /Ziel verdeckt .*Hanne anrufen/],
  ["Touch: dichte Ziele ohne Abstand", TELEFON, r1, "ui.raetselPanel('R1_P2')", { js: "const k = document.createElement('div'); k.style.display = 'flex'; document.querySelector('.raetsel-dialog .aufgabe').after(k); for (let i = 0; i < 2; i += 1) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip-wahl'; b.textContent = 'x'; Object.assign(b.style, { width: '28px', height: '28px', minHeight: '0', padding: '0', margin: '0' }); k.append(b); }" }, /Dichtes Ziel ohne Abstand/],
  ["Touch: Hotspot-Trefferfläche nicht erweitert", TELEFON, r1Tisch, "", { js: "const k = document.querySelector('[data-hotspot=\"kabel\"]'); k.style.width = '2%'; k.style.height = '2%'; document.querySelectorAll('.hotspot').forEach((el) => ['l', 'o', 'r', 'u'].forEach((x) => el.style.setProperty(`--weit-${x}`, '0px')));" }, /Trefferfläche \d+ × \d+ px < 44 px/],
  ["Touch: Trefferflächen überlappen", TABLET, r1Tisch, "", { css: ".hotspot::after { inset: -70px !important; }" }, /erweiterte Trefferflächen überlappen sich|gewinnt nicht der kleinere|von größerem .* verdeckt/],
  ["Touch: Antippen zeigt kein Namensschild", TELEFON, r1, "", { css: ".hotspot .hotspot-name { opacity: 0 !important; }" }, /Antippen zeigt kein Namensschild/],
  ["Touch: Hover-Regel ohne Medienabfrage", TABLET, r1, "", { css: ".knopf:hover { color: #FFB020; }" }, /Hover-Regel ohne @media \(hover: hover\): \.knopf:hover/],
  ["Touch: Seite scrollt", TELEFON, r1, "", { css: "html, body { position: static !important; overflow: auto !important; } body { height: 2000px !important; }" }, /Seite (größer als das Fenster|lässt sich scrollen)/],
  ["Touch: Doppeltipp-Zoom nicht abgeschaltet", TABLET, r1, "", { css: "html, body { touch-action: auto !important; }" }, /touch-action ist auto/],
  ["Touch: Viewport verbietet Zoomen", TELEFON, r1, "", { js: "document.querySelector('meta[name=viewport]').content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';" }, /Viewport verbietet Zoomen/],
  ["Touch: Bedienelement im unsicheren Rand (Notch)", TELEFON, r1, "", { css: ".inventar { left: -60px !important; }" }, /Außerhalb der sicheren Fläche/],
  ["Touch: PRÜFEN im Blatt nur nach Scrollen erreichbar", TELEFON, r1, "ui.raetselPanel('R1_P2')", { css: ".format-kompakt .raetsel-leiste { position: static !important; } .raetsel-dialog .aufgabe { margin-bottom: 600px !important; }" }, /PRÜFEN ohne Scrollen nicht antippbar/],
  // Mobil-Feedbackschleife 1
  ["Touch: Tastenfeld nur mit Scrollen erreichbar (niedriges Telefon, 3 Spalten)", NIEDRIG, r1, "ui.raetselPanel('R1_P2')", { css: ".niedrig .raetsel-dialog .tasten { grid-template-columns: repeat(3, var(--ziel)) !important; } .niedrig .raetsel-dialog .taste-leer { display: block !important; }" }, /Taste \S+ ohne Scrollen nicht antippbar/],
  ["Touch: Wörter im Text zu klein und zu dicht", TABLET, r1, "ui.dokument('D_PROVENIENZ')", { css: ".buehne .wort { padding: 0 1px !important; min-width: 0 !important; margin: 0 !important; }" }, /Dichtes Ziel .*button\.wort/],
  ["Touch: runder Inventar-Schalter oval", TELEFON, r1, "", { css: ".format-kompakt .inventar .inventar-schalter { width: 45px !important; height: 51px !important; }" }, /nicht kreisrund .*inventar-schalter/],
  ["Touch: Einstellungszeile mit Umschalter unter 44 px", TELEFON, r1, "ui.oeffneEinstellungen()", { css: ".buehne .einstellung:has(> .umschalter) { min-height: 0 !important; margin-block: 0 !important; }" }, /Ziel \d+ × \d+ px < 44 px: label\.einstellung/],
  ["Touch: Mitte eines Hotspots unter einem Bedienelement", TELEFON, r1, "", { js: "const h = document.querySelector('.szene:not([hidden]) .szene-ui:last-child > .hotspot:not(.teil)'); const r = h.getBoundingClientRect(); const b = document.createElement('button'); b.textContent = 'x'; Object.assign(b.style, { position: 'fixed', left: `${r.left + r.width / 2 - 15}px`, top: `${r.top + r.height / 2 - 15}px`, width: '30px', height: '30px', zIndex: 99 }); document.body.append(b);" }, /Mitte verdeckt von button/],
  // Schleife 17: Spielleiste, feste Knopfleisten, aktives Feld, „Auflegen“, Untertitel über einem Sheet
  ["Spielleiste: Zähler unter der Uhr (Feedback 101)", TABLET, r1, "", { css: ".hud .uhr { transform: translateX(-90px) !important; }" }, /Spielleiste: Überdeckung .*uhr/],
  ["Spielleiste: langer Raumname ohne Kürzung liegt über Balken und Zähler", TABLET, r1, "", { css: ".hud .raumname { min-width: 520px !important; flex: none !important; }" }, /Spielleiste: Überdeckung raumname .* ↔ (balken|b) /],
  ["Spielleiste: Knopf ragt aus der Bühne", TABLET, r1, "", { css: ".hud .hud-rechts { margin-right: -60px !important; }" }, /Spielleiste: .* ragt seitlich aus der Bühne/],
  ["Feste Leiste: Scrollbereich mit Innenabstand (Feedback 95)", NIEDRIG, r1, "ui.raetselPanel('R2_P2')", { css: ".raetsel-dialog .dialog-inhalt { padding-top: 10px !important; }" }, /Scrollbereich mit klebender Leiste hat 10 px senkrechten Innenabstand/],
  ["Feste Leiste: steht zu hoch", NIEDRIG, r1, "ui.raetselPanel('R2_P2')", { css: ".raetsel-leiste { bottom: 12px !important; }" }, /klebende Leiste endet 1\d\.\d px über dem unteren Rand/],
  ["Werte: aktives Feld unter der Leiste (Feedback 94)", NIEDRIG, r1, "ui.raetselPanel('R2_P2')", { js: "document.querySelectorAll('.wertfeld input')[1].focus(); document.querySelector('.raetsel-dialog .dialog-inhalt').scrollTop = 0;" }, /aktives Eingabefeld .* liegt nicht im sichtbaren Bereich/],
  ["Hanne: „Auflegen“ erst nach Scrollen (Feedback 98)", NIEDRIG, r1, "ui.oeffneHanne()", { css: ".hanne-verlauf { overflow: visible !important; flex: none !important; min-height: 520px !important; }" }, /„Auflegen“ ist nicht ohne Scrollen erreichbar/],
  ["Untertitel über dem Aufgabentext (Feedback 99)", NIEDRIG, r1, UNTERTITEL_IM_SHEET, { css: ".untertitel { top: 40px !important; } .dialog-kopf { min-height: 0 !important; }" }, /Untertitel überdeckt Text des Dialogs/],
  ["Untertitel über sichtbarem Titel", NIEDRIG, r1, UNTERTITEL_IM_SHEET, { css: ".dialog-titel { visibility: visible !important; }" }, /Untertitel liegt über dem sichtbaren Dialogtitel/],
  ["Untertitel über den Kopfknöpfen", NIEDRIG, r1, UNTERTITEL_IM_SHEET, { css: ".untertitel { right: 60px !important; }" }, /Untertitel überdeckt den Kopfknopf/],
  // Zweite Runde: Wirkung der festen Leiste, PRÜFEN im Kopf und Unterlagen-Spalte (Feedback 95, 96)
  ["Feste Leiste: Inhalt scheint am unteren Rand durch (Rest von 95)", NIEDRIG, r1, "ui.raetselPanel('R2_P2')", { css: ".raetsel-leiste { clip-path: inset(0 0 5px 0) !important; } .raetsel-dialog::after { content: none !important; }" }, /Inhalt scheint an der festen Leiste durch/],
  ["PRÜFEN im Kopf über „Hanne anrufen“", NIEDRIG, r1, "ui.raetselPanel('R4_P4')", { css: ".aktionen-oben .raetsel-leiste > .knopf { right: 150px !important; }" }, /PRÜFEN im Kopf liegt über „/],
  ["PRÜFEN im Kopf über dem Titel", NIEDRIG, r1, "ui.raetselPanel('R4_P4')", { css: ".aktionen-oben .raetsel-leiste > .knopf { right: auto !important; left: 40px !important; }" }, /PRÜFEN im Kopf liegt über dem Titel/],
  ["Hochformat: Tür-Panel nach links gerückt (Befund 118)", TABLET, r1, "ui.raetselPanel('R1_T')", { css: ".raetsel-dialog .dialog-inhalt { align-items: flex-start !important; }" }, /Inhalt nur \d+ von \d+ px breit/],
  ["Unterlagen-Spalte wandert beim Scrollen", NIEDRIG, r1, "ui.raetselPanel('R4_P4')", { css: ".aktionen-oben .unterlagen { position: relative !important; top: 0 !important; }" }, /Unterlagen-Spalte wandert beim Scrollen/],
];

// [Prüfung, Spielstand, Ansicht öffnen, eingeschleuster Fehler (CSS oder Skript), erwartete Meldung]
const FAELLE = [
  ["Kontrast, bekannter Hintergrund", r1, "ui.raetselPanel('R1_P2')", { css: ".dialog-titel { color: var(--nacht-600) !important; }" }, /Wann starb.*:1 < /],
  ["Kontrast per Pixel über dem Szenenbild (Spielleiste)", r1, "", { css: ".hud::before { display: none; } .szene img { filter: brightness(4); } .hud .raumname { color: #F4F6FB !important; text-shadow: none !important; }" }, /\(raumname\) Pixelmessung/],
  // Der Stand vor Befund 56: schwächere Abdunklung, „Spuren“ gedimmt. Über dem hellen Bild in R3 reicht das nicht.
  ["Kontrast per Pixel: Spielleiste wie vor Befund 56 (R3)", r3, "", { css: ".hud::before { inset: 0 0 -28px; background: linear-gradient(rgba(7, 13, 26, .86), rgba(7, 13, 26, .55) 55%, rgba(7, 13, 26, 0)); } .hud .spuren b small { color: var(--text-gedimmt); }" }, /„Spuren“ \(SMALL\) Pixelmessung/],
  ["Kontrast per Pixel: Verlauf als ::before", r1, "ui.raetselPanel('R1_P2')", { css: ".raetsel-koerper .aufgabe { position: relative; z-index: 0; } .raetsel-koerper .aufgabe::before { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(#F4F6FB, #EEF0F5); }" }, /aufgabe.*Pixelmessung|Pixelmessung.*aufgabe|„[^“]*“ \(SPAN\) Pixelmessung/],
  ["Kontrast per Pixel: Deckkraft unter 0,99", r1, "ui.raetselPanel('R1_P2')", { css: ".raetsel-koerper .aufgabe { opacity: .25; }" }, /Pixelmessung/],
  ["Balken-Spur ≥ 3:1", r1, "ui.zeigeSpuren()", { css: ".balken { background: var(--nacht-700) !important; }" }, /Balken-Spur.*< 3:1/],
  ["Überlauf aus der Bühne", r1, "ui.raetselPanel('R1_P2')", { css: ".raetsel-dialog { width: 1500px !important; max-width: none; }" }, /ragt aus der Bühne/],
  ["Überlauf in der Breite", r1, "ui.raetselPanel('R1_P2')", { css: ".dialog-titel { overflow: hidden; white-space: nowrap; width: 60px; flex: none; }" }, /schneidet Text ab/],
  ["Abschneiden unten (vertikal)", r1, "ui.dokument('D_KURZBEFUND')", { css: ".dokument-rolle { overflow: visible !important; flex: none !important; } .papier { min-height: 900px; }" }, /schneidet Inhalt unten ab/],
  ["Rätsel-Panel ohne Scrollen", r1, "ui.raetselPanel('R1_P2')", { css: ".tasten { margin-bottom: 600px; }" }, /muss gescrollt werden/],
  ["Textüberlappung im Dialog", r1, "ui.raetselPanel('R1_P2')", { css: ".raetsel-dialog .dialog-inhalt { margin-top: -46px; }" }, /Text überlappt/],
  ["Textüberlappung in der Spielleiste", r1, "", { css: ".hud .raumname { position: absolute; left: 50%; top: 20px; }" }, /Text überlappt/],
  ["Dokument: verschachtelte Scrollbereiche", r1, "ui.dokument('D_KURZBEFUND')", { css: ".papier { min-height: 900px; } .papier .kopf { max-height: 8px; overflow: auto; }" }, /verschachtelte Scrollbereiche/],
  ["Dokument: Primäraktion nicht ohne Scrollen klickbar", r1, "ui.dokument('D_KURZBEFUND')", { css: ".dokument-dialog::after { content: ''; position: absolute; inset: 0; }" }, /nicht ohne Scrollen klickbar/],
  ["Dokument: Knopf im Papier", r1, "ui.dokument('D_KURZBEFUND')", { js: "const k = document.createElement('button'); k.className = 'knopf'; k.textContent = 'Aktion'; document.querySelector('.papier').append(k);" }, /Aktionsknopf steht im Papier/],
  // Befund 70: lange Dokumente, Fallakte und Spurenliste per Tastatur lesbar
  ["Langes Dokument: Scrollbereich ohne Tastaturzugang", r1, "ui.dokument('D_SMARTWATCH')", { js: "document.querySelector('.dialog-huelle:last-child .scrollbereich').removeAttribute('tabindex');" }, /Smartwatch.*per Tastatur nicht erreichbar/],
  // Fallakte: niedrige Seite erzwingen (Überlauf), danach den Tastaturzugang entfernen
  ["Fallakte: Scrollbereich ohne Tastaturzugang", r1, "ui.fallakte('personen')", { css: ".fallakte-dialog .fallakte-seite { max-height: 120px !important; flex: none !important; }", js: "return new Promise((r) => setTimeout(() => { document.querySelector('.dialog-huelle:last-child .scrollbereich').removeAttribute('tabindex'); r(); }, 300));" }, /Fallakte.*per Tastatur nicht erreichbar/],
  // Befund 73 (1)/(2): Überlappung auch außerhalb von Dialog und Spielleiste
  ["Textüberlappung im Startbildschirm", r1, "ui.hauptmenue()", { css: ".start-inhalt .start-knoepfe { margin-top: -70px; }" }, /Text überlappt/],
  ["Textüberlappung in der Fallpfad-Statuskarte", fallpfad, "", { css: ".status-karte h2 { position: relative; top: 110px; }" }, /Text überlappt/],
  ["Textüberlappung im Bericht", r1, "ui.zeigeBericht()", { css: ".bericht h2 { position: relative; top: 40px; }" }, /Text überlappt/],
  ["Untertitel überdeckt die Spielleiste", r1, "ui.untertitelZeigen('PRO_02')", { css: ".untertitel { bottom: auto !important; top: 6px !important; }" }, /Text überlappt/],
  ["Meldung überdeckt die Spielleiste", r1, "", { css: ".toasts { top: 14px !important; left: 40px !important; transform: none !important; }", js: "const m = document.createElement('div'); m.className = 'toast'; m.textContent = 'Neue Spur gefunden'; document.querySelector('.toasts').append(m);" }, /Text überlappt/],
  // Befund 73 (3): PRÜFEN abgeschnitten bzw. verdeckt, Dialog selbst läuft über
  ["Rätsel: PRÜFEN vom Dialog abgeschnitten", r1, "ui.raetselPanel('R1_P2')", { css: ".raetsel-dialog [data-pruefen] { position: relative; top: 260px; }" }, /pruefen=R1_P2 nicht anklickbar/],
  ["Rätsel: Dialog läuft über", r1, "ui.raetselPanel('R1_P2')", { css: ".raetsel-dialog { max-height: 300px !important; } .raetsel-dialog .dialog-inhalt { overflow: visible !important; flex: none !important; }" }, /Dialog läuft über/],
  // Befund 73 (4): große Schrift ohne Wirkung
  ["Große Schrift wirkungslos", r1, "document.body.classList.add('text-gross'); ui.raetselPanel('R1_P2')", { css: ".raetsel-dialog .aufgabe { font-size: 17px !important; }" }, /Große Schrift wirkt nicht/],
  // Befund 73 (5)/(6): Fokusring
  ["Fokusring nach Mausklick", r1, "ui.raetselPanel('R1_P2')", { css: ".eingabe-zeiger :focus-visible { outline: 3px solid var(--gelb) !important; }" }, /Fokusring nach Mausbedienung sichtbar/],
  ["Fokusring nach Tab zu schwach (dunkle Fläche)", r1, "ui.raetselPanel('R1_P2')", { css: ":focus-visible { outline-color: var(--nacht-700) !important; }" }, /Fokusring zu schwach/],
  ["Fokusring nach Tab zu schwach (Papier)", r1, "ui.fallakte('personen')", { css: ".fallakte-dialog :focus-visible { outline-color: #E6DCC8 !important; }" }, /Fokusring zu schwach/],
  ["Fokusring nach Tab zu dünn", r1, "ui.raetselPanel('R1_P2')", { css: ":focus-visible { outline-width: 1px !important; }" }, /dünner als 3 px/],
  // UI-Schleife 3, Befund 75: Ring über dem Bild ohne Hof (Zurück in der Teilansicht), auch auf Hotspots ohne Kontur
  ["Zurück in der Teilansicht ohne Hof", r1wand, "", { css: "html:not(.eingabe-zeiger) .zurueck-ebene :focus-visible { box-shadow: none !important; }" }, /Fokusring zu schwach: .*Zurück/],
  ["Hotspot-Marke ohne dunkle Kontur", r1wand, "", { css: ".hotspot:focus-visible { box-shadow: none !important; }" }, /Fokusmarke zu schwach: button\.hotspot/],
  // Befund 76: Ring von einem Nachbarn verdeckt
  ["Sicherungsfeld: Ring unter dem Knopf", r4sicherung, "", { css: ".schalter-feld :focus-visible, :focus-visible { z-index: auto !important; position: static !important; } .szene .knopf { transform: translateY(-14px); }" }, /Fokusring verdeckt oder abgeschnitten: button\.kippschalter/],
  ["Rätsel: Ring von einem Element verdeckt", r1, "ui.raetselPanel('R1_P2')", { js: "const k = document.querySelector('.raetsel-dialog .taste'); const d = document.createElement('div'); Object.assign(d.style, { position: 'absolute', left: `${k.offsetLeft - 20}px`, top: `${k.offsetTop - 16}px`, width: `${k.offsetWidth + 40}px`, height: '14px', background: '#1F2D50', zIndex: 99 }); (k.offsetParent ?? document.body).append(d);" }, /Fokusring verdeckt oder abgeschnitten: button\.taste/],
  // Befund 77: runder Knoten mit eckigem Kasten
  ["Fallpfad: eckiger Kasten um runden Knoten", fallpfad, "", { css: ".fallpfad .knoten { border-radius: 0 !important; }" }, /Rundes Bedienelement mit eckigem Kasten/],
  // Befund 78: Hof nach Mausbedienung, Scrollbereich ohne Rolle und Namen, große Schrift auf Knöpfen und Tasten
  ["Fokus-Hof nach Mausklick", r1, "ui.raetselPanel('R1_P2')", { css: ".eingabe-zeiger :focus-visible { box-shadow: 0 0 0 5px #fff !important; }" }, /Fokus-Hof oder -Schatten nach Mausbedienung/],
  ["Scrollbereich ohne Rolle und Namen", r1, "ui.dokument('D_SMARTWATCH')", { js: "const b = document.querySelector('.dialog-huelle:last-child [data-scroll-fokus]'); b.removeAttribute('aria-label'); b.removeAttribute('role');" }, /fokussierbarer Scrollbereich .* ohne (Rolle|zugänglichen Namen)/],
  ["Große Schrift wirkt nicht auf Knöpfe und Tasten", r1, "document.body.classList.add('text-gross'); ui.raetselPanel('R1_P2')", { css: "body.text-gross .raetsel-dialog .knopf, body.text-gross .taste { font-size: 15px !important; }" }, /Große Schrift wirkt nicht: (knopf|taste)/],
  // Befund 73 (7): Primäraktion unsichtbar
  ["Primäraktion unsichtbar", r1, "ui.raetselPanel('R1_P2')", { css: "[data-pruefen] { opacity: 0 !important; }" }, /Primäraktion .* unsichtbar/],
  ["Fallpfad: Überdeckung", fallpfad, "", { css: ".fallpfad .knoten { position: absolute !important; left: 300px !important; top: 300px !important; }" }, /Überdeckung/],
];

const ohneAnschlag = [];
try {
  // NUR=<regex> prüft nur passende Fälle (zur Fehlersuche)
  const passt = ([n]) => !process.env.NUR || new RegExp(process.env.NUR).test(n);
  const auswahl = [...FAELLE.filter(passt).map((f) => [f[0], null, ...f.slice(1)]), ...MOBIL_FAELLE.filter(passt)];
  for (const [name, mitGeraet, stand, oeffnen, fehler, erwartet] of auswahl) {
    await nimmGeraet(mitGeraet);
    const pruefungen = mitGeraet ? mobilPruefungen : allePruefungen;
    await lade(stand);
    if (oeffnen) { await ui(oeffnen); await ruhe(); await page.waitForTimeout(300); }
    const vorher = await pruefungen();
    if (vorher.some((b) => erwartet.test(b))) { ohneAnschlag.push(`${name}: meldet schon ohne eingeschleusten Fehler (${vorher.find((b) => erwartet.test(b))})`); continue; }
    await page.evaluate(() => document.querySelectorAll("[data-dok-geprueft]").forEach((el) => delete el.dataset.dokGeprueft));
    if (fehler.css) await page.addStyleTag({ content: fehler.css });
    if (fehler.js) await page.evaluate((c) => new Function(c)(), fehler.js); // eslint-disable-line no-new-func
    await page.waitForTimeout(200);
    const nachher = await pruefungen();
    const treffer = nachher.find((b) => erwartet.test(b));
    console.log(`${treffer ? "✓" : "✗"} ${name}${treffer ? `: ${treffer}` : ""}`);
    if (!treffer) ohneAnschlag.push(`${name}: schlägt nicht an (Meldungen: ${nachher.slice(0, 3).join(" | ") || "keine"})`);
  }
  if (ohneAnschlag.length) { console.log(`\nPrüfungen ohne Anschlag (${ohneAnschlag.length}):\n${ohneAnschlag.join("\n")}`); process.exitCode = 1; }
  else console.log(`\nAlle ${auswahl.length} eingeschleusten Fehler wurden gemeldet.`);
} finally {
  await browser.close();
  server.close();
}
