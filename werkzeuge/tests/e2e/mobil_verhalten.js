// Verhalten auf Touchgeräten und am Desktop, das auf Fotos nicht zu sehen ist (Feedbackschleife 17, docs/10 §13.6).
// Aufruf: node werkzeuge/tests/e2e/mobil_verhalten.js (auch als Teil „verhalten“ von npm run test:mobil)
// 1. Sichere Ränder, die erst nach dem Start ankommen, werden übernommen (Feedback 100).
// 2. Werte-Rätsel: Das aktive Feld steht nach dem Sprung ins zweite Feld über der Knopfleiste (Feedback 94).
// 3. Gehaltene Tasten zählen einmal (Feedback 103).
// 4. Drehscheibe: Ein schneller Zug dreht mehrere Schritte (Feedback 107).
// 5. Vollbild: nicht in Safari auf iPhone und iPad, dort der Hinweis „Zum Home-Bildschirm“ (Feedback 92, 93).
// 6. Alte Browser bekommen eine Meldung statt einer leeren Seite (Feedback 105).
// Alles läuft in Chrome (Playwright). Safari selbst prüft dieser Test nicht; die Apple-Kennung wird nur vorgetäuscht.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { neuerZustand, SPEICHER_SCHLUESSEL } from "../../../spiel/js/zustand.js";
import { pruefeFesteLeiste, pruefeRaetselOhneScrollen } from "./ui_pruefungen.js";
import { GERAETE, kontextOptionen, sicherSkript } from "./geraete.js";

const WURZEL = fileURLToPath(new URL("../../../", import.meta.url));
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
const basis = `http://127.0.0.1:${server.address().port}/spiel/?test=1`;
const spielDaten = JSON.parse(await readFile(join(WURZEL, "spiel/daten/spiel.json"), "utf8"));
const R1 = { ...neuerZustand(spielDaten.startinventar), phase: "raum", raum: "R1", flags: { "betreten:R1": true }, punkte: 120 };

const TELEFON = "telefon-quer-874x292-leisten";
const TABLET = "tablet-quer-1024x768";
const APPLE = () => Object.defineProperty(Navigator.prototype, "vendor", { get: () => "Apple Computer, Inc." });

const ergebnisse = [];
let fehlgeschlagen = 0;
function melde(ok, name, einzelheit = "") {
  if (!ok) fehlgeschlagen += 1;
  ergebnisse.push(`${ok ? "✓" : "✗"} ${name}${einzelheit ? `: ${einzelheit}` : ""}`);
  console.log(ergebnisse.at(-1));
}

const browser = await chromium.launch({ channel: "chrome", headless: true });

/** Neue Seite: Touchgerät aus geraete.js (mit oder ohne sichere Ränder) oder Desktop 1280 × 720. */
async function neueSeite({ geraet = null, raender = true, vorher = [] } = {}) {
  const g = geraet ? GERAETE[geraet] : null;
  const kontext = await browser.newContext(g ? { ...kontextOptionen(g), deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 720 } });
  if (g && raender) await kontext.addInitScript(sicherSkript(g));
  for (const skript of vorher) await kontext.addInitScript(skript);
  const page = await kontext.newPage();
  const ruhe = async () => {
    for (let stabil = 0, ende = Date.now() + 20000; stabil < 3;) {
      if (Date.now() > ende) throw new Error("Spiel kommt nicht zur Ruhe");
      stabil = (await page.evaluate(() => window.spielTest?.ruhig() ?? false)) ? stabil + 1 : 0;
      await page.waitForTimeout(40);
    }
  };
  const tippe = (ziel) => (g ? ziel.tap() : ziel.click());
  const lade = async (stand) => {
    await page.goto(basis);
    await page.waitForSelector("[data-start]");
    await page.evaluate(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [SPEICHER_SCHLUESSEL, stand]);
    await page.reload();
    await tippe(page.locator('[data-start="fortsetzen"]'));
    await ruhe();
  };
  const ui = (code) => page.evaluate((c) => new Function("ui", c)(window.spielTest.oberflaeche), code); // eslint-disable-line no-new-func
  return { page, kontext, g, ruhe, tippe, lade, ui };
}

/** Bühne im Fenster (CSS-Pixel) */
const buehnenRand = (page) => page.evaluate(() => {
  const r = document.querySelector(".buehne").getBoundingClientRect();
  return { l: r.left, r: innerWidth - r.right, o: r.top, u: innerHeight - r.bottom };
});
const setzeRaender = (page, s) => page.evaluate((sicher) => {
  const stil = document.documentElement.style;
  stil.setProperty("--sicher-links", `${sicher.l}px`); stil.setProperty("--sicher-rechts", `${sicher.r}px`);
  stil.setProperty("--sicher-oben", `${sicher.o}px`); stil.setProperty("--sicher-unten", `${sicher.u}px`);
}, s);
const imSicheren = (rand, s) => rand.l >= s.l - 0.5 && rand.r >= s.r - 0.5 && rand.o >= s.o - 0.5 && rand.u >= s.u - 0.5;

try {
  // ---------- 1. Sichere Ränder kommen erst nach dem Start an ----------
  {
    const { page, kontext, g, lade } = await neueSeite({ geraet: TELEFON, raender: false });
    await lade(R1);
    const ohne = await buehnenRand(page);
    await setzeRaender(page, g.sicher); // kein resize-Ereignis: So meldet Safari die Ränder manchmal verspätet
    await page.waitForFunction((l) => document.querySelector(".buehne").getBoundingClientRect().left >= l - 0.5, g.sicher.l, { timeout: 4000 }).catch(() => {});
    const mit = await buehnenRand(page);
    melde(ohne.l < 1 && imSicheren(mit, g.sicher), "Sichere Ränder nach dem Start (Beobachter an der Messprobe)",
      `Rand links vorher ${ohne.l.toFixed(1)} px, nachher ${mit.l.toFixed(1)} px (sicher ab ${g.sicher.l} px)`);
    await kontext.close();
  }
  {
    // Ohne Größenbeobachter (als bliebe seine Meldung aus): Die verzögerten Nachmessungen nach pageshow holen die Ränder nach.
    const { page, kontext, g, lade } = await neueSeite({ geraet: TELEFON, raender: false, vorher: [() => { window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }; }] });
    await lade(R1);
    await page.waitForTimeout(3400); // die Nachmessungen nach dem Laden sind vorbei
    await setzeRaender(page, g.sicher);
    await page.waitForTimeout(300);
    const davor = await buehnenRand(page);
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
    await page.waitForFunction((l) => document.querySelector(".buehne").getBoundingClientRect().left >= l - 0.5, g.sicher.l, { timeout: 4000 }).catch(() => {});
    const danach = await buehnenRand(page);
    melde(davor.l < 1 && imSicheren(danach, g.sicher), "Sichere Ränder nach pageshow (verzögertes Nachmessen, ohne Beobachter)",
      `Rand links vorher ${davor.l.toFixed(1)} px, nachher ${danach.l.toFixed(1)} px`);
    // Gleiche Werte: Die Bühne wird nicht neu aufgebaut (die Messung ist unverändert)
    const aenderungen = await page.evaluate(async () => {
      let n = 0;
      const beobachter = new MutationObserver((liste) => { n += liste.length; });
      beobachter.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
      beobachter.observe(document.querySelector(".buehne"), { attributes: true, attributeFilter: ["style"] });
      window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
      document.dispatchEvent(new Event("visibilitychange"));
      await new Promise((r) => setTimeout(r, 3400));
      beobachter.disconnect();
      return n;
    });
    melde(aenderungen === 0, "Nachmessen mit unveränderten Werten baut die Bühne nicht neu auf", `${aenderungen} Änderungen an Bühne und Wurzel`);
    await kontext.close();
  }

  // ---------- 2. Werte-Rätsel: aktives Feld über der Knopfleiste ----------
  {
    const { page, kontext, lade, ui, ruhe, tippe } = await neueSeite({ geraet: TELEFON });
    await lade(R1);
    await ui("ui.raetselPanel('R2_P2')");
    await ruhe();
    for (const z of "1938") await tippe(page.locator(`[data-wert-taste="${z}"]`));
    await page.waitForTimeout(150);
    const zustand = await page.evaluate(() => {
      const felder = [...document.querySelectorAll(".wertfeld input")];
      return { aktiv: felder.findIndex((f) => f.classList.contains("aktiv")), werte: felder.map((f) => f.value), gescrollt: document.querySelector(".raetsel-dialog .dialog-inhalt").scrollTop };
    });
    const befunde = [...await page.evaluate(pruefeFesteLeiste), ...await page.evaluate(pruefeRaetselOhneScrollen)];
    melde(zustand.aktiv === 1 && zustand.werte[0] === "1938" && befunde.length === 0, "Werte-Rätsel: zweites Feld nach vier Ziffern aktiv und sichtbar, alle Tasten antippbar",
      befunde.length ? befunde.join(" | ") : `Scrollstellung ${Math.round(zustand.gescrollt)} px`);
    for (const z of "1704") await tippe(page.locator(`[data-wert-taste="${z}"]`));
    const werte = await page.evaluate(() => [...document.querySelectorAll(".wertfeld input")].map((f) => f.value));
    melde(werte.join(",") === "1938,1704", "Werte-Rätsel: Die nächsten vier Ziffern landen im zweiten Feld", werte.join(", "));
    await kontext.close();
  }

  // ---------- 2b. Dreimal falsch: Hanne meldet sich erst, wenn die Rückmeldung zu ist (Feedback 117, 119) ----------
  {
    const { page, kontext, lade, ui, ruhe, tippe } = await neueSeite({ geraet: TELEFON });
    await lade(R1);
    await ui("ui.raetselPanel('R1_P3')");
    await ruhe();
    await page.evaluate(() => {
      window.hanneZeilen = []; // je Auftritt: War der Kasten wirklich zu sehen?
      new MutationObserver(() => {
        const kasten = document.querySelector(".untertitel-box[data-zeile='H_GEN_3FAIL']");
        if (kasten && kasten !== window.hanneKasten) { window.hanneKasten = kasten; window.hanneZeilen.push(kasten.getBoundingClientRect().height > 0); }
      }).observe(document.querySelector(".untertitel"), { childList: true, subtree: true });
    });
    for (let versuch = 1; versuch <= 3; versuch += 1) {
      for (const z of "1111") await tippe(page.locator(`[data-taste="${z}"]`));
      await tippe(page.locator('[data-pruefen="R1_P3"]'));
      await page.waitForSelector(".feedback-ebene.aktiv");
      if (versuch === 3) await page.waitForTimeout(1000);
      const davor = await page.evaluate(() => window.hanneZeilen.length);
      if (versuch === 3) melde(davor === 0, "Dreimal falsch: Solange die Rückmeldung offen ist, meldet sich Hanne nicht", `${davor} Meldungen`);
      await page.waitForTimeout(250); // das Band fährt ein
      await tippe(page.locator('[data-feedback="nochmal"]'));
      await page.waitForTimeout(100);
      if (versuch === 1) melde(await page.locator('[data-pruefen="R1_P3"]').isDisabled(), "Nach „Nochmal“ ist das Feld leer und PRÜFEN wieder aus");
    }
    await page.waitForTimeout(500);
    const zeilen = await page.evaluate(() => window.hanneZeilen);
    melde(zeilen.length === 1 && zeilen[0], "Dreimal falsch: Nach dem Schließen meldet sich Hanne einmal, sichtbar", JSON.stringify(zeilen));
    await kontext.close();
  }

  // ---------- 3. Gehaltene Tasten ----------
  {
    const { page, kontext, lade, ruhe, ui } = await neueSeite();
    await lade(R1);
    await page.waitForTimeout(4300); // Raumbanner abwarten
    const taste = (key, repeat) => page.evaluate(([k, r]) => document.body.dispatchEvent(new KeyboardEvent("keydown", { key: k, repeat: r, bubbles: true, cancelable: true })), [key, repeat]);
    // Während das Spiel spricht: Die gehaltene Leertaste überspringt genau eine Zeile
    await page.evaluate(() => {
      const spiel = window.spielTest.oberflaeche.spiel;
      window.weiterGezaehlt = 0;
      window.weiterEcht = spiel.klang.weiter;
      spiel.klang.weiter = () => { window.weiterGezaehlt += 1; };
      spiel.beschaeftigt += 1;
    });
    await taste(" ", false);
    for (let i = 0; i < 6; i += 1) await taste(" ", true);
    const gezaehlt = await page.evaluate(() => {
      const spiel = window.spielTest.oberflaeche.spiel;
      spiel.klang.weiter = window.weiterEcht;
      spiel.beschaeftigt -= 1;
      return window.weiterGezaehlt;
    });
    melde(gezaehlt === 1, "Gehaltene Leertaste überspringt eine Zeile, nicht mehrere", `${gezaehlt} × weiter bei 1 Druck und 6 Wiederholungen`);
    // Im Raum: Die Wiederholung von „H“ öffnet nichts, der Druck selbst öffnet den Anruf
    await taste("h", true);
    await page.waitForTimeout(200);
    const ohne = await page.locator(".hanne-dialog").count();
    await taste("h", false);
    await ruhe();
    const mit = await page.locator(".hanne-dialog").count();
    // Im Dialog: Die Wiederholung von Escape schließt nicht, der Druck selbst schließt
    await page.waitForTimeout(700);
    await taste("Escape", true);
    await page.waitForTimeout(200);
    const nochOffen = await page.locator(".hanne-dialog").count();
    await taste("Escape", false);
    await page.waitForTimeout(400);
    const zu = await page.locator(".hanne-dialog").count();
    melde(ohne === 0 && mit === 1 && nochOffen === 1 && zu === 0, "Tastenwiederholung öffnet und schließt nichts (H im Raum, Escape im Dialog)",
      `H gehalten: ${ohne} Dialoge, H gedrückt: ${mit}; Escape gehalten: ${nochOffen}, Escape gedrückt: ${zu}`);

    // ---------- 4. Drehscheibe (Maus am Desktop, ein einziges Bewegungsereignis je Zug) ----------
    await ui("ui.raetselPanel('R4_T')"); // ohne Rückgabe: Das Versprechen des Panels löst sich erst beim Schließen ein
    await ruhe();
    const scheibe = page.locator('.scheibe[data-scheibe="0"]');
    const kasten = await scheibe.boundingBox();
    const mx = kasten.x + kasten.width / 2;
    const my = kasten.y + kasten.height / 2;
    await page.mouse.move(mx, my);
    await page.mouse.down();
    await page.mouse.move(mx, my - 100, { steps: 1 });
    const hoch = Number(await scheibe.getAttribute("aria-valuenow"));
    await page.mouse.move(mx, my - 100 + 60, { steps: 1 });
    await page.mouse.up();
    const runter = Number(await scheibe.getAttribute("aria-valuenow"));
    melde(hoch === 4 && runter === 2, "Drehscheibe: 100 px in einem Zug drehen 4 Schritte, 60 px zurück 2 Schritte", `Wert ${hoch}, danach ${runter}`);
    await kontext.close();
  }

  // ---------- 5. Vollbild und Hinweis „Zum Home-Bildschirm“ ----------
  for (const [name, optionen, erwartetVollbild] of [
    ["iPad (Apple-Kennung, Touch)", { geraet: TABLET, vorher: [APPLE] }, false],
    ["iPhone (Apple-Kennung, Touch)", { geraet: TELEFON, vorher: [APPLE] }, false],
    ["Android-Tablet (Touch, Chrome)", { geraet: TABLET }, true],
    ["Desktop", {}, true],
  ]) {
    const { page, kontext, lade, ruhe, tippe } = await neueSeite(optionen);
    await lade(R1);
    if (!(await page.evaluate(() => Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled)))) {
      melde(true, `Vollbild ${name}`, "übersprungen: Dieser Browser bietet kein Vollbild an");
      await kontext.close();
      continue;
    }
    await tippe(page.locator('[data-hud="menue"]'));
    await ruhe();
    const menue = await page.evaluate(() => ({
      vollbild: [...document.querySelectorAll(".menue-dialog button")].some((k) => /^Vollbild/.test(k.textContent.trim())),
      hinweis: Boolean(document.querySelector(".menue-dialog .homescreen-hinweis")),
    }));
    await tippe(page.getByRole("button", { name: /Einstellungen/i }).last());
    await ruhe();
    const einstellungen = await page.evaluate(() => ({
      vollbild: Boolean(document.querySelector(".dialog-huelle:last-child #schalter-vollbild")),
      hinweis: Boolean(document.querySelector(".dialog-huelle:last-child .homescreen-hinweis")),
    }));
    const ok = menue.vollbild === erwartetVollbild && einstellungen.vollbild === erwartetVollbild && menue.hinweis === !erwartetVollbild && einstellungen.hinweis === !erwartetVollbild;
    melde(ok, `Vollbild ${name}: ${erwartetVollbild ? "Eintrag vorhanden, kein Hinweis" : "kein Eintrag, dafür Hinweis „Zum Home-Bildschirm“"}`,
      `Menü ${JSON.stringify(menue)}, Einstellungen ${JSON.stringify(einstellungen)}`);
    await kontext.close();
  }

  // ---------- 6. Schutz für alte Browser ----------
  {
    const sichtbar = (page) => page.evaluate(() => getComputedStyle(document.getElementById("alter-browser")).display !== "none");
    const offen = async (optionen, vorbereiten) => {
      const { page, kontext } = await neueSeite(optionen);
      if (vorbereiten) await vorbereiten(page);
      await page.goto(basis, { waitUntil: "load" });
      await page.waitForTimeout(200);
      const ergebnis = { meldung: await sichtbar(page), modul: await page.evaluate(() => window.spielModulLaeuft === true),
        buehne: await page.evaluate(() => getComputedStyle(document.getElementById("buehne")).display !== "none") };
      await kontext.close();
      return ergebnis;
    };
    const aktuell = await offen({});
    melde(!aktuell.meldung && aktuell.modul && aktuell.buehne, "Aktueller Browser: keine Meldung, Modul gestartet", JSON.stringify(aktuell));
    // Browser ohne :has() und Subgrid
    const ohneCss = await offen({ vorher: [() => { CSS.supports = () => false; }] });
    melde(ohneCss.meldung && !ohneCss.buehne, "Browser ohne :has() und Subgrid: Meldung statt Spiel", JSON.stringify(ohneCss));
    // Browser, der das Modul nicht lesen kann (unbekannte Schreibweise): Es startet nie
    const ohneModul = await offen({}, (page) => page.route("**/js/main.js", (r) => r.fulfill({ contentType: "text/javascript", body: "dies ist kein gültiges Skript #" })));
    melde(ohneModul.meldung && !ohneModul.modul, "Modul nicht lesbar: Meldung statt leerer Seite", JSON.stringify(ohneModul));
    // Ladefehler (Netz): kein alter Browser, keine Meldung
    const ohneNetz = await offen({}, (page) => page.route("**/js/main.js", (r) => r.abort()));
    melde(!ohneNetz.meldung, "Ladefehler des Moduls gilt nicht als alter Browser", JSON.stringify(ohneNetz));
  }
} catch (fehler) {
  melde(false, "Abbruch", fehler.stack ?? String(fehler));
} finally {
  await browser.close();
  server.close();
}

console.log(`\n${ergebnisse.length} Prüfungen, ${fehlgeschlagen} fehlgeschlagen`);
if (fehlgeschlagen) process.exitCode = 1;
