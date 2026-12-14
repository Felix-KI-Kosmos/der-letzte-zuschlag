// Spielt das ganze Spiel einmal im echten Browser durch (installiertes Google Chrome, kein Playwright-Browser).
// Aufruf: npm run test:e2e   ·   Bildschirmfotos landen in testausgabe/e2e/ (wird nicht ausgeliefert).
// Touch (npm run test:mobil): GERAET=<Name aus geraete.js> spielt dasselbe per Antippen auf dem emulierten Gerät
// (Fotos in testausgabe/mobil/<gerät>/durchspielen/). Reine Tastaturprüfungen laufen nur am Desktop; statt des zu kleinen
// Fensters wird das Gerät gedreht.
import { createServer } from "node:http";
import { readFile, mkdir, rm } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { waehleBild } from "../../../spiel/js/logik/bedingungen.js";
import { pruefeKontraste, pruefeKontrastPixel, pruefeUeberlauf, pruefeFallpfad, pruefeTextUeberlappung, pruefeDokumentDialog } from "./ui_pruefungen.js";
import { GERAETE, kontextOptionen, sicherSkript } from "./geraete.js";

const GERAET = process.env.GERAET ? GERAETE[process.env.GERAET] : null;
if (process.env.GERAET && !GERAET) throw new Error(`Unbekanntes Gerät ${process.env.GERAET}`);
const TOUCH = Boolean(GERAET);
const BREITE = GERAET?.breite ?? 1280;
const HOEHE = GERAET?.hoehe ?? 720;
const WURZEL = fileURLToPath(new URL("../../../", import.meta.url));
const AUSGABE = TOUCH ? join(WURZEL, "testausgabe", "mobil", process.env.GERAET, "durchspielen") : join(WURZEL, "testausgabe", "e2e");
// Mobil: Fotos als JPEG (Platz sparen), Desktop wie bisher PNG
const ENDUNG = TOUCH ? "jpg" : "png";
const FOTO = TOUCH ? { type: "jpeg", quality: 70 } : {};
const TYPEN = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp", ".mp3": "audio/mpeg",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
};

function starteServer() {
  const server = createServer(async (anfrage, antwort) => {
    const pfad = normalize(decodeURIComponent(new URL(anfrage.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
    const datei = join(WURZEL, pfad.endsWith("/") ? `${pfad}index.html` : pfad);
    try {
      const inhalt = await readFile(datei);
      antwort.writeHead(200, { "content-type": TYPEN[extname(datei)] ?? "application/octet-stream" });
      antwort.end(inhalt);
    } catch {
      antwort.writeHead(404);
      antwort.end("nicht gefunden");
    }
  });
  return new Promise((r) => server.listen(0, "127.0.0.1", () => r(server)));
}

const server = await starteServer();
const basis = `http://127.0.0.1:${server.address().port}/spiel/?test=1`;
await rm(AUSGABE, { recursive: true, force: true });
await mkdir(AUSGABE, { recursive: true });

const browser = await chromium.launch({ channel: "chrome", headless: true });
const kontext = await browser.newContext(TOUCH ? kontextOptionen(GERAET) : { viewport: { width: BREITE, height: HOEHE } });
if (TOUCH) await kontext.addInitScript(sicherSkript(GERAET));
const page = await kontext.newPage();
/** Klick am Desktop, Antippen auf dem Touchgerät. */
const druecke = (ziel) => (TOUCH ? ziel.tap() : ziel.click());
const fehler = [];
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") fehler.push(`Konsole (${m.type()}): ${m.text()}`); });
page.on("pageerror", (e) => fehler.push(`Seitenfehler: ${e.message}`));
page.on("response", (r) => { if (r.status() >= 400) fehler.push(`HTTP ${r.status()}: ${r.url()}`); });
// Bildvarianten ohne gebaute Datei dürfen nie angefragt werden, auch nicht beim Vorladen.
const verfuegbar = new Set(JSON.parse(await readFile(join(WURZEL, "spiel", "assets", "bilder", "verfuegbar.json"), "utf8")));
const bildAnfragen = new Set();
page.on("request", (r) => {
  const id = /\/assets\/bilder\/([A-Z0-9_]+)\.webp$/.exec(new URL(r.url()).pathname)?.[1];
  if (!id) return;
  bildAnfragen.add(id);
  if (!verfuegbar.has(id)) fehler.push(`Anfrage auf nicht gebautes Bild ${id}`);
});
/** Bild-ID des Szenenbilds der aktuellen Ansicht. */
const szenenbild = () => page.evaluate(() => /([A-Z0-9_]+)\.webp$/.exec(document.querySelector(".szene .szenenbild").src)?.[1]);
// Sollbild wie im Spiel: waehleBild() mit den Raumdaten von der Platte und der geladenen verfuegbar.json
// (kennt also auch den Rückfall von einer fehlenden Kombination auf die passende Einzelvariante).
const raeume = Object.fromEntries(await Promise.all(["R1", "R2", "R3", "R4", "R5"].map(async (id) =>
  [id, JSON.parse(await readFile(join(WURZEL, "spiel", "daten", "raeume", `${id}.json`), "utf8"))])));
const bildDaten = { raeume, verfuegbareBilder: verfuegbar };
let bildPruefungen = 0;
/** Vergleicht das Szenenbild mit dem Sollbild der aktuellen Ansicht. Mit „ideal“ wird zusätzlich gemeldet, welche Variante der Zustand verlangt. */
async function erwarteBild(ideal) {
  const z = await zustand();
  if (z.phase !== "raum" || !(await page.locator(".szene .szenenbild").count())) return;
  const id = z.ansichten.at(-1) ?? z.raum;
  const ansicht = id === z.raum ? raeume[z.raum] : raeume[z.raum].ansichten[id];
  const soll = waehleBild(ansicht, z, bildDaten);
  const ist = await szenenbild();
  bildPruefungen += 1;
  if (ist !== soll) throw new Error(`Szenenbild ${id}: ${ist}, erwartet ${soll}`);
  if (ideal) log(`✓ Szenenbild ${ist}${ist !== ideal ? ` (${ideal} nicht gebaut → Rückfall)` : ""}`);
}

let schritt = 0;
let fotoNr = 0;
const log = (text) => console.log(`  ${String(++schritt).padStart(3)} ${text}`);

async function ruhe() {
  let stabil = 0;
  const ende = Date.now() + 20000;
  while (stabil < 3) {
    if (Date.now() > ende) throw new Error("Spiel kommt nicht zur Ruhe");
    stabil = (await page.evaluate(() => window.spielTest?.ruhig() ?? false)) ? stabil + 1 : 0;
    await page.waitForTimeout(40);
  }
}
const zustand = () => page.evaluate(() => window.spielTest.zustand());
async function klick(selektor, text = selektor) {
  await ruhe();
  log(text);
  await druecke(page.locator(selektor).last());
  await ruhe();
  await pruefePanel();  await pruefeFokusfalle();
}
// Befunde zur Bedienbarkeit werden gesammelt und am Ende gemeinsam gemeldet.
const befunde = new Set();

/**
 * Prüft für alle Hotspots der aktuellen Ansicht, ob ihre Mitte wirklich den Hotspot trifft (nichts liegt darüber).
 * Telefon quer (docs/10 §13): Spielleiste und Inventar liegen dort auf einem größeren Teil des Bildrands. Dann genügt
 * eine freie, antippbare Fläche von mindestens 44 × 44 Pixeln im Hotspot (Raster aus Punkten im Abstand 4 px); die Plätze
 * der einklappbaren Inventarleiste zählen dabei nicht, solange kein Gegenstand gewählt ist.
 */
async function pruefeHotspots() {
  const verdeckt = await page.evaluate((telefon) => [...document.querySelectorAll(".szene [data-hotspot]")].flatMap((el) => {
    const r = el.getBoundingClientRect();
    const treffer = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (treffer?.closest("[data-hotspot]") === el) return [];
    if (telefon) {
      // Die Inventarleiste lässt sich einklappen (ohne gewählten Gegenstand): Was nur unter ihren Plätzen liegt, erreicht
      // ein Spieler nach einem Tipp auf den Schalter. Deshalb zählen die Plätze dann nicht als Verdeckung.
      const schalter = document.querySelector(".inventar-schalter");
      const klappbar = schalter && getComputedStyle(schalter).display !== "none" && !document.querySelector(".auswahlleiste");
      const frei = (x, y) => document.elementsFromPoint(x, y).find((e) => !(klappbar && e.closest(".inventar .slots")))?.closest("[data-hotspot]") === el;
      // Trefferfläche ist auf Touchgeräten mindestens 44 × 44 (::after, ui/szene.js)
      const cx = r.left + r.width / 2; const cy = r.top + r.height / 2;
      const f = { l: Math.min(r.left, cx - 22), o: Math.min(r.top, cy - 22), r: Math.max(r.right, cx + 22), u: Math.max(r.bottom, cy + 22) };
      for (let y = f.o + 22; y <= f.u - 22; y += 4) {
        for (let x = f.l + 22; x <= f.r - 22; x += 4) {
          if ([[0, 0], [-20, -20], [20, -20], [-20, 20], [20, 20], [0, -20], [0, 20], [-20, 0], [20, 0]].every(([dx, dy]) => frei(x + dx, y + dy))) return [];
        }
      }
    }
    const was = treffer ? `${treffer.tagName.toLowerCase()}.${[...treffer.classList].join(".")}` : "nichts";
    return [`Hotspot ${document.querySelector(".szene").dataset.ansicht}/${el.dataset.hotspot}: ${telefon ? "keine freie Fläche von 44 × 44 px, Mitte" : "Mitte"} verdeckt von ${was}`];
  }), TOUCH && Math.min(BREITE, HOEHE) < 600);
  verdeckt.forEach((b) => befunde.add(b));
  await pruefeSchilder();
}

/**
 * Hovert jeden Hotspot der Ansicht und prüft das Namensschild: sichtbar, ganz auf der Bühne und von keinem festen
 * Knopf (Spielleiste, Inventar, Fallakte, Zurück) überdeckt. Gleiche Auswahl wie FESTE_BEDIENELEMENTE in szene.js.
 */
async function pruefeSchilder() {
  const probleme = await page.evaluate(() => {
    if (document.querySelector(".dialog-huelle")) return [];
    const fest = ".hud button, .hud .feld, .auswahlleiste, .inventar button, .zurueck-ebene button";
    const buehne = document.querySelector(".buehne").getBoundingClientRect();
    const ansicht = document.querySelector(".szene").dataset.ansicht;
    const fehler = [];
    for (const el of document.querySelectorAll(".szene [data-hotspot]")) {
      el.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
      const schild = el.querySelector(".hotspot-name");
      const r = schild.getBoundingClientRect();
      const name = `Schild ${ansicht}/${el.dataset.hotspot}`;
      if (getComputedStyle(schild).opacity !== "1" || r.width === 0) fehler.push(`${name}: beim Hover unsichtbar`);
      if (r.left < buehne.left - 0.5 || r.top < buehne.top - 0.5 || r.right > buehne.right + 0.5 || r.bottom > buehne.bottom + 0.5) {
        fehler.push(`${name}: ragt aus der Bühne`);
      }
      for (const k of document.querySelectorAll(fest)) {
        if (k.offsetParent === null) continue;
        const q = k.getBoundingClientRect();
        if (r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top) {
          fehler.push(`${name}: liegt unter ${k.dataset.hud ? `HUD ${k.dataset.hud}` : k.className || k.tagName}`);
        }
      }
      el.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" }));
    }
    return fehler;
  });
  probleme.forEach((b) => befunde.add(b));
}

/** Prüft im obersten Rätsel-Dialog, ob alle Bedienelemente ohne Scrollen sichtbar und anklickbar sind. */
async function pruefePanel() {
  for (const b of await page.evaluate(pruefeDokumentDialog)) befunde.add(b);
  const probleme = await page.evaluate(() => {
    const dialog = document.querySelector(".dialog-huelle:last-child .dialog");
    if (!dialog || dialog.dataset.geprueft) return [];
    if (!dialog.matches(".raetsel-dialog, .konfrontation-dialog")) return [];
    dialog.dataset.geprueft = "1";
    const name = dialog.querySelector(".dialog-titel")?.textContent ?? "?";
    const bereich = dialog.querySelector(".dialog-inhalt");
    const rahmen = bereich.getBoundingClientRect();
    const fehler = [];
    // Telefon quer (docs/10 §13): Das Blatt darf scrollen, die Knopfleiste steht fest; PRÜFEN ist ohne Scrollen
    // antippbar, jedes andere Element, sobald es in den sichtbaren Teil gescrollt ist.
    const kompakt = document.documentElement.classList.contains("format-kompakt");
    const start = bereich.scrollTop;
    const gescrollt = new Map();
    if (!kompakt && bereich.scrollHeight > bereich.clientHeight + 1) fehler.push(`Panel „${name}“: Inhalt muss gescrollt werden`);
    for (const el of dialog.querySelectorAll("button, input, select")) {
      if (el.closest("[hidden]") || el.offsetParent === null) continue;
      if (kompakt && !el.matches("[data-pruefen], [data-vorlegen]")) {
        // In jedem Scrollbereich zwischen Element und Blatt in die Mitte holen (senkrecht und waagerecht, z. B. Unterlagen)
        for (let e = el.parentElement; e && e !== dialog.parentElement; e = e.parentElement) {
          const st = getComputedStyle(e);
          const a = e.getBoundingClientRect(); const q = el.getBoundingClientRect();
          if (/auto|scroll/.test(st.overflowY) && e.scrollHeight > e.clientHeight + 1) { gescrollt.set(e, gescrollt.get(e) ?? [e.scrollLeft, e.scrollTop]); e.scrollTop += q.top - a.top - (a.height - q.height) / 2; }
          if (/auto|scroll/.test(st.overflowX) && e.scrollWidth > e.clientWidth + 1) { gescrollt.set(e, gescrollt.get(e) ?? [e.scrollLeft, e.scrollTop]); e.scrollLeft += q.left - a.left - (a.width - q.width) / 2; }
        }
      } else bereich.scrollTop = start;
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const innen = el.closest(".dialog-kopf") || (y > rahmen.top && y < rahmen.bottom && x > rahmen.left && x < rahmen.right);
      const treffer = document.elementFromPoint(x, y);
      if (!innen || !(treffer === el || el.contains(treffer))) {
        fehler.push(`Panel „${name}“: ${el.dataset ? Object.entries(el.dataset).map(([k, v]) => `${k}=${v}`).join(",") || el.textContent.trim() : el.tagName} nicht sichtbar`);
      }
    }
    for (const [e, [x, y]] of gescrollt) { e.scrollLeft = x; e.scrollTop = y; }
    bereich.scrollTop = start;
    return fehler;
  });
  probleme.forEach((b) => befunde.add(b));
}

/**
 * Fokusfalle im obersten Dialog (einmal je Dialog). Die Liste der Bedienelemente ermittelt der Test unabhängig
 * vom Spielcode: sichtbare, aktivierbare button, input, select, textarea, a[href] und [tabindex] ≥ 0 (je Radiogruppe
 * nur das gewählte Feld). Ab dem ersten Element muss jedes Tab den Fokus auf das nächste Element der Liste bewegen
 * (zyklisch), jedes Shift+Tab auf das vorige; eine Runde erreicht so jedes Element genau einmal und nie etwas außerhalb.
 */
async function pruefeFokusfalle() {
  if (TOUCH) return; // Tastaturprüfung: läuft am Desktop
  const info = await page.evaluate(() => {
    const d = document.querySelector(".dialog-huelle:last-child .dialog");
    if (!d || d.dataset.fokusGeprueft) return null;
    d.dataset.fokusGeprueft = "1";
    window.fokusVorTest = document.activeElement;
    const sichtbar = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden" && !el.closest("[hidden], [inert]");
    const alle = [...d.querySelectorAll("button, input, select, textarea, a[href], [tabindex]")].filter((el) =>
      !el.disabled && sichtbar(el) && !(el.hasAttribute("tabindex") && Number(el.getAttribute("tabindex")) < 0) && el.type !== "hidden");
    const liste = alle.filter((el) => {
      if (el.type !== "radio" || el.checked) return true;
      const gruppe = alle.filter((r) => r.type === "radio" && r.name === el.name);
      return !gruppe.some((r) => r.checked) && gruppe[0] === el;
    });
    liste.forEach((el, i) => { el.dataset.fokusNr = String(i); });
    const beschreibe = (el) => el.getAttribute("aria-label") || el.textContent.trim().slice(0, 20) || el.tagName.toLowerCase();
    return { name: d.querySelector(".dialog-titel")?.textContent || d.className, namen: liste.map(beschreibe) };
  });
  if (!info) return;
  const n = info.namen.length;
  const wo = () => page.evaluate(() => {
    const d = document.querySelector(".dialog-huelle:last-child .dialog");
    const a = document.activeElement;
    if (a?.dataset?.fokusNr !== undefined && d?.contains(a)) return Number(a.dataset.fokusNr);
    return `${a?.tagName.toLowerCase()}.${[...(a?.classList ?? [])].join(".")}`;
  });
  try {
    if (!n) return;
    for (const [taste, schritt] of [["Tab", 1], ["Shift+Tab", -1]]) {
      await page.evaluate(() => document.querySelector('.dialog-huelle:last-child [data-fokus-nr="0"]').focus());
      let erwartet = 0;
      for (let i = 0; i < n + 1; i += 1) {
        await page.keyboard.press(taste);
        erwartet = (erwartet + schritt + n) % n;
        const ist = await wo();
        if (ist !== erwartet) {
          const istText = typeof ist === "number" ? `„${info.namen[ist]}“` : ist;
          befunde.add(`Fokusfalle „${info.name}“: ${taste} Nr. ${i + 1} landet auf ${istText} statt auf „${info.namen[erwartet]}“`);
          return;
        }
      }
    }
  } finally {
    await page.evaluate(() => {
      document.querySelectorAll("[data-fokus-nr]").forEach((el) => delete el.dataset.fokusNr);
      if (window.fokusVorTest?.isConnected) window.fokusVorTest.focus({ preventScroll: true });
      window.fokusVorTest = null;
    });
  }
}

/** Ist der Fokus auf dem Element mit diesem Selektor? */
const fokusAuf = (selektor) => page.evaluate((sel) => Boolean(document.activeElement?.matches(sel)), selektor);

/** Drückt Escape (Touch: tippt ×), bis kein Dialog mehr offen ist (das erste Esc kann eine laufende Sprachzeile beenden). */
async function escBisZu() {
  for (let i = 0; i < 4 && (await page.locator(".dialog-huelle").count()); i += 1) {
    await ruhe();
    if (TOUCH) await druecke(page.locator(".dialog-huelle:last-child :is(.schliessen, .auflegen)").last());
    else await page.keyboard.press("Escape");
  }
  await ruhe();
}
/** Fallakte öffnen: am Desktop per Taste F (prüft die Tastenkürzel), auf dem Touchgerät über den Knopf. */
async function fallakte() {
  if (TOUCH) await klick('[data-hud="fallakte"]', "Fallakte antippen");
  else await page.keyboard.press("f");
  await page.waitForSelector(".fallakte-dialog");
}

async function hotspot(id) {
  await ruhe();
  log(`Hotspot ${id}`);
  await pruefeHotspots();
  const ziel = page.locator(`[data-hotspot="${id}"]`).last();
  const box = await ziel.boundingBox();
  const mitte = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const trifft = await page.evaluate(({ x, y, id }) => document.elementFromPoint(x, y)?.closest("[data-hotspot]")?.dataset.hotspot === id, { ...mitte, id });
  if (trifft) await (TOUCH ? page.touchscreen.tap(mitte.x, mitte.y) : page.mouse.click(mitte.x, mitte.y));
  else await ziel.dispatchEvent("click");
  await ruhe();
  await erwarteBild();
  await pruefePanel();
  await pruefeFokusfalle();
}
// Hanne hat kein ×: dort beendet „Auflegen“ das Gespräch.
const schliesse = () => klick(".dialog-huelle:last-child :is(.schliessen, .auflegen)", "Dialog schließen");
const weiter = () => klick('[data-feedback="weiter"]', "Feedback: Weiter");
const nochmal = () => klick('[data-feedback="nochmal"]', "Feedback: Nochmal");
const zurueck = () => klick("[data-zurueck]", "Zurück");

/**
 * Befund 79: Reiter nach dem WAI-ARIA-Muster. Nur der aktive Reiter ist in der Tab-Reihenfolge; ←/→ wechseln (umlaufend),
 * Pos1/Ende zum ersten/letzten Reiter, jeweils sofort mit Inhalt; aria-selected und aria-controls stimmen.
 */
async function reiterPerTastatur(was) {
  if (TOUCH) return;
  const lage = () => page.evaluate(() => {
    const reiter = [...document.querySelectorAll(".dialog-huelle:last-child [role='tab']")];
    const a = document.activeElement;
    const panel = document.getElementById(reiter.find((r) => r.getAttribute("aria-selected") === "true")?.getAttribute("aria-controls") ?? "");
    return {
      n: reiter.length, fokus: reiter.indexOf(a),
      gewaehlt: reiter.findIndex((r) => r.getAttribute("aria-selected") === "true"),
      inTabFolge: reiter.filter((r) => r.tabIndex === 0).length,
      panel: Boolean(panel?.matches("[role='tabpanel']")),
    };
  });
  await page.locator(".dialog-huelle:last-child [role='tab'][aria-selected='true']").focus();
  const start = await lage();
  const erwarte = async (taste, ziel) => {
    await page.keyboard.press(taste);
    await ruhe();
    const l = await lage();
    if (l.fokus !== ziel || l.gewaehlt !== ziel || l.inTabFolge !== 1 || !l.panel) {
      befunde.add(`${was}: ${taste} führt auf Reiter ${l.fokus} (gewählt ${l.gewaehlt}, ${l.inTabFolge} in der Tab-Folge, Panel ${l.panel ? "ok" : "fehlt"}) statt ${ziel}`);
      return false;
    }
    return true;
  };
  const n = start.n;
  const ok = start.inTabFolge === 1 && await erwarte("ArrowRight", (start.gewaehlt + 1) % n) && await erwarte("End", n - 1)
    && await erwarte("ArrowRight", 0) && await erwarte("ArrowLeft", n - 1) && await erwarte("Home", 0);
  if (start.inTabFolge !== 1) befunde.add(`${was}: ${start.inTabFolge} Reiter in der Tab-Folge statt 1`);
  // Tab verlässt die Reiterleiste (kein zweiter Reiter in der Tab-Folge)
  await page.keyboard.press("Tab");
  if (await page.evaluate(() => document.activeElement?.getAttribute("role") === "tab")) befunde.add(`${was}: Tab springt zum nächsten Reiter statt aus der Leiste`);
  else if (ok) log(`✓ ${was}: Reiter per ←/→/Pos1/Ende, nur der aktive Reiter in der Tab-Folge`);
}

/**
 * Befund 70: Der überlaufende Scrollbereich des obersten Dialogs ist per Tastatur bis zum Ende lesbar. Tab erreicht ihn
 * als benannte Region; Ende, Pos1 und Bild↓ bewegen ihn; ↓ auf einem Knopf scrollt ebenfalls. muss = er muss überlaufen.
 */
async function liesPerTastatur(was, muss = true) {
  await ruhe();
  if (TOUCH) return;
  const lage = () => page.evaluate(() => {
    const b = document.querySelector(".dialog-huelle:last-child [data-scroll-fokus]");
    const a = document.activeElement;
    return b ? { top: Math.round(b.scrollTop), max: b.scrollHeight - b.clientHeight, auf: a === b, rolle: b.getAttribute("role"),
      name: b.getAttribute("aria-label") || (b.getAttribute("aria-labelledby") ?? "").split(/\s+/).map((id) => document.getElementById(id)?.textContent.trim() ?? "").join(" ").trim(),
      knopf: Boolean(a?.matches("button") && document.querySelector(".dialog-huelle:last-child")?.contains(a)) } : null;
  });
  let l = await lage();
  if (!l) {
    const ueberlauf = await page.evaluate(() => [...document.querySelectorAll(".dialog-huelle:last-child .dialog *")].some((el) => {
      const o = getComputedStyle(el).overflowY;
      return (o === "auto" || o === "scroll") && el.scrollHeight > el.clientHeight + 1;
    }));
    if (ueberlauf) befunde.add(`${was}: Inhalt läuft über, aber kein Scrollbereich ist per Tastatur lesbar`);
    else if (muss) befunde.add(`${was}: Inhalt läuft nicht über, der Tastaturtest wäre wirkungslos`);
    else log(`${was}: passt ohne Scrollen`);
    return;
  }
  for (let i = 0; i < 20 && !l.auf; i += 1) { await page.keyboard.press("Tab"); l = await lage(); }
  if (!l.auf) { befunde.add(`${was}: Tab erreicht den Scrollbereich nicht`); return; }
  if (!["region", "tabpanel"].includes(l.rolle) || !l.name) befunde.add(`${was}: Scrollbereich ohne Region oder Namen (${l.rolle}, „${l.name}“)`);
  await page.keyboard.press("Home");
  for (let i = 0; i < 40 && (await lage()).top < (await lage()).max - 1; i += 1) await page.keyboard.press("PageDown");
  l = await lage();
  if (l.top < l.max - 1) befunde.add(`${was}: Bild↓ erreicht das Ende nicht (${l.top} von ${l.max})`);
  await page.keyboard.press("Home");
  if ((await lage()).top !== 0) befunde.add(`${was}: Pos1 scrollt nicht an den Anfang`);
  await page.keyboard.press("End");
  l = await lage();
  if (l.top < l.max - 1) befunde.add(`${was}: Ende scrollt nicht ans Ende (${l.top} von ${l.max})`);
  // ↓ auf einem Knopf (nicht im Eingabefeld) scrollt den Bereich ebenfalls
  await page.keyboard.press("Home");
  for (let i = 0; i < 20 && !(await lage()).knopf; i += 1) await page.keyboard.press("Tab");
  const vorher = (await lage()).top;
  await page.keyboard.press("ArrowDown");
  if ((await lage()).top <= vorher) befunde.add(`${was}: ↓ auf einem Knopf scrollt nicht`);
  else log(`✓ ${was} per Tastatur bis zum Ende lesbar (${l.max} px, Region „${l.name}“)`);
}
const pruefen = (id) => klick(`[data-pruefen="${id}"]`, `Prüfen ${id}`);
const tuer = () => klick('[data-hud="tuer"]', "Tür");
async function tippe(zeichen) {
  await ruhe();
  log(`Eingabe ${zeichen}`);
  for (const z of zeichen) await druecke(page.locator(`.dialog-huelle:last-child [data-taste="${z}"]`));
}
/** Telefon: Inventar ggf. aufklappen und zum Gegenstand blättern (dort passen weniger Plätze in die Leiste). */
async function zeigeItem(item) {
  if (!TOUCH) return;
  if (await page.locator('[data-hud="inventar"][aria-expanded="false"]').isVisible()) await klick('[data-hud="inventar"]', "Inventar aufklappen");
  for (const richtung of [".blaettern:not(.vor)", ".blaettern.vor"]) {
    for (let i = 0; i < 12 && !(await page.locator(`[data-item="${item}"]`).count()) && await page.locator(`.inventar ${richtung}:not(:disabled)`).count(); i += 1) {
      await klick(`.inventar ${richtung}`, "Inventar blättern");
    }
  }
}
async function benutze(item, ziel) {
  await zeigeItem(item);
  await klick(`[data-item="${item}"]`, `Gegenstand ${item} wählen`);
  await hotspot(ziel);
}
async function waehle(liste, wert) {
  await page.locator(`.dialog-huelle:last-child [data-liste="${liste}"]`).selectOption(wert);
}
/** Bildschirmfoto; dabei Textkontraste (WCAG AA) und Überlauf der Oberfläche prüfen, im Fallpfad auch Überdeckungen. */
async function foto(name) {
  await ruhe();
  await page.screenshot({ path: join(AUSGABE, `${String(++fotoNr).padStart(2, "0")}-${name}.${ENDUNG}`), ...FOTO });
  for (const b of await page.evaluate(pruefeKontraste)) befunde.add(`Foto ${name}: Kontrast ${b}`);
  for (const b of await pruefeKontrastPixel(page)) befunde.add(`Foto ${name}: Kontrast ${b}`);
  for (const b of await page.evaluate(pruefeUeberlauf)) befunde.add(`Foto ${name}: ${b}`);
  for (const b of await page.evaluate(pruefeTextUeberlappung)) befunde.add(`Foto ${name}: ${b}`);
  if (await page.locator(".fallpfad").count()) for (const b of await page.evaluate(pruefeFallpfad)) befunde.add(`Foto ${name}: ${b}`);
  kontrollen += 1;
}
let kontrollen = 0;
async function erwarte(pruefung, text) {
  const z = await zustand();
  if (!pruefung(z)) throw new Error(`Erwartung verfehlt: ${text}`);
  log(`✓ ${text}`);
}

try {
  await page.goto(basis);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('[data-start="neu"]');
  await foto("start");
  // Zu kleines Fenster (Telefon: hochkant gedreht) mitten im Prolog: Sprache, Untertitel und Sequenz stehen still und laufen danach weiter.
  const telefon = TOUCH && Math.min(BREITE, HOEHE) < 600;
  // Desktop: unter 640 × 270 logischen Pixeln (main.js, MIN_LOGISCH) ist das Fenster zu klein; 800 × 600 ist seit docs/14 spielbar.
  const pausenGroesse = TOUCH ? { width: HOEHE, height: BREITE } : { width: 600, height: 500 };
  log(TOUCH ? `Neues Spiel, Gerät drehen (${pausenGroesse.width}×${pausenGroesse.height})` : "Neues Spiel, Prolog sofort hinter dem Fenster-Hinweis anhalten");
  await druecke(page.locator('[data-start="neu"]'));
  await page.setViewportSize(pausenGroesse);
  await page.waitForTimeout(100);
  const imPrologVorher = await page.evaluate(() => ({ zeile: window.spielTest.zeile(), phase: window.spielTest.zustand().phase }));
  if (imPrologVorher.phase !== "prolog") log("Hinweis: Prolog war schon vorbei, Pausenprüfung übersprungen");
  else if (TOUCH && !telefon) {
    // Tablet: Drehen zeigt keinen Hinweis, das Spiel läuft im anderen Format weiter.
    if (await page.locator("#zu-klein").isVisible()) befunde.add(`Tablet gedreht (${pausenGroesse.width}×${pausenGroesse.height}): Hinweis erscheint`);
    else log("✓ Tablet gedreht: kein Hinweis, das Spiel läuft weiter");
  }
  else {
    await page.waitForTimeout(1500);
    const imPrologNachher = await page.evaluate(() => ({ zeile: window.spielTest.zeile(), phase: window.spielTest.zustand().phase }));
    if (!(await page.locator("#zu-klein").isVisible())) befunde.add(`Kein Hinweis bei ${pausenGroesse.width}×${pausenGroesse.height} im Prolog`);
    if (telefon && !(await page.locator("#zu-klein.drehen").isVisible())) befunde.add("Telefon hochkant: Hinweis ist nicht „Bitte quer halten“");
    if (imPrologNachher.phase !== "prolog" || imPrologNachher.zeile !== imPrologVorher.zeile) {
      befunde.add(`Prolog läuft hinter dem Fenster-Hinweis weiter (${imPrologVorher.zeile} → ${imPrologNachher.zeile ?? imPrologNachher.phase})`);
    } else log(`✓ Prolog steht bei ${imPrologVorher.zeile ?? "Beginn"} still`);
  }
  await page.setViewportSize({ width: BREITE, height: HOEHE });
  await ruhe();
  await erwarte((z) => z.phase === "fallpfad", "Prolog läuft nach dem Vergrößern bis zum Ende weiter");
  await page.waitForSelector('[data-knoten="R1"]');
  await foto("fallpfad");

  // ---------- Raum 1 ----------
  await klick('[data-weiter="R1"]', "Raum 1 betreten");
  await foto("r1-buero");
  await hotspot("schreibtisch");
  await hotspot("kurzbefund");
  await klick('[data-aktion="UI_VERGLEICHEN"]', "Mit Gegenstand vergleichen");
  await klick('[data-option="prisma"]', "Kristallprisma wählen");
  await foto("r1-p1-auswahl");
  await pruefen("R1_P1");
  await weiter();
  await hotspot("smartwatch");
  await liesPerTastatur("Smartwatch-Dokument");
  log("Fallakte öffnen und lesen");
  await schliesse();
  await fallakte();
  await liesPerTastatur("Fallakte (früh)", false);
  await escBisZu();
  await hotspot("smartwatch");
  await klick('[data-aktion="UI_ZUR_ZEITLEISTE"]', "Zur Zeitleiste");
  await klick('[data-aktion="R1_P2"]', "Tatzeit eintragen");
  await tippe("2212");
  await pruefen("R1_P2");
  await weiter();
  await hotspot("kabel");
  await erwarteBild("R1_SCHREIBTISCH_OHNE_PRISMA");
  await hotspot("brieffoeffner");
  await erwarteBild("R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER_PRISMA");
  if (await page.locator('[data-hotspot="brieffoeffner"]').count()) befunde.add("Brieföffner-Hotspot nach dem Nehmen noch da");
  await hotspot("monitor");
  await tippe("1111");
  await pruefen("R1_P3");
  await foto("r1-p3-falsch");
  await nochmal();
  await tippe("4200");
  await pruefen("R1_P3");
  await weiter();
  await schliesse();
  await schliesse();
  await hotspot("schublade");
  await schliesse();
  await klick('[data-hud="hanne"]', "Hanne anrufen");
  if (TOUCH) {
    // Doppeltes Antippen darf nichts nachkaufen.
    log("Denkanstoß antippen, gleich noch einmal tippen");
    const stufe = page.locator('[data-stufe="1"]');
    const box = await stufe.boundingBox();
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await ruhe();
    await erwarte((z) => Object.values(z.hinweise).reduce((a, b) => a + b, 0) === 1, "Doppeltes Antippen kauft nur eine Hinweisstufe");
  } else {
    // Denkanstoß per Tastatur kaufen, dann sofort und nach Pause noch einmal Enter: darf nichts nachkaufen.
    log("Denkanstoß per Enter kaufen, doppelt und dreifach Enter");
    await page.locator('[data-stufe="1"]').focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
    await ruhe();
    await page.keyboard.press("Enter");
    await ruhe();
    await erwarte((z) => Object.values(z.hinweise).reduce((a, b) => a + b, 0) === 1, "Mehrfaches Enter kauft nur eine Hinweisstufe");
    if (!(await fokusAuf('[data-hinweis-text="1"]'))) befunde.add("Nach dem Hinweiskauf liegt der Fokus nicht auf dem aufgedeckten Hinweis");
  }
  await foto("r1-hanne");
  await schliesse();
  await zurueck();
  await hotspot("fenster");
  await benutze("I_TASCHENLAMPE", "spalt");
  await foto("r1-heizkoerper-licht");
  await benutze("I_BRIEFOEFFNER", "spalt");
  await erwarte((z) => z.geloest.R1_P4 && z.inventar.includes("I_G07"), "Gästekarte G-07 gefunden");
  await zurueck();
  await hotspot("sekretaer");
  for (const [feld, klicks] of [[0, 1], [1, 2], [2, 3], [3, 4]]) {
    for (let i = 0; i < klicks; i += 1) await klick(`[data-feld="${feld}"]`, `Rosette Feld ${feld + 1}`);
  }
  await foto("r1-rosette");
  await pruefen("R1_P5");
  await weiter();
  await schliesse();
  await erwarte((z) => z.inventar.includes("I_NOTIZBUCH"), "Notizbuch im Inventar");
  await tuer();
  if (TOUCH) {
    await tippe("5102");
    await foto("r1-tuer");
    await pruefen("R1_T");
  } else {
    log("Code 5102 per Tastatur, Enter prüft");
    await page.keyboard.type("5102");
    await foto("r1-tuer");
    await page.keyboard.press("Enter");
    await ruhe();
  }
  await weiter();
  await foto("r1-abschluss");
  await klick('[data-weiter="abschluss"]', "Raumabschluss: Weiter");
  await page.waitForSelector('[data-knoten="R2"].aktiv');

  // Spielstand: neu laden und fortsetzen
  await page.reload();
  await klick('[data-start="fortsetzen"]', "Fortsetzen nach Neuladen");
  await page.waitForSelector('[data-knoten="R2"].aktiv');
  await erwarte((z) => z.punkte === 690, "Punkte nach Raum 1: 6×100 + Tür 50 + Foto 50 − Hinweis 10 = 690");

  // Gelöste Räume bleiben über den Fallpfad betretbar
  await klick('[data-knoten="R1"]', "Gelösten Raum 1 auf dem Fallpfad wählen");
  await klick('[data-betreten="R1"]', "Raum 1 noch einmal betreten");
  await erwarte((z) => z.phase === "raum" && z.raum === "R1", "Wieder in Raum 1");
  const bannerText = await page.locator(".banner-ebene .banner").textContent({ timeout: 2000 }).catch(() => "");
  const [gelöstTitel, gelöstText, r1Ziel] = await page.evaluate(() => ["UI_RAUM_GELOEST_TITEL", "UI_RAUM_GELOEST_FERTIG", "R1_GOAL"].map((id) => window.spielTest.text(id)));
  if (!bannerText.includes(gelöstTitel) || !bannerText.includes(gelöstText) || bannerText.includes(r1Ziel)) {
    befunde.add(`Banner im gelösten Raum 1 zeigt „${bannerText}“ statt „${gelöstTitel} · ${gelöstText}“`);
  } else log("✓ Banner im gelösten Raum: Gelöst, alle Extras gefunden");
  if (TOUCH) {
    await pruefeHotspots();
    await klick('[data-hud="hanne"]', "Hanne im gelösten Raum anrufen");
    const hanneText = await page.locator(".hanne-dialog .benutzt").textContent();
    // Alle Extras in R1 gefunden (Foto 2011): Hanne muss die Fertig-Zeile sagen, passend zum Banner.
    const hanneZeile = await page.evaluate(() => window.spielTest.text("H_GEN_ROOMDONE_ALL"));
    if (hanneText.trim() !== hanneZeile) befunde.add(`Hanne im gelösten Raum ohne offene Extras sagt „${hanneText}“ statt H_GEN_ROOMDONE_ALL`);
    else log("✓ Hanne im gelösten Raum: H_GEN_ROOMDONE_ALL (alles gefunden)");
    if (await page.locator('[data-hud="tuer"]').count()) befunde.add("Gelöster Raum zeigt noch den TÜR-Knopf");
    await schliesse();
    await hotspot("wand");
    await hotspot("katalog");
    await escBisZu();
    // Drehen: Telefon hochkant zeigt „Bitte quer halten“, das Tablet wechselt nur das Format. Danach geht es genau hier weiter.
    const vorDrehen = await zustand();
    await page.setViewportSize({ width: HOEHE, height: BREITE });
    await page.waitForTimeout(150);
    const hinweis = await page.locator("#zu-klein").isVisible();
    if (telefon && !(await page.locator("#zu-klein.drehen").isVisible())) befunde.add("Telefon hochkant: kein Hinweis „Bitte quer halten“");
    if (!telefon && hinweis) befunde.add(`Tablet gedreht (${HOEHE}×${BREITE}): Hinweis erscheint`);
    await page.setViewportSize({ width: BREITE, height: HOEHE });
    await page.waitForTimeout(150);
    if (await page.locator("#zu-klein").isVisible()) befunde.add(`Hinweis bleibt nach dem Zurückdrehen auf ${BREITE}×${HOEHE} stehen`);
    await erwarte((z) => z.raum === vorDrehen.raum && JSON.stringify(z.ansichten) === JSON.stringify(vorDrehen.ansichten)
      && z.punkte === vorDrehen.punkte, telefon ? "Hochkant „Bitte quer halten“, danach Spielstand unverändert" : "Tablet gedreht und zurück, Spielstand unverändert");
    await zurueck();
    await hotspot("wand");
  } else {
    if (!(await fokusAuf('[data-ebene="szene"]'))) befunde.add("Nach dem Raumbetreten liegt der Fokus nicht in der Raumansicht");
    await page.keyboard.press("Tab");
    if (!(await fokusAuf("[data-hotspot]"))) befunde.add("Erstes Tab nach dem Raumbetreten erreicht keinen Hotspot");
    await pruefeHotspots();
    await klick('[data-hud="hanne"]', "Hanne im gelösten Raum anrufen");
    const hanneText = await page.locator(".hanne-dialog .benutzt").textContent();
    // Alle Extras in R1 gefunden (Foto 2011): Hanne muss die Fertig-Zeile sagen, passend zum Banner.
    const hanneZeile = await page.evaluate(() => window.spielTest.text("H_GEN_ROOMDONE_ALL"));
    if (hanneText.trim() !== hanneZeile) befunde.add(`Hanne im gelösten Raum ohne offene Extras sagt „${hanneText}“ statt H_GEN_ROOMDONE_ALL`);
    else log("✓ Hanne im gelösten Raum: H_GEN_ROOMDONE_ALL (alles gefunden)");
    if (await page.locator('[data-hud="tuer"]').count()) befunde.add("Gelöster Raum zeigt noch den TÜR-Knopf");
    await schliesse();
    // Fokus kehrt nach dem Schließen zum Auslöser zurück, auch wenn die Szene inzwischen neu gezeichnet wurde.
    if (!(await fokusAuf('[data-hud="hanne"]'))) befunde.add("Nach dem Auflegen liegt der Fokus nicht wieder auf dem Hanne-Knopf");
    log("Bilderwand per Tastatur öffnen");
    await page.locator('[data-hotspot="wand"]').focus();
    await page.keyboard.press("Enter");
    await ruhe();
    if (!(await fokusAuf('[data-ebene="szene"]'))) befunde.add("Nach dem Wechsel in die Nahansicht ist der Fokus verloren");
    log("Katalogseite per Tastatur öffnen und mit Esc schließen");
    await page.locator('[data-hotspot="katalog"]').focus();
    await page.keyboard.press("Enter");
    await ruhe();
    await pruefeFokusfalle();
    await escBisZu();
    if (!(await fokusAuf('[data-hotspot="katalog"]'))) befunde.add("Nach dem Schließen der Katalogseite liegt der Fokus nicht wieder auf ihrem Hotspot");

    // Zu kleines Fenster und Hochformat: Hinweis über dem Spiel, Spielstand bleibt, danach geht es weiter.
    const vorKlein = await zustand();
    for (const [breite, hoehe, art] of [[600, 600, "zu schmal"], [1100, 240, "zu niedrig"], [500, 900, "Hochformat, zu schmal"]]) {
      await page.setViewportSize({ width: breite, height: hoehe });
      await page.waitForTimeout(100);
      if (!(await page.locator("#zu-klein").isVisible())) befunde.add(`Fenster ${breite}×${hoehe} (${art}): kein Hinweis „Fenster vergrößern“`);
      await page.keyboard.press("Escape");
    }
    // Kleinere Fenster über dem Mindestmaß bleiben spielbar (Format „breit“ bzw. „hoch“, docs/10 Abschnitt 13)
    for (const [breite, hoehe] of [[800, 600], [1100, 500], [800, 1100]]) {
      await page.setViewportSize({ width: breite, height: hoehe });
      await page.waitForTimeout(100);
      if (await page.locator("#zu-klein").isVisible()) befunde.add(`Fenster ${breite}×${hoehe}: Hinweis „Fenster vergrößern“, obwohl das Spiel dort spielbar ist`);
    }
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.waitForTimeout(100);
    if (await page.locator("#zu-klein").isVisible()) befunde.add("Hinweis „Fenster vergrößern“ bleibt bei 1280×720 stehen");
    await erwarte((z) => z.raum === vorKlein.raum && JSON.stringify(z.ansichten) === JSON.stringify(vorKlein.ansichten)
      && z.punkte === vorKlein.punkte, "Spielstand nach zu kleinem Fenster unverändert");
    if (!(await fokusAuf('[data-hotspot="katalog"]'))) befunde.add("Nach dem Vergrößern ist der Fokus verloren");
    log("✓ Hinweis bei zu kleinem Fenster und Hochformat");

    // Befund 72: Zurück aus einer Teilansicht fokussiert den öffnenden Hotspot; per Tastatur mit Ring, per Maus ohne.
    log("Bilderwand per Esc verlassen: Fokus auf dem Hotspot der Bilderwand");
    await page.keyboard.press("Escape");
    await ruhe();
    // Marke = gelber Rahmen des Hotspots (oder ein Umriss des Browsers)
    const ring = () => page.evaluate(() => {
      const s = getComputedStyle(document.activeElement);
      return s.borderTopColor !== "rgba(0, 0, 0, 0)" || (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0);
    });
    if (!(await fokusAuf('[data-hotspot="wand"]'))) befunde.add("Nach Esc aus der Bilderwand liegt der Fokus nicht auf ihrem Hotspot");
    else if (!(await ring())) befunde.add("Nach Esc aus der Bilderwand fehlt die Fokusmarke am Hotspot");
    else log("✓ Esc: Fokus mit Marke auf dem Hotspot der Bilderwand");
    // Befund 112: „Zurück“ liegt über dem Hotspot der Bilderwand. Bleibt die Maus nach dem Klick dort stehen, zeigt der
    // Hotspot zu Recht seinen Hover-Rahmen, und der sieht aus wie die Fokusmarke. Der Browser meldet diesen Hover erst mit
    // einem späteren Bild (mal vor, mal nach dieser Prüfung). Deshalb geht die Maus sofort nach dem Klick auf eine freie
    // Stelle der Szene: Ein Rahmen, der dann noch steht, kommt vom Fokus.
    const frei = await page.evaluate(() => {
      const b = document.querySelector(".buehne").getBoundingClientRect();
      for (let y = b.bottom - 24; y > b.top + 24; y -= 16) {
        for (let x = b.right - 24; x > b.left + 24; x -= 16) {
          if (document.elementFromPoint(x, y)?.matches('.szenenbild, .szene-flaeche, [data-ebene="szene"]')) return { x, y };
        }
      }
      return null;
    });
    if (!frei) throw new Error("Keine freie Stelle in der Szene gefunden (für die Prüfung „Zurück per Maus“)");
    await hotspot("wand");
    await ruhe();
    log("Zurück per Maus, Maus danach auf freier Stelle");
    await page.locator("[data-zurueck]").last().click();
    await page.mouse.move(frei.x, frei.y);
    await ruhe();
    await pruefePanel();
    await pruefeFokusfalle();
    if (await page.evaluate(({ x, y }) => Boolean(document.elementFromPoint(x, y)?.closest("[data-hotspot], .hotspot")), frei)) throw new Error("Die freie Stelle liegt nach „Zurück“ auf einem Hotspot");
    if (!(await fokusAuf('[data-hotspot="wand"]'))) befunde.add("Nach Zurück (Maus) aus der Bilderwand liegt der Fokus nicht auf ihrem Hotspot");
    else if (await ring()) befunde.add("Nach Zurück per Maus zeigt der Hotspot einen Fokusring");
    else log("✓ Zurück per Maus: Fokus auf dem Hotspot, ohne Ring");
    await hotspot("wand");
  }

  // Schilder an Rand-Hotspots: Bilderwand und Elbkarte (Hotspot fast bildfüllend, Schild unten neben FALLAKTE)
  await hotspot("karte");
  await pruefeHotspots();
  await zurueck();
  await zurueck();
  await klick('[data-hud="fallpfad"]', "Zurück zum Fallpfad");
  await page.waitForSelector('[data-knoten="R2"].aktiv');

  // ---------- Raum 2 ----------
  await klick('[data-weiter="R2"]', "Raum 2 betreten");
  await foto("r2-werkstatt");
  await hotspot("werkbank");
  await hotspot("bleistift");
  await hotspot("uvlampe");
  await benutze("I_BLEISTIFT", "laborbuch");
  await schliesse();
  await zurueck();
  await hotspot("rfa");
  await hotspot("display");
  if (TOUCH) {
    // Ziffernfeld des Spiels statt Systemtastatur
    for (const [feld, wert] of [["0347", "1921"], ["0348", "1802"]]) {
      await klick(`[data-feld="${feld}"]`, `Feld ${feld} antippen`);
      for (const z of wert) await druecke(page.locator(`.dialog-huelle:last-child [data-wert-taste="${z}"]`));
    }
  } else {
    await page.locator('[data-feld="0347"]').fill("1921");
    await page.locator('[data-feld="0348"]').fill("1802");
  }
  await foto("r2-p2-werte");
  await pruefen("R2_P2");
  await weiter();
  await zurueck();
  await hotspot("pinnwand");
  await hotspot("visitenkarte");
  await schliesse();
  await hotspot("fotos");
  for (const [bild, art] of [["A", "echt"], ["B", "kuenstlich"], ["C", "kuenstlich"], ["D", "kuenstlich"]]) {
    await klick(`[data-wahl="${bild}:${art}"]`, `Craquelé ${bild}: ${art}`);
  }
  await foto("r2-p3-craquele");
  await pruefen("R2_P3");
  await weiter();
  await zurueck();
  await tuer();
  await tippe("TI1921");
  await foto("r2-tuer");
  await pruefen("R2_T");
  await weiter();
  await klick('[data-weiter="abschluss"]', "Raumabschluss: Weiter");
  await page.waitForSelector('[data-knoten="R3"].aktiv');

  // ---------- Raum 3 ----------
  await klick('[data-weiter="R3"]', "Raum 3 betreten");
  await foto("r3-archiv");
  await hotspot("leuchttisch");
  await benutze("I_UVLAMPE", "brief");
  await foto("r3-uv");
  await klick('[data-wort="plz"]', "Postleitzahl markieren");
  await weiter();
  await erwarte((z) => z.inventar.includes("I_PROVENIENZ"), "Provenienzbrief entlarvt");
  await zurueck();
  await hotspot("buecherregal");
  await hotspot("werkverzeichnis");
  await schliesse();
  await zurueck();
  await hotspot("rollregal");
  await schliesse();
  await hotspot("ablage");
  await hotspot("fax");
  await schliesse();
  await hotspot("ablage_oben");
  await schliesse();
  await hotspot("ablage_unten");
  await schliesse();
  await zurueck();
  await hotspot("karteischrank");
  await schliesse();
  await hotspot("haengeregister");
  await hotspot("register_e");
  for (const nr of ["3", "5", "7"]) await klick(`[data-vertrag="${nr}"]`, `Vertrag ${nr}`);
  await pruefen("R3_P2");
  await weiter();
  await zurueck();
  await hotspot("leuchttisch");
  await hotspot("gutachten");
  await klick('[data-aktion="UI_KETTE_OEFFNEN"]', "Verbindungskette öffnen");
  for (const [liste, wert] of [["beweis1", "widmung"], ["person", "henrik"], ["beweis2", "cvr"], ["firma", "lundkunst"], ["beweis3", "vertraege"]]) {
    await waehle(liste, wert);
  }
  await foto("r3-p3-kette");
  await pruefen("R3_P3");
  await weiter();
  await zurueck();
  await tuer();
  await tippe("116243");
  await pruefen("R3_T");
  await weiter();
  await klick('[data-weiter="abschluss"]', "Raumabschluss: Weiter");
  await page.waitForSelector('[data-knoten="R4"].aktiv');

  // ---------- Raum 4 ----------
  await klick('[data-weiter="R4"]', "Raum 4 betreten");
  await foto("r4-dunkel");
  await hotspot("sicherung");
  await pruefen("R4_P1");
  await nochmal();
  // Überhitzung (docs/04): ohne Lüftung läuft der Strom an, die Temperatur steigt sichtbar, erst danach R4_P1_HOT.
  for (const kreis of [1, 2, 4, 5, 6]) await klick(`[data-kreis="${kreis}"]`, `Kreis ${kreis}`);
  const temperatur = async () => {
    const text = await page.locator("[data-ueberhitzung] .thermo-wert").textContent({ timeout: 2000 }).catch(() => null);
    return text === null ? null : Number.parseInt(text, 10);
  };
  const fehlVorHitze = (await zustand()).fehlversuche.R4_P1 ?? 0;
  await pruefen("R4_P1");
  const t1 = await temperatur();
  await page.waitForTimeout(700);
  const t2 = await temperatur();
  if (t1 === null || t2 === null || !(t2 > t1)) befunde.add(`R4-P1: Temperatur steigt nicht sichtbar (${t1} → ${t2})`);
  await page.screenshot({ path: join(AUSGABE, `${String(++fotoNr).padStart(2, "0")}-r4-ueberhitzung-laeuft.${ENDUNG}`), ...FOTO });
  if ((await page.locator('[data-feedback="nochmal"]').count()) || (await zustand()).fehlversuche.R4_P1 !== fehlVorHitze) {
    befunde.add("R4-P1: Überhitzung wird sofort gemeldet statt nach der Wartezeit");
  }
  await page.waitForSelector('[data-feedback="nochmal"]', { timeout: 15000 });
  const hitzeText = await page.locator(".feedback").textContent();
  await erwarte((z) => z.fehlversuche.R4_P1 === fehlVorHitze + 1 && !z.geloest.R4_P1, `Überhitzung nach Wartezeit gemeldet (${t1} → ${t2} °C)`);
  if (!hitzeText.includes(await page.evaluate(() => window.spielTest.text("R4_P1_HOT")))) befunde.add("R4-P1: Meldung ist nicht R4_P1_HOT");
  await foto("r4-ueberhitzt");
  await nochmal();
  // Abbruch: erneut zuschalten, dann die Lüftung (Kreis 3) umlegen; danach darf keine Meldung mehr kommen.
  await pruefen("R4_P1");
  if ((await temperatur()) === null) befunde.add("R4-P1: Temperaturanzeige fehlt beim zweiten Zuschalten");
  await klick('[data-kreis="3"]', "Kreis 3 während der Überhitzung (bricht ab)");
  await page.waitForTimeout(2600);
  if ((await page.locator("[data-ueberhitzung]").count()) || (await page.locator('[data-feedback="nochmal"]').count())
    || (await zustand()).fehlversuche.R4_P1 !== fehlVorHitze + 1) befunde.add("R4-P1: Abbruch der Überhitzung meldet trotzdem einen Fehler");
  else log("✓ Überhitzung bricht beim Umlegen eines Schalters ohne Meldung ab");
  await foto("r4-sicherungen");
  await pruefen("R4_P1");
  await weiter();
  await zurueck();
  await foto("r4-strom");
  await hotspot("pinnwand");
  await schliesse();
  await benutze("I_G07", "kartenleser");
  await schliesse();
  await hotspot("adminpc");
  await hotspot("bildschirm");
  await foto("r4-mappe");
  await reiterPerTastatur("Admin-PC-Reiter");
  await liesPerTastatur("Admin-PC-Tabelle", false);
  await escBisZu();
  log("Fallakte öffnen, Reiter Personen, lesen");
  await fallakte();
  await reiterPerTastatur("Fallakte-Reiter");
  if (TOUCH) await klick('[data-reiter="personen"]', "Reiter Personen");
  else {
    await page.locator('[data-reiter="personen"]').focus();
    await page.keyboard.press("Enter");
  }
  await liesPerTastatur("Fallakte (Personen)");
  await escBisZu();
  await hotspot("bildschirm");
  await klick('[data-aktion="UI_WLAN_ZUORDNEN"]', "WLAN-Geräte zuordnen");
  for (const [person, geraet] of [["konrad", "iphone_konrad"], ["sander", "iphone_miriam"], ["jonas", "galaxy_ja"], ["wolff", "vw_iphone"], ["elif", "pixel8"], ["bernd", "kb_dienst"], ["frage_b", "iphone_konrad"]]) {
    await waehle(person, geraet);
  }
  await foto("r4-p3-zuordnung");
  await pruefen("R4_P3");
  await weiter();
  await hotspot("bildschirm");
  await klick('[data-aktion="UI_ZEITLEISTE_AUSWERTEN"]', "Zeitleiste auswerten");
  for (const [person, status] of [["wolff", "aussen"], ["jonas", "aussen"], ["elif", "aussen"], ["bernd", "woanders"], ["sander", "ohne_alibi"]]) {
    await klick(`[data-wahl="${person}:${status}"]`, `${person}: ${status}`);
  }
  await klick("[data-hanne]", "Hanne aus dem offenen Rätsel anrufen");
  await page.waitForSelector(".hanne-dialog");
  await schliesse();
  await waehle("werkstatt", "sander");
  await waehle("notausgang", "sander");
  await foto("r4-p4-raster");
  await pruefen("R4_P4");
  await weiter();
  await zurueck();
  await tuer();
  for (let i = 0; i < 11; i += 1) await druecke(page.locator('[data-plus="0"]'));
  for (let i = 0; i < 16; i += 1) await druecke(page.locator('[data-plus="1"]'));
  await foto("r4-tuer");
  await pruefen("R4_T");
  await weiter();
  await klick('[data-weiter="abschluss"]', "Raumabschluss: Weiter");
  await page.waitForSelector('[data-knoten="R5"].aktiv');

  // ---------- Raum 5 ----------
  await klick('[data-weiter="R5"]', "Raum 5 betreten");
  await foto("r5-saal");
  await hotspot("pult");
  await zurueck();
  await hotspot("beweiswand");
  for (const wahl of ["taeter:wolff", "motiv:vertuschung", "waffe:prisma", "zeit:2212"]) await klick(`[data-wahl="${wahl}"]`, wahl);
  await pruefen("R5_P1");
  await foto("r5-beweiswand-falsch");
  await nochmal();
  await klick('[data-wahl="taeter:sander"]', "taeter:sander");
  await pruefen("R5_P1");
  await weiter();
  await page.waitForSelector(".konfrontation");
  await foto("r5-konfrontation");
  await klick('[data-beweis="I_G07"]', "Falscher Beweis");
  await klick("[data-vorlegen]", "Beweis vorlegen");
  await nochmal();
  for (const beweis of ["I_RFA", "I_DOSSIER", "I_ZUTRITT", "I_WLAN", "I_G07"]) {
    await klick(`[data-beweis="${beweis}"]`, `Beweis ${beweis}`);
    await klick("[data-vorlegen]", "Beweis vorlegen");
    await weiter();
    if (beweis === "I_RFA") {
      // Neuladen mitten in der Konfrontation: weiter bei Behauptung 2, ohne die Versammlung erneut abzuspielen
      await page.reload();
      await page.evaluate(() => {
        window.sequenzGesehen = false;
        new MutationObserver(() => { if (document.querySelector(".sequenz")) window.sequenzGesehen = true; })
          .observe(document.body, { childList: true, subtree: true });
      });
      await klick('[data-start="fortsetzen"]', "Fortsetzen mitten in der Konfrontation");
      await page.waitForSelector('[data-behauptung="C2"]');
      if (await page.evaluate(() => window.sequenzGesehen)) befunde.add("Neuladen in der Konfrontation spielt die Versammlung erneut ab");
      log("✓ Konfrontation bei Behauptung 2 fortgesetzt");
    }
  }
  await foto("r5-taeterwissen");
  await klick('[data-wort="Bibliotheksleiter"]', "Wort »Bibliotheksleiter« markieren");
  await weiter();
  await page.waitForSelector("[data-endpunkte]", { timeout: 30000 });
  await foto("bericht");
  const endpunkte = Number(await page.locator("[data-endpunkte]").getAttribute("data-endpunkte"));
  if (endpunkte !== 2515) throw new Error(`Endpunkte ${endpunkte}, erwartet 2515 (2600 − 10 Hinweis − 50 Beweiswand − 25 Beweis)`);
  log(`✓ Ermittlungsbericht mit ${endpunkte} Punkten`);
  await erwarte((z) => z.beendet && Object.keys(z.optional).length === 6, "Spiel beendet, 6 optionale Spuren");

  // Absicherung: künstlicher Stand „Fallpfad, alle Räume gelöst“. Der R5-Knoten (Finale ohne Raumabschluss)
  // darf keinen Laufzeitfehler werfen, sondern zeigt einen allgemeinen Satz.
  const kuenstlich = { ...(await zustand()), phase: "fallpfad", beendet: false, ausstehend: [] };
  await page.evaluate((stand) => localStorage.setItem("der-letzte-zuschlag/spielstand", JSON.stringify(stand)), kuenstlich);
  await page.reload();
  await klick('[data-start="fortsetzen"]', "Fortsetzen mit künstlichem Stand (alle Räume gelöst)");
  await klick('[data-knoten="R5"]', "Gelösten R5-Knoten wählen");
  const finaleText = await page.locator(".zusammenfassung-dialog .dialog-inhalt p").first().textContent();
  if (finaleText !== (await page.evaluate(() => window.spielTest.text("UI_FINALE_GELOEST")))) befunde.add(`R5-Knoten zeigt „${finaleText}“`);
  else log("✓ R5-Knoten im Fallpfad ohne Laufzeitfehler");
  await schliesse();

  if ([...bildAnfragen].every((id) => verfuegbar.has(id))) log(`✓ ${bildAnfragen.size} Bilder angefragt, alle aus verfuegbar.json`);
  log(`✓ Szenenbild ${bildPruefungen}× gegen waehleBild() geprüft`);
  log(`✓ Kontrast (auch per Pixel), Balken-Spur, Überlauf, Textüberlappung und Fallpfad-Überdeckung bei ${kontrollen} Fotos geprüft`);
  if (fehler.length) throw new Error(`Fehler im Browser:\n${fehler.join("\n")}`);
  if (befunde.size) throw new Error(`Bedienbarkeit:\n${[...befunde].join("\n")}`);
  console.log(`\nDurchlauf erfolgreich${TOUCH ? ` (Touch, ${process.env.GERAET})` : ""}: ${schritt} Schritte, ${fotoNr} Bildschirmfotos in ${AUSGABE.slice(WURZEL.length)}`);
} catch (e) {
  await page.screenshot({ path: join(AUSGABE, `00-fehler.${ENDUNG}`), ...FOTO }).catch(() => {});
  console.error(`\nDurchlauf fehlgeschlagen bei Schritt ${schritt}: ${e.message}`);
  if (fehler.length) console.error(fehler.join("\n"));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
