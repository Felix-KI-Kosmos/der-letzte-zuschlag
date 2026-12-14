// Spielablauf: verbindet Zustand, Inhaltsdaten, Ton und Oberfläche.
import { daten, t, istVertont } from "./daten.js";
import { neuerZustand } from "./zustand.js";
import { erfuellt, raumGeloest, pflichtspuren, offeneExtras } from "./logik/bedingungen.js";
import { pruefe, pruefeBehauptung, fehlendesBeweismittel } from "./logik/pruefen.js";
import { hinweisZiel, hinweisZeilen } from "./logik/wertung.js";
import { fuehreAus } from "./aktionen.js";
import { nachZeit } from "./pausenuhr.js";

const ZAHLWOERTER = ["null", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];

export class Spiel {
  constructor({ stand, klang, testmodus }) {
    this.stand = stand;
    this.klang = klang;
    this.testmodus = testmodus;
    this.ui = null;
    this.beschaeftigt = 0;
    this.letzteZeit = null;
  }

  get z() { return this.stand.z; }
  erfuellt(bedingung) { return erfuellt(bedingung, this.z, daten); }
  aendere(funktion) { this.stand.aendere(funktion); }
  get raum() { return daten.raeume[this.z?.raum] ?? null; }

  // ---------- Spielstart ----------

  async neuesSpiel() {
    this.stand.starte(neuerZustand(daten.spiel.startinventar));
    await this.spieleSequenz("PROLOG");
    this.aendere((z) => { z.phase = "fallpfad"; z.raum = this.aktiverRaum(); });
    this.zeigeFallpfad();
  }

  async fortsetzen(gespeichert) {
    this.stand.starte(gespeichert);
    const z = this.z;
    if (z.phase === "prolog") return this.neuesSpiel();
    if (z.phase === "bericht") return this.zeigeBericht();
    if (z.phase === "raum") {
      this.klang.atmosphaere(daten.spiel.atmosphaere[z.raum]);
      this.ui.zeigeRaum();
    } else {
      this.zeigeFallpfad();
    }
    if (z.ausstehend?.length) await this.ablauf(() => this.#ausstehendeFortsetzen());
  }

  async #ausstehendeFortsetzen() {
    for (const eintrag of [...this.z.ausstehend]) {
      if (!this.z.ausstehend.includes(eintrag)) continue;
      if (eintrag.raetsel) await this.#nachLoesung(eintrag.raetsel, eintrag.ab, eintrag.schritt ?? 0);
      else if (eintrag.abschluss) await this.#raumAbschluss(eintrag.abschluss);
    }
  }

  aktiverRaum() {
    return daten.spiel.raeume.find((id) => !raumGeloest(id, this.z, daten)) ?? null;
  }

  zeigeFallpfad() {
    this.klang.atmosphaere(this.z.raum ? daten.spiel.atmosphaere[this.z.raum] : daten.spiel.atmosphaere.prolog);
    this.ui.zeigeFallpfad();
  }

  // ---------- Zeit ----------

  ticke(jetzt) {
    const pausiert = !this.z || this.z.phase === "bericht" || document.hidden || this.ui.aufStartbildschirm
      || document.body.classList.contains("fenster-zu-klein");
    if (pausiert) { this.letzteZeit = null; return; }
    if (this.letzteZeit !== null) this.z.spielzeit += Math.min(jetzt - this.letzteZeit, 60000);
    this.letzteZeit = jetzt;
    this.stand.speicher.speichern(this.z);
  }

  // ---------- Blockierende Abläufe ----------

  /** Führt einen Ablauf aus, währenddessen die Szene gesperrt ist (Klick oder Leertaste springt zur nächsten Zeile). */
  async ablauf(funktion) {
    this.beschaeftigt += 1;
    this.ui.blockieren(true);
    try {
      return await funktion();
    } finally {
      this.beschaeftigt -= 1;
      if (this.beschaeftigt === 0) this.ui.blockieren(false);
      this.ui.aktualisiere();
    }
  }

  // ---------- Räume ----------

  async betreteRaum(raumId) {
    this.aendere((z) => {
      z.phase = "raum";
      z.raum = raumId;
      z.ansichten = [];
      z.fokus = null;
    });
    this.klang.atmosphaere(daten.spiel.atmosphaere[raumId]);
    this.ui.zeigeRaum();
    const raum = daten.raeume[raumId];
    if (!this.z.flags[`betreten:${raumId}`]) {
      this.setze(`betreten:${raumId}`);
      await this.ablauf(() => fuehreAus(this, raum.einstieg));
    }
    if (raumGeloest(raumId, this.z, daten)) {
      // Wieder betretener, gelöster Raum: kein altes Raumziel, sondern „Gelöst“ und ob hier noch ein Extra wartet.
      this.ui.zielBanner(this.geloestText(raumId), t("UI_RAUM_GELOEST_TITEL"));
    } else {
      this.ui.zielBanner(t(raum.ziel));
    }
  }

  async oeffneAnsicht(id) {
    if (this.z.ansichten.at(-1) === id) return;
    this.aendere((z) => { z.ansichten.push(id); });
    this.ui.zeigeRaum();
    this.klang.effekt("klick");
    await fuehreAus(this, this.raum.ansichten[id].beim_oeffnen);
  }

  /** Zurück zum Fallpfad, z. B. aus einem bereits gelösten Raum. */
  verlasseRaum() {
    this.aendere((z) => { z.phase = "fallpfad"; z.ansichten = []; });
    this.zeigeFallpfad();
  }

  zurueck() {
    if (!this.z?.ansichten?.length || this.beschaeftigt) return false;
    this.aendere((z) => { z.ansichten.pop(); });
    this.ui.zeigeRaum();
    return true;
  }

  aktuelleAnsicht() {
    const id = this.z.ansichten?.at(-1);
    return id ? this.raum.ansichten[id] : this.raum;
  }

  async klickeHotspot(hotspot) {
    if (this.beschaeftigt) return;
    const item = this.ui.gewaehltesItem;
    if (item) {
      this.ui.waehleItem(null);
      const aktionen = hotspot.benutzen?.[item];
      if (!aktionen) {
        this.ui.toast("UI_PASST_NICHT");
        this.klang.effekt("falsch");
        return;
      }
      await this.ablauf(() => fuehreAus(this, aktionen));
      return;
    }
    await this.ablauf(() => fuehreAus(this, hotspot.aktionen));
  }

  // ---------- Sprache ----------

  /** Spricht vertonte Zeilen; stumme Texte (UI_…) werden übersprungen. */
  sage(ids) {
    return this.klang.sprich(ids.filter(istVertont));
  }

  async sageEinmal(id) {
    if (this.z.flags[`gesagt:${id}`]) return;
    this.setze(`gesagt:${id}`);
    await this.sage([id]);
  }

  /** Hanne meldet sich ungefragt mit einer Sprechblase, ohne den Spielfluss zu sperren. */
  hanneMeldetSich(id) {
    this.ui.hanneBlase(id);
    this.sage([id]);
  }

  // ---------- Zustand ----------

  nimm(item) {
    if (this.z.inventar.includes(item)) return;
    this.aendere((z) => { z.inventar.push(item); });
    this.klang.effekt("aufnehmen");
    this.ui.toast("UI_EINGESTECKT", { name: daten.gegenstaende[item].name });
  }

  weg(item) {
    if (!this.z.inventar.includes(item)) return;
    this.aendere((z) => { z.inventar = z.inventar.filter((i) => i !== item); });
    this.ui.toast("UI_ABGEGEBEN", { name: daten.gegenstaende[item].name });
  }

  setze(flag) {
    if (this.z.flags[flag]) return;
    this.aendere((z) => { z.flags[flag] = true; });
  }

  punkte(wert, grund) {
    this.aendere((z) => {
      z.punkte += wert;
      z.punktelog.push({ wert, grund, raum: z.raum });
    });
  }

  async optional(id) {
    if (this.z.optional[id]) return;
    this.aendere((z) => { z.optional[id] = true; });
    this.punkte(daten.spiel.punkte.optional, `optional:${id}`);
    this.klang.effekt("richtig");
    this.ui.toast("UI_OPTIONAL_GEFUNDEN");
    await fuehreAus(this, daten.spiel.optionale[id].aktionen);
  }

  // ---------- Dokumente ----------

  async zeigeDokument(id, optionen = {}) {
    this.setze(`gelesen:${id}`);
    this.klang.effekt("papier");
    const folge = await this.ui.dokument(id, optionen);
    if (folge?.aktionen) await fuehreAus(this, folge.aktionen);
    const brief = this.z.ausstehend.find((e) => e.raetsel && daten.raetsel[e.raetsel].typ === "brief");
    if (brief) await this.ablauf(() => this.#nachLoesung(brief.raetsel, brief.ab));
  }

  async zeigeMappe(mappe) {
    const folge = await this.ui.mappe(mappe);
    if (folge?.aktionen) await fuehreAus(this, folge.aktionen);
  }

  async zeigeFallakte(reiter) {
    const folge = await this.ui.fallakte(reiter);
    if (folge?.aktionen) await this.ablauf(() => fuehreAus(this, folge.aktionen));
  }

  /** Klick auf ein markierbares Wort oder die UV-Lampe im Brief-Rätsel. */
  async briefSchritt(flag) {
    this.setze(flag);
    const offen = Object.entries(daten.raetsel).find(([id, r]) => r.typ === "brief" && r.schritte.includes(flag) && !this.z.geloest[id]);
    if (!offen) return false;
    const [id, raetsel] = offen;
    if (!raetsel.schritte.every((s) => this.z.flags[s])) return false;
    this.#markiereGeloest(id, 1);
    this.klang.effekt("richtig");
    return id;
  }

  // ---------- Rätsel ----------

  async oeffneRaetsel(id) {
    const raetsel = daten.raetsel[id];
    if (this.z.geloest[id]) return;
    if (!this.erfuellt(raetsel.voraussetzung)) {
      if (raetsel.tuer) {
        this.ui.toast("UI_OFFENE_SPUREN", { spuren: this.offeneSpuren() });
        await this.sage(["DOOR_NOT_YET"]);
      }
      return;
    }
    this.aendere((z) => { z.fokus = id; });
    if (raetsel.typ === "brief") {
      await this.zeigeDokument(raetsel.dokument, { raetsel: id });
      return;
    }
    if (raetsel.typ === "beweiswand") {
      const fehlt = fehlendesBeweismittel(raetsel, this.z.inventar);
      if (fehlt) { await this.sage([fehlt.fehlt]); return; }
    }
    const ergebnis = await this.ui.raetselPanel(id);
    if (ergebnis === "geloest") await this.#nachLoesung(id, 1);
  }

  /** Prüft eine Eingabe aus einem Rätsel-Panel. Liefert { richtig, rueckmeldung } (Text-IDs). */
  pruefeEingabe(id, eingabe) {
    const raetsel = daten.raetsel[id];
    const ergebnis = pruefe(raetsel, eingabe);
    if (ergebnis.richtig) {
      this.#markiereGeloest(id, 1);
      this.klang.effekt("richtig");
      return { richtig: true, rueckmeldung: raetsel.richtig[0] ?? null };
    }
    this.#fehlversuch(id);
    if (raetsel.typ === "beweiswand") this.punkte(-daten.spiel.punkte.beweiswand_falsch, `falsch:${id}`);
    return { richtig: false, rueckmeldung: ergebnis.rueckmeldung ?? raetsel.falsch ?? null, feld: ergebnis.feld };
  }

  #fehlversuch(id) {
    this.klang.effekt("falsch");
    this.aendere((z) => { z.fehlversuche[id] = (z.fehlversuche[id] ?? 0) + 1; });
    if (this.z.fehlversuche[id] >= daten.spiel.fehlversuche_bis_hanne && !this.z.flags[`hanne_angeboten:${id}`]) {
      this.setze(`hanne_angeboten:${id}`);
      // Solange „Das passt noch nicht“ offen ist, wäre Hannes Satz nicht zu sehen, und „Nochmal“ bräche ihn ab (Feedback
      // 117). Sie wartet deshalb das Schließen ab und meldet sich kurz danach; ist das Rätsel dann gelöst, gar nicht.
      const melden = () => { if (!this.z?.geloest[id]) this.hanneMeldetSich(daten.spiel.allgemeine_hinweise.fehlversuche); };
      nachZeit(() => this.ui.nachRueckmeldung(() => nachZeit(melden, this.testmodus ? 0 : 400)), this.testmodus ? 0 : 1400);
    }
  }

  #markiereGeloest(id, ab) {
    const raetsel = daten.raetsel[id];
    this.aendere((z) => {
      z.geloest[id] = true;
      z.ausstehend.push({ raetsel: id, ab });
    });
    const p = daten.spiel.punkte;
    if (raetsel.tuer) this.punkte(p.tuer, `tuer:${id}`);
    else if (raetsel.pflicht) this.punkte(p.raetsel, `raetsel:${id}`);
  }

  /** Abschluss für Rätsel, die direkt im Bild gelöst werden (Rosette, Sicherungsfeld). */
  async imBildGeloest(id) {
    await this.ablauf(() => this.#nachLoesung(id, 1));
  }

  /** Löst ein Rätsel ohne Panel (Beobachtung, Gegenstand benutzen). */
  async loese(id) {
    if (this.z.geloest[id]) return;
    this.#markiereGeloest(id, 0);
    this.klang.effekt("richtig");
    this.ui.toast("UI_SPUR_GESICHERT", { name: t(daten.raetsel[id].titel), punkte: daten.spiel.punkte.raetsel });
    await this.#nachLoesung(id, 0);
  }

  /** Folgen einer Lösung. Der Fortschritt steht in „ausstehend“, damit ein Neuladen nichts doppelt abspielt. */
  async #nachLoesung(id, ab, schritt = 0) {
    const raetsel = daten.raetsel[id];
    if (schritt === 0) await this.sage(raetsel.richtig.slice(ab));
    const folgen = raetsel.bei_loesung ?? [];
    for (let i = schritt; i < folgen.length; i += 1) {
      await fuehreAus(this, [folgen[i]]);
      this.aendere((z) => {
        const eintrag = z.ausstehend.find((e) => e.raetsel === id);
        if (eintrag) eintrag.schritt = i + 1;
      });
    }
    this.aendere((z) => { z.ausstehend = z.ausstehend.filter((e) => e.raetsel !== id); });
    if (raetsel.tuer) await this.#raumAbschluss(raetsel.raum);
  }

  // ---------- Konfrontation ----------

  aktuelleBehauptung(id) {
    const raetsel = daten.raetsel[id];
    return raetsel.behauptungen[this.z.teil[id]?.index ?? 0] ?? null;
  }

  /** Legt einen Beweis bzw. ein markiertes Wort vor. Liefert { richtig, zeilen, fertig }. */
  async legeVor(id, eingabe) {
    const raetsel = daten.raetsel[id];
    const behauptung = this.aktuelleBehauptung(id);
    if (pruefeBehauptung(behauptung, eingabe)) {
      this.klang.effekt("richtig");
      this.punkte(daten.spiel.punkte.behauptung, `behauptung:${behauptung.id}`);
      this.aendere((z) => { z.teil[id] = { index: (z.teil[id]?.index ?? 0) + 1 }; });
      const fertig = this.z.teil[id].index >= raetsel.behauptungen.length;
      if (fertig) this.#markiereGeloest(id, 0);
      return { richtig: true, zeilen: behauptung.ok, fertig };
    }
    this.#fehlversuch(id);
    if (behauptung.wort) return { richtig: false, zeilen: [behauptung.falsches_wort] };
    this.punkte(-daten.spiel.punkte.beweis_falsch, `beweis_falsch:${behauptung.id}`);
    const anzahl = this.z.fehlversuche[id];
    return { richtig: false, zeilen: [raetsel.falsch[(anzahl - 1) % raetsel.falsch.length]] };
  }

  // ---------- Tür und Raumabschluss ----------

  async tuer() {
    const raum = this.raum;
    if (!raum?.tuer) return;
    if (this.z.geloest[raum.tuer]) { this.verlasseRaum(); return; }
    for (const regel of raum.tuer_vorher ?? []) {
      if (this.erfuellt(regel.wenn)) {
        await fuehreAus(this, regel.dann);
        return;
      }
    }
    await this.oeffneRaetsel(raum.tuer);
  }

  async #raumAbschluss(raumId) {
    const raum = daten.raeume[raumId];
    if (!this.z.ausstehend.some((e) => e.abschluss === raumId)) {
      this.aendere((z) => { z.ausstehend.push({ abschluss: raumId }); });
    }
    this.klang.effekt("tuer");
    await this.sage(raum.abschluss.sage ?? []);
    await this.ui.raumAbschluss(raumId);
    await fuehreAus(this, raum.abschluss.danach);
    if (raum.abschluss.sequenz) await this.spieleSequenz(raum.abschluss.sequenz);
    this.aendere((z) => {
      z.ausstehend = z.ausstehend.filter((e) => e.abschluss !== raumId);
      z.phase = "fallpfad";
      z.ansichten = [];
      z.raum = this.aktiverRaum();
    });
    this.zeigeFallpfad();
  }

  // ---------- Sequenzen und Ende ----------

  async spieleSequenz(id) {
    const sequenz = daten.sequenzen[id];
    await this.ui.sequenz(sequenz);
    await fuehreAus(this, sequenz.danach);
  }

  zeigeBericht() {
    this.aendere((z) => { z.phase = "bericht"; z.beendet = true; });
    this.klang.atmosphaere(daten.spiel.atmosphaere.epilog);
    this.ui.zeigeBericht();
  }

  // ---------- Hinweise ----------

  hinweisZiel() {
    if (this.z.phase !== "raum") return null;
    return hinweisZiel(this.z, daten);
  }

  /** Kauft die nächste Hinweisstufe für das aktuelle Ziel und spricht sie. */
  async kaufeHinweis(ziel) {
    const stufe = this.z.hinweise[ziel.schluessel] ?? 0;
    if (stufe >= ziel.hinweise.length) return;
    const kosten = daten.spiel.punkte.hinweis[stufe];
    const zeilen = hinweisZeilen(ziel.hinweise[stufe], this.z, daten);
    if (!this.z.flags.hinweis_kosten_gehoert) {
      this.setze("hinweis_kosten_gehoert");
      zeilen.unshift(daten.spiel.allgemeine_hinweise.kosten);
    }
    this.aendere((z) => {
      z.hinweise[ziel.schluessel] = stufe + 1;
      z.fokus = ziel.raetsel;
    });
    this.punkte(-kosten, `hinweis:${ziel.schluessel}:${stufe + 1}`);
    await this.sage(zeilen);
  }

  /** Namen der noch fehlenden Pflichtspuren des aktuellen Raums, kommagetrennt. */
  offeneSpuren() {
    return pflichtspuren(this.z.raum, this.z, daten).offen.map((id) => t(id)).join(", ");
  }

  /** Bannertext im wieder betretenen, gelösten Raum: Anzahl der offenen Extras (Einzahl/Mehrzahl) oder „alles gefunden“. */
  geloestText(raumId) {
    const n = offeneExtras(raumId, this.z, daten);
    if (n === 0) return t("UI_RAUM_GELOEST_FERTIG");
    if (n === 1) return t("UI_RAUM_GELOEST_EXTRAS");
    return t("UI_RAUM_GELOEST_EXTRAS_MEHR", { n: ZAHLWOERTER[n] ?? String(n) });
  }

  /** Was Hanne sagt, wenn es kein offenes Rätsel gibt. */
  hanneOhneZiel() {
    const h = daten.spiel.allgemeine_hinweise;
    if (this.z.phase === "raum" && raumGeloest(this.z.raum, this.z, daten)) {
      return offeneExtras(this.z.raum, this.z, daten) > 0 ? h.raum_geloest : h.raum_geloest_alles;
    }
    if (this.z.phase === "raum" && this.erfuellt(`pflicht:${this.z.raum}`)) return h.erledigt;
    return h.erkunden;
  }
}
