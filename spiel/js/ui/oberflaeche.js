// Oberfläche: verwaltet die Ebenen der Bühne und verbindet sie mit dem Spielablauf.
import { daten, t, bildPfad, istVertont } from "../daten.js";
import { nachZeit } from "../pausenuhr.js";
import { h, icon, knopf } from "./dom.js";
import { pflichtspuren, raumGeloest } from "../logik/bedingungen.js";
import { raumSterne } from "../logik/wertung.js";
import { initDialoge, oeffneDialog, schliesseAlleDialoge } from "./dialog.js";
import { initFeedback, nachFeedback } from "./feedback.js";
import { renderSzene, fokusInSzene } from "./szene.js";
import { renderHud, renderInventar, raumUhrzeit } from "./hud.js";
import { Untertitel } from "./untertitel.js";
import { zeigeDokument, zeigeMappe } from "./dokument.js";
import { zeigeFallakte } from "./fallakte.js";
import { zeigeHanne } from "./hanne.js";
import { spieleSequenz } from "./sequenz.js";
import { startBildschirm, fallpfadBildschirm, abschlussBildschirm, berichtBildschirm, mitwirkendeInhalt } from "./bildschirme.js";
import { zeigeMenue, zeigeEinstellungen, frage } from "./menue.js";
import { zeigeRaetselPanel } from "./raetsel/panel.js";
import { zeigeKonfrontation } from "./raetsel/konfrontation.js";

export class Oberflaeche {
  constructor({ spiel, buehne, einstellungen, einstellungenAendern, speicher, reduziert }) {
    this.spiel = spiel;
    this.buehne = buehne;
    this.einstellungen = einstellungen;
    this.einstellungenAendern = einstellungenAendern;
    this.speicher = speicher;
    this.reduziert = reduziert;
    const ebene = (name) => buehne.querySelector(`[data-ebene="${name}"]`);
    this.szene = ebene("szene");
    this.hud = ebene("hud");
    this.inventar = ebene("inventar");
    this.zurueckEbene = ebene("zurueck");
    this.bildschirm = ebene("bildschirm");
    this.blocker = ebene("blocker");
    this.banner = ebene("banner");
    this.toasts = ebene("toasts");
    this.cursorItem = ebene("cursor");
    this.untertitel = new Untertitel(ebene("untertitel"), ebene("blase"), einstellungen, () => spiel.klang.weiter());
    initDialoge(ebene("dialoge"), t("UI_MEHR_UNTEN"));
    initFeedback(ebene("feedback"));
    this.gewaehltesItem = null;
    this.inventarStart = 0;
    this.sequenzLaeuft = false;
    this.zeichnenGeplant = false;
    this.blocker.addEventListener("click", () => spiel.klang.weiter());
    this.szene.addEventListener("contextmenu", (e) => {
      if (!this.gewaehltesItem) return;
      e.preventDefault();
      this.waehleItem(null);
    });
    // Der gewählte Gegenstand folgt nur der Maus; mit Touch zeigt die Auswahlleiste „In der Hand: …“.
    buehne.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") this.#bewegeCursorItem(e); });
    // Neue Bühnengröße (Drehen, Fenster, Safari-Leisten): Szene neu einpassen, Trefferflächen neu berechnen.
    buehne.addEventListener("buehne-geaendert", () => this.planeNeuzeichnen());
  }

  // ---------- Grundzustand ----------

  get aufStartbildschirm() { return Boolean(this.bildschirm.querySelector(":scope > .start")) && !this.bildschirm.hidden; }

  get imRaum() { return this.spiel.z?.phase === "raum" && this.bildschirm.hidden; }

  /** Wird nach jeder Zustandsänderung aufgerufen; zeichnet höchstens einmal pro Frame neu. */
  planeNeuzeichnen() {
    if (this.zeichnenGeplant) return;
    this.zeichnenGeplant = true;
    requestAnimationFrame(() => {
      this.zeichnenGeplant = false;
      this.aktualisiere();
    });
  }

  aktualisiere() {
    if (!this.imRaum) return;
    renderSzene(this.szene, this.spiel);
    renderHud(this.hud, this.spiel);
    renderInventar(this.inventar, this.spiel);
    const inAnsicht = this.spiel.z.ansichten.length > 0;
    this.zurueckEbene.replaceChildren(inAnsicht
      ? knopf(t("UI_ZURUECK"), { klasse: "zweit", icon: "zurueck", dataset: { zurueck: "" }, onclick: () => this.spiel.zurueck() })
      : "");
  }

  #raumEbenen(sichtbar) {
    for (const el of [this.szene, this.hud, this.inventar, this.zurueckEbene]) el.hidden = !sichtbar;
  }

  blockieren(an) {
    this.blocker.hidden = !an;
    this.buehne.classList.toggle("blockiert", an);
  }

  // ---------- Bildschirme ----------

  zeigeStart({ neu, fortsetzen }) {
    schliesseAlleDialoge();
    this.#raumEbenen(false);
    startBildschirm(this.bildschirm, {
      hatSpielstand: Boolean(this.speicher.laden()),
      neu,
      fortsetzen,
      einstellungen: () => this.oeffneEinstellungen(),
      mitwirkende: () => this.zeigeMitwirkende(),
    });
  }

  zeigeFallpfad() {
    schliesseAlleDialoge();
    this.#raumEbenen(false);
    this.waehleItem(null);
    fallpfadBildschirm(this.bildschirm, this.spiel);
  }

  zeigeRaum() {
    this.bildschirm.hidden = true;
    this.bildschirm.replaceChildren();
    this.#raumEbenen(true);
    this.aktualisiere();
    fokusInSzene(this.szene);
  }

  async sequenz(sequenz) {
    const warImRaum = this.imRaum;
    this.waehleItem(null);
    await spieleSequenz(this.bildschirm, this.spiel, sequenz);
    if (warImRaum) this.zeigeRaum();
  }

  async wiederholeSequenz(id) {
    await this.spiel.spieleSequenz(id);
    this.zeigeFallpfad();
  }

  async raumAbschluss(raumId) {
    this.#raumEbenen(false);
    this.spiel.klang.effekt("konfetti");
    await abschlussBildschirm(this.bildschirm, this.spiel, raumId, { reduziert: this.reduziert || this.spiel.testmodus });
  }

  zeigeZusammenfassung(raumId) {
    const raum = daten.raeume[raumId];
    if (!raum) return Promise.resolve(null);
    const dialog = oeffneDialog({ klasse: "zusammenfassung-dialog", titel: raum.name, schliessenText: t("UI_SCHLIESSEN") });
    // Das Finale (R5) hat keinen Raumabschluss: dann ein allgemeiner Satz statt eines Laufzeitfehlers.
    const text = raum?.abschluss?.zusammenfassung ? t(raum.abschluss.zusammenfassung) : t("UI_FINALE_GELOEST");
    const sterne = raumSterne(this.spiel.z, raumId);
    dialog.inhalt.append(
      h("div", { class: "sterne-zeile", "aria-label": `${sterne} / 3` }, [1, 2, 3].map((i) => icon("stern", i > sterne ? "i leer" : "i"))),
      h("h3", { class: "zwischentitel", text: t("UI_WAS_WIR_WISSEN") }),
      h("p", { text }),
      h("div", { class: "aktionen" }, knopf(t("UI_RAUM_BETRETEN"), {
        icon: raum.icon, dataset: { betreten: raumId },
        onclick: () => { dialog.schliessen(null); this.spiel.betreteRaum(raumId); },
      })));
    return dialog.ergebnis;
  }

  zeigeBericht() {
    schliesseAlleDialoge();
    this.#raumEbenen(false);
    berichtBildschirm(this.bildschirm, this.spiel, {
      nochmal: () => this.spiel.neuesSpiel(),
      hauptmenue: () => this.hauptmenue(),
    });
  }

  hauptmenue() {
    this.spiel.klang.stoppe();
    this.spiel.klang.atmosphaere(daten.spiel.atmosphaere.prolog);
    this.zeigeStart(this.startAktionen);
  }

  // ---------- Hinweisebenen ----------

  untertitelZeigen(id) {
    this.untertitel.zeige(id);
  }

  /** Wartet, bis die Rückmeldung zu einer Eingabe geschlossen ist (ohne offene Rückmeldung sofort). */
  nachRueckmeldung(fn) {
    nachFeedback(fn);
  }

  hanneBlase(id) {
    this.untertitel.alsBlase(id);
  }

  toast(id, werte) {
    const el = h("div", { class: "toast", role: "status" }, t(id, werte));
    this.toasts.append(el);
    nachZeit(() => el.remove(), this.spiel.testmodus ? 300 : 2800);
  }

  /** Raumziel-Banner: kommt herein, steht kurz und zieht dann nach oben in die Spielleiste (Raumname zeigt es erneut). */
  zielBanner(text, titel = t("UI_RAUMZIEL")) {
    this.bannerTimer?.stopp();
    this.bannerWeg?.stopp();
    const banner = h("div", { class: "banner" },
      h("span", { class: "scheibchen", "aria-hidden": "true" }, icon(titel === t("UI_RAUMZIEL") ? "lupe" : "haken")),
      h("div", {}, h("small", { text: titel }), h("b", { text })));
    this.banner.replaceChildren(banner);
    this.banner.hidden = false;
    this.bannerWeg = nachZeit(() => banner.classList.add("weg"), 3500);
    this.bannerTimer = nachZeit(() => { this.banner.hidden = true; }, 4000);
  }

  /** Raumziel erneut zeigen (Raumname in der Spielleiste, Menü). Im gelösten Raum: „Gelöst“ und offene Extras. */
  zeigeRaumziel() {
    const spiel = this.spiel;
    const raum = spiel.raum;
    if (!raum) return;
    if (raumGeloest(raum.id, spiel.z, daten)) {
      this.zielBanner(spiel.geloestText(raum.id), t("UI_RAUM_GELOEST_TITEL"));
      return;
    }
    this.zielBanner(t(raum.ziel));
    spiel.sage([raum.ziel]);
  }

  // ---------- Inventar ----------

  waehleItem(id) {
    // Telefon quer: Auf- und Zuklappen des Inventars folgt nach jeder Auswahl wieder der Vorgabe (ui/hud.js)
    if (id !== this.gewaehltesItem) this.inventarZu = undefined;
    this.gewaehltesItem = id;
    this.buehne.classList.toggle("item-gewaehlt", Boolean(id));
    this.cursorItem.replaceChildren(id ? h("img", { src: bildPfad(daten.gegenstaende[id].bild), alt: "" }) : "");
    if (this.imRaum) {
      renderHud(this.hud, this.spiel);
      renderInventar(this.inventar, this.spiel);
    }
  }

  klickeItem(id) {
    this.spiel.klang.effekt("klick");
    if (this.gewaehltesItem && this.gewaehltesItem !== id) {
      this.waehleItem(null);
      this.toast("UI_KOMBI_NICHT");
      return;
    }
    this.waehleItem(this.gewaehltesItem === id ? null : id);
  }

  #bewegeCursorItem(e) {
    if (!this.gewaehltesItem) return;
    const rahmen = this.buehne.getBoundingClientRect();
    const massstab = rahmen.width / this.buehne.offsetWidth;
    this.cursorItem.style.transform = `translate(${(e.clientX - rahmen.left) / massstab + 14}px, ${(e.clientY - rahmen.top) / massstab + 14}px)`;
  }

  zeigeGegenstand(id) {
    const g = daten.gegenstaende[id];
    const dialog = oeffneDialog({ klasse: "gegenstand-dialog", titel: g.name, schliessenText: t("UI_SCHLIESSEN") });
    let rueckseite = false;
    const zeichne = () => {
      const knoepfe = [];
      if (g.rueckseite) {
        knoepfe.push(knopf(t("UI_DREHEN"), {
          klasse: "zweit", icon: "drehen", dataset: { drehen: id },
          onclick: () => {
            rueckseite = !rueckseite;
            zeichne();
            if (rueckseite) { this.spiel.klang.stoppe(); this.spiel.sage([g.rueckseite]); }
          },
        }));
      }
      if (g.dokument) knoepfe.push(knopf(t("UI_LESEN"), { klasse: "zweit", icon: "fallakte", onclick: () => this.spiel.zeigeDokument(g.dokument) }));
      dialog.inhalt.replaceChildren(
        h("div", { class: `gegenstand-bild${rueckseite ? " rueckseite" : ""}` },
          h("img", { src: bildPfad(g.bild), alt: "" }),
          rueckseite ? h("p", { class: "gravur" }, t(g.rueckseite_text).split("\n").map((z) => h("span", { text: z }))) : null),
        h("p", { class: "beschreibung", text: t(rueckseite ? g.rueckseite : g.beschreibung) }),
        knoepfe.length ? h("div", { class: "aktionen" }, knoepfe) : "");
    };
    zeichne();
    if (istVertont(g.beschreibung)) this.spiel.sage([g.beschreibung]);
    return dialog.ergebnis.then(() => this.spiel.klang.stoppe());
  }

  // ---------- Dialoge ----------

  dokument(id, optionen) { return zeigeDokument(this.spiel, id, optionen); }
  mappe(mappe) { return zeigeMappe(this.spiel, mappe); }
  fallakte(reiter) { return zeigeFallakte(this.spiel, reiter); }

  raetselPanel(id) {
    return daten.raetsel[id].typ === "konfrontation" ? zeigeKonfrontation(this.spiel, id) : zeigeRaetselPanel(this.spiel, id);
  }

  raetselOffen() {
    return Boolean(document.querySelector(".dialog-huelle:last-child :is(.raetsel-dialog, .konfrontation-dialog)"));
  }

  oeffneHanne() {
    if (this.spiel.beschaeftigt && !this.raetselOffen()) return;
    zeigeHanne(this.spiel);
  }

  klickeTuer() {
    if (this.spiel.beschaeftigt) return;
    this.spiel.ablauf(() => this.spiel.tuer());
  }

  oeffneMenue() {
    const spiel = this.spiel;
    zeigeMenue({
      imRaum: spiel.z.phase === "raum",
      // Telefon quer: Uhrzeit und Punkte stehen statt in der Spielleiste im Menü.
      status: spiel.z.phase === "raum" && spiel.raum ? { uhrzeit: raumUhrzeit(spiel), punkte: spiel.z.punkte } : null,
      raumziel: () => this.zeigeRaumziel(),
      fallpfad: () => spiel.verlasseRaum(),
      einstellungen: () => this.oeffneEinstellungen(),
      hauptmenue: () => this.hauptmenue(),
    });
  }

  oeffneEinstellungen() {
    return zeigeEinstellungen({
      einstellungen: this.einstellungen,
      aendern: this.einstellungenAendern,
      zuruecksetzen: () => {
        this.speicher.loeschen();
        this.hauptmenue();
      },
    });
  }

  /** Liste der Pflichtspuren des Raums: gefunden oder noch offen. */
  zeigeSpuren() {
    const raum = this.spiel.raum;
    const { liste, gefunden, gesamt } = pflichtspuren(raum.id, this.spiel.z, daten);
    const dialog = oeffneDialog({ klasse: "spuren-dialog", titel: t("UI_SPUREN_TITEL", { raum: raum.name }), schliessenText: t("UI_SCHLIESSEN") });
    dialog.inhalt.append(
      h("div", { class: "spuren-stand" },
        h("div", { class: "balken", "aria-hidden": "true" }, h("i", { class: gefunden ? "" : "leer", style: { width: `${(gefunden / gesamt) * 100}%` } })),
        h("b", { text: `${gefunden}/${gesamt}` })),
      h("ul", { class: "spurliste" }, liste.map((s) => h("li", { class: s.gefunden ? "gefunden" : "offen" },
        h("span", { class: "scheibchen", "aria-hidden": "true" }, icon(s.gefunden ? "haken" : "lupe")),
        h("span", { class: "name", text: t(s.name) }), h("small", { text: t(s.gefunden ? "UI_SPUR_GEFUNDEN" : "UI_SPUR_OFFEN") })))));
  }

  zeigeMitwirkende() {
    const dialog = oeffneDialog({ klasse: "mitwirkende-dialog", titel: t("UI_MITWIRKENDE"), schliessenText: t("UI_SCHLIESSEN") });
    dialog.inhalt.append(mitwirkendeInhalt());
  }

  frageNeuesSpiel() {
    return frage(t("UI_NEUES_SPIEL_FRAGE"), t("UI_JA_NEU"));
  }
}
