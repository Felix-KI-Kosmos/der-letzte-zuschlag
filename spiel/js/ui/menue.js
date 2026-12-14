// Spielmenü, Einstellungen und Sicherheitsabfragen.
import { t } from "../daten.js";
import { h, knopf, icon, tastaturBenutzt, touchEingabe, touchWebkit } from "./dom.js";
import { oeffneDialog } from "./dialog.js";

// Vollbild, wo der Browser es anbietet und es beim Spielen hält (Desktop, Android). Nicht in Safari auf iPhone und iPad
// (Feedback 92, 93): Das iPhone hat keine Vollbild-Schnittstelle, und auf dem iPad legt Safari im Vollbild ein
// Schließen-Kreuz über den Menüknopf und beendet das Vollbild bei jeder Ziehbewegung nach unten (Drehscheiben). Das ist
// eine Geste des Systems und nicht abstellbar; dort steht stattdessen der Hinweis auf den Home-Bildschirm.
const vollbildMoeglich = () => Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !touchWebkit();
const imVollbild = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement);
function schalteVollbild() {
  const el = document.documentElement;
  if (imVollbild()) (document.exitFullscreen ?? document.webkitExitFullscreen)?.call(document)?.catch?.(() => {});
  else (el.requestFullscreen ?? el.webkitRequestFullscreen)?.call(el, { navigationUI: "hide" })?.catch?.(() => {});
}
// Als Web-App vom Home-Bildschirm gestartet? Dann gibt es keine Browserleisten mehr.
const alsApp = () => Boolean(window.navigator.standalone) || window.matchMedia?.("(display-mode: standalone), (display-mode: fullscreen)").matches;

/** Hinweis „Zum Home-Bildschirm“: auf Touch-Geräten ohne Vollbild, solange das Spiel im Browser läuft (nicht als App). */
const homescreenHinweis = () => (!vollbildMoeglich() && (touchEingabe() || touchWebkit()) && !alsApp()
  ? h("p", { class: "tastenhilfe homescreen-hinweis", text: t("UI_HOMESCREEN_HINWEIS") }) : null);

/** Tastenhilfe nur, wenn eine Tastatur benutzt wurde (am Touch-Gerät erst nach dem ersten Tastendruck). */
const tastenhilfe = () => (tastaturBenutzt() ? h("p", { class: "tastenhilfe", text: t("UI_TASTEN") }) : null);

export function frage(text, jaText) {
  const dialog = oeffneDialog({ klasse: "frage-dialog", titel: text, schliessenText: t("UI_ABBRECHEN") });
  dialog.inhalt.append(h("div", { class: "aktionen" },
    knopf(t("UI_ABBRECHEN"), { klasse: "zweit", onclick: () => dialog.schliessen(false), autofocus: true }),
    knopf(jaText, { klasse: "rot", dataset: { bestaetigen: "" }, onclick: () => dialog.schliessen(true) })));
  return dialog.ergebnis.then(Boolean);
}

/** Einstellungen: Lautstärken, Stumm, Untertitel, Textgröße, Spielstand zurücksetzen. */
export function zeigeEinstellungen({ einstellungen, aendern, zuruecksetzen }) {
  const dialog = oeffneDialog({ klasse: "einstellungen-dialog", titel: t("UI_EINSTELLUNGEN"), schliessenText: t("UI_SCHLIESSEN") });
  // Regler: Füllstand über --wert, damit die Spur links vom Griff gelb ist (eigene Gestaltung statt Browser-Standard).
  const regler = (schluessel, text) => {
    const id = `regler-${schluessel}`;
    // Füllstand und Ansage für Screenreader („35 %“ statt „0.35“) laufen mit dem Wert mit.
    const fuelle = (el) => {
      const prozent = `${Math.round(Number(el.value) * 100)}`;
      el.style.setProperty("--wert", `${prozent}%`);
      el.setAttribute("aria-valuetext", `${prozent} %`);
    };
    const eingabe = h("input", {
      id, class: "regler", type: "range", min: "0", max: "1", step: "0.05", value: einstellungen[schluessel],
      oninput: (e) => { fuelle(e.target); aendern({ [schluessel]: Number(e.target.value) }); },
    });
    fuelle(eingabe);
    return h("div", { class: "einstellung" }, h("label", { for: id, text: t(text) }), eingabe);
  };
  const schalter = (schluessel, text) => {
    const id = `schalter-${schluessel}`;
    // Die ganze Zeile ist das Etikett: Antippen irgendwo in der Zeile schaltet um (Touch-Ziel, Feedback 87).
    return h("label", { class: "einstellung" },
      h("span", { text: t(text) }),
      h("input", { id, class: "umschalter", type: "checkbox", role: "switch", checked: einstellungen[schluessel], onchange: (e) => aendern({ [schluessel]: e.target.checked }) }));
  };
  // Textgröße als Segmente; die Optionsfelder bleiben echte Radios (Tastatur: Pfeiltasten), nur unsichtbar über dem Segment.
  const groesse = h("fieldset", { class: "einstellung" },
    h("legend", { text: t("UI_TEXTGROESSE") }),
    h("div", { class: "segmente" }, [[false, "UI_TEXT_NORMAL"], [true, "UI_TEXT_GROSS"]].map(([wert, text]) => h("label", { class: "segment" },
      h("input", { type: "radio", name: "textgroesse", checked: einstellungen.textgross === wert, onchange: () => aendern({ textgross: wert }) }),
      h("span", { text: t(text) })))));
  dialog.inhalt.append(...[
    regler("sprache", "UI_LAUT_SPRACHE"),
    regler("atmosphaere", "UI_LAUT_ATMO"),
    regler("effekte", "UI_LAUT_EFFEKTE"),
    schalter("stumm", "UI_STUMM"),
    schalter("untertitel", "UI_UNTERTITEL_AN"),
    groesse,
    vollbildMoeglich() ? (() => {
      const eingabe = h("input", { id: "schalter-vollbild", class: "umschalter", type: "checkbox", role: "switch", checked: imVollbild(), onchange: () => schalteVollbild() });
      return h("label", { class: "einstellung" }, h("span", { text: t("UI_VOLLBILD") }), eingabe);
    })() : null,
    // Ohne Vollbild (iPhone, iPad) und im Browser: Hinweis auf den Home-Bildschirm.
    homescreenHinweis(),
    zuruecksetzen ? h("div", { class: "aktionen" }, h("button", {
      type: "button", class: "textknopf rot", onclick: async () => {
        if (await frage(t("UI_RESET_FRAGE"), t("UI_RESET"))) { dialog.schliessen(null); zuruecksetzen(); }
      },
    }, icon("kreuz"), t("UI_RESET"))) : null,
    tastenhilfe()].filter(Boolean)); // append() schriebe null als Text
  return dialog.ergebnis;
}

/** Menü während des Spiels. */
export function zeigeMenue({ imRaum, status, raumziel, fallpfad, einstellungen, hauptmenue }) {
  const dialog = oeffneDialog({ klasse: "menue-dialog", titel: t("UI_MENUE"), schliessenText: t("UI_SCHLIESSEN") });
  const eintrag = (text, aktion, klasse = "zweit") => knopf(t(text), { klasse, onclick: () => { dialog.schliessen(null); aktion?.(); } });
  dialog.inhalt.append(...[
    // Nur sichtbar, wo die Spielleiste Uhr oder Punkte weglässt (Telefon quer, Tablet hoch)
    status ? h("p", { class: "menue-status" },
      h("span", { title: t("UI_UHRZEIT") }, icon("uhr"), status.uhrzeit),
      h("span", { title: t("UI_PUNKTE") }, icon("lupe"), `${status.punkte.toLocaleString("de-DE")} ${t("UI_PUNKTE_EINHEIT")}`)) : null,
    h("div", { class: "menue-liste" },
    eintrag("UI_WEITER", null, ""),
    imRaum ? eintrag("UI_RAUMZIEL", raumziel) : null,
    imRaum ? eintrag("UI_FALLPFAD", fallpfad) : null,
    eintrag("UI_EINSTELLUNGEN", einstellungen),
    vollbildMoeglich() ? eintrag(imVollbild() ? "UI_VOLLBILD_BEENDEN" : "UI_VOLLBILD", schalteVollbild) : null,
    eintrag("UI_HAUPTMENUE", hauptmenue)),
  // Wo sonst „Vollbild“ stünde (iPhone, iPad): der Hinweis auf den Home-Bildschirm
  homescreenHinweis(),
  tastenhilfe()].filter(Boolean)); // append() schriebe null als Text
  return dialog.ergebnis;
}
