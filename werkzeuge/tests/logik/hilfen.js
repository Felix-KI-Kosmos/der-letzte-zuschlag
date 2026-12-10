// Gemeinsame Helfer der Logiktests: lädt die Spieldaten direkt von der Platte in das Datenmodul des Spiels.
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { daten } from "../../../spiel/js/daten.js";

export const WURZEL = fileURLToPath(new URL("../../../", import.meta.url));
export const SPIEL = join(WURZEL, "spiel");
export const lies = (pfad) => readFileSync(join(WURZEL, pfad), "utf8");
const json = (pfad) => JSON.parse(lies(pfad));

export function ladeDatenSync() {
  Object.assign(daten, {
    spiel: json("spiel/daten/spiel.json"),
    raetsel: json("spiel/daten/raetsel.json"),
    gegenstaende: json("spiel/daten/gegenstaende.json"),
    dokumente: json("spiel/daten/dokumente.json"),
    sequenzen: json("spiel/daten/sequenzen.json"),
    fallakte: json("spiel/daten/fallakte.json"),
    texte: json("spiel/daten/texte.json"),
    untertitel: json("spiel/assets/audio/untertitel.json"),
    verfuegbareBilder: new Set(json("spiel/assets/bilder/verfuegbar.json")),
    raeume: {},
  });
  for (const datei of readdirSync(join(SPIEL, "daten", "raeume"))) {
    const raum = json(`spiel/daten/raeume/${datei}`);
    daten.raeume[raum.id] = raum;
  }
  return daten;
}

/** Ablage im Arbeitsspeicher, verhält sich wie localStorage. */
export class Ablage {
  constructor() { this.werte = new Map(); }
  getItem(k) { return this.werte.has(k) ? this.werte.get(k) : null; }
  setItem(k, v) { this.werte.set(k, String(v)); }
  removeItem(k) { this.werte.delete(k); }
}
