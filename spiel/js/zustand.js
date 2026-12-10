// Zentraler Spielzustand mit automatischem Speichern in localStorage.
export const SPEICHER_SCHLUESSEL = "der-letzte-zuschlag/spielstand";
export const EINSTELLUNGEN_SCHLUESSEL = "der-letzte-zuschlag/einstellungen";
export const VERSION = 1;

// Migrationen von Version n auf n + 1. Fehlt eine Stufe, wird der Spielstand verworfen.
const MIGRATIONEN = {};

export function neuerZustand(startinventar = []) {
  return {
    version: VERSION,
    phase: "prolog",
    raum: null,
    ansichten: [],
    ausstehend: [],
    inventar: [...startinventar],
    flags: {},
    geloest: {},
    optional: {},
    fehlversuche: {},
    hinweise: {},
    teil: {},
    punkte: 0,
    punktelog: [],
    fokus: null,
    spielzeit: 0,
    beendet: false,
  };
}

export const STANDARD_EINSTELLUNGEN = {
  sprache: 0.9,
  atmosphaere: 0.35,
  effekte: 0.6,
  stumm: false,
  untertitel: true,
  textgross: false,
};

const PHASEN = ["prolog", "fallpfad", "raum", "bericht"];
const istObjekt = (x) => x !== null && typeof x === "object" && !Array.isArray(x);

/** Prüft, ob ein geladener Spielstand zu den Inhaltsdaten passt. Unstimmige Stände werden verworfen statt das Spiel zu blockieren. */
export function stimmigerZustand(z, d) {
  if (!istObjekt(z) || !PHASEN.includes(z.phase)) return false;
  if (![z.flags, z.geloest, z.optional, z.fehlversuche, z.hinweise, z.teil].every(istObjekt)) return false;
  if (![z.ansichten, z.ausstehend, z.inventar, z.punktelog].every(Array.isArray)) return false;
  if (!Number.isFinite(z.punkte) || !Number.isFinite(z.spielzeit)) return false;
  const raum = z.raum === null ? null : d.raeume[z.raum];
  if (z.raum !== null && !raum) return false;
  if (z.phase === "raum" && !raum) return false;
  if (!z.ansichten.every((a) => raum?.ansichten?.[a])) return false;
  if (!z.inventar.every((i) => d.gegenstaende[i])) return false;
  if (!Object.keys(z.geloest).every((id) => d.raetsel[id])) return false;
  if (!Object.keys(z.optional).every((id) => d.spiel.optionale[id])) return false;
  return z.ausstehend.every((e) => (e.raetsel && d.raetsel[e.raetsel]) || (e.abschluss && d.raeume[e.abschluss]));
}

export class Speicher {
  /** pruefe: optionale Funktion, die einen geladenen Stand auf Stimmigkeit prüft. */
  constructor(ablage, pruefe = null) {
    this.ablage = ablage;
    this.pruefe = pruefe;
  }

  laden() {
    const roh = this.#lies(SPEICHER_SCHLUESSEL);
    if (!roh || typeof roh !== "object") return null;
    let stand = roh;
    while (stand.version < VERSION) {
      const migration = MIGRATIONEN[stand.version];
      if (!migration) return this.#verwerfen();
      stand = { ...migration(stand), version: stand.version + 1 };
    }
    if (stand.version !== VERSION) return this.#verwerfen();
    if (this.pruefe && !this.pruefe(stand)) return this.#verwerfen();
    return stand;
  }

  speichern(zustand) {
    this.#schreib(SPEICHER_SCHLUESSEL, zustand);
  }

  loeschen() {
    this.ablage?.removeItem(SPEICHER_SCHLUESSEL);
  }

  ladeEinstellungen() {
    return { ...STANDARD_EINSTELLUNGEN, ...(this.#lies(EINSTELLUNGEN_SCHLUESSEL) ?? {}) };
  }

  speichereEinstellungen(einstellungen) {
    this.#schreib(EINSTELLUNGEN_SCHLUESSEL, einstellungen);
  }

  #verwerfen() {
    this.loeschen();
    return null;
  }

  #lies(schluessel) {
    try {
      const text = this.ablage?.getItem(schluessel);
      return text ? JSON.parse(text) : null;
    } catch {
      return null;
    }
  }

  #schreib(schluessel, wert) {
    try {
      this.ablage?.setItem(schluessel, JSON.stringify(wert));
    } catch {
      // Speicher voll oder gesperrt (privater Modus): Spiel läuft ohne Speichern weiter.
    }
  }
}

/** Kapselt den Zustand. Jede Änderung läuft über aendere(), danach wird gespeichert und benachrichtigt. */
export class Spielstand {
  constructor(speicher) {
    this.speicher = speicher;
    this.z = null;
    this.beobachter = new Set();
  }

  starte(zustand) {
    this.z = zustand;
    this.#gespeichert();
  }

  aendere(funktion) {
    funktion(this.z);
    this.#gespeichert();
  }

  beobachte(funktion) {
    this.beobachter.add(funktion);
    return () => this.beobachter.delete(funktion);
  }

  #gespeichert() {
    if (!this.z) return;
    this.speicher.speichern(this.z);
    for (const f of this.beobachter) f(this.z);
  }

  // Lesezugriffe
  hat(item) { return this.z.inventar.includes(item); }
  flag(name) { return Boolean(this.z.flags[name]); }
  istGeloest(id) { return Boolean(this.z.geloest[id]); }
}
