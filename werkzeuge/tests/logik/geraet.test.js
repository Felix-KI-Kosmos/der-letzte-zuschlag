// Geräte-Erkennung und Eingabe-Rechnungen, die ohne Browser prüfbar sind (Feedback 92, 93, 105, 107).
import { test } from "node:test";
import assert from "node:assert/strict";
import { lies } from "./hilfen.js";
import { touchWebkit } from "../../../spiel/js/ui/dom.js";
import { zugSchritte } from "../../../spiel/js/ui/raetsel/eingaben.js";

const css = (bekannt) => ({ supports: (eigenschaft) => bekannt.includes(eigenschaft) });

test("Safari auf iPhone und iPad wird über Hersteller und Touch erkannt, nicht über den Gerätenamen", () => {
  // iPhone
  assert.equal(touchWebkit({ vendor: "Apple Computer, Inc.", maxTouchPoints: 5, platform: "iPhone" }, css(["-webkit-touch-callout"])), true);
  // iPadOS meldet sich als Macintosh
  assert.equal(touchWebkit({ vendor: "Apple Computer, Inc.", maxTouchPoints: 5, platform: "MacIntel" }, css([])), true);
  // Fremder Hersteller-Eintrag, aber die nur in WebKit auf Touch-Geräten bekannte Eigenschaft
  assert.equal(touchWebkit({ vendor: "", maxTouchPoints: 5 }, css(["-webkit-touch-callout"])), true);
});

test("Desktop und Android behalten das Vollbild: kein Touch-WebKit", () => {
  // Safari am Mac: Apple, aber kein Touch-Bildschirm
  assert.equal(touchWebkit({ vendor: "Apple Computer, Inc.", maxTouchPoints: 0, platform: "MacIntel" }, css([])), false);
  // Chrome auf Android und Chrome am Desktop (auch mit Touch-Bildschirm)
  assert.equal(touchWebkit({ vendor: "Google Inc.", maxTouchPoints: 5 }, css([])), false);
  assert.equal(touchWebkit({ vendor: "Google Inc.", maxTouchPoints: 0 }, css([])), false);
  // Firefox: leerer Hersteller
  assert.equal(touchWebkit({ vendor: "", maxTouchPoints: 0 }, css([])), false);
  // Ohne Browser (Node): keine Angaben
  assert.equal(touchWebkit(undefined, undefined), false);
});

test("Drehscheibe: Ein Zugweg dreht so viele ganze Schritte, wie er hergibt (24 Bühnenpixel je Schritt)", () => {
  assert.equal(zugSchritte(23), 0);
  assert.equal(zugSchritte(24), 1);
  assert.equal(zugSchritte(100), 4);
  assert.equal(zugSchritte(-100), -4);
  assert.equal(zugSchritte(-10), 0);
  assert.ok(!Object.is(zugSchritte(-10), -0), "kein negatives Null");
  // Skalierte Bühne: 24 Bühnenpixel sind bei Maßstab 0,5 nur 12 Bildschirmpixel
  assert.equal(zugSchritte(100, 0.5), 8);
  assert.equal(zugSchritte(100, 2), 2);
});

test("Schutz für alte Browser: klassisches Skript in alter Schreibweise vor dem Modul, Meldung im HTML", () => {
  const html = lies("spiel/index.html");
  const schutz = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? "";
  assert.ok(schutz.includes("spielModulLaeuft"), "Schutzskript fehlt");
  assert.ok(html.indexOf("<script>") < html.indexOf('<script type="module"'), "Schutz steht vor dem Modul");
  // Alte Schreibweise: nichts, woran ein alter Browser schon beim Lesen scheitert
  for (const [muster, name] of [[/=>/, "Pfeilfunktion"], [/\b(let|const)\b/, "let/const"], [/`/, "Vorlagen-Zeichenkette"], [/\?\.|\?\?/, "?. oder ??"], [/\bclass\b/, "class"]]) {
    assert.ok(!muster.test(schutz.replace(/\/\*[\s\S]*?\*\//g, "")), `Schutzskript nutzt ${name}`);
  }
  // Das Skript ist gültig und läuft ohne Zeitgeber
  assert.doesNotThrow(() => new Function(schutz));
  assert.ok(!/setTimeout|setInterval/.test(schutz));
  // Das Modul meldet sich, und die Meldung steht mit eigenem Stil im HTML
  assert.ok(lies("spiel/js/main.js").includes("window.spielModulLaeuft = true"));
  const meldung = /<div id="alter-browser"[^>]*>([\s\S]*?)<\/div>/.exec(html);
  assert.ok(meldung && /display: none/.test(meldung[0]) && /Safari ab Version 16/.test(meldung[1]));
});

test("Schutz für alte Browser: zeigt die Meldung nur ohne Fähigkeiten oder ohne gestartetes Modul", () => {
  const schutz = /<script>([\s\S]*?)<\/script>/.exec(lies("spiel/index.html"))[1];
  const laufe = ({ kann, modulLaeuft, ladefehler = false }) => {
    const meldung = { style: { display: "none" } };
    const buehne = { style: {} };
    const lauscher = { dokument: {}, fenster: {} };
    const fenster = { CSS: { supports: () => kann }, spielModulLaeuft: modulLaeuft, addEventListener: (art, f) => { lauscher.fenster[art] = f; } };
    const dokument = {
      createElement: () => ({ noModule: false }),
      getElementById: (id) => ({ "alter-browser": meldung, buehne })[id],
      addEventListener: (art, f) => { lauscher.dokument[art] = f; },
    };
    new Function("window", "document", "CSS", schutz)(fenster, dokument, fenster.CSS);
    if (ladefehler) lauscher.dokument.error({ target: { tagName: "SCRIPT" } });
    lauscher.dokument.DOMContentLoaded?.();
    lauscher.fenster.load();
    return meldung.style.display === "block";
  };
  assert.equal(laufe({ kann: true, modulLaeuft: true }), false, "aktueller Browser: keine Meldung");
  assert.equal(laufe({ kann: false, modulLaeuft: false }), true, "ohne :has() oder Subgrid: Meldung");
  assert.equal(laufe({ kann: true, modulLaeuft: false }), true, "Modul nicht gestartet: Meldung");
  assert.equal(laufe({ kann: true, modulLaeuft: false, ladefehler: true }), false, "Ladefehler ist kein alter Browser");
});
