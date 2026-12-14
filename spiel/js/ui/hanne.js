// Hanne anrufen: gestufte Hinweise zum aktuell sinnvollen Rätsel.
import { daten, t, bildPfad } from "../daten.js";
import { hinweisZeilen } from "../logik/wertung.js";
import { h, icon, ersetze, holeInSicht } from "./dom.js";
import { oeffneDialog } from "./dialog.js";

const STUFEN = ["UI_DENKANSTOSS", "UI_KONKRET", "UI_LOESUNG"];
const SPERRE_MS = 600;

export function zeigeHanne(spiel) {
  const dialog = oeffneDialog({ klasse: "hanne-dialog", titel: t("UI_HANNE_TITEL"), schliessenText: t("UI_AUFLEGEN"), schliessenKnopf: false });
  // Kein schwebendes ×: Auflegen und Esc beenden das Gespräch.
  spiel.klang.effekt("telefon");
  const ziel = spiel.hinweisZiel();
  // Hanne spricht als Figur: Porträt links, rechts ihre Sprechblasen und die Hinweisstufen als große Knöpfe.
  const figur = h("div", { class: "hanne-figur" },
    h("img", { class: "portraet", src: bildPfad("P_HANNE_TELEFON"), alt: "" }),
    h("b", { class: "name", text: t("UI_HANNE_TITEL") }),
    h("p", { class: "rolle", text: t("UI_HANNE_ROLLE") }));
  // Gespräch (Blasen und Hinweisstufen) und darunter „Auflegen“ in einer eigenen Zeile: Auf dem Telefon scrollt nur das
  // Gespräch, „Auflegen“ bleibt ohne Scrollen sichtbar (Feedback 98). In der Zeile steht auch die Marke „Nach unten scrollen“.
  const spalte = (...kinder) => h("div", { class: "hanne-spalte" },
    h("div", { class: "hanne-verlauf scrollbereich" }, ...kinder),
    h("div", { class: "hanne-fuss aktionszeile" }, auflegen(dialog)));

  if (!ziel) {
    const zeile = spiel.hanneOhneZiel();
    const offen = spiel.z.phase === "raum" ? spiel.offeneSpuren() : "";
    ersetze(dialog.inhalt, figur, spalte(
      h("div", { class: "blase benutzt", text: t(zeile) }),
      offen ? h("p", { class: "hinweis-ziel", dataset: { offeneSpuren: "" }, text: t("UI_OFFENE_SPUREN", { spuren: offen }) }) : null));
    spiel.sage([zeile]);
    return dialog.ergebnis.then(() => spiel.klang.stoppe());
  }

  const titel = ziel.schluessel.includes(":")
    ? `${daten.raetsel[ziel.raetsel].titel} – ${t("UI_BEHAUPTUNG", { n: ziel.schluessel.split(":C")[1], gesamt: daten.raetsel[ziel.raetsel].behauptungen.length })}`
    : daten.raetsel[ziel.raetsel].titel;
  // Sperre gegen Tastenwiederholung: Ein zweites Enter direkt nach dem Kauf darf keine weitere Stufe kaufen.
  let gesperrtBis = 0;
  const zeichne = () => {
    const gekauft = spiel.z.hinweise[ziel.schluessel] ?? 0;
    const stufen = STUFEN.map((text, i) => {
      if (i < gekauft) {
        // Gekaufter Hinweis: Hanne sagt ihn, also erscheint er als ihre Sprechblase.
        return h("div", { class: "blase hinweis-gekauft benutzt", tabindex: "-1", dataset: { hinweisText: i + 1 } },
          h("b", { text: `${t(text)}: ` }),
          h("span", { text: hinweisZeilen(ziel.hinweise[i], spiel.z, daten).map((id) => t(id)).join(" ") }));
      }
      // Nur die nächste Stufe ist kaufbar; spätere sind deckend dunkel und tragen ein Schloss.
      const offen = i === gekauft;
      return h("button", {
        type: "button", class: `knopf ${offen ? "tuerkis" : "gesperrt"} stufe`, disabled: !offen, dataset: { stufe: i + 1 },
        onclick: async () => {
          if (performance.now() < gesperrtBis) return;
          gesperrtBis = performance.now() + SPERRE_MS;
          const kauf = spiel.kaufeHinweis(ziel);
          zeichne();
          // Fokus auf den eben aufgedeckten Hinweis, nicht auf die nächste kostenpflichtige Stufe; der Hinweis wird in
          // den sichtbaren Teil des Gesprächs geholt.
          const hinweis = dialog.panel.querySelector(`[data-hinweis-text="${i + 1}"]`);
          hinweis?.focus({ preventScroll: true });
          holeInSicht(hinweis);
          await kauf;
        },
      }, offen ? null : icon("schloss"), h("span", { text: t(text) }), h("small", { text: `−${daten.spiel.punkte.hinweis[i]}` }));
    });
    const gekaufteBlasen = stufen.filter((el) => el.classList.contains("benutzt"));
    const knoepfe = stufen.filter((el) => !el.classList.contains("benutzt"));
    dialog.inhalt.replaceChildren(figur, spalte(
      h("div", { class: "blase hinweis-ziel", text: t("UI_HINWEIS_ZU", { titel }) }),
      ...gekaufteBlasen,
      knoepfe.length ? h("div", { class: "stufen" }, knoepfe) : null));
  };
  zeichne();
  return dialog.ergebnis.then(() => spiel.klang.stoppe());
}

function auflegen(dialog) {
  return h("button", { type: "button", class: "textknopf rot auflegen", onclick: () => dialog.schliessen(null) }, icon("telefon"), t("UI_AUFLEGEN"));
}
