// Spielregeln im Zusammenspiel: Punkte, Hinweiskauf, Fehlversuche und Hanne, mit Attrappen für Oberfläche und Ton.
import { test } from "node:test";
import assert from "node:assert/strict";
import { setTimeout as pause } from "node:timers/promises";
import { ladeDatenSync, Ablage } from "./hilfen.js";
import { Speicher, Spielstand, neuerZustand } from "../../../spiel/js/zustand.js";
import { Spiel } from "../../../spiel/js/spiel.js";

const d = ladeDatenSync();

/** Wartet, bis die Bedingung gilt (höchstens 2 s), statt auf eine feste Zeit: Unter Last kommen Zeitgeber verspätet. */
async function bis(bedingung) {
  for (let i = 0; i < 400 && !bedingung(); i++) await pause(5);
  await pause(20); // auch eine überzählige Wiederholung soll auffallen
}

function aufbau(raum, vorher = (z) => z) {
  const gesprochen = [];
  const aufrufe = [];
  const klang = { sprich: async (ids) => { gesprochen.push(...ids); }, effekt() {}, atmosphaere() {}, stoppe() {} };
  const wartend = []; // Aufrufe, die auf das Schließen der Rückmeldung warten (rueckmeldung.offen)
  const rueckmeldung = { offen: false, schliesse() { this.offen = false; wartend.splice(0).forEach((fn) => fn()); } };
  const ui = new Proxy({}, { get: (_, name) => (...args) => {
    if (name === "nachRueckmeldung") { if (rueckmeldung.offen) wartend.push(args[0]); else args[0](); return; }
    aufrufe.push([name, ...args]);
  } });
  const stand = new Spielstand(new Speicher(new Ablage()));
  const spiel = new Spiel({ stand, klang, testmodus: true });
  spiel.ui = ui;
  stand.starte(vorher(Object.assign(neuerZustand(d.spiel.startinventar), { phase: "raum", raum })));
  return { spiel, gesprochen, aufrufe, rueckmeldung };
}

test("richtige Lösung: +100 für Rätsel, +50 für Türen", () => {
  const { spiel } = aufbau("R1");
  assert.equal(spiel.pruefeEingabe("R1_P2", "2212").richtig, true);
  assert.equal(spiel.z.punkte, 100);
  assert.ok(spiel.z.geloest.R1_P2);
  assert.equal(spiel.pruefeEingabe("R1_T", "5102").richtig, true);
  assert.equal(spiel.z.punkte, 150);
});

test("Hinweise kosten 10, 25, 50; Hanne erklärt die Kosten nur beim ersten Mal", async () => {
  const { spiel, gesprochen } = aufbau("R1", (z) => ({ ...z, punkte: 500 }));
  const ziel = spiel.hinweisZiel();
  assert.equal(ziel.raetsel, "R1_P1");
  await spiel.kaufeHinweis(ziel);
  await spiel.kaufeHinweis(ziel);
  await spiel.kaufeHinweis(ziel);
  await spiel.kaufeHinweis(ziel);
  assert.equal(spiel.z.punkte, 500 - 10 - 25 - 50);
  assert.deepEqual(gesprochen, [d.spiel.allgemeine_hinweise.kosten, "H_R1P1_1", "H_R1P1_2", "H_R1P1_3"]);
  assert.equal(spiel.z.hinweise.R1_P1, 3);
});

test("Hinweise kosten auch zu Spielbeginn Punkte (keine Untergrenze bei 0)", async () => {
  const { spiel } = aufbau("R1");
  await spiel.kaufeHinweis(spiel.hinweisZiel());
  assert.equal(spiel.z.punkte, -10);
});

test("nach drei Fehlversuchen meldet sich Hanne einmal, ohne Punktabzug", async () => {
  const { spiel, aufrufe } = aufbau("R1");
  for (let i = 0; i < 4; i++) assert.equal(spiel.pruefeEingabe("R1_P3", "1111").richtig, false);
  await bis(() => aufrufe.some(([name]) => name === "hanneBlase"));
  const blasen = aufrufe.filter(([name]) => name === "hanneBlase");
  assert.deepEqual(blasen, [["hanneBlase", d.spiel.allgemeine_hinweise.fehlversuche]]);
  assert.equal(spiel.z.fehlversuche.R1_P3, 4);
  assert.equal(spiel.z.punkte, 0);
});

test("Hanne wartet mit ihrer Meldung, bis die Rückmeldung geschlossen ist, und schweigt, wenn das Rätsel gelöst ist", async () => {
  for (const geloest of [false, true]) {
    const { spiel, aufrufe, rueckmeldung } = aufbau("R1");
    rueckmeldung.offen = true;
    for (let i = 0; i < 3; i++) spiel.pruefeEingabe("R1_P3", "1111");
    await pause(40);
    assert.equal(aufrufe.filter(([name]) => name === "hanneBlase").length, 0);
    if (geloest) spiel.z.geloest.R1_P3 = true;
    rueckmeldung.schliesse();
    if (geloest) await pause(60);
    else await bis(() => aufrufe.some(([name]) => name === "hanneBlase"));
    assert.equal(aufrufe.filter(([name]) => name === "hanneBlase").length, geloest ? 0 : 1);
  }
});

test("falsche Beweiswand kostet 50, falsches Beweismittel 25, falsches Wort nichts", async () => {
  const { spiel } = aufbau("R5", (z) => ({ ...z, punkte: 1000 }));
  const falsch = spiel.pruefeEingabe("R5_P1", { taeter: "wolff", motiv: "vertuschung", waffe: "prisma", zeit: "2212" });
  assert.equal(falsch.rueckmeldung, "R5_W_WOLFF");
  assert.equal(spiel.z.punkte, 950);
  assert.equal(spiel.pruefeEingabe("R5_P1", { taeter: "sander", motiv: "vertuschung", waffe: "prisma", zeit: "2212" }).richtig, true);
  assert.equal(spiel.z.punkte, 1050);

  const beweise = ["I_RFA", "I_DOSSIER", "I_ZUTRITT", "I_WLAN", "I_G07"];
  assert.equal((await spiel.legeVor("R5_P2", { beweis: "I_G07" })).richtig, false);
  assert.equal(spiel.z.punkte, 1025);
  for (const beweis of beweise) assert.equal((await spiel.legeVor("R5_P2", { beweis })).richtig, true);
  assert.equal(spiel.z.punkte, 1025 + 5 * 50);
  assert.equal((await spiel.legeVor("R5_P2", { wort: "Auktion" })).richtig, false);
  assert.equal(spiel.z.punkte, 1275);
  const ende = await spiel.legeVor("R5_P2", { wort: "Bibliotheksleiter" });
  assert.deepEqual([ende.richtig, ende.fertig], [true, true]);
  assert.equal(spiel.z.punkte, 1275 + 50 + 100);
});

test("optionaler Fund bringt 50 Punkte genau einmal", async () => {
  const { spiel } = aufbau("R1");
  await spiel.optional("R1_FOTO");
  await spiel.optional("R1_FOTO");
  assert.equal(spiel.z.punkte, 50);
  assert.ok(spiel.z.inventar.includes("I_FOTO_2011"));
});

test("Neuladen mitten in der Konfrontation öffnet sie wieder, ohne die Versammlung erneut abzuspielen", async () => {
  const { spiel, aufrufe } = aufbau("R5");
  const stand = structuredClone(spiel.z);
  Object.assign(stand, { geloest: { R5_P1: true }, ausstehend: [{ raetsel: "R5_P1", ab: 1, schritt: 1 }], teil: { R5_P2: { index: 1 } } });
  await spiel.fortsetzen(stand);
  const namen = aufrufe.map(([name]) => name);
  assert.ok(!namen.includes("sequenz"), "keine Sequenz");
  assert.deepEqual(aufrufe.find(([name]) => name === "raetselPanel"), ["raetselPanel", "R5_P2"]);
});

test("Folgeaktionen merken sich ihren Fortschritt in „ausstehend“", async () => {
  const { spiel, aufrufe } = aufbau("R5");
  spiel.pruefeEingabe("R5_P1", { taeter: "sander", motiv: "vertuschung", waffe: "prisma", zeit: "2212" });
  await spiel.imBildGeloest("R5_P1");
  const namen = aufrufe.map(([name]) => name);
  assert.ok(namen.indexOf("sequenz") < namen.indexOf("raetselPanel"));
  assert.deepEqual(spiel.z.ausstehend, []);
});

test("Hanne ohne Ziel: im gelösten, wieder betretenen Raum verweist sie auf den Fallpfad statt auf die Tür", () => {
  const offen = aufbau("R1");
  assert.equal(offen.spiel.hanneOhneZiel(), d.spiel.allgemeine_hinweise.erkunden);
  const { spiel } = aufbau("R1", (z) => ({ ...z, geloest: { ...z.geloest, R1_T: true } }));
  const zeile = spiel.hanneOhneZiel();
  assert.equal(zeile, d.spiel.allgemeine_hinweise.raum_geloest);
  assert.notEqual(zeile, d.spiel.allgemeine_hinweise.erledigt);
  assert.match(d.untertitel[zeile].text, /Fallpfad/, "vertonte Zeile wie die anderen H_GEN-Zeilen");
});

test("Banner beim Betreten: Raumziel nur in ungelösten Räumen, sonst „Gelöst“ mit Hinweis auf offene Extras", async () => {
  const banner = async (vorher) => {
    const { spiel, aufrufe } = aufbau("R1", (z) => vorher({ ...z, flags: { ...z.flags, "betreten:R1": true } }));
    await spiel.betreteRaum("R1");
    return aufrufe.filter(([name]) => name === "zielBanner").map(([, text, titel]) => [text, titel]);
  };
  assert.deepEqual(await banner((z) => z), [[d.texte[d.raeume.R1.ziel] ?? d.untertitel[d.raeume.R1.ziel].text, undefined]]);
  const titel = d.texte.UI_RAUM_GELOEST_TITEL;
  assert.deepEqual(await banner((z) => ({ ...z, geloest: { R1_T: true } })), [[d.texte.UI_RAUM_GELOEST_EXTRAS, titel]]);
  assert.deepEqual(await banner((z) => ({ ...z, geloest: { R1_T: true }, optional: { R1_FOTO: true } })), [[d.texte.UI_RAUM_GELOEST_FERTIG, titel]]);
});

test("Hanne im gelösten Raum: Extra offen → H_GEN_ROOMDONE, alles gefunden → H_GEN_ROOMDONE_ALL", () => {
  const offen = aufbau("R1", (z) => ({ ...z, geloest: { R1_T: true } }));
  assert.equal(offen.spiel.hanneOhneZiel(), "H_GEN_ROOMDONE");
  const alles = aufbau("R1", (z) => ({ ...z, geloest: { R1_T: true }, optional: { R1_FOTO: true } }));
  assert.equal(alles.spiel.hanneOhneZiel(), "H_GEN_ROOMDONE_ALL");
  assert.equal(d.spiel.allgemeine_hinweise.raum_geloest_alles, "H_GEN_ROOMDONE_ALL");
  assert.match(d.untertitel.H_GEN_ROOMDONE_ALL.text, /auch alles/);
});

test("Banner im gelösten Raum nennt die Zahl offener Extras mit Einzahl/Mehrzahl (R3 hat drei)", () => {
  const tuer = d.raeume.R3.tuer;
  const extras = Object.entries(d.spiel.optionale).filter(([, o]) => o.raum === "R3").map(([id]) => id);
  assert.equal(extras.length, 3);
  const text = (gefunden) => aufbau("R3", (z) => ({ ...z, geloest: { [tuer]: true }, optional: Object.fromEntries(gefunden.map((id) => [id, true])) })).spiel.geloestText("R3");
  assert.equal(text([]), "Dieser Raum ist gelöst. Hier warten noch drei Extras, schau dich ruhig um.");
  assert.equal(text(extras.slice(0, 1)), "Dieser Raum ist gelöst. Hier warten noch zwei Extras, schau dich ruhig um.");
  assert.equal(text(extras.slice(0, 2)), d.texte.UI_RAUM_GELOEST_EXTRAS);
  assert.equal(text(extras), d.texte.UI_RAUM_GELOEST_FERTIG);
});
