// Obere Spielleiste und Inventarleiste der Raumansicht.
import { daten, t, bildPfad } from "../daten.js";
import { pflichtspuren, raumGeloest } from "../logik/bedingungen.js";
import { h, icon, ersetze, touchEingabe } from "./dom.js";

const BREITE_SLOTS = 8;
const KOMPAKTE_SLOTS = 6;

export function raumUhrzeit(spiel) {
  const raum = spiel.raum;
  return (raum.uhrzeit_wenn ?? []).find((u) => spiel.erfuellt(u.wenn))?.uhrzeit ?? raum.uhrzeit;
}

export function renderHud(container, spiel) {
  const raum = spiel.raum;
  const z = spiel.z;
  const spuren = pflichtspuren(raum.id, z, daten);
  const ui = spiel.ui;
  const tuerOffen = raum.tuer && !z.geloest[raum.tuer];
  const anteil = spuren.gesamt ? spuren.gefunden / spuren.gesamt : 0;
  ersetze(container,
    h("div", { class: "hud-links" },
      h("button", { type: "button", class: "knopf zweit rund", "aria-label": t("UI_MENUE"), title: t("UI_MENUE"), dataset: { hud: "menue" }, onclick: () => ui.oeffneMenue() }, icon("menue")),
      // Raumname zeigt beim Klick noch einmal das Raumziel (das Banner zieht nach kurzer Zeit in die Leiste).
      h("button", { type: "button", class: "raumname", title: t("UI_RAUMZIEL"), dataset: { hud: "raumziel" }, onclick: () => ui.zeigeRaumziel() }, raum.name)),
    h("div", { class: "hud-mitte" },
      h("button", { type: "button", class: "spuren", title: t("UI_SPUREN_ZEIGEN"), dataset: { hud: "spuren" }, onclick: () => ui.zeigeSpuren() },
        h("div", { class: "balken", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": spuren.gesamt, "aria-valuenow": spuren.gefunden, "aria-label": t("UI_SPUREN") },
          h("i", { class: spuren.gefunden ? "" : "leer", style: { width: `${anteil * 100}%` } })),
        h("b", {}, `${spuren.gefunden}/${spuren.gesamt}`, h("small", { text: t("UI_SPUREN") })))),
    h("div", { class: "hud-rechts" },
      h("div", { class: "feld uhr", title: t("UI_UHRZEIT") }, h("span", { class: "zifferblatt" }, icon("uhr")), h("b", { text: raumUhrzeit(spiel) })),
      h("div", { class: "feld punkte", title: t("UI_PUNKTE"), dataset: { punkte: z.punkte } }, icon("lupe"), z.punkte.toLocaleString("de-DE")),
      tuerOffen ? h("button", {
        type: "button", class: `knopf klein ${spuren.vollstaendig ? "" : "zweit"}`.trim(), dataset: { hud: "tuer" },
        title: t(raum.tuer_name), onclick: () => ui.klickeTuer(),
      }, icon("schloss"), t("UI_TUER")) : null,
      raumGeloest(raum.id, z, daten) ? h("button", {
        type: "button", class: "knopf klein", dataset: { hud: "fallpfad" }, onclick: () => spiel.verlasseRaum(),
      }, icon("zurueck"), t("UI_FALLPFAD")) : null,
      h("button", { type: "button", class: "knopf tuerkis rund", "aria-label": t("UI_HANNE_ANRUFEN"), title: `${t("UI_HANNE_ANRUFEN")} (H)`, dataset: { hud: "hanne" }, onclick: () => ui.oeffneHanne() }, icon("telefon"))),
  );
}

/** Hinweis zum gewählten Gegenstand (über dem Inventar). Nur die kleinen Knöpfe fangen Klicks ab, der Text lässt sie zur Szene durch. */
function auswahlleiste(ui) {
  const name = daten.gegenstaende[ui.gewaehltesItem].name;
  // Touch: klarer Zustand „In der Hand: …“ und ein beschrifteter Ablegen-Knopf (kein Rechtsklick, kein mitlaufendes Bild).
  const touch = touchEingabe();
  return h("div", { class: `auswahlleiste${touch ? " touch" : ""}`, role: "status", title: t(touch ? "UI_ABLEGEN_HINWEIS_TOUCH" : "UI_ABLEGEN_HINWEIS") },
    h("span", { text: t(touch ? "UI_BENUTZEN_HINWEIS_TOUCH" : "UI_BENUTZEN_HINWEIS", { name }) }),
    h("button", { type: "button", class: "mini", title: t("UI_ANSEHEN"), "aria-label": `${name}: ${t("UI_ANSEHEN")}`, dataset: { auswahl: "ansehen" }, onclick: () => ui.zeigeGegenstand(ui.gewaehltesItem) }, icon("lupe")),
    touch
      ? h("button", { type: "button", class: "knopf zweit klein ablegen", "aria-label": `${name}: ${t("UI_ABLEGEN")}`, dataset: { auswahl: "ablegen" }, onclick: () => ui.waehleItem(null) }, icon("kreuz"), t("UI_ABLEGEN"))
      : h("button", { type: "button", class: "mini", title: t("UI_ABLEGEN"), "aria-label": `${name}: ${t("UI_ABLEGEN")}`, dataset: { auswahl: "ablegen" }, onclick: () => ui.waehleItem(null) }, icon("kreuz")));
}

/**
 * Koffer für den Inventar-Schalter (Telefon quer, Feedback 84): deutlich anders als das Schloss der Tür. Steht hier statt
 * im Sprite, weil das Sprite aus media/ erzeugt wird.
 */
function kofferIcon() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "i");
  svg.setAttribute("viewBox", "0 0 48 48");
  svg.setAttribute("aria-hidden", "true");
  const griff = document.createElementNS(ns, "path");
  griff.setAttribute("d", "M18 16v-5a3 3 0 0 1 3 -3h6a3 3 0 0 1 3 3v5");
  for (const [k, v] of [["fill", "none"], ["stroke", "currentColor"], ["stroke-width", "4"], ["stroke-linejoin", "round"]]) griff.setAttribute(k, v);
  const koerper = document.createElementNS(ns, "path");
  koerper.setAttribute("fill", "currentColor");
  koerper.setAttribute("fill-rule", "evenodd");
  koerper.setAttribute("d", "M11 15h26a6 6 0 0 1 6 6v15a6 6 0 0 1 -6 6h-26a6 6 0 0 1 -6 -6v-15a6 6 0 0 1 6 -6z"
    + " M14 19h3v19h-3z M31 19h3v19h-3z");
  svg.append(griff, koerper);
  return svg;
}

export function renderInventar(container, spiel) {
  const ui = spiel.ui;
  const inventar = spiel.z.inventar;
  // Telefon quer: weniger Plätze, und die Leiste lässt sich einklappen (gibt den unteren Bildrand frei).
  const kompakt = document.documentElement.classList.contains("format-kompakt");
  const schmal = kompakt || document.documentElement.classList.contains("format-hoch");
  const SICHTBARE_SLOTS = schmal ? KOMPAKTE_SLOTS : BREITE_SLOTS;
  // Sehr niedrige Bühne (Safari mit Tableiste): Die Leiste startet eingeklappt, sonst deckte sie ein Viertel des Bildes zu.
  // Mit einem Gegenstand in der Hand klappt sie ebenfalls ein: Dann steht die Auswahlleiste („In der Hand: …“, Ablegen)
  // in der Inventarzeile statt über dem Bild. Der Schalter öffnet die Plätze wieder (anderen Gegenstand wählen).
  const niedrig = document.documentElement.classList.contains("niedrig");
  const zu = kompakt && (ui.inventarZu ?? (niedrig || Boolean(ui.gewaehltesItem)));
  const start = Math.min(ui.inventarStart, Math.max(0, inventar.length - SICHTBARE_SLOTS));
  ui.inventarStart = start;
  const sichtbar = inventar.slice(start, start + SICHTBARE_SLOTS);
  const slots = sichtbar.map((id) => {
    const g = daten.gegenstaende[id];
    return h("button", {
      type: "button", class: `slot${ui.gewaehltesItem === id ? " gewaehlt" : ""}`, title: g.name, "aria-label": g.name,
      "aria-pressed": ui.gewaehltesItem === id ? "true" : "false", dataset: { item: id },
      onclick: () => ui.klickeItem(id), ondblclick: () => ui.zeigeGegenstand(id),
    }, h("img", { src: bildPfad(g.bild), alt: "", draggable: "false" }));
  });
  const blaettern = (richtung) => { ui.inventarStart = start + richtung; renderInventar(container, spiel); };
  const schalter = h("button", {
    type: "button", class: "knopf zweit rund inventar-schalter", "aria-expanded": zu ? "false" : "true", "aria-controls": "inventar-plaetze",
    "aria-label": zu ? `${t("UI_INVENTAR_OEFFNEN")} (${inventar.length})` : t("UI_INVENTAR_SCHLIESSEN"), dataset: { hud: "inventar" },
    onclick: () => { ui.inventarZu = !zu; renderInventar(container, spiel); },
  }, zu ? kofferIcon() : icon("kreuz"), zu ? h("span", { class: "zaehler", "aria-hidden": "true", text: String(inventar.length) }) : null);
  container.replaceChildren(
    schalter,
    h("div", { class: "slots", id: "inventar-plaetze", role: "toolbar", "aria-label": t("UI_INVENTAR"), hidden: zu },
      inventar.length > SICHTBARE_SLOTS ? h("button", { type: "button", class: "blaettern", "aria-label": "Zurückblättern", disabled: start === 0, onclick: () => blaettern(-1) }, icon("zurueck")) : null,
      ...slots,
      inventar.length > SICHTBARE_SLOTS ? h("button", { type: "button", class: "blaettern vor", "aria-label": "Weiterblättern", disabled: start + SICHTBARE_SLOTS >= inventar.length, onclick: () => blaettern(1) }, icon("zurueck")) : null),
    ...(ui.gewaehltesItem ? [auswahlleiste(ui)] : []),
    h("div", { class: "spacer" }),
    h("button", { type: "button", class: "knopf zweit symbol-violett", dataset: { hud: "fallakte" }, title: `${t("UI_FALLAKTE")} (F)`, onclick: () => ui.fallakte() }, icon("fallakte"), t("UI_FALLAKTE")),
  );
}
