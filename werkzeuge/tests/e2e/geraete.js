// Testgeräte aus docs/14, Abschnitt 2 (Playwright-Emulation mit Touch). sicher: simulierte sichere Ränder
// (Notch, Dynamic Island, Home-Leiste) in CSS-Pixeln; gesetzt über --sicher-* statt env(), das Chrome nicht simuliert.
// „leisten“: Safari-Leisten sichtbar (kleinere Höhe). klasse: telefon-quer, telefon-hoch, tablet-quer, tablet-hoch, tablet-geteilt.
const iPhoneNotch = { l: 47, r: 47, o: 0, u: 21 };
const iPhoneInsel = { l: 59, r: 59, o: 0, u: 21 };
const iPadUnten = { l: 0, r: 0, o: 24, u: 20 };
const keiner = { l: 0, r: 0, o: 0, u: 0 };

export const GERAETE = {
  // Telefon quer (voll spielbar)
  "telefon-quer-667x375": { klasse: "telefon-quer", breite: 667, hoehe: 375, dpr: 2, sicher: keiner, name: "iPhone SE" },
  "telefon-quer-844x390": { klasse: "telefon-quer", breite: 844, hoehe: 390, dpr: 3, sicher: iPhoneNotch, name: "iPhone 14" },
  "telefon-quer-932x430": { klasse: "telefon-quer", breite: 932, hoehe: 430, dpr: 3, sicher: iPhoneInsel, name: "iPhone Pro Max" },
  "telefon-quer-915x412": { klasse: "telefon-quer", breite: 915, hoehe: 412, dpr: 2.625, sicher: { l: 28, r: 0, o: 0, u: 0 }, name: "Android groß (Kameraloch links)" },
  "telefon-quer-800x360": { klasse: "telefon-quer", breite: 800, hoehe: 360, dpr: 3, sicher: keiner, name: "Android klein" },
  "telefon-quer-667x320-leisten": { klasse: "telefon-quer", breite: 667, hoehe: 320, dpr: 2, sicher: keiner, name: "iPhone SE mit Safari-Leisten" },
  "telefon-quer-844x340-leisten": { klasse: "telefon-quer", breite: 844, hoehe: 340, dpr: 3, sicher: { ...iPhoneNotch, u: 0 }, name: "iPhone 14 mit Safari-Leisten" },
  // Gemessen im iOS-Simulator (iPhone 17, iOS 27): Safari quer mit Adressleiste und Tableiste (mehrere Tabs offen)
  "telefon-quer-874x292-leisten": { klasse: "telefon-quer", breite: 874, hoehe: 292, dpr: 3, sicher: { ...iPhoneInsel, u: 21 }, name: "iPhone 17 mit Safari-Tableiste" },
  "telefon-quer-874x338-leisten": { klasse: "telefon-quer", breite: 874, hoehe: 338, dpr: 3, sicher: { ...iPhoneInsel, u: 21 }, name: "iPhone 17 mit Safari-Adressleiste" },
  // Telefon hoch (Hinweis „Bitte quer halten“)
  "telefon-hoch-375x667": { klasse: "telefon-hoch", breite: 375, hoehe: 667, dpr: 2, sicher: keiner, name: "iPhone SE" },
  "telefon-hoch-390x844": { klasse: "telefon-hoch", breite: 390, hoehe: 844, dpr: 3, sicher: { l: 0, r: 0, o: 47, u: 34 }, name: "iPhone 14" },
  "telefon-hoch-412x915": { klasse: "telefon-hoch", breite: 412, hoehe: 915, dpr: 2.625, sicher: { l: 0, r: 0, o: 28, u: 0 }, name: "Android groß" },
  // Tablet quer
  "tablet-quer-1024x768": { klasse: "tablet-quer", breite: 1024, hoehe: 768, dpr: 2, sicher: keiner, name: "iPad 9,7 Zoll" },
  "tablet-quer-1133x744": { klasse: "tablet-quer", breite: 1133, hoehe: 744, dpr: 2, sicher: { l: 0, r: 0, o: 24, u: 20 }, name: "iPad mini" },
  "tablet-quer-1180x820": { klasse: "tablet-quer", breite: 1180, hoehe: 820, dpr: 2, sicher: { l: 0, r: 0, o: 24, u: 20 }, name: "iPad Air" },
  "tablet-quer-1366x1024": { klasse: "tablet-quer", breite: 1366, hoehe: 1024, dpr: 2, sicher: { l: 0, r: 0, o: 24, u: 20 }, name: "iPad Pro 12,9 Zoll" },
  "tablet-quer-1280x800": { klasse: "tablet-quer", breite: 1280, hoehe: 800, dpr: 2, sicher: keiner, name: "Android-Tablet" },
  // Tablet hoch (eigener Aufbau)
  "tablet-hoch-768x1024": { klasse: "tablet-hoch", breite: 768, hoehe: 1024, dpr: 2, sicher: keiner, name: "iPad 9,7 Zoll" },
  "tablet-hoch-744x1133": { klasse: "tablet-hoch", breite: 744, hoehe: 1133, dpr: 2, sicher: iPadUnten, name: "iPad mini" },
  "tablet-hoch-820x1180": { klasse: "tablet-hoch", breite: 820, hoehe: 1180, dpr: 2, sicher: iPadUnten, name: "iPad Air" },
  "tablet-hoch-1024x1366": { klasse: "tablet-hoch", breite: 1024, hoehe: 1366, dpr: 2, sicher: iPadUnten, name: "iPad Pro 12,9 Zoll" },
  "tablet-hoch-800x1280": { klasse: "tablet-hoch", breite: 800, hoehe: 1280, dpr: 2, sicher: keiner, name: "Android-Tablet" },
  // iPad mit geteiltem Bildschirm (Split View): schmales Fenster auf großem Gerät. schirm: Gerätegröße (screen), die
  // das Spiel vom Telefon unterscheidet. Erwartet wird „Fenster vergrößern“, nicht „Bitte quer halten“ (Feedback 90).
  "tablet-geteilt-375x1024": { klasse: "tablet-geteilt", breite: 375, hoehe: 1024, dpr: 2, sicher: keiner, schirm: { b: 1024, h: 1366 }, name: "iPad Pro mit geteiltem Bildschirm" },
};

/** Browser-Kontext-Optionen für Playwright (Touch, mobile Viewport-Regeln). */
export const kontextOptionen = (g) => ({
  viewport: { width: g.breite, height: g.hoehe }, deviceScaleFactor: g.dpr, isMobile: true, hasTouch: true,
  ...(g.schirm ? { screen: { width: g.schirm.b, height: g.schirm.h } } : {}),
});

/** Simulierte sichere Ränder: vor jedem Laden als Stil auf :root setzen. */
export const sicherSkript = (g) => `(() => {
  const setze = () => { const s = document.documentElement.style;
    s.setProperty("--sicher-links", "${g.sicher.l}px"); s.setProperty("--sicher-rechts", "${g.sicher.r}px");
    s.setProperty("--sicher-oben", "${g.sicher.o}px"); s.setProperty("--sicher-unten", "${g.sicher.u}px"); };
  if (document.documentElement) setze(); else document.addEventListener("readystatechange", setze, { once: true });
})();`;
