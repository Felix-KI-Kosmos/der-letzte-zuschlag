"""Vertont alle Zeilen aus tts/texte.json mit Qwen3-TTS (Base-Modell, Stimmklon der Referenzstimmen).

Jede Zeile wird per Spracherkennung (Whisper) gegengeprüft. Ist die Wortfehlerrate zu hoch,
wird mit anderem Zufallswert neu erzeugt (bis zu --versuche Mal), und der beste Versuch bleibt.
Bereits fertige Zeilen werden übersprungen (Abbruch und Fortsetzen jederzeit möglich).

Ausgabe: media/audio/sprache/<ID>.mp3 und media/audio/manifest.json

Aufruf: .venv/bin/python vertonen.py [--nur ID ...] [--sprecher HAN ...] [--neu] [--limit N]
"""
import argparse
import json
import re
import time

import mlx.core as mx

from gemeinsam import (MODELL_KLON, ROH_DIR, ROOT, SAMPLERATE, SPRACHE_DIR, STIMMEN_DIR, TTS_DIR, als_mp3,
                       dauer, transkribieren, wav_speichern, wortfehlerrate)

MANIFEST = ROOT / "media" / "audio" / "manifest.json"
GRENZE_WER = 0.15
MAX_TEIL = 280      # längere Zeilen werden an Satzgrenzen geteilt, das hält die Klonstimme stabil
PAUSE_S = 0.28      # Pause zwischen den Teilen


def teilen(text: str) -> list[str]:
    if len(text) <= MAX_TEIL:
        return [text]
    saetze = re.split(r"(?<=[.!?…:])\s+", text)
    teile, aktuell = [], ""
    for satz in saetze:
        if aktuell and len(aktuell) + 1 + len(satz) > MAX_TEIL:
            teile.append(aktuell)
            aktuell = satz
        else:
            aktuell = f"{aktuell} {satz}".strip()
    if aktuell:
        teile.append(aktuell)
    return teile


def erzeugen(modell, text: str, ref_audio: str, ref_text: str):
    stuecke = []
    pause = mx.zeros((int(SAMPLERATE * PAUSE_S),))
    for i, teil in enumerate(teilen(text)):
        ergebnis = list(modell.generate(text=teil, ref_audio=ref_audio, ref_text=ref_text, lang_code="german"))
        if i:
            stuecke.append(pause)
        stuecke.extend(x.audio for x in ergebnis)
    return mx.concatenate(stuecke) if len(stuecke) > 1 else stuecke[0]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--nur", nargs="*")
    ap.add_argument("--sprecher", nargs="*")
    ap.add_argument("--neu", action="store_true", help="vorhandene Dateien neu erzeugen")
    ap.add_argument("--limit", type=int)
    ap.add_argument("--versuche", type=int, default=3)
    args = ap.parse_args()

    texte = json.loads((TTS_DIR / "texte.json").read_text(encoding="utf-8"))
    auswahl = json.loads((STIMMEN_DIR / "auswahl.json").read_text(encoding="utf-8"))
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.exists() else {}

    auftrag = [t for t in texte
               if (not args.nur or t["id"] in args.nur)
               and (not args.sprecher or t["sprecher"] in args.sprecher)
               and (args.neu or t["id"] not in manifest or not (SPRACHE_DIR / f"{t['id']}.mp3").exists())]
    if args.limit:
        auftrag = auftrag[: args.limit]
    print(f"{len(auftrag)} Zeilen zu vertonen", flush=True)
    if not auftrag:
        return

    from mlx_audio.tts.utils import load_model
    modell = load_model(MODELL_KLON)
    start = time.time()

    for nr, t in enumerate(auftrag, 1):
        ref = auswahl[t["sprecher"]]
        versuche = []
        for v in range(args.versuche):
            mx.random.seed(7 + v * 101)
            audio = erzeugen(modell, t["sprechtext"], str(STIMMEN_DIR / f"{t['sprecher']}.wav"), ref["referenztext"])
            wav = ROH_DIR / f"{t['id']}_v{v}.wav"
            wav_speichern(wav, audio)
            erkannt = transkribieren(wav)
            wer = wortfehlerrate(t["sprechtext"], erkannt)
            versuche.append((wer, wav, erkannt))
            if wer <= GRENZE_WER:
                break
        wer, wav, erkannt = min(versuche, key=lambda x: x[0])
        mp3 = SPRACHE_DIR / f"{t['id']}.mp3"
        als_mp3(wav, mp3)
        d = dauer(mp3)
        manifest[t["id"]] = {"datei": f"sprache/{t['id']}.mp3", "sprecher": t["sprecher"], "dauer": round(d, 2),
                             "wer": round(wer, 3), "versuche": len(versuche), "untertitel": t["untertitel"],
                             "erkannt": erkannt, "pruefen": wer > GRENZE_WER}
        MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
        laufzeit = time.time() - start
        rest = laufzeit / nr * (len(auftrag) - nr)
        flag = "  <-- PRÜFEN" if wer > GRENZE_WER else ""
        print(f"[{nr}/{len(auftrag)}] {t['id']} {t['sprecher']} {d:.1f}s WER {wer:.2f} "
              f"({len(versuche)} Vers.) | Rest ca. {rest/60:.0f} min{flag}", flush=True)


if __name__ == "__main__":
    main()
