// Sprachspur mit Warteschlange, Effekte und Atmosphäre (beide per Web Audio erzeugt).
import { audioPfad, dauerVon } from "./daten.js";
import { nachZeit } from "./pausenuhr.js";

// 50 ms Stille (WAV, 8 kHz, 8 bit): gibt auf iOS beim ersten Antippen das Sprach-Element frei.
const STILLE = "data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA";

const PAUSE_NACH_ZEILE = 250;
const TESTMODUS_ZEILE = 30;
// Sicherheitsnetz: so lange darf eine Zeile über ihre Sprechdauer hinaus auf Laden und Ende-Ereignis warten.
const NETZ_VOR_START = 8000;
const NETZ_NACH_START = 3000;
// Ein Tipp, der gesperrten Ton einschaltet, überspringt die Zeile nicht (derselbe Tipp löst auch „Weiter“ aus).
const SCHUTZ_NACH_FREIGABE = 700;

/*
 * Sprache und Safari (iPhone, iPad, Mac): Safari lässt play() nur aus einer Nutzergeste heraus zu. Die Freigabe gilt
 * je Audio-Element, nicht für die Seite. Ein neues Element je Zeile spielt deshalb nur, solange es höchstens etwa 1 s
 * nach dem Ende der vorigen Zeile startet; nach jeder längeren Lücke (langsames Netz, übersprungene Zeile, Pause)
 * blieben alle weiteren Zeilen stumm. Deshalb gibt es genau EIN Sprach-Element: Es wird bei der ersten Berührung
 * freigegeben und spielt danach jede Zeile, auch ohne neue Geste. Wird play() trotzdem abgelehnt, läuft die Zeile
 * stumm nach Zeit weiter, ein Hinweis erscheint, und die nächste Berührung startet die Zeile mit Ton von vorn.
 *
 * „Ton aus“ (oder Sprache auf 0): Die Zeile wird gar nicht erst abgespielt, sie steht für ihre Sprechdauer als
 * Untertitel. Ein stumm gestartetes Element meldet in Safari nach wenigen Millisekunden „ended“ (Feedback 108), der
 * ganze Prolog liefe in Sekunden durch. Wer mitten in einer Zeile stumm schaltet, hört nichts mehr (muted), die Zeile
 * läuft normal zu Ende. Der stille Ton zur Freigabe läuft immer unstumm, sonst zählt er für Safari nicht.
 */
export class Klang {
  constructor({ testmodus, einstellungen, beiZeile, beiTonGesperrt = () => {}, neuesAudio = () => new Audio() }) {
    this.testmodus = testmodus;
    this.einstellungen = einstellungen;
    this.beiZeile = beiZeile;
    this.beiTonGesperrt = beiTonGesperrt;
    this.neuesAudio = neuesAudio;
    this.kontext = null;
    this.kette = Promise.resolve();
    this.aktuell = null;
    this.generation = 0;
    this.atmoName = null;
    this.atmoKnoten = null;
    this.pausiert = false;
    this.beimFortsetzen = [];
    this.stimme = null; // das eine Audio-Element für alle Sprachzeilen
    this.stimmeFrei = false; // hat schon einmal gespielt, ist also von Safari freigegeben
    this.aufStimme = null; // Zeile, die gerade im Element geladen ist (null: nichts oder der stille Ton)
    this.stilleGeladen = false;
    this.gesperrtGemeldet = -Infinity; // Zeitpunkt des letzten Hinweises „Kein Ton?“
  }

  /** Hält Sprache, Atmosphäre und Effekte an (z. B. solange das Fenster zu klein ist). Zeitgeber hält die Pausenuhr an. */
  pausieren() {
    if (this.pausiert) return;
    this.pausiert = true;
    if (this.aufStimme) this.stimme.pause();
    if (this.kontext?.state === "running") this.kontext.suspend().catch(() => {});
  }

  fortsetzen() {
    if (!this.pausiert) return;
    this.pausiert = false;
    if (this.kontext && this.kontext.state !== "running") this.kontext.resume().catch(() => {});
    // Läuft eine Zeile nur noch stumm nach Zeit (gesperrt oder Ladefehler), bleibt es dabei.
    const eintrag = this.aufStimme && this.aufStimme === this.aktuell && !this.aufStimme.stumm ? this.aufStimme : null;
    if (eintrag && this.#tonAus()) {
      // Inzwischen stumm geschaltet: nicht stumm weiterspielen (endet in Safari sofort), der Rest läuft nach Zeit.
      const el = this.stimme;
      eintrag.ohneTon(false, Number.isFinite(el.duration) ? Math.max(1200, (el.duration - el.currentTime) * 1000) : undefined);
    } else if (eintrag) this.#spiele(eintrag);
    const warten = this.beimFortsetzen;
    this.beimFortsetzen = [];
    warten.forEach((r) => r());
  }

  /** Erfüllt sich sofort oder, falls pausiert, beim Fortsetzen. */
  #bereit() {
    return this.pausiert ? new Promise((r) => this.beimFortsetzen.push(r)) : Promise.resolve();
  }

  /** Das Sprach-Element, beim ersten Zugriff erzeugt. Seine Ereignisse gelten immer der Zeile, die gerade geladen ist. */
  #stimme() {
    if (this.stimme) return this.stimme;
    const el = this.neuesAudio();
    el.preload = "auto";
    const zeile = () => (this.aufStimme && this.aufStimme === this.aktuell ? this.aufStimme : null);
    el.addEventListener("playing", () => {
      // Safari meldet „playing“ auch nach einem abgelehnten play() (Feedback 109): Dann ist das Element angehalten
      // und hat nichts geladen. Das zählt weder als Freigabe noch als Start der Zeile.
      if (el.paused || el.readyState < 3) return;
      if (!el.muted) this.stimmeFrei = true;
      zeile()?.laeuft();
    });
    el.addEventListener("ended", () => zeile()?.fertig());
    el.addEventListener("error", () => zeile()?.ohneTon());
    this.stimme = el;
    this.lautstaerkenAnwenden();
    return el;
  }

  /** Startet die geladene Zeile oder setzt sie fort. Lehnt der Browser ab, läuft sie stumm nach Zeit weiter. */
  #spiele(eintrag) {
    const el = this.stimme;
    let versprechen;
    try { versprechen = el.play(); } catch { versprechen = Promise.reject(new Error("play")); }
    Promise.resolve(versprechen).catch((fehler) => {
      // Abgebrochen, weil inzwischen pausiert oder eine andere Zeile geladen wurde: kein Fehler dieser Zeile.
      if (this.aufStimme !== eintrag || this.aktuell !== eintrag || this.pausiert || !el.paused) return;
      eintrag.ohneTon(fehler?.name === "NotAllowedError");
    });
  }

  /**
   * Gibt den Ton frei. Wird bei jeder Berührung, jedem Klick und jeder Taste aufgerufen (Autoplay-Regeln der Browser;
   * iOS zählt nur touchend, click und Tasten als Geste, deshalb darf ein Versuch scheitern und der nächste klappt).
   */
  entsperren() {
    if (this.testmodus) return;
    // iOS: Als „Wiedergabe“ läuft der Ton auch bei stummgeschaltetem Klingelton, und Sprache und Web Audio teilen
    // sich eine Tonsitzung (sonst wechselt sie bei jeder Zeile und die Atmosphäre setzt aus).
    try { if (navigator.audioSession && navigator.audioSession.type !== "playback") navigator.audioSession.type = "playback"; } catch { /* nicht unterstützt */ }
    const Kontext = window.AudioContext ?? window.webkitAudioContext;
    if (Kontext && !this.kontext) {
      this.kontext = new Kontext();
      this.atmoBus = this.kontext.createGain();
      this.effektBus = this.kontext.createGain();
      this.atmoBus.connect(this.kontext.destination);
      this.effektBus.connect(this.kontext.destination);
      this.lautstaerkenAnwenden();
      if (this.atmoName) this.atmosphaere(this.atmoName, true);
    }
    // Der Kontext startet auf iOS angehalten und hält nach Unterbrechungen (Anruf, App-Wechsel) wieder an.
    if (this.kontext && this.kontext.state !== "running" && !this.pausiert) this.kontext.resume().catch(() => {});
    if (this.pausiert) return;
    const el = this.#stimme();
    const eintrag = this.aufStimme && this.aufStimme === this.aktuell ? this.aufStimme : null;
    if (eintrag?.gesperrt) {
      // Die Zeile lief bisher stumm: mit dieser Geste von vorn und mit Ton.
      eintrag.freigabe = performance.now();
      this.#spiele(eintrag);
    } else if (!eintrag && !this.aktuell && !this.stimmeFrei) {
      // Noch nie gespielt und gerade keine Zeile: stiller Ton aus der Geste heraus gibt das Element frei.
      // (Quelle nur einmal setzen: Jede Berührung löst mehrere Ereignisse aus, neues Laden bräche den Versuch davor ab.)
      if (!this.stilleGeladen) { el.src = STILLE; this.stilleGeladen = true; }
      el.muted = false; // auch bei „Ton aus“: Stille stört nicht, und nur unstumm gilt die Freigabe
      Promise.resolve(el.play()).catch(() => {});
    }
  }

  /** Ton ist freigegeben: Das Sprach-Element hat schon gespielt, und der Kontext für Effekte läuft (wo es ihn gibt). */
  get entsperrt() {
    return this.testmodus || (this.stimmeFrei && (!this.kontext || this.kontext.state === "running"));
  }

  /** „Ton aus“ oder Sprache ganz heruntergeregelt: Sprachzeilen sind dann nur zu lesen. */
  #tonAus() {
    return Boolean(this.einstellungen.stumm) || this.einstellungen.sprache === 0;
  }

  lautstaerkenAnwenden() {
    const e = this.einstellungen;
    const faktor = e.stumm ? 0 : 1;
    if (this.stimme) {
      // iPhone und iPad ignorieren volume (dort regeln nur die Gerätetasten); muted wirkt überall. Stumm geschaltet
      // wird nur eine laufende Zeile: Neue Zeilen spielen bei „Ton aus“ gar nicht, der stille Ton bleibt unstumm.
      this.stimme.volume = Math.min(1, Math.max(0, (e.sprache ?? 1) * faktor));
      this.stimme.muted = this.#tonAus() && Boolean(this.aufStimme);
    }
    if (!this.kontext) return;
    const jetzt = this.kontext.currentTime;
    this.atmoBus.gain.setTargetAtTime(e.atmosphaere * faktor * 0.5, jetzt, 0.1);
    this.effektBus.gain.setTargetAtTime(e.effekte * faktor * 0.6, jetzt, 0.05);
  }

  /** Spricht Zeilen nacheinander. Das Versprechen erfüllt sich, wenn alle gesprochen oder übersprungen sind. */
  sprich(ids) {
    const liste = Array.isArray(ids) ? ids : [ids];
    const generation = this.generation;
    this.kette = this.kette.then(async () => {
      for (const id of liste) {
        await this.#bereit();
        if (generation !== this.generation) return;
        await this.#zeile(id);
      }
    });
    return this.kette;
  }

  /** Beendet die laufende Zeile vorzeitig. */
  weiter() {
    const eintrag = this.aktuell;
    if (!eintrag) return;
    // Derselbe Tipp hat eben erst den gesperrten Ton eingeschaltet: Die Zeile soll jetzt zu hören sein.
    if (eintrag.freigabe && performance.now() - eintrag.freigabe < SCHUTZ_NACH_FREIGABE) return;
    eintrag.fertig();
  }

  /** Bricht die laufende Zeile und alle wartenden ab. */
  stoppe() {
    this.generation += 1;
    this.aktuell?.fertig();
  }

  #zeile(id) {
    return new Promise((erfuellen) => {
      let timer = null;
      const dauer = Math.max(1.2, dauerVon(id) || 2.5) * 1000;
      const nach = (ms) => { timer?.stopp(); timer = nachZeit(eintrag.fertig, ms); };
      const eintrag = {
        id,
        gesperrt: false, // play() wurde abgelehnt, die nächste Berührung startet die Zeile mit Ton
        stumm: false, // läuft nur nach Zeit (gesperrt oder Ladefehler)
        freigabe: 0,
        fertig: () => {
          if (this.aktuell !== eintrag) return;
          this.aktuell = null;
          timer?.stopp();
          if (this.aufStimme === eintrag) {
            this.aufStimme = null;
            this.stimme.pause();
          }
          this.beiZeile(null);
          nachZeit(erfuellen, this.testmodus ? 0 : PAUSE_NACH_ZEILE);
        },
        /** Der Ton läuft (erstmals, nach Puffern oder nach der Freigabe): Sicherheitsnetz an die Restzeit anpassen. */
        laeuft: () => {
          const el = this.stimme;
          if (eintrag.gesperrt) {
            // Bisher stumm nach Zeit, jetzt mit Ton von vorn: Untertitel-Seiten neu takten.
            eintrag.gesperrt = false;
            this.beiZeile(id);
          }
          eintrag.stumm = false;
          const rest = Number.isFinite(el.duration) ? Math.max(0, el.duration - el.currentTime) * 1000 : dauer;
          nach(rest + NETZ_NACH_START);
        },
        /** Kein Ton (abgelehnt oder Datei nicht ladbar): Die Zeile bleibt für ihre Sprechdauer als Untertitel stehen. */
        ohneTon: (gesperrt = false, ms = dauer) => {
          if (this.aktuell !== eintrag) return;
          if (!eintrag.stumm) nach(ms);
          eintrag.stumm = true;
          eintrag.gesperrt = gesperrt;
          // Hinweis je stummer Zeile, aber nicht öfter als alle 8 s und nicht, wenn der Ton ohnehin aus ist.
          const jetzt = performance.now();
          if (gesperrt && jetzt - this.gesperrtGemeldet > 8000 && !this.#tonAus()) {
            this.gesperrtGemeldet = jetzt;
            this.beiTonGesperrt();
          }
        },
      };
      this.aktuell = eintrag;
      this.beiZeile(id);
      if (this.testmodus) return nach(TESTMODUS_ZEILE);
      // Ton aus: nichts abspielen, die Zeile steht für ihre Sprechdauer als Untertitel (siehe Kommentar oben).
      if (this.#tonAus()) return eintrag.ohneTon();
      const el = this.#stimme();
      this.aufStimme = eintrag;
      this.stilleGeladen = false;
      el.muted = false;
      el.src = audioPfad(id);
      // Sicherheitsnetz, falls weder Ton noch Ende-Ereignis kommen (hält mit der Pausenuhr an).
      nach(dauer + NETZ_VOR_START);
      // Pausiert zwischen Laden und Abspielen? Dann startet fortsetzen() die Zeile.
      if (!this.pausiert) this.#spiele(eintrag);
    });
  }

  // ---- Effekte ----

  effekt(name) {
    const k = this.kontext;
    if (!k || this.einstellungen.stumm) return;
    const t = k.currentTime;
    const ton = (frequenz, start, laenge, typ = "sine", lautstaerke = 0.4, ziel = null) => {
      const osz = k.createOscillator();
      const gain = k.createGain();
      osz.type = typ;
      osz.frequency.setValueAtTime(frequenz, t + start);
      if (ziel) osz.frequency.exponentialRampToValueAtTime(ziel, t + start + laenge);
      gain.gain.setValueAtTime(0.0001, t + start);
      gain.gain.exponentialRampToValueAtTime(lautstaerke, t + start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + start + laenge);
      osz.connect(gain).connect(this.effektBus);
      osz.start(t + start);
      osz.stop(t + start + laenge + 0.05);
    };
    const rauschen = (start, laenge, filterFrequenz, lautstaerke = 0.3) => {
      const quelle = k.createBufferSource();
      quelle.buffer = this.#rauschpuffer(laenge);
      const filter = k.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = filterFrequenz;
      const gain = k.createGain();
      gain.gain.setValueAtTime(lautstaerke, t + start);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + start + laenge);
      quelle.connect(filter).connect(gain).connect(this.effektBus);
      quelle.start(t + start);
    };
    switch (name) {
      case "klick": ton(900, 0, 0.05, "triangle", 0.15); break;
      case "richtig": ton(660, 0, 0.12, "triangle", 0.3); ton(990, 0.1, 0.25, "triangle", 0.3); break;
      case "falsch": ton(220, 0, 0.18, "square", 0.12, 160); ton(160, 0.15, 0.25, "square", 0.1, 120); break;
      case "tuer": rauschen(0, 0.5, 300, 0.4); ton(90, 0, 0.4, "sine", 0.3, 60); break;
      case "papier": rauschen(0, 0.25, 2500, 0.25); break;
      case "telefon": for (let i = 0; i < 2; i += 1) { ton(440, i * 0.3, 0.2, "sine", 0.2); ton(480, i * 0.3, 0.2, "sine", 0.2); } break;
      case "konfetti": [523, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.09, 0.3, "triangle", 0.25)); break;
      case "aufnehmen": ton(520, 0, 0.08, "triangle", 0.2, 780); break;
      default: break;
    }
  }

  #rauschpuffer(sekunden) {
    const k = this.kontext;
    const puffer = k.createBuffer(1, Math.ceil(k.sampleRate * sekunden), k.sampleRate);
    const kanal = puffer.getChannelData(0);
    for (let i = 0; i < kanal.length; i += 1) kanal[i] = Math.random() * 2 - 1;
    return puffer;
  }

  // ---- Atmosphäre ----

  atmosphaere(name, erzwingen = false) {
    if (name === this.atmoName && !erzwingen) return;
    this.atmoName = name;
    const k = this.kontext;
    if (!k) return;
    const alt = this.atmoKnoten;
    if (alt) {
      alt.gain.gain.setTargetAtTime(0, k.currentTime, 0.4);
      setTimeout(() => alt.stopp(), 2000);
    }
    this.atmoKnoten = name ? this.#baueAtmosphaere(name) : null;
  }

  #baueAtmosphaere(name) {
    const k = this.kontext;
    const ausgang = k.createGain();
    ausgang.gain.value = 0;
    ausgang.connect(this.atmoBus);
    const quellen = [];
    const rauschen = (typ, frequenz, q, lautstaerke) => {
      const quelle = k.createBufferSource();
      quelle.buffer = this.#rauschpuffer(4);
      quelle.loop = true;
      const filter = k.createBiquadFilter();
      filter.type = typ;
      filter.frequency.value = frequenz;
      filter.Q.value = q;
      const gain = k.createGain();
      gain.gain.value = lautstaerke;
      quelle.connect(filter).connect(gain).connect(ausgang);
      quelle.start();
      quellen.push(quelle);
      return { filter, gain };
    };
    const brummen = (frequenz, lautstaerke) => {
      const osz = k.createOscillator();
      osz.frequency.value = frequenz;
      const gain = k.createGain();
      gain.gain.value = lautstaerke;
      osz.connect(gain).connect(ausgang);
      osz.start();
      quellen.push(osz);
    };
    const schwanken = (parameter, frequenz, tiefe) => {
      const lfo = k.createOscillator();
      lfo.frequency.value = frequenz;
      const gain = k.createGain();
      gain.gain.value = tiefe;
      lfo.connect(gain).connect(parameter);
      lfo.start();
      quellen.push(lfo);
    };
    if (name === "sturm") {
      const wind = rauschen("lowpass", 500, 1, 0.6);
      schwanken(wind.filter.frequency, 0.13, 300);
      schwanken(wind.gain.gain, 0.07, 0.3);
      rauschen("highpass", 3000, 0.5, 0.12);
    } else if (name === "regen") {
      rauschen("highpass", 1800, 0.7, 0.25);
      rauschen("lowpass", 300, 1, 0.2);
    } else if (name === "neon") {
      brummen(100, 0.03);
      brummen(200, 0.012);
      rauschen("bandpass", 4000, 2, 0.02);
    } else if (name === "server") {
      rauschen("lowpass", 700, 0.8, 0.45);
      brummen(120, 0.02);
    } else if (name === "morgen") {
      const luft = rauschen("lowpass", 400, 0.7, 0.15);
      schwanken(luft.gain.gain, 0.05, 0.08);
    }
    ausgang.gain.setTargetAtTime(1, k.currentTime, 0.8);
    return {
      gain: ausgang,
      stopp: () => {
        for (const q of quellen) q.stop();
        ausgang.disconnect();
      },
    };
  }
}
