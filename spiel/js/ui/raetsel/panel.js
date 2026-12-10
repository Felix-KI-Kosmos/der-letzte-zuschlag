// Gemeinsames Rätsel-Panel: Titel, Aufgabe, Unterlagen, Eingabe je Rätseltyp, PRÜFEN und Feedback.
import { daten, t, bildPfad } from "../../daten.js";
import { h, knopf, wackeln } from "../dom.js";
import { oeffneDialog } from "../dialog.js";
import { zeigeFeedback } from "../feedback.js";
import { EINGABEN_EINFACH } from "./eingaben.js";
import { EINGABEN_ZUORDNUNG } from "./zuordnen.js";

const EINGABEN = { ...EINGABEN_EINFACH, ...EINGABEN_ZUORDNUNG };

/** Hanne ist auch bei offenem Rätsel erreichbar; ihr Dialog legt sich darüber, die Eingaben bleiben erhalten. */
export function hanneKnopf(spiel) {
  return knopf(t("UI_HANNE_ANRUFEN"), { klasse: "zweit klein symbol-tuerkis", icon: "telefon", dataset: { hanne: "" }, onclick: () => spiel.ui.oeffneHanne() });
}

/** Öffnet das Panel eines Rätsels. Erfüllt sich mit "geloest" oder null (geschlossen). */
export function zeigeRaetselPanel(spiel, id) {
  const raetsel = daten.raetsel[id];
  const dialog = oeffneDialog({ kopfKnoepfe: [hanneKnopf(spiel)], klasse: `raetsel-dialog typ-${raetsel.typ}${raetsel.format ? ` format-${raetsel.format}` : ""}${raetsel.tuer ? " tuer" : ""}`, titel: raetsel.titel, schliessenText: t("UI_SCHLIESSEN") });
  const eingabe = EINGABEN[raetsel.typ](raetsel, { spiel, id, pruefen: () => pruefen() });
  const pruefKnopf = knopf(t("UI_PRUEFEN"), { dataset: { pruefen: id }, onclick: () => pruefen() });
  const aktualisiere = () => { pruefKnopf.disabled = !eingabe.bereit(); };
  eingabe.element.addEventListener("input", aktualisiere);
  eingabe.element.addEventListener("click", () => requestAnimationFrame(aktualisiere));
  if (eingabe.taste) dialog.panel.addEventListener("keydown", eingabe.taste);

  let laeuft = false;
  async function pruefen() {
    if (laeuft || !eingabe.bereit()) return;
    laeuft = true;
    const ergebnis = spiel.pruefeEingabe(id, eingabe.wert());
    if (!ergebnis.richtig) {
      wackeln(eingabe.element);
      eingabe.beiFalsch?.(ergebnis);
    }
    spiel.klang.stoppe();
    if (ergebnis.rueckmeldung) spiel.sage([ergebnis.rueckmeldung]);
    await zeigeFeedback({ richtig: ergebnis.richtig, text: ergebnis.rueckmeldung ? t(ergebnis.rueckmeldung) : "" });
    spiel.klang.stoppe();
    laeuft = false;
    if (ergebnis.richtig) dialog.schliessen("geloest");
    else eingabe.nachFalsch?.();
  }

  const unterlagen = (raetsel.unterlagen ?? []).filter((d) => d !== "D_NOTIZBUCH" || spiel.z.inventar.includes("I_NOTIZBUCH"));
  // aktionszeile: Läuft das Panel über (nur auf kleinen Bildschirmen), steht die Marke „Nach unten scrollen“ hier.
  const leiste = h("div", { class: "raetsel-leiste aktionszeile" },
    h("div", { class: "unterlagen waagerecht-scroll" },
      unterlagen.map((d) => knopf(daten.dokumente[d].titel, { klasse: "zweit klein", icon: "fallakte", dataset: { unterlage: d }, onclick: () => spiel.zeigeDokument(d) }))),
    pruefKnopf);
  dialog.inhalt.append(
    raetsel.bild ? h("img", { class: "raetsel-bild", src: bildPfad(raetsel.bild), alt: "" }) : "",
    h("div", { class: "raetsel-koerper" },
      raetsel.aufgabe ? h("p", { class: "aufgabe", text: t(raetsel.aufgabe) }) : null,
      eingabe.element,
      leiste));
  aktualisiere();
  if (raetsel.aufgabe) spiel.sageEinmal(raetsel.aufgabe);
  return dialog.ergebnis.then((wert) => {
    spiel.klang.stoppe();
    return wert;
  });
}
