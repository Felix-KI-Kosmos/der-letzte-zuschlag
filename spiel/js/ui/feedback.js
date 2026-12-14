// Rückmeldungsband (docs/13): fährt von unten ein, grün bei richtig, rot bei falsch, mit Hannes Porträt und großem Knopf.
import { t, bildPfad } from "../daten.js";
import { h, icon, knopf } from "./dom.js";

let ebene = null;
let offen = null;
let wartende = []; // siehe nachFeedback()

export function initFeedback(container) {
  ebene = container;
}

export const feedbackOffen = () => offen !== null;

/** Führt fn aus, sobald keine Rückmeldung offen ist: sofort oder gleich nach dem Schließen. */
export function nachFeedback(fn) {
  if (offen) wartende.push(fn);
  else fn();
}

/** Zeigt die Leiste und wartet auf WEITER bzw. NOCHMAL. */
export function zeigeFeedback({ richtig, text, knopfText }) {
  schliesseFeedback();
  return new Promise((erfuellen) => {
    const vorher = document.activeElement;
    const weiter = knopf(knopfText ?? t(richtig ? "UI_WEITER" : "UI_NOCHMAL"), {
      klasse: richtig ? "gruen" : "rot", dataset: { feedback: richtig ? "weiter" : "nochmal" },
      onclick: () => schliesseFeedback(),
    });
    const leiste = h("div", { class: `feedback ${richtig ? "gut" : "schlecht"}`, role: "alertdialog", "aria-live": "assertive" },
      h("div", { class: "feedback-innen" },
        h("div", { class: "figur", "aria-hidden": "true" },
          h("img", { class: "portraet", src: bildPfad("P_HANNE"), alt: "" }),
          h("span", { class: `scheibchen kreis ${richtig ? "gruen" : "rot"}` }, icon(richtig ? "haken" : "kreuz"))),
        h("div", { class: "txt" }, h("b", { text: t(richtig ? "UI_RICHTIG" : "UI_FALSCH") }), text ? h("span", { text }) : null),
        weiter));
    ebene.replaceChildren(leiste);
    ebene.classList.add("aktiv");
    requestAnimationFrame(() => {
      leiste.classList.add("offen");
      weiter.focus({ preventScroll: true });
    });
    offen = () => {
      offen = null;
      ebene.classList.remove("aktiv");
      ebene.replaceChildren();
      if (vorher?.isConnected) vorher.focus({ preventScroll: true });
      erfuellen();
      const faellig = wartende;
      wartende = [];
      faellig.forEach((fn) => fn());
    };
  });
}

export function schliesseFeedback() {
  offen?.();
}
