"""Entwirft die acht Figurenstimmen mit Qwen3-TTS VoiceDesign.

Für jede Stimme entstehen mehrere Kandidaten. Automatisch ausgewählt wird der Kandidat, den die
Spracherkennung am genauesten versteht. Er wird zur Referenzstimme (media/audio/stimmen/<KÜRZEL>.wav),
die später beim Vertonen geklont wird. So klingt jede Figur in allen Zeilen gleich.

Aufruf: .venv/bin/python stimmen_entwerfen.py [--kandidaten 3] [--nur HAN SAN]
"""
import argparse
import json
import shutil

import mlx.core as mx

from gemeinsam import (MODELL_DESIGN, STIMMEN_DIR, TTS_DIR, dauer, transkribieren, wav_speichern,
                       wortfehlerrate)
from stimmlage import BEREICH, ERWARTET, grundfrequenz


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--kandidaten", type=int, default=3)
    ap.add_argument("--nur", nargs="*")
    args = ap.parse_args()

    stimmen = json.loads((TTS_DIR / "stimmen.json").read_text(encoding="utf-8"))
    auswahl_pfad = STIMMEN_DIR / "auswahl.json"
    auswahl = json.loads(auswahl_pfad.read_text(encoding="utf-8")) if auswahl_pfad.exists() else {}

    from mlx_audio.tts.utils import load_model
    modell = load_model(MODELL_DESIGN)

    for kuerzel, s in stimmen.items():
        if args.nur and kuerzel not in args.nur:
            continue
        kandidaten = []
        for k in range(1, args.kandidaten + 1):
            mx.random.seed(1000 + k)
            teile = list(modell.generate_voice_design(text=s["referenzsatz"], instruct=s["beschreibung"],
                                                      language="german"))
            audio = mx.concatenate([t.audio for t in teile]) if len(teile) > 1 else teile[0].audio
            wav = STIMMEN_DIR / f"{kuerzel}_kandidat{k}.wav"
            wav_speichern(wav, audio)
            text = transkribieren(wav)
            wer = wortfehlerrate(s["referenzsatz"], text)
            d = dauer(wav)
            f0 = grundfrequenz(wav)
            kandidaten.append({"datei": wav.name, "wer": round(wer, 3), "dauer": round(d, 2), "f0": round(f0),
                               "erkannt": text})
            print(f"{kuerzel} Kandidat {k}: WER {wer:.2f}, {d:.1f} s, F0 {f0:.0f} Hz | {text}", flush=True)
        # Zuerst passende Stimmlage, dann beste Verständlichkeit, dann Sprechtempo nahe 13 Zeichen pro Sekunde
        lo, hi = BEREICH[ERWARTET[kuerzel]]
        ziel = len(s["referenzsatz"]) / 13.0
        beste = min(kandidaten, key=lambda c: (not lo <= c["f0"] <= hi, c["wer"], abs(c["dauer"] - ziel)))
        shutil.copy(STIMMEN_DIR / beste["datei"], STIMMEN_DIR / f"{kuerzel}.wav")
        auswahl[kuerzel] = {"name": s["name"], "gewaehlt": beste["datei"], "referenztext": s["referenzsatz"],
                            "kandidaten": kandidaten}
        auswahl_pfad.write_text(json.dumps(auswahl, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"==> {kuerzel}: {beste['datei']} gewählt", flush=True)


if __name__ == "__main__":
    main()
