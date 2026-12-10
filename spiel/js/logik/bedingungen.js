// Auswertung der Bedingungen aus den Daten, z. B. "geloest:R1_P3", "!item:I_PRISMA", "a|b" (oder), [a, b] (und).
// "bild:ID" gilt nur in einer Raumansicht (kontext.bild = gezeigtes Bild), z. B. für Texte auf Gegenständen,
// die eine Bildvariante nicht mehr zeigt.

export function erfuellt(bedingung, z, d, kontext) {
  if (bedingung == null) return true;
  if (Array.isArray(bedingung)) return bedingung.every((b) => erfuellt(b, z, d, kontext));
  if (bedingung.includes("|")) return bedingung.split("|").some((b) => erfuellt(b, z, d, kontext));
  const nicht = bedingung.startsWith("!");
  const kern = nicht ? bedingung.slice(1) : bedingung;
  const trenner = kern.indexOf(":");
  const art = kern.slice(0, trenner);
  const wert = kern.slice(trenner + 1);
  return nicht !== einzeln(art, wert, z, d, kontext);
}

function einzeln(art, wert, z, d, kontext) {
  switch (art) {
    case "flag": return Boolean(z.flags[wert]);
    case "item": return z.inventar.includes(wert);
    case "geloest": return Boolean(z.geloest[wert]);
    case "optional": return Boolean(z.optional[wert]);
    case "raum": return z.raum === wert;
    case "pflicht": return pflichtspuren(wert, z, d).vollstaendig;
    case "bild": return kontext?.bild === wert;
    default: throw new Error(`Unbekannte Bedingung: ${art}:${wert}`);
  }
}

export function pflichtspuren(raumId, z, d) {
  const spuren = d.raeume[raumId]?.pflichtspuren ?? [];
  const liste = spuren.map((s) => ({ name: s.name, gefunden: erfuellt(s.wenn, z, d) }));
  const gefunden = liste.filter((s) => s.gefunden).length;
  return { gefunden, gesamt: spuren.length, vollstaendig: gefunden === spuren.length, liste, offen: liste.filter((s) => !s.gefunden).map((s) => s.name) };
}

/**
 * Bild einer Ansicht: erster Eintrag aus "bilder", dessen Bedingung erfüllt ist und der angefragt werden darf
 * (Varianten nur, wenn sie in d.verfuegbareBilder aus assets/bilder/verfuegbar.json stehen). Spezifische Varianten stehen vorn, das Grundbild
 * ohne Bedingung zuletzt. Fehlt eine Variante, greift die nächste passende, am Ende das Grundbild.
 */
export function waehleBild(eintrag, z, d) {
  if (eintrag.bild) return eintrag.bild;
  return eintrag.bilder.find((b) => bildVerfuegbar(b.bild, d) && erfuellt(b.wenn, z, d))?.bild
    ?? eintrag.bilder.at(-1).bild;
}

/** Bildvarianten heißen <GRUNDBILD>_OHNE_<GEGENSTAND> (vom Logiktest gegen das Manifest geprüft). */
export const istVariante = (id) => id.includes("_OHNE_");

/**
 * Darf das Bild angefragt werden? Grundbilder immer (der Asset-Bau bricht ab, wenn eines fehlt), Varianten nur,
 * wenn sie in verfuegbar.json stehen. Ohne Liste (Logiktests ohne Assets) gilt jedes Bild als vorhanden.
 */
export function bildVerfuegbar(id, d) {
  return !d?.verfuegbareBilder || !istVariante(id) || d.verfuegbareBilder.has(id);
}

export function raumGeloest(raumId, z, d) {
  const raum = d.raeume[raumId];
  const letztes = raum.tuer ?? raum.raetsel[raum.raetsel.length - 1];
  return Boolean(z.geloest[letztes]);
}

/** Anzahl der optionalen Spuren (Extras) dieses Raums, die noch nicht gefunden sind. Für Banner und Hanne. */
export function offeneExtras(raumId, z, d) {
  return Object.entries(d.spiel.optionale ?? {}).filter(([id, o]) => o.raum === raumId && !z.optional?.[id]).length;
}

/**
 * Gebaute Varianten, die mit der nächsten Aufnahme gezeigt würden: genau eine Teilbedingung ist noch offen, und
 * keine weiter vorn stehende (spezifischere) Variante wartet auf dieselbe Teilbedingung.
 * (Keine offen: gilt schon, wird gezeigt oder ist von einer spezifischeren Variante überholt.)
 */
export function naechsteVarianten(eintrag, z, d) {
  const vergeben = new Set();
  const liste = [];
  for (const { bild, wenn } of eintrag.bilder ?? []) {
    if (!istVariante(bild) || !bildVerfuegbar(bild, d)) continue;
    const offen = [wenn ?? []].flat().filter((teil) => !erfuellt(teil, z, d));
    if (offen.length !== 1 || vergeben.has(offen[0])) continue;
    vergeben.add(offen[0]);
    liste.push(bild);
  }
  return liste;
}
