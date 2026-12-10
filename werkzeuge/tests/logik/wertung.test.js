// Punkte, Ränge, Sterne und Hinweisziele laut docs/02 und docs/04 (Abschnitt 8).
import { test } from "node:test";
import assert from "node:assert/strict";
import { ladeDatenSync } from "./hilfen.js";
import { neuerZustand } from "../../../spiel/js/zustand.js";
import { rang, raumSterne, statistik, hinweisZiel, hinweisZeilen } from "../../../spiel/js/logik/wertung.js";

const d = ladeDatenSync();
const p = d.spiel.punkte;

test("Punktwerte entsprechen der Tabelle in docs/04", () => {
  assert.deepEqual(p, { raetsel: 100, tuer: 50, optional: 50, behauptung: 50, hinweis: [10, 25, 50], beweiswand_falsch: 50, beweis_falsch: 25 });
});

test("Maximum aus den Daten berechnet ergibt 2.600, ohne Optionale 2.300", () => {
  const r = Object.values(d.raetsel);
  const pflicht = r.filter((x) => x.pflicht).length;
  const tueren = r.filter((x) => x.tuer).length;
  const behauptungen = d.raetsel.R5_P2.behauptungen.length;
  const optionale = Object.keys(d.spiel.optionale).length;
  assert.deepEqual([pflicht, tueren, behauptungen, optionale], [18, 4, 6, 6]);
  const ohne = pflicht * p.raetsel + tueren * p.tuer + behauptungen * p.behauptung;
  assert.equal(ohne, 2300);
  assert.equal(ohne + optionale * p.optional, 2600);
  assert.equal(d.spiel.maximum, 2600);
  assert.equal(d.spiel.maximum_ohne_optional, 2300);
});

test("Ränge: ab 1.955 drei Sterne, ab 1.380 zwei, darunter einer", () => {
  const raenge = d.spiel.raenge;
  assert.equal(rang(2600, raenge).sterne, 3);
  assert.equal(rang(1955, raenge).sterne, 3);
  assert.equal(rang(1954, raenge).sterne, 2);
  assert.equal(rang(1380, raenge).sterne, 2);
  assert.equal(rang(1379, raenge).sterne, 1);
  assert.equal(rang(0, raenge).sterne, 1);
});

test("Raumsterne richten sich nach den Abzügen im Raum", () => {
  const z = neuerZustand([]);
  z.punktelog = [{ wert: 100, raum: "R1" }, { wert: -10, raum: "R2" }, { wert: -25, raum: "R2" }, { wert: -50, raum: "R3" }, { wert: -10, raum: "R3" }];
  assert.equal(raumSterne(z, "R1"), 3);
  assert.equal(raumSterne(z, "R2"), 2);
  assert.equal(raumSterne(z, "R3"), 1);
});

test("Statistik zählt Hinweise und optionale Funde", () => {
  const z = neuerZustand([]);
  Object.assign(z, { punkte: 2000, hinweise: { R1_P1: 2, "R5_P2:C3": 1 }, optional: { R1_FOTO: true }, spielzeit: 45 * 60000 });
  const s = statistik(z, d);
  assert.deepEqual([s.hinweise, s.optional, s.optionalGesamt, s.spielzeitMinuten, s.rang.sterne], [3, 1, 6, 45, 3]);
});

test("Hinweisziel: zuletzt angefasstes Rätsel, sonst das erste offene; Tür erst mit Voraussetzung", () => {
  const z = neuerZustand([]);
  Object.assign(z, { phase: "raum", raum: "R1" });
  assert.equal(hinweisZiel(z, d).raetsel, "R1_P1");
  z.fokus = "R1_P3";
  assert.equal(hinweisZiel(z, d).raetsel, "R1_P3");
  for (const id of d.raeume.R1.raetsel) z.geloest[id] = true;
  z.fokus = null;
  assert.equal(hinweisZiel(z, d).raetsel, "R1_T");
  z.geloest.R1_T = true;
  assert.equal(hinweisZiel(z, d), null);
});

test("Hinweisziel in der Konfrontation ist die aktuelle Behauptung", () => {
  const z = neuerZustand([]);
  Object.assign(z, { phase: "raum", raum: "R5", geloest: { R5_P1: true }, teil: { R5_P2: { index: 2 } } });
  const ziel = hinweisZiel(z, d);
  assert.equal(ziel.schluessel, "R5_P2:C3");
  assert.equal(ziel.hinweise.length, 3);
});

test("jedes Rätsel und jede Behauptung hat genau drei Hinweisstufen", () => {
  for (const [id, r] of Object.entries(d.raetsel)) {
    if (r.typ === "konfrontation") for (const b of r.behauptungen) assert.equal(b.hinweise.length, 3, `${id}:${b.id}`);
    else assert.equal(r.hinweise.length, 3, id);
  }
});

test("Hinweiszeilen mit Bedingung: UV-Tipp nur ohne UV-Lampe", () => {
  const stufe2 = d.raetsel.R3_P1.hinweise[1];
  const z = neuerZustand([]);
  assert.deepEqual(hinweisZeilen(stufe2, z, d), ["H_R3P1_2", "H_R3P1_2B"]);
  z.inventar.push("I_UVLAMPE");
  assert.deepEqual(hinweisZeilen(stufe2, z, d), ["H_R3P1_2"]);
});
