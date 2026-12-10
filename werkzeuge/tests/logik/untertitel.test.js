// Seitenaufteilung langer Untertitel.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ladeDatenSync } from "./hilfen.js";
import { seiten } from "../../../spiel/js/ui/untertitel.js";

const d = ladeDatenSync();
const normal = (text) => text.replace(/\s+/g, " ").trim();

test("lange Untertitel werden in Seiten von höchstens 170 Zeichen geteilt, ohne Text zu verlieren", () => {
  for (const [id, zeile] of Object.entries(d.untertitel)) {
    const teile = seiten(zeile.text);
    assert.ok(teile.every((s) => s.length <= 170), id);
    assert.equal(normal(teile.join(" ")), normal(zeile.text), id);
  }
  assert.ok(seiten(d.untertitel.R1_EMAIL.text).length >= 3);
});

test("Zahlen mit Punkt wie 22.12 werden nicht getrennt, kurze Zeilen bleiben eine Seite", () => {
  const text = `${"Wort ".repeat(30)}um 22.12 Uhr. ${"Satz ".repeat(20)}Ende.`;
  assert.ok(seiten(text).some((s) => s.includes("22.12")));
  assert.deepEqual(seiten("Kurz und gut."), ["Kurz und gut."]);
});
