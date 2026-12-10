// Dokumentansicht: Papier, Tabellen, Pulskurve, markierbare Wörter, UV-Lampe und die Protokollmappe am Admin-PC.
import { daten, t, bildPfad } from "../daten.js";
import { h, knopf, svg, reiterMuster } from "./dom.js";
import { oeffneDialog } from "./dialog.js";
import { zeigeFeedback } from "./feedback.js";

/** Öffnet ein Dokument. Liefert die Folgeaktionen eines Aktionsknopfs oder null. */
export function zeigeDokument(spiel, id, { uv = false } = {}) {
  const dok = daten.dokumente[id];
  const dialog = oeffneDialog({ klasse: "dokument-dialog", titel: dok.titel, schliessenText: t("UI_SCHLIESSEN") });
  const brief = Object.entries(daten.raetsel).find(([, r]) => r.typ === "brief" && r.dokument === id);
  const zustand = { uv: uv && kannUv(spiel, dok), papierGesagt: false };

  const zeichne = () => {
    // Aktionen aus dem Dokument (z. B. „Mit Gegenstand vergleichen“) stehen nicht im Papier, sondern in der festen
    // Knopfzeile darunter: So sind sie ohne Scrollen erreichbar, und es gibt nur einen Scrollbereich (das Papier).
    const aktionen = [];
    const blatt = renderBlatt(dok, { spiel, beimWort: (schluessel, el) => wortGeklickt(schluessel, el), beiAktion: (a) => aktionen.push(a) });
    blatt.classList.toggle("uv-an", zustand.uv);
    blatt.classList.toggle("uv-leuchtet", zustand.uv && Boolean(dok.uv?.leuchtet));
    if (dok.papier_klick) {
      blatt.addEventListener("click", (e) => {
        if (e.target.closest(".wort, button") || zustand.uv || zustand.papierGesagt) return;
        zustand.papierGesagt = true;
        spiel.sage([dok.papier_klick]);
      });
    }
    const leiste = h("div", { class: "dokument-leiste aktionszeile" });
    if (dok.vorlesen) {
      leiste.append(knopf(t("UI_ANHOEREN"), { klasse: "zweit klein", icon: "lautsprecher", onclick: () => { spiel.klang.stoppe(); spiel.sage(dok.vorlesen); } }));
    }
    if (dok.uv && kannUv(spiel, dok)) {
      leiste.append(knopf(t(zustand.uv ? "UI_UV_AUS" : "UI_UV_ANLEGEN"), {
        klasse: "violett klein", dataset: { uv: id }, "aria-pressed": zustand.uv ? "true" : "false",
        onclick: () => schalteUv(!zustand.uv),
      }));
    }
    // Die erste Dokument-Aktion ist Primäraktion (gelb, rechts), weitere sind leiser.
    aktionen.forEach((aktion, i) => leiste.append(knopf(t(aktion.text), {
      klasse: i ? "zweit" : "primaer", dataset: { aktion: aktion.text }, onclick: () => dialog.schliessen({ aktionen: aktion.aktionen }),
    })));
    const kopf = brief && !spiel.z.geloest[brief[0]] ? aufgabenKopf(spiel, brief[1]) : null;
    dialog.inhalt.replaceChildren(...[kopf, h("div", { class: "dokument-rolle scrollbereich" }, blatt), leiste].filter(Boolean));
  };

  const pruefeBrief = async (flag) => {
    const geloest = await spiel.briefSchritt(flag);
    zeichne();
    if (!geloest) return;
    const zeile = daten.raetsel[geloest].richtig[0];
    spiel.klang.stoppe();
    spiel.sage([zeile]);
    await zeigeFeedback({ richtig: true, text: t(zeile) });
    spiel.klang.stoppe();
    dialog.schliessen(null);
  };

  const wortGeklickt = (schluessel, el) => {
    const wort = dok.woerter[schluessel];
    el.classList.add("markiert");
    spiel.klang.stoppe();
    spiel.sage([wort.text]);
    if (wort.setze) pruefeBrief(wort.setze);
  };

  const schalteUv = (an) => {
    zustand.uv = an;
    spiel.klang.effekt("klick");
    zeichne();
    if (!an) return;
    spiel.klang.stoppe();
    spiel.sage([dok.uv.text]);
    if (dok.uv.setze) pruefeBrief(dok.uv.setze);
  };

  zeichne();
  if (brief && !spiel.z.geloest[brief[0]] && brief[1].aufgabe) spiel.sageEinmal(brief[1].aufgabe);
  if (dok.vorlesen && !spiel.z.flags[`vorgelesen:${id}`]) {
    spiel.setze(`vorgelesen:${id}`);
    spiel.sage(dok.vorlesen);
  }
  if (zustand.uv) {
    spiel.sage([dok.uv.text]);
    if (dok.uv.setze) pruefeBrief(dok.uv.setze);
  }
  return dialog.ergebnis.then((wert) => {
    spiel.klang.stoppe();
    return wert;
  });
}

function kannUv(spiel, dok) {
  return Boolean(dok.uv) && spiel.z.inventar.includes("I_UVLAMPE");
}

function aufgabenKopf(spiel, raetsel) {
  const gefunden = raetsel.schritte.filter((s) => spiel.z.flags[s]).length;
  return h("div", { class: "aufgabe" },
    h("span", { text: t(raetsel.aufgabe) }),
    h("b", { class: "funde", text: `${t("UI_FUNDE")}: ${gefunden}/${raetsel.schritte.length}` }));
}

/** Baut das Papierblatt eines Dokuments. Auch von Fallakte und Mappe genutzt. */
function renderBlatt(dok, { spiel, beimWort, beiAktion } = {}) {
  const blatt = h("article", { class: `papier papier-${dok.papier}` });
  for (const block of dok.bloecke) {
    const [art, wert] = Object.entries(block)[0];
    const el = BLOECKE[art]?.(wert, { dok, spiel, beimWort, beiAktion });
    if (el) blatt.append(el);
  }
  return blatt;
}

/** Text mit Markierungen [[Wort|schluessel]] in Textknoten und anklickbare Wörter zerlegen. */
function mitWoertern(text, { dok, beimWort }) {
  const teile = [];
  const muster = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;
  let rest = 0;
  for (const treffer of text.matchAll(muster)) {
    teile.push(text.slice(rest, treffer.index));
    const [, wort, schluessel] = treffer;
    teile.push(beimWort && dok.woerter?.[schluessel]
      ? h("button", { type: "button", class: "wort", dataset: { wort: schluessel }, onclick: (e) => beimWort(schluessel, e.currentTarget) }, wort)
      : wort);
    rest = treffer.index + treffer[0].length;
  }
  teile.push(text.slice(rest));
  return teile;
}

const BLOECKE = {
  kopf: (text) => h("div", { class: "kopf", text }),
  p: (text, k) => h("p", {}, mitWoertern(text, k)),
  hand: (text, k) => h("div", { class: "hand" }, mitWoertern(text, k)),
  daten: (liste) => h("pre", { class: "daten", text: liste.join("\n") }),
  trenner: () => h("hr"),
  bild: (id) => h("img", { class: "dokument-bild", src: bildPfad(id), alt: "" }),
  tabelle: ({ kopf, zeilen }) => h("table", {},
    h("thead", {}, h("tr", {}, kopf.map((k) => h("th", { scope: "col", text: k })))),
    h("tbody", {}, zeilen.map((z) => h("tr", {}, z.map((zelle) => h("td", { text: zelle })))))),
  puls: (werte) => pulskurve(werte),
  // Aktionsblöcke werden nur gesammelt; die Knöpfe setzt zeigeDokument in die Knopfzeile unter dem Papier.
  aktion: (aktion, { spiel, beiAktion }) => {
    if (beiAktion && spiel?.erfuellt(aktion.wenn)) beiAktion(aktion);
    return null;
  },
};

function pulskurve(werte) {
  const breite = 560;
  const hoehe = 200;
  const rand = 34;
  const x = (i) => rand + (i * (breite - 2 * rand)) / (werte.length - 1);
  const y = (wert) => hoehe - rand - ((wert - 60) / 80) * (hoehe - 2 * rand);
  const punkte = werte.map(([, wert], i) => (wert === null ? null : [x(i), y(wert)])).filter(Boolean);
  return h("figure", { class: "pulskurve" }, svg("svg", { viewBox: `0 0 ${breite} ${hoehe}`, role: "img", "aria-label": "Herzfrequenz 21:50 bis 22:20" },
    svg("polyline", { points: punkte.map((p) => p.join(",")).join(" "), fill: "none", stroke: "currentColor", "stroke-width": "4", "stroke-linejoin": "round" }),
    ...punkte.map(([px, py]) => svg("circle", { cx: px, cy: py, r: "5" })),
    ...werte.map(([zeit, wert], i) => {
      const text = svg("text", { x: x(i), y: hoehe - 8, "text-anchor": "middle" });
      text.textContent = zeit;
      const beschriftung = svg("text", { x: x(i), y: wert === null ? hoehe - rand - 8 : y(wert) - 12, "text-anchor": "middle", class: "wert" });
      beschriftung.textContent = wert ?? "–";
      return svg("g", {}, text, beschriftung);
    })));
}

/**
 * Kurzer Reitername aus dem Dokumenttitel: „Zutrittsprotokoll vom Freitag“ → „Zutritt“, „WLAN-Protokoll vom Freitag“ → „WLAN“,
 * „Wächterprotokoll von B. Kowalski“ → „Wächter“. Abgeschnitten wird ab „vom“, „von“ oder einem Doppelpunkt.
 */
const kurzname = (titel) => titel.replace(/\s+(vom|von)\s.*$|\s*:.*$/, "").replace(/s?-?protokoll$/i, "");

/** Protokollmappe am Admin-PC: Reiter je Dokument, darunter Knöpfe zu den Auswertungen. */
export function zeigeMappe(spiel, mappe) {
  const dialog = oeffneDialog({ klasse: "mappe-dialog", titel: t(mappe.titel), schliessenText: t("UI_SCHLIESSEN") });
  let aktiv = mappe.dokumente[0];
  const zeichne = () => {
    spiel.setze(`gelesen:${aktiv}`);
    const reiter = h("div", { class: "reiter", role: "tablist" }, mappe.dokumente.map((id) => h("button", {
      type: "button", role: "tab", class: id === aktiv ? "an" : "", "aria-selected": id === aktiv ? "true" : "false",
      dataset: { reiter: id }, onclick: () => { aktiv = id; zeichne(); dialog.panel.querySelector(`[data-reiter="${id}"]`)?.focus(); },
    }, kurzname(daten.dokumente[id].titel))));
    const knoepfe = (mappe.knoepfe ?? []).filter((k) => spiel.erfuellt(k.wenn))
      // Nur die erste offene Auswertung ist Primäraktion, weitere sind leiser.
      .map((k, i) => knopf(t(k.text), { klasse: i ? "zweit" : "", dataset: { aktion: k.text }, onclick: () => dialog.schliessen({ aktionen: k.aktionen }) }));
    const panel = h("div", { class: "dokument-rolle scrollbereich", role: "tabpanel", "aria-label": daten.dokumente[aktiv].titel }, renderBlatt(daten.dokumente[aktiv], { spiel }));
    reiterMuster(reiter, panel);
    dialog.inhalt.replaceChildren(reiter, panel, h("div", { class: "dokument-leiste aktionszeile" }, knoepfe));
  };
  zeichne();
  return dialog.ergebnis;
}
