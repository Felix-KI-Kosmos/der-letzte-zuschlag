// Konsistenz der Inhaltsdaten: Texte, Ton, Bilder, Aktionen, Bedingungen und Querverweise.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { ladeDatenSync, lies, SPIEL } from "./hilfen.js";
import { bekannteAktionen } from "../../../spiel/js/aktionen.js";
import { erfuellt } from "../../../spiel/js/logik/bedingungen.js";
import { neuerZustand } from "../../../spiel/js/zustand.js";

const d = ladeDatenSync();
const QUELLEN = { spiel: d.spiel, raetsel: d.raetsel, gegenstaende: d.gegenstaende, dokumente: d.dokumente, sequenzen: d.sequenzen, fallakte: d.fallakte, ...d.raeume };

/** Ruft besuche(schluessel, wert, pfad) für jedes Feld aller Inhaltsdateien auf. */
function durchlaufe(besuche) {
  const schritt = (wert, pfad, schluessel) => {
    besuche(schluessel, wert, pfad);
    if (Array.isArray(wert)) wert.forEach((w, i) => schritt(w, `${pfad}[${i}]`, schluessel));
    else if (wert && typeof wert === "object") for (const [k, v] of Object.entries(wert)) schritt(v, `${pfad}.${k}`, k);
  };
  for (const [name, inhalt] of Object.entries(QUELLEN)) schritt(inhalt, name, null);
}

const jsDateien = (ordner = join(SPIEL, "js")) => readdirSync(ordner, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? jsDateien(join(ordner, e.name)) : e.name.endsWith(".js") ? [join(ordner, e.name)] : []);
const quelltext = jsDateien().map((p) => lies(p.slice(SPIEL.length - "spiel".length))).join("\n");

// IDs, die keine Texte sind, aber in denselben Feldern vorkommen.
const bilder = new Set(readdirSync(join(SPIEL, "assets", "bilder")).filter((f) => f.endsWith(".webp")).map((f) => f.replace(/\.webp$/, "")));
// Bildvarianten aus dem Manifest: dürfen ohne Datei referenziert werden (das Spiel zeigt dann das Grundbild).
const manifest = JSON.parse(lies("media/bilder/manifest.json"));
const varianten = new Map(manifest.filter((e) => e.variante_von).map((e) => [e.id, e.variante_von]));
const andereIds = new Set([
  ...Object.keys(d.raetsel), ...Object.keys(d.gegenstaende), ...Object.keys(d.dokumente), ...Object.keys(d.sequenzen),
  ...Object.keys(d.raeume), ...Object.keys(d.spiel.optionale), ...Object.keys(d.spiel.sprecher), ...bilder, ...varianten.keys(),
  ...Object.values(d.raeume).flatMap((r) => Object.keys(r.ansichten ?? {})),
  ...d.raetsel.R5_P2.behauptungen.map((b) => b.id),
]);
const textIds = new Set([...Object.keys(d.untertitel), ...Object.keys(d.texte)]);
const siehtAusWieId = (s) => typeof s === "string" && /^[A-Z][A-Z0-9]*(_[A-Z0-9]+)+$/.test(s);

test("jede Text-ID in den Daten ist vertont oder ein stummer Text", () => {
  const fehlend = new Set();
  durchlaufe((k, wert, pfad) => {
    if (siehtAusWieId(wert) && !textIds.has(wert) && !andereIds.has(wert)) fehlend.add(`${wert} (${pfad})`);
  });
  assert.deepEqual([...fehlend], []);
});

test("jede Text-ID im Programmcode existiert", () => {
  const ids = new Set([...quelltext.matchAll(/"([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+)"/g)].map((m) => m[1]));
  const fehlend = [...ids].filter((id) => !textIds.has(id) && !andereIds.has(id));
  assert.deepEqual(fehlend, []);
});

test("jede vertonte Zeile hat eine MP3-Datei, Sprecher, Dauer und Text", () => {
  for (const [id, z] of Object.entries(d.untertitel)) {
    assert.ok(existsSync(join(SPIEL, "assets", "audio", "sprache", `${id}.mp3`)), `${id}.mp3 fehlt`);
    assert.ok(z.sprecher in d.spiel.sprecher, `${id}: Sprecher ${z.sprecher}`);
    assert.ok(z.dauer > 0 && z.text.length > 0, id);
  }
});

test("stumme Texte und vertonte Zeilen überschneiden sich nicht", () => {
  assert.deepEqual(Object.keys(d.texte).filter((id) => id in d.untertitel), []);
});

test("jedes referenzierte Bild existiert (Bildvarianten: Grundbild existiert)", () => {
  const fehlend = [];
  const vorhanden = (id) => bilder.has(id) || bilder.has(varianten.get(id));
  durchlaufe((k, wert, pfad) => {
    if (k === "bild" && typeof wert === "string" && !vorhanden(wert)) fehlend.push(`${wert} (${pfad})`);
  });
  const aufrufe = [...quelltext.matchAll(/bildPfad\(([^)]*)\)/g)].map((m) => m[1]);
  const literale = aufrufe.flatMap((a) => [...a.matchAll(/"([A-Z][A-Z0-9_]+)"/g)].map((m) => m[1]));
  assert.ok(literale.length >= 7);
  for (const id of literale) if (!bilder.has(id)) fehlend.push(`${id} (Programmcode)`);
  assert.deepEqual(fehlend, []);
});

test("Aktionen sind bekannt", () => {
  const erlaubt = new Set([...bekannteAktionen, "wenn", "dann", "sonst"]);
  const listen = new Set(["aktionen", "bei_loesung", "einstieg", "danach", "dann", "sonst", "beim_oeffnen", "tuer_vorher"]);
  const fehler = [];
  durchlaufe((k, wert, pfad) => {
    const istListe = listen.has(k) || /\.benutzen\.[A-Z0-9_]+$/.test(pfad);
    if (!istListe || !Array.isArray(wert)) return;
    for (const aktion of wert) for (const art of Object.keys(aktion)) if (!erlaubt.has(art)) fehler.push(`${art} (${pfad})`);
  });
  assert.deepEqual(fehler, []);
});

test("Bedingungen lassen sich auswerten und verweisen auf Vorhandenes", () => {
  const z = neuerZustand([]);
  const fehler = [];
  const pruefe = (b, pfad) => {
    try { erfuellt(b, z, d); } catch (e) { fehler.push(`${pfad}: ${e.message}`); return; }
    for (const teil of [b].flat().flatMap((x) => x.split("|"))) {
      const [art, wert] = teil.replace(/^!/, "").split(":");
      const ok = { item: d.gegenstaende, geloest: d.raetsel, optional: d.spiel.optionale, raum: d.raeume, pflicht: d.raeume,
        bild: Object.fromEntries(manifest.map((e) => [e.id, true])) }[art];
      if (ok && !(wert in ok)) fehler.push(`${pfad}: ${teil}`);
    }
  };
  durchlaufe((k, wert, pfad) => {
    if (["wenn", "voraussetzung"].includes(k) && (typeof wert === "string" || Array.isArray(wert))) pruefe(wert, pfad);
  });
  assert.deepEqual(fehler, []);
});

test("Querverweise auf Rätsel, Dokumente, Gegenstände, Ansichten und Sequenzen stimmen", () => {
  const ziele = {
    raetsel: d.raetsel, loese: d.raetsel, dokument: d.dokumente, uv: d.dokumente, nimm: d.gegenstaende, weg: d.gegenstaende,
    sequenz: d.sequenzen, optional: d.spiel.optionale,
  };
  const ansichten = Object.fromEntries(Object.values(d.raeume).flatMap((r) => Object.keys(r.ansichten ?? {}).map((a) => [a, true])));
  const fehler = [];
  durchlaufe((k, wert, pfad) => {
    if (!wert || typeof wert !== "object" || Array.isArray(wert)) return;
    for (const [art, ziel] of Object.entries(wert)) {
      if (typeof ziel !== "string") continue;
      if (ziele[art] && !pfad.endsWith(".optionale") && !(ziel in ziele[art]) && /aktion|einstieg|danach|bei_loesung|benutzen|dann|sonst|tuer_vorher|beim_oeffnen/.test(pfad)) fehler.push(`${art}:${ziel} (${pfad})`);
      if (art === "nah" && !(ziel in ansichten)) fehler.push(`nah:${ziel} (${pfad})`);
    }
  });
  for (const [id, r] of Object.entries(d.raetsel)) {
    assert.ok(r.raum in d.raeume, `${id}.raum`);
    for (const u of r.unterlagen ?? []) assert.ok(u in d.dokumente, `${id}: Unterlage ${u}`);
    if (r.dokument) assert.ok(r.dokument in d.dokumente, `${id}: Dokument ${r.dokument}`);
  }
  for (const raum of Object.values(d.raeume)) {
    for (const id of [...raum.raetsel, raum.tuer].filter(Boolean)) assert.equal(d.raetsel[id]?.raum, raum.id, id);
  }
  for (const item of d.spiel.startinventar) assert.ok(item in d.gegenstaende, item);
  assert.deepEqual(fehler, []);
});

test("Icons aus dem Programmcode sind im Sprite enthalten", () => {
  const sprite = lies("spiel/assets/icons/sprite.svg");
  const namen = new Set([...quelltext.matchAll(/icon\("([a-z-]+)"/g)].map((m) => m[1]));
  const fehlend = [...namen].filter((n) => !sprite.includes(`id="${n}"`) && !sprite.includes(`id="i-${n}"`));
  assert.deepEqual(fehlend, []);
});
