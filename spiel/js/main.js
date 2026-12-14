// Einstieg: Daten laden, Module verbinden, Bühne skalieren, Tastatur einrichten.
import { ladeDaten, daten, t } from "./daten.js";
import { Speicher, Spielstand, stimmigerZustand } from "./zustand.js";
import { Klang } from "./audio.js";
import { anhalten, weiterlaufen } from "./pausenuhr.js";
import { Spiel } from "./spiel.js";
import { Oberflaeche } from "./ui/oberflaeche.js";
import { wiederfindSelektor, fokussiere, touchEingabe } from "./ui/dom.js";
import { dialogTaste, offeneDialoge } from "./ui/dialog.js";
import { feedbackOffen, schliesseFeedback } from "./ui/feedback.js";

const BREITE = 1280;
const HOEHE = 720;

const testmodus = new URLSearchParams(location.search).get("test") === "1";
const buehne = document.getElementById("buehne");
// Zeichen für den Schutz in index.html: Das Modul und alles, was es einbindet, ist in diesem Browser lauffähig.
window.spielModulLaeuft = true;

/*
 * Bühne und Geräte (docs/10, Abschnitt 13): Die Bühne bekommt eine logische Größe, die die sichere Fläche des Fensters
 * (ohne Notch, Insel und Home-Leiste) ausfüllt. Am Desktop bleibt sie 1280 × 720 und wird wie bisher skaliert.
 * Würde die Schrift damit zu klein (Maßstab < 0,94), gilt ein fester Maßstab und die Bühne wird breiter oder höher:
 * Formate „breit“ (Tablet quer, kleine Fenster), „kompakt“ (Telefon quer) und „hoch“ (Tablet hoch).
 * Die Szene bleibt eine 1280 × 720-Fläche und wird mit --szene-k in ihren Bereich eingepasst.
 */
const S_MIN = 0.94; // darunter wäre Fließtext (15 px) kleiner als 14 px
const TELEFON_MAX = 600; // kürzere Seite des Geräts (screen) darunter: Telefon
const KOMPAKT_HOEHE = 560; // logische Höhe darunter: kompakter Aufbau (Telefon quer)
const NIEDRIG_HOEHE = 390; // darunter zusätzlich „niedrig“ (kleine Telefone, Safari-Leisten, Tableiste): noch dichter
const SCHMAL_BREITE = 820; // Format „hoch“ darunter zusätzlich „schmal“ (kleines Tablet hochkant, 744 px)
const HOCH_KOPF = 76;
const GROB = matchMedia("(pointer: coarse)"); // Hochformat: Spielleiste über der Szene
// Kleiner ist das Spiel nicht bedienbar. 270 logische Pixel Höhe: iPhone quer in Safari mit Tableiste (iOS 27, im
// Simulator gemessen: 874 × 292 CSS-Pixel sichtbar) muss noch spielbar sein.
const MIN_LOGISCH = { b: 640, h: 270 };
const zuKleinHinweis = document.getElementById("zu-klein");
const wurzel = document.documentElement;
let fokusVorher = null;
let fokusVorherSelektor = null;
let klangRef = null;
let zuKleinGrund = null;
let geplant = false;
let letzteMessung = "";

export const fensterZuKlein = () => document.body.classList.contains("fenster-zu-klein");

// Sichere Ränder: env(safe-area-inset-*) über CSS-Variablen (Tests setzen --sicher-* direkt), gemessen an einer Probe.
const probe = document.createElement("div");
probe.className = "sicher-probe";
probe.setAttribute("aria-hidden", "true");
document.body.append(probe);
function sichereRaender() {
  const s = getComputedStyle(probe);
  return { o: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, u: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 };
}

function setzeFormat(format) {
  for (const f of ["klassisch", "breit", "kompakt", "hoch"]) wurzel.classList.toggle(`format-${f}`, f === format);
  // Touch-Geräte im klassischen Format (große Tablets quer) bekommen dieselben Mindestgrößen wie die anderen Formate
  wurzel.classList.toggle("angepasst", format !== "klassisch" || GROB.matches);
}

function skaliere() {
  const vv = window.visualViewport;
  // Mit Fingern hineingezoomt: nichts umbauen, sonst wäre der Zoom wirkungslos.
  if (vv && vv.scale > 1.01) return;
  const fb = vv ? vv.width : window.innerWidth;
  const fh = vv ? vv.height : window.innerHeight;
  const rand = sichereRaender();
  // Nur umbauen, wenn sich etwas geändert hat: skaliere() läuft auch beim Nachmessen (siehe nachmessen), und dabei
  // darf nichts flackern oder neu gezeichnet werden, solange Fenster, sichere Ränder, Gerät und Zeigerart gleich sind.
  const messung = [fb, fh, rand.o, rand.r, rand.u, rand.l, screen.width, screen.height, GROB.matches].join("|");
  if (messung === letzteMessung) return;
  letzteMessung = messung;
  const b = Math.max(1, fb - rand.l - rand.r);
  const hh = Math.max(1, fh - rand.o - rand.u);
  const s0 = Math.min(b / BREITE, hh / HOEHE);
  // Telefon nach der Gerätegröße, nicht nach dem Fenster: Ein iPad mit geteiltem Bildschirm (z. B. 375 × 1024) ist
  // kein Telefon und zeigt „Fenster vergrößern“ statt „Bitte quer halten“.
  const telefon = Math.min(screen.width || fb, screen.height || fh) < TELEFON_MAX;
  let massstab = s0;
  let B = BREITE;
  let H = HOEHE;
  let format = "klassisch";
  if (s0 < S_MIN) {
    massstab = telefon ? S_MIN : 1;
    B = b / massstab;
    H = hh / massstab;
    format = H > B ? "hoch" : H < KOMPAKT_HOEHE ? "kompakt" : "breit";
  } else if (GROB.matches && (hh / s0 - HOEHE) / 2 >= HOCH_KOPF) {
    // Touch-Gerät mit viel Höhe (iPad Pro quer, 1366 × 1024): Statt leerer Balken über und unter der Szene
    // „breit“ mit gleichem Maßstab, Spielleiste und Inventar stehen dann in den Balken. Der Desktop bleibt „klassisch“.
    B = b / s0;
    H = hh / s0;
    format = "breit";
  }
  // Szenenbereich: breit und kompakt mittig ganz eingepasst, hoch in voller Breite unter der Spielleiste.
  let k = 1;
  let sx = 0;
  let sy = 0;
  if (format === "hoch") {
    k = B / BREITE;
    sy = HOCH_KOPF;
  } else if (format !== "klassisch") {
    k = Math.min(B / BREITE, H / HOEHE);
    sx = (B - BREITE * k) / 2;
    sy = (H - HOEHE * k) / 2;
  }
  Object.assign(buehne.style, {
    width: `${B}px`, height: `${H}px`, left: `${rand.l + b / 2}px`, top: `${rand.o + hh / 2}px`,
    transform: `translate(-50%, -50%) scale(${massstab})`,
  });
  for (const [name, wert] of [["--s", massstab], ["--szene-k", k], ["--szene-x", `${sx}px`], ["--szene-y", `${sy}px`], ["--szene-unten", `${sy + HOEHE * k}px`], ["--buehne-b", `${B}px`], ["--buehne-h", `${H}px`]]) {
    buehne.style.setProperty(name, String(wert));
  }
  setzeFormat(format);
  wurzel.classList.toggle("geraet-telefon", telefon);
  wurzel.classList.toggle("niedrig", format === "kompakt" && H < NIEDRIG_HOEHE);
  // Schmale Bühne hochkant (kleines Tablet, 744 px): Die Spielleiste lässt dort mehr weg (mobil.css, Feedback 115)
  wurzel.classList.toggle("schmal", format === "hoch" && B < SCHMAL_BREITE);
  // Freier Rand neben der eingepassten Szene (mindestens 70 Bühnenpixel): Dort können Bedienteile stehen (Sicherungsfeld)
  wurzel.classList.toggle("seitenrand", format === "kompakt" && sx >= 70);
  // Telefon hoch (Touchgerät): bitte drehen. Sonst zu klein, wenn die logische Bühne unter das Mindestmaß fällt.
  const grund = telefon && fh > fb && GROB.matches ? "drehen"
    : (format !== "hoch" && (B < MIN_LOGISCH.b || H < MIN_LOGISCH.h)) || (format === "hoch" && B < 600) ? "klein" : null;
  setzeZuKlein(grund);
  buehne.dispatchEvent(new CustomEvent("buehne-geaendert"));
}

/** Pausiert alles, was von selbst weiterliefe: Fenster zu klein oder Telefon hochkant, App im Hintergrund. */
function pausiereWennNoetig() {
  const pausiert = fensterZuKlein() || document.hidden;
  if (pausiert) { anhalten(); klangRef?.pausieren(); } else { klangRef?.fortsetzen(); weiterlaufen(); }
}

function setzeZuKlein(grund) {
  if (grund !== zuKleinGrund && grund && datenGeladen) {
    document.getElementById("zu-klein-titel").textContent = t(grund === "drehen" ? "UI_QUER_HALTEN_TITEL" : "UI_FENSTER_KLEIN_TITEL");
    document.getElementById("zu-klein-text").textContent = t(grund === "drehen" ? "UI_QUER_HALTEN_TEXT" : "UI_FENSTER_KLEIN_TEXT");
  }
  zuKleinHinweis.classList.toggle("drehen", grund === "drehen");
  zuKleinGrund = grund;
  const zuKlein = Boolean(grund);
  if (zuKlein === fensterZuKlein()) return;
  // Das Spiel bleibt unverändert im Hintergrund; inert sperrt nur Zeiger und Fokus, bis das Fenster wieder passt.
  if (zuKlein) { fokusVorher = document.activeElement; fokusVorherSelektor = wiederfindSelektor(fokusVorher); }
  document.body.classList.toggle("fenster-zu-klein", zuKlein);
  buehne.inert = zuKlein;
  zuKleinHinweis.hidden = !zuKlein;
  // Alles, was von selbst weiterliefe, steht still: Zeitgeber (Untertitel, Sicherheitsnetz, Meldungen), Sprache, Klänge.
  pausiereWennNoetig();
  // Die Bühne kann inzwischen neu gezeichnet sein (anderes Format): dann dasselbe Bedienelement wiederfinden.
  if (!zuKlein && document.activeElement === document.body && !fokussiere(fokusVorher) && fokusVorherSelektor) {
    fokussiere(buehne.querySelector(fokusVorherSelektor));
  }
}

/** Größenänderungen (Drehen, Safari-Leisten, Tastatur) höchstens einmal pro Bild verarbeiten. */
function planeSkalierung() {
  if (geplant) return;
  geplant = true;
  requestAnimationFrame(() => { geplant = false; skaliere(); });
}

/**
 * Sichere Ränder nachmessen (Feedback 100): Safari liefert env(safe-area-inset-*) beim Laden im Querformat gelegentlich
 * erst nach dem ersten Bild und meldet das nicht als Größenänderung. Deshalb wird kurz nach dem Start, nach dem Laden,
 * nach dem Drehen und beim Zurückkommen aus dem Hintergrund mehrmals nachgemessen. skaliere() baut nur um, wenn sich
 * die Werte wirklich geändert haben.
 */
const NACHMESSEN_MS = [80, 300, 800, 1600, 3000];
function nachmessen() {
  planeSkalierung();
  for (const ms of NACHMESSEN_MS) setTimeout(planeSkalierung, ms);
}

let datenGeladen = false;

async function ladeIcons() {
  const antwort = await fetch("assets/icons/sprite.svg");
  const huelle = document.createElement("div");
  huelle.hidden = true;
  huelle.innerHTML = await antwort.text();
  document.body.prepend(huelle);
}

function lokalerSpeicher() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

async function starte() {
  skaliere();
  window.addEventListener("resize", planeSkalierung);
  window.addEventListener("orientationchange", nachmessen);
  window.visualViewport?.addEventListener("resize", planeSkalierung);
  // Die Probe ist so groß wie die sicheren Ränder (nur Innenabstand): Ändern sie sich ohne Größenänderung des Fensters,
  // meldet das der Beobachter. Die verzögerten Messungen in nachmessen() fangen Browser ab, die das nicht melden.
  if (typeof ResizeObserver === "function") new ResizeObserver(planeSkalierung).observe(probe, { box: "border-box" });
  window.addEventListener("load", nachmessen);
  nachmessen();
  // App-Wechsel, Sperrbildschirm, Tab im Hintergrund: Ton, Spielzeit (spiel.ticke) und Abläufe halten genau an.
  document.addEventListener("visibilitychange", () => { pausiereWennNoetig(); if (!document.hidden) nachmessen(); });
  window.addEventListener("pagehide", () => { anhalten(); klangRef?.pausieren(); });
  window.addEventListener("pageshow", () => { pausiereWennNoetig(); nachmessen(); });
  await Promise.all([ladeDaten(), ladeIcons()]);
  datenGeladen = true;
  const grund = zuKleinGrund;
  zuKleinGrund = null;
  setzeZuKlein(grund);

  const reduziert = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.body.classList.toggle("testmodus", testmodus);
  const speicher = new Speicher(lokalerSpeicher(), (stand) => stimmigerZustand(stand, daten));
  const einstellungen = speicher.ladeEinstellungen();
  const stand = new Spielstand(speicher);
  let ui = null;
  const klang = new Klang({
    testmodus, einstellungen, beiZeile: (id) => ui.untertitelZeigen(id),
    // Der Browser hat die Sprachausgabe abgelehnt (Autoplay-Sperre): sagen, dass eine Berührung den Ton einschaltet.
    beiTonGesperrt: () => ui.toast(touchEingabe() ? "UI_TON_TIPPEN" : "UI_TON_KLICKEN"),
  });
  const spiel = new Spiel({ stand, klang, testmodus });
  klangRef = klang;
  pausiereWennNoetig();

  const einstellungenAendern = (aenderung) => {
    Object.assign(einstellungen, aenderung);
    speicher.speichereEinstellungen(einstellungen);
    klang.lautstaerkenAnwenden();
    document.body.classList.toggle("text-gross", einstellungen.textgross);
    if (!einstellungen.untertitel) ui.untertitelZeigen(null);
  };
  document.body.classList.toggle("text-gross", einstellungen.textgross);

  ui = new Oberflaeche({ spiel, buehne, einstellungen, einstellungenAendern, speicher, reduziert });
  spiel.ui = ui;
  stand.beobachte(() => ui.planeNeuzeichnen());

  ui.startAktionen = {
    neu: async () => {
      klang.entsperren();
      if (speicher.laden() && !(await ui.frageNeuesSpiel())) return;
      speicher.loeschen();
      await spiel.neuesSpiel();
    },
    fortsetzen: async () => {
      klang.entsperren();
      const gespeichert = speicher.laden();
      if (gespeichert) await spiel.fortsetzen(gespeichert);
    },
  };
  ui.zeigeStart(ui.startAktionen);
  // Ton freigeben: bei jeder Berührung, jedem Klick und jeder Taste (iOS zählt nur touchend, click und Tasten als
  // Geste). Die Lauscher bleiben für immer: Nach einem Anruf oder App-Wechsel hält Safari den Ton wieder an, und eine
  // abgelehnte Sprachzeile startet mit der nächsten Berührung neu (audio.js).
  for (const typ of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) {
    document.addEventListener(typ, () => klang.entsperren(), true);
  }
  document.addEventListener("keydown", (e) => tastatur(e, spiel, ui));
  setInterval(() => spiel.ticke(performance.now()), 5000);
  if (testmodus) {
    // Schnittstelle für den automatischen Durchlauf (npm run test:e2e), nur mit ?test=1.
    window.spielTest = {
      zustand: () => structuredClone(spiel.z),
      zeile: () => klang.aktuell?.id ?? null,
      text: (id) => t(id),
      // Nur für Bildschirmfotos der Ansichten (werkzeuge/tests/e2e/ui_fotos.js): Dialoge direkt öffnen.
      oberflaeche: ui,
      ruhig: () => !klang.aktuell && !ui.sequenzLaeuft
        && (spiel.beschaeftigt === 0 || offeneDialoge() > 0 || feedbackOffen() || Boolean(ui.bildschirm.querySelector(".abschluss"))),
    };
  }
}

function tastatur(e, spiel, ui) {
  if (fensterZuKlein()) return;
  if (feedbackOffen()) {
    if (e.key === "Escape") { schliesseFeedback(); e.preventDefault(); }
    return;
  }
  const inEingabe = Boolean(e.target.closest("input, select, textarea"));
  if (offeneDialoge()) {
    // Gehaltenes Escape (Tastenwiederholung, Feedback 103) überspringt keine weiteren Zeilen und schließt nichts.
    if (e.key === "Escape" && e.repeat) { e.preventDefault(); return; }
    // Escape beendet zuerst eine laufende Sprachzeile, erst danach schließt es den Dialog.
    if (e.key === "Escape" && spiel.klang.aktuell) { spiel.klang.weiter(); e.preventDefault(); return; }
    if ((e.key === "h" || e.key === "H") && !inEingabe && ui.raetselOffen()) { ui.oeffneHanne(); e.preventDefault(); return; }
    dialogTaste(e);
    return;
  }
  const weiterTaste = e.key === " " || e.key === "Enter" || e.key === "Escape";
  if (ui.sequenzLaeuft || spiel.beschaeftigt) {
    // Eine gehaltene Taste zählt einmal: Die Wiederholung überspringt keine weiteren Zeilen (Feedback 103).
    if (weiterTaste && !e.target.closest("[data-ueberspringen]")) { if (!e.repeat) spiel.klang.weiter(); e.preventDefault(); }
    return;
  }
  if (!ui.imRaum || inEingabe || e.repeat) return;
  if (e.key === "Escape") {
    if (ui.gewaehltesItem) ui.waehleItem(null);
    else spiel.zurueck();
    e.preventDefault();
  } else if (e.key === "i" || e.key === "I") {
    ui.inventar.querySelector(".slot[data-item]")?.focus();
  } else if (e.key === "f" || e.key === "F") {
    spiel.zeigeFallakte();
  } else if (e.key === "h" || e.key === "H") {
    ui.oeffneHanne();
  }
}

starte().catch((fehler) => {
  buehne.replaceChildren(Object.assign(document.createElement("p"), {
    className: "ladefehler",
    textContent: "Das Spiel konnte nicht geladen werden. Bitte die Seite über einen Webserver öffnen und neu laden.",
  }));
  throw fehler;
});
