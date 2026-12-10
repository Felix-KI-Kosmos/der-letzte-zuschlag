"""Liest das Textbuch (docs/05_texte_dialoge.md) und erzeugt tts/texte.json.

Für jede Zeile entstehen zwei Fassungen:
- untertitel: der Text, wie er im Spiel angezeigt wird (ohne Regieanweisungen)
- sprechtext: für die Sprachausgabe aufbereitet (Zahlen, Uhrzeiten, Abkürzungen ausgeschrieben)

Aufruf: .venv/bin/python texte_vorbereiten.py
"""
import json
import re
import sys
from pathlib import Path

from num2words import num2words

ROOT = Path(__file__).resolve().parent.parent
QUELLE = ROOT / "docs" / "05_texte_dialoge.md"
ZIEL = Path(__file__).resolve().parent / "texte.json"

ZEILE = re.compile(r"^- `([A-Z0-9_]+)` · \*\*([A-Z]{3})\*\* · (.*)$")
SPRECHER = {"ERZ", "HAN", "BER", "WOL", "JON", "ELI", "SAN", "KON"}

# Zeilen, in denen Codes Ziffer für Ziffer oder besonders gesprochen werden müssen.
SPRECH_OVERRIDES = {
    "H_R1P3_3": "Zuschlag: viertausendzweihundert Mark. Die PIN ist vier, zwei, null, null.",
    "H_R1T_3": "Zweitausendfünfzehn, rückwärts gelesen: fünf, eins, null, zwei.",
    "H_R2T_3": "Teh, Ih für Titan, dann neunzehnhunderteinundzwanzig. Also: Teh, Ih, eins, neun, zwei, eins.",
    "H_R3T_2": "Die IBAN von Lund Kunst Ah-Peh-Ess endet auf eins, eins, sechs, zwei, vier, drei. Du brauchst die letzten sechs Ziffern.",
    "H_R3T_3": "Eins, eins, sechs, zwei, vier, drei.",
    "H_R4T_3": "Elf Stunden und sechzehn Minuten. Stell die Scheiben auf elf und sechzehn.",
    "H_R4P1_3": "Schalter eins bis sechs an, sieben bis zehn aus. Das ergibt genau zehn Ampere.",
}

ERSETZUNGEN = [
    ("Albers & Wolff", "Albers und Wolff"),
    ("Dr. ", "Doktor "),
    ("z. B.", "zum Beispiel"),
    ("Lund Kunst ApS", "Lund Kunst Ah-Peh-Ess"),
    ("ApS", "Ah-Peh-Ess"),
    ("RFA-", "Er-Eff-A-"),
    ("RFA", "Er-Eff-A"),
    ("LKA", "El-Ka-A"),
    ("WLAN", "Weh-Lan"),
    ("UV-", "Uh-Vau-"),
    ("UV", "Uh-Vau"),
    ("CVR-", "Zeh-Vau-Err-"),
    ("IBAN", "Iban"),
    ("PIN", "Pin"),
    ("G-07", "Geh null sieben"),
    ("6B", "sechs Beh"),
    ("Galaxy-JA", "Galaxy Jot-Ah"),
    ("VW-iPhone", "Vau-Weh-iPhone"),
    ("KB-Dienst", "Ka-Beh-Dienst"),
    ("Pixel 8", "Pixel acht"),
    ("NordInvest", "Nord-Invest"),
    ("København", "Kopenhagen"),
    ("47-A", "siebenundvierzig A"),
    ("47-B", "siebenundvierzig Beh"),
    ("V.? J.?", "Vau? Jot?"),
    ("Hammerschlag! K.", "Hammerschlag! Ka."),
    ("K. informiert", "Ka informiert"),
    ("Bildnis M.", "Bildnis Emm"),
    ("Register B", "Register Beh"),
]

MONATE = "Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember"


def zahl(n: int) -> str:
    return num2words(n, lang="de")


def uhrzeit(m: re.Match) -> str:
    h, mi = int(m.group(1)), int(m.group(2))
    stunde = "ein" if h == 1 else zahl(h)
    return f"{stunde} Uhr" if mi == 0 else f"{stunde} Uhr {zahl(mi)}"


def datum(m: re.Match) -> str:
    return f"{num2words(int(m.group(1)), to='ordinal', lang='de')}n {m.group(2)}"


def ganzzahl(m: re.Match) -> str:
    s = m.group(0)
    if s.startswith("0") and len(s) > 1:          # Messnummern wie 0347
        return ", ".join(zahl(int(c)) for c in s)
    n = int(s)
    if len(s) == 5:                                # Postleitzahlen wie 20457
        return ", ".join(zahl(int(c)) for c in s)
    if 1100 <= n <= 2099 and len(s) == 4:          # Jahreszahlen
        return num2words(n, to="year", lang="de")
    return zahl(n)


def dezimal(m: re.Match) -> str:
    return f"{zahl(int(m.group(1)))} Komma {' '.join(zahl(int(c)) for c in m.group(2))}"


def sprechtext(text: str) -> str:
    t = text
    for a, b in ERSETZUNGEN:
        t = t.replace(a, b)
    t = re.sub(r"\b(\d{1,2}):(\d{2})(?: Uhr)?", uhrzeit, t)
    t = re.sub(r"\b(\d{1,2}) Uhr (\d{2})\b", uhrzeit, t)
    t = re.sub(rf"\b(\d{{1,2}})\. ({MONATE})", datum, t)
    t = re.sub(r"\b(\d+),(\d+)\b", dezimal, t)
    t = re.sub(r"\d+", ganzzahl, t)
    t = t.replace("„", "").replace("“", "").replace("*", "")
    t = re.sub(r"\s+", " ", t).strip()
    return t


def main() -> int:
    eintraege, ids = [], set()
    for zeile in QUELLE.read_text(encoding="utf-8").splitlines():
        m = ZEILE.match(zeile.strip())
        if not m:
            continue
        tid, sprecher, text = m.groups()
        if sprecher not in SPRECHER:
            print(f"Unbekannter Sprecher in {tid}: {sprecher}", file=sys.stderr)
            return 1
        if tid in ids:
            print(f"Doppelte ID: {tid}", file=sys.stderr)
            return 1
        ids.add(tid)
        text = re.sub(r"\s*\*\([^)]*\)\*\s*$", "", text)          # Notizen wie *(für alle Türen)*
        regie = re.findall(r"\[([^\]]+)\]", text)
        untertitel = re.sub(r"\s*\[[^\]]+\]\s*", " ", text).replace("*", "")
        untertitel = re.sub(r"\s+", " ", untertitel).strip()
        sprech = SPRECH_OVERRIDES.get(tid) or sprechtext(untertitel)
        eintraege.append({"id": tid, "sprecher": sprecher, "untertitel": untertitel,
                          "sprechtext": sprech, "regie": regie})

    rest = [e["id"] for e in eintraege if re.search(r"\d", e["sprechtext"])]
    ZIEL.write_text(json.dumps(eintraege, ensure_ascii=False, indent=2), encoding="utf-8")
    zaehler = {}
    for e in eintraege:
        zaehler[e["sprecher"]] = zaehler.get(e["sprecher"], 0) + 1
    print(f"{len(eintraege)} Zeilen -> {ZIEL.name}  {zaehler}")
    print(f"Zeichen gesamt: {sum(len(e['sprechtext']) for e in eintraege)}")
    if rest:
        print("WARNUNG: Ziffern im Sprechtext:", rest)
    return 0


if __name__ == "__main__":
    sys.exit(main())
