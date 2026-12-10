// Untertitel mit farbigem Sprecher-Chip und Hannes Sprechblase.
import { daten, t, sprecherVon, dauerVon, bildPfad } from "../daten.js";
import { h, touchEingabe } from "./dom.js";
import { offeneDialoge } from "./dialog.js";
import { nachZeit } from "../pausenuhr.js";

const SEITE_MAX = 170;

/** Teilt lange Untertitel an Satzgrenzen in Seiten, damit sie höchstens zwei bis drei Zeilen belegen. */
export function seiten(text) {
  const stuecke = text.match(/[^.!?…]*[.!?…]+["“”«»)]*\s*|[^.!?…]+$/g) ?? [text];
  const ergebnis = [];
  let aktuell = "";
  for (const stueck of stuecke) {
    // Nur nach Satzende mit Leerraum umbrechen, nicht etwa in „22.12“.
    if (aktuell && /\s$/.test(aktuell) && (aktuell + stueck).trim().length > SEITE_MAX) {
      ergebnis.push(aktuell.trim());
      aktuell = "";
    }
    aktuell += stueck;
  }
  if (aktuell.trim()) ergebnis.push(aktuell.trim());
  return ergebnis.flatMap(teileLangenSatz);
}

function teileLangenSatz(satz) {
  if (satz.length <= SEITE_MAX) return [satz];
  const teile = [];
  let rest = satz;
  while (rest.length > SEITE_MAX) {
    const schnitt = Math.max(rest.lastIndexOf(", ", SEITE_MAX), rest.lastIndexOf(" ", SEITE_MAX));
    const bis = schnitt > SEITE_MAX / 2 ? schnitt + 1 : SEITE_MAX;
    teile.push(rest.slice(0, bis).trim());
    rest = rest.slice(bis).trim();
  }
  if (rest) teile.push(rest);
  return teile;
}

export function chip(id) {
  const sprecher = daten.spiel.sprecher[sprecherVon(id)];
  if (!sprecher) return null;
  return h("span", { class: "chip", style: { "--c": sprecher.farbe }, text: sprecher.name });
}

export class Untertitel {
  constructor(element, blase, einstellungen, weiter) {
    this.element = element;
    this.seitenTimer = [];
    element.addEventListener("click", weiter);
    this.blase = blase;
    this.einstellungen = einstellungen;
    this.blasenZeilen = new Set();
    this.blasenTimer = null;
  }

  zeige(id) {
    this.seitenTimer.forEach((timer) => timer.stopp());
    this.seitenTimer = [];
    if (!id) {
      this.element.replaceChildren();
      this.element.hidden = true;
      return;
    }
    if (this.blasenZeilen.has(id)) {
      this.blasenZeilen.delete(id);
      this.#blase(id);
      return;
    }
    if (!this.einstellungen.untertitel) return;
    const sprecher = sprecherVon(id);
    const text = h("span");
    this.element.replaceChildren(h("div", { class: "untertitel-box", dataset: { zeile: id } },
      sprecher === "HAN" ? h("img", { class: "mini-portraet", src: bildPfad("P_HANNE"), alt: "" }) : null,
      h("p", {}, chip(id), text),
      h("span", { class: "weiter-hinweis", text: t(`${offeneDialoge() ? "UI_WEITER_ZEILE_DIALOG" : "UI_WEITER_ZEILE"}${touchEingabe() ? "_TOUCH" : ""}`) })));
    this.element.hidden = false;
    // Seiten im Verhältnis ihrer Länge über die Sprechdauer verteilen.
    const teile = seiten(t(id));
    const gesamt = teile.reduce((s, x) => s + x.length, 0);
    const dauer = dauerVon(id) * 1000;
    let bisher = 0;
    teile.forEach((teil, i) => {
      const zeige = () => { text.textContent = teil; };
      if (i === 0) zeige();
      else this.seitenTimer.push(nachZeit(zeige, (bisher / gesamt) * dauer));
      bisher += teil.length;
    });
  }

  /** Die nächste Ausgabe dieser Zeile erscheint als Sprechblase statt als Untertitel. */
  alsBlase(id) {
    this.blasenZeilen.add(id);
  }

  #blase(id) {
    this.blasenTimer?.stopp();
    this.blase.replaceChildren(
      h("img", { class: "portraet", src: bildPfad("P_HANNE"), alt: "" }),
      h("div", { class: "blase" }, t(id)));
    this.blase.hidden = false;
    this.blasenTimer = nachZeit(() => { this.blase.hidden = true; }, 7000);
  }
}
