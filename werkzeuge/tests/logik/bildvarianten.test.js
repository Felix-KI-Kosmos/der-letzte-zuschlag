// Bildvarianten („ohne Gegenstand“): Auswahl, Rückfall auf das Grundbild, Manifest und gebaute Bildliste.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { ladeDatenSync, lies, SPIEL, WURZEL } from "./hilfen.js";
import { erfuellt, waehleBild, istVariante, naechsteVarianten } from "../../../spiel/js/logik/bedingungen.js";
import { neuerZustand } from "../../../spiel/js/zustand.js";
import { ladeBildliste } from "../../../spiel/js/daten.js";

const d = ladeDatenSync();
const manifest = JSON.parse(lies("media/bilder/manifest.json"));
const varianten = manifest.filter((e) => e.variante_von);
const verfuegbar = JSON.parse(lies("spiel/assets/bilder/verfuegbar.json"));
const webp = readdirSync(join(SPIEL, "assets", "bilder")).filter((f) => f.endsWith(".webp")).map((f) => f.slice(0, -5)).sort();

/** Alle Einträge mit "bilder"-Liste: Räume und ihre Ansichten. */
const ansichten = Object.values(d.raeume).flatMap((r) => [[r.id, r], ...Object.entries(r.ansichten ?? {})]).filter(([, a]) => a.bilder);
const ansicht = (id) => ansichten.find(([name]) => name === id)[1];
/** Daten mit eigener Liste verfügbarer Bilder: alle Grundbilder plus die genannten Varianten (unabhängig vom Bau). */
const grundbilder = verfuegbar.filter((id) => !varianten.some((v) => v.id === id));
const mit = (...ids) => ({ ...d, verfuegbareBilder: new Set([...grundbilder, ...ids]) });
const zustand = ({ flags = {}, inventar = [], optional = {} } = {}) => ({ ...neuerZustand([]), flags, inventar, optional });

test("Pflichtvarianten stehen im Manifest und in den Raumdaten", () => {
  const pflicht = [
    "R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER", "R1_SCHREIBTISCH_OHNE_PRISMA", "R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER_PRISMA",
    "R2_WERKBANK_OHNE_UVLAMPE", "R2_WERKBANK_OHNE_BLEISTIFT", "R2_WERKBANK_OHNE_UVLAMPE_BLEISTIFT", "R2_PINNWAND_OHNE_VISITENKARTE",
  ];
  const genutzt = new Set(ansichten.flatMap(([, a]) => a.bilder.map((b) => b.bild)));
  for (const id of pflicht) {
    assert.ok(varianten.some((v) => v.id === id), `${id} fehlt im Manifest`);
    assert.ok(genutzt.has(id), `${id} fehlt in den Raumdaten`);
  }
});

test("Manifest: jede Variante gehört zu einem Grundbild, heißt <GRUNDBILD>_OHNE_… und wird genau dort genutzt", () => {
  const grund = new Map(manifest.filter((e) => !e.variante_von).map((e) => [e.id, e]));
  for (const v of varianten) {
    const g = grund.get(v.variante_von);
    assert.ok(g, `${v.id}: Grundbild ${v.variante_von} fehlt`);
    assert.ok(v.id.startsWith(`${v.variante_von}_OHNE_`) && istVariante(v.id), v.id);
    assert.equal(v.datei, `bilder/${v.id}.png`);
    assert.deepEqual([v.groesse, v.hintergrund, v.gruppe], [g.groesse, g.hintergrund, g.gruppe], v.id);
    const nutzer = ansichten.filter(([, a]) => a.bilder.some((b) => b.bild === v.id));
    assert.equal(nutzer.length, 1, `${v.id}: in ${nutzer.length} Ansichten genutzt`);
    const liste = nutzer[0][1].bilder;
    const stelle = (id) => liste.findIndex((b) => b.bild === id);
    // Rückfall: Das Grundbild steht hinter der Variante (meist ganz am Ende; bei R4 folgt noch das Bild ohne Strom).
    assert.ok(stelle(v.variante_von) > stelle(v.id), `${v.id}: Grundbild steht nicht hinter der Variante`);
    assert.deepEqual(liste.find((b) => b.bild === v.id).wenn, v.wenn, `${v.id}: Bedingung weicht vom Manifest ab`);
  }
});

test("nur Bildvarianten heißen …_OHNE_…", () => {
  assert.deepEqual(manifest.filter((e) => !e.variante_von && istVariante(e.id)).map((e) => e.id), []);
});

test("bilder-Listen enden mit einem Grundbild ohne Bedingung, Kombinationen stehen vor den Einzelvarianten", () => {
  for (const [name, a] of ansichten) {
    assert.equal(a.bilder.at(-1).wenn, undefined, `${name}: letzter Eintrag hat eine Bedingung`);
    const teile = (b) => [b.wenn ?? []].flat();
    a.bilder.forEach((b, i) => {
      for (const spaeter of a.bilder.slice(i + 1)) {
        const enthalten = teile(b).every((t) => teile(spaeter).includes(t));
        assert.ok(!(enthalten && teile(spaeter).length > teile(b).length), `${name}: ${spaeter.bild} wäre nie erreichbar`);
      }
    });
  }
});

test("verfuegbar.json listet genau die gebauten WebP-Bilder; fehlende Varianten haben keine Datei", () => {
  assert.deepEqual(verfuegbar, webp);
  const ids = new Set(manifest.map((e) => e.id));
  for (const id of verfuegbar) assert.ok(ids.has(id), `${id} steht nicht im Manifest`);
  for (const v of varianten) {
    const png = existsSync(join(WURZEL, "media", v.datei));
    assert.equal(verfuegbar.includes(v.id), png, `${v.id}: PNG ${png ? "vorhanden" : "fehlt"}, Liste passt nicht`);
  }
});

test("Variante fehlt → Grundbild, auch wenn die Bedingung erfüllt ist", () => {
  const a = ansicht("R1_SCHREIBTISCH");
  const leer = mit();
  assert.equal(waehleBild(a, zustand({ flags: { brieffoeffner_genommen: true }, inventar: ["I_PRISMA"] }), leer), "R1_SCHREIBTISCH");
  assert.equal(waehleBild(ansicht("R2_PINNWAND"), zustand({ optional: { R2_VISITE: true } }), leer), "R2_PINNWAND");
});

test("Variante vorhanden → Variante; Grundbild solange die Bedingung nicht erfüllt ist", () => {
  const a = ansicht("R1_SCHREIBTISCH");
  const dd = mit("R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER");
  assert.equal(waehleBild(a, zustand(), dd), "R1_SCHREIBTISCH");
  assert.equal(waehleBild(a, zustand({ flags: { brieffoeffner_genommen: true } }), dd), "R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER");
});

test("spezifischste Variante zuerst; fehlt die Kombination, greift die passende Einzelvariante", () => {
  const a = ansicht("R2_WERKBANK");
  const beides = zustand({ flags: { uv_eingesteckt: true, bleistift_genommen: true } });
  const alle = mit("R2_WERKBANK_OHNE_UVLAMPE", "R2_WERKBANK_OHNE_BLEISTIFT", "R2_WERKBANK_OHNE_UVLAMPE_BLEISTIFT");
  assert.equal(waehleBild(a, beides, alle), "R2_WERKBANK_OHNE_UVLAMPE_BLEISTIFT");
  assert.equal(waehleBild(a, beides, mit("R2_WERKBANK_OHNE_BLEISTIFT")), "R2_WERKBANK_OHNE_BLEISTIFT");
  assert.equal(waehleBild(a, zustand({ flags: { uv_eingesteckt: true } }), alle), "R2_WERKBANK_OHNE_UVLAMPE");
});

test("ohne Liste verfügbarer Bilder (z. B. Logiktests) gilt jede Variante als vorhanden", () => {
  const ohneListe = { ...d, verfuegbareBilder: null };
  assert.equal(waehleBild(ansicht("R3_FAX"), zustand({ inventar: ["I_CVR"] }), ohneListe), "R3_FAX_OHNE_CVR");
});

test("Bedingung bild:ID prüft das gezeigte Bild: Text auf der Visitenkarte verschwindet nur mit der Variante", () => {
  const z = zustand({ optional: { R2_VISITE: true } });
  const text = ansicht("R2_PINNWAND").overlays.find((o) => o.text === "UI_VISITENKARTE_MINI");
  for (const [dd, sichtbar] of [[mit(), true], [mit("R2_PINNWAND_OHNE_VISITENKARTE"), false]]) {
    const bild = waehleBild(ansicht("R2_PINNWAND"), z, dd);
    assert.equal(erfuellt(text.wenn, z, dd, { bild }), sichtbar, bild);
  }
  assert.equal(erfuellt("bild:R3_FAX", zustand(), d), false, "ohne Ansichtskontext nie erfüllt");
});

test("verdecken ist aus Daten, Code und CSS entfernt", () => {
  const raeume = readdirSync(join(SPIEL, "daten", "raeume")).map((f) => lies(`spiel/daten/raeume/${f}`)).join("\n");
  assert.ok(!raeume.includes('"verdecken"'));
  assert.ok(!lies("spiel/js/ui/szene.js").includes("verdeck"));
  assert.ok(!lies("spiel/css/buehne.css").includes("verdecken"));
});

test("verfuegbar.json fehlt oder ist kaputt → leeres Set, jede Ansicht zeigt ihr Grundbild", async (t) => {
  const echt = globalThis.fetch;
  t.after(() => { globalThis.fetch = echt; });
  const antworten = {
    fehlt: () => new Response("nicht gefunden", { status: 404 }),
    kaputt: () => new Response("[\"R1_MAIN\",", { status: 200 }),
    keinArray: () => new Response("{\"R1_MAIN\": true}", { status: 200 }),
    netzfehler: () => { throw new TypeError("Failed to fetch"); },
  };
  const z = zustand({ flags: { brieffoeffner_genommen: true, uv_eingesteckt: true }, inventar: ["I_PRISMA", "I_CVR"] });
  for (const [fall, antwort] of Object.entries(antworten)) {
    globalThis.fetch = async () => antwort();
    const liste = await ladeBildliste();
    assert.equal(liste.size, 0, fall);
    for (const [name, a] of ansichten) {
      const bild = waehleBild(a, z, { ...d, verfuegbareBilder: liste });
      assert.ok(!istVariante(bild), `${fall}: ${name} zeigt Variante ${bild}`);
      assert.equal(bild, waehleBild(a, z, mit()), `${fall}: ${name}`);
    }
  }
  // Bilder ohne Variante wechseln weiter nach Zustand (Strom, Licht, Tag), auch ohne Liste.
  for (const [name, aenderung, bild] of [["R4", { flags: { strom: true } }, "R4_MAIN_POWER"], ["R5", {}, "R5_MAIN_NACHT"]]) {
    assert.equal(waehleBild(ansicht(name), zustand(aenderung), { ...d, verfuegbareBilder: new Set() }), bild, name);
  }
  globalThis.fetch = async () => new Response(JSON.stringify(["R1_MAIN", "R1_MAIN_OHNE_PRISMA"]), { status: 200 });
  assert.deepEqual([...(await ladeBildliste())], ["R1_MAIN", "R1_MAIN_OHNE_PRISMA"]);
});

test("Vorladen nur für Varianten, die mit der nächsten Aufnahme gelten können", () => {
  const alle = mit(...varianten.map((v) => v.id));
  const a = ansicht("R1_SCHREIBTISCH");
  assert.deepEqual(naechsteVarianten(a, zustand(), alle), ["R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER", "R1_SCHREIBTISCH_OHNE_PRISMA"]);
  assert.deepEqual(naechsteVarianten(a, zustand({ inventar: ["I_PRISMA"] }), alle), ["R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER_PRISMA"], "nur die Kombination, die Einzelvariante wäre überholt");
  const ohneKombi = mit("R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER", "R1_SCHREIBTISCH_OHNE_PRISMA");
  assert.deepEqual(naechsteVarianten(a, zustand({ inventar: ["I_PRISMA"] }), ohneKombi), ["R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER"], "Kombination fehlt → Rückfall vorladen");
  assert.deepEqual(naechsteVarianten(a, zustand({ flags: { brieffoeffner_genommen: true }, inventar: ["I_PRISMA"] }), alle), []);
  assert.deepEqual(naechsteVarianten(a, zustand(), mit("R1_SCHREIBTISCH_OHNE_PRISMA")), ["R1_SCHREIBTISCH_OHNE_PRISMA"], "nur gebaute");
});
