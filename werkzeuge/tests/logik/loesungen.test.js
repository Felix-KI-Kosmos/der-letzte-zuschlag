// Lösungsprüfung aller Rätsel gegen die Referenzlösungen aus docs/04_raetseldesign.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ladeDatenSync, lies } from "./hilfen.js";
import { pruefe, pruefeBehauptung, normalisiere, laststrom, fehlendesBeweismittel } from "../../../spiel/js/logik/pruefen.js";

const d = ladeDatenSync();
const r = d.raetsel;
const doku = lies("docs/04_raetseldesign.md");

// Lösungen, wie sie in docs/04 stehen (Textstelle) und wie das Spiel sie als Eingabe erwartet.
const REFERENZ = {
  R1_P1: { doku: "**Lösung:** **Kristallprisma**", eingabe: "prisma" },
  R1_P2: { doku: "**Lösung:** **22:12**", eingabe: "22:12" },
  R1_P3: { doku: "**Lösung:** **4200**", eingabe: "4200" },
  R1_P5: { doku: "**Lösung:** **Kirchturm – Leuchtturm – Fähre – Bake**", eingabe: ["kirchturm", "leuchtturm", "faehre", "bake"] },
  R1_T: { doku: "**Lösung:** **5102**", eingabe: "5102" },
  R2_P2: { doku: "**Lösung:** **0347 = 1921 · 0348 = 1802**", eingabe: { "0347": "1921", "0348": "1802" } },
  R2_P3: { doku: "D „Nachtfähre, 2026“: gleichmäßig, „nur Firnis“, dunkel gefüllt → **künstlich**", eingabe: { A: "echt", B: "kuenstlich", C: "kuenstlich", D: "kuenstlich" } },
  R2_T: { doku: "**Lösung:** **TI1921**", eingabe: "TI1921" },
  R3_P2: { doku: "**Lösung:** **3, 5, 7**", eingabe: ["3", "5", "7"] },
  R3_P3: { doku: "Henrik Lund → **Lund Kunst ApS** (Beweis: **CVR-Auszug**)", eingabe: { person: "henrik", beweis1: "gaeste2022", firma: "lundkunst", beweis2: "cvr", beweis3: "vertraege" } },
  R3_T: { doku: "**Lösung:** **116243**", eingabe: "116243" },
  R4_P1: { doku: "**Lösung:** Kreise **1–6** an", eingabe: [1, 2, 3, 4, 5, 6] },
  R4_P3: {
    doku: "**Lösung A:** Konrad = iPhone von Konrad · Sander = iPhone von Miriam · Jonas = Galaxy-JA · Wolff = VW-iPhone · Elif = Pixel 8 · Bernd = KB-Dienst",
    eingabe: { zuordnung: { konrad: "iphone_konrad", sander: "iphone_miriam", jonas: "galaxy_ja", wolff: "vw_iphone", elif: "pixel8", bernd: "kb_dienst" }, frage_b: "iphone_konrad" },
  },
  R4_P4: {
    doku: "„Wer öffnete um 22:19 den Notausgang Ost?“ → **Dr. Miriam Sander**",
    eingabe: { status: { wolff: "aussen", jonas: "aussen", elif: "aussen", bernd: "woanders", sander: "ohne_alibi" }, fragen: { werkstatt: "sander", notausgang: "sander" } },
  },
  R4_T: { doku: "**Lösung:** **11 · 16**", eingabe: [11, 16] },
  R5_P1: { doku: "| Tatwaffe | Bibliotheksleiter · Kristallprisma · Auktionshammer · Brieföffner | **Kristallprisma** |", eingabe: { taeter: "sander", motiv: "vertuschung", waffe: "prisma", zeit: "2212" } },
};

test("jede Referenzlösung steht so in docs/04", () => {
  for (const [id, ref] of Object.entries(REFERENZ)) assert.ok(doku.includes(ref.doku), `${id}: „${ref.doku}“ fehlt in docs/04`);
});

test("alle Rätsel mit Eingabe haben eine Referenzlösung", () => {
  const ohneEingabe = new Set(["benutzen", "beobachtung", "brief", "konfrontation"]);
  const mitEingabe = Object.entries(r).filter(([, x]) => !ohneEingabe.has(x.typ)).map(([id]) => id).sort();
  assert.deepEqual(mitEingabe, Object.keys(REFERENZ).sort());
});

test("Referenzlösungen werden vom Spiel als richtig erkannt", () => {
  for (const [id, ref] of Object.entries(REFERENZ)) assert.equal(pruefe(r[id], ref.eingabe).richtig, true, id);
});

test("Codes: Schreibweisen der Uhrzeit und Groß-/Kleinschreibung", () => {
  for (const eingabe of ["22:12", "22.12", "2212", " 22:12 "]) assert.equal(pruefe(r.R1_P2, eingabe).richtig, true, eingabe);
  assert.equal(pruefe(r.R1_P2, "22:11").richtig, false);
  assert.equal(pruefe(r.R2_T, "ti1921").richtig, true);
  assert.equal(pruefe(r.R2_T, "TI 1921").richtig, true);
  assert.equal(pruefe(r.R1_T, "2015").richtig, false);
  assert.equal(normalisiere("912", "uhrzeit"), "09:12");
});

test("falsche Eingaben liefern die passende Rückmeldung", () => {
  assert.deepEqual(pruefe(r.R1_P1, "leiter"), { richtig: false, rueckmeldung: "R1_P1_WRONG_LEITER" });
  assert.equal(pruefe(r.R1_P3, "1989").rueckmeldung, "R1_P3_WRONG");
  assert.equal(pruefe(r.R1_P5, ["leuchtturm", "kirchturm", "faehre", "bake"]).richtig, false);
  assert.equal(pruefe(r.R2_P2, { "0347": "1802", "0348": "1921" }).richtig, false);
  assert.equal(pruefe(r.R2_P3, { A: "echt", B: "echt", C: "kuenstlich", D: "kuenstlich" }).richtig, false);
  assert.equal(pruefe(r.R3_P2, ["3", "5", "8"]).richtig, false);
  assert.equal(pruefe(r.R4_T, [11, 15]).richtig, false);
});

test("Verbindungskette akzeptiert Gästeliste oder Widmung, aber nichts anderes", () => {
  const basis = REFERENZ.R3_P3.eingabe;
  assert.equal(pruefe(r.R3_P3, { ...basis, beweis1: "widmung" }).richtig, true);
  assert.equal(pruefe(r.R3_P3, { ...basis, beweis1: "bankbrief" }).richtig, false);
  assert.equal(pruefe(r.R3_P3, { ...basis, firma: "lundgren" }).richtig, false);
});

test("Sicherungsfeld: Regeln in der Reihenfolge Überlast, Notlicht, Lüftung, Vollständigkeit", () => {
  const p = r.R4_P1;
  assert.equal(laststrom(p, [1, 2, 3, 4, 5, 6]), 10);
  assert.equal(pruefe(p, [1, 2, 3, 4, 5, 6, 10]).rueckmeldung, "R4_P1_OVERLOAD");
  assert.equal(pruefe(p, [2, 3, 4, 5, 6]).rueckmeldung, "R4_P1_NOLIGHT");
  assert.equal(pruefe(p, [1, 2, 4, 5, 6]).rueckmeldung, "R4_P1_HOT");
  assert.equal(pruefe(p, [1, 2, 3, 4, 5]).rueckmeldung, "R4_P1_MISSING");
  assert.equal(pruefe(p, []).rueckmeldung, "R4_P1_NOLIGHT");
});

test("Beweiswand: erster falscher Eintrag bestimmt Hannes Widerspruch", () => {
  const richtig = REFERENZ.R5_P1.eingabe;
  assert.equal(pruefe(r.R5_P1, { ...richtig, taeter: "wolff" }).rueckmeldung, "R5_W_WOLFF");
  assert.equal(pruefe(r.R5_P1, { ...richtig, taeter: "bernd" }).rueckmeldung, "R5_W_BERND");
  assert.equal(pruefe(r.R5_P1, { ...richtig, motiv: "erbschaft" }).rueckmeldung, "R5_W_MOTIV");
  assert.equal(pruefe(r.R5_P1, { ...richtig, waffe: "leiter" }).rueckmeldung, "R5_W_WAFFE");
  assert.equal(pruefe(r.R5_P1, { ...richtig, zeit: "2219" }).rueckmeldung, "R5_W_ZEIT");
});

test("Beweiswand verlangt alle Beweismittel und nennt den Raum des fehlenden", () => {
  const alle = ["I_G07", "I_RFA", "I_DOSSIER", "I_ZUTRITT", "I_WLAN"];
  assert.equal(fehlendesBeweismittel(r.R5_P1, alle), null);
  assert.equal(fehlendesBeweismittel(r.R5_P1, ["I_G07", "I_PROVENIENZ", "I_DOSSIER", "I_ZUTRITT", "I_WLAN"]), null);
  assert.equal(fehlendesBeweismittel(r.R5_P1, alle.filter((i) => i !== "I_DOSSIER")).fehlt, "R5_W_MISSING_R3");
});

test("Konfrontation: Beweise je Behauptung laut docs/04, Täterwissen per Wort", () => {
  const erwartet = { C1: ["I_RFA", "I_PROVENIENZ"], C2: ["I_DOSSIER"], C3: ["I_ZUTRITT"], C4: ["I_WLAN"], C5: ["I_G07"] };
  for (const b of r.R5_P2.behauptungen) {
    if (b.wort) {
      assert.equal(pruefeBehauptung(b, { wort: "Bibliotheksleiter" }), true);
      assert.equal(pruefeBehauptung(b, { wort: "„Bibliotheksleiter“," }), true);
      assert.equal(pruefeBehauptung(b, { wort: "Unfall" }), false);
    } else {
      assert.deepEqual(b.beweise, erwartet[b.id], b.id);
      assert.equal(pruefeBehauptung(b, { beweis: "I_PRISMA" }), false);
    }
  }
  assert.equal(r.R5_P2.behauptungen.length, 6);
});
