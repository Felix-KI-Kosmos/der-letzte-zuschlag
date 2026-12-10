// Sprachspur mit Warteschlange, Effekte und Atmosphäre (beide per Web Audio erzeugt).
import { audioPfad, dauerVon } from "./daten.js";
import { nachZeit } from "./pausenuhr.js";

// 50 ms Stille (WAV, 8 kHz, 8 bit): gibt auf iOS beim ersten Antippen die Audio-Elemente frei.
const STILLE = "data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA";

const PAUSE_NACH_ZEILE = 250;
const TESTMODUS_ZEILE = 30;

export class Klang {
  constructor({ testmodus, einstellungen, beiZeile }) {
    this.testmodus = testmodus;
    this.einstellungen = einstellungen;
    this.beiZeile = beiZeile;
    this.kontext = null;
    this.kette = Promise.resolve();
    this.aktuell = null;
    this.generation = 0;
    this.atmoName = null;
    this.atmoKnoten = null;
    this.pausiert = false;
    this.beimFortsetzen = [];
  }

  /** Hält Sprache, Atmosphäre und Effekte an (z. B. solange das Fenster zu klein ist). Zeitgeber hält die Pausenuhr an. */
  pausieren() {
    if (this.pausiert) return;
    this.pausiert = true;
    this.aktuell?.element?.pause();
    if (this.kontext?.state === "running") this.kontext.suspend().catch(() => {});
  }

  fortsetzen() {
    if (!this.pausiert) return;
    this.pausiert = false;
    if (this.kontext?.state === "suspended") this.kontext.resume().catch(() => {});
    const element = this.aktuell?.element;
    if (element?.getAttribute("src")) element.play().catch(() => {});
    const warten = this.beimFortsetzen;
    this.beimFortsetzen = [];
    warten.forEach((r) => r());
  }

  /** Erfüllt sich sofort oder, falls pausiert, beim Fortsetzen. */
  #bereit() {
    return this.pausiert ? new Promise((r) => this.beimFortsetzen.push(r)) : Promise.resolve();
  }

  /** Muss aus einem Klick heraus aufgerufen werden (Autoplay-Regeln der Browser). */
  entsperren() {
    if (this.testmodus) return;
    const Kontext = window.AudioContext ?? window.webkitAudioContext;
    if (!Kontext) return;
    if (!this.kontext) {
      this.kontext = new Kontext();
      this.atmoBus = this.kontext.createGain();
      this.effektBus = this.kontext.createGain();
      this.atmoBus.connect(this.kontext.destination);
      this.effektBus.connect(this.kontext.destination);
      this.lautstaerkenAnwenden();
      if (this.atmoName) this.atmosphaere(this.atmoName, true);
    }
    // iOS/Safari: Der Kontext startet angehalten und läuft erst nach resume() aus einer Berührung heraus. Ein stiller
    // Ton über ein Audio-Element gibt zusätzlich die Sprachausgabe frei (sie nutzt eigene Audio-Elemente).
    if (this.kontext.state !== "running" && !this.pausiert) this.kontext.resume().catch(() => {});
    if (this.stilleFrei === undefined || this.stilleFrei === false) {
      this.stilleFrei = null; // läuft
      new Audio(STILLE).play().then(() => { this.stilleFrei = true; }, () => { this.stilleFrei = false; });
    }
  }

  /** Ton ist freigegeben (Kontext läuft und das stille Audio-Element durfte spielen). */
  get entsperrt() {
    return this.testmodus || (this.kontext?.state === "running" && this.stilleFrei === true);
  }

  lautstaerkenAnwenden() {
    const e = this.einstellungen;
    const faktor = e.stumm ? 0 : 1;
    if (this.aktuell?.element) this.aktuell.element.volume = e.sprache * faktor;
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
    this.aktuell?.fertig();
  }

  /** Bricht die laufende Zeile und alle wartenden ab. */
  stoppe() {
    this.generation += 1;
    this.aktuell?.fertig();
  }

  #zeile(id) {
    return new Promise((erfuellen) => {
      let timer = null;
      let element = null;
      const eintrag = {
        id,
        element: null,
        fertig: () => {
          if (this.aktuell !== eintrag) return;
          this.aktuell = null;
          timer?.stopp();
          if (element) {
            element.pause();
            element.removeAttribute("src");
          }
          this.beiZeile(null);
          nachZeit(erfuellen, this.testmodus ? 0 : PAUSE_NACH_ZEILE);
        },
      };
      this.aktuell = eintrag;
      this.beiZeile(id);
      const dauer = Math.max(1.2, dauerVon(id) || 2.5) * 1000;
      const ersatz = (ms) => { timer?.stopp(); timer = nachZeit(eintrag.fertig, ms); };
      if (this.testmodus) return ersatz(TESTMODUS_ZEILE);
      element = new Audio(audioPfad(id));
      eintrag.element = element;
      element.volume = this.einstellungen.stumm ? 0 : this.einstellungen.sprache;
      element.addEventListener("ended", eintrag.fertig);
      element.addEventListener("error", () => ersatz(dauer));
      // Pausiert zwischen Erzeugen und Abspielen? Dann startet fortsetzen() die Zeile.
      if (!this.pausiert) element.play().catch(() => { if (!this.pausiert) ersatz(dauer); });
      // Sicherheitsnetz, falls das Ende-Ereignis nie kommt (hält mit der Pausenuhr an).
      timer = nachZeit(eintrag.fertig, dauer + 4000);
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
