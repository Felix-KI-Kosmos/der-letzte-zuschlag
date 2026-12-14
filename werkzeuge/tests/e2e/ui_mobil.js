// Smartphone und Tablet (Auftrag docs/14, Technik docs/10 §13). Aufruf: npm run test:mobil
// 1. Alle Ansichten auf allen Zielgrößen aus geraete.js (Touch, Pixeldichte des Geräts, simulierte sichere Ränder):
//    ui_fotos.js mit GERAET=<name>, Fotos und Befunde in testausgabe/mobil/<gerät>/.
// 2. Ganzer Durchlauf per Antippen (durchspielen.js) auf Telefon quer und Tablet hoch.
// 3. Ladezeit: Raumwechsel bei 4× gedrosselter CPU und „Fast 4G“ ≤ 3 s, für jeden Raum auf Telefon und Tablet.
// 4. Verhalten, das Fotos nicht zeigen (mobil_verhalten.js): spät gemeldete sichere Ränder, aktives Eingabefeld,
//    Tastenwiederholung, Drehscheibe, Vollbild nur außerhalb von Safari auf iPhone und iPad, Meldung für alte Browser.
// Optional: NUR_GERAETE=<Regex> schränkt die Geräte ein, OHNE=fotos,durchlauf,ladezeit,verhalten lässt Teile weg.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { neuerZustand, SPEICHER_SCHLUESSEL } from "../../../spiel/js/zustand.js";
import { GERAETE, kontextOptionen, sicherSkript } from "./geraete.js";

const WURZEL = fileURLToPath(new URL("../../../", import.meta.url));
const AUSGABE = join(WURZEL, "testausgabe", "mobil");
const ohne = new Set((process.env.OHNE ?? "").split(",").filter(Boolean));
const auswahl = process.env.NUR_GERAETE ? new RegExp(process.env.NUR_GERAETE) : null;
const geraete = Object.keys(GERAETE).filter((g) => !auswahl || auswahl.test(g));
const DURCHLAEUFE = ["telefon-quer-844x390", "tablet-hoch-768x1024"].filter((g) => geraete.includes(g));
const LADEZEIT_GERAETE = ["telefon-quer-844x390", "tablet-quer-1024x768"].filter((g) => geraete.includes(g));
const GLEICHZEITIG = 3;
const GRENZE_MS = 3000;
// Chrome DevTools „Fast 4G“ (NetworkManager.ts): 9 Mbit/s ab, 1,5 Mbit/s auf, 60 ms × 2,75 Latenz
const FAST_4G = { offline: false, latency: 165, downloadThroughput: (9e6 / 8) * 0.9, uploadThroughput: (1.5e6 / 8) * 0.9 };

await mkdir(AUSGABE, { recursive: true });
const ergebnisse = [];
let fehlgeschlagen = false;

/** Startet ein Node-Skript mit Umgebung; die Ausgabe landet in einer Protokolldatei. */
function lauf(skript, argumente, umgebung, protokoll) {
  return new Promise((fertig) => {
    const kind = spawn(process.execPath, [join(WURZEL, skript), ...argumente], { cwd: WURZEL, env: { ...process.env, ...umgebung } });
    let text = "";
    kind.stdout.on("data", (d) => { text += d; });
    kind.stderr.on("data", (d) => { text += d; });
    kind.on("close", async (code) => {
      await writeFile(protokoll, text);
      fertig({ code, text });
    });
  });
}

async function parallel(aufgaben, n) {
  const offen = [...aufgaben];
  await Promise.all(Array.from({ length: n }, async () => {
    while (offen.length) await offen.shift()();
  }));
}

// ---------- 1. Ansichten auf allen Geräten ----------
if (!ohne.has("fotos")) {
  await parallel(geraete.map((g) => async () => {
    const ordner = join("testausgabe", "mobil", g);
    const { code, text } = await lauf("werkzeuge/tests/e2e/ui_fotos.js", [ordner], { GERAET: g }, join(AUSGABE, `${g}.txt`));
    const befunde = Number(/Befunde \((\d+)\)/.exec(text)?.[1] ?? 0);
    const fotos = Number(/(\d+) Bildschirmfotos/.exec(text)?.[1] ?? 0);
    const ok = code === 0 && befunde === 0 && fotos > 0;
    if (!ok) fehlgeschlagen = true;
    ergebnisse.push(`${ok ? "✓" : "✗"} Ansichten ${g} (${GERAETE[g].name}): ${fotos} Fotos, ${befunde} Befunde${code ? `, Exit ${code}` : ""}`);
    console.log(ergebnisse.at(-1));
    if (!ok) console.log(text.split("\n").filter((z) => /^\d\d_|Error|Fehler/.test(z)).slice(0, 40).join("\n"));
  }), GLEICHZEITIG);
}

// ---------- 2. Durchlauf per Antippen ----------
if (!ohne.has("durchlauf")) {
  await parallel(DURCHLAEUFE.map((g) => async () => {
    const { code, text } = await lauf("werkzeuge/tests/e2e/durchspielen.js", [], { GERAET: g }, join(AUSGABE, `${g}-durchspielen.txt`));
    const ok = code === 0;
    if (!ok) fehlgeschlagen = true;
    const zeile = text.split("\n").find((z) => /Durchlauf (erfolgreich|fehlgeschlagen)/.test(z))?.trim() ?? `Exit ${code}`;
    ergebnisse.push(`${ok ? "✓" : "✗"} Durchlauf ${g}: ${zeile}`);
    console.log(ergebnisse.at(-1));
    if (!ok) console.log(text.split("\n").slice(-25).join("\n"));
  }), 2);
}

// ---------- 3. Ladezeit des Raumwechsels ----------
if (!ohne.has("ladezeit")) {
  const TYPEN = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
    ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".mp3": "audio/mpeg", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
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
  // Ohne ?test=1: echtes Laden wie beim Spieler (Testmodus würde Abläufe abkürzen).
  const basis = `http://127.0.0.1:${server.address().port}/spiel/`;
  const json = async (pfad) => JSON.parse(await readFile(join(WURZEL, pfad), "utf8"));
  const spielDaten = await json("spiel/daten/spiel.json");
  const raetsel = await json("spiel/daten/raetsel.json");
  const raeume = spielDaten.raeume;
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    for (const g of LADEZEIT_GERAETE) {
      for (const [i, raum] of raeume.entries()) {
        const vorher = raeume.slice(0, i);
        const stand = { ...neuerZustand(spielDaten.startinventar), phase: "fallpfad", raum,
          geloest: Object.fromEntries(Object.entries(raetsel).filter(([, r]) => vorher.includes(r.raum)).map(([id]) => [id, true])) };
        // Frischer Kontext: leerer Cache, so wie beim ersten Betreten des Raums
        const kontext = await browser.newContext(kontextOptionen(GERAETE[g]));
        await kontext.addInitScript(sicherSkript(GERAETE[g]));
        const page = await kontext.newPage();
        await page.goto(basis);
        await page.evaluate(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [SPEICHER_SCHLUESSEL, stand]);
        await page.reload();
        await page.locator('[data-start="fortsetzen"]').tap();
        await page.waitForSelector(`[data-weiter="${raum}"]`);
        const cdp = await kontext.newCDPSession(page);
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        await cdp.send("Network.enable");
        await cdp.send("Network.emulateNetworkConditions", FAST_4G);
        const t0 = Date.now();
        await page.locator(`[data-weiter="${raum}"]`).tap();
        // Fertig: das sichtbare Bild geladen und dekodiert, Hotspots im Raum vorhanden. Sichtbar ist das Szenenbild oder,
        // wenn der Raum mit einer Sequenz beginnt (Raum 4), deren erstes Bild; das verdeckte Szenenbild lädt danach.
        const was = await page.waitForFunction(() => {
          const seq = document.querySelector(".sequenz-bild");
          const img = seq && !seq.closest("[hidden]") ? seq : document.querySelector(".szene:not([hidden]) .szenenbild");
          return img?.complete && img.naturalWidth > 0 && document.querySelector(".szene [data-hotspot]") && (img === seq ? "Sequenzbild" : "Szenenbild");
        }, null, { timeout: 20000, polling: 50 }).then((h) => h.jsonValue()).catch(() => "nichts geladen");
        const ms = Date.now() - t0;
        const ok = ms <= GRENZE_MS;
        if (!ok) fehlgeschlagen = true;
        ergebnisse.push(`${ok ? "✓" : "✗"} Raumwechsel ${raum} auf ${g} (CPU 4×, Fast 4G, leerer Cache): ${(ms / 1000).toFixed(2)} s (${was})`);
        console.log(ergebnisse.at(-1));
        await kontext.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
}

// ---------- 4. Verhalten ----------
if (!ohne.has("verhalten")) {
  const { code, text } = await lauf("werkzeuge/tests/e2e/mobil_verhalten.js", [], {}, join(AUSGABE, "verhalten.txt"));
  const zeilen = text.split("\n").filter((z) => /^[✓✗] /.test(z));
  if (code !== 0 || !zeilen.length) fehlgeschlagen = true;
  for (const zeile of zeilen) { ergebnisse.push(zeile.replace(/^([✓✗]) /, "$1 Verhalten: ")); console.log(ergebnisse.at(-1)); }
  if (!zeilen.length) { ergebnisse.push(`✗ Verhalten: keine Ergebnisse (Exit ${code})`); console.log(ergebnisse.at(-1)); console.log(text.split("\n").slice(-20).join("\n")); }
}

await writeFile(join(AUSGABE, "ergebnis.txt"), `${ergebnisse.join("\n")}\n`);
console.log(`\n${fehlgeschlagen ? "✗ Mobil-Prüfung mit Befunden" : "✓ Mobil-Prüfung bestanden"} (Übersicht: testausgabe/mobil/ergebnis.txt)`);
if (fehlgeschlagen) process.exitCode = 1;
