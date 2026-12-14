// Bildschirmfotos aller Bildschirme und Dialoge (UI-Überarbeitung, docs/13_ui_ueberarbeitung.md).
// Aufruf: node werkzeuge/tests/e2e/ui_fotos.js <ordner> [breite] [hoehe]
// Beispiel: node werkzeuge/tests/e2e/ui_fotos.js testausgabe/ui-rev/nachher/1920 1920 1080
// Jede Ansicht wird aus einem gespeicherten Spielstand heraus direkt geöffnet (Testschnittstelle window.spielTest.oberflaeche).
// Mit GROSS=1 läuft alles mit der Einstellung „Große Schrift“ (Ordner z. B. testausgabe/ui-rev/nachher/gross1280).
// Nebenbei: Textkontraste (≥ 4,5:1, große Schrift ≥ 3:1; über Bildern per Pixelmessung), Balken-Spur (≥ 3:1), Überlauf
// (auch vertikal), Textüberlappung in Dialogen und Spielleiste sowie Überdeckung im Fallpfad werden geprüft.
import { createServer } from "node:http";
import { readFile, mkdir, rm } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { neuerZustand, SPEICHER_SCHLUESSEL, EINSTELLUNGEN_SCHLUESSEL } from "../../../spiel/js/zustand.js";
import { pruefeKontraste, pruefeKontrastPixel, pruefeUeberlauf, pruefeFallpfad, pruefeTextUeberlappung, pruefeDokumentDialog, pruefeRaetselOhneScrollen,
  pruefePrimaeraktion, pruefeGrosseSchrift, pruefeFokusring, pruefeRundeBedienelemente,
  pruefeSchriftgroesse, pruefeZielgroesse, pruefeHotspotFlaechen, pruefeHoverRegeln, pruefeSeiteFest, pruefeSichereFlaeche,
  pruefeSpielleiste, pruefeFesteLeiste, pruefeUntertitelImSheet } from "./ui_pruefungen.js";
import { GERAETE, kontextOptionen, sicherSkript } from "./geraete.js";

const GROSS = Boolean(process.env.GROSS);
// Mobil (npm run test:mobil): GERAET=<Name aus geraete.js> emuliert Touch, Größe und sichere Ränder; Klicks werden Tipps.
const GERAET = process.env.GERAET ? GERAETE[process.env.GERAET] : null;
if (process.env.GERAET && !GERAET) throw new Error(`Unbekanntes Gerät ${process.env.GERAET}`);
const TOUCH = Boolean(GERAET);
const tippe = async (ziel) => {
  // Eingeklappte Inventarleiste (sehr niedrige Bühne): erst aufklappen, wie es ein Spieler täte
  if (TOUCH && await ziel.evaluate((el) => el.matches("[data-item]") && Boolean(el.closest("[hidden]")))) {
    await ziel.page().locator('[data-hud="inventar"][aria-expanded="false"]').tap();
  }
  return TOUCH ? ziel.tap() : ziel.click();
};

const WURZEL = fileURLToPath(new URL("../../../", import.meta.url));
const AUSGABE = join(WURZEL, process.argv[2] ?? join("testausgabe", "ui-rev", "probe"));
const BREITE = GERAET ? GERAET.breite : Number(process.argv[3] ?? 1280);
const HOEHE = GERAET ? GERAET.hoehe : Number(process.argv[4] ?? 720);
const TYPEN = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".mp3": "audio/mpeg", ".woff2": "font/woff2" };
const json = async (pfad) => JSON.parse(await readFile(join(WURZEL, pfad), "utf8"));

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

const spielDaten = await json("spiel/daten/spiel.json");
const raetsel = await json("spiel/daten/raetsel.json");
const start = spielDaten.startinventar;
// Zeile mit der längsten ersten Untertitel-Seite (für die Ansicht „Untertitel über einem Rätsel“)
const { seiten } = await import("../../../spiel/js/ui/untertitel.js");
const LAENGSTE_ZEILE = Object.entries(await json("spiel/assets/audio/untertitel.json"))
  .map(([id, zeile]) => [id, seiten(zeile.text)[0].length]).sort((a, b) => b[1] - a[1])[0][0];
const ALLE_BEWEISE = ["I_PRISMA", "I_NOTIZBUCH", "I_G07", "I_EMAIL", "I_RFA", "I_PROVENIENZ", "I_CVR", "I_DOSSIER", "I_ZUTRITT", "I_WLAN"];
const geloestBis = (raeume) => Object.fromEntries(Object.entries(raetsel).filter(([, r]) => raeume.includes(r.raum)).map(([id]) => [id, true]));
const flagsBetreten = (raeume) => Object.fromEntries(raeume.map((r) => [`betreten:${r}`, true]));

const grund = (aenderung = {}) => ({ ...neuerZustand(start), ...aenderung });
const STAND = {
  r1: grund({ phase: "raum", raum: "R1", flags: flagsBetreten(["R1"]), punkte: 120 }),
  r1Ansicht: grund({ phase: "raum", raum: "R1", ansichten: ["R1_SCHREIBTISCH"], flags: flagsBetreten(["R1"]), punkte: 120 }),
  r1Spaet: grund({ phase: "raum", raum: "R1", inventar: [...start, "I_BRIEFOEFFNER", "I_PRISMA", "I_NOTIZBUCH", "I_G07"],
    geloest: { R1_P1: true, R1_P2: true, R1_P3: true, R1_P5: true }, punkte: 400,
    flags: { ...flagsBetreten(["R1"]), "gelesen:D_KURZBEFUND": true, "gelesen:D_SMARTWATCH": true, "gelesen:D_KATALOG": true } }),
  r1Fertig: grund({ phase: "raum", raum: "R1", geloest: geloestBis(["R1"]), inventar: [...start, "I_PRISMA", "I_NOTIZBUCH", "I_G07", "I_EMAIL"],
    flags: flagsBetreten(["R1"]), punkte: 690 }),
  r3: grund({ phase: "raum", raum: "R3", geloest: geloestBis(["R1", "R2"]), inventar: [...start, "I_UVLAMPE", "I_PRISMA", "I_NOTIZBUCH", "I_G07", "I_RFA"],
    flags: flagsBetreten(["R1", "R2", "R3"]), punkte: 1200 }),
  r1Sekretaer: grund({ phase: "raum", raum: "R1", ansichten: ["R1_SEKRETAER"], flags: flagsBetreten(["R1"]) }),
  r4Sicherung: grund({ phase: "raum", raum: "R4", ansichten: ["R4_SICHERUNGSFELD"], geloest: geloestBis(["R1", "R2", "R3"]),
    inventar: [...start, ...ALLE_BEWEISE.slice(0, 7)], flags: flagsBetreten(["R1", "R2", "R3", "R4"]) }),
  r4Admin: grund({ phase: "raum", raum: "R4", ansichten: ["R4_ADMINPC"], geloest: geloestBis(["R1", "R2", "R3"]),
    inventar: [...start, ...ALLE_BEWEISE.slice(0, 7)], flags: { ...flagsBetreten(["R1", "R2", "R3", "R4"]), strom: true } }),
  r4: grund({ phase: "raum", raum: "R4", geloest: geloestBis(["R1", "R2", "R3"]), inventar: [...start, ...ALLE_BEWEISE.slice(0, 7)],
    flags: flagsBetreten(["R1", "R2", "R3", "R4"]), punkte: 1500 }),
  r5: grund({ phase: "raum", raum: "R5", geloest: { ...geloestBis(["R1", "R2", "R3", "R4"]), R5_P1: true }, inventar: [...start, ...ALLE_BEWEISE],
    flags: flagsBetreten(["R1", "R2", "R3", "R4", "R5"]), punkte: 1900 }),
  r5Wort: grund({ phase: "raum", raum: "R5", geloest: { ...geloestBis(["R1", "R2", "R3", "R4"]), R5_P1: true }, inventar: [...start, ...ALLE_BEWEISE],
    flags: flagsBetreten(["R1", "R2", "R3", "R4", "R5"]), teil: { R5_P2: { index: 5 } }, punkte: 2300 }),
  fallpfadFrueh: grund({ phase: "fallpfad", raum: "R1" }),
  fallpfadSpaet: grund({ phase: "fallpfad", raum: "R5", geloest: geloestBis(["R1", "R2", "R3", "R4"]), inventar: [...start, ...ALLE_BEWEISE],
    punkte: 1840, punktelog: [{ wert: -10, grund: "hinweis", raum: "R1" }, { wert: -75, grund: "hinweis", raum: "R3" }] }),
  fallpfadEnde: grund({ phase: "fallpfad", raum: null, beendet: true, geloest: geloestBis(["R1", "R2", "R3", "R4", "R5"]), inventar: [...start, ...ALLE_BEWEISE],
    punkte: 2515, punktelog: [{ wert: -10, grund: "hinweis", raum: "R1" }, { wert: -50, grund: "x", raum: "R5" }] }),
  bericht: grund({ phase: "fallpfad", raum: null, geloest: geloestBis(["R1", "R2", "R3", "R4", "R5"]), inventar: [...start, ...ALLE_BEWEISE],
    punkte: 2515, spielzeit: 74 * 60000, hinweise: { R1_P3: 1 }, optional: { R1_FOTO: true, R2_VISITE: true, R3_BANK: true } }),
};

const browser = await chromium.launch({ channel: "chrome", headless: true });
// DPR=1 verkleinert die Fotos (schnelle Durchsicht); ohne gilt die Pixeldichte des Geräts.
const kontext = await browser.newContext(GERAET ? { ...kontextOptionen(GERAET), ...(process.env.DPR ? { deviceScaleFactor: Number(process.env.DPR) } : {}) }
  : { viewport: { width: BREITE, height: HOEHE } });
if (GERAET) await kontext.addInitScript(sicherSkript(GERAET));
const page = await kontext.newPage();
const fehler = [];
const befunde = [];
page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
page.on("pageerror", (e) => fehler.push(e.message));
page.on("response", (r) => { if (r.status() >= 400) fehler.push(`HTTP ${r.status()}: ${r.url()}`); });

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
  // Einstellung „Große Schrift“ (GROSS=1) bleibt über das Löschen des Spielstands hinweg gesetzt.
  const einstellen = () => page.evaluate(([k, an]) => { if (an) localStorage.setItem(k, JSON.stringify({ textgross: true })); }, [EINSTELLUNGEN_SCHLUESSEL, GROSS]);
  if (!stand) { await page.evaluate(() => localStorage.clear()); await einstellen(); await page.reload(); await page.waitForSelector("[data-start]"); return; }
  await einstellen();
  await page.evaluate(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [SPEICHER_SCHLUESSEL, stand]);
  await page.reload();
  await tippe(page.locator('[data-start="fortsetzen"]'));
  await ruhe();
}

/** Führt Code mit ui (Oberfläche) im Browser aus, ohne auf Promises zu warten. */
const mitUi = (code, arg) => page.evaluate(([c, a]) => {
  const ui = window.spielTest.oberflaeche;
  // eslint-disable-next-line no-new-func
  new Function("ui", "arg", c)(ui, a);
}, [code, arg]);

let anzahl = 0;
// Mobil: JPEG (Qualität 70) statt PNG, damit 21 Geräte × 54 Ansichten in echter Pixeldichte wenig Platz brauchen.
// Die Pixel-Prüfungen messen auf eigenen Aufnahmen im Speicher, nicht auf diesen Dateien.
const knipse = (name) => page.screenshot(GERAET ? { path: join(AUSGABE, `${name}.jpg`), type: "jpeg", quality: 70 }
  : { path: join(AUSGABE, `${name}.png`) });
async function foto(name, { maus = [4, HOEHE - 4] } = {}) {
  if (!TOUCH) await page.mouse.move(...maus);
  await page.waitForTimeout(350);
  await knipse(name);
  anzahl += 1;
  for (const b of await page.evaluate(pruefeKontraste)) befunde.push(`${name}: Kontrast ${b}`);
  for (const b of await pruefeKontrastPixel(page)) befunde.push(`${name}: Kontrast ${b}`);
  for (const b of await page.evaluate(pruefeUeberlauf)) befunde.push(`${name}: Überlauf ${b}`);
  for (const b of await page.evaluate(pruefeTextUeberlappung)) befunde.push(`${name}: ${b}`);
  for (const b of await page.evaluate(pruefeDokumentDialog)) befunde.push(`${name}: ${b}`);
  for (const b of await page.evaluate(pruefeRaetselOhneScrollen)) befunde.push(`${name}: ${b}`);
  for (const b of await page.evaluate(pruefePrimaeraktion)) befunde.push(`${name}: ${b}`);
  for (const b of await page.evaluate(pruefeGrosseSchrift)) befunde.push(`${name}: ${b}`);
  for (const b of await page.evaluate(pruefeRundeBedienelemente)) befunde.push(`${name}: ${b}`);
  // Mobil: wirksame Schrift- und Zielgrößen, Hotspot-Trefferflächen, keine Hover-Regeln ohne (hover: hover),
  // keine scrollende Seite, nichts außerhalb der sicheren Fläche. Am Desktop prüfen sie Schrift und Seite ebenso.
  const sicher = GERAET?.sicher ?? { l: 0, r: 0, o: 0, u: 0 };
  for (const b of await page.evaluate(pruefeSeiteFest)) befunde.push(`${name}: ${b}`);
  for (const b of await page.evaluate(pruefeSichereFlaeche, sicher)) befunde.push(`${name}: ${b}`);
  // Schleife 17: Spielleiste ohne Überdeckung, feste Knopfleisten (auch „Auflegen“), Untertitel über Sheets
  for (const b of await page.evaluate(pruefeSpielleiste)) befunde.push(`${name}: ${b}`);
  for (const b of await page.evaluate(pruefeFesteLeiste)) befunde.push(`${name}: ${b}`);
  for (const b of await page.evaluate(pruefeUntertitelImSheet)) befunde.push(`${name}: ${b}`);
  if (TOUCH) {
    for (const b of await page.evaluate(pruefeSchriftgroesse)) befunde.push(`${name}: ${b}`);
    for (const b of await page.evaluate(pruefeHoverRegeln)) befunde.push(`${name}: ${b}`);
    for (const b of await page.evaluate(pruefeZielgroesse)) befunde.push(`${name}: ${b}`);
    for (const b of await page.evaluate(pruefeHotspotFlaechen)) befunde.push(`${name}: ${b}`);
  }
  // zuletzt: verändert den Fokus (Zeiger, dann Tastatur)
  for (const b of await pruefeFokusring(page)) befunde.push(`${name}: ${b}`);
}

const ANSICHTEN = [
  ["01_start", null, async () => {}],
  ["02_start_spielstand", "r1", async () => { await mitUi("ui.hauptmenue()"); }],
  ["03_einstellungen", null, async () => { await tippe(page.getByText(/Einstellungen/).first()); }],
  ["04_mitwirkende", null, async () => { await tippe(page.getByText(/Mitwirkende/).first()); }],
  ["05_frage_neues_spiel", "r1", async () => { await mitUi("ui.hauptmenue()"); await tippe(page.locator('[data-start="neu"]')); }],
  ["06_fallpfad_frueh", "fallpfadFrueh", async () => {}],
  ["07_fallpfad_spaet", "fallpfadSpaet", async () => {}],
  ["08_fallpfad_ende", "fallpfadEnde", async () => {}],
  ["09_zusammenfassung", "fallpfadSpaet", async () => { await tippe(page.locator('[data-knoten="R2"]')); }],
  ["10_raum_banner", "r1", async () => { await mitUi("ui.zielBanner(window.spielTest.text('R1_GOAL'))"); }, { bannerFrisch: true }],
  ["11_raum", "r1", async () => { await page.waitForTimeout(4300); }],
  ["12_raum_auswahl_toast", "r1Spaet", async () => { await tippe(page.locator('[data-item="I_PRISMA"]')); await mitUi("ui.toast('UI_KOMBI_NICHT')"); }],
  ["13_nahansicht_untertitel", "r1Ansicht", async () => { await page.waitForTimeout(4300); await mitUi("ui.untertitel.zeige('H_GEN_EXPLORE')"); }],
  ["14_hanne_blase", "r1", async () => { await page.waitForTimeout(4300); await mitUi("ui.hanneBlase('H_GEN_EXPLORE'); ui.untertitel.zeige('H_GEN_EXPLORE')"); }],
  ["15_hanne_stufen", "r1", async () => { await tippe(page.locator('[data-hud="hanne"]')); }],
  ["16_hanne_gekauft", "r1", async () => { await tippe(page.locator('[data-hud="hanne"]')); await ruhe(); await tippe(page.locator('[data-stufe="1"]')); }],
  ["17_hanne_ohne_ziel", "r1Fertig", async () => { await page.waitForTimeout(4300); await tippe(page.locator('[data-hud="hanne"]')); }],
  ["18_menue", "r1", async () => { await tippe(page.locator('[data-hud="menue"]')); }],
  ["19_spuren", "r1Spaet", async () => { await tippe(page.locator('[data-hud="spuren"] b')); }],
  ["20_gegenstand", "r1Spaet", async () => { await mitUi("ui.zeigeGegenstand('I_PRISMA')"); }],
  ["21_gegenstand_g07", "r1Spaet", async () => { await mitUi("ui.zeigeGegenstand('I_G07')"); }],
  ["22_dok_kurzbefund", "r1", async () => { await mitUi("ui.dokument('D_KURZBEFUND')"); }],
  ["23_dok_smartwatch", "r1", async () => { await mitUi("ui.dokument('D_SMARTWATCH')"); }],
  ["24_dok_katalog", "r1", async () => { await mitUi("ui.dokument('D_KATALOG')"); }],
  ["25_dok_brief_aufgabe", "r3", async () => { await mitUi("ui.dokument('D_PROVENIENZ')"); }],
  ["26_dok_fax", "r5", async () => { await mitUi("ui.dokument('D_CVR')"); }],
  ["27_fallakte_personen", "r5", async () => { await mitUi("ui.fallakte('personen')"); }],
  ["28_fallakte_aussagen", "r5", async () => { await mitUi("ui.fallakte('aussagen')"); }],
  ["29_fallakte_spuren", "r1Spaet", async () => { await mitUi("ui.fallakte('spuren')"); }],
  ["30_fallakte_zeitleiste", "r1Spaet", async () => { await mitUi("ui.spiel.z.geloest.R1_P2 = false; ui.fallakte('zeitleiste')"); }],
  ["31_r1p1_auswahl", "r1", async () => { await mitUi("ui.raetselPanel('R1_P1')"); await tippe(page.locator('[data-option="prisma"]')); }],
  ["32_r1p2_uhrzeit", "r1", async () => { await mitUi("ui.raetselPanel('R1_P2')"); await tippe(page.locator('[data-taste="2"]')); }],
  ["33_r1t_tuer", "r1", async () => { await mitUi("ui.raetselPanel('R1_T')"); }],
  ["34_r2p2_werte", "r1", async () => { await mitUi("ui.raetselPanel('R2_P2')"); }],
  ["35_r2p3_craquele", "r1", async () => { await mitUi("ui.raetselPanel('R2_P3')"); await tippe(page.locator('[data-wahl="A:echt"]')); }],
  ["36_r2t_alnum", "r1", async () => { await mitUi("ui.raetselPanel('R2_T')"); }],
  ["37_r3p2_vertraege", "r1", async () => { await mitUi("ui.raetselPanel('R3_P2')"); await tippe(page.locator('[data-vertrag="3"]')); }],
  ["38_r3p3_kette", "r5", async () => { await mitUi("ui.raetselPanel('R3_P3')"); }],
  ["39_r4p3_zuordnung", "r1", async () => { await mitUi("ui.raetselPanel('R4_P3')"); }],
  ["40_r4p4_raster", "r1", async () => { await mitUi("ui.raetselPanel('R4_P4')"); await tippe(page.locator('[data-wahl="wolff:aussen"]')); }],
  ["41_r4t_drehscheiben", "r1", async () => { await mitUi("ui.raetselPanel('R4_T')"); }],
  ["42_r5p1_beweiswand", "r5", async () => { await mitUi("ui.raetselPanel('R5_P1')"); await tippe(page.locator('[data-wahl="taeter:sander"]')); }],
  ["43_konfrontation", "r5", async () => { await mitUi("ui.raetselPanel('R5_P2')"); await ruhe(); await tippe(page.locator('[data-beweis="I_RFA"]')); }],
  ["44_konfrontation_wort", "r5Wort", async () => { await mitUi("ui.raetselPanel('R5_P2')"); }],
  ["45_feedback_richtig", "r1", async () => { await mitUi("ui.raetselPanel('R1_P1')"); await tippe(page.locator('[data-option="prisma"]')); await tippe(page.locator('[data-pruefen="R1_P1"]')); }],
  ["46_feedback_falsch", "r1", async () => { await mitUi("ui.raetselPanel('R1_P3')"); for (const z of "1111") await tippe(page.locator(`[data-taste="${z}"]`)); await tippe(page.locator('[data-pruefen="R1_P3"]')); }],
  ["47_rosette", "r1Sekretaer", async () => { await page.waitForTimeout(4300); }],
  ["48_sicherungsfeld", "r4Sicherung", async () => { await page.waitForTimeout(4300); await tippe(page.locator('[data-kreis="1"]')); }],
  ["49_adminpc_mappe", "r4Admin", async () => {
    await mitUi("fetch('daten/raeume/R4.json').then((r) => r.json()).then((r) => ui.mappe(r.ansichten.R4_ADMINPC.hotspots.find((h) => h.id === 'bildschirm').aktionen[1].mappe))");
  }],
  ["50_abschluss", "r1", async () => { await mitUi("ui.raumAbschluss('R1')"); }],
  ["51_bericht", "bericht", async () => { await mitUi("ui.zeigeBericht()"); }],
  ["52_sequenz", null, async () => {
    await page.evaluate(async () => {
      const { spieleSequenz } = await import("./js/ui/sequenz.js");
      const { daten } = await import("./js/daten.js");
      const ui = window.spielTest.oberflaeche;
      const seq = daten.sequenzen.PROLOG;
      const teil = seq.bilder[1];
      const spiel = { klang: { sprich: () => { ui.untertitel.zeige(teil.zeilen[0]); return new Promise(() => {}); }, weiter() {}, stoppe() {} }, ui: {} };
      spieleSequenz(document.querySelector('[data-ebene="bildschirm"]'), spiel, { ...seq, bilder: [teil] });
    });
    await page.waitForTimeout(500);
  }, { ohneRuhe: true }],
  ["53_pausenmenue_einstellungen", "r1", async () => { await tippe(page.locator('[data-hud="menue"]')); await ruhe(); await tippe(page.getByRole("button", { name: /Einstellungen/i }).last()); }],
  // Feedback 89: Raum mit Hotspots oben in der Mitte (Notlicht unter der Spielleiste?)
  ["54_raum_r4", "r4", async () => { await page.waitForTimeout(4300); }],
  // Schleife 17 (Feedback 94, 98, 99): zweites Wertefeld aktiv, langer Hanne-Anruf, Untertitel über Dokument und Rätsel
  ["55_r2p2_zweites_feld", "r1", async () => {
    await mitUi("ui.raetselPanel('R2_P2')");
    await ruhe();
    if (TOUCH) for (const z of "1938") await tippe(page.locator(`[data-wert-taste="${z}"]`));
    else { await page.locator(".wertfeld input").first().fill("1938"); await page.locator(".wertfeld input").nth(1).focus(); }
  }],
  ["56_hanne_zwei_hinweise", "r1", async () => {
    await tippe(page.locator('[data-hud="hanne"]'));
    for (const stufe of [1, 2]) { await ruhe(); await page.waitForTimeout(700); await tippe(page.locator(`[data-stufe="${stufe}"]`)); }
  }],
  ["57_dok_brief_untertitel", "r3", async () => { await mitUi("ui.dokument('D_PROVENIENZ')"); await ruhe(); await mitUi("ui.untertitel.zeige('H_GEN_EXPLORE')"); }],
  ["58_raetsel_untertitel_lang", "r5", async () => {
    await mitUi("ui.raetselPanel('R3_P3')");
    await ruhe();
    // Längste Seite aller Untertitel (bis 170 Zeichen): Der Kasten darf auch dann nichts vom Inhalt verdecken
    await mitUi("ui.untertitel.zeige(arg)", LAENGSTE_ZEILE);
  }],
];

if (!process.env.NUR) await rm(AUSGABE, { recursive: true, force: true }); // mit NUR nur einzelne Fotos ersetzen
await mkdir(AUSGABE, { recursive: true });
try {
  const nur = process.env.NUR ? new RegExp(process.env.NUR) : null;
  // Telefon hoch: Hinweis „Bitte quer halten“ statt Spiel; das Spiel ist pausiert und nicht bedienbar.
  // Tablet mit geteiltem Bildschirm (zu schmal): derselbe Hinweis-Kasten, aber „Fenster vergrößern“.
  const nurHinweis = ["telefon-hoch", "tablet-geteilt"].includes(GERAET?.klasse);
  const drehenErwartet = GERAET?.klasse === "telefon-hoch";
  if (nurHinweis) {
    for (const [name, stand] of [["01_start_hochkant", null], ["11_raum_hochkant", "r1"]]) {
      await page.goto(basis);
      await page.waitForSelector("[data-start]", { state: "attached" });
      if (stand) {
        await page.evaluate(([k, st]) => localStorage.setItem(k, JSON.stringify(st)), [SPEICHER_SCHLUESSEL, STAND[stand]]);
        await page.reload();
        await page.waitForSelector("[data-start]", { state: "attached" });
        // Fortsetzen per Skript (die Bühne ist gesperrt): so liegt der Raum unter dem Hinweis.
        await page.evaluate(() => document.querySelector('[data-start="fortsetzen"]').click());
        await page.waitForTimeout(600);
      }
      await page.waitForTimeout(300);
      await knipse(name);
      anzahl += 1;
      const zustand = await page.evaluate(async () => {
        const { istAngehalten } = await import("./js/pausenuhr.js");
        const hinweis = document.getElementById("zu-klein");
        return { sichtbar: !hinweis.hidden, drehen: hinweis.classList.contains("drehen"), titel: document.getElementById("zu-klein-titel").textContent,
          gesperrt: document.getElementById("buehne").inert, angehalten: istAngehalten() };
      });
      if (!zustand.sichtbar || zustand.drehen !== drehenErwartet) {
        befunde.push(`${name}: Hinweis ${drehenErwartet ? "„Bitte quer halten“" : "„Fenster vergrößern“"} fehlt (${JSON.stringify(zustand)})`);
      }
      if (!zustand.gesperrt || !zustand.angehalten) befunde.push(`${name}: Spiel läuft hochkant weiter (${JSON.stringify(zustand)})`);
      for (const b of await page.evaluate(pruefeSchriftgroesse)) befunde.push(`${name}: ${b}`);
      for (const b of await page.evaluate(pruefeSeiteFest)) befunde.push(`${name}: ${b}`);
      for (const b of await page.evaluate(pruefeSichereFlaeche, GERAET.sicher)) befunde.push(`${name}: ${b}`);
      for (const b of await page.evaluate(pruefeKontraste)) befunde.push(`${name}: Kontrast ${b}`);
    }
  }
  for (const [name, stand, aktion, optionen = {}] of (nurHinweis ? [] : ANSICHTEN)) {
    if (nur && !nur.test(name)) continue;
    await lade(stand ? STAND[stand] : null);
    // Banner aus dem Betreten abwarten, außer es soll fotografiert werden.
    await aktion();
    if (!optionen.ohneRuhe) await ruhe();
    await page.waitForTimeout(optionen.bannerFrisch ? 600 : 250);
    if (name.startsWith("0") && name.includes("fallpfad")) for (const b of await page.evaluate(pruefeFallpfad)) befunde.push(`${name}: ${b}`);
    await foto(name);
  }
  // Zu kleines Fenster (Desktop): unter 640 × 270 logischen Pixeln erscheint der Hinweis „Bitte Fenster vergrößern“.
  if (!GERAET && (!nur || nur.test("54_zu_klein"))) {
    await lade(STAND.r1);
    await page.setViewportSize({ width: 560, height: 300 });
    await page.waitForTimeout(300);
    await knipse("54_zu_klein");
    anzahl += 1;
    if (!(await page.evaluate(() => !document.getElementById("zu-klein").hidden))) befunde.push("54_zu_klein: Hinweis fehlt bei 560 × 300");
    await page.setViewportSize({ width: BREITE, height: HOEHE });
  }
  if (fehler.length) befunde.push(...fehler.map((f) => `Browser: ${f}`));
  console.log(`${anzahl} Bildschirmfotos in ${AUSGABE} (${GERAET ? `${process.env.GERAET}, Touch, ` : ""}${BREITE}×${HOEHE}${GROSS ? ", große Schrift" : ""})`);
  if (befunde.length) { console.log(`\nBefunde (${befunde.length}):\n${[...new Set(befunde)].join("\n")}`); process.exitCode = 1; }
} catch (e) {
  console.error(e.stack ?? e.message);
  await knipse("00_fehler").catch(() => {});
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
