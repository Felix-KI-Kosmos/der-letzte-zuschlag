// Spielstand: Speichern, Laden, Versionsprüfung und Einstellungen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Ablage, ladeDatenSync } from "./hilfen.js";
import {
  Speicher, Spielstand, neuerZustand, stimmigerZustand, VERSION, SPEICHER_SCHLUESSEL, EINSTELLUNGEN_SCHLUESSEL, STANDARD_EINSTELLUNGEN,
} from "../../../spiel/js/zustand.js";

const d = ladeDatenSync();

test("neuer Zustand trägt die aktuelle Version und das Startinventar", () => {
  const z = neuerZustand(["I_NOTIZBUCH"]);
  assert.equal(z.version, VERSION);
  assert.equal(z.phase, "prolog");
  assert.deepEqual(z.inventar, ["I_NOTIZBUCH"]);
  assert.equal(z.punkte, 0);
});

test("jede Änderung wird gespeichert und lässt sich unverändert wieder laden", () => {
  const ablage = new Ablage();
  const stand = new Spielstand(new Speicher(ablage));
  let benachrichtigt = 0;
  stand.beobachte(() => benachrichtigt++);
  stand.starte(neuerZustand([]));
  stand.aendere((z) => { z.phase = "raum"; z.raum = "R2"; z.inventar.push("I_PRISMA"); z.geloest.R1_P1 = true; z.punkte = 150; });
  assert.equal(benachrichtigt, 2);
  const geladen = new Speicher(ablage).laden();
  assert.deepEqual(geladen, stand.z);
  assert.ok(stand.hat("I_PRISMA"));
  assert.ok(stand.istGeloest("R1_P1"));
});

test("Spielstand mit fremder Version wird verworfen", () => {
  const ablage = new Ablage();
  ablage.setItem(SPEICHER_SCHLUESSEL, JSON.stringify({ ...neuerZustand([]), version: VERSION + 1 }));
  assert.equal(new Speicher(ablage).laden(), null);
  assert.equal(ablage.getItem(SPEICHER_SCHLUESSEL), null);
  ablage.setItem(SPEICHER_SCHLUESSEL, JSON.stringify({ ...neuerZustand([]), version: 0 }));
  assert.equal(new Speicher(ablage).laden(), null, "für Version 0 gibt es keine Migration");
});

test("kaputter oder fehlender Speicher führt zu einem neuen Spiel statt zu einem Fehler", () => {
  const ablage = new Ablage();
  assert.equal(new Speicher(ablage).laden(), null);
  ablage.setItem(SPEICHER_SCHLUESSEL, "{kein json");
  assert.equal(new Speicher(ablage).laden(), null);
  assert.equal(new Speicher(null).laden(), null);
  const gesperrt = { getItem() { throw new Error("gesperrt"); }, setItem() { throw new Error("voll"); }, removeItem() {} };
  const speicher = new Speicher(gesperrt);
  assert.doesNotThrow(() => speicher.speichern(neuerZustand([])));
  assert.equal(speicher.laden(), null);
});

test("Löschen entfernt nur den Spielstand, nicht die Einstellungen", () => {
  const ablage = new Ablage();
  const speicher = new Speicher(ablage);
  speicher.speichern(neuerZustand([]));
  speicher.speichereEinstellungen({ ...STANDARD_EINSTELLUNGEN, stumm: true });
  speicher.loeschen();
  assert.equal(speicher.laden(), null);
  assert.equal(speicher.ladeEinstellungen().stumm, true);
});

test("Einstellungen: Standardwerte, gespeicherte Werte überschreiben sie einzeln", () => {
  const ablage = new Ablage();
  const speicher = new Speicher(ablage);
  assert.deepEqual(speicher.ladeEinstellungen(), STANDARD_EINSTELLUNGEN);
  ablage.setItem(EINSTELLUNGEN_SCHLUESSEL, JSON.stringify({ untertitel: false }));
  const e = speicher.ladeEinstellungen();
  assert.equal(e.untertitel, false);
  assert.equal(e.sprache, STANDARD_EINSTELLUNGEN.sprache);
});

test("unstimmige Spielstände (unbekannter Raum, Ansicht, Gegenstand) werden beim Laden verworfen", () => {
  const gut = { ...neuerZustand(["I_TASCHENLAMPE"]), phase: "raum", raum: "R1", ansichten: ["R1_SCHREIBTISCH"] };
  assert.equal(stimmigerZustand(gut, d), true);
  const faelle = {
    raum: { ...gut, raum: "R9" },
    ansicht: { ...gut, ansichten: ["R2_WERKBANK"] },
    gegenstand: { ...gut, inventar: ["I_GIBTESNICHT"] },
    phase: { ...gut, phase: "irgendwo" },
    ausstehend: { ...gut, ausstehend: [{ raetsel: "R9_P1", ab: 0 }] },
    felder: { ...gut, flags: null },
  };
  for (const [name, stand] of Object.entries(faelle)) assert.equal(stimmigerZustand(stand, d), false, name);
  const ablage = new Ablage();
  ablage.setItem(SPEICHER_SCHLUESSEL, JSON.stringify(faelle.raum));
  assert.equal(new Speicher(ablage, (z) => stimmigerZustand(z, d)).laden(), null);
  assert.equal(ablage.getItem(SPEICHER_SCHLUESSEL), null);
});
