"""Prüft die Bilddateien und erzeugt eine lokale Galerie samt Kontaktbögen.

Verändert keine Originalbilder. Benötigt für Vorschauen und Alpha-Prüfung ffmpeg.
"""
import html
import json
import struct
import subprocess
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "media/bilder"


def png_info(path):
    data = path.read_bytes()
    assert data[:8] == b"\x89PNG\r\n\x1a\n", path
    pos = 8
    chunks = []
    while pos < len(data):
        length = struct.unpack_from(">I", data, pos)[0]
        kind = data[pos + 4:pos + 8]
        content = data[pos + 8:pos + 8 + length]
        crc = struct.unpack_from(">I", data, pos + 8 + length)[0]
        assert zlib.crc32(kind + content) & 0xFFFFFFFF == crc, path
        chunks.append(kind)
        pos += length + 12
    assert chunks[-1] == b"IEND", path
    width, height, depth, color = struct.unpack_from(">IIBB", data, 16)
    return {"breite": width, "hoehe": height, "bittiefe": depth,
            "png_farbtyp": color, "bytes": len(data)}


def main():
    manifest = json.loads((OUT / "manifest.json").read_text())
    records = []
    for asset in manifest:
        path = OUT / (asset["id"] + ".png")
        record = {"id": asset["id"], "datei": path.name}
        if not path.exists():
            record["fehler"] = "Datei fehlt"
        else:
            record.update(png_info(path))
            wanted_w, wanted_h = map(int, asset["groesse"].split("x"))
            record["seitenverhaeltnis_ok"] = abs(record["breite"] / record["hoehe"] / (wanted_w / wanted_h) - 1) < .02
            if asset["hintergrund"] == "transparent":
                alpha = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path),
                    "-vf", "alphaextract", "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "gray", "pipe:1"],
                    capture_output=True, check=True).stdout
                record["alpha_min"] = min(alpha)
                record["alpha_max"] = max(alpha)
                record["transparenz_ok"] = min(alpha) == 0 and max(alpha) == 255
        records.append(record)
    (OUT / "pruefbericht.json").write_text(json.dumps(records, ensure_ascii=False, indent=2))

    preview = OUT / "vorschau"
    preview.mkdir(exist_ok=True)
    for start in range(0, len(manifest), 12):
        group = manifest[start:start + 12]
        group = [a for a in group if (OUT / (a["id"] + ".png")).exists()]
        if not group:
            continue
        args = ["ffmpeg", "-v", "error", "-y", "-filter_complex_threads", "1"]
        for a in group:
            args += ["-i", str(OUT / (a["id"] + ".png"))]
        filters = [f"[{i}:v]scale=320:220:force_original_aspect_ratio=decrease,format=rgb24,pad=320:220:(ow-iw)/2:(oh-ih)/2:color=0x1E2F52,setsar=1[v{i}]" for i in range(len(group))]
        layout = "|".join(f"{i % 4 * 320}_{i // 4 * 220}" for i in range(len(group)))
        filters.append("".join(f"[v{i}]" for i in range(len(group))) + f"xstack=inputs={len(group)}:layout={layout}:fill=0x1E2F52[out]")
        args += ["-filter_complex", ";".join(filters), "-map", "[out]", "-frames:v", "1", str(preview / f"kontakt-{start // 12 + 1:02}.png")]
        subprocess.run(args, check=True, capture_output=True)
    cards = []
    audit_path = OUT / "stilpruefung.json"
    audit = {a["id"]: a for a in json.loads(audit_path.read_text())["bilder"]} if audit_path.exists() else {}
    for asset, record in zip(manifest, records):
        ident = asset["id"]
        if "fehler" in record:
            continue
        status = "Neu generiert · Revision 3" if audit.get(ident, {}).get("entscheidung") == "neu_generieren" else "Beweisinhalt · beibehalten"
        note = f'<small title="{html.escape(audit.get(ident, {}).get("begruendung", ""))}">{status}</small>' if audit else ""
        cards.append(f'<a class="card" href="{ident}.png" target="_blank" rel="noopener" data-search="{html.escape(ident + " " + asset["gruppe"] + " " + asset["verwendung"] + " " + status)}"><div class="art"><img loading="lazy" src="{ident}.png" alt="{html.escape(asset["verwendung"])}"></div><b>{ident}</b>{note}<small>{html.escape(asset["gruppe"])}</small><p>{html.escape(asset["verwendung"])}</p><small>{record["breite"]} × {record["hoehe"]} · {asset["hintergrund"]}</small></a>')
    page = '''<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Der letzte Zuschlag · Bilder</title><style>
    *{box-sizing:border-box}body{margin:0;background:#0b1324;color:#f4f6fb;font:16px system-ui,sans-serif}header{padding:40px 5vw 24px}h1{font-size:clamp(28px,4vw,48px);margin:0 0 12px}header p{color:#a9b6d3;max-width:760px;line-height:1.6}input{width:min(100%,600px);padding:16px;border:2px solid #3b5285;border-radius:16px;background:#1e2f52;color:white;font:inherit}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px;padding:0 5vw 60px}.card{background:#14213d;border:1px solid #2a3f69;border-radius:20px;overflow:hidden;padding-bottom:20px;color:inherit;text-decoration:none;transition:transform .15s}.card:hover{transform:translateY(-3px);border-color:#ffb020}.art{height:240px;background:repeating-conic-gradient(#1e2f52 0% 25%,#26395d 0% 50%) 0/24px 24px;margin-bottom:16px;display:grid;place-items:center}.art img{width:100%;height:100%;object-fit:contain;min-height:0}.card b,.card small,.card p{display:block;margin:8px 20px}.card b{color:#ffb020}.card small{color:#a9b6d3;font-size:12px}.card p{line-height:1.5;font-size:14px;min-height:42px}[hidden]{display:none!important}</style>
    <header><h1>Der letzte Zuschlag</h1><p>BILDANZAHL Illustrationen für den Escape Room. Revision 3: runde Figurenformen, ausgearbeitete Materialien und räumliche Lichtstimmung in einer gemeinsamen Speicherstadt-Palette. Figuren und Inventar mit echtem Alphakanal. Ein Bild anklicken, um das Original zu öffnen.</p><input type="search" placeholder="Bilder suchen: Figur, Raum, Gegenstand …" aria-label="Bilder durchsuchen"></header><main>CARDS</main><script>document.querySelector('input').addEventListener('input',e=>{const q=e.target.value.toLocaleLowerCase('de');document.querySelectorAll('.card').forEach(c=>c.hidden=!c.dataset.search.toLocaleLowerCase('de').includes(q))})</script></html>'''
    (OUT / "galerie.html").write_text(page.replace("BILDANZAHL", str(len(cards))).replace("CARDS", "".join(cards)))
    errors = [r for r in records if r.get("fehler") or r.get("transparenz_ok") is False or r.get("seitenverhaeltnis_ok") is False]
    print(json.dumps({"vorhanden": len(cards), "erwartet": len(manifest), "fehler": errors}, ensure_ascii=False))


if __name__ == "__main__":
    main()
