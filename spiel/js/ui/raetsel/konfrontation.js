// Finale Konfrontation: Sanders Behauptungen mit Beweisen widerlegen, bei der letzten ein Wort markieren.
import { daten, t, bildPfad } from "../../daten.js";
import { h, knopf, wackeln } from "../dom.js";
import { oeffneDialog } from "../dialog.js";
import { zeigeFeedback } from "../feedback.js";
import { hanneKnopf } from "./panel.js";

export function zeigeKonfrontation(spiel, id) {
  const raetsel = daten.raetsel[id];
  const dialog = oeffneDialog({ kopfKnoepfe: [hanneKnopf(spiel)], klasse: "konfrontation-dialog", titel: raetsel.titel, schliessenText: t("UI_SCHLIESSEN") });
  let gewaehlt = null;
  let laeuft = false;

  const zeichne = () => {
    const behauptung = spiel.aktuelleBehauptung(id);
    if (!behauptung) return;
    const index = raetsel.behauptungen.indexOf(behauptung);
    const portraet = h("img", { class: "sander", src: bildPfad(behauptung.erschuettert ? "P_SANDER_ERSCHUETTERT" : "P_SANDER"), alt: "Dr. Miriam Sander" });
    // Sander spricht als Figur: Porträt mit Sprechblase. Der Stand steht als dicker Fortschritt darüber, nicht als Etikett.
    const blase = h("blockquote", { class: "behauptung blase", dataset: { behauptung: behauptung.id } },
      h("p", {}, behauptung.wort ? woerter(t(behauptung.text), (wort, el) => legeVor({ wort }, el)) : t(behauptung.text)));
    const stand = h("div", { class: "konf-stand" },
      h("ol", { "aria-hidden": "true" }, raetsel.behauptungen.map((_, i) => h("li", { class: i < index ? "fertig" : i === index ? "jetzt" : "" }))),
      h("span", { text: t("UI_BEHAUPTUNG", { n: index + 1, gesamt: raetsel.behauptungen.length }) }));
    const rechts = behauptung.wort
      ? h("div", { class: "beweisstapel" }, h("p", { class: "aufgabe", text: t(behauptung.aufgabe) }))
      : beweisstapel();
    dialog.inhalt.replaceChildren(h("div", { class: "konfrontation" }, stand,
      h("div", { class: "konf-buehne" }, h("div", { class: "links" }, portraet, blase), rechts)));
    if (!spiel.z.flags[`behauptung_gehoert:${behauptung.id}`]) {
      spiel.setze(`behauptung_gehoert:${behauptung.id}`);
      spiel.sage([behauptung.text, ...(behauptung.aufgabe ? [behauptung.aufgabe] : [])]);
    }
  };

  const beweisstapel = () => {
    const beweise = spiel.z.inventar.filter((i) => daten.gegenstaende[i].typ === "beweis");
    gewaehlt = null;
    const vorlegen = knopf(t("UI_BEWEIS_VORLEGEN"), { klasse: "breit", disabled: true, dataset: { vorlegen: "" }, onclick: () => legeVor({ beweis: gewaehlt }, vorlegen) });
    const karten = beweise.map((item) => h("button", {
      type: "button", class: "beweiskarte waehlbar", "aria-pressed": "false", dataset: { beweis: item },
      onclick: (e) => {
        gewaehlt = item;
        karten.forEach((k) => { const an = k === e.currentTarget; k.classList.toggle("an", an); k.setAttribute("aria-pressed", an ? "true" : "false"); });
        vorlegen.disabled = false;
      },
    }, h("img", { src: bildPfad(daten.gegenstaende[item].bild), alt: "" }), h("span", { text: daten.gegenstaende[item].name })));
    return h("div", { class: "beweisstapel" }, h("h3", { text: t("UI_BEWEISMITTEL_WAEHLEN") }), h("div", { class: "karten", role: "group", "aria-label": t("UI_BEWEISMITTEL_WAEHLEN") }, karten), vorlegen);
  };

  async function legeVor(eingabe, element) {
    if (laeuft) return;
    laeuft = true;
    spiel.klang.stoppe();
    const ergebnis = await spiel.legeVor(id, eingabe);
    if (!ergebnis.richtig) wackeln(element);
    const [erste, ...rest] = ergebnis.zeilen;
    spiel.sage([erste]);
    await zeigeFeedback({ richtig: ergebnis.richtig, text: t(erste) });
    spiel.klang.stoppe();
    if (ergebnis.richtig && rest.length) {
      dialog.panel.classList.add("spricht");
      await spiel.sage(rest);
      dialog.panel.classList.remove("spricht");
    }
    laeuft = false;
    if (ergebnis.fertig) dialog.schliessen("geloest");
    else zeichne();
  }

  zeichne();
  return dialog.ergebnis.then((wert) => {
    spiel.klang.stoppe();
    return wert;
  });
}

/** Zerlegt einen Satz in anklickbare Wörter. */
function woerter(text, beiKlick) {
  return text.split(/(\s+)/).map((teil) => {
    if (/^\s+$/.test(teil) || !teil) return teil;
    return h("button", { type: "button", class: "wort", dataset: { wort: teil.replace(/[^\p{L}\d]/gu, "") }, onclick: (e) => beiKlick(teil, e.currentTarget) }, teil);
  });
}
