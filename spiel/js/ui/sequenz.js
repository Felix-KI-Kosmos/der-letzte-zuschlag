// Zwischensequenzen: Vollbild, Zeilen mit Untertiteln, überspringbar.
import { t, bildPfad } from "../daten.js";
import { h, knopf } from "./dom.js";

/** Ruft fertig auf, sobald das Bild geladen (oder fehlgeschlagen) ist; sofort, wenn es schon da ist. */
function nachDemLaden(img, fertig) {
  if (img.complete) { fertig(); return; }
  const einmal = () => { img.removeEventListener("load", einmal); img.removeEventListener("error", einmal); fertig(); };
  img.addEventListener("load", einmal);
  img.addEventListener("error", einmal);
}

/** Hält noch ladende Szenenbilder an (Quelle entfernen bricht die Anfrage ab); die Rückgabe setzt sie einmalig fort. */
function stelleSzenenbilderZurueck(ebene) {
  const wartend = [...document.querySelectorAll(".szenenbild")]
    .filter((img) => !img.complete && !ebene.contains(img))
    .map((img) => { const quelle = img.getAttribute("src"); img.removeAttribute("src"); return [img, quelle]; });
  let erledigt = false;
  return () => {
    if (erledigt) return;
    erledigt = true;
    for (const [img, quelle] of wartend) if (img.isConnected && !img.hasAttribute("src")) img.setAttribute("src", quelle);
  };
}

export async function spieleSequenz(ebene, spiel, sequenz) {
  let abgebrochen = false;
  const bild = h("img", { class: "sequenz-bild", alt: "" });
  const ueberspringen = knopf(t("UI_UEBERSPRINGEN"), {
    klasse: "zweit klein ueberspringen", dataset: { ueberspringen: "" },
    onclick: (e) => { e.stopPropagation(); abgebrochen = true; spiel.klang.stoppe(); },
  });
  const wurzel = h("section", { class: "sequenz", "aria-label": sequenz.titel, tabindex: "-1", onclick: () => spiel.klang.weiter() },
    bild,
    h("div", { class: "sequenz-kopf" }, h("span", { class: "chip uhr", text: sequenz.uhrzeit }), h("b", { text: sequenz.titel })),
    ueberspringen);
  ebene.replaceChildren(wurzel);
  ebene.hidden = false;
  wurzel.focus({ preventScroll: true });
  spiel.ui.sequenzLaeuft = true;
  // Die Szene darunter ist verdeckt: Ihr Bild, falls es noch lädt, wartet, bis das erste Sequenzbild da ist.
  // Sonst teilen sich zwei große Bilder die Leitung, und das sichtbare kommt erst nach beiden (Raum 4, docs/10 §13.4).
  const zurueckgestellt = stelleSzenenbilderZurueck(ebene);
  try {
    for (const [i, teil] of sequenz.bilder.entries()) {
      if (abgebrochen) break;
      bild.src = bildPfad(teil.bild);
      if (i === 0) nachDemLaden(bild, zurueckgestellt);
      // Optionaler Bildausschnitt (CSS object-position), z. B. "50% 30%", wenn Köpfe oben angeschnitten wären.
      bild.style.objectPosition = teil.ausschnitt ?? "";
      // Ein Bild voraus laden, aber erst, wenn das gezeigte da ist; sonst bremst es das gezeigte.
      const naechstes = sequenz.bilder[i + 1];
      if (naechstes) nachDemLaden(bild, () => { if (!abgebrochen) new Image().src = bildPfad(naechstes.bild); });
      bild.classList.remove("einblenden");
      void bild.offsetWidth;
      bild.classList.add("einblenden");
      await spiel.klang.sprich(teil.zeilen);
    }
  } finally {
    zurueckgestellt();
    spiel.ui.sequenzLaeuft = false;
  }
}
