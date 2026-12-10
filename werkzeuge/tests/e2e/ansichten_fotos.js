// Bildschirmfotos aller Raumansichten mit umrandeten Hotspots (Kontrolle der Koordinaten nach einem neuen Bildstand).
// Aufruf: node werkzeuge/tests/e2e/ansichten_fotos.js [ordner]   ·   Standard: testausgabe/bilder-rev3/
// Je Ansicht ein Foto im Anfangszustand, dazu die Zustände, in denen ein anderes Bild oder andere Hotspots gelten.
import { createServer } from "node:http";
import { readFile, mkdir, rm } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { neuerZustand, SPEICHER_SCHLUESSEL } from "../../../spiel/js/zustand.js";

const WURZEL = fileURLToPath(new URL("../../../", import.meta.url));
const AUSGABE = join(WURZEL, process.argv[2] ?? join("testausgabe", "bilder-rev3"));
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

const spiel = await json("spiel/daten/spiel.json");
const RAEUME = ["R1", "R2", "R3", "R4", "R5"];
const raeume = Object.fromEntries(await Promise.all(RAEUME.map(async (id) => [id, await json(`spiel/daten/raeume/${id}.json`)])));

/** Zusätzliche Zustände je Ansicht (Name → Änderungen am Zustand). */
const EXTRA = {
  R1: { prisma: { inventar: ["I_PRISMA"] } },
  R1_SCHREIBTISCH: { genommen: { inventar: ["I_PRISMA", "I_BRIEFOEFFNER"], flags: { brieffoeffner_genommen: true }, geloest: { R1_P3: true } } },
  R1_SEKRETAER: { geloest: { geloest: { R1_P5: true }, inventar: ["I_NOTIZBUCH"] } },
  R1_FENSTER: { licht: { flags: { r1_licht: true } } },
  R2: { genommen: { flags: { uv_eingesteckt: true, bleistift_genommen: true } } },
  R2_WERKBANK: { genommen: { flags: { uv_eingesteckt: true, bleistift_genommen: true }, geloest: { R2_P1: true } } },
  R2_RFA: { gedruckt: { geloest: { R2_P2: true }, inventar: ["I_RFA"] } },
  R2_PINNWAND: { visitenkarte: { optional: { R2_VISITE: true } } },
  R3: { cvr: { inventar: ["I_CVR"] } },
  R3_LEUCHTTISCH: { provenienz: { geloest: { R3_P1: true }, inventar: ["I_PROVENIENZ"] } },
  R3_FAX: { cvr: { inventar: ["I_CVR"] } },
  R4: { strom: { flags: { strom: true } }, gedruckt: { flags: { strom: true }, geloest: { R4_P4: true }, inventar: ["I_ZUTRITT", "I_WLAN"] } },
  R4_ADMINPC: { gedruckt: { flags: { strom: true }, geloest: { R4_P4: true }, inventar: ["I_ZUTRITT", "I_WLAN"] } },
  R5: { tag: { geloest: { R5_P1: true } } },
};

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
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
  await page.evaluate(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [SPEICHER_SCHLUESSEL, stand]);
  await page.reload();
  await page.locator('[data-start="fortsetzen"]').click();
  await ruhe();
}

async function foto(datei) {
  await page.mouse.move(960, 38); // über der Uhr in der Spielleiste: kein Hotspot im Hover
  await page.waitForTimeout(250);
  await page.screenshot({ path: join(AUSGABE, `${datei}.png`) });
}

async function zeige(stand, datei) {
  await lade(stand);
  await page.addStyleTag({ content: `
    .banner-ebene, .hotspot-name { display: none !important; }
    .hotspot { outline: 2px solid #ff3355 !important; outline-offset: -2px; background: rgba(255, 51, 85, .08) !important; }
    .hotspot.teil { outline-style: dashed !important; }
    .hotspot[data-hotspot]::after { content: attr(data-hotspot); position: absolute; left: 2px; top: 2px; font: 700 11px/1 sans-serif;
      color: #fff; background: #ff3355; padding: 2px 4px; border-radius: 3px; }` });
  await page.evaluate(() => document.activeElement?.blur());
  // Texte auf Papier, Bildschirmen und Karten dürfen nicht über ihren Rahmen laufen.
  const ueberlauf = await page.evaluate(() => [...document.querySelectorAll(".szene .overlay-text")]
    .filter((el) => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)
    .map((el) => `${el.textContent.slice(0, 30)} (${el.scrollWidth}×${el.scrollHeight} > ${el.clientWidth}×${el.clientHeight})`));
  ueberlauf.forEach((u) => befunde.push(`${datei}: Text läuft über: ${u}`));
  await foto(datei);
}

/** Zeigt ein Sequenzbild mit Ausschnitt und der längsten Untertitelseite seiner Zeilen (wie im Spiel, aber angehalten). */
async function sequenzFoto(id, nr, teil) {
  await page.evaluate(async ([id, teil]) => {
    const { spieleSequenz } = await import("./js/ui/sequenz.js");
    const { Untertitel, seiten } = await import("./js/ui/untertitel.js");
    const { daten, t } = await import("./js/daten.js");
    const untertitel = new Untertitel(document.querySelector('[data-ebene="untertitel"]'), document.querySelector('[data-ebene="blase"]'), { untertitel: true }, () => {});
    const zeile = [...teil.zeilen].sort((a, b) => seiten(t(b))[0].length - seiten(t(a))[0].length)[0];
    window.sequenzWeiter?.();
    const spiel = { klang: { sprich: () => { untertitel.zeige(zeile); return new Promise((r) => { window.sequenzWeiter = r; }); }, weiter() {}, stoppe() {} }, ui: {} };
    spieleSequenz(document.querySelector('[data-ebene="bildschirm"]'), spiel, { ...daten.sequenzen[id], bilder: [teil] });
    const bild = document.querySelector(".sequenz-bild");
    await (bild.complete ? Promise.resolve() : new Promise((r) => { bild.onload = r; }));
  }, [id, teil]);
  await page.waitForTimeout(600);
  await page.screenshot({ path: join(AUSGABE, `SEQ_${id}_${nr}_${teil.bild}.png`) });
}

await rm(AUSGABE, { recursive: true, force: true });
await mkdir(AUSGABE, { recursive: true });
let anzahl = 0;
try {
  const fallpfad = { ...neuerZustand(spiel.startinventar), phase: "fallpfad", raum: "R1" };
  await zeige(fallpfad, "00_FALLPFAD");
  anzahl += 1;
  for (const raum of RAEUME) {
    const namen = [raum, ...Object.keys(raeume[raum].ansichten ?? {})];
    for (const name of namen) {
      const grund = { ...neuerZustand(spiel.startinventar), phase: "raum", raum, ansichten: name === raum ? [] : [name] };
      for (const [zusatz, aenderung] of [["", {}], ...Object.entries(EXTRA[name] ?? {})]) {
        const stand = { ...grund, ...aenderung, inventar: [...grund.inventar, ...(aenderung.inventar ?? [])],
          flags: { ...(aenderung.flags ?? {}) } };
        await zeige(stand, `${name}${zusatz ? `__${zusatz}` : ""}`);
        anzahl += 1;
      }
    }
  }
  // Fallakte, Reiter „Spuren“ (Papier) und die Pflichtspuren aus der Spielleiste (dunkel)
  const spaet = { ...neuerZustand(spiel.startinventar), phase: "raum", raum: "R1", inventar: [...spiel.startinventar, "I_PRISMA", "I_NOTIZBUCH", "I_G07"],
    geloest: { R1_P1: true, R1_P3: true, R1_P5: true }, flags: { "gelesen:D_KURZBEFUND": true, "gelesen:D_SMARTWATCH": true, "gelesen:D_KATALOG": true } };
  await lade(spaet);
  await page.locator('[data-hud="fallakte"]').click();
  await page.locator('[data-reiter="spuren"]').click();
  await ruhe();
  await foto("FALLAKTE_SPUREN");
  await page.keyboard.press("Escape");
  await ruhe();
  await page.locator('[data-hud="spuren"] b').click();
  await ruhe();
  await foto("SPIELLEISTE_SPUREN");
  anzahl += 2;
  // Sequenzbilder mit Ausschnitt und Untertitel
  const sequenzen = await json("spiel/daten/sequenzen.json");
  await page.goto(basis);
  await page.waitForSelector('[data-start="neu"]');
  for (const [id, sequenz] of Object.entries(sequenzen)) {
    for (const [nr, teil] of sequenz.bilder.entries()) {
      await sequenzFoto(id, nr + 1, teil);
      anzahl += 1;
    }
  }
  if (fehler.length) throw new Error(fehler.join("\n"));
  if (befunde.length) throw new Error(befunde.join("\n"));
  console.log(`${anzahl} Bildschirmfotos in ${AUSGABE}`);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
