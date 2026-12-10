// Vollbild-Bildschirme: Start, Fallpfad, Raumabschluss, Ermittlungsbericht.
import { daten, t, bildPfad } from "../daten.js";
import { raumGeloest } from "../logik/bedingungen.js";
import { raumSterne, statistik } from "../logik/wertung.js";
import { h, icon, knopf, zeilen, svg, fokusBeiTastatur } from "./dom.js";

// Knoten in % der Bühne, passend zu den Etagen im Bild FALLPFAD (links bündig, volle Höhe; Revision 3).
// schild: Lage des Namensschilds (mit Sternen) am Knoten. Gewählt so, dass sich bei keiner Bühnengröße etwas
// überdeckt (Befund 52): Schilder, Sterne, Knoten, Etagen-Schilder und Statusspalte. Geprüft in werkzeuge/tests/e2e/ui_pruefungen.js.
const KNOTEN = {
  prolog: [14, 71, "unten"],
  R1: [22, 33, "unten"],
  R2: [30, 15, "rechts"],
  R3: [38, 51.5, "unten"],
  R4: [46, 88.5, "links"],
  R5: [50, 71, "oben"],
  epilog: [58, 71, "unten"], // im Erdgeschoss rechts, noch im Gebäude (die Außenwand endet bei ca. 61 %)
};
const ETAGEN = [["UI_ETAGE_DG", 15], ["UI_ETAGE_2OG", 33], ["UI_ETAGE_1OG", 51.5], ["UI_ETAGE_EG", 71], ["UI_ETAGE_UG", 88.5]];

const sterneReihe = (anzahl, klasse = "sterne") => h("span", { class: klasse, "aria-hidden": "true" },
  [1, 2, 3].map((i) => icon("stern", i > anzahl ? "i leer" : "i")));

export function startBildschirm(ebene, { hatSpielstand, neu, fortsetzen, einstellungen, mitwirkende }) {
  // Mit Spielstand ist „Fortsetzen“ die eine Primäraktion, sonst „Neues Spiel“.
  const knoepfe = hatSpielstand
    ? [knopf(t("UI_FORTSETZEN"), { dataset: { start: "fortsetzen" }, onclick: fortsetzen }),
      knopf(t("UI_NEUES_SPIEL"), { klasse: "zweit", dataset: { start: "neu" }, onclick: neu })]
    : [knopf(t("UI_NEUES_SPIEL"), { dataset: { start: "neu" }, onclick: neu })];
  ebene.replaceChildren(h("section", { class: "start" },
    h("img", { class: "hintergrund", src: bildPfad("KEYART"), alt: "" }),
    h("div", { class: "start-inhalt" },
      h("img", { class: "logo", src: "assets/icons/logo.svg", alt: t("UI_TITEL") }),
      h("h1", { class: "unsichtbar", text: t("UI_TITEL") }),
      h("p", { class: "untertitel-start", text: t("UI_UNTERTITEL") }),
      h("div", { class: "start-knoepfe" }, knoepfe),
      h("p", { class: "ton-hinweis" }, icon("lautsprecher"), t("UI_TON_HINWEIS")),
      h("div", { class: "start-links" },
        h("button", { type: "button", class: "textknopf", onclick: einstellungen, text: t("UI_EINSTELLUNGEN") }),
        h("button", { type: "button", class: "textknopf", onclick: mitwirkende, text: t("UI_MITWIRKENDE") })))));
  ebene.hidden = false;
  fokusBeiTastatur(ebene.querySelector("[data-start]"));
}

export function fallpfadBildschirm(ebene, spiel) {
  const z = spiel.z;
  const aktiv = spiel.aktiverRaum();
  const knoten = [];
  const punkte = [];
  const setzeKnoten = (schluessel, { name, symbol, zustand, sterne, beiKlick }) => {
    const [x, y, schild] = KNOTEN[schluessel];
    punkte.push(`${x},${y}`);
    knoten.push(h("button", {
      type: "button", class: `knoten ${zustand} schild-${schild}`, style: { left: `${x}%`, top: `${y}%` }, dataset: { knoten: schluessel },
      "aria-label": `${name}: ${t(`UI_STATUS_${zustand === "aktiv" ? "OFFEN" : zustand === "geloest" ? "GELOEST" : "GESPERRT"}`)}`,
      "aria-disabled": zustand === "gesperrt" ? "true" : null, onclick: zustand === "gesperrt" ? null : beiKlick,
    },
    h("span", { class: "kreis" }, icon(zustand === "gesperrt" ? "schloss" : zustand === "geloest" ? "haken" : symbol)),
    h("span", { class: "name" }, h("span", { text: name }), sterne ? sterneReihe(sterne) : null)));
  };
  setzeKnoten("prolog", { name: t("UI_PROLOG"), symbol: "lupe", zustand: "geloest", beiKlick: () => spiel.ui.wiederholeSequenz("PROLOG") });
  for (const id of daten.spiel.raeume) {
    const raum = daten.raeume[id];
    const geloest = raumGeloest(id, z, daten);
    setzeKnoten(id, {
      name: raum.name, symbol: raum.icon, zustand: geloest ? "geloest" : id === aktiv ? "aktiv" : "gesperrt",
      sterne: geloest ? raumSterne(z, id) : 0,
      beiKlick: geloest ? () => spiel.ui.zeigeZusammenfassung(id) : () => spiel.betreteRaum(id),
    });
  }
  setzeKnoten("epilog", { name: t("UI_EPILOG"), symbol: "stern", zustand: z.beendet ? "geloest" : "gesperrt", beiKlick: () => spiel.zeigeBericht() });

  const naechster = aktiv ? daten.raeume[aktiv] : null;
  const beweise = z.inventar.filter((i) => daten.gegenstaende[i].typ === "beweis").length;
  const weiter = naechster
    ? knopf(t("UI_WEITER_ERMITTELN"), { klasse: "breit", dataset: { weiter: aktiv }, onclick: () => spiel.betreteRaum(aktiv) })
    : knopf(t("UI_ZUM_BERICHT"), { klasse: "breit", onclick: () => spiel.zeigeBericht() });
  const geloest = daten.spiel.raeume.filter((id) => raumGeloest(id, z, daten)).length;
  ebene.replaceChildren(h("section", { class: "fallpfad", "aria-label": t("UI_FALLPFAD") },
    // Karte: Bild, Etagen, Weg und Knoten in % einer 16:9-Fläche (am Desktop die ganze Bühne, sonst wie die Szene eingepasst)
    h("div", { class: "fallpfad-karte" },
      h("img", { class: "gebaeude", src: bildPfad("FALLPFAD"), alt: "" }),
      ETAGEN.map(([text, y]) => h("span", { class: "etage", style: { top: `${y}%` }, text: t(text) })),
      svg("svg", { class: "weg", viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" },
        svg("polyline", { points: punkte.join(" "), fill: "none", "stroke-width": "8", "stroke-dasharray": "1 20", "stroke-linecap": "round", "vector-effect": "non-scaling-stroke" })),
      knoten),
    // Statusspalte ohne Kasten: Titel, Fortschritt, eine Kennzahlenzeile, eine Primäraktion, leise Nebenaktionen.
    h("div", { class: "status-karte" },
      h("h2", { text: t("UI_FALL_ALBERS") }),
      h("div", { class: "fall-fortschritt" },
        h("div", { class: "balken", role: "progressbar", "aria-label": t("UI_FALLPFAD"), "aria-valuemin": "0", "aria-valuemax": daten.spiel.raeume.length, "aria-valuenow": geloest },
          h("i", { class: geloest ? "" : "leer", style: { width: `${(geloest / daten.spiel.raeume.length) * 100}%` } })),
        h("b", { text: `${geloest}/${daten.spiel.raeume.length}` })),
      h("dl", { class: "kennzahlen" },
        h("div", {}, h("dt", {}, icon("lupe"), h("span", { class: "unsichtbar", text: t("UI_PUNKTE_EINHEIT") })), h("dd", {}, z.punkte.toLocaleString("de-DE"), h("small", { text: t("UI_PUNKTE_EINHEIT") }))),
        h("div", { class: "violett" }, h("dt", {}, icon("fallakte"), h("span", { class: "unsichtbar", text: t("UI_BEWEISMITTEL") })), h("dd", {}, String(beweise), h("small", { text: t("UI_BEWEISMITTEL") })))),
      h("div", { class: "als-naechstes" },
        h("span", { class: "kreis" }, icon(naechster?.icon ?? "stern")),
        h("div", {}, h("b", { text: naechster?.name ?? t("UI_EPILOG") }), h("span", { text: `${t("UI_UHRZEIT")}: ${naechster?.uhrzeit ?? "09:30"}` }))),
      weiter,
      h("div", { class: "status-knoepfe" },
        knopf(t("UI_FALLAKTE"), { klasse: "zweit symbol-violett", icon: "fallakte", onclick: () => spiel.zeigeFallakte() }),
        h("button", { type: "button", class: "textknopf", onclick: () => spiel.ui.oeffneMenue() }, icon("menue"), t("UI_MENUE"))))));
  ebene.hidden = false;
  fokusBeiTastatur(weiter);
}

export function abschlussBildschirm(ebene, spiel, raumId, { reduziert }) {
  const raum = daten.raeume[raumId];
  const sterne = raumSterne(spiel.z, raumId);
  return new Promise((erfuellen) => {
    const weiter = knopf(t("UI_WEITER"), { klasse: "gruen", dataset: { weiter: "abschluss" }, onclick: () => erfuellen() });
    const konfetti = reduziert ? null : h("div", { class: "konfetti", "aria-hidden": "true" },
      Array.from({ length: 36 }, (_, i) => h("i", { style: { left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * 0.08}s`, "--farbe": ["var(--gelb)", "var(--gruen)", "var(--tuerkis)"][i % 3] } })));
    // Belohnungsmoment ohne Kasten: Sterne, Titel und Zusammenfassung stehen direkt auf dem abgedunkelten Raumbild.
    ebene.replaceChildren(h("section", { class: "abschluss", role: "dialog", "aria-modal": "true", "aria-labelledby": "abschluss-titel" },
      h("img", { class: "hintergrund", src: bildPfad(raum.bild ?? raum.bilder.at(-1).bild), alt: "" }),
      konfetti,
      h("div", { class: "abschluss-karte" },
        sterneReihe(sterne, "sterne gross"),
        h("h2", { id: "abschluss-titel", text: t("UI_RAUM_GELOEST") }),
        h("p", { class: "raumname", text: raum.name }),
        h("h3", { text: t("UI_WAS_WIR_WISSEN") }),
        h("p", { class: "summe", text: t(raum.abschluss.zusammenfassung) }),
        h("p", { class: "punkte" }, icon("lupe"), `${spiel.z.punkte.toLocaleString("de-DE")} ${t("UI_PUNKTE_EINHEIT")}`),
        weiter)));
    ebene.hidden = false;
    fokusBeiTastatur(weiter);
  });
}

export function berichtBildschirm(ebene, spiel, { nochmal, hauptmenue }) {
  const s = statistik(spiel.z, daten);
  // Hanne steht rechts im Bild und bleibt frei; der Bericht liegt links als Aktenblatt daneben.
  const wert = (symbol, farbe, zahl, text, attrs = {}) => h("div", { class: `wert ${farbe}` },
    h("span", { class: "scheibchen", "aria-hidden": "true" }, icon(symbol)),
    h("b", { ...attrs, text: zahl }), h("span", { text }));
  ebene.replaceChildren(h("section", { class: "bericht-bild" },
    h("img", { class: "hintergrund", src: bildPfad("CS_EPI_04"), alt: "" }),
    h("div", { class: "bericht", role: "region", "aria-labelledby": "bericht-titel" },
      h("p", { class: "akte-kopf", text: `${t("UI_BERICHT")} – ${t("UI_FALL_ALBERS")}` }),
      sterneReihe(s.rang.sterne, "sterne gross"),
      h("h2", { id: "bericht-titel", text: s.rang.titel }),
      h("p", { class: "rang-text", text: t(s.rang.text) }),
      h("p", { class: "ueberfuehrt" }, icon("haken"), t("UI_UEBERFUEHRT")),
      h("div", { class: "werte" },
        wert("lupe", "gelb", s.punkte.toLocaleString("de-DE"), t("UI_PUNKTE_LANG"), { dataset: { endpunkte: s.punkte } }),
        wert("uhr", "tuerkis", `${s.spielzeitMinuten} ${t("UI_MINUTEN_KURZ")}`, t("UI_SPIELZEIT")),
        wert("telefon", "tuerkis", String(s.hinweise), t("UI_HINWEISE_GENUTZT")),
        wert("stern", "violett", `${s.optional}/${s.optionalGesamt}`, t("UI_OPTIONALE_SPUREN"))),
      h("div", { class: "bericht-knoepfe" },
        knopf(t("UI_NOCHMAL_SPIELEN"), { dataset: { bericht: "nochmal" }, onclick: nochmal }),
        h("button", { type: "button", class: "textknopf", onclick: hauptmenue, text: t("UI_HAUPTMENUE") })))));
  ebene.hidden = false;
  fokusBeiTastatur(ebene.querySelector("[data-bericht]"));
  spiel.sage([s.rang.text]);
}

export function mitwirkendeInhalt() {
  return h("div", { class: "mitwirkende" }, t("UI_MITWIRKENDE_TEXT").split("\n").map((z) => h("p", {}, zeilen(z))));
}
