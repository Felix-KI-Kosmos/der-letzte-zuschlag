"""Grobe Prüfung der Stimmlage (Grundfrequenz) aller Stimmkandidaten.

Erwartung: Männerstimmen etwa 80–160 Hz, Frauenstimmen etwa 150–260 Hz (Median).
Aufruf: .venv/bin/python stimmlage.py
"""
import json

import numpy as np
import soundfile as sf

from gemeinsam import STIMMEN_DIR

ERWARTET = {"ERZ": "m", "HAN": "w", "BER": "m", "WOL": "m", "JON": "m", "ELI": "w", "SAN": "w", "KON": "m"}
BEREICH = {"m": (75, 165), "w": (145, 270)}


def grundfrequenz(pfad) -> float:
    """Median der Grundfrequenz stimmhafter Abschnitte (Autokorrelation, 40-ms-Fenster)."""
    x, sr = sf.read(str(pfad))
    if x.ndim > 1:
        x = x.mean(axis=1)
    n, hop = int(0.04 * sr), int(0.01 * sr)
    lo, hi = int(sr / 400), int(sr / 60)
    energie_grenze = 0.3 * np.sqrt(np.mean(x ** 2))
    werte = []
    for start in range(0, len(x) - n, hop):
        f = x[start:start + n] * np.hanning(n)
        if np.sqrt(np.mean(f ** 2)) < energie_grenze:
            continue
        ac = np.correlate(f, f, mode="full")[n - 1:]
        if ac[0] <= 0:
            continue
        ac = ac / ac[0]
        lag = lo + int(np.argmax(ac[lo:hi]))
        if ac[lag] > 0.45:
            werte.append(sr / lag)
    return float(np.median(werte)) if werte else 0.0


def main() -> None:
    auswahl = json.loads((STIMMEN_DIR / "auswahl.json").read_text(encoding="utf-8"))
    ok = True
    for k, a in auswahl.items():
        for c in a["kandidaten"]:
            f0 = grundfrequenz(STIMMEN_DIR / c["datei"])
            lo, hi = BEREICH[ERWARTET[k]]
            passt = lo <= f0 <= hi
            c["f0"] = round(f0)
            mark = "*" if c["datei"] == a["gewaehlt"] else " "
            print(f"{mark} {c['datei']:<20} F0 {f0:5.0f} Hz  WER {c['wer']:.2f}  {c['dauer']:4.1f} s  "
                  f"{'ok' if passt else 'PASST NICHT zu ' + ERWARTET[k]}")
            if mark == "*" and not passt:
                ok = False
    (STIMMEN_DIR / "auswahl.json").write_text(json.dumps(auswahl, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Alle gewählten Stimmen im erwarteten Bereich." if ok else "Mindestens eine gewählte Stimme prüfen!")


if __name__ == "__main__":
    main()
