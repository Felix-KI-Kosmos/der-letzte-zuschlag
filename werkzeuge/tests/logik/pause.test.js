// Pausenuhr und Sprachspur: Solange das Fenster zu klein ist, steht alles still und läuft danach mit der Restzeit weiter.
import { test } from "node:test";
import assert from "node:assert/strict";
import { setTimeout as pause } from "node:timers/promises";
import { ladeDatenSync } from "./hilfen.js";
import { nachZeit, anhalten, weiterlaufen, istAngehalten } from "../../../spiel/js/pausenuhr.js";
import { Klang } from "../../../spiel/js/audio.js";

ladeDatenSync();

test("Pausenuhr: angehaltene Zeitgeber feuern nicht und laufen danach mit ihrer Restzeit weiter", async () => {
  const feuer = [];
  nachZeit(() => feuer.push("a"), 60);
  const gestoppt = nachZeit(() => feuer.push("b"), 60);
  gestoppt.stopp();
  await pause(20);
  anhalten();
  assert.equal(istAngehalten(), true);
  nachZeit(() => feuer.push("c"), 0);
  await pause(120);
  assert.deepEqual(feuer, [], "während der Pause feuert nichts, auch kein neuer Zeitgeber");
  weiterlaufen();
  await pause(10);
  assert.deepEqual(feuer, ["c"]);
  await pause(60);
  assert.deepEqual(feuer, ["c", "a"], "a feuert nach seiner Restzeit, b bleibt gestoppt");
});

test("Sprachspur: pausiert bleibt die Zeile stehen, keine neue beginnt; danach geht es weiter", async () => {
  const gezeigt = [];
  const klang = new Klang({ testmodus: true, einstellungen: {}, beiZeile: (id) => { if (id) gezeigt.push(id); } });
  const fertig = klang.sprich(["TITLE_01", "PRO_01"]);
  await pause(5);
  assert.equal(klang.aktuell?.id, "TITLE_01");
  anhalten();
  klang.pausieren();
  await pause(150);
  assert.equal(klang.aktuell?.id, "TITLE_01", "die Zeile läuft hinter dem Hinweis nicht weiter");
  assert.deepEqual(gezeigt, ["TITLE_01"]);
  klang.fortsetzen();
  weiterlaufen();
  await fertig;
  assert.deepEqual(gezeigt, ["TITLE_01", "PRO_01"]);
});
