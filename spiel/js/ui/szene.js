// Raumansicht: Bild, Überlagerungen (Texte, Symbole, eingebettete Rätsel) und Hotspots.
import { daten, t, bildPfad } from "../daten.js";
import { erfuellt, waehleBild, naechsteVarianten } from "../logik/bedingungen.js";
import { laststrom, pruefe } from "../logik/pruefen.js";
import { nachZeit } from "../pausenuhr.js";
import { offeneDialoge } from "./dialog.js";
import { h, icon, knopf, zeilen, wackeln, wiederfindSelektor, fokussiere, tastaturEingabe } from "./dom.js";
import { zeigeFeedback } from "./feedback.js";

const prozent = (x, y, b, hoehe) => ({ left: `${x}%`, top: `${y}%`, width: `${b}%`, height: `${hoehe}%` });

// Teilansichten (Schreibtisch, Bilderwand …): welcher Hotspot hat sie geöffnet? Zurück (Esc oder Knopf) fokussiert ihn wieder.
const oeffner = new Map();
let zuletztGeklickt = null;

export function renderSzene(container, spiel) {
  const ansicht = spiel.aktuelleAnsicht();
  const z = spiel.z;
  const neu = z.ansichten.at(-1) ?? z.raum;
  const alt = container.dataset.ansicht;
  const tiefe = z.ansichten.length;
  const alteTiefe = Number(container.dataset.tiefe ?? 0);
  if (alt && neu !== alt && tiefe > alteTiefe && zuletztGeklickt) oeffner.set(`${z.raum}/${neu}`, zuletztGeklickt);
  const zurueckZu = alt && neu !== alt && tiefe < alteTiefe ? oeffner.get(`${z.raum}/${alt}`) : null;
  // Bildvariante zuerst: Overlays können mit "bild:ID" an das gezeigte Bild gebunden sein.
  const bild = waehleBild(ansicht, z, daten);
  const sichtbar = (eintrag) => erfuellt(eintrag.wenn, z, daten, { bild });
  // versatz (Pixel): zeigt den unteren Bildteil, damit Gegenstände am Boden nicht unter der Inventarleiste liegen.
  const versatz = ansicht.versatz ?? 0;
  const szenenbild = h("img", { class: `szenenbild${versatz ? " verschoben" : ""}`, src: bildPfad(bild), alt: "", draggable: "false", fetchpriority: "high" });
  // Varianten erst nach dem gezeigten Bild laden: Sie teilen sich sonst die Leitung (Mobilfunk: Raumwechsel ≤ 3 s, docs/10 §13).
  if (szenenbild.complete) ladeVariantenVor(ansicht, z);
  else szenenbild.addEventListener("load", () => ladeVariantenVor(ansicht, z), { once: true });
  const kinder = [szenenbild];
  // Bedienelemente im Bild liegen in einer Ebene in Bühnenpixeln (.szene-ui), Texte und Bilder der Spielwelt nicht.
  // Jede Ebene steht an der Stelle des Elements, damit die Reihenfolge (Überdeckung) gleich bleibt.
  const uiEbene = (...inhalt) => h("div", { class: "szene-ui" }, inhalt);
  for (const overlay of (ansicht.overlays ?? []).filter(sichtbar)) {
    const el = OVERLAYS[overlay.typ](overlay, spiel);
    kinder.push(BEDIEN_OVERLAYS.has(overlay.typ) ? uiEbene(el) : el);
  }
  const hotspots = (ansicht.hotspots ?? []).filter(sichtbar).flatMap((hotspot) => hotspotElemente(hotspot, spiel));
  if (hotspots.length) kinder.push(uiEbene(hotspots));
  const fokus = fokusSchluessel(container);
  container.replaceChildren(h("div", { class: "szene-flaeche", style: versatz ? { transform: `translateY(${-versatz}px)` } : null }, kinder));
  container.dataset.ansicht = neu;
  container.dataset.tiefe = String(tiefe);
  weiteTrefferflaechen(container);
  // Zurück aus einer Teilansicht: Fokus auf den Hotspot, der sie geöffnet hat (nach Mausbedienung ohne Ring, siehe dom.js).
  if (zurueckZu && !document.activeElement?.closest(".dialog-huelle") && fokussiere(container.querySelector(zurueckZu))) return;
  // Fokus war in der Szene: dasselbe Element wieder fokussieren, sonst (z. B. Hotspot in neuer Ansicht weg) die Szene selbst.
  if (fokus !== null && !fokussiere(fokus ? container.querySelector(fokus) : null)) container.focus({ preventScroll: true });
}

const vorgeladen = new Set();

/**
 * Lädt gebaute Bildvarianten der Ansicht vor, die schon mit der nächsten Aufnahme gelten können (genau eine
 * Teilbedingung offen), damit der Wechsel nicht flackert. Varianten sind verlustfrei und je 1,3–1,7 MB groß; weiter
 * entfernte Kombinationen werden deshalb erst geladen, wenn sie gezeigt werden. Nur Bilder aus verfuegbar.json.
 */
function ladeVariantenVor(ansicht, z) {
  for (const bild of naechsteVarianten(ansicht, z, daten)) {
    if (vorgeladen.has(bild)) continue;
    vorgeladen.add(bild);
    new Image().src = bildPfad(bild);
  }
}

/** Merkt sich das fokussierte Element, damit die Tastaturbedienung ein Neuzeichnen übersteht. */
function fokusSchluessel(container) {
  const aktiv = document.activeElement;
  if (!aktiv || !container.contains(aktiv)) return null;
  return wiederfindSelektor(aktiv) ?? "";
}

/**
 * Startfokus der Raumansicht: die Szenenfläche selbst (tabindex -1, unsichtbar). Das nächste Tab führt
 * zum ersten Hotspot. Greift nur, wenn der Fokus sonst verloren wäre (body oder ein entferntes Element).
 */
export function fokusInSzene(container) {
  const aktiv = document.activeElement;
  if (aktiv && aktiv !== document.body && aktiv.isConnected && !aktiv.closest("[hidden]")) return;
  container.focus({ preventScroll: true });
}

// Feste Bedienelemente über der Szene. Namensschilder dürfen keines davon berühren.
export const FESTE_BEDIENELEMENTE = ".hud button, .hud .feld, .auswahlleiste, .inventar button, .zurueck-ebene button";
const ABSTAND = 8;
const BEDIEN_OVERLAYS = new Set(["rosette", "schalter"]);

const schneidet = (a, b) => a.l < b.r && a.r > b.l && a.o < b.u && a.u > b.o;

/** Rechnet Bildschirm-Rechtecke in Pixel der Bedienebene um (am Desktop Bühnenpixel, sonst ebenso, nur verschoben). */
function ebenenMass(ebene) {
  const er = ebene.getBoundingClientRect();
  const massstab = er.width / ebene.offsetWidth || 1;
  return (r) => ({ l: (r.left - er.left) / massstab, o: (r.top - er.top) / massstab, r: (r.right - er.left) / massstab, u: (r.bottom - er.top) / massstab });
}

/**
 * Legt das Namensschild beim Hover so, dass es auf der sichtbaren Szene bleibt und keinen festen Knopf berührt.
 * Reihenfolge: übliche Lage im Hotspot, dann waagerecht verschoben, dann andere Höhen (unter/über Hindernissen,
 * Mitte, unten im Hotspot, knapp darunter oder darüber). Gemessen wird in Pixeln der Bedienebene (.szene-ui),
 * unabhängig von Skalierung und Bildversatz.
 */
function platziereSchild(haupt) {
  const schild = haupt.querySelector(".hotspot-name");
  const buehne = haupt.closest(".buehne");
  const ebene = haupt.closest(".szene-ui");
  if (!schild || !buehne || !ebene) return;
  const inEbene = ebenenMass(ebene);
  const br = buehne.getBoundingClientRect();
  const sr = haupt.closest(".szene").getBoundingClientRect();
  // Sichtbarer Teil der Szene (Schnitt aus Bühne und Szenenfläche)
  const grenze = inEbene({ left: Math.max(br.left, sr.left), top: Math.max(br.top, sr.top), right: Math.min(br.right, sr.right), bottom: Math.min(br.bottom, sr.bottom) });
  const hr = inEbene(haupt.getBoundingClientRect());
  // Ursprung des Schilds ist die Innenkante des Rahmens.
  const x0 = hr.l + haupt.clientLeft;
  const y0 = hr.o + haupt.clientTop;
  const B = haupt.clientWidth;
  const H = haupt.clientHeight;
  const w = schild.offsetWidth;
  const hh = schild.offsetHeight;
  const hindernisse = [...buehne.querySelectorAll(FESTE_BEDIENELEMENTE)]
    .filter((el) => el.offsetParent !== null)
    .map((el) => inEbene(el.getBoundingClientRect()))
    .filter((r) => r.r > r.l && r.u > r.o);

  const vorzugLinks = haupt.classList.contains("links") ? 8 : haupt.classList.contains("rechts") ? B - 8 - w : (B - w) / 2;
  const vorzugOben = H > 150 ? H - 8 - hh : 8;
  const lefts = [vorzugLinks, (B - w) / 2, 8, B - 8 - w];
  const tops = [vorzugOben, 8];
  for (const r of hindernisse) {
    if (r.r > x0 - w && r.l < x0 + B + w) {
      tops.push(r.u + ABSTAND - y0, r.o - ABSTAND - hh - y0);
      lefts.push(r.l - ABSTAND - w - x0, r.r + ABSTAND - x0);
    }
  }
  tops.push((H - hh) / 2, H - 8 - hh, H + ABSTAND, -hh - ABSTAND);

  let beste = null;
  for (const top of tops) {
    if (top < -hh - ABSTAND - 0.5 || top > H + ABSTAND + 0.5) continue;
    for (const left of lefts) {
      if (left + w < 0 || left > B) continue;
      const rect = { l: x0 + left, o: y0 + top, r: x0 + left + w, u: y0 + top + hh };
      if (rect.l < grenze.l + 4 || rect.o < grenze.o + 4 || rect.r > grenze.r - 4 || rect.u > grenze.u - 4) continue;
      const stoerung = hindernisse.reduce((summe, h2) => summe + (schneidet(rect, h2)
        ? (Math.min(rect.r, h2.r) - Math.max(rect.l, h2.l)) * (Math.min(rect.u, h2.u) - Math.max(rect.o, h2.o)) : 0), 0);
      if (!beste || stoerung < beste.stoerung) beste = { left, top, stoerung };
      if (stoerung === 0) break;
    }
    if (beste?.stoerung === 0) break;
  }
  if (!beste) return;
  Object.assign(schild.style, { left: `${Math.round(beste.left)}px`, top: `${Math.round(beste.top)}px`, right: "auto", bottom: "auto", transform: "none" });
}

// ---------- Touch: Trefferflächen der Hotspots ----------

const MIN_ZIEL = 44; // wirksame Pixel (WCAG 2.5.5); in Bühnenpixeln 44 / Maßstab
const grobZeiger = () => window.matchMedia?.("(pointer: coarse)").matches ?? false;

/**
 * Touch: Kleine Hotspots bekommen eine unsichtbar erweiterte Trefferfläche (::after) von mindestens 44 × 44 wirksamen
 * Pixeln. Die JSON-Koordinaten bleiben unverändert. Erweiterte Flächen überlappen sich nicht: Verarbeitet wird vom
 * kleinsten zum größten Hotspot, jede Erweiterung weicht den schon festen (kleineren) aus. Geht das nicht, liegt der
 * kleinere Hotspot oben (z-index) und gewinnt die Berührung. Am Desktop (feiner Zeiger) bleibt alles wie bisher.
 */
export function weiteTrefferflaechen(container) {
  const ebene = container.querySelector(".szene-ui:last-child");
  const alle = ebene ? [...ebene.querySelectorAll(":scope > .hotspot")] : [];
  for (const el of alle) { for (const k of ["l", "o", "r", "u"]) el.style.removeProperty(`--weit-${k}`); el.style.zIndex = ""; }
  if (!alle.length || !grobZeiger()) return;
  const buehne = container.closest(".buehne");
  const s = Number(getComputedStyle(buehne).getPropertyValue("--s")) || buehne.getBoundingClientRect().width / buehne.offsetWidth || 1;
  const inEbene = ebenenMass(ebene);
  const m = MIN_ZIEL / s + 0.5;
  // Erweitern darf bis an den Bühnenrand: Neben einer eingepassten Szene (Telefon, Tablet) liegt freie Fläche
  const sichtbar = inEbene(buehne.getBoundingClientRect());
  const flaechen = alle.map((el) => {
    const r = inEbene(el.getBoundingClientRect());
    return { el, gruppe: el.dataset.hotspot ?? el.dataset.teilVon, r, flaeche: (r.r - r.l) * (r.u - r.o) };
  }).sort((a, b) => a.flaeche - b.flaeche);
  // Bedienelemente im Bild (Rosette, Sicherungsfeld) liegen in früheren Ebenen: Erweiterungen weichen ihnen aus
  const fest = [...container.querySelectorAll(".szene-ui:not(:last-child) :is(button, [tabindex])")]
    .map((el, i) => ({ gruppe: `bedien-${i}`, e: inEbene(el.getBoundingClientRect()) }));
  flaechen.forEach((f, rang) => {
    const { r } = f;
    const dx = Math.max(0, (m - (r.r - r.l)) / 2);
    const dy = Math.max(0, (m - (r.u - r.o)) / 2);
    const e = { l: Math.max(sichtbar.l, r.l - dx), r: Math.min(sichtbar.r, r.r + dx), o: Math.max(sichtbar.o, r.o - dy), u: Math.min(sichtbar.u, r.u + dy) };
    // Am Bildrand abgeschnitten: das Fehlende zur anderen Seite hin ergänzen (z. B. eine Tür am Bildrand)
    const fehltB = m - (e.r - e.l);
    if (fehltB > 0) { if (e.l <= sichtbar.l) e.r = Math.min(sichtbar.r, e.r + fehltB); else e.l = Math.max(sichtbar.l, e.l - fehltB); }
    const fehltH = m - (e.u - e.o);
    if (fehltH > 0) { if (e.o <= sichtbar.o) e.u = Math.min(sichtbar.u, e.u + fehltH); else e.o = Math.max(sichtbar.o, e.o - fehltH); }
    for (const g of fest) {
      if (g.gruppe === f.gruppe || !schneidet(e, g.e)) continue;
      // Schnitte, die das eigene Rechteck behalten; der mit der größten Restfläche gewinnt.
      const schnitte = [];
      if (g.e.l >= r.r) schnitte.push({ ...e, r: g.e.l });
      if (g.e.r <= r.l) schnitte.push({ ...e, l: g.e.r });
      if (g.e.o >= r.u) schnitte.push({ ...e, u: g.e.o });
      if (g.e.u <= r.o) schnitte.push({ ...e, o: g.e.u });
      const bester = schnitte.sort((a, b) => (b.r - b.l) * (b.u - b.o) - (a.r - a.l) * (a.u - a.o))[0];
      if (bester) Object.assign(e, bester);
    }
    // Hat ein Bedienelement eine Seite gekürzt (z. B. PRÜFEN unter der Plakette), das Fehlende zur anderen Seite hin
    // ergänzen, wenn dort nichts im Weg ist
    const frei = (q) => !fest.some((g) => g.gruppe !== f.gruppe && schneidet(q, g.e));
    const restH = m - (e.u - e.o);
    if (restH > 0) {
      const hoch = { ...e, o: Math.max(sichtbar.o, e.o - restH) };
      const runter = { ...e, u: Math.min(sichtbar.u, e.u + restH) };
      if (frei(hoch)) Object.assign(e, hoch); else if (frei(runter)) Object.assign(e, runter);
    }
    const restB = m - (e.r - e.l);
    if (restB > 0) {
      const links = { ...e, l: Math.max(sichtbar.l, e.l - restB) };
      const rechts = { ...e, r: Math.min(sichtbar.r, e.r + restB) };
      if (frei(links)) Object.assign(e, links); else if (frei(rechts)) Object.assign(e, rechts);
    }
    f.e = e;
    fest.push(f);
    const setze = (k, wert) => f.el.style.setProperty(`--weit-${k}`, `${Math.max(0, wert).toFixed(1)}px`);
    setze("l", r.l - e.l); setze("r", e.r - r.r); setze("o", r.o - e.o); setze("u", e.u - r.u);
    // Kleinere Hotspots liegen oben.
    f.el.style.zIndex = String(flaechen.length - rang);
  });
}

function hotspotElemente(hotspot, spiel) {
  const gruppe = [];
  const markiere = (an) => {
    gruppe.forEach((el) => el.classList.toggle("hover", an));
    if (an) platziereSchild(gruppe[0]);
  };
  const klick = () => { zuletztGeklickt = `[data-hotspot="${CSS.escape(hotspot.id)}"]`; spiel.klickeHotspot(hotspot); };
  // Hover nur mit der Maus. Antippen wirkt wie ein Klick und zeigt Rahmen und Namensschild kurz an.
  let kurz = null;
  const zeiger = {
    onpointerenter: (e) => { if (e.pointerType === "mouse") markiere(true); },
    onpointerleave: (e) => { if (e.pointerType === "mouse") markiere(false); },
    onpointerdown: (e) => {
      if (e.pointerType === "mouse") return;
      markiere(true);
      kurz?.stopp();
      kurz = nachZeit(() => { if (!gruppe[0].matches(":focus-visible") || !tastaturEingabe()) markiere(false); }, 1200);
    },
  };
  const haupt = h("button", {
    type: "button", class: `hotspot${hotspot.x < 6 ? " links" : ""}${hotspot.x + hotspot.b > 94 ? " rechts" : ""}`, style: prozent(hotspot.x, hotspot.y, hotspot.b, hotspot.h),
    "aria-label": hotspot.name, dataset: { hotspot: hotspot.id },
    onclick: klick, ...zeiger,
    // Fokus per Tastatur zeigt Rahmen und Schild; nach Mausklick oder Fokus-Rückgabe per Skript nicht.
    onfocus: (e) => { if (tastaturEingabe() && e.currentTarget.matches(":focus-visible")) markiere(true); }, onblur: () => markiere(false),
  }, h("span", { class: "hotspot-name", text: hotspot.name }));
  gruppe.push(haupt);
  for (const [x, y, b, hoehe] of hotspot.teile ?? []) {
    gruppe.push(h("div", {
      class: "hotspot teil", style: prozent(x, y, b, hoehe), "aria-hidden": "true", dataset: { teilVon: hotspot.id },
      onclick: klick, ...zeiger,
    }));
  }
  return gruppe;
}

const OVERLAYS = {
  text: (o) => h("div", {
    class: `overlay-text stil-${o.stil}`,
    style: { ...prozent(o.x, o.y, o.b, o.h), transform: o.drehung ? `rotate(${o.drehung}deg)` : null },
  }, zeilen(t(o.text))),
  bild: (o) => h("img", {
    class: `overlay-bild${o.stil ? ` stil-${o.stil}` : ""}`, src: bildPfad(o.bild), alt: "",
    style: { ...prozent(o.x, o.y, o.b, o.h), transform: o.drehung ? `rotate(${o.drehung}deg)` : null },
  }),
  symbol: (o) => h("div", {
    class: `overlay-symbol${o.betont ? " betont" : ""}`,
    style: { left: `${o.x}%`, top: `${o.y}%`, "--groesse": `${o.groesse}%` },
  }, icon(o.icon), h("span", { text: t(o.label) })),
  rosette: (o, spiel) => rosette(o, spiel),
  schalter: (o, spiel) => schalter(o, spiel),
};

// ---------- R1: Rosette am Sekretär ----------

function rosette(o, spiel) {
  const id = o.raetsel;
  const raetsel = daten.raetsel[id];
  const geloest = spiel.z.geloest[id];
  const stellung = geloest ? raetsel.loesung : (spiel.z.teil[id]?.stellung ?? raetsel.start);
  const wurzel = h("div", { class: "rosette", role: "group", "aria-label": raetsel.titel });
  const felder = o.felder.map(([x, y], i) => h("button", {
    type: "button", class: "rosettenfeld", disabled: geloest,
    style: { left: `${x}%`, top: `${y}%`, width: `${o.groesse}%` },
    "aria-label": `Feld ${i + 1}: ${stellung[i]}`, dataset: { feld: i },
    onclick: () => {
      const neu = [...(spiel.z.teil[id]?.stellung ?? raetsel.start)];
      neu[i] = raetsel.symbole[(raetsel.symbole.indexOf(neu[i]) + 1) % raetsel.symbole.length];
      spiel.aendere((z) => { z.teil[id] = { stellung: neu }; });
      spiel.klang.effekt("klick");
    },
  }, icon(`sym-${stellung[i]}`)));
  wurzel.append(...felder);
  if (!geloest) {
    wurzel.append(h("div", { class: "rosette-pruefen", style: { left: `${o.pruefen[0]}%`, top: `${o.pruefen[1]}%` } },
      knopf(t("UI_PRUEFEN"), { klasse: "klein", dataset: { pruefen: id }, onclick: () => pruefeImBild(spiel, id, stellung, wurzel) })));
  }
  return wurzel;
}

// ---------- R4: Sicherungsfeld ----------

// Überhitzung (docs/04): Ohne Lüftung, aber sonst gültiger Schaltung läuft der Strom an und die Servertemperatur
// steigt sichtbar über 10 s; erst dann kommt R4_P1_HOT als Fehlversuch. Zeit über die Pausenuhr (Fenster-Hinweis).
const UEBERHITZUNG_MS = 10000;
const UEBERHITZUNG_TEST_MS = 2000;
const TEMP_START = 24;
const TEMP_ENDE = 92;
let ueberhitzung = null;

const temperatur = (u) => Math.round(TEMP_START + (TEMP_ENDE - TEMP_START) * Math.min(1, u.vergangen / u.dauer));

function zeigeTemperatur(u) {
  const el = document.querySelector(`[data-ueberhitzung="${u.id}"]`);
  if (!el) return false;
  const anteil = Math.min(1, u.vergangen / u.dauer);
  el.querySelector(".thermo-wert").textContent = `${temperatur(u)} °C`;
  el.querySelector(".thermo-balken i").style.width = `${anteil * 100}%`;
  el.querySelector(".thermo-balken").setAttribute("aria-valuenow", String(temperatur(u)));
  el.classList.toggle("kritisch", anteil >= 0.7);
  return true;
}

/** Bricht eine laufende Überhitzung ohne Meldung ab (Schalter geändert, Ansicht verlassen, Dialog geöffnet). */
function brichUeberhitzungAb() {
  if (!ueberhitzung) return;
  ueberhitzung.timer?.stopp();
  ueberhitzung = null;
}

function starteUeberhitzung(spiel, id, an) {
  brichUeberhitzungAb();
  const reduziert = Boolean(spiel.ui?.reduziert);
  const u = { id, an: [...an], vergangen: 0, dauer: spiel.testmodus ? UEBERHITZUNG_TEST_MS : UEBERHITZUNG_MS, schritt: reduziert ? 1000 : 100, timer: null };
  ueberhitzung = u;
  spiel.klang.effekt("klick");
  const weiter = () => {
    if (ueberhitzung !== u) return;
    // Ansicht verlassen oder Dialog darüber: sauber abbrechen, keine spätere Meldung.
    const szene = document.querySelector('[data-ebene="szene"]');
    const imBild = szene && !szene.hidden && spiel.z?.phase === "raum"
      && (spiel.aktuelleAnsicht()?.overlays ?? []).some((o) => o.typ === "schalter" && o.raetsel === id);
    if (offeneDialoge() > 0 || !imBild) {
      brichUeberhitzungAb();
      spiel.ui?.planeNeuzeichnen?.();
      return;
    }
    zeigeTemperatur(u);
    if (u.vergangen < u.dauer) {
      u.vergangen = Math.min(u.dauer, u.vergangen + u.schritt);
      u.timer = nachZeit(weiter, u.schritt);
      return;
    }
    if (spiel.beschaeftigt) { u.timer = nachZeit(weiter, 200); return; }
    ueberhitzung = null;
    const feld = document.querySelector(".schalter-feld");
    spiel.ui?.planeNeuzeichnen?.();
    pruefeImBild(spiel, id, u.an, feld ?? document.body);
  };
  u.timer = nachZeit(weiter, u.schritt);
  spiel.ui?.planeNeuzeichnen?.();
}

function thermometer(u) {
  const wert = temperatur(u);
  const anteil = Math.min(1, u.vergangen / u.dauer);
  return h("div", { class: `thermometer${anteil >= 0.7 ? " kritisch" : ""}`, dataset: { ueberhitzung: u.id }, role: "status" },
    h("small", { text: t("UI_STROM_AN") }),
    h("div", { class: "thermo-zeile" },
      h("span", { text: t("UI_SERVERTEMPERATUR") }),
      h("b", { class: "thermo-wert", text: `${wert} °C` })),
    h("div", {
      class: "thermo-balken", role: "progressbar", "aria-label": t("UI_SERVERTEMPERATUR"),
      "aria-valuemin": String(TEMP_START), "aria-valuemax": String(TEMP_ENDE), "aria-valuenow": String(wert),
    }, h("i", { style: { width: `${anteil * 100}%` } })));
}

function schalter(o, spiel) {
  const id = o.raetsel;
  const raetsel = daten.raetsel[id];
  const geloest = spiel.z.geloest[id];
  const an = geloest ? raetsel.loesung : (spiel.z.teil[id]?.an ?? []);
  const last = laststrom(raetsel, an);
  const heizt = ueberhitzung?.id === id ? ueberhitzung : null;
  const setze = (liste) => { brichUeberhitzungAb(); spiel.aendere((z) => { z.teil[id] = { an: liste }; }); };
  const [ax, ay, ab, ah] = o.anzeige;
  const [fx, fy, fb, fh] = o.feld;
  const anzeige = h("div", { class: `schalter-anzeige${last > raetsel.max ? " ueberlast" : ""}${heizt ? " heizt" : ""}`, style: prozent(ax, ay, ab, ah) },
    heizt ? thermometer(heizt) : [
      h("small", { text: t("UI_LAST") }),
      h("b", { text: `${last.toLocaleString("de-DE", { minimumFractionDigits: 1 })} / ${raetsel.max} ${t("UI_AMPERE")}` })]);
  const kreise = raetsel.kreise.map((k) => h("button", {
    type: "button", class: `kippschalter${an.includes(k.nr) ? " an" : ""}`, disabled: geloest,
    "aria-pressed": an.includes(k.nr) ? "true" : "false", dataset: { kreis: k.nr },
    onclick: () => {
      spiel.klang.effekt("klick");
      setze(an.includes(k.nr) ? an.filter((n) => n !== k.nr) : [...an, k.nr].sort((a, b) => a - b));
    },
  },
  h("span", { class: "nr", text: k.nr }),
  h("span", { class: "hebel", "aria-hidden": "true" }),
  h("span", { class: "name", text: t(k.name) }),
  h("span", { class: "ampere", text: `${k.ampere.toLocaleString("de-DE", { minimumFractionDigits: 1 })} ${t("UI_AMPERE")}` })));
  const feld = h("div", { class: "schalter-feld", style: prozent(fx, fy, fb, fh), role: "group", "aria-label": raetsel.titel }, ...kreise);
  const wurzel = h("div", { class: "schalter-overlay" }, anzeige, feld);
  if (!geloest) {
    wurzel.append(h("div", { class: "schalter-knoepfe", style: { left: `${fx}%`, top: `${fy + fh + 1}%`, width: `${fb}%` } },
      knopf(t("UI_ZURUECKSETZEN"), { klasse: "zweit klein", onclick: () => setze([]) }),
      knopf(t("UI_EINSCHALTEN"), {
        klasse: "klein", dataset: { pruefen: id }, disabled: Boolean(heizt),
        onclick: () => {
          if (spiel.beschaeftigt || ueberhitzung) return;
          // Gleiche Prüfreihenfolge wie immer; nur die Überhitzung meldet sich erst nach der Wartezeit.
          if (pruefe(raetsel, an).rueckmeldung === raetsel.regeln.ueberhitzt) starteUeberhitzung(spiel, id, an);
          else pruefeImBild(spiel, id, an, feld);
        },
      })));
  }
  return wurzel;
}

/** Prüfung für Rätsel, die direkt im Bild liegen (Rosette, Sicherungen). */
async function pruefeImBild(spiel, id, eingabe, element) {
  if (spiel.beschaeftigt) return;
  const ergebnis = spiel.pruefeEingabe(id, eingabe);
  if (!ergebnis.richtig) wackeln(element);
  if (ergebnis.rueckmeldung) spiel.sage([ergebnis.rueckmeldung]);
  await zeigeFeedback({ richtig: ergebnis.richtig, text: ergebnis.rueckmeldung ? t(ergebnis.rueckmeldung) : "" });
  spiel.klang.stoppe();
  if (ergebnis.richtig) await spiel.imBildGeloest(id);
}
