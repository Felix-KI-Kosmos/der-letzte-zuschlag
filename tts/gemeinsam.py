"""Gemeinsame Hilfsfunktionen für Stimmentwurf, Vertonung und Prüfung."""
import os
import re
import subprocess
from pathlib import Path

TTS_DIR = Path(__file__).resolve().parent
ROOT = TTS_DIR.parent
STIMMEN_DIR = ROOT / "media" / "audio" / "stimmen"
SPRACHE_DIR = ROOT / "media" / "audio" / "sprache"
ROH_DIR = TTS_DIR / "roh"

MODELL_DESIGN = "mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit"
MODELL_KLON = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"
MODELL_ASR = "mlx-community/whisper-large-v3-turbo"
MODELL_ASR_PROZESSOR = "openai/whisper-large-v3-turbo"  # nur Tokenizer und Merkmalsextraktor
SAMPLERATE = 24000

# Die Shell setzt SSL_CERT_FILE auf eine nicht mehr vorhandene Datei. Nur für diese Skripte korrigieren.
try:
    import certifi
    os.environ["SSL_CERT_FILE"] = certifi.where()
except ImportError:
    pass


def normalisieren(text: str) -> str:
    """Für den Vergleich von Sprechtext und Spracherkennung: klein, ohne Satzzeichen."""
    t = text.lower().replace("ß", "ss").replace("&", " und ")
    t = re.sub(r"[^a-zäöü0-9 ]+", " ", t)
    return re.sub(r"\s+", " ", t).strip()


def wortfehlerrate(soll: str, ist: str) -> float:
    """WER zwischen Sprechfassung und Erkennung. Die Erkennung schreibt Zahlen als Ziffern („19“, „22.12 Uhr“),
    deshalb durchläuft sie dieselbe Umwandlung wie das Textbuch, bevor verglichen wird."""
    import jiwer
    from texte_vorbereiten import sprechtext
    ist = re.sub(r"\b(\d{1,2})\.(\d{2})(?= Uhr)", r"\1:\2", ist)
    soll_n, ist_n = normalisieren(soll), normalisieren(sprechtext(ist))
    if not soll_n:
        return 0.0
    return jiwer.wer(soll_n, ist_n)


def wav_speichern(pfad: Path, audio, samplerate: int = SAMPLERATE) -> None:
    import numpy as np
    import soundfile as sf
    pfad.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(pfad), np.asarray(audio, dtype="float32"), samplerate)


def als_mp3(wav: Path, mp3: Path) -> None:
    """Stille an Anfang und Ende kürzen, Lautheit auf -16 LUFS normalisieren, MP3 mono 64 kbit/s."""
    mp3.parent.mkdir(parents=True, exist_ok=True)
    filter_kette = (
        "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,"
        "areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.15,areverse,"
        "loudnorm=I=-16:TP=-1.5:LRA=11,"
        "apad=pad_dur=0.15"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af", filter_kette,
         "-ac", "1", "-ar", "24000", "-codec:a", "libmp3lame", "-b:a", "64k", str(mp3)],
        check=True,
    )


def dauer(pfad: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(pfad)],
        capture_output=True, text=True, check=True,
    )
    return float(out.stdout.strip())


_asr = None


def transkribieren(pfad: Path) -> str:
    global _asr
    from mlx_audio.stt.utils import load_model as lade_stt
    if _asr is None:
        _asr = lade_stt(MODELL_ASR)
        if getattr(_asr, "_processor", None) is None:
            # Das mlx-Paket enthält keine Tokenizer-Dateien; sie kommen aus dem Original-Repository.
            from transformers import WhisperProcessor
            _asr._processor = WhisperProcessor.from_pretrained(MODELL_ASR_PROZESSOR)
    ergebnis = _asr.generate(str(pfad), language="de")
    return getattr(ergebnis, "text", str(ergebnis)).strip()
