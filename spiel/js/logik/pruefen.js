// Lösungsprüfung aller Rätseltypen. Reine Funktionen, auch im Node-Testrunner nutzbar.

/** Eingaben großzügig vereinheitlichen: Uhrzeiten "22:12", "22.12", "2212"; Buchstaben ohne Groß-/Kleinschreibung. */
export function normalisiere(eingabe, format) {
  const text = String(eingabe ?? "").trim();
  if (format === "uhrzeit") {
    const ziffern = text.replace(/\D/g, "");
    if (ziffern.length < 3 || ziffern.length > 4) return text;
    const voll = ziffern.padStart(4, "0");
    return `${voll.slice(0, 2)}:${voll.slice(2)}`;
  }
  if (format === "alnum") return text.replace(/[\s-]/g, "").toUpperCase();
  return text.replace(/\D/g, "");
}

const gleicheListe = (a, b) => a.length === b.length && a.every((x, i) => String(x) === String(b[i]));
const gleicheMenge = (a, b) => a.length === b.length && a.every((x) => b.map(String).includes(String(x)));
const ergebnis = (richtig, rueckmeldung) => ({ richtig, rueckmeldung: richtig ? null : rueckmeldung });

function wortNormal(wort) {
  return String(wort).toLowerCase().replace(/[^a-zäöüß0-9]/g, "");
}

export function laststrom(raetsel, eingeschaltet) {
  const summe = raetsel.kreise.filter((k) => eingeschaltet.includes(k.nr)).reduce((s, k) => s + k.ampere, 0);
  return Math.round(summe * 10) / 10;
}

const PRUEFER = {
  code(r, eingabe) {
    return ergebnis(normalisiere(eingabe, r.format) === normalisiere(r.loesung, r.format), r.falsch);
  },
  auswahl(r, eingabe) {
    const option = r.optionen.find((o) => o.id === eingabe);
    return ergebnis(eingabe === r.loesung, option?.falsch);
  },
  rosette(r, eingabe) {
    return ergebnis(gleicheListe(eingabe, r.loesung), r.falsch);
  },
  werte(r, eingabe) {
    const richtig = Object.entries(r.loesung).every(([feld, wert]) => normalisiere(eingabe?.[feld]) === wert);
    return ergebnis(richtig, r.falsch);
  },
  klassifizieren(r, eingabe) {
    return ergebnis(Object.entries(r.loesung).every(([id, kat]) => eingabe?.[id] === kat), r.falsch);
  },
  mehrfach(r, eingabe) {
    return ergebnis(gleicheMenge(eingabe, r.loesung), r.falsch);
  },
  kette(r, eingabe) {
    return ergebnis(Object.entries(r.loesung).every(([feld, erlaubt]) => erlaubt.includes(eingabe?.[feld])), r.falsch);
  },
  schalter(r, eingabe) {
    const regel = r.regeln;
    const an = (nr) => eingabe.includes(nr);
    if (laststrom(r, eingabe) > r.max) return ergebnis(false, regel.ueberlast);
    if (!an(regel.notlicht)) return ergebnis(false, regel.ohne_licht);
    if (an(regel.server) && !an(regel.lueftung)) return ergebnis(false, regel.ueberhitzt);
    return ergebnis(gleicheMenge(eingabe, r.loesung), regel.fehlt);
  },
  zuordnung(r, eingabe) {
    const zuordnung = Object.entries(r.loesung.zuordnung).every(([p, g]) => eingabe?.zuordnung?.[p] === g);
    return ergebnis(zuordnung && eingabe?.frage_b === r.loesung.frage_b, r.falsch);
  },
  raster(r, eingabe) {
    const status = Object.entries(r.loesung.status).every(([p, s]) => eingabe?.status?.[p] === s);
    const fragen = Object.entries(r.loesung.fragen).every(([f, p]) => eingabe?.fragen?.[f] === p);
    return ergebnis(status && fragen, r.falsch);
  },
  drehscheiben(r, eingabe) {
    return ergebnis(gleicheListe(eingabe.map(Number), r.loesung), r.falsch);
  },
  beweiswand(r, eingabe) {
    for (const feld of r.felder) {
      const wahl = eingabe?.[feld.id];
      if (wahl === r.loesung[feld.id]) continue;
      const option = feld.optionen.find((o) => o.id === wahl);
      return { richtig: false, rueckmeldung: option?.falsch ?? feld.falsch, feld: feld.id };
    }
    return ergebnis(true);
  },
};

export function pruefe(raetsel, eingabe) {
  const pruefer = PRUEFER[raetsel.typ];
  if (!pruefer) throw new Error(`Kein Prüfer für Rätseltyp ${raetsel.typ}`);
  return pruefer(raetsel, eingabe);
}

/** Konfrontation: eine Behauptung mit einem Beweismittel oder einem markierten Wort widerlegen. */
export function pruefeBehauptung(behauptung, eingabe) {
  if (behauptung.wort) return wortNormal(eingabe?.wort ?? "") === wortNormal(behauptung.wort);
  return behauptung.beweise.includes(eingabe?.beweis);
}

/** Fehlende Beweismittel vor der Beweiswand: erste fehlende Gruppe. */
export function fehlendesBeweismittel(raetsel, inventar) {
  return raetsel.benoetigt?.find((gruppe) => !gruppe.items.some((i) => inventar.includes(i))) ?? null;
}
