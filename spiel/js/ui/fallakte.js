// Fallakte mit vier Reitern: Personen, Aussagen, Spuren, Zeitleiste.
import { daten, t, bildPfad } from "../daten.js";
import { h, knopf, icon, reiterMuster } from "./dom.js";
import { oeffneDialog } from "./dialog.js";
import { chip } from "./untertitel.js";

const REITER = [
  ["personen", "UI_PERSONEN"],
  ["aussagen", "UI_AUSSAGEN"],
  ["spuren", "UI_SPUREN_TAB"],
  ["zeitleiste", "UI_ZEITLEISTE"],
];

export function zeigeFallakte(spiel, start = "personen") {
  const dialog = oeffneDialog({ klasse: "fallakte-dialog", titel: t("UI_FALLAKTE"), schliessenText: t("UI_SCHLIESSEN") });
  let aktiv = start;
  const zeichne = () => {
    const reiter = h("div", { class: "reiter", role: "tablist" }, REITER.map(([id, text]) => h("button", {
      type: "button", role: "tab", class: id === aktiv ? "an" : "", "aria-selected": id === aktiv ? "true" : "false", dataset: { reiter: id },
      onclick: () => { aktiv = id; zeichne(); dialog.panel.querySelector(`[data-reiter="${id}"]`)?.focus(); },
    }, t(text))));
    const inhalt = INHALTE[aktiv](spiel, (aktionen) => dialog.schliessen({ aktionen }));
    const panel = h("div", { class: "fallakte-seite scrollbereich", role: "tabpanel" }, inhalt);
    reiterMuster(reiter, panel);
    dialog.inhalt.replaceChildren(reiter, panel);
  };
  zeichne();
  return dialog.ergebnis.then((wert) => {
    spiel.klang.stoppe();
    return wert;
  });
}

const leer = () => h("p", { class: "leer", text: t("UI_NOCH_LEER") });

/** Widerspruch (rot, Kreuz) oder Alibi (grün, Häkchen) als Symbol vor dem Fakt; das Wort steht für Screenreader dabei, wenn der Fakt es nicht schon nennt. */
function markierung(f) {
  const wort = t(f.art === "rot" ? "UI_WIDERSPRUCH" : "UI_ALIBI");
  return [icon(f.art === "rot" ? "kreuz" : "haken", "i markierung"), f.text.startsWith(wort) ? null : h("span", { class: "unsichtbar", text: `${wort}: ` })];
}

const INHALTE = {
  personen(spiel) {
    const karten = daten.fallakte.personen.filter((p) => spiel.erfuellt(p.wenn)).map((p) => h("div", { class: "person" },
      h("div", { class: "kopfzeile" },
        p.bild ? h("img", { class: "bild", src: bildPfad(p.bild), alt: "" }) : h("div", { class: "bild ohne" }),
        h("div", {}, h("b", { text: p.name }), h("br"), h("span", { class: "rolle", text: p.rolle }))),
      h("ul", {}, p.fakten.filter((f) => spiel.erfuellt(f.wenn)).map((f) => h("li", { class: f.art ?? "" },
        f.art ? markierung(f) : null, f.text)))));
    return h("div", { class: "personen" }, karten);
  },

  aussagen(spiel) {
    const liste = daten.fallakte.aussagen.filter((a) => spiel.erfuellt(a.wenn));
    if (!liste.length) return leer();
    return h("div", { class: "aussagen" }, liste.map((a) => h("section", { class: "aussage" },
      h("div", { class: "aussage-kopf" }, h("b", { text: a.titel }),
        knopf(t("UI_ANHOEREN"), { klasse: "zweit klein", icon: "lautsprecher", onclick: () => { spiel.klang.stoppe(); spiel.sage(a.zeilen); } })),
      a.zeilen.map((id) => h("p", {}, chip(id), t(id))))));
  },

  spuren(spiel, schliessen) {
    const liste = daten.fallakte.spuren.filter((s) => spiel.erfuellt(s.wenn));
    const knoepfe = daten.fallakte.spuren_knoepfe.filter((k) => spiel.erfuellt(k.wenn))
      .map((k, i) => knopf(t(k.text), { klasse: i ? "zweit" : "", dataset: { aktion: k.text }, onclick: () => schliessen(k.aktionen) }));
    const beweise = spiel.z.inventar.map((id) => daten.gegenstaende[id]).filter((g) => g.typ !== "werkzeug");
    return h("div", { class: "spuren" },
      knoepfe.length ? h("div", { class: "spuren-knoepfe" }, knoepfe) : null,
      h("h3", { text: t("UI_SPUREN_TAB") }),
      liste.length ? h("ul", { class: "spurliste" }, liste.map((s) => h("li", {},
        h("span", { text: daten.dokumente[s.dokument].titel }),
        knopf(t("UI_LESEN"), { klasse: "zweit klein", dataset: { lesen: s.dokument }, onclick: () => spiel.zeigeDokument(s.dokument) })))) : leer(),
      h("h3", { text: t("UI_BEWEISMITTEL") }),
      h("div", { class: "beweisleiste" }, beweise.map((g) => h("figure", {}, h("img", { src: bildPfad(g.bild), alt: "" }), h("figcaption", { text: g.name })))));
  },

  zeitleiste(spiel, schliessen) {
    const eintraege = daten.fallakte.zeitleiste.filter((e) => spiel.erfuellt(e.wenn));
    const fragen = daten.fallakte.zeitleiste_fragen.filter((f) => spiel.erfuellt(f.wenn) && !spiel.z.geloest[f.raetsel]);
    return h("div", { class: "zeitleiste" },
      fragen.map((f) => h("div", { class: "zeitfrage" }, h("b", { text: t(f.frage) }),
        knopf(t("UI_UHRZEIT_FORMAT"), { klasse: "klein", icon: "uhr", dataset: { aktion: f.raetsel }, onclick: () => schliessen([{ raetsel: f.raetsel }]) }))),
      eintraege.length ? h("ol", {}, eintraege.map((e) => h("li", { class: e.art ?? "" },
        h("time", { text: e.zeit }), h("span", { text: e.text }),
        e.art === "aussage" ? h("span", { class: "quelle", text: `(${t("UI_AUSSAGE")})` }) : null))) : leer());
  },
};
