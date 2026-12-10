// Eingaben zum Zuordnen und Verknüpfen: Craquelé, Verträge, Verbindungskette, WLAN, Zeitleiste, Beweiswand.
import { daten, t, bildPfad } from "../../daten.js";
import { h, icon } from "../dom.js";

/** Gruppe von Umschalt-Chips; genau einer ist gewählt. */
function chips(name, optionen, beiWahl, aktuell = null) {
  const knoepfe = optionen.map((o) => h("button", {
    type: "button", class: `chip-wahl waehlbar${aktuell === o.id ? " an" : ""}`, "aria-pressed": aktuell === o.id ? "true" : "false",
    dataset: { wahl: `${name}:${o.id}` },
    onclick: (e) => {
      knoepfe.forEach((k) => { const an = k === e.currentTarget; k.classList.toggle("an", an); k.setAttribute("aria-pressed", an ? "true" : "false"); });
      beiWahl(o.id);
    },
  }, o.name));
  return h("div", { class: "chips", role: "group", "aria-label": name }, knoepfe);
}

/** Auswahlliste im Stil des Design-Systems: eigenes Feld, Pfeil aus dem Sprite (der Browser-Pfeil ist ausgeblendet). */
function auswahlliste(name, optionen, beiWahl, leerText) {
  const select = h("select", { dataset: { liste: name }, "aria-label": name, oninput: (e) => beiWahl(e.target.value || null) },
    h("option", { value: "", text: leerText }),
    optionen.map((o) => h("option", { value: o.id, text: o.name })));
  return h("span", { class: "auswahl-feld" }, select, icon("zurueck", "i pfeil"));
}

function klassifizieren(raetsel) {
  const wahl = {};
  const kategorien = raetsel.kategorien.map((k) => ({ id: k.id, name: t(k.name) }));
  const karten = raetsel.elemente.map((el) => h("figure", { class: "craquele-karte" },
    h("img", { src: bildPfad(el.bild), alt: t(el.titel) }),
    h("figcaption", {}, h("b", { text: t(el.titel) }), h("span", { text: t(el.notiz) })),
    chips(el.id, kategorien, (k) => { wahl[el.id] = k; })));
  return {
    element: h("div", { class: "klassifizieren" }, karten),
    wert: () => ({ ...wahl }),
    bereit: () => raetsel.elemente.every((el) => wahl[el.id]),
  };
}

function mehrfach(raetsel) {
  const gewaehlt = new Set();
  const zaehler = h("p", { class: "zaehler", "aria-live": "polite" });
  const zeichneZaehler = () => { zaehler.textContent = t("UI_AUSWAHL_ANZAHL", { n: gewaehlt.size, gesamt: raetsel.anzahl }); };
  const tabelle = daten.dokumente[raetsel.dokument].bloecke.find((b) => b.tabelle).tabelle;
  const zeilen = tabelle.zeilen.map((zeile) => h("button", {
    type: "button", class: "vertrag waehlbar", "aria-pressed": "false", dataset: { vertrag: zeile[0] },
    onclick: (e) => {
      const nr = zeile[0];
      if (gewaehlt.has(nr)) gewaehlt.delete(nr);
      else if (gewaehlt.size < raetsel.anzahl) gewaehlt.add(nr);
      e.currentTarget.classList.toggle("an", gewaehlt.has(nr));
      e.currentTarget.setAttribute("aria-pressed", gewaehlt.has(nr) ? "true" : "false");
      zeichneZaehler();
    },
  }, zeile.map((zelle, i) => h("span", { class: `spalte-${i}`, text: zelle }))));
  zeichneZaehler();
  return {
    element: h("div", { class: "mehrfach" },
      h("div", { class: "vertrag kopf", "aria-hidden": "true" }, tabelle.kopf.map((k, i) => h("span", { class: `spalte-${i}`, text: k }))),
      zeilen, zaehler),
    wert: () => [...gewaehlt],
    bereit: () => gewaehlt.size === raetsel.anzahl,
  };
}

function kette(raetsel, { spiel }) {
  const wahl = {};
  const beweise = raetsel.beweise.filter((b) => spiel.erfuellt(b.wenn)).map((b) => ({ id: b.id, name: t(b.name) }));
  const feld = (schluessel, optionen, art) => h("div", { class: `kettenglied ${art}` },
    h("small", { text: t(art === "beweis" ? "UI_KETTE_BEWEIS" : art === "person" ? "UI_KETTE_PERSON" : "UI_KETTE_FIRMA") }),
    auswahlliste(schluessel, optionen, (wert) => { wahl[schluessel] = wert; }, t("UI_KETTE_WAEHLEN")));
  const fest = (text) => h("div", { class: "kettenglied fest" }, h("b", { text }));
  // Pfeil und folgendes Glied bleiben zusammen: Eine Zeile endet nie mit einem Pfeil.
  const schritt = (glied) => h("div", { class: "kettenschritt" }, h("span", { class: "kettenpfeil", "aria-hidden": "true", text: "→" }), glied);
  return {
    element: h("div", { class: "kette" },
      fest(t("UI_KETTE_SANDER")), schritt(feld("beweis1", beweise, "beweis")), schritt(feld("person", raetsel.personen, "person")),
      schritt(feld("beweis2", beweise, "beweis")), schritt(feld("firma", raetsel.firmen, "firma")),
      schritt(feld("beweis3", beweise, "beweis")), schritt(fest(t("UI_KETTE_BILDER")))),
    wert: () => ({ ...wahl }),
    bereit: () => Object.keys(raetsel.loesung).every((k) => wahl[k]),
  };
}

function zuordnung(raetsel) {
  const wahl = { zuordnung: {}, frage_b: null };
  const zeilen = raetsel.personen.map((p) => h("div", { class: "zuordnung-zeile" },
    h("span", { text: p.name }),
    auswahlliste(p.id, raetsel.geraete, (g) => { wahl.zuordnung[p.id] = g; }, t("UI_GERAET_WAEHLEN"))));
  return {
    element: h("div", { class: "zuordnung" }, zeilen,
      h("div", { class: "zuordnung-zeile frage" }, h("b", { text: t(raetsel.frage_b) }),
        auswahlliste("frage_b", raetsel.geraete, (g) => { wahl.frage_b = g; }, t("UI_GERAET_WAEHLEN")))),
    wert: () => ({ zuordnung: { ...wahl.zuordnung }, frage_b: wahl.frage_b }),
    bereit: () => raetsel.personen.every((p) => wahl.zuordnung[p.id]) && Boolean(wahl.frage_b),
  };
}

function raster(raetsel) {
  const wahl = { status: {}, fragen: {} };
  const status = raetsel.status.map((s) => ({ id: s.id, name: t(s.name) }));
  return {
    element: h("div", { class: "raster" },
      h("p", { class: "raster-frage", text: t("UI_UM_2212") }),
      raetsel.personen.map((p) => h("div", { class: "raster-zeile" }, h("span", { text: p.name }),
        chips(p.id, status, (s) => { wahl.status[p.id] = s; }))),
      h("div", { class: "raster-fragen" }, raetsel.fragen.map((f) => h("div", { class: "raster-zeile frage" }, h("b", { text: t(f.text) }),
        auswahlliste(f.id, raetsel.personen, (p) => { wahl.fragen[f.id] = p; }, t("UI_PERSON_WAEHLEN")))))),
    wert: () => ({ status: { ...wahl.status }, fragen: { ...wahl.fragen } }),
    bereit: () => raetsel.personen.every((p) => wahl.status[p.id]) && raetsel.fragen.every((f) => wahl.fragen[f.id]),
  };
}

function beweiswand(raetsel) {
  const wahl = {};
  const spalten = raetsel.felder.map((f) => h("fieldset", { class: "wandfeld", dataset: { wandfeld: f.id } },
    h("legend", { text: t(f.name) }),
    chips(f.id, f.optionen, (o) => { wahl[f.id] = o; })));
  const element = h("div", { class: "beweiswand", style: { backgroundImage: `url(${bildPfad("R5_BEWEISWAND")})` } }, spalten);
  return {
    element,
    wert: () => ({ ...wahl }),
    bereit: () => raetsel.felder.every((f) => wahl[f.id]),
    beiFalsch: (ergebnis) => {
      element.querySelectorAll(".wandfeld").forEach((el) => el.classList.toggle("falsch", el.dataset.wandfeld === ergebnis.feld));
    },
  };
}

export const EINGABEN_ZUORDNUNG = { klassifizieren, mehrfach, kette, zuordnung, raster, beweiswand };
