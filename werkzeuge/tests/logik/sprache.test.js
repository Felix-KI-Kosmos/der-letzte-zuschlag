// Sprachausgabe und Autoplay-Sperre (Safari auf iPhone, iPad, Mac): ein einziges Audio-Element für alle Zeilen;
// lehnt der Browser play() ab, läuft die Zeile stumm weiter, und die nächste Berührung startet sie mit Ton.
import { test } from "node:test";
import assert from "node:assert/strict";
import { setTimeout as pause } from "node:timers/promises";
import { ladeDatenSync } from "./hilfen.js";
import { Klang } from "../../../spiel/js/audio.js";

ladeDatenSync();
globalThis.window ??= {}; // kein AudioContext in Node: entsperren() überspringt Effekte und Atmosphäre

/** Audio-Element-Attrappe: play() klappt nur, wenn erlaubt (wie Safari ohne bzw. mit Nutzergeste). */
class Attrappe {
  constructor() {
    this.lauscher = {};
    this.paused = true;
    this.quelle = "";
    this.currentTime = 0;
    this.duration = NaN;
    this.erlaubt = true;
    this.muted = false;
    this.readyState = 0;
    this.quellen = [];
    this.stummGestartet = [];
    Attrappe.anzahl += 1;
  }
  get src() { return this.quelle; }
  set src(wert) { this.quelle = wert; this.paused = true; this.readyState = 0; } // neue Quelle: Der Browser hält das Element an und lädt neu
  addEventListener(typ, fn) { (this.lauscher[typ] ??= []).push(fn); }
  feuere(typ) { for (const fn of this.lauscher[typ] ?? []) fn(); }
  play() {
    if (!this.erlaubt) {
      // Wie Safari: Nach der Ablehnung kommt trotzdem ein „playing“, das Element ist dabei angehalten und leer.
      setTimeout(() => this.feuere("playing"), 1);
      return Promise.reject(Object.assign(new Error("gesperrt"), { name: "NotAllowedError" }));
    }
    this.paused = false;
    this.readyState = 4;
    this.quellen.push(this.src);
    this.stummGestartet.push(this.muted);
    queueMicrotask(() => this.feuere("playing"));
    return Promise.resolve();
  }
  pause() { this.paused = true; }
  ende() { this.paused = true; this.feuere("ended"); }
}
Attrappe.anzahl = 0;

function neuerKlang(einstellungen = { sprache: 1, stumm: false }) {
  const gezeigt = [];
  const hinweise = [];
  let element = null;
  const klang = new Klang({
    testmodus: false, einstellungen,
    beiZeile: (id) => { if (id) gezeigt.push(id); },
    beiTonGesperrt: () => hinweise.push(klang.aktuell?.id),
    neuesAudio: () => { element = new Attrappe(); return element; },
  });
  return { klang, gezeigt, hinweise, element: () => element };
}

test("Sprache: alle Zeilen laufen über dasselbe Audio-Element", async () => {
  Attrappe.anzahl = 0;
  const { klang, gezeigt, element } = neuerKlang();
  const fertig = klang.sprich(["TITLE_01", "PRO_01"]);
  await pause(5);
  assert.equal(klang.aktuell?.id, "TITLE_01");
  assert.match(element().src, /TITLE_01\.mp3$/);
  element().ende();
  await pause(320); // Pause zwischen zwei Zeilen
  assert.equal(klang.aktuell?.id, "PRO_01");
  assert.match(element().src, /PRO_01\.mp3$/);
  element().ende();
  await fertig;
  assert.deepEqual(gezeigt, ["TITLE_01", "PRO_01"]);
  assert.equal(Attrappe.anzahl, 1, "kein neues Element je Zeile (Safari gibt jedes Element einzeln frei)");
  assert.equal(klang.entsperrt, true);
});

test("Sprache: abgelehntes play() lässt die Zeile stumm stehen; die nächste Berührung startet sie mit Ton, ohne sie zu überspringen", async () => {
  const { klang, gezeigt, hinweise, element } = neuerKlang();
  klang.entsperren(); // legt das Element an; die Attrappe lehnt gleich ab
  element().erlaubt = false;
  const fertig = klang.sprich(["TITLE_01"]);
  await pause(5);
  assert.equal(klang.aktuell?.id, "TITLE_01", "die Zeile bleibt als Untertitel stehen");
  assert.equal(klang.aktuell.gesperrt, true);
  assert.deepEqual(hinweise, ["TITLE_01"], "Hinweis „Kein Ton?“ erscheint einmal");
  await pause(10); // Safaris unechtes „playing“ nach der Ablehnung
  assert.equal(klang.aktuell.gesperrt, true, "das unechte „playing“ hebt die Sperre nicht auf");
  assert.deepEqual(gezeigt, ["TITLE_01"]);
  // Berührung: Der Browser erlaubt jetzt das Abspielen.
  element().erlaubt = true;
  klang.entsperren();
  klang.weiter(); // derselbe Tipp löst im Spiel auch „Weiter“ aus
  await pause(5);
  assert.equal(klang.aktuell?.id, "TITLE_01", "der freigebende Tipp überspringt die Zeile nicht");
  assert.equal(klang.aktuell.gesperrt, false);
  assert.deepEqual(gezeigt, ["TITLE_01", "TITLE_01"], "Untertitel beginnen mit dem Ton von vorn");
  assert.equal(element().quellen.filter((q) => /TITLE_01\.mp3$/.test(q)).length, 1);
  element().ende();
  await fertig;
  assert.equal(klang.aktuell, null);
});

test("Sprache: bei „Ton aus“ wird nichts abgespielt, die Zeile steht für ihre Sprechdauer; kein Hinweis", async () => {
  // Ein stumm gestartetes Element meldet in Safari sofort „ended“: Der Prolog liefe in Sekunden durch (Feedback 108).
  const einstellungen = { sprache: 0.8, stumm: true };
  const { klang, hinweise, element } = neuerKlang(einstellungen);
  klang.entsperren(); // stiller Ton zur Freigabe
  await pause(5);
  assert.deepEqual(element().stummGestartet, [false], "der stille Ton läuft unstumm, sonst gilt die Freigabe nicht");
  assert.equal(klang.entsperrt, true);
  let fertig = false;
  const versprechen = klang.sprich(["TITLE_01", "PRO_01"]).then(() => { fertig = true; });
  await pause(400);
  assert.equal(klang.aktuell?.id, "TITLE_01", "die Zeile bleibt stehen, statt sofort zu enden");
  assert.equal(element().quellen.some((q) => /\.mp3$/.test(q)), false, "keine Sprachdatei wird abgespielt");
  assert.deepEqual(hinweise, [], "wer den Ton ausgeschaltet hat, bekommt keinen Hinweis");
  klang.weiter(); // ein Tipp schaltet genau eine Zeile weiter
  await pause(320);
  assert.equal(klang.aktuell?.id, "PRO_01");
  assert.equal(fertig, false);
  // Ton wieder an: Die laufende Zeile bleibt stumm, die nächste spielt.
  einstellungen.stumm = false;
  klang.lautstaerkenAnwenden();
  klang.weiter();
  await versprechen;
  const naechste = klang.sprich(["PRO_02"]);
  await pause(5);
  assert.match(element().src, /PRO_02\.mp3$/);
  assert.deepEqual(element().stummGestartet.at(-1), false);
  assert.equal(element().volume, 0.8);
  klang.stoppe();
  await naechste;
});

test("Sprache: mitten in der Zeile stumm geschaltet: Element wird stumm; nach einer Pause läuft der Rest nach Zeit", async () => {
  const einstellungen = { sprache: 1, stumm: false };
  const { klang, element } = neuerKlang(einstellungen);
  const fertig = klang.sprich(["TITLE_01"]);
  await pause(5);
  assert.equal(element().muted, false);
  einstellungen.stumm = true;
  klang.lautstaerkenAnwenden();
  assert.equal(element().muted, true, "iPhone und iPad ignorieren volume, muted wirkt überall");
  const starts = element().quellen.length;
  klang.pausieren();
  klang.fortsetzen();
  await pause(5);
  assert.equal(element().quellen.length, starts, "stumm wird nicht neu gestartet (endet in Safari sofort)");
  assert.equal(klang.aktuell?.id, "TITLE_01");
  klang.stoppe();
  await fertig;
});

test("Sprache: nach einer Pause (App im Hintergrund) läuft die Zeile auf demselben Element weiter", async () => {
  const { klang, element } = neuerKlang();
  const fertig = klang.sprich(["TITLE_01"]);
  await pause(5);
  klang.pausieren();
  assert.equal(element().paused, true);
  klang.fortsetzen();
  await pause(5);
  assert.equal(element().paused, false);
  assert.equal(klang.aktuell?.id, "TITLE_01");
  element().ende();
  await fertig;
});
