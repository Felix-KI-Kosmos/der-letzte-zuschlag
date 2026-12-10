// Anhaltbare Zeitgeber: Untertitel-Seiten, Sprach-Ersatzzeiten, Sicherheitsnetz, Meldungen.
// Solange das Fenster zu klein ist, steht die Zeit still; danach laufen alle Zeitgeber mit ihrer Restzeit weiter.

const wartend = new Set();
let angehalten = false;

/** Wie setTimeout, hält aber bei anhalten() an. Liefert { stopp() }. */
export function nachZeit(fn, ms = 0) {
  const t = { rest: Math.max(0, ms), start: 0, id: null };
  t.los = () => {
    t.start = performance.now();
    t.id = setTimeout(() => { wartend.delete(t); fn(); }, t.rest);
  };
  wartend.add(t);
  if (!angehalten) t.los();
  return { stopp: () => { clearTimeout(t.id); wartend.delete(t); } };
}

export function anhalten() {
  if (angehalten) return;
  angehalten = true;
  const jetzt = performance.now();
  for (const t of wartend) {
    clearTimeout(t.id);
    t.rest = Math.max(0, t.rest - (jetzt - t.start));
  }
}

export function weiterlaufen() {
  if (!angehalten) return;
  angehalten = false;
  for (const t of wartend) t.los();
}

export const istAngehalten = () => angehalten;
