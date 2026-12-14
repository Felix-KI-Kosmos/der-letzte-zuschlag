// Kleine DOM-Helfer.
const SVG_NS = "http://www.w3.org/2000/svg";

/*
 * Eingabeart merken: Nach Maus oder Touch trägt <html> die Klasse "eingabe-zeiger" und der Fokusring bleibt aus
 * (Chrome zeigt :focus-visible sonst auch bei Fokus per Skript ohne Tastatur). Jede Taste schaltet ihn wieder an.
 * Vor der ersten Eingabe gilt der Zeiger, damit beim Laden kein Ring erscheint.
 */
let tastatur = false;
// Touch: Finger oder Stift statt Maus (Klasse .eingabe-touch). Vor der ersten Eingabe entscheidet das Gerät.
let touch = typeof matchMedia !== "undefined" && matchMedia("(hover: none) and (pointer: coarse)").matches;
let tasteBenutzt = false;
const merkeTouch = (an) => {
  touch = an;
  document.documentElement.classList.toggle("eingabe-touch", an);
  document.dispatchEvent(new CustomEvent("eingabeart"));
};
if (typeof document !== "undefined") {
  document.documentElement.classList.add("eingabe-zeiger");
  document.documentElement.classList.toggle("eingabe-touch", touch);
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey) return;
    tastatur = true;
    document.documentElement.classList.remove("eingabe-zeiger");
    if (!tasteBenutzt) { tasteBenutzt = true; document.documentElement.classList.add("tastatur-benutzt"); }
  }, true);
  document.addEventListener("pointerdown", (e) => {
    tastatur = false;
    document.documentElement.classList.add("eingabe-zeiger");
    const istTouch = e.pointerType === "touch" || e.pointerType === "pen";
    if (istTouch !== touch) merkeTouch(istTouch);
  }, true);
}
/** War die letzte Eingabe die Tastatur? */
export const tastaturEingabe = () => tastatur;
/** Wird per Touch (Finger, Stift) gespielt? Dann gelten die Touch-Texte (z. B. „Tippe“ statt „Klicke“). */
export const touchEingabe = () => touch;
/** Wurde schon einmal eine Taste gedrückt (z. B. iPad mit Tastatur)? Erst dann zeigt das Menü die Tastenhilfe. */
export const tastaturBenutzt = () => tasteBenutzt || !touch;
/**
 * Safari bzw. WebKit auf einem Touch-Gerät (iPhone, iPad)? iPadOS meldet sich als „Macintosh“, deshalb zählt nicht der
 * Gerätename, sondern: Hersteller Apple (alle Browser auf iOS und iPadOS nutzen WebKit) oder die nur dort bekannte
 * Eigenschaft -webkit-touch-callout, dazu ein Touch-Bildschirm. Safari am Mac (kein Touch) und Chrome auf Android
 * (anderer Hersteller) zählen nicht. Die Werte lassen sich für Tests übergeben.
 */
export function touchWebkit(nav = globalThis.navigator, css = globalThis.CSS) {
  const apple = /Apple/.test(nav?.vendor ?? "") || Boolean(css?.supports?.("-webkit-touch-callout", "none"));
  return apple && (nav?.maxTouchPoints ?? 0) > 0;
}
/** Fokus nach einem Bildschirmwechsel: nur bei Tastaturbedienung, sonst bleibt der Fokus unsichtbar beim Dokument. */
export function fokusBeiTastatur(el) {
  if (tastatur) el?.focus({ preventScroll: true });
}

/** Erzeugt ein Element. attrs: class, text, on* (Ereignisse), style (Objekt), dataset (Objekt), sonst Attribute. */
export function h(tag, attrs = {}, ...kinder) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else if (k === "style") setzeStil(el, v);
    else if (k === "dataset") Object.assign(el.dataset, v);
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  haenge(el, kinder);
  return el;
}

/** Setzt Inline-Stile; CSS-Variablen ("--name") gehen nur über setProperty, nicht per Zuweisung. */
function setzeStil(el, stil) {
  for (const [k, v] of Object.entries(stil)) {
    if (v === undefined || v === null) continue;
    if (k.startsWith("--")) el.style.setProperty(k, v);
    else el.style[k] = v;
  }
}

function haenge(el, kinder) {
  for (const kind of kinder.flat(Infinity)) {
    if (kind === null || kind === undefined || kind === false) continue;
    el.append(kind instanceof Node ? kind : document.createTextNode(String(kind)));
  }
}

export function icon(name, klasse = "i") {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", klasse);
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", `#i-${name}`);
  svg.append(use);
  return svg;
}

export function svg(tag, attrs = {}, ...kinder) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  for (const kind of kinder.flat()) if (kind) el.append(kind);
  return el;
}

export function ersetze(el, ...kinder) {
  el.replaceChildren();
  haenge(el, kinder);
  return el;
}

/** Text mit Zeilenumbrüchen ("\n") als Absätze bzw. Zeilen. */
export function zeilen(text) {
  return String(text).split("\n").flatMap((z, i) => (i ? [h("br"), z] : [z]));
}

export function knopf(text, { klasse = "", icon: iconName, ...attrs } = {}) {
  return h("button", { type: "button", class: `knopf ${klasse}`.trim(), ...attrs }, iconName ? icon(iconName) : null, text);
}

export function wackeln(el) {
  el.classList.remove("wackeln");
  void el.offsetWidth;
  el.classList.add("wackeln");
}


/**
 * Selektor, mit dem sich ein Bedienelement nach dem Neuzeichnen wiederfinden lässt (erstes data-Attribut,
 * z. B. [data-hotspot="kurzbefund"] oder [data-hud="hanne"]). null, wenn das Element keines hat.
 */
export function wiederfindSelektor(el) {
  if (!el?.dataset) return null;
  const [schluessel, wert] = Object.entries(el.dataset)[0] ?? [];
  if (!schluessel) return null;
  return `[data-${schluessel.replace(/[A-Z]/g, (b) => `-${b.toLowerCase()}`)}="${CSS.escape(wert)}"]`;
}

/**
 * Holt ein Element in den sichtbaren Teil seiner senkrechten Scrollbereiche, ohne Seite oder Bühne zu verschieben (das
 * täte scrollIntoView). Eine unten klebende Knopfleiste (.raetsel-leiste, .dokument-leiste) verdeckt, was unter ihr
 * liegt: Ihre Oberkante gilt als untere Grenze. Gescrollt wird nur, wenn das Element nicht ganz zu sehen ist; danach
 * bleiben 8 Bühnenpixel Abstand zur Grenze.
 */
export function holeInSicht(el) {
  for (let e = el?.parentElement; e && !e.classList.contains("buehne"); e = e.parentElement) {
    if (!["auto", "scroll"].includes(getComputedStyle(e).overflowY) || e.scrollHeight <= e.clientHeight) continue;
    const b = e.getBoundingClientRect();
    const massstab = b.height / e.offsetHeight || 1;
    let unten = b.bottom;
    for (const leiste of e.querySelectorAll(".raetsel-leiste, .dokument-leiste")) {
      if (!leiste.contains(el) && getComputedStyle(leiste).position === "sticky") unten = Math.min(unten, leiste.getBoundingClientRect().top);
    }
    // Oben klebende Teile (Tastenfeld neben den Wertefeldern) liegen neben dem Inhalt, nicht darüber: keine obere Grenze.
    const r = el.getBoundingClientRect();
    if (r.top < b.top) e.scrollTop -= (b.top - r.top) / massstab + 8;
    else if (r.bottom > unten) e.scrollTop += (r.bottom - unten) / massstab + 8;
  }
}

/** Fokussiert ohne Scrollen und meldet, ob der Fokus wirklich dort angekommen ist. */
export function fokussiere(el) {
  if (!el || !el.isConnected || el.disabled || el.closest("[hidden]")) return false;
  el.focus({ preventScroll: true });
  return document.activeElement === el;
}

let reiterNr = 0;
/**
 * WAI-ARIA-Reitermuster für eine Reiterleiste (role="tablist") und ihr Panel (role="tabpanel"): Nur der aktive Reiter
 * steht in der Tab-Reihenfolge (wandernder tabindex); ←/→ wechseln zum vorigen/nächsten Reiter (umlaufend), Pos1/Ende
 * zum ersten/letzten, und zwar mit sofortigem Wechsel (automatische Aktivierung, per Klick auf den Reiter).
 * aria-controls verbindet jeden Reiter mit dem Panel, aria-labelledby benennt das Panel nach dem aktiven Reiter.
 */
export function reiterMuster(leiste, panel) {
  const reiter = [...leiste.querySelectorAll("[role='tab']")];
  const nr = (reiterNr += 1);
  panel.id = `reiterpanel-${nr}`;
  reiter.forEach((r, i) => {
    const aktiv = r.getAttribute("aria-selected") === "true";
    r.id = `reiter-${nr}-${i}`;
    r.tabIndex = aktiv ? 0 : -1;
    r.setAttribute("aria-controls", panel.id);
    if (aktiv && !panel.hasAttribute("aria-label")) panel.setAttribute("aria-labelledby", r.id);
  });
  leiste.addEventListener("keydown", (e) => {
    const i = reiter.indexOf(e.target);
    if (i < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
    const ziel = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: reiter.length - 1 }[e.key];
    if (ziel === undefined) return;
    e.preventDefault();
    reiter[(ziel + reiter.length) % reiter.length].click();
  });
}
