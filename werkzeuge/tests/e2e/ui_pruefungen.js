// Prüfungen, die im Browser laufen (page.evaluate). Jede Funktion ist in sich geschlossen und liefert eine Liste von Befunden.
// Genutzt von durchspielen.js (bei jedem Foto) und ui_fotos.js (bei jeder Ansicht).

/**
 * Textkontrast nach WCAG 2.x: ≥ 4,5:1, große Schrift (≥ 24 px oder ≥ 18,66 px fett) ≥ 3:1.
 * Geprüft wird jedes sichtbare Element mit eigenem Text auf der Bühne und im Fenster-Hinweis. Der Hintergrund wird aus den
 * Hintergrundfarben der Vorfahren zusammengesetzt, bis eine deckende Fläche erreicht ist.
 * Der Hintergrund gilt als unbekannt, wenn auf dem Weg dorthin ein Bild, ein Verlauf (auch als ::before/::after eines
 * Vorfahren), ein fremdes Element mit Bild oder Fläche unter dem Text (z. B. das Szenenbild unter der Spielleiste) oder
 * eine Deckkraft unter 0,99 liegt. Solche Texte misst pruefeKontrastPixel im Bildschirmfoto.
 * Aufruf ohne Argument: Befunde für Texte mit bekanntem Hintergrund.
 * Aufruf mit "markieren": markiert die Texte mit unbekanntem Hintergrund (data-pixel-nr) und liefert ihre Messdaten.
 * Ausgenommen: Text in Szenenbildern (Spielwelt), deaktivierte Bedienelemente und gerade inaktive Bereiche
 * (pointer-events: none zusammen mit verringerter Deckkraft), beides nach WCAG 1.4.3.
 */
export function pruefeKontraste(modus) {
  const parse = (farbe) => {
    const m = farbe.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { r, g, b, a };
  };
  const ueber = (oben, unten) => ({
    r: oben.r * oben.a + unten.r * (1 - oben.a), g: oben.g * oben.a + unten.g * (1 - oben.a), b: oben.b * oben.a + unten.b * (1 - oben.a), a: 1,
  });
  const lum = ({ r, g, b }) => {
    const k = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * k(r) + 0.7152 * k(g) + 0.0722 * k(b);
  };
  const verhaeltnis = (a, b) => { const [h, d] = [lum(a), lum(b)].sort((x, y) => y - x); return (h + 0.05) / (d + 0.05); };
  const pseudoBild = (e) => ["::before", "::after"].some((p) => { const ps = getComputedStyle(e, p); return ps.content !== "none" && ps.backgroundImage !== "none"; });
  const hintergrund = (el) => {
    const schichten = [];
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const s = getComputedStyle(e);
      const farbe = parse(s.backgroundColor);
      if (farbe && farbe.a > 0) schichten.push(farbe);
      if (farbe && farbe.a >= 0.99) break;
      if (s.backgroundImage !== "none" || pseudoBild(e)) return null;
      // Geschwister-Bilder unter dem Text (Hintergrundbild eines Bildschirms, Szenenbild): Hintergrund unbekannt.
      if (e.parentElement && [...e.parentElement.children].some((k) => k !== e && k.matches("img.hintergrund, img.szenenbild, img.sequenz-bild, img.gebaeude, .beweiswand"))) {
        if (!schichten.some((x) => x.a >= 0.99)) return null;
      }
    }
    if (!schichten.length || schichten.at(-1).a < 0.99) return null;
    return schichten.reverse().reduce((unten, oben) => ueber(oben, unten));
  };
  // Rechtecke der eigenen Textknoten (ohne Symbole und Kinder-Elemente)
  const textRechtecke = (el) => [...el.childNodes].filter((k) => k.nodeType === 3 && k.textContent.trim()).flatMap((k) => {
    const r = document.createRange();
    r.selectNodeContents(k);
    return [...r.getClientRects()].filter((q) => q.width > 1 && q.height > 1).map((q) => ({ x: q.left, y: q.top, w: q.width, h: q.height }));
  });
  // Malt ein Element etwas (Fläche, Bild, Verlauf)? Durchsichtige Ebenen-Container zählen nicht.
  const malt = (e) => {
    const s = getComputedStyle(e);
    const f = parse(s.backgroundColor);
    return ["IMG", "VIDEO", "CANVAS"].includes(e.tagName) || s.backgroundImage !== "none" || Boolean(f && f.a > 0);
  };
  // Lage des Texts: "verdeckt" (ein anderes Element liegt darüber, z. B. die Abdunklung eines Dialogs: Text ist inaktiv),
  // "fremd" (unter dem Text liegt ein fremdes Element mit Bild oder Fläche, bevor ein deckender Vorfahr kommt, z. B. das
  // Szenenbild unter der Spielleiste) oder "frei".
  const lage = (el, rechtecke) => {
    let fremd = false;
    const punkte = rechtecke.flatMap((q) => [[q.x + q.w / 2, q.y + q.h / 2], [q.x + 2, q.y + q.h / 2], [q.x + q.w - 2, q.y + q.h / 2]]);
    for (const [x, y] of punkte) {
      const stapel = document.elementsFromPoint(x, y);
      const i = stapel.findIndex((e) => e === el || el.contains(e));
      if (i < 0) continue;
      if (stapel.slice(0, i).some((e) => !el.contains(e) && !e.contains(el) && malt(e))) return "verdeckt";
      for (const e of stapel.slice(i + 1)) {
        if (e.contains(el)) {
          const f = parse(getComputedStyle(e).backgroundColor);
          if (f && f.a >= 0.99) break;
          continue;
        }
        if (malt(e)) { fremd = true; break; }
      }
    }
    return fremd ? "fremd" : "frei";
  };
  // Treffer-Test auch für Elemente mit pointer-events: none (Szenenbild, Spurenbalken)
  const zeiger = document.createElement("style");
  zeiger.textContent = "* { pointer-events: auto !important; }";
  document.head.append(zeiger);
  const befunde = [];
  const markiert = [];
  try {
    const wurzeln = [document.querySelector(".buehne"), document.querySelector("#zu-klein:not([hidden])")].filter(Boolean);
    for (const wurzel of wurzeln) {
      for (const el of wurzel.querySelectorAll("*")) {
        if (![...el.childNodes].some((k) => k.nodeType === 3 && k.textContent.trim())) continue;
        if (el.closest(".szene .overlay-text, .szene .overlay-symbol, [hidden], .unsichtbar, svg, option, .konfetti")) continue;
        if (el.closest("button:disabled, [aria-disabled='true'], select:disabled, input:disabled")) continue;
        if (getComputedStyle(el).clip === "rect(0px, 0px, 0px, 0px)" || el.closest(".hanne-dialog .dialog-kopf")) continue;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const s = getComputedStyle(el);
        if (s.visibility === "hidden") continue;
        let deckkraft = 1;
        let inaktiv = false;
        for (let e = el; e; e = e.parentElement) {
          const es = getComputedStyle(e);
          deckkraft *= Number(es.opacity);
          if (Number(es.opacity) < 0.99 && es.pointerEvents === "none") inaktiv = true;
        }
        if (deckkraft < 0.01 || inaktiv) continue;
        const vorne = parse(s.color);
        if (!vorne || vorne.a === 0) continue;
        const groesse = parseFloat(s.fontSize);
        const gross = groesse >= 24 || (groesse >= 18.66 && Number(s.fontWeight) >= 700);
        const soll = gross ? 3 : 4.5;
        const rechtecke = textRechtecke(el);
        if (!rechtecke.length) continue;
        const wo = lage(el, rechtecke);
        if (wo === "verdeckt") continue;
        const hinten = deckkraft < 0.99 || wo === "fremd" ? null : hintergrund(el);
        if (!hinten) {
          if (modus === "markieren") {
            el.dataset.pixelNr = String(markiert.length);
            markiert.push({ text: el.textContent.trim().slice(0, 30), klasse: el.className || el.tagName, farbe: { ...vorne, a: vorne.a * deckkraft }, soll, rechtecke });
          }
          continue;
        }
        if (modus === "markieren") continue;
        const wert = verhaeltnis(ueber(vorne, hinten), hinten);
        if (wert < soll) befunde.push(`„${el.textContent.trim().slice(0, 30)}“ (${el.className || el.tagName}) ${wert.toFixed(2)}:1 < ${soll}:1`);
      }
    }
    if (modus !== "markieren") return befunde;
    // Fortschrittsbalken: die leere Spur (Hintergrund von .balken) braucht als Grafik ≥ 3:1 gegen ihre Umgebung.
    const balken = [...document.querySelectorAll(".buehne .balken")].filter((b) => {
      if (!b.getClientRects().length || b.closest("[hidden]")) return false;
      const q = b.getBoundingClientRect();
      const oben = document.elementsFromPoint(q.left + q.width / 2, q.top + q.height / 2);
      const i = oben.indexOf(b);
      return i >= 0 && !oben.slice(0, i).some((e) => !b.contains(e) && malt(e));
    });
    const liste = balken.map((b, i) => {
      b.dataset.balkenNr = String(i);
      const q = b.getBoundingClientRect();
      return { text: "Balken-Spur", klasse: b.parentElement?.className ?? "", farbe: parse(getComputedStyle(b).backgroundColor), soll: 3, rechtecke: [{ x: q.left, y: q.top, w: q.width, h: q.height }] };
    });
    return { texte: markiert, balken: liste };
  } finally {
    zeiger.remove();
  }
}

/**
 * Pixelmessung für Texte und Balken mit unbekanntem Hintergrund (läuft in Node, braucht die Playwright-Seite).
 * Texte werden durchsichtig gestellt, Balken ausgeblendet; im Bildschirmfoto wird jedes Pixel unter dem Text bzw. Balken
 * mit der darüber gemischten Text- bzw. Spurfarbe verglichen. Maßgeblich ist das 5-%-Quantil (die schlechtesten 5 %
 * der Pixel, robust gegen Kantenglättung); dazu wird der schlechteste Pixel mit ausgegeben.
 */
export async function pruefeKontrastPixel(page) {
  const { texte, balken } = await page.evaluate(pruefeKontraste, "markieren");
  if (!texte.length && !balken.length) return [];
  // Ausblenden über Inline-Stile mit !important: Das schlägt jede Regel der Stylesheets.
  await page.evaluate(() => {
    const setze = (el, werte) => {
      el.dataset.pixelStil = el.getAttribute("style") ?? "";
      for (const [k, v] of Object.entries(werte)) el.style.setProperty(k, v, "important");
    };
    document.querySelectorAll("[data-pixel-nr], [data-pixel-nr] *").forEach((el) => setze(el, { color: "transparent", "-webkit-text-fill-color": "transparent", "text-shadow": "none" }));
    document.querySelectorAll("[data-balken-nr]").forEach((el) => setze(el, { visibility: "hidden" }));
  });
  await page.waitForTimeout(50);
  const bild = (await page.screenshot()).toString("base64");
  const befunde = await page.evaluate(async ([png, messungen]) => {
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const massstab = img.width / window.innerWidth;
    const lum = (r, gg, b) => {
      const k = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
      return 0.2126 * k(r) + 0.7152 * k(gg) + 0.0722 * k(b);
    };
    const aus = [];
    for (const m of messungen) {
      const werte = [];
      for (const q of m.rechtecke) {
        const x0 = Math.max(0, Math.floor(q.x * massstab)); const y0 = Math.max(0, Math.floor(q.y * massstab));
        const w = Math.min(img.width - x0, Math.ceil(q.w * massstab)); const h = Math.min(img.height - y0, Math.ceil(q.h * massstab));
        if (w < 1 || h < 1) continue;
        const d = g.getImageData(x0, y0, w, h).data;
        for (let i = 0; i < d.length; i += 4) {
          const [r, gg, b] = [d[i], d[i + 1], d[i + 2]];
          const a = m.farbe.a;
          const v = lum(m.farbe.r * a + r * (1 - a), m.farbe.g * a + gg * (1 - a), m.farbe.b * a + b * (1 - a));
          const u = lum(r, gg, b);
          werte.push((Math.max(u, v) + 0.05) / (Math.min(u, v) + 0.05));
        }
      }
      if (!werte.length) continue;
      werte.sort((x, y) => x - y);
      const quantil = werte[Math.floor(werte.length * 0.05)];
      if (quantil < m.soll) aus.push(`„${m.text}“ (${m.klasse}) Pixelmessung ${quantil.toFixed(2)}:1 (schlechtester Pixel ${werte[0].toFixed(2)}:1) < ${m.soll}:1`);
    }
    return aus;
  }, [bild, [...texte, ...balken]]);
  await page.evaluate(() => {
    document.querySelectorAll("[data-pixel-stil]").forEach((el) => {
      if (el.dataset.pixelStil) el.setAttribute("style", el.dataset.pixelStil); else el.removeAttribute("style");
      delete el.dataset.pixelStil;
    });
    document.querySelectorAll("[data-pixel-nr]").forEach((el) => delete el.dataset.pixelNr);
    document.querySelectorAll("[data-balken-nr]").forEach((el) => delete el.dataset.balkenNr);
  });
  return befunde;
}

/**
 * Überlauf: kein Bedienelement oder Text der Oberfläche ragt aus der Bühne, und kein Element mit abgeschnittenem Inhalt
 * (overflow hidden/clip) verliert Text in der Breite. Szenenbilder und ihre Überlagerungen prüft ansichten_fotos.js.
 */
export function pruefeUeberlauf() {
  const buehne = document.querySelector(".buehne").getBoundingClientRect();
  const befunde = [];
  const name = (el) => `${el.tagName.toLowerCase()}.${[...el.classList].join(".")} „${el.textContent.trim().slice(0, 24)}“`;
  // Nächster Vorfahr, der wirklich scrollt oder abschneidet. Ein .scrollbereich ohne eigenes Scrollen (niedriges Telefon:
  // Aufgabe und Papier scrollen zusammen im Dialoginhalt) zählt nicht; dann gilt der Bereich darüber.
  const scrollVorfahr = (e) => {
    let s = e?.closest(".dialog-inhalt, .scrollbereich, .karten");
    while (s && getComputedStyle(s).overflowY === "visible") s = s.parentElement?.closest(".dialog-inhalt, .scrollbereich, .karten");
    return s ?? null;
  };
  for (const el of document.querySelectorAll(".buehne button, .buehne h1, .buehne h2, .buehne h3, .buehne p, .buehne .feld, .buehne .knoten .name, .buehne .dialog-inhalt, .buehne .dialog-inhalt > *")) {
    if (el.closest(".szene, [hidden], .feedback:not(.offen), .konfetti") || el.offsetParent === null) continue;
    const s = getComputedStyle(el);
    if (s.visibility === "hidden" || Number(s.opacity) === 0) continue;
    const r = el.getBoundingClientRect();
    // nur für Screenreader: .unsichtbar oder dasselbe Muster (1 px, clip auf 0)
    if (r.width <= 2 || el.closest(".unsichtbar") || getComputedStyle(el).clip === "rect(0px, 0px, 0px, 0px)") continue;
    // Inhalt in Scrollbereichen darf außerhalb des Sichtfelds liegen (waagerecht: z. B. Unterlagen auf dem Telefon).
    let senkrechtGescrollt = false;
    if (scrollVorfahr(el.parentElement)) {
      const sb = scrollVorfahr(el.parentElement).getBoundingClientRect();
      if (r.bottom < sb.top || r.top > sb.bottom) continue;
      // Teilweise weggescrollt (Telefon: Sheet scrollt): senkrecht zählt nur der Scrollbereich selbst
      senkrechtGescrollt = r.top < sb.top - 0.5 || r.bottom > sb.bottom + 0.5;
    }
    if (el.parentElement?.closest(".waagerecht-scroll")) {
      const sb = el.parentElement.closest(".waagerecht-scroll").getBoundingClientRect();
      if (r.right <= sb.left + 1 || r.left >= sb.right - 1) continue;
      if (r.left < sb.left - 0.5 || r.right > sb.right + 0.5) continue; // angeschnitten am Rand des Wischbereichs
    }
    const tol = 0.5;
    if (r.left < buehne.left - tol || r.right > buehne.right + tol || (!senkrechtGescrollt && (r.top < buehne.top - tol || r.bottom > buehne.bottom + tol))) befunde.push(`${name(el)} ragt aus der Bühne`);
    // Ausnahmen: Namen, die bewusst mit Auslassungspunkten gekürzt sind (Breiten in wirksamen Pixeln).
    // a) Raumname in der Spielleiste (Feedback 101, 115): nur lange Namen (ungekürzt über 170 px, z. B.
    //    „Restaurierungswerkstatt“), und mindestens 110 px bleiben zu lesen. Kurze Namen wie „Konrads Büro“ müssen ganz
    //    dastehen. Der ganze Name steht im Raumziel, das ein Tipp auf den Namen zeigt.
    // b) Unterlagen in der Knopfzeile am Telefon (Feedback 107): mindestens 64 px des Namens bleiben zu lesen.
    const ellipse = s.textOverflow === "ellipsis" && s.whiteSpace === "nowrap";
    const massstab = el.offsetWidth ? r.width / el.offsetWidth : 1;
    const gekuerzterRaumname = el.matches(".hud .raumname") && ellipse && s.display === "block" && r.width >= 110 && el.scrollWidth * massstab > 170;
    const gekuerzteUnterlage = el.matches(".format-kompakt .raetsel-leiste .unterlagen .knopf span") && ellipse && r.width >= 64;
    if (["hidden", "clip"].includes(s.overflowX) && el.scrollWidth > el.clientWidth + 1 && !gekuerzterRaumname && !gekuerzteUnterlage) befunde.push(`${name(el)} schneidet Text ab`);
    // Knopftexte brechen nicht um (z. B. NOCH EINMAL SPIELEN bei großer Schrift): eigene Textknoten auf einer Zeile.
    if (el.matches(".knopf")) {
      const zeilenOben = new Set([...el.childNodes].filter((k) => k.nodeType === 3 && k.textContent.trim()).flatMap((k) => {
        const rg = document.createRange();
        rg.selectNodeContents(k);
        return [...rg.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top / 4));
      }));
      if (zeilenOben.size > 1) befunde.push(`${name(el)} bricht auf ${zeilenOben.size} Zeilen um`);
    }
    // Vertikal: Ein Element mit overflow hidden/clip (z. B. ein Dialoginhalt mit festem Scrollbereich) darf unten nichts verlieren.
    if (["hidden", "clip"].includes(s.overflowY) && el.scrollHeight > el.clientHeight + 1) befunde.push(`${name(el)} schneidet Inhalt unten ab`);
  }
  return befunde;
}

/** Fallpfad: Knoten, Namensschilder, Sterne, Etagen-Schilder und Statuskarte dürfen sich nicht überdecken (Befund 52). */
export function pruefeFallpfad() {
  const teile = [...document.querySelectorAll(".fallpfad .knoten, .fallpfad .knoten .name, .fallpfad .knoten .sterne, .fallpfad .etage, .fallpfad .status-karte")]
    .filter((el) => el.getClientRects().length)
    .map((el) => ({ el, r: el.getBoundingClientRect() }));
  const befunde = [];
  const kurz = (el) => `${[...el.classList].join(".")} ${el.closest(".knoten")?.dataset.knoten ?? el.textContent.trim().slice(0, 12)}`;
  for (let i = 0; i < teile.length; i += 1) {
    for (let j = i + 1; j < teile.length; j += 1) {
      const a = teile[i];
      const b = teile[j];
      // Ein Knoten und sein eigenes Schild bzw. seine Sterne gehören zusammen.
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (x > 0.5 && y > 0.5) befunde.push(`Überdeckung: ${kurz(a.el)} ↔ ${kurz(b.el)} (${x.toFixed(0)}×${y.toFixed(0)} px)`);
    }
  }
  return befunde;
}

/**
 * Überlappung von Texten (Textknoten-Rechtecke, auch die Marke „Nach unten scrollen“). Geprüft wird innerhalb jeder
 * Gruppe: oberster Dialog, Spielleiste, Startbildschirm, Statuskarte des Fallpfads, Raum gelöst, Bericht,
 * Rückmeldungsband. Untertitel und Meldungen schweben über allem und werden zusätzlich gegen alle anderen Gruppen
 * geprüft (außer dem Rückmeldungsband, das sie bewusst ersetzt). Inhalt in Scrollbereichen zählt nur, soweit er sichtbar ist.
 */
export function pruefeTextUeberlappung() {
  // Gruppen getrennt: Ein Dialog darf über der Spielleiste liegen (sie ist dann abgedunkelt und inaktiv).
  const SCHWEBEND = new Set(["untertitel", "toasts"]);
  const gruppen = [
    ["dialog", ".dialog-huelle:last-child .dialog"], ["hud", ".hud"], ["start", ".start-inhalt"], ["status", ".status-karte"],
    ["abschluss", ".abschluss-karte"], ["bericht", ".bericht"], ["feedback", ".feedback.offen"],
    ["untertitel", ".untertitel"], ["toasts", ".toasts"],
  ];
  const wurzeln = gruppen.map(([name, sel]) => { const el = document.querySelector(sel); if (el) el.dataset.ueberlappGruppe = name; return el; }).filter(Boolean);
  const teile = [];
  // Ein Sheet (Telefon: Dialog über die ganze Bühne) verdeckt Spielleiste und Bildschirm darunter vollständig. Text, der
  // ganz unter dem deckenden Dialog liegt, ist nicht zu sehen und kann den Untertitel darüber nicht überlagern.
  const oben = document.querySelector(".dialog-huelle:last-child .dialog");
  const deckend = oben && !/rgba\(.*, 0(\.\d+)?\)$|transparent/.test(getComputedStyle(oben).backgroundColor) ? oben.getBoundingClientRect() : null;
  const DARUNTER = new Set(["hud", "start", "status", "abschluss", "bericht"]); // Ebenen unter den Dialogen
  const verdeckt = (wurzel, q) => deckend && DARUNTER.has(wurzel.dataset.ueberlappGruppe) && !wurzel.contains(oben)
    && q.left >= deckend.left && q.right <= deckend.right && q.top >= deckend.top && q.bottom <= deckend.bottom;
  for (const wurzel of wurzeln) {
    for (const el of wurzel.querySelectorAll("*")) {
      if (!el.getClientRects().length || el.closest("[hidden], .unsichtbar, svg, option, select")) continue;
      const s = getComputedStyle(el);
      if (s.visibility === "hidden" || Number(s.opacity) === 0 || s.clip === "rect(0px, 0px, 0px, 0px)" || el.closest(".hanne-dialog .dialog-kopf")) continue;
      // sichtbarer Ausschnitt: Schnitt mit allen scrollenden oder abschneidenden Vorfahren und mit dem Element selbst
      // (mit Auslassungspunkten gekürzte Namen: Der Text ist länger als das, was zu sehen ist)
      let sicht = { l: -1e9, t: -1e9, r: 1e9, b: 1e9 };
      for (let e = el; e && e !== document.body; e = e.parentElement) {
        const es = getComputedStyle(e);
        if (es.overflowY !== "visible" || es.overflowX !== "visible") {
          const q = e.getBoundingClientRect();
          // Feste (sticky) Knopfleiste im Scrollbereich (Telefon): Inhalt darunter ist verdeckt, nicht überlappend
          let unten = q.bottom;
          for (const leiste of e.querySelectorAll(".raetsel-leiste, .dokument-leiste")) {
            if (!leiste.contains(el) && getComputedStyle(leiste).position === "sticky") unten = Math.min(unten, leiste.getBoundingClientRect().top);
          }
          sicht = { l: Math.max(sicht.l, q.left), t: Math.max(sicht.t, q.top), r: Math.min(sicht.r, q.right), b: Math.min(sicht.b, unten) };
        }
      }
      for (const k of el.childNodes) {
        if (k.nodeType !== 3 || !k.textContent.trim()) continue;
        const r = document.createRange();
        r.selectNodeContents(k);
        for (const q of r.getClientRects()) {
          const l = Math.max(q.left, sicht.l); const t = Math.max(q.top, sicht.t); const rr = Math.min(q.right, sicht.r); const b = Math.min(q.bottom, sicht.b);
          if (rr - l > 1 && b - t > 1 && !verdeckt(wurzel, q)) teile.push({ el, wurzel: wurzel.dataset.ueberlappGruppe, l, t, r: rr, b, text: k.textContent.trim().slice(0, 20) });
        }
      }
    }
  }
  const befunde = new Set();
  for (let i = 0; i < teile.length; i += 1) {
    for (let j = i + 1; j < teile.length; j += 1) {
      const a = teile[i]; const b = teile[j];
      if (a.el === b.el) continue;
      const kreuz = a.wurzel !== b.wurzel;
      if (kreuz && !((SCHWEBEND.has(a.wurzel) || SCHWEBEND.has(b.wurzel)) && a.wurzel !== "feedback" && b.wurzel !== "feedback")) continue;
      // Kantenglättung und Schriftraum über der Zeilenhöhe (enge Zeilen): erst ab 3 px bzw. 30 % der kleineren Texthöhe
      const x = Math.min(a.r, b.r) - Math.max(a.l, b.l);
      const y = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      if (x > 3 && y > Math.max(3, 0.3 * Math.min(a.b - a.t, b.b - b.t))) befunde.add(`Text überlappt: „${a.text}“ ↔ „${b.text}“ (${x.toFixed(0)}×${y.toFixed(0)} px)`);
    }
  }
  wurzeln.forEach((w) => delete w.dataset.ueberlappGruppe);
  return [...befunde];
}

/**
 * Dokumente und Admin-PC (oberster Dialog, einmal je Dialog): genau ein Scrollbereich, keine Knöpfe im Papier, und jeder
 * Knopf der festen Knopfzeile (darunter die Primäraktion des Dokuments) ist ohne Scrollen klickbar.
 */
export function pruefeDokumentDialog() {
  const dialog = document.querySelector(".dialog-huelle:last-child .dialog");
  if (!dialog) return [];
  const name = dialog.querySelector(".dialog-titel")?.textContent ?? "?";
  // Per Tastatur lesbar (jeder Dialog, auch Fallakte, Spurenliste, Admin-PC; bei jedem Aufruf, weil Reiter den Inhalt
  // tauschen): Ein überlaufender Scrollbereich ist selbst fokussierbar (tabindex ≥ 0) oder enthält fokussierbare Elemente.
  const lesefehler = [dialog, ...dialog.querySelectorAll("*")].filter((el) => {
    const o = getComputedStyle(el).overflowY;
    if (!((o === "auto" || o === "scroll") && el.scrollHeight > el.clientHeight + 1)) return false;
    const fokussierbar = (e) => e.tabIndex >= 0 && !e.disabled && e.getClientRects().length && !e.closest("[hidden], [inert]");
    return !fokussierbar(el) && ![...el.querySelectorAll("button, input, select, textarea, a[href], [tabindex]")].some(fokussierbar);
  }).map((el) => `Dialog „${name}“: Scrollbereich ${el.tagName.toLowerCase()}.${[...el.classList].join(".")} ist per Tastatur nicht erreichbar (kein tabindex, nichts Fokussierbares)`);
  // Ein fokussierbarer Scrollbereich braucht Rolle und zugänglichen Namen (Screenreader sagt sonst nur „Gruppe“ oder nichts).
  for (const el of [dialog, ...dialog.querySelectorAll("[tabindex]")]) {
    const o = getComputedStyle(el).overflowY;
    if (el.tabIndex < 0 || !(o === "auto" || o === "scroll") || el.matches("button, input, select, textarea, a[href]")) continue;
    const benannt = (el.getAttribute("aria-label") ?? "").trim()
      || (el.getAttribute("aria-labelledby") ?? "").split(/\s+/).map((id) => document.getElementById(id)?.textContent.trim() ?? "").join("").trim();
    const art = `${el.tagName.toLowerCase()}.${[...el.classList].join(".")}`;
    if (!el.getAttribute("role")) lesefehler.push(`Dialog „${name}“: fokussierbarer Scrollbereich ${art} ohne Rolle`);
    if (!benannt) lesefehler.push(`Dialog „${name}“: fokussierbarer Scrollbereich ${art} ohne zugänglichen Namen`);
  }
  if (!dialog.matches(".dokument-dialog, .mappe-dialog") || dialog.dataset.dokGeprueft) return lesefehler;
  dialog.dataset.dokGeprueft = "1";
  const fehler = [...lesefehler];
  const scrollend = [dialog, ...dialog.querySelectorAll("*")].filter((el) => {
    const o = getComputedStyle(el).overflowY;
    return (o === "auto" || o === "scroll") && el.scrollHeight > el.clientHeight + 1;
  });
  if (scrollend.length > 1) fehler.push(`Dokument „${name}“: ${scrollend.length} verschachtelte Scrollbereiche`);
  for (const el of dialog.querySelectorAll(".dokument-leiste .knopf")) {
    const r = el.getBoundingClientRect();
    const treffer = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!(treffer === el || el.contains(treffer))) fehler.push(`Dokument „${name}“: Knopf „${el.textContent.trim()}“ nicht ohne Scrollen klickbar`);
  }
  if (dialog.querySelector(".papier .knopf")) fehler.push(`Dokument „${name}“: Aktionsknopf steht im Papier statt in der Knopfzeile`);
  return fehler;
}

/**
 * Rätsel-Panels (oberster Dialog) passen ohne Scrollen: Weder der Inhalt noch der Dialog selbst läuft über, und jedes
 * Bedienelement (PRÜFEN, Eingaben, Tasten, Unterlagen) ist an seiner Mitte wirklich anklickbar (Treffertest wie in
 * pruefePanel) und nicht unsichtbar. So fällt auch ein von overflow: hidden abgeschnittenes PRÜFEN auf.
 */
export function pruefeRaetselOhneScrollen() {
  const dialog = document.querySelector(".dialog-huelle:last-child .dialog");
  // Liegt das Rückmeldungsband darüber, ist das Panel gerade nicht bedienbar (das Band ist die oberste Ebene).
  if (!dialog?.matches(".raetsel-dialog, .konfrontation-dialog") || document.querySelector(".feedback.offen")) return [];
  const name = dialog.querySelector(".dialog-titel")?.textContent ?? "?";
  const befunde = [];
  const bereich = dialog.querySelector(".dialog-inhalt");
  // Hochformat (Feedback 118): Bild und Körper stehen untereinander, beide über die volle Breite des Inhalts.
  const koerper = bereich.querySelector(":scope > .raetsel-koerper");
  if (koerper && document.documentElement.classList.contains("format-hoch")) {
    const s = getComputedStyle(bereich);
    const frei = bereich.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
    if (koerper.offsetWidth < frei - 2) befunde.push(`Panel „${name}“: Inhalt nur ${koerper.offsetWidth} von ${Math.round(frei)} px breit (steht links)`);
  }
  // Telefon quer (.format-kompakt): Das Panel ist ein Vollbild-Sheet; sein Inhalt darf scrollen, wenn die Knopfleiste
  // fest unten steht (sticky). Dann gilt: PRÜFEN ohne Scrollen sichtbar und antippbar, jedes Bedienelement nach
  // Hineinscrollen antippbar und nicht von der Leiste verdeckt.
  if (document.documentElement.classList.contains("format-kompakt") && bereich.scrollHeight > bereich.clientHeight + 1) {
    const leiste = dialog.querySelector(".raetsel-leiste, .konfrontation .aktionen, .beweisstapel");
    // Sehr niedrige Telefone (Feedback 96): PRÜFEN steht fest im Kopf des Sheets (absolut am Dialog, außerhalb des
    // Scrollbereichs), die Unterlagen kleben als Spalte rechts. Das gilt wie eine feste Knopfleiste.
    const pruefOben = dialog.querySelector("[data-pruefen]");
    const imKopf = Boolean(pruefOben) && getComputedStyle(pruefOben).position === "absolute" && pruefOben.offsetParent === dialog
      && pruefOben.getBoundingClientRect().bottom <= bereich.getBoundingClientRect().top + 1;
    if (!imKopf && (!leiste || !["sticky", "fixed"].includes(getComputedStyle(leiste).position) && !leiste.closest(".beweisstapel"))) {
      befunde.push(`Panel „${name}“ scrollt (${bereich.scrollHeight - bereich.clientHeight} px) ohne feste Knopfleiste`);
    }
    if (imKopf) {
      // PRÜFEN liegt ganz im Sheet, über keinem anderen Knopf des Kopfs und nicht über dem Titel
      const rp = pruefOben.getBoundingClientRect();
      const rd = dialog.getBoundingClientRect();
      if (rp.left < rd.left - 0.5 || rp.right > rd.right + 0.5 || rp.top < rd.top - 0.5) befunde.push(`Panel „${name}“: PRÜFEN im Kopf ragt aus dem Sheet`);
      const schneidet = (q) => Math.min(rp.right, q.right) - Math.max(rp.left, q.left) > 0.5 && Math.min(rp.bottom, q.bottom) - Math.max(rp.top, q.top) > 0.5;
      for (const k of dialog.querySelectorAll(".dialog-kopf button")) if (schneidet(k.getBoundingClientRect())) befunde.push(`Panel „${name}“: PRÜFEN im Kopf liegt über „${(k.getAttribute("aria-label") ?? k.textContent).trim()}“`);
      const titel = dialog.querySelector(".dialog-titel");
      if (titel) {
        const rg = document.createRange();
        rg.selectNodeContents(titel);
        if ([...rg.getClientRects()].some(schneidet)) befunde.push(`Panel „${name}“: PRÜFEN im Kopf liegt über dem Titel`);
      }
      // Die Unterlagen-Spalte bleibt beim Scrollen stehen und ragt nicht unten aus dem Scrollbereich
      const spalte = dialog.querySelector(".unterlagen");
      if (spalte?.children.length) {
        const vorher = bereich.scrollTop;
        const oben0 = spalte.getBoundingClientRect().top;
        bereich.scrollTop = bereich.scrollHeight;
        const rs = spalte.getBoundingClientRect();
        if (Math.abs(rs.top - oben0) > 1.5) befunde.push(`Panel „${name}“: Unterlagen-Spalte wandert beim Scrollen (${(rs.top - oben0).toFixed(1)} px)`);
        if (rs.bottom > bereich.getBoundingClientRect().bottom + 0.5) befunde.push(`Panel „${name}“: Unterlagen-Spalte ragt ${(rs.bottom - bereich.getBoundingClientRect().bottom).toFixed(1)} px unten aus dem Scrollbereich`);
        bereich.scrollTop = vorher;
      }
    }
    const start = bereich.scrollTop;
    // Hineinscrollen nur in den Scrollbereichen des Panels (scrollIntoView würde auch Vorfahren wie die Bühne verschieben)
    const wische = [...dialog.querySelectorAll(".waagerecht-scroll")].map((w) => [w, w.scrollLeft]);
    const zeige = (el) => {
      const w = el.parentElement?.closest(".waagerecht-scroll");
      if (w) { const a = w.getBoundingClientRect(); const r = el.getBoundingClientRect(); w.scrollLeft += r.left - a.left - (a.width - r.width) / 2; }
      const a = bereich.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      bereich.scrollTop += r.top - a.top - (a.height - r.height) / 2;
    };
    // Tastenfelder (Feedback 82): Jede Taste steht ohne Scrollen ganz im Bild über der festen Leiste und ist antippbar.
    const rb = bereich.getBoundingClientRect();
    const feste = [...dialog.querySelectorAll(".raetsel-leiste")].filter((l) => getComputedStyle(l).position === "sticky");
    const leisteOben = Math.min(rb.bottom, ...feste.flatMap((l) => [l.getBoundingClientRect().top, ...[...l.querySelectorAll("button")].map((k) => k.getBoundingClientRect().top)]));
    for (const el of dialog.querySelectorAll(".taste")) {
      if (el.closest("[hidden]") || !el.getClientRects().length) continue;
      const r = el.getBoundingClientRect();
      const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (r.top < rb.top - 1 || r.bottom > leisteOben + 1 || !(t === el || el.contains(t))) {
        befunde.push(`Panel „${name}“: Taste ${el.dataset.taste ?? el.textContent.trim()} ohne Scrollen nicht antippbar`);
      }
    }
    const pruef = dialog.querySelector("[data-pruefen], [data-vorlegen]");
    if (pruef) {
      const r = pruef.getBoundingClientRect();
      const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const rb = imKopf ? dialog.getBoundingClientRect() : bereich.getBoundingClientRect();
      if (!(t === pruef || pruef.contains(t)) || r.bottom > rb.bottom + 1 || r.top < rb.top - 1) befunde.push(`Panel „${name}“: PRÜFEN ohne Scrollen nicht antippbar`);
    }
    for (const el of dialog.querySelectorAll("button, input, select")) {
      if (el.closest("[hidden], .dialog-kopf") || !el.getClientRects().length) continue;
      if (el.closest(".karten") && el.closest(".karten").scrollHeight > el.closest(".karten").clientHeight + 1) continue;
      zeige(el);
      const r = el.getBoundingClientRect();
      const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const beschreibung = Object.entries(el.dataset).map(([k, v]) => `${k}=${v}`).join(",") || el.textContent.trim().slice(0, 20) || el.tagName;
      if (!(t === el || el.contains(t) || (el.matches("input") && t?.closest("label")?.contains(el)))) befunde.push(`Panel „${name}“: ${beschreibung} auch nach Scrollen nicht antippbar`);
    }
    bereich.scrollTop = start;
    for (const [w, x] of wische) w.scrollLeft = x;
    return befunde;
  }
  if (bereich.scrollHeight > bereich.clientHeight + 1) befunde.push(`Panel „${name}“ muss gescrollt werden (${bereich.scrollHeight - bereich.clientHeight} px)`);
  if (dialog.scrollHeight > dialog.clientHeight + 1) befunde.push(`Panel „${name}“: Dialog läuft über (${dialog.scrollHeight - dialog.clientHeight} px)`);
  const rahmen = dialog.getBoundingClientRect();
  const wischStart = [...dialog.querySelectorAll(".waagerecht-scroll")].map((w) => [w, w.scrollLeft]);
  for (const el of dialog.querySelectorAll("button, input, select")) {
    if (el.closest("[hidden], .dialog-kopf") || !el.getClientRects().length) continue;
    // Ausnahme: Elemente in einem eigenen Scrollbereich des Panels (Beweiskarten der Konfrontation) dürfen darunter liegen.
    if (el.closest(".karten") && el.closest(".karten").scrollHeight > el.closest(".karten").clientHeight + 1) continue;
    // Seitlich wischbarer Streifen (Unterlagen am Telefon): erst hineinwischen
    const w = el.parentElement?.closest(".waagerecht-scroll");
    if (w) { const a = w.getBoundingClientRect(); const q = el.getBoundingClientRect(); w.scrollLeft += q.left - a.left - (a.width - q.width) / 2; }
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const treffer = document.elementFromPoint(x, y);
    const innen = x > rahmen.left && x < rahmen.right && y > rahmen.top && y < rahmen.bottom;
    const beschreibung = Object.entries(el.dataset).map(([k, v]) => `${k}=${v}`).join(",") || el.textContent.trim().slice(0, 20) || el.tagName;
    if (!innen || !(treffer === el || el.contains(treffer) || (el.matches("input") && treffer?.closest("label")?.contains(el)))) {
      befunde.push(`Panel „${name}“: ${beschreibung} nicht anklickbar`);
    }
  }
  for (const [w, x] of wischStart) w.scrollLeft = x;
  return befunde;
}

/**
 * Primäraktion sichtbar: In der obersten Ebene (Rückmeldungsband, sonst oberster Dialog, sonst die ganze Bühne) ist jede
 * Primäraktion sichtbar (Deckkraft über alle Vorfahren ≥ 0,5, visibility) und an ihrer Mitte anklickbar.
 */
export function pruefePrimaeraktion() {
  const PRIMAER = "[data-pruefen], .dokument-leiste .primaer, [data-weiter], [data-feedback], [data-start], [data-bericht], [data-vorlegen], .mappe-dialog .dokument-leiste .knopf:not(.zweit)";
  const ebene = document.querySelector(".feedback.offen") ?? document.querySelector(".dialog-huelle:last-child .dialog") ?? document.querySelector(".buehne");
  const befunde = [];
  for (const el of ebene.querySelectorAll(PRIMAER)) {
    if (el.closest("[hidden]") || !el.getClientRects().length) continue;
    let deckkraft = 1;
    for (let e = el; e; e = e.parentElement) deckkraft *= Number(getComputedStyle(e).opacity);
    const r = el.getBoundingClientRect();
    const treffer = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    const name = `„${el.textContent.trim().slice(0, 24)}“`;
    if (deckkraft < 0.5 || getComputedStyle(el).visibility === "hidden") befunde.push(`Primäraktion ${name} unsichtbar (Deckkraft ${deckkraft.toFixed(2)})`);
    else if (!(treffer === el || el.contains(treffer))) befunde.push(`Primäraktion ${name} nicht anklickbar`);
  }
  return befunde;
}

/**
 * Große Schrift wirkt: Mit .text-gross sind Aufgabe, Dialogtitel, Knöpfe und Tasten mindestens 1,15× so groß wie ohne
 * (gemessen durch kurzes Entfernen der Klasse). Ohne große Schrift keine Befunde.
 */
export function pruefeGrosseSchrift() {
  if (!document.body.classList.contains("text-gross")) return [];
  const els = [...document.querySelectorAll(".buehne .aufgabe, .buehne .dialog-titel, .buehne .knopf, .buehne .taste")].filter((el) => el.getClientRects().length || el.closest(".hanne-dialog"));
  if (!els.length) return [];
  const gross = els.map((el) => parseFloat(getComputedStyle(el).fontSize));
  document.body.classList.remove("text-gross");
  const normal = els.map((el) => parseFloat(getComputedStyle(el).fontSize));
  document.body.classList.add("text-gross");
  return els.flatMap((el, i) => (gross[i] / normal[i] < 1.15
    ? [`Große Schrift wirkt nicht: ${el.className} „${el.textContent.trim().slice(0, 24)}“ ${normal[i]} → ${gross[i]} px (< 1,15×)`] : []));
}

/**
 * Runde Bedienelemente haben einen runden Kasten: Füllt ein rundes Kind (Radius ≥ 45 %) ein Bedienelement fast ganz aus,
 * muss auch das Element selbst rund sein (Radius ≥ 40 %), sonst wirken Fokusring und Hof wie ein eckiger Rahmen um den Kreis.
 * Knöpfe mit der Klasse .rund müssen außerdem kreisrund sein (Breite und Höhe höchstens 6 % verschieden).
 */
export function pruefeRundeBedienelemente() {
  const befunde = [];
  const radius = (el) => {
    const s = getComputedStyle(el);
    const w = el.offsetWidth; const hh = el.offsetHeight;
    const r = s.borderTopLeftRadius.endsWith("%") ? parseFloat(s.borderTopLeftRadius) / 100 * Math.min(w, hh) : parseFloat(s.borderTopLeftRadius) || 0;
    return Math.min(w, hh) ? Math.min(r, Math.min(w, hh) / 2) / Math.min(w, hh) : 0;
  };
  for (const el of document.querySelectorAll(".buehne :is(button, input, select, [tabindex]:not([tabindex='-1']))")) {
    if (!el.getClientRects().length || el.closest("[hidden]") || el.matches(".hotspot")) continue;
    const r = el.getBoundingClientRect();
    // Als rund gestaltete Knöpfe (.rund) müssen kreisrund bleiben, auch wenn Regeln für eckige Knöpfe sie strecken (Feedback 84)
    if (el.matches(".knopf.rund") && (Math.abs(r.width - r.height) > Math.max(r.width, r.height) * 0.06 || radius(el) < 0.4)) {
      befunde.push(`Rundes Bedienelement nicht kreisrund (${r.width.toFixed(0)} × ${r.height.toFixed(0)} px): ${el.tagName.toLowerCase()}.${[...el.classList].join(".")} „${(el.getAttribute("aria-label") || el.textContent).trim().slice(0, 20)}“`);
      continue;
    }
    if (r.width < 16 || Math.abs(r.width - r.height) > Math.max(r.width, r.height) * 0.1) continue;
    const rundesKind = [...el.children].some((k) => {
      const q = k.getBoundingClientRect();
      return q.width * q.height >= r.width * r.height * 0.8 && radius(k) >= 0.45;
    });
    if (rundesKind && radius(el) < 0.4) {
      befunde.push(`Rundes Bedienelement mit eckigem Kasten (Fokusring eckig): ${el.tagName.toLowerCase()}.${[...el.classList].join(".")} „${(el.getAttribute("aria-label") || el.textContent).trim().slice(0, 20)}“`);
    }
  }
  return befunde;
}

/**
 * Fokusring (läuft in Node, braucht die Playwright-Seite). Geprüft wird jedes Bedienelement der obersten Ebene
 * (Rückmeldungsband, sonst oberster Dialog, sonst die ganze Bühne: Szene, Zurück, Spielleiste, Inventar, Fallpfad, Sequenz …):
 * 1. Nach Zeigerbedienung (pointerdown) zeigt ein per Skript fokussiertes Element weder Ring noch Hof oder anderen
 *    Schatten als ohne Fokus; ein Hotspot zeigt keine Marke.
 * 2. Nach Tab trägt jedes Element einen Ring ≥ 3 px (Hotspots: ihre gelbe Randmarke). Im Bildschirmfoto (Schrift
 *    ausgeblendet) muss sich der Ring entlang seiner Form mit ≥ 3:1 von der Fläche direkt innen oder außen abheben
 *    (5-%-Quantil), und er muss zu mindestens 85 % sichtbar sein (nicht von anderen Elementen verdeckt oder abgeschnitten).
 */
export async function pruefeFokusring(page) {
  const n = await page.evaluate(() => {
    const oben = document.querySelector(".feedback.offen") ?? document.querySelector(".dialog-huelle:last-child .dialog") ?? document.querySelector(".buehne");
    const fokussierbar = (el) => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length && !el.closest("[hidden], [inert]") && getComputedStyle(el).visibility !== "hidden";
    const alle = [...oben.querySelectorAll("button, input, select, textarea, a[href], [tabindex]")].filter(fokussierbar);
    document.querySelectorAll("[data-fokus-probe]").forEach((el) => delete el.dataset.fokusProbe);
    alle.forEach((el, i) => { el.dataset.fokusProbe = String(i); });
    return alle.length;
  });
  if (!n) return [];
  const befunde = [];
  // Übergänge und Animationen aus, damit berechnete Stile sofort den Endzustand zeigen
  const still = await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
  // 1. Zeiger: kein Ring, kein Hof, keine Marke
  befunde.push(...await page.evaluate(() => {
    const els = [...document.querySelectorAll("[data-fokus-probe]")];
    const name = (el) => `${el.tagName.toLowerCase()}.${[...el.classList].join(".")} „${(el.getAttribute("aria-label") || el.textContent).trim().slice(0, 20)}“`;
    document.activeElement?.blur?.();
    const ruhe = els.map((el) => getComputedStyle(el).boxShadow);
    document.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    return els.flatMap((el, i) => {
      el.focus({ preventScroll: true });
      const s = getComputedStyle(el);
      const out = [];
      if (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) out.push(`Fokusring nach Mausbedienung sichtbar: ${name(el)}`);
      else if (s.boxShadow !== ruhe[i]) out.push(`Fokus-Hof oder -Schatten nach Mausbedienung sichtbar: ${name(el)}`);
      if (el.matches(".hotspot:not(.hover)") && !/rgba\(0, 0, 0, 0\)|transparent/.test(s.borderTopColor)) out.push(`Hotspot-Marke nach Mausbedienung sichtbar: ${name(el)}`);
      el.blur();
      return out;
    });
  }));
  // 2. Tastatur: jeder Ring sichtbar, kontrastreich, unverdeckt
  await page.keyboard.press("Shift");
  const ohneSchrift = await page.addStyleTag({ content: "*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; }" });
  const ansicht = page.viewportSize();
  for (let i = 0; i < n; i += 1) {
    const info = await page.evaluate((nr) => {
      const el = document.querySelector(`[data-fokus-probe="${nr}"]`);
      if (!el?.isConnected) return null;
      // Wie beim echten Tab: In einem seitlich scrollenden Streifen wird das Element gerade so weit geholt, dass es
      // samt scroll-padding sichtbar ist (block: nearest) ...
      for (let e = el.parentElement; e; e = e.parentElement) {
        const o = getComputedStyle(e).overflowX;
        if ((o === "auto" || o === "scroll") && e.scrollWidth > e.clientWidth + 1) {
          const q = e.getBoundingClientRect(); const r0 = el.getBoundingClientRect(); const m = q.width / e.clientWidth || 1;
          const sp = getComputedStyle(e); const pl = (parseFloat(sp.scrollPaddingLeft) || 0) * m; const pr = (parseFloat(sp.scrollPaddingRight) || 0) * m;
          if (r0.left < q.left + pl) e.scrollLeft -= (q.left + pl - r0.left) / m;
          else if (r0.right > q.right - pr) e.scrollLeft += (r0.right - (q.right - pr)) / m;
          break;
        }
      }
      // ... und liegt es in einem senkrechten Scrollbereich, wird es dort in die Mitte geholt.
      for (let e = el.parentElement; e; e = e.parentElement) {
        const o = getComputedStyle(e).overflowY;
        if ((o === "auto" || o === "scroll") && e.scrollHeight > e.clientHeight + 1) {
          // scroll-padding (z. B. Platz für eine feste Knopfleiste) gilt auch für den Browser beim Fokussieren
          const q = e.getBoundingClientRect(); const r0 = el.getBoundingClientRect(); const m = q.height / e.clientHeight || 1;
          const sp = getComputedStyle(e); const po = (parseFloat(sp.scrollPaddingTop) || 0) * m; const pu = (parseFloat(sp.scrollPaddingBottom) || 0) * m;
          e.scrollTop += (r0.top + r0.height / 2 - (q.top + po + (q.height - po - pu) / 2)) / m;
          break;
        }
      }
      el.focus({ preventScroll: true });
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const massstab = r.width / el.offsetWidth || 1;
      const hotspot = el.matches(".hotspot");
      const farbe = hotspot ? s.borderTopColor : s.outlineColor;
      const m = farbe.match(/rgba?\(([^)]+)\)/);
      const teile = m ? m[1].split(/[\s,/]+/).map(Number) : [0, 0, 0, 0];
      const radiusRoh = s.borderTopLeftRadius.endsWith("%") ? parseFloat(s.borderTopLeftRadius) / 100 * Math.min(el.offsetWidth, el.offsetHeight) : parseFloat(s.borderTopLeftRadius);
      const breite = (hotspot ? parseFloat(s.borderTopWidth) : parseFloat(s.outlineWidth)) * massstab;
      const abstand = hotspot ? -breite : parseFloat(s.outlineOffset) * massstab;
      return {
        name: `${el.tagName.toLowerCase()}.${[...el.classList].join(".")} „${(el.getAttribute("aria-label") || el.textContent).trim().slice(0, 20)}“`,
        hotspot, fehlt: hotspot ? (teile[3] === 0 || /transparent/.test(farbe)) : (s.outlineStyle === "none"),
        kante: !hotspot && s.boxShadow !== "none", breite, abstand,
        radius: Math.min(radiusRoh || 0, el.offsetWidth / 2, el.offsetHeight / 2) * massstab,
        farbe: teile.slice(0, 3), r: { x: r.left, y: r.top, w: r.width, h: r.height },
      };
    }, String(i));
    if (!info) continue;
    if (info.fehlt) { befunde.push(info.hotspot ? `Hotspot ${info.name}: keine Fokusmarke nach Tab` : `Fokusring nach Tab fehlt: ${info.name}`); continue; }
    if (info.breite < 2.9) { befunde.push(`Fokusring nach Tab dünner als 3 px: ${info.name}`); continue; }
    const rand = Math.max(0, info.abstand) + info.breite + 8;
    const x0 = Math.max(0, Math.floor(info.r.x - rand)); const y0 = Math.max(0, Math.floor(info.r.y - rand));
    const clip = { x: x0, y: y0, width: Math.min(ansicht.width, Math.ceil(info.r.x + info.r.w + rand)) - x0, height: Math.min(ansicht.height, Math.ceil(info.r.y + info.r.h + rand)) - y0 };
    if (clip.width < 2 || clip.height < 2) continue;
    const bild = (await page.screenshot({ clip })).toString("base64");
    // Zweites Foto mit umgefärbtem Ring: Was sich ändert, ist der sichtbare Teil des Rings. So fällt auch ein Nachbar in
    // Ringfarbe auf, der den Ring verdeckt (z. B. ein gelber Knopf über einem gelben Ring).
    const probe = Math.abs(info.farbe[0] - 255) + info.farbe[1] + Math.abs(info.farbe[2] - 255) < 200 ? "rgb(0, 255, 0)" : "rgb(255, 0, 255)";
    await page.evaluate(([nr, eigenschaft, farbe]) => document.querySelector(`[data-fokus-probe="${nr}"]`)?.style.setProperty(eigenschaft, farbe, "important"),
      [String(i), info.hotspot ? "border-color" : "outline-color", probe]);
    const bild2 = (await page.screenshot({ clip })).toString("base64");
    await page.evaluate(([nr, eigenschaft]) => document.querySelector(`[data-fokus-probe="${nr}"]`)?.style.removeProperty(eigenschaft),
      [String(i), info.hotspot ? "border-color" : "outline-color"]);
    const wert = await page.evaluate(async ([png, png2, inf, ox, oy, breiteCss]) => {
      const lade = async (quelle) => {
        const img = new Image();
        img.src = `data:image/png;base64,${quelle}`;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.width; c.height = img.height;
        const g = c.getContext("2d", { willReadFrequently: true });
        g.drawImage(img, 0, 0);
        return { img, c, g, daten: g.getImageData(0, 0, img.width, img.height).data };
      };
      const { img, c, g, daten } = await lade(png);
      const daten2 = (await lade(png2)).daten;
      // Bildpixel je CSS-Pixel (Geräte mit Pixeldichte > 1 liefern größere Fotos)
      const dichte = img.width / breiteCss;
      const pxAus = (d) => (x, y) => {
        const ix = Math.floor((x - ox) * dichte); const iy = Math.floor((y - oy) * dichte);
        if (ix < 0 || iy < 0 || ix >= img.width || iy >= img.height) return null;
        const k = (iy * img.width + ix) * 4;
        return [d[k], d[k + 1], d[k + 2]];
      };
      const px = pxAus(daten);
      const px2 = pxAus(daten2);
      const lum = ([r, gg, b]) => {
        const k = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
        return 0.2126 * k(r) + 0.7152 * k(gg) + 0.0722 * k(b);
      };
      const ring = lum(inf.farbe);
      const kontrast = (x, y) => { const p = px(x, y); if (!p) return null; const u = lum(p); return (Math.max(u, ring) + 0.05) / (Math.min(u, ring) + 0.05); };
      // Mittellinie des Rings (abgerundetes Rechteck) mit Normalen. Bei Hotspots ist der Ring der Rand innen am Element.
      const mitte = inf.abstand + inf.breite / 2;
      const innen = inf.breite / 2 + (inf.hotspot ? 1.5 : Math.max(1, inf.abstand / 2));
      const aussen = inf.breite / 2 + 1.5;
      const l = inf.r.x - mitte; const t = inf.r.y - mitte; const rr = inf.r.x + inf.r.w + mitte; const b = inf.r.y + inf.r.h + mitte;
      const rad = Math.min(inf.radius > 0 ? Math.max(0, inf.radius + mitte) : 0, (rr - l) / 2, (b - t) / 2);
      const punkte = []; // [x, y, nx, ny, unten]
      for (let x = l + rad; x <= rr - rad; x += 3) punkte.push([x, t, 0, -1, false], [x, b, 0, 1, inf.kante]);
      for (let y = t + rad; y <= b - rad; y += 3) punkte.push([l, y, -1, 0, false], [rr, y, 1, 0, false]);
      if (rad > 2) {
        for (const [cx, cy, a0] of [[l + rad, t + rad, Math.PI], [rr - rad, t + rad, 1.5 * Math.PI], [rr - rad, b - rad, 0], [l + rad, b - rad, 0.5 * Math.PI]]) {
          for (let w = a0; w <= a0 + Math.PI / 2; w += 3 / rad) {
            const nx = Math.cos(w); const ny = Math.sin(w);
            punkte.push([cx + rad * nx, cy + rad * ny, nx, ny, inf.kante && ny > 0.5]);
          }
        }
      }
      const werte = [];
      let gesehen = 0; let sichtbar = 0;
      const fehlpunkte = [];
      // Sichtbarer Ring = Pixel, die sich mit der Ringfarbe ändern
      const istRing = (x, y) => {
        const p = px(x, y); const q = px2(x, y);
        return p && q && Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 80;
      };
      for (const [x0, y0, nx, ny, unten] of punkte) {
        // Der gezeichnete Ring kann wegen Rundung oder Eckradius ein paar Pixel neben der berechneten Linie liegen:
        // entlang der Normalen bis ±3 px suchen und von dort aus messen.
        let d = [0, -1, 1, -2, 2, -3, 3].find((k) => istRing(x0 + nx * k, y0 + ny * k));
        const x = x0 + nx * (d ?? 0); const y = y0 + ny * (d ?? 0);
        if (px(x0, y0)) {
          gesehen += 1;
          if (d !== undefined) sichtbar += 1;
          else fehlpunkte.push([x0 - ox, y0 - oy]);
        }
        // Kontrast nur dort, wo der Ring zu sehen ist (verdeckte Stellen zählen oben als „verdeckt“)
        if (d === undefined) continue;
        const a = kontrast(x + nx * aussen, y + ny * aussen);
        // Unten innen liegt die 3D-Unterkante des Elements: dort direkt neben dem Ring messen (im freien Abstand dahinter).
        const i = unten ? kontrast(x - nx * (inf.breite / 2 + 1), y - ny * (inf.breite / 2 + 1)) : kontrast(x - nx * innen, y - ny * innen);
        if (a !== null || i !== null) werte.push(Math.max(a ?? 0, i ?? 0));
      }
      if (!werte.length) return null;
      werte.sort((p, q) => p - q);
      // Zur Fehlersuche: Bild mit den nicht gefundenen Ringpunkten (magenta)
      g.fillStyle = "#FF00FF";
      for (const [x, y] of fehlpunkte) g.fillRect((x - 1) * dichte, (y - 1) * dichte, 2 * dichte, 2 * dichte);
      return { quantil: werte[Math.floor(werte.length * 0.05)], sichtbar: gesehen ? sichtbar / gesehen : 1, markiert: c.toDataURL().split(",")[1] };
    }, [bild, bild2, info, clip.x, clip.y, clip.width]);
    if (!wert) continue;
    const art = info.hotspot ? "Fokusmarke" : "Fokusring";
    // Hotspots liegen fest im Bild (Raumkoordinaten) und dürfen teils unter Spielleiste oder Inventar liegen.
    if (!info.hotspot && wert.sichtbar < 0.85) befunde.push(`${art} verdeckt oder abgeschnitten: ${info.name} nur ${Math.round(wert.sichtbar * 100)} % sichtbar`);
    else if (wert.quantil < 3) befunde.push(`${art} zu schwach: ${info.name} ${wert.quantil.toFixed(2)}:1 gegen den Hintergrund (< 3:1)`);
    if (((!info.hotspot && wert.sichtbar < 0.85) || wert.quantil < 3) && process.env.FOKUS_BILDER) {
      await import("node:fs/promises").then((fs) => fs.writeFile(`${process.env.FOKUS_BILDER}/fokus-${Date.now()}.png`, Buffer.from(wert.markiert, "base64")));
    }
  }
  await ohneSchrift.evaluate((el) => el.remove());
  await still.evaluate((el) => el.remove());
  await page.evaluate(() => {
    document.querySelectorAll("[data-fokus-probe]").forEach((el) => delete el.dataset.fokusProbe);
    document.activeElement?.blur?.();
  });
  return befunde;
}

// ---------- Mobil und Tablet (docs/14, Abschnitt 4) ----------

/**
 * Wirksame Schriftgröße (Bildschirmpixel, also nach Skalierung der Bühne): jeder Text ≥ 12 px, Fließtext ≥ 14 px.
 * Fließtext: mehr als 40 Zeichen in Absätzen, Listen, Tabellen, Aufgaben, Blasen, Untertiteln, Papier, Meldungen.
 * Ausgenommen sind Texte der Spielwelt im Szenenbild (.overlay-text, .overlay-symbol): Sie gehören zum Bild, wachsen mit ihm
 * (Zwei-Finger-Zoom) und stehen lesbar in den Dokumenten. Gemessen wird nur, was sichtbar im Fenster liegt.
 */
export function pruefeSchriftgroesse() {
  const befunde = [];
  const FLIESS = "p, li, td, th, .aufgabe, .blase, .untertitel-box, .papier, .beschreibung, .banner, .toast, .txt, .auswahlleiste, .auswahlkarte, figcaption, .gravur";
  const wurzeln = [document.querySelector(".buehne"), document.getElementById("zu-klein")].filter((w) => w && !w.closest("[hidden]"));
  const gemeldet = new Set();
  for (const wurzel of wurzeln) {
    const gaenger = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT);
    for (let knoten = gaenger.nextNode(); knoten; knoten = gaenger.nextNode()) {
      const text = knoten.textContent.trim();
      const el = knoten.parentElement;
      if (!text || !el || gemeldet.has(el)) continue;
      if (el.closest("[hidden], .unsichtbar, .overlay-text, .overlay-symbol, .konfetti, svg, .feedback:not(.offen), .hanne-dialog .dialog-kopf")) continue;
      const s = getComputedStyle(el);
      if (s.visibility === "hidden" || el.getClientRects().length === 0) continue;
      let deckkraft = 1;
      for (let e = el; e; e = e.parentElement) deckkraft *= Number(getComputedStyle(e).opacity);
      if (deckkraft < 0.05) continue;
      const rg = document.createRange();
      rg.selectNodeContents(knoten);
      const r = rg.getBoundingClientRect();
      if (r.width < 1 || r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) continue;
      // In Scrollbereichen nur das, was gerade zu sehen ist
      let scroll = el.closest(".dialog-inhalt, .scrollbereich, .karten");
      // ein .scrollbereich, der selbst nicht scrollt, zählt nicht (siehe pruefeUeberlauf)
      while (scroll && getComputedStyle(scroll).overflowY === "visible") scroll = scroll.parentElement?.closest(".dialog-inhalt, .scrollbereich, .karten");
      if (scroll) { const sb = scroll.getBoundingClientRect(); if (r.bottom < sb.top || r.top > sb.bottom) continue; }
      // Maßstab aller Transformationen bis hierher: Breite im Fenster ÷ Layoutbreite
      const bezug = el.offsetWidth ? el : el.closest("[style], div, span, p, button") ?? el;
      const massstab = bezug.offsetWidth ? bezug.getBoundingClientRect().width / bezug.offsetWidth : 1;
      const wirksam = parseFloat(s.fontSize) * massstab;
      const fliess = text.length > 40 && el.closest(FLIESS);
      const soll = fliess ? 14 : 12;
      if (wirksam < soll - 0.05) {
        gemeldet.add(el);
        befunde.push(`Schrift ${wirksam.toFixed(1)} px < ${soll} px${fliess ? " (Fließtext)" : ""}: ${el.tagName.toLowerCase()}.${[...el.classList].join(".")} „${text.slice(0, 30)}“`);
      }
    }
  }
  return befunde;
}

/**
 * Touch-Ziele (WCAG 2.5.5/2.5.8): jedes Bedienelement der obersten Ebene ist mindestens 44 × 44 wirksame Pixel groß und an
 * seiner Mitte antippbar. Ausnahme dichte Spielwelt-Bedienelemente (Kippschalter, Rosettenfelder, Raster-Chips,
 * Umschalter): mindestens 24 × 24 und ein Kreis von 44 px Durchmesser um ihre Mitte trifft kein anderes Ziel.
 * Ausgenommen: Hotspots (pruefeHotspotFlaechen), deaktivierte Elemente, mit Maus auch Wörter im Fließtext (.wort,
 * WCAG-Ausnahme „inline“). Mit Touch (Feedback 83/87) zählen Wörter als dichte Ziele, und ein Umschalter in einer
 * Etikett-Zeile (label.einstellung) wird mit der ganzen Zeile gemessen, die dann 44 px hoch sein muss.
 */
export function pruefeZielgroesse() {
  const touch = matchMedia("(pointer: coarse)").matches;
  const DICHT = `.kippschalter, .rosettenfeld, .chip-wahl, .vertrag, .beweiskarte${touch ? ", .wort" : ", .umschalter"}`;
  const ebene = document.querySelector(".feedback.offen") ?? document.querySelector(".dialog-huelle:last-child .dialog")
    ?? (document.getElementById("zu-klein")?.hidden === false ? null : document.querySelector(".buehne"));
  if (!ebene) return [];
  const sichtbar = (el) => {
    if (el.closest("[hidden], .unsichtbar") || !el.getClientRects().length) return false;
    const s = getComputedStyle(el);
    if (s.visibility === "hidden" || s.pointerEvents === "none") return false;
    for (let e = el; e; e = e.parentElement) if (Number(getComputedStyle(e).opacity) < 0.05) return false;
    return true;
  };
  const ziele = [...ebene.querySelectorAll("button, a[href], select, input:not([type=hidden]), [role=slider], [role=spinbutton], [role=tab]")]
    .map((el) => (el.matches(".segment input") ? el.closest(".segment") : touch && el.matches(".umschalter") ? (el.closest("label.einstellung") ?? el) : el))
    .filter((el, i, alle) => alle.indexOf(el) === i)
    .filter((el) => !el.matches(`.hotspot, :disabled, [aria-disabled=true]${touch ? "" : ", .wort"}`) && sichtbar(el));
  const rechtecke = ziele.map((el) => ({ el, r: el.getBoundingClientRect() }));
  const befunde = [];
  const name = (el) => `${el.tagName.toLowerCase()}.${[...el.classList].join(".")} „${(el.getAttribute("aria-label") ?? el.textContent).trim().slice(0, 24)}“`;
  const imBild = rechtecke.filter(({ el, r }) => {
    // Nur was im Fenster liegt (in Scrollbereichen: im sichtbaren Teil)
    let scroll = el.parentElement?.closest(".dialog-inhalt, .scrollbereich, .karten");
    // ein .scrollbereich, der selbst nicht scrollt, zählt nicht (siehe pruefeUeberlauf)
    while (scroll && getComputedStyle(scroll).overflowY === "visible") scroll = scroll.parentElement?.closest(".dialog-inhalt, .scrollbereich, .karten");
    if (scroll) {
      const sb = scroll.getBoundingClientRect();
      // Unter einer festen (sticky) Knopfleiste liegt verdeckter, weggescrollter Inhalt: erst nach Scrollen ein Ziel
      let unten = sb.bottom;
      for (const leiste of scroll.querySelectorAll(".raetsel-leiste, .dokument-leiste")) {
        // Oberkante der Leiste samt ihrer Knöpfe (deren Schatten und Ränder ragen ein paar Pixel darüber)
        if (!leiste.contains(el) && getComputedStyle(leiste).position === "sticky") {
          unten = Math.min(unten, leiste.getBoundingClientRect().top, ...[...leiste.querySelectorAll("button")].map((k) => k.getBoundingClientRect().top));
        }
      }
      // Wie unten unter der Leiste: Liegt die Mitte oben aus dem Bild gescrollt, ist es erst nach Scrollen ein Ziel.
      // 1 px Spielraum: Auf skalierten Bühnen liegen die Kanten auf Bruchteilen von Pixeln, und der Treffertest des
      // Browsers rundet (gemessen auf 800 × 360: Mitte 0,57 px über der Leiste, getroffen wird die Leiste).
      if (r.top + r.height / 2 <= sb.top + 1 || r.top + r.height / 2 >= unten - 1) return false;
    }
    const wisch = el.parentElement?.closest(".waagerecht-scroll");
    if (wisch) { const sb = wisch.getBoundingClientRect(); if (r.left < sb.left - 0.5 || r.right > sb.right + 0.5) return false; }
    if (r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) return false;
    return true;
  });
  for (const { el, r } of imBild) {
    const dicht = el.matches(DICHT);
    const b = r.width;
    const hh = r.height;
    if (!dicht && (b < 43.5 || hh < 43.5)) befunde.push(`Ziel ${b.toFixed(0)} × ${hh.toFixed(0)} px < 44 px: ${name(el)}`);
    if (dicht) {
      if (b < 23.5 || hh < 23.5) befunde.push(`Dichtes Ziel ${b.toFixed(0)} × ${hh.toFixed(0)} px < 24 px: ${name(el)}`);
      else if (b < 43.5 || hh < 43.5) {
        const cx = r.left + b / 2;
        const cy = r.top + hh / 2;
        for (const { el: anderes, r: q } of imBild) {
          if (anderes === el || anderes.contains(el) || el.contains(anderes)) continue;
          // Feste Leiste und scrollender Inhalt: ihr Abstand hängt von der Scrollstellung ab
          const fest = (x) => Boolean(x.closest(".raetsel-leiste, .dokument-leiste")) && getComputedStyle(x.closest(".raetsel-leiste, .dokument-leiste")).position === "sticky";
          if (fest(anderes) !== fest(el)) continue;
          const dx = Math.max(q.left - cx, 0, cx - q.right);
          const dy = Math.max(q.top - cy, 0, cy - q.bottom);
          if (Math.hypot(dx, dy) < 22) { befunde.push(`Dichtes Ziel ohne Abstand (44-px-Kreis trifft ${name(anderes)}): ${name(el)}`); break; }
        }
      }
    }
    // Antippbar an der Mitte (nichts liegt darüber)
    const mitte = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + b / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + hh / 2)));
    if (mitte && !(mitte === el || el.contains(mitte) || mitte.closest("label")?.contains(el) || el.closest("label")?.contains(mitte))) {
      befunde.push(`Ziel verdeckt (Mitte trifft ${mitte.tagName.toLowerCase()}.${[...mitte.classList].join(".")}): ${name(el)}`);
    }
  }
  return befunde;
}

/**
 * Hotspot-Trefferflächen mit Touch: Jeder Hotspot (und jedes Teilstück) ist samt unsichtbarer Erweiterung (::after)
 * mindestens 44 × 44 wirksame Pixel groß. Erweiterte Flächen verschiedener Hotspots überlappen sich nicht, außer es geht
 * nicht anders (ein Hotspot selbst liegt in der Erweiterung des anderen); dann gewinnt der kleinere (Treffertest).
 * Antippen zeigt Rahmen und Namensschild kurz (Ereignis pointerdown mit pointerType touch, ohne Klick).
 */
export function pruefeHotspotFlaechen() {
  const ebene = document.querySelector(".szene:not([hidden]) .szene-ui:last-child");
  if (!ebene || document.querySelector(".dialog-huelle, .feedback.offen") || document.querySelector(".bildschirm:not([hidden])")) return [];
  const befunde = [];
  const hotspots = [...ebene.querySelectorAll(":scope > .hotspot")].filter((el) => el.getClientRects().length && getComputedStyle(el).pointerEvents !== "none");
  const flaechen = hotspots.map((el) => {
    const r = el.getBoundingClientRect();
    const a = getComputedStyle(el, "::after");
    // ::after liegt relativ zur Innenkante des Rahmens; in Fensterpixel umrechnen (berechnete Maße statt der
    // ganzzahlig gerundeten clientLeft/offsetWidth: der Rahmen ist auf Touchgeräten 3,5 px breit)
    const s = getComputedStyle(el);
    const rand = { l: parseFloat(s.borderLeftWidth), o: parseFloat(s.borderTopWidth), r: parseFloat(s.borderRightWidth), u: parseFloat(s.borderBottomWidth) };
    const breite = parseFloat(s.width); // border-box
    const hoehe = parseFloat(s.height);
    const m = r.width / breite || 1;
    const innen = { l: r.left + rand.l * m, o: r.top + rand.o * m };
    const e = { l: innen.l + parseFloat(a.left) * m, o: innen.o + parseFloat(a.top) * m, r: innen.l + (breite - rand.l - rand.r - parseFloat(a.right)) * m, u: innen.o + (hoehe - rand.o - rand.u - parseFloat(a.bottom)) * m };
    return { el, gruppe: el.dataset.hotspot ?? el.dataset.teilVon, r: { l: r.left, o: r.top, r: r.right, u: r.bottom }, e, flaeche: r.width * r.height };
  });
  const name = (f) => `Hotspot „${f.gruppe}“${f.el.classList.contains("teil") ? " (Teilstück)" : ""}`;
  const schnitt = (a, b) => ({ l: Math.max(a.l, b.l), o: Math.max(a.o, b.o), r: Math.min(a.r, b.r), u: Math.min(a.u, b.u) });
  const leer = (q) => q.r - q.l <= 0.5 || q.u - q.o <= 0.5;
  const traf = (x, y) => document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, x)), Math.min(innerHeight - 1, Math.max(0, y)));
  for (const f of flaechen) {
    const b = f.e.r - f.e.l;
    const hh = f.e.u - f.e.o;
    if (b < 43.5 || hh < 43.5) befunde.push(`${name(f)}: Trefferfläche ${b.toFixed(0)} × ${hh.toFixed(0)} px < 44 px`);
    // Die Mitte des Hotspots selbst liegt frei (nicht unter Spielleiste, Inventar oder Knöpfen; Feedback 89)
    if (!f.el.classList.contains("teil")) {
      const m = traf((f.r.l + f.r.r) / 2, (f.r.o + f.r.u) / 2);
      if (m && !m.closest(".hotspot") && m.closest("button, a[href], select, input, [tabindex]")) {
        befunde.push(`${name(f)}: Mitte verdeckt von ${m.tagName.toLowerCase()}.${[...m.classList].join(".")}`);
      }
    }
    // Ecken der Trefferfläche: trifft der Hotspot selbst, ein kleinerer Hotspot oder ein Bedienelement über der Szene
    for (const [x, y] of [[f.e.l + 2, f.e.o + 2], [f.e.r - 2, f.e.o + 2], [f.e.l + 2, f.e.u - 2], [f.e.r - 2, f.e.u - 2], [(f.e.l + f.e.r) / 2, (f.e.o + f.e.u) / 2]]) {
      const t = traf(x, y);
      const hs = t?.closest(".hotspot");
      if (!hs) continue; // darüber liegt die Spielleiste o. ä.
      const g = flaechen.find((q) => q.el === hs);
      if (g && g.gruppe !== f.gruppe && g.flaeche > f.flaeche) {
        befunde.push(`${name(f)}: Trefferfläche bei (${x.toFixed(0)}, ${y.toFixed(0)}) von größerem ${name(g)} verdeckt`);
        break;
      }
    }
  }
  for (let i = 0; i < flaechen.length; i += 1) {
    for (let j = i + 1; j < flaechen.length; j += 1) {
      const a = flaechen[i];
      const b = flaechen[j];
      if (a.gruppe === b.gruppe) continue;
      const q = schnitt(a.e, b.e);
      if (leer(q)) continue;
      // Unvermeidlich, wenn einer der Hotspots selbst in der Fläche des anderen liegt
      const unvermeidlich = !leer(schnitt(a.r, b.e)) || !leer(schnitt(b.r, a.e));
      if (!unvermeidlich) befunde.push(`${name(a)} und ${name(b)}: erweiterte Trefferflächen überlappen sich`);
      const kleiner = a.flaeche <= b.flaeche ? a : b;
      const t = traf((q.l + q.r) / 2, (q.o + q.u) / 2)?.closest(".hotspot");
      const g = flaechen.find((x) => x.el === t);
      if (g && g.gruppe !== kleiner.gruppe && (g === a || g === b)) befunde.push(`${name(a)} / ${name(b)}: In der Überlappung gewinnt nicht der kleinere Hotspot`);
    }
  }
  // Antippen zeigt Rahmen und Namensschild (ohne Klick, damit nichts im Spiel passiert)
  const probe = hotspots.find((el) => !el.classList.contains("teil"));
  if (probe) {
    probe.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true, isPrimary: true }));
    const schild = probe.querySelector(".hotspot-name");
    const zu = probe.classList.contains("hover") && schild && Number(getComputedStyle(schild).opacity) === 1;
    if (!zu) befunde.push(`Hotspot „${probe.dataset.hotspot}“: Antippen zeigt kein Namensschild`);
    document.querySelectorAll(".hotspot.hover").forEach((el) => el.classList.remove("hover"));
  }
  return befunde;
}

/** Hover nur mit Maus: Jede Regel mit :hover steht in @media (hover: hover), sonst bleibt sie nach einem Tipp „kleben“. */
export function pruefeHoverRegeln() {
  const befunde = [];
  const gehe = (regeln, inHover) => {
    for (const r of regeln) {
      if (r.media || r.conditionText !== undefined) gehe(r.cssRules, inHover || /hover:\s*hover/.test(r.conditionText ?? r.media?.mediaText ?? ""));
      else if (r.selectorText?.includes(":hover") && !inHover) befunde.push(`Hover-Regel ohne @media (hover: hover): ${r.selectorText}`);
    }
  };
  for (const blatt of document.styleSheets) {
    try { gehe(blatt.cssRules, false); } catch { /* fremdes Stylesheet */ }
  }
  return befunde;
}

/** Die Seite selbst scrollt nicht und federt nicht (Gummiband), Doppeltipp-Zoom ist aus. */
export function pruefeSeiteFest() {
  const befunde = [];
  const se = document.scrollingElement ?? document.documentElement;
  if (se.scrollHeight > innerHeight + 1 || se.scrollWidth > innerWidth + 1) befunde.push(`Seite größer als das Fenster (${se.scrollWidth} × ${se.scrollHeight})`);
  window.scrollTo(37, 41);
  if (window.scrollX !== 0 || window.scrollY !== 0) befunde.push(`Seite lässt sich scrollen (${window.scrollX}, ${window.scrollY})`);
  window.scrollTo(0, 0);
  for (const el of [document.documentElement, document.body]) {
    const s = getComputedStyle(el);
    if (s.overscrollBehaviorY !== "none" || s.overscrollBehaviorX !== "none") befunde.push(`${el.tagName.toLowerCase()}: overscroll-behavior ist ${s.overscrollBehaviorX}/${s.overscrollBehaviorY}, nicht none`);
    if (s.touchAction !== "manipulation") befunde.push(`${el.tagName.toLowerCase()}: touch-action ist ${s.touchAction}, nicht manipulation (Doppeltipp-Zoom)`);
  }
  const meta = document.querySelector('meta[name="viewport"]')?.content ?? "";
  if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/.test(meta)) befunde.push(`Viewport verbietet Zoomen: ${meta}`);
  if (!/viewport-fit\s*=\s*cover/.test(meta)) befunde.push(`Viewport ohne viewport-fit=cover: ${meta}`);
  return befunde;
}

/**
 * Sichere Fläche: Bühne, Bedienelemente und Texte liegen innerhalb der sicheren Ränder (Notch, Insel, Home-Leiste).
 * sicher = { l, r, o, u } in CSS-Pixeln (im Test über --sicher-* simuliert).
 */
export function pruefeSichereFlaeche(sicher) {
  const befunde = [];
  const grenze = { l: sicher.l, o: sicher.o, r: innerWidth - sicher.r, u: innerHeight - sicher.u };
  const tol = 0.5;
  const ausserhalb = (r) => r.left < grenze.l - tol || r.top < grenze.o - tol || r.right > grenze.r + tol || r.bottom > grenze.u + tol;
  const buehne = document.querySelector(".buehne");
  if (ausserhalb(buehne.getBoundingClientRect())) befunde.push("Bühne ragt in den unsicheren Rand");
  const hinweis = document.getElementById("zu-klein");
  const els = [...document.querySelectorAll(".buehne button, .buehne .knopf, .buehne p, .buehne h1, .buehne h2, .buehne .feld, .buehne .toast, .buehne .banner, .buehne .dialog, .zu-klein-karte")];
  for (const el of els) {
    if (el.closest("[hidden], .feedback:not(.offen), .unsichtbar") || !el.getClientRects().length) continue;
    if (el.closest(".buehne") && hinweis && !hinweis.hidden) continue;
    const r = el.getBoundingClientRect();
    let scroll = el.parentElement?.closest(".dialog-inhalt, .scrollbereich, .karten");
    // ein .scrollbereich, der selbst nicht scrollt, zählt nicht (siehe pruefeUeberlauf)
    while (scroll && getComputedStyle(scroll).overflowY === "visible") scroll = scroll.parentElement?.closest(".dialog-inhalt, .scrollbereich, .karten");
    let q = r;
    if (scroll) {
      const sb = scroll.getBoundingClientRect();
      if (r.bottom <= sb.top || r.top >= sb.bottom) continue;
      q = { left: r.left, right: r.right, top: Math.max(r.top, sb.top), bottom: Math.min(r.bottom, sb.bottom) };
    }
    const wisch = el.parentElement?.closest(".waagerecht-scroll");
    if (wisch) { const sb = wisch.getBoundingClientRect(); if (r.left < sb.left - 0.5 || r.right > sb.right + 0.5) continue; }
    if (ausserhalb(q)) befunde.push(`Außerhalb der sicheren Fläche: ${el.tagName.toLowerCase()}.${[...el.classList].join(".")} „${el.textContent.trim().slice(0, 24)}“`);
  }
  return befunde;
}

// ---------- Schleife 17: Spielleiste, feste Knopfleisten, Untertitel über Sheets ----------

/**
 * Spielleiste (Feedback 101): Menüknopf, Raumname, Spurenbalken, Spurenzähler und alles rechts (Uhr, Punkte, Tür,
 * Fallpfad, Hanne) liegen nebeneinander, keines über einem anderen, und alle innerhalb der Bühne. Geprüft werden die
 * Rechtecke der Elemente (nicht nur Text): So fällt auch ein Zähler auf, den das Zifferblatt der Uhr verdeckt.
 */
export function pruefeSpielleiste() {
  const hud = document.querySelector(".hud");
  if (!hud || hud.closest("[hidden]") || !hud.getClientRects().length) return [];
  const buehne = document.querySelector(".buehne").getBoundingClientRect();
  const teile = [...hud.querySelectorAll(".hud-links > *, .spuren .balken, .spuren b, .hud-rechts > *")]
    .filter((el) => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden")
    .map((el) => ({ el, r: el.getBoundingClientRect() }));
  const kurz = (el) => `${[...el.classList].join(".") || el.tagName.toLowerCase()} „${(el.getAttribute("aria-label") ?? el.textContent).trim().slice(0, 16)}“`;
  const befunde = [];
  for (const { el, r } of teile) {
    if (r.left < buehne.left - 0.5 || r.right > buehne.right + 0.5) befunde.push(`Spielleiste: ${kurz(el)} ragt seitlich aus der Bühne`);
  }
  for (let i = 0; i < teile.length; i += 1) {
    for (let j = i + 1; j < teile.length; j += 1) {
      const a = teile[i]; const b = teile[j];
      const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (x > 0.5 && y > 0.5) befunde.push(`Spielleiste: Überdeckung ${kurz(a.el)} ↔ ${kurz(b.el)} (${x.toFixed(0)}×${y.toFixed(0)} px)`);
    }
  }
  // Sicherungsfeld (Telefon): Das Feld und seine Anzeigen weichen „Zurück“, Hanne und „Fallakte“ aus. Nach den Schaltern
  // und Knöpfen selbst gemessen, der Rahmen des Feldes darf unter einen Knopf reichen.
  const feste = [...document.querySelectorAll(".zurueck-ebene .knopf, .hud .knopf, .inventar .knopf")].filter((el) => el.getClientRects().length);
  for (const el of document.querySelectorAll(".schalter-feld button, .schalter-anzeige, .schalter-knoepfe button")) {
    if (!el.getClientRects().length) continue;
    const r = el.getBoundingClientRect();
    for (const k of feste) {
      const q = k.getBoundingClientRect();
      const x = Math.min(r.right, q.right) - Math.max(r.left, q.left);
      const y = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
      if (x > 0.5 && y > 0.5) befunde.push(`Sicherungsfeld: ${kurz(k)} überdeckt ${kurz(el)} (${x.toFixed(0)}×${y.toFixed(0)} px)`);
    }
  }
  return befunde;
}

/**
 * Feste Knopfleisten in Sheets und Hanne-Anruf (oberster Dialog; Feedback 94, 95, 98):
 * 1. Ein Scrollbereich mit klebender Leiste (.raetsel-leiste, .dokument-leiste) hat oben und unten keinen Innenabstand.
 *    Safari zieht ihn vom Bezugsrahmen klebender Elemente ab; die Leiste stünde dort zu hoch, Inhalt schiene unter ihr
 *    durch. (Chrome tut das nicht, deshalb prüft der Test die Ursache und nicht das Foto.)
 * 2. Die Leiste schließt unten mit dem Scrollbereich ab, und ihr deckender Schatten in Flächenfarbe ist vorhanden.
 * 3. Das aktive Wertefeld (Touch) steht ganz im sichtbaren Teil, über der Leiste, und ist an seiner Mitte antippbar.
 * 4. „Auflegen“ im Hanne-Anruf ist ohne Scrollen ganz zu sehen und antippbar.
 */
export function pruefeFesteLeiste() {
  const dialog = document.querySelector(".dialog-huelle:last-child .dialog");
  if (!dialog || document.querySelector(".feedback.offen")) return [];
  const name = dialog.querySelector(".dialog-titel")?.textContent ?? "?";
  const befunde = [];
  const trifft = (el) => {
    const r = el.getBoundingClientRect();
    const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return t === el || el.contains(t);
  };
  for (const leiste of dialog.querySelectorAll(".raetsel-leiste, .dokument-leiste")) {
    const sl = getComputedStyle(leiste);
    if (sl.position !== "sticky" || !leiste.getClientRects().length) continue;
    let bereich = leiste.parentElement;
    while (bereich && bereich !== dialog && getComputedStyle(bereich).overflowY === "visible") bereich = bereich.parentElement;
    if (!bereich || bereich === dialog) continue;
    const sb = getComputedStyle(bereich);
    const innen = parseFloat(sb.paddingTop) + parseFloat(sb.paddingBottom);
    if (innen > 0.5) befunde.push(`Dialog „${name}“: Scrollbereich mit klebender Leiste hat ${innen.toFixed(0)} px senkrechten Innenabstand (Safari stellt die Leiste um diesen Betrag zu hoch)`);
    const rb = bereich.getBoundingClientRect();
    const rl = leiste.getBoundingClientRect();
    // Nur wenn der Bereich wirklich scrollt und ganz nach oben gescrollt ist, muss die Leiste unten kleben
    if (bereich.scrollHeight > bereich.clientHeight + 1 && Math.abs(rl.bottom - rb.bottom) > 1.5 && bereich.scrollHeight - bereich.scrollTop - bereich.clientHeight > rl.height) {
      befunde.push(`Dialog „${name}“: klebende Leiste endet ${(rb.bottom - rl.bottom).toFixed(1)} px über dem unteren Rand des Scrollbereichs`);
    }
    if (sl.boxShadow === "none") befunde.push(`Dialog „${name}“: klebende Leiste ohne deckenden Schatten nach unten`);
    // Wirkung (Rest von Feedback 95): Unter und neben der Leiste ist kein Inhalt des Scrollbereichs zu treffen. Geprüft
    // wird per Treffertest in den untersten 3 Pixeln des Scrollbereichs und an beiden Seitenrändern auf Höhe der
    // Leiste, bei gescrolltem Inhalt (in der Mitte, damit Inhalt darunter liegt). Erlaubt sind die Leiste selbst und
    // alles außerhalb des Scrollbereichs (der feste Streifen des Sheets).
    if (bereich.scrollHeight > bereich.clientHeight + 1) {
      const vorher = bereich.scrollTop;
      bereich.scrollTop = Math.max(0, (bereich.scrollHeight - bereich.clientHeight) / 2);
      const q = bereich.getBoundingClientRect();
      const l = leiste.getBoundingClientRect();
      const punkte = [];
      for (let i = 1; i < 16; i += 1) for (const dy of [0.5, 1.5, 2.5]) punkte.push([q.left + (q.width * i) / 16, q.bottom - dy]);
      for (let y = l.top + 2; y < q.bottom; y += 6) punkte.push([q.left + 1, y], [q.left + 3, y], [q.right - 1.5, y], [q.right - 3, y]);
      const durch = punkte.map(([x, y]) => [x, y, document.elementFromPoint(x, y)]).find(([, , t]) => t && bereich.contains(t) && t !== bereich && !leiste.contains(t));
      if (durch) {
        const [x, y, t] = durch;
        befunde.push(`Dialog „${name}“: Inhalt scheint an der festen Leiste durch (${t.className || t.tagName} bei ${(x - q.left).toFixed(0)}/${(q.bottom - y).toFixed(1)} px vom unteren Rand des Scrollbereichs)`);
      }
      bereich.scrollTop = vorher;
    }
  }
  const aktiv = dialog.querySelector(".wertfeld input.aktiv");
  if (aktiv) {
    const bereich = dialog.querySelector(".dialog-inhalt");
    const rb = bereich.getBoundingClientRect();
    let unten = rb.bottom;
    for (const leiste of bereich.querySelectorAll(".raetsel-leiste")) if (getComputedStyle(leiste).position === "sticky") unten = Math.min(unten, leiste.getBoundingClientRect().top);
    const r = aktiv.getBoundingClientRect();
    if (r.top < rb.top - 1 || r.bottom > unten + 1 || !trifft(aktiv)) befunde.push(`Dialog „${name}“: aktives Eingabefeld „${aktiv.dataset.feld}“ liegt nicht im sichtbaren Bereich über der Knopfleiste`);
  }
  const auflegen = dialog.querySelector(".auflegen");
  if (auflegen) {
    const r = auflegen.getBoundingClientRect();
    const b = document.querySelector(".buehne").getBoundingClientRect();
    if (r.top < b.top - 0.5 || r.bottom > b.bottom + 0.5 || !trifft(auflegen)) befunde.push("Hanne-Anruf: „Auflegen“ ist nicht ohne Scrollen erreichbar");
    for (const el of dialog.querySelectorAll(".hanne-verlauf")) {
      if (getComputedStyle(el).overflowY !== "visible" && el.contains(auflegen)) befunde.push("Hanne-Anruf: „Auflegen“ steht im scrollenden Gespräch");
    }
  }
  return befunde;
}

/**
 * Untertitel über einem Vollbild-Sheet (Telefon quer; Feedback 99): Der Kasten liegt oben über dem Titel. Er überdeckt
 * weder die Knöpfe im Kopf noch Text des Inhalts (Aufgabe, Papier), der Titel darunter ist so lange ausgeblendet, und der
 * Weiter-Hinweis liegt im Kasten und nicht über dessen Text.
 */
export function pruefeUntertitelImSheet() {
  const kasten = document.querySelector(".untertitel:not([hidden]) .untertitel-box");
  const dialog = document.querySelector(".dialog-huelle:last-child .dialog");
  if (!kasten || !dialog || !document.documentElement.classList.contains("format-kompakt")
    || !dialog.matches(".dokument-dialog, .mappe-dialog, .fallakte-dialog, .raetsel-dialog, .konfrontation-dialog")) return [];
  const befunde = [];
  const k = kasten.getBoundingClientRect();
  const schneidet = (r) => Math.min(k.right, r.right) - Math.max(k.left, r.left) > 1 && Math.min(k.bottom, r.bottom) - Math.max(k.top, r.top) > 1;
  // Knöpfe im Kopf; dazu PRÜFEN, wenn es auf sehr niedrigen Telefonen im Kopf steht (Feedback 96)
  const kopfUnten = dialog.querySelector(".dialog-kopf").getBoundingClientRect().bottom;
  const imKopf = [...dialog.querySelectorAll("[data-pruefen]")].filter((el) => el.getClientRects().length && el.getBoundingClientRect().top < kopfUnten);
  for (const knopf of [...dialog.querySelectorAll(".dialog-kopf button"), ...imKopf]) {
    if (schneidet(knopf.getBoundingClientRect())) befunde.push(`Untertitel überdeckt den Kopfknopf „${(knopf.getAttribute("aria-label") ?? knopf.textContent).trim()}“`);
  }
  const titel = dialog.querySelector(".dialog-titel");
  if (titel && schneidet(titel.getBoundingClientRect()) && getComputedStyle(titel).visibility !== "hidden") befunde.push("Untertitel liegt über dem sichtbaren Dialogtitel");
  const inhalt = dialog.querySelector(".dialog-inhalt");
  const gaenger = document.createTreeWalker(inhalt, NodeFilter.SHOW_TEXT);
  let gemeldet = false;
  for (let knoten = gaenger.nextNode(); knoten && !gemeldet; knoten = gaenger.nextNode()) {
    if (!knoten.textContent.trim() || !knoten.parentElement.getClientRects().length) continue;
    const rg = document.createRange();
    rg.selectNodeContents(knoten);
    for (const q of rg.getClientRects()) {
      // nur Text, der im Scrollbereich zu sehen ist
      const ib = inhalt.getBoundingClientRect();
      if (q.bottom <= ib.top || q.top >= ib.bottom || q.width < 1) continue;
      if (schneidet(q)) { befunde.push(`Untertitel überdeckt Text des Dialogs („${knoten.textContent.trim().slice(0, 24)}“)`); gemeldet = true; break; }
    }
  }
  const hinweis = kasten.querySelector(".weiter-hinweis");
  const text = kasten.querySelector("p");
  if (hinweis && text) {
    const h = hinweis.getBoundingClientRect();
    if (h.left < k.left - 0.5 || h.right > k.right + 0.5 || h.top < k.top - 0.5 || h.bottom > k.bottom + 0.5) befunde.push("Weiter-Hinweis ragt aus dem Untertitel-Kasten");
    const rg = document.createRange();
    rg.selectNodeContents(text);
    for (const q of rg.getClientRects()) {
      if (Math.min(h.right, q.right) - Math.max(h.left, q.left) > 1 && Math.min(h.bottom, q.bottom) - Math.max(h.top, q.top) > 3) { befunde.push("Weiter-Hinweis liegt über dem Untertiteltext"); break; }
    }
  }
  return befunde;
}
