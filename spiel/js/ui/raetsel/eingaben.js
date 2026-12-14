// Eingaben für Zahlenschlösser, Auswahlkarten, Wertefelder und Drehscheiben.
import { t } from "../../daten.js";
import { h, icon, svg, holeInSicht } from "../dom.js";

const BUCHSTABEN = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function codeEingabe(raetsel, { pruefen }) {
  const laenge = raetsel.format === "uhrzeit" ? 4 : raetsel.laenge;
  const zeichenErlaubt = raetsel.format === "alnum" ? /^[0-9A-Z]$/ : /^[0-9]$/;
  let zeichen = "";
  // Die Anzeige bekommt den Fokus, damit Enter prüft statt eine Taste zu drücken.
  const anzeige = h("div", { class: "anzeige", "aria-live": "polite", role: "status", tabindex: "0", autofocus: "" });
  const zeichne = () => {
    const text = zeichen.padEnd(laenge, "·");
    anzeige.textContent = raetsel.format === "uhrzeit" ? `${text.slice(0, 2)}:${text.slice(2)}` : text;
    anzeige.setAttribute("aria-label", zeichen || "leer");
  };
  const tippe = (z) => {
    if (zeichen.length < laenge && zeichenErlaubt.test(z)) zeichen += z;
    zeichne();
    element.dispatchEvent(new Event("input"));
  };
  const loesche = () => { zeichen = zeichen.slice(0, -1); zeichne(); element.dispatchEvent(new Event("input")); };
  const taste = (z) => h("button", { type: "button", class: "taste", dataset: { taste: z }, onclick: () => tippe(z) }, z);
  const ziffern = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(String);
  // Geprüft wird nur über PRÜFEN (oder Enter): eine eigene Häkchen-Taste wäre eine zweite Primäraktion.
  const tasten = h("div", { class: "tasten" }, ziffern.map(taste),
    h("span", { class: "taste-leer", "aria-hidden": "true" }),
    taste("0"),
    h("button", { type: "button", class: "taste", "aria-label": t("UI_LOESCHEN"), title: t("UI_LOESCHEN"), dataset: { taste: "loeschen" }, onclick: loesche }, icon("zurueck")));
  const buchstaben = raetsel.format === "alnum" ? h("div", { class: "buchstaben" }, [...BUCHSTABEN].map(taste)) : null;
  const element = h("div", { class: "code-eingabe" },
    anzeige, tasten, buchstaben);
  zeichne();
  return {
    element,
    taste: (e) => {
      if (e.target.closest("input")) return;
      const z = e.key.length === 1 ? e.key.toUpperCase() : e.key;
      if (zeichenErlaubt.test(z)) { tippe(z); e.preventDefault(); }
      else if (z === "Backspace") { loesche(); e.preventDefault(); }
      else if (z === "Enter" && (!e.target.closest("button") || e.target.closest(".taste"))) { pruefen(); e.preventDefault(); }
    },
    wert: () => zeichen,
    bereit: () => zeichen.length === laenge,
    nachFalsch: () => { zeichen = ""; zeichne(); anzeige.focus(); },
  };
}

const PROFILE = {
  rechteck: () => svg("rect", { x: "14", y: "30", width: "52", height: "20", rx: "2" }),
  rund: () => svg("path", { d: "M10 55 Q40 10 70 55 Z" }),
  buchruecken: () => svg("path", { d: "M12 22 h56 v36 h-56 Z M18 30 h44 M18 50 h44", "fill-rule": "evenodd" }),
  dreieck: () => svg("path", { d: "M40 12 L68 60 L12 60 Z" }),
};

function auswahlEingabe(raetsel, { spiel }) {
  let gewaehlt = null;
  const karten = raetsel.optionen.map((o) => h("button", {
    type: "button", class: "auswahlkarte waehlbar", "aria-pressed": "false", dataset: { option: o.id },
    onclick: (e) => {
      gewaehlt = o.id;
      karten.forEach((k) => { k.classList.toggle("gewaehlt", k === e.currentTarget); k.setAttribute("aria-pressed", k === e.currentTarget ? "true" : "false"); });
      spiel.klang.effekt("klick");
    },
  },
  svg("svg", { class: "profil", viewBox: "0 0 80 70", "aria-hidden": "true" }, PROFILE[o.profil]()),
  h("b", { text: o.name }),
  h("span", { text: t(o.beschreibung) })));
  return { element: h("div", { class: "auswahl", role: "group" }, karten), wert: () => gewaehlt, bereit: () => gewaehlt !== null };
}

function werteEingabe(raetsel) {
  // Touch: Ziffern über das Tastenfeld des Spiels statt über die Systemtastatur (inputmode none). Eine echte
  // Tastatur (z. B. am iPad) tippt weiter direkt in die Felder.
  const touch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const felder = raetsel.felder.map((f) => {
    const id = `wert-${f.id}`;
    const input = h("input", {
      id, type: "text", inputmode: touch ? "none" : "numeric", maxlength: "4", autocomplete: "off", dataset: { feld: f.id }, placeholder: "____",
      onfocus: () => waehle(input),
    });
    return { f, input, el: h("div", { class: "wertfeld" }, h("label", { for: id, text: t(f.name) }), input) };
  });
  let aktiv = felder[0]?.input ?? null;
  function waehle(input) {
    aktiv = input;
    if (touch) felder.forEach((x) => x.input.classList.toggle("aktiv", x.input === input));
    // Das aktive Feld samt Beschriftung steht immer im sichtbaren Teil des Panels, über der festen Knopfleiste
    // (Feedback 94: Nach der vierten Ziffer springt die Eingabe ins nächste Feld, das sonst verdeckt bliebe).
    holeInSicht(input.closest(".wertfeld"));
  }
  const tippe = (z) => {
    if (!aktiv) return;
    if (z === "loeschen") aktiv.value = aktiv.value.slice(0, -1);
    else if (aktiv.value.length < 4) aktiv.value += z;
    aktiv.dispatchEvent(new Event("input", { bubbles: true }));
    // Feld voll: weiter zum nächsten leeren Feld
    if (aktiv.value.length === 4) {
      const naechstes = felder.find((x) => x.input.value.length < 4);
      if (naechstes) waehle(naechstes.input);
    }
  };
  const taste = (z) => h("button", { type: "button", class: "taste", dataset: { wertTaste: z }, onclick: () => tippe(z) }, z);
  const tastenfeld = touch ? h("div", { class: "tasten werte-tasten" }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map((z) => taste(String(z))),
    h("span", { class: "taste-leer", "aria-hidden": "true" }), taste("0"),
    h("button", { type: "button", class: "taste", "aria-label": t("UI_LOESCHEN"), dataset: { wertTaste: "loeschen" }, onclick: () => tippe("loeschen") }, icon("zurueck"))) : null;
  if (touch && aktiv) waehle(aktiv);
  return {
    element: h("div", { class: `werte-eingabe${touch ? " mit-tasten" : ""}` }, h("div", { class: "wertfelder" }, felder.map((x) => x.el)), tastenfeld),
    wert: () => Object.fromEntries(felder.map(({ f, input }) => [f.id, input.value.trim()])),
    bereit: () => felder.every(({ input }) => /^\d{4}$/.test(input.value.trim())),
  };
}

const ZUG_SCHRITT = 24;
/** Ganze Schritte für einen Zugweg in Bildschirmpixeln (nach oben positiv); der Rest bleibt für das nächste Ereignis. */
export const zugSchritte = (weg, massstab = 1) => Math.trunc(weg / (ZUG_SCHRITT * massstab)) || 0;

function drehscheibenEingabe(raetsel, { spiel }) {
  const werte = raetsel.scheiben.map(() => 0);
  const scheiben = raetsel.scheiben.map((s, i) => {
    const anzeige = h("output", { class: "scheibenwert", text: "00" });
    const drehe = (schritt) => {
      const stufen = s.max + 1;
      werte[i] = (((werte[i] + schritt) % stufen) + stufen) % stufen;
      anzeige.textContent = String(werte[i]).padStart(2, "0");
      scheibe.setAttribute("aria-valuenow", werte[i]);
      scheibe.style.setProperty("--winkel", `${(werte[i] / (s.max + 1)) * 360}deg`);
      spiel.klang.effekt("klick");
    };
    const scheibe = h("div", {
      class: "scheibe", role: "spinbutton", tabindex: "0", "aria-label": t(s.name), "aria-valuemin": "0", "aria-valuemax": s.max, "aria-valuenow": "0",
      dataset: { scheibe: i },
      onkeydown: (e) => {
        if (e.key === "ArrowUp" || e.key === "ArrowRight") { drehe(1); e.preventDefault(); }
        if (e.key === "ArrowDown" || e.key === "ArrowLeft") { drehe(-1); e.preventDefault(); }
      },
      onwheel: (e) => { drehe(e.deltaY < 0 ? 1 : -1); e.preventDefault(); },
      // Finger oder Maus: senkrecht ziehen dreht (nach oben +1, alle 24 px ein Schritt; ein schneller Wisch dreht je
      // Ereignis so viele Schritte, wie der Weg hergibt). Tipp-Alternative: + und −.
      onpointerdown: (e) => {
        if (e.button !== 0) return;
        scheibe.setPointerCapture?.(e.pointerId);
        zug = { id: e.pointerId, y: e.clientY };
      },
      onpointermove: (e) => {
        if (!zug || e.pointerId !== zug.id) return;
        const massstab = scheibe.getBoundingClientRect().height / scheibe.offsetHeight || 1;
        const schritte = zugSchritte(zug.y - e.clientY, massstab);
        if (schritte) { drehe(schritte); zug.y -= schritte * ZUG_SCHRITT * massstab; }
      },
      onpointerup: () => { zug = null; },
      onpointercancel: () => { zug = null; },
    }, h("span", { class: "rad", "aria-hidden": "true" }), anzeige);
    let zug = null;
    return h("div", { class: "scheibe-rahmen" },
      h("button", { type: "button", class: "taste klein", "aria-label": `${t(s.name)} +1`, dataset: { plus: i }, onclick: () => drehe(1) }, "+"),
      scheibe,
      h("button", { type: "button", class: "taste klein", "aria-label": `${t(s.name)} −1`, dataset: { minus: i }, onclick: () => drehe(-1) }, "−"),
      h("span", { class: "scheibe-name", text: t(s.name) }));
  });
  return { element: h("div", { class: "drehscheiben" }, scheiben), wert: () => [...werte], bereit: () => true };
}

export const EINGABEN_EINFACH = {
  code: codeEingabe,
  auswahl: auswahlEingabe,
  werte: werteEingabe,
  drehscheiben: drehscheibenEingabe,
};
