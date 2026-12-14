// Modale Dialoge als Stapel: Fokusfalle, Escape schließt den obersten, Fokus kehrt danach zurück.
import { h, icon, wiederfindSelektor, fokussiere, holeInSicht } from "./dom.js";

const stapel = [];
let ebene = null;
let zaehler = 0;
let mehrText = "";

export function initDialoge(container, textMehr) {
  ebene = container;
  mehrText = textMehr;
}

export const offeneDialoge = () => stapel.length;

/**
 * Öffnet einen Dialog. Liefert { element, inhalt, schliessen(wert), ergebnis }.
 * ergebnis ist ein Promise, das sich beim Schließen mit dem übergebenen Wert erfüllt.
 */
/**
 * schliessenKnopf: false lässt das × weg (der Dialog bietet dann selbst eine Schließen-Aktion an, Esc wirkt weiter).
 */
export function oeffneDialog({ klasse = "", titel = "", schliessbar = true, schliessenText = "Schließen", schliessenKnopf = true, kopfKnoepfe = [] } = {}) {
  const id = `dialog-titel-${++zaehler}`;
  const vorherFokus = document.activeElement;
  // Wird die Szene neu gezeichnet, ist der Auslöser danach ein neues Element: dann über seinen Selektor wiederfinden.
  const vorherSelektor = wiederfindSelektor(vorherFokus);
  let erfuellen;
  const ergebnis = new Promise((r) => { erfuellen = r; });
  const inhalt = h("div", { class: "dialog-inhalt" });
  const kopf = titel || schliessbar
    ? h("div", { class: "dialog-kopf" },
      h("h2", { id, class: "dialog-titel", text: titel }),
      kopfKnoepfe,
      schliessbar && schliessenKnopf ? h("button", {
        type: "button", class: "schliessen", "aria-label": schliessenText, title: schliessenText,
        onclick: () => dialog.schliessen(null),
      }, icon("kreuz")) : null)
    : null;
  const panel = h("div", {
    class: `dialog ${klasse}`.trim(), role: "dialog", "aria-modal": "true", "aria-labelledby": titel ? id : null, tabindex: "-1",
  }, kopf, inhalt);
  const element = h("div", { class: "dialog-huelle" }, panel);
  const dialog = {
    element, panel, inhalt, schliessbar, ergebnis,
    schliessen(wert) {
      const index = stapel.indexOf(dialog);
      if (index < 0) return;
      stapel.splice(index, 1);
      element.remove();
      fokusZurueck(vorherFokus, vorherSelektor);
      erfuellen(wert);
    },
  };
  stapel.push(dialog);
  ebene.append(element);
  beobachteUeberlauf(panel, inhalt);
  requestAnimationFrame(() => {
    // Erster Fokus auf das erste Bedienelement; ein lesbarer Scrollbereich ist per Tab erreichbar, aber nicht Startpunkt.
    const ohneBereich = (liste) => liste.filter((el) => !el.dataset.scrollFokus);
    const erstes = panel.querySelector("[autofocus]") ?? ohneBereich(fokussierbare(inhalt))[0] ?? ohneBereich(fokussierbare(panel))[0] ?? panel;
    erstes.focus({ preventScroll: true });
  });
  return dialog;
}

/**
 * Zeigt eine Marke „Nach unten scrollen“, solange im Scrollbereich noch Inhalt unten liegt.
 * Scrollbereich ist ein Element mit der Klasse .scrollbereich (z. B. das Papier eines Dokuments), sonst der ganze Inhalt.
 * Gibt es eine .aktionszeile, steht die Marke darin (auf Höhe der Knöpfe); sonst unter dem Scrollbereich in einem
 * eigens freigehaltenen Streifen (.hat-mehr, frei gehalten, solange der Bereich scrollt), damit sie nie Text überdeckt.
 */
function beobachteUeberlauf(panel, inhalt) {
  const marke = h("div", { class: "mehr-marke", "aria-hidden": "true" }, icon("zurueck", "i pfeil"), h("span", { text: mehrText }));
  const pruefe = () => {
    const bereich = scrollbereichVon(inhalt);
    // Der untere Innenabstand des Scrollbereichs zählt nicht als Inhalt (Feedback 116: Im Hanne-Anruf stand die Marke
    // noch da, obwohl die letzte Antwort ganz zu sehen war und nur noch der Rand unter ihr fehlte).
    const rand = parseFloat(getComputedStyle(bereich).paddingBottom) || 0;
    const mehr = bereich.scrollHeight - bereich.scrollTop - bereich.clientHeight > 2 + rand;
    const ueberlauf = bereich.scrollHeight > bereich.clientHeight + 1;
    lesbarPerTastatur(panel, bereich, ueberlauf);
    const zeile = inhalt.querySelector(".aktionszeile");
    const ort = zeile ?? panel;
    if (marke.parentElement !== ort) ort.append(marke);
    marke.classList.toggle("in-zeile", Boolean(zeile));
    marke.hidden = !mehr;
    panel.classList.toggle("ueberlauf", mehr);
    for (const el of panel.querySelectorAll(".hat-mehr")) if (el !== bereich) el.classList.remove("hat-mehr");
    // Wechselt der Scrollbereich (anderes Format nach Drehen oder Größenänderung), gibt der alte Tastaturfokus und Rolle ab
    for (const el of [inhalt, ...inhalt.querySelectorAll("[data-scroll-fokus]")]) if (el !== bereich) lesbarPerTastatur(panel, el, false);
    // Der Streifen bleibt frei, solange der Bereich überhaupt scrollt (nicht nur, solange unten noch etwas liegt):
    // Sonst wüchse der Bereich am Ende um den Streifen, und der Inhalt spränge unter dem Finger bzw. dem Fokus.
    bereich.classList.toggle("hat-mehr", ueberlauf && !zeile);
    if (ueberlauf && !zeile) {
      // Bühne ist per transform skaliert: Bildschirm-Pixel in Bühnen-Pixel umrechnen.
      const p = panel.getBoundingClientRect();
      const massstab = p.width / panel.offsetWidth || 1;
      // 12 px Luft: Darüber liegt bei Tastaturfokus der Ring des Scrollbereichs (6 px Abstand, 3 px breit).
      marke.style.top = `${(bereich.getBoundingClientRect().bottom - p.top) / massstab + 12}px`;
    } else marke.style.top = "";
  };
  new ResizeObserver(pruefe).observe(inhalt);
  new MutationObserver((liste) => { if (liste.some((m) => ![...m.addedNodes, ...m.removedNodes].includes(marke))) pruefe(); })
    .observe(inhalt, { childList: true, subtree: true });
  inhalt.addEventListener("scroll", pruefe, { passive: true, capture: true });
  // Spät geladene Bilder (Katalogseite) verlängern den Scrollbereich, ohne dass sich der Inhalt selbst in der Größe ändert
  inhalt.addEventListener("load", pruefe, { capture: true });
}

/**
 * Ein überlaufender Scrollbereich wird für die Tastatur erreichbar (Befund 70): tabindex 0, role="region" (sofern er
 * keine eigene Rolle hat, z. B. tabpanel) und als Name der Dokument- bzw. Dialogtitel. So kommt er in die Fokusfalle,
 * und Pfeile, Bild↑/↓, Pos1 und Ende scrollen ihn (dialogTaste). Ohne Überlauf wird das wieder entfernt.
 */
function lesbarPerTastatur(panel, bereich, ueberlauf) {
  const gesetzt = Boolean(bereich.dataset.scrollFokus);
  if (ueberlauf && !gesetzt) {
    const titel = panel.querySelector(".dialog-titel")?.textContent ?? "";
    bereich.dataset.scrollFokus = [bereich.hasAttribute("role") ? "" : "rolle", bereich.hasAttribute("aria-label") || bereich.hasAttribute("aria-labelledby") ? "" : "name"].join(" ").trim() || "ja";
    bereich.tabIndex = 0;
    if (!bereich.hasAttribute("role")) bereich.setAttribute("role", "region");
    if (!bereich.hasAttribute("aria-label") && !bereich.hasAttribute("aria-labelledby") && titel) bereich.setAttribute("aria-label", titel);
  } else if (!ueberlauf && gesetzt) {
    if (bereich === document.activeElement) panel.focus({ preventScroll: true });
    if (bereich.dataset.scrollFokus.includes("rolle")) bereich.removeAttribute("role");
    if (bereich.dataset.scrollFokus.includes("name")) bereich.removeAttribute("aria-label");
    bereich.removeAttribute("tabindex");
    delete bereich.dataset.scrollFokus;
  }
}

/**
 * Der Scrollbereich eines Dialoginhalts: das Element mit der Klasse .scrollbereich (z. B. das Papier eines Dokuments),
 * sonst der ganze Inhalt. Auf sehr niedrigen Bühnen scrollt bei Dokumenten der ganze Inhalt samt Aufgabe (mobil.css,
 * Feedback 96); der innere Bereich hat dann overflow: visible und zählt nicht.
 */
function scrollbereichVon(inhalt) {
  const innen = inhalt.querySelector(".scrollbereich");
  return innen && ["auto", "scroll"].includes(getComputedStyle(innen).overflowY) ? innen : inhalt;
}

/** Nächster überlaufender Scrollbereich um das Element herum (innerhalb des Dialogs), sonst der des Dialogs. */
function scrollbereichFuer(dialog, el) {
  const scrollt = (e) => ["auto", "scroll"].includes(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1;
  for (let e = el; e && e !== dialog.panel; e = e.parentElement) if (e instanceof HTMLElement && scrollt(e)) return e;
  const bereich = scrollbereichVon(dialog.inhalt);
  return scrollt(bereich) ? bereich : null;
}

const SCROLL_TASTEN = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]);

/**
 * Gibt den Fokus an den Auslöser zurück. Ist er nicht mehr im Dokument, wird das Element mit demselben
 * Selektor gesucht (oberster Dialog zuerst, sonst die ganze Bühne). Klappt beides nicht, bekommt der
 * oberste verbliebene Dialog bzw. die Raumansicht den Fokus. Nach dem nächsten Neuzeichnen der Szene
 * hält renderSzene den Fokus über denselben Selektor fest.
 */
function fokusZurueck(vorher, selektor) {
  if (fokussiere(vorher)) return;
  const oben = stapel[stapel.length - 1];
  const wurzel = oben?.panel ?? ebene?.closest(".buehne") ?? document;
  if (selektor && fokussiere([...wurzel.querySelectorAll(selektor)].at(-1))) return;
  if (oben) { (fokussierbare(oben.panel)[0] ?? oben.panel).focus({ preventScroll: true }); return; }
  const szene = wurzel.querySelector?.('[data-ebene="szene"]');
  if (szene && !szene.hidden) szene.focus({ preventScroll: true });
}

/** Fokussierbare Elemente in Dokumentreihenfolge; von einer Radiogruppe zählt wie beim Browser nur das gewählte Feld. */
export function fokussierbare(wurzel) {
  // Nur echte HTML-Bedienelemente: SVG-<use href> in Icon-Knöpfen nimmt keinen Fokus an.
  return [...wurzel.querySelectorAll("button, a[href], input, select, textarea, [tabindex]")]
    .filter((el) => el instanceof HTMLElement && el.tabIndex >= 0 && !el.disabled && !el.inert
      && el.offsetParent !== null && !el.closest("[hidden], [inert]") && getComputedStyle(el).visibility !== "hidden")
    .filter((el, _, alle) => {
      if (el.type !== "radio" || el.checked) return true;
      const gruppe = alle.filter((r) => r.type === "radio" && r.name === el.name);
      return !gruppe.some((r) => r.checked) && gruppe[0] === el;
    });
}

/** Behandelt Escape und Tab für den obersten Dialog. Gibt true zurück, wenn das Ereignis verbraucht wurde. */
export function dialogTaste(ereignis) {
  const oben = stapel[stapel.length - 1];
  if (!oben) return false;
  if (ereignis.key === "Escape") {
    if (oben.schliessbar) oben.schliessen(null);
    return true;
  }
  if (ereignis.key === "Tab") {
    // Tab immer selbst behandeln: zyklisch durch die fokussierbaren Elemente, nie hinaus auf body.
    ereignis.preventDefault();
    const liste = fokussierbare(oben.panel);
    if (!liste.length) { oben.panel.focus({ preventScroll: true }); return true; }
    const index = liste.indexOf(document.activeElement);
    const schritt = ereignis.shiftKey ? -1 : 1;
    let ziel;
    if (index >= 0) ziel = liste[(index + schritt + liste.length) % liste.length];
    else {
      // Fokus liegt auf etwas nur per Skript Fokussierbarem (z. B. aufgedeckter Hinweis): vom dort aus weiter.
      const aktiv = document.activeElement;
      const drin = aktiv !== oben.panel && oben.panel.contains(aktiv);
      const nach = (el) => Boolean(aktiv.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
      ziel = ereignis.shiftKey
        ? (drin ? liste.filter((el) => !nach(el)).at(-1) : null) ?? liste[liste.length - 1]
        : (drin ? liste.find(nach) : null) ?? liste[0];
    }
    // focus läuft mit preventScroll: das Ziel selbst in den sichtbaren Teil seines Scrollbereichs holen (über eine
    // klebende Knopfleiste, Feedback 94)
    ziel.focus({ preventScroll: true });
    holeInSicht(ziel);
    return true;
  }
  // Lesen per Tastatur: Pfeile, Bild↑/↓, Pos1 und Ende scrollen den Scrollbereich des obersten Dialogs, auch wenn der
  // Fokus auf einem Knopf liegt. Eingabefelder, Regler und Elemente mit eigener Pfeilbedienung behalten ihre Tasten.
  if (SCROLL_TASTEN.has(ereignis.key) && !ereignis.defaultPrevented && !ereignis.altKey && !ereignis.ctrlKey && !ereignis.metaKey) {
    const ziel = ereignis.target instanceof Element ? ereignis.target : null;
    if (ziel?.closest("input, select, textarea, [contenteditable='true'], [role='slider'], [role='tablist']")) return false;
    const bereich = scrollbereichFuer(oben, ziel?.closest(".dialog") === oben.panel ? ziel : oben.inhalt);
    if (!bereich) return false;
    const zeile = 48;
    const seite = Math.max(zeile, bereich.clientHeight - zeile);
    const max = bereich.scrollHeight - bereich.clientHeight;
    const neu = {
      ArrowUp: bereich.scrollTop - zeile, ArrowDown: bereich.scrollTop + zeile,
      PageUp: bereich.scrollTop - seite, PageDown: bereich.scrollTop + seite, Home: 0, End: max,
    }[ereignis.key];
    bereich.scrollTop = Math.max(0, Math.min(max, neu));
    ereignis.preventDefault();
    return true;
  }
  return false;
}

export function schliesseAlleDialoge() {
  while (stapel.length) stapel[stapel.length - 1].schliessen(null);
}
