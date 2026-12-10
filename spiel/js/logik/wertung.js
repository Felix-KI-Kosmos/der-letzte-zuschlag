// Punkte, Hinweisziele und Bewertung. Reine Funktionen.
import { erfuellt } from "./bedingungen.js";

export function rang(punkte, raenge) {
  return raenge.find((r) => punkte >= r.ab) ?? raenge[raenge.length - 1];
}

/** Sterne pro Raum auf dem Fallpfad: ohne Punktabzug drei, bis 50 Abzug zwei, sonst einer. */
export function raumSterne(z, raumId) {
  const abzug = z.punktelog.filter((e) => e.raum === raumId && e.wert < 0).reduce((s, e) => s - e.wert, 0);
  if (abzug === 0) return 3;
  return abzug <= 50 ? 2 : 1;
}

export function statistik(z, d) {
  const hinweise = Object.values(z.hinweise).reduce((s, n) => s + n, 0);
  return {
    punkte: z.punkte,
    rang: rang(z.punkte, d.spiel.raenge),
    spielzeitMinuten: Math.max(1, Math.round(z.spielzeit / 60000)),
    hinweise,
    optional: Object.keys(z.optional).length,
    optionalGesamt: Object.keys(d.spiel.optionale).length,
  };
}

/** Welches Rätsel Hanne gerade meint: das zuletzt angefasste, sonst das erste offene in Raumreihenfolge. */
export function hinweisZiel(z, d) {
  const raum = d.raeume[z.raum];
  if (!raum) return null;
  const kandidaten = [];
  for (const id of [...raum.raetsel, raum.tuer].filter(Boolean)) {
    const r = d.raetsel[id];
    if (z.geloest[id] || !erfuellt(r.voraussetzung, z, d)) continue;
    if (r.typ === "konfrontation") {
      const behauptung = r.behauptungen[z.teil[id]?.index ?? 0];
      kandidaten.push({ raetsel: id, schluessel: `${id}:${behauptung.id}`, hinweise: behauptung.hinweise });
    } else {
      kandidaten.push({ raetsel: id, schluessel: id, hinweise: r.hinweise });
    }
  }
  return kandidaten.find((k) => k.raetsel === z.fokus) ?? kandidaten[0] ?? null;
}

/** Text-IDs einer Hinweisstufe; Einträge können Zusatzzeilen mit Bedingung haben. */
export function hinweisZeilen(eintrag, z, d) {
  const teile = Array.isArray(eintrag) ? eintrag : [eintrag];
  return teile.flatMap((teil) => {
    if (typeof teil === "string") return [teil];
    return erfuellt(teil.wenn, z, d) ? [teil.text] : [];
  });
}
