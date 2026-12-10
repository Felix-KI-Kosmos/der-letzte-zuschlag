// Lädt alle Inhaltsdaten und stellt Text- und Pfad-Helfer bereit.
const RAUM_IDS = ["R1", "R2", "R3", "R4", "R5"];

export const daten = {
  spiel: null,
  raetsel: null,
  gegenstaende: null,
  dokumente: null,
  sequenzen: null,
  fallakte: null,
  texte: null,
  untertitel: null,
  raeume: {},
  /** Gebaute Bilder (assets/bilder/verfuegbar.json): Bildvarianten werden nur angefragt, wenn sie hier stehen. */
  verfuegbareBilder: null,
};

async function ladeJson(pfad) {
  const antwort = await fetch(pfad);
  if (!antwort.ok) throw new Error(`Konnte ${pfad} nicht laden (${antwort.status})`);
  return antwort.json();
}

/**
 * Liste der gebauten Bilder (assets/bilder/verfuegbar.json) als Set. Fehlt die Datei oder ist sie kaputt, startet
 * das Spiel trotzdem: leeres Set, dann zeigt jede Ansicht ihr Grundbild und keine Variante wird angefragt.
 */
export async function ladeBildliste(pfad = "assets/bilder/verfuegbar.json") {
  try {
    const liste = await ladeJson(pfad);
    if (!Array.isArray(liste) || !liste.every((id) => typeof id === "string")) return new Set();
    return new Set(liste);
  } catch {
    return new Set();
  }
}

export async function ladeDaten() {
  const [spiel, raetsel, gegenstaende, dokumente, sequenzen, fallakte, texte, untertitel, bilder, ...raeume] = await Promise.all([
    ladeJson("daten/spiel.json"),
    ladeJson("daten/raetsel.json"),
    ladeJson("daten/gegenstaende.json"),
    ladeJson("daten/dokumente.json"),
    ladeJson("daten/sequenzen.json"),
    ladeJson("daten/fallakte.json"),
    ladeJson("daten/texte.json"),
    ladeJson("assets/audio/untertitel.json"),
    ladeBildliste(),
    ...RAUM_IDS.map((id) => ladeJson(`daten/raeume/${id}.json`)),
  ]);
  Object.assign(daten, { spiel, raetsel, gegenstaende, dokumente, sequenzen, fallakte, texte, untertitel, verfuegbareBilder: bilder });
  for (const raum of raeume) daten.raeume[raum.id] = raum;
  return daten;
}

/** Text zu einer ID: vertonte Zeilen aus dem Audio-Manifest, sonst stumme Texte. Platzhalter {x} werden ersetzt. */
export function t(id, werte = {}) {
  const eintrag = daten.untertitel?.[id];
  let text = eintrag ? eintrag.text : daten.texte?.[id];
  if (text === undefined) return id;
  for (const [k, v] of Object.entries(werte)) text = text.replaceAll(`{${k}}`, v);
  return text;
}

export const istVertont = (id) => Boolean(daten.untertitel?.[id]);
export const sprecherVon = (id) => daten.untertitel?.[id]?.sprecher ?? null;
export const dauerVon = (id) => daten.untertitel?.[id]?.dauer ?? 0;

export const bildPfad = (id) => `assets/bilder/${id}.webp`;
export const audioPfad = (id) => `assets/audio/sprache/${id}.mp3`;
