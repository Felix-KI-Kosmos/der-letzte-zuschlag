"""Dokumentiert und bündelt den überarbeiteten Bildsatz (ändert keine Pixel)."""
import html
import json
import subprocess
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'media/bilder'


def read(name):
    return json.loads((OUT / name).read_text())


def write(name, value):
    (OUT / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')


def jsonl(name):
    path = OUT / name
    return [json.loads(line) for line in path.read_text().splitlines() if line] if path.exists() else []


def main():
    assets = json.loads((ROOT / 'media/bilder-v2-archiv/generierung-prompts.json').read_text())
    logs = {x['id']: x for x in jsonl('revision3-erzeugt.jsonl')}
    assert len(logs) == 73, f'Erst {len(logs)} von 73 Illustrationen fertig'
    repairs = jsonl('revision3-nachbesserungen.jsonl')
    plan = read('revision3-plan.json')
    audit = []
    for asset in assets:
        ident = asset['id']
        if ident in logs:
            record = logs[ident]
            asset.update(prompt=record['prompt'], revision=3, eingabereferenzen=record['refs'])
            asset.pop('nachbearbeitungsprompts', None)
            fixes = [x['prompt'] for x in repairs if x['id'] == ident]
            if fixes:
                asset['nachbearbeitungsprompts'] = fixes
            reason = 'Mit derselben Stilvorlage neu ausgearbeitet: mehr Materialdetails, abgestufte Schattierungen und räumliche Lichtwirkung.'
            decision = 'neu_generieren'
        else:
            reason = 'Bildinhalt innerhalb der Spielwelt: Gemälde, Mikroskopaufnahme oder Papiertextur. Die Beweisfunktion erfordert die vorhandene Darstellung.'
            decision = 'behalten'
        audit.append(dict(id=ident, entscheidung=decision, begruendung=reason, status='fertig'))
    write('generierung-prompts.json', assets)
    write('stilpruefung.json', {
        'revision': 3,
        'datum': '2026-12-09',
        'kriterien': [
            'Gemeinsame runde 2D-Formensprache und konsistente Figurenidentitäten',
            'Ausgearbeitete Materialien und kontrollierte mittlere bis hohe Detaildichte',
            'Abgestufte Cel-Schattierung, warmes Bernsteinlicht und kühle Navy-Schatten',
            'Kein Wechsel zwischen flachen Piktogrammen und fotorealistischen Renderings',
            'Korrekte Bildausschnitte, Rätselobjekte, leere Overlayflächen und Zustandsvarianten',
            'Echte Transparenz bei Figuren und Inventar'
        ],
        'bilder': audit,
        'ergebnis': {'gesamt': 83, 'neu_generiert': 73, 'beibehalten': 10}
    })
    write('revision3-status.json', {'fertig': sorted(logs), 'offen': [], 'revision': 3})
    write('generierung-info.json', {
        'revision': 3, 'datum': '2026-12-09', 'werkzeug': 'Built-in image_gen',
        'stil': plan['stil'], 'anzahl': 83, 'neu_generiert': 73, 'beibehalten': 10,
        'stilreferenzen': ['P_HANNE.png', 'R1_MAIN.png', 'I_BRIEFOEFFNER.png'],
        'archive': ['../bilder-v1-archiv', '../bilder-v2-archiv'],
        'prompts': 'generierung-prompts.json',
        'qualitaetspruefung': {'bericht': 'pruefbericht.json', 'sichtkontrolle': 'Alle Illustrationen in Kontaktbögen, kritische Ansichten zusätzlich einzeln geprüft.'}
    })
    subprocess.run(['python3', str(ROOT / 'design/bilder_pruefen.py')], check=True)
    checks = read('pruefbericht.json')
    assert all(not x.get('fehler') and x.get('seitenverhaeltnis_ok') and x.get('transparenz_ok', True) for x in checks)
    cards = []
    for asset in assets:
        ident = asset['id']
        if ident in logs:
            body = f'<figure><figcaption>Vorher · Revision 2</figcaption><img loading="lazy" src="bilder-v2-archiv/{ident}.png"></figure><figure><figcaption>Jetzt · Revision 3</figcaption><a href="bilder/{ident}.png"><img loading="lazy" src="bilder/{ident}.png"></a></figure>'
        else:
            body = f'<figure><figcaption>Beweisinhalt · beibehalten</figcaption><img loading="lazy" src="bilder/{ident}.png"></figure>'
        cards.append(f'<article data-search="{html.escape(ident + " " + asset["gruppe"])}"><h2>{ident}</h2><p>{html.escape(asset["verwendung"])}</p><div class="pair">{body}</div></article>')
    page = '''<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bildvergleich · Revision 3</title><style>*{box-sizing:border-box}body{margin:0;padding:32px 5vw;background:#0b1324;color:#f7f1e3;font:16px system-ui}header{max-width:900px;margin-bottom:32px}p{line-height:1.6;color:#b9c9de}input{padding:14px;width:min(100%,600px);background:#14213d;border:1px solid #536a8e;border-radius:12px;color:white;font:inherit}article{padding:20px;margin-bottom:30px;background:#14213d;border-radius:18px}h2{font-size:20px;color:#ffb020}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}figure{margin:0}figcaption{padding:10px 0;color:#b9c9de}img{width:100%;height:380px;object-fit:contain;background:repeating-conic-gradient(#1e2f52 0% 25%,#26395d 0% 50%) 0/24px 24px;border-radius:12px}a{color:#2ec4c9}[hidden]{display:none}@media(max-width:700px){.pair{grid-template-columns:1fr}img{height:300px}}</style><header><h1>Mehr Details, eine gemeinsame Stilrichtung</h1><p>73 Illustrationen neu generiert. Runde Figurenformen, ausgearbeitete Materialien und räumliches Licht orientieren sich wieder an der ersten Fassung. Die zehn Gemälde, Mikroskopbilder und Papiertexturen bleiben als Beweisinhalte erhalten.</p><p><a href="bilder/galerie.html">Gesamte Galerie öffnen</a></p><input type="search" placeholder="Figur, Raum oder Gegenstand suchen"></header>CARDS<script>document.querySelector('input').addEventListener('input',e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('article').forEach(x=>x.hidden=!x.dataset.search.toLowerCase().includes(q))})</script></html>'''
    (ROOT / 'media/bilder-vergleich.html').write_text(page.replace('CARDS', ''.join(cards)))
    style_doc = '''# Bildstil · Revision 3

Stand: 9. Dezember 2026. Erzeugt mit dem integrierten Imagegen-Werkzeug.

Die gemeinsame Stilrichtung verbindet runde, ausdrucksstarke Figuren mit ausgearbeiteten 2D-Spielkulissen. Holzmaserung, Messingkanten, Stoffnähte, Haargruppen und Papierfalten liefern sichtbare Details. Mehrstufige Cel-Schattierung und warmes Bernsteinlicht vor kühlen Navy-Schatten erzeugen Tiefe. Der Detailgrad bleibt in Porträts, Räumen, Nahansichten und Inventar vergleichbar.

Verbindliche Referenzen: `P_HANNE.png` für Figuren, `R1_MAIN.png` für Umgebungen und `I_BRIEFOEFFNER.png` für Gegenstände. Die Motive und Bildausschnitte richten sich jeweils nach dem ursprünglichen Motiv; die Stilreferenz darf keine fremde Raumkomposition in eine Nahansicht übertragen.

73 Illustrationen wurden neu erzeugt. Zehn in der Spielwelt verwendete Gemälde, Mikroskopbilder und Papiertexturen behalten ihre beweisrelevanten Eigenschaften. Exakte Texte, Codes und Bedienelemente werden weiterhin separat überlagert.

Die vollständigen verwendeten Prompts, Referenzen und gezielten Nachbesserungen stehen in `media/bilder/generierung-prompts.json`. Frühere Illustrationen sind in `media/bilder-v1-archiv` und `media/bilder-v2-archiv` gesichert.
'''
    (ROOT / 'design/bildstil-revision3.md').write_text(style_doc)
    archive = ROOT / 'media/der-letzte-zuschlag-bilder.zip'
    with zipfile.ZipFile(archive, 'w', compression=zipfile.ZIP_DEFLATED) as z:
        for path in sorted(OUT.rglob('*')):
            if path.is_file() and not path.name.startswith(('revision2-', 'revision3-')):
                z.write(path, 'bilder/' + str(path.relative_to(OUT)))
        z.write(ROOT / 'design/bildstil-revision3.md', 'bildstil-revision3.md')
    with zipfile.ZipFile(archive) as z:
        assert z.testzip() is None
        assert len([n for n in z.namelist() if n.startswith('bilder/') and n.count('/') == 1 and n.endswith('.png')]) == 83
    print(json.dumps({'neu_generiert': len(logs), 'gesamt': len(assets), 'zip_mb': round(archive.stat().st_size/1024/1024, 1)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
