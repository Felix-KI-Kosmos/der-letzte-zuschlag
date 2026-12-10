"""Wählt für eine Figur einen anderen Stimmkandidaten als Referenzstimme.

Danach müssen die Zeilen dieser Figur neu vertont werden:
  .venv/bin/python stimme_waehlen.py SAN 2
  .venv/bin/python vertonen.py --sprecher SAN --neu
"""
import json
import shutil
import sys

from gemeinsam import STIMMEN_DIR


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    kuerzel, nr = sys.argv[1].upper(), int(sys.argv[2])
    pfad = STIMMEN_DIR / "auswahl.json"
    auswahl = json.loads(pfad.read_text(encoding="utf-8"))
    datei = f"{kuerzel}_kandidat{nr}.wav"
    if not (STIMMEN_DIR / datei).exists():
        sys.exit(f"{datei} gibt es nicht.")
    shutil.copy(STIMMEN_DIR / datei, STIMMEN_DIR / f"{kuerzel}.wav")
    auswahl[kuerzel]["gewaehlt"] = datei
    pfad.write_text(json.dumps(auswahl, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{kuerzel}: {datei} ist jetzt die Referenzstimme. Bitte neu vertonen: "
          f".venv/bin/python vertonen.py --sprecher {kuerzel} --neu")


if __name__ == "__main__":
    main()
