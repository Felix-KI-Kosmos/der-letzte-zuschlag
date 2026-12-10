// Führt die Aktionslisten aus den Inhaltsdaten aus (Hotspots, Rätselabschlüsse, Sequenzen).

const AKTIONEN = {
  sage: (s, ids) => s.sage(ids),
  sage_einmal: (s, id) => s.sageEinmal(id),
  hanne_einmal: (s, id) => s.sageEinmal(id),
  meldung: (s, id) => s.ui.toast(id),
  nah: (s, id) => s.oeffneAnsicht(id),
  nimm: (s, id) => s.nimm(id),
  weg: (s, id) => s.weg(id),
  setze: (s, flag) => s.setze(flag),
  raetsel: (s, id) => s.oeffneRaetsel(id),
  dokument: (s, id) => s.zeigeDokument(id),
  uv: (s, id) => s.zeigeDokument(id, { uv: true }),
  optional: (s, id) => s.optional(id),
  loese: (s, id) => s.loese(id),
  sequenz: (s, id) => s.spieleSequenz(id),
  fallakte: (s, reiter) => s.zeigeFallakte(reiter),
  mappe: (s, mappe) => s.zeigeMappe(mappe),
  tuer: (s) => s.tuer(),
  bericht: (s) => s.zeigeBericht(),
};

export const bekannteAktionen = Object.keys(AKTIONEN);

export async function fuehreAus(spiel, aktionen) {
  for (const aktion of aktionen ?? []) {
    if ("wenn" in aktion) {
      await fuehreAus(spiel, spiel.erfuellt(aktion.wenn) ? aktion.dann : aktion.sonst);
      continue;
    }
    for (const [art, wert] of Object.entries(aktion)) {
      const ausfuehren = AKTIONEN[art];
      if (!ausfuehren) throw new Error(`Unbekannte Aktion: ${art}`);
      await ausfuehren(spiel, wert);
    }
  }
}
