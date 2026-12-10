#!/usr/bin/env python3
"""Erzeugt spiel/assets/ aus media/ und node_modules/@fontsource.

Bilder werden als WebP abgelegt, Sprachdateien kopiert, Icons und Schriften übernommen
und die Untertitel aus media/audio/manifest.json in ein schlankes JSON geschrieben.
Nur geänderte Dateien werden neu gebaut (Vergleich der Änderungszeit). media/ bleibt unverändert.

Bildvarianten (Manifest-Feld "variante_von", z. B. R1_SCHREIBTISCH_OHNE_PRISMA) sind optional: Fehlt ihre PNG,
wird die Variante übersprungen. spiel/assets/bilder/verfuegbar.json listet alle gebauten Bilder; das Spiel
fragt nur diese an und zeigt sonst das Grundbild. Gelieferte Varianten und ihre Grundbilder werden verlustfrei
kodiert (-lossless -exact), damit beim Wechsel außerhalb des entfernten Gegenstands kein Pixel springt.

Aufruf: python3 werkzeuge/assets_bauen.py [--neu]
"""
import json
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

WURZEL = Path(__file__).resolve().parent.parent
MEDIA = WURZEL / "media"
ZIEL = WURZEL / "spiel" / "assets"
FONTSOURCE = WURZEL / "node_modules" / "@fontsource"

SZENE_MAX_BREITE = 1920
FREISTELLER_BREITE = 768
QUALITAET = 80
PIXELGENAUE_GRUNDBILDER = set()

# Schriftfamilie → (npm-Paket, Gewichte)
SCHRIFTEN = {
    "nunito": ("nunito", [700, 800, 900]),
    "courier-prime": ("courier-prime", [400, 700]),
    "caveat": ("caveat", [600]),
    "jetbrains-mono": ("jetbrains-mono", [500]),
}

NEU = "--neu" in sys.argv


def veraltet(quelle: Path, ziel: Path) -> bool:
    return NEU or not ziel.exists() or ziel.stat().st_mtime < quelle.stat().st_mtime


def kopiere(quelle: Path, ziel: Path) -> bool:
    if not veraltet(quelle, ziel):
        return False
    ziel.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(quelle, ziel)
    return True


def png_breite(datei: Path) -> int:
    with datei.open("rb") as f:
        kopf = f.read(24)
    return int.from_bytes(kopf[16:20], "big")


def bild_bauen(eintrag: dict) -> str | None:
    quelle = MEDIA / eintrag["datei"]
    ziel = ZIEL / "bilder" / f"{eintrag['id']}.webp"
    if not quelle.exists():
        if eintrag.get("variante_von"):
            return None  # Variante noch nicht geliefert: Spiel zeigt das Grundbild
        raise SystemExit(f"Bild fehlt: {quelle}")
    pixelgenau = bool(eintrag.get('variante_von')) or eintrag['id'] in PIXELGENAUE_GRUNDBILDER
    # Kodierart passt nicht mehr (z. B. erste Variante geliefert oder letzte entfernt): neu bauen
    falsche_art = ziel.exists() and pixelgenau != (b'VP8L' in ziel.read_bytes()[:100])
    if not veraltet(quelle, ziel) and not falsche_art:
        return None
    ziel.parent.mkdir(parents=True, exist_ok=True)
    transparent = eintrag["hintergrund"] == "transparent"
    breite = FREISTELLER_BREITE if transparent or eintrag["id"].startswith("CRAQUELE") else SZENE_MAX_BREITE
    befehl = ["cwebp", "-quiet", "-q", str(QUALITAET), "-m", "5"]
    if pixelgenau:
        # Varianten und zugehörige Grundbilder müssen auch im Browser außerhalb
        # der entfernten Gegenstände identische Pixel zeigen.
        befehl += ['-lossless', '-exact']
    if transparent:
        befehl += ["-alpha_q", "90", "-exact"]
    # -resize nur zum Verkleinern, cwebp würde sonst auch vergrößern
    if not pixelgenau and png_breite(quelle) > breite:
        befehl += ["-resize", str(breite), "0"]
    befehl += [str(quelle), "-o", str(ziel)]
    subprocess.run(befehl, check=True)
    return eintrag["id"]


def bilder() -> int:
    manifest = json.loads((MEDIA / "bilder" / "manifest.json").read_text(encoding="utf-8"))
    # Verlustfrei nur Grundbilder, zu denen mindestens eine Variante geliefert ist (sonst bleibt es bei q80).
    # near_lossless wurde geprüft und verworfen: Es verändert auch außerhalb der Masken Tausende Pixel.
    PIXELGENAUE_GRUNDBILDER.update(e['variante_von'] for e in manifest
                                   if e.get('variante_von') and (MEDIA / e['datei']).exists())
    ids = {e["id"] for e in manifest}
    for e in manifest:
        if e.get("variante_von") and e["variante_von"] not in ids:
            raise SystemExit(f"{e['id']}: Grundbild {e['variante_von']} steht nicht im Manifest")
    with ThreadPoolExecutor(max_workers=6) as pool:
        gebaut = [r for r in pool.map(bild_bauen, manifest) if r]
    vorhanden = {e["id"] for e in manifest if (MEDIA / e["datei"]).exists()}
    fehlend = sorted(e["id"] for e in manifest if e["id"] not in vorhanden)
    if fehlend:
        print(f"Bildvarianten ohne PNG (übersprungen, Spiel zeigt das Grundbild): {', '.join(fehlend)}")
    # Verwaiste WebP-Dateien entfernen (nicht mehr im Manifest oder PNG entfernt, z. B. Platzhalter einer Variante)
    for datei in (ZIEL / "bilder").glob("*.webp"):
        if datei.stem not in vorhanden:
            datei.unlink()
    # Liste der verfügbaren Bilder: Das Spiel wählt nur Varianten aus dieser Liste (keine Anfrage ins Leere).
    liste = ZIEL / "bilder" / "verfuegbar.json"
    inhalt = json.dumps(sorted(vorhanden), ensure_ascii=False, indent=0) + "\n"
    if not liste.exists() or liste.read_text(encoding="utf-8") != inhalt:
        liste.write_text(inhalt, encoding="utf-8")
    return len(gebaut)


def audio() -> int:
    manifest = json.loads((MEDIA / "audio" / "manifest.json").read_text(encoding="utf-8"))
    anzahl = 0
    for eintrag in manifest.values():
        quelle = MEDIA / "audio" / eintrag["datei"]
        anzahl += kopiere(quelle, ZIEL / "audio" / eintrag["datei"])
    # Verwaiste Sprachdateien entfernen (z. B. nach umbenannten oder gestrichenen Zeilen)
    dateien = {Path(e["datei"]).name for e in manifest.values()}
    for datei in (ZIEL / "audio" / "sprache").glob("*.mp3"):
        if datei.name not in dateien:
            datei.unlink()
    untertitel = {
        tid: {"sprecher": e["sprecher"], "dauer": e["dauer"], "text": e["untertitel"]}
        for tid, e in sorted(manifest.items())
    }
    ziel = ZIEL / "audio" / "untertitel.json"
    inhalt = json.dumps(untertitel, ensure_ascii=False, indent=0, separators=(",", ":"))
    if not ziel.exists() or ziel.read_text(encoding="utf-8") != inhalt:
        ziel.write_text(inhalt, encoding="utf-8")
        anzahl += 1
    return anzahl


def icons() -> int:
    return sum(kopiere(MEDIA / "icons" / name, ZIEL / "icons" / name) for name in ("sprite.svg", "logo.svg"))


def schriften() -> int:
    if not FONTSOURCE.exists():
        raise SystemExit("node_modules/@fontsource fehlt. Bitte zuerst `npm install` ausführen.")
    anzahl = 0
    for familie, (paket, gewichte) in SCHRIFTEN.items():
        ordner = FONTSOURCE / paket
        for gewicht in gewichte:
            name = f"{paket}-latin-{gewicht}-normal.woff2"
            anzahl += kopiere(ordner / "files" / name, ZIEL / "schriften" / f"{familie}-{gewicht}.woff2")
        anzahl += kopiere(ordner / "LICENSE", ZIEL / "schriften" / f"LIZENZ-{familie}.txt")
    return anzahl


def main() -> None:
    ZIEL.mkdir(parents=True, exist_ok=True)
    for name, schritt in (("Bilder", bilder), ("Audio", audio), ("Icons", icons), ("Schriften", schriften)):
        print(f"{name}: {schritt()} Datei(en) neu gebaut")


if __name__ == "__main__":
    main()
