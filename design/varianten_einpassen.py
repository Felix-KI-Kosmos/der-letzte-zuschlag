#!/usr/bin/env python3
"""Passt erzeugte Bildvarianten („Bild ohne Gegenstand“) pixelgenau in das Grundbild ein.

Ablauf (siehe docs/12_bildvarianten_prompts.md):
1. Das Bildmodell erzeugt aus dem Grundbild eine Variante ohne den Gegenstand.
   Speichern als media/bilder/varianten-roh/<ID>.png
2. Dieses Skript übernimmt aus der Rohfassung NUR den Bereich um den Gegenstand
   (eng begrenzte Maske mit innen ausgeblendetem Rand). Alles andere kommt unverändert aus dem Grundbild.
   So bleibt das restliche Bild auch dann identisch, wenn das Modell anderswo etwas verändert.
3. Varianten mit zwei entfernten Gegenständen setzt das Skript aus den beiden
   Einzelvarianten zusammen. Dafür ist kein eigener Prompt nötig.
4. Ergebnis: media/bilder/<ID>.png. Danach `npm run assets`.

Aufruf: python3 design/varianten_einpassen.py [ID ...]   (ohne ID: alle, deren Rohfassung vorliegt)
Benötigt ffmpeg. Verändert weder Grundbilder noch Rohfassungen.
"""
import json
import math
import re
import subprocess
import sys
from pathlib import Path

WURZEL = Path(__file__).resolve().parent.parent
BILDER = WURZEL / "media" / "bilder"
ROH = BILDER / "varianten-roh"
WEICH = 4         # Übergang NUR innerhalb der begrenzten Objektmaske
WARNSCHWELLE = 30  # PSNR in dB außerhalb des Bereichs; darunter hat das Modell das Bild sichtbar verändert

# Bereich des Gegenstands in Prozent des Bildes: (x0, y0, x1, y1), samt Schatten und Lichtreflex.
# Prozentbereiche dienen der PSNR-Diagnose. Die tatsächlichen Masken stehen in KONTUREN.
EINZELN = {
    "R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER": ("R1_SCHREIBTISCH", (58.5, 42, 76, 58.5)),
    "R1_SCHREIBTISCH_OHNE_PRISMA": ("R1_SCHREIBTISCH", (31, 18.5, 46, 40)),
    "R1_MAIN_OHNE_PRISMA": ("R1_MAIN", (58.5, 51.5, 64.2, 63)),
    "R2_WERKBANK_OHNE_UVLAMPE": ("R2_WERKBANK", (0, 54.5, 25, 83)),
    "R2_WERKBANK_OHNE_BLEISTIFT": ("R2_WERKBANK", (18.5, 24, 24, 37)),
    "R2_PINNWAND_OHNE_VISITENKARTE": ("R2_PINNWAND", (70, 73, 85, 90)),
    "R2_MAIN_OHNE_UVLAMPE": ("R2_MAIN", (39.5, 60.5, 51, 69)),
    "R2_MAIN_OHNE_BLEISTIFT": ("R2_MAIN", (35.2, 56.8, 37.1, 61.8)),
    "R3_FAX_OHNE_CVR": ("R3_FAX", (20, 27.5, 51.5, 54)),
    "R3_MAIN_OHNE_CVR": ("R3_MAIN", (72.2, 53.3, 77.5, 58.5)),
    "R3_LEUCHTTISCH_OHNE_PROVENIENZ": ("R3_LEUCHTTISCH", (15.5, 33.5, 51.5, 78.5)),
    "R2_RFA_OHNE_AUSDRUCK": ("R2_RFA", (65.5, 52, 79, 67.5)),
    "R4_MAIN_DARK_OHNE_AUSDRUCK": ("R4_MAIN_DARK", (64.7, 66, 70.7, 69.2)),
    "R4_MAIN_POWER_OHNE_AUSDRUCK": ("R4_MAIN_POWER", (64.7, 66, 70.7, 69.2)),
}
# Kombinationen: werden aus den Einzelvarianten zusammengesetzt.
KOMBINIERT = {
    "R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER_PRISMA": ("R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER", "R1_SCHREIBTISCH_OHNE_PRISMA"),
    "R2_WERKBANK_OHNE_UVLAMPE_BLEISTIFT": ("R2_WERKBANK_OHNE_UVLAMPE", "R2_WERKBANK_OHNE_BLEISTIFT"),
    "R2_MAIN_OHNE_UVLAMPE_BLEISTIFT": ("R2_MAIN_OHNE_UVLAMPE", "R2_MAIN_OHNE_BLEISTIFT"),
}

# Eng begrenzte Konturen inklusive Objektschatten, in Pixeln der 1536×1024-Grundbilder.
# Im Gegensatz zu einer großflächigen Gaußmaske bleibt jeder Pixel außerhalb exakt erhalten.
KONTUREN = {
    'R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER': [(891,424),(1198,424),(1198,620),(891,620)],
    'R1_SCHREIBTISCH_OHNE_PRISMA': [(475,188),(825,188),(825,452),(475,452)],
    'R1_MAIN_OHNE_PRISMA': [(890,525),(990,525),(990,651),(890,651)],
    'R2_WERKBANK_OHNE_UVLAMPE': [(0,558),(401,558),(401,875),(0,875)],
    'R2_WERKBANK_OHNE_BLEISTIFT': [(281,246),(367,246),(367,400),(281,400)],
    'R2_PINNWAND_OHNE_VISITENKARTE': [(1075,781),(1308,776),(1318,924),(1082,935)],
    'R2_MAIN_OHNE_UVLAMPE': [(604,622),(790,622),(790,707),(604,707)],
    'R2_MAIN_OHNE_BLEISTIFT': [(537,577),(568,577),(568,642),(537,642)],
    'R3_FAX_OHNE_CVR': [(362,294),(691,294),(725,319),(770,414),(789,525),(790,562),(446,562),(423,409),(310,403),(309,372),(325,327)],
    'R3_MAIN_OHNE_CVR': [(1103,540),(1198,540),(1198,608),(1103,608)],
    # Ergänzt 10.12.2026: Brief und Druckerausgaben
    'R3_LEUCHTTISCH_OHNE_PROVENIENZ': [(227,390),(348,355),(624,329),(645,338),(806,798),(755,820),(302,724),(224,434)],
    'R2_RFA_OHNE_AUSDRUCK': [(1040,532),(1245,532),(1290,566),(1291,628),(1251,644),(1216,700),(992,700),(992,650),(1007,580)],
    'R4_MAIN_DARK_OHNE_AUSDRUCK': [(985,668),(1095,668),(1095,716),(985,716)],
    'R4_MAIN_POWER_OHNE_AUSDRUCK': [(985,668),(1095,668),(1095,716),(985,716)],
}
GESCHUETZT = {
    'R1_SCHREIBTISCH_OHNE_BRIEFOEFFNER': [[(0,555),(950,555),(950,1024),(0,1024)]],
    'R1_SCHREIBTISCH_OHNE_PRISMA': [[(570,452),(853,398),(933,608),(653,672)]],
    'R1_MAIN_OHNE_PRISMA': [[(778,642),(853,628),(905,644),(841,676),(776,660)]],
    'R2_WERKBANK_OHNE_UVLAMPE': [[(430,526),(1105,500),(1130,900),(335,901)]],
    'R2_WERKBANK_OHNE_BLEISTIFT': [[(354,399),(356,364),(378,277),(402,235),(416,275),(393,400)]],
    # Ledertasche der Mappe bleibt aus dem Original (der Brief steckt dahinter)
    'R3_LEUCHTTISCH_OHNE_PROVENIENZ': [
        [(268,697),(277,682),(299,680),(461,696),(590,704),(612,712),(624,721),(646,737),(669,758),(692,779),(714,798),(738,818),(753,832),(757,850),(757,1024),(260,1024)],
        [(675,310),(1536,210),(1536,1024),(847,853)],
    ],
}
BERICHT = {}


def rgb(datei):
    return subprocess.run(['ffmpeg','-v','error','-i',str(datei),'-frames:v','1',
        '-f','rawvideo','-pix_fmt','rgb24','pipe:1'], check=True, capture_output=True).stdout


def maskendatei(vid, b, h, grund, hart=False):
    """Begrenzte Polygonmaske; die violette Pinnnadel bleibt aus dem Original erhalten."""
    punkte = [(x*b/1536,y*h/1024) for x,y in KONTUREN[vid]]
    kanten = list(zip(punkte, punkte[1:]+punkte[:1]))
    geschuetzt = [[(x*b/1536,y*h/1024) for x,y in p] for p in GESCHUETZT.get(vid,[])]
    original=rgb(grund) if vid=='R3_LEUCHTTISCH_OHNE_PROVENIENZ' else None
    daten = bytearray(b*h)
    for y in range(max(0,int(min(p[1] for p in punkte))),min(h,math.ceil(max(p[1] for p in punkte))+1)):
        for x in range(max(0,int(min(p[0] for p in punkte))),min(b,math.ceil(max(p[0] for p in punkte))+1)):
            xx, yy = x+.5, y+.5
            drin = False
            for (ax,ay),(bx,by) in kanten:
                if (ay>yy)!=(by>yy) and xx<(bx-ax)*(yy-ay)/(by-ay)+ax:
                    drin = not drin
            if not drin:
                continue
            behalten=False
            for schutz_index,polygon in enumerate(geschuetzt):
                innen=False
                for (ax,ay),(bx,by) in zip(polygon,polygon[1:]+polygon[:1]):
                    if (ay>yy)!=(by>yy) and xx<(bx-ax)*(yy-ay)/(by-ay)+ax:
                        innen=not innen
                if innen and original is not None and schutz_index==0:
                    # Helle Briefreste oberhalb der echten Taschenkontur gehören
                    # zur Entfernung, nicht zur geschützten braunen Ledertasche.
                    r,g,bl=original[(y*b+x)*3:(y*b+x)*3+3]
                    if g>r*.75 and bl>r*.28:
                        innen=False
                behalten=behalten or innen
            if behalten:
                continue
            abstand = float('inf')
            for (ax,ay),(bx,by) in kanten:
                dx,dy=bx-ax,by-ay
                t=max(0,min(1,((xx-ax)*dx+(yy-ay)*dy)/(dx*dx+dy*dy)))
                abstand=min(abstand,math.hypot(xx-ax-t*dx,yy-ay-t*dy))
            daten[y*b+x] = min(255,round(255*abstand/WEICH))
    if vid == 'R2_PINNWAND_OHNE_VISITENKARTE':
        original = rgb(grund)
        for y in range(round(762*h/1024),round(821*h/1024)):
            for x in range(round(1158*b/1536),round(1224*b/1536)):
                r,g,bl=original[(y*b+x)*3:(y*b+x)*3+3]
                if bl>=r and r>g+3:
                    daten[y*b+x]=0
    if hart:
        daten=bytearray(255 if v else 0 for v in daten)
    ordner=ROH/'masken';ordner.mkdir(exist_ok=True)
    pfad=ordner/f'{vid}{"-hart" if hart else ""}.pgm'
    pfad.write_bytes(f'P5\n{b} {h}\n255\n'.encode()+daten)
    return pfad,daten


def pruefen(vid, grund, ziel, maske):
    a,c=rgb(grund),rgb(ziel)
    assert len(a)==len(c)==len(maske)*3, vid
    ausserhalb=geaendert=0
    for i,m in enumerate(maske):
        if a[i*3:i*3+3]!=c[i*3:i*3+3]:
            geaendert+=1
            ausserhalb+=m==0
    assert ausserhalb==0, f'{vid}: {ausserhalb} fremde Pixel verändert'
    BERICHT[vid]={'grundbild':grund.stem,'geaenderte_pixel':geaendert,
        'pixel_ausserhalb_maske_veraendert':ausserhalb,'groesse':list(groesse(ziel))}


def groesse(datei: Path) -> tuple[int, int]:
    kopf = datei.read_bytes()[:24]
    return int.from_bytes(kopf[16:20], "big"), int.from_bytes(kopf[20:24], "big")


def box(bereich, b, h, rand=0):
    x0, y0, x1, y1 = bereich
    x, y = max(0, round(b * x0 / 100) - rand), max(0, round(h * y0 / 100) - rand)
    return x, y, min(b, round(b * x1 / 100) + rand) - x, min(h, round(h * y1 / 100) + rand) - y


def ffmpeg(*argumente: str) -> str:
    ergebnis = subprocess.run(["ffmpeg", "-v", "info", "-hide_banner", "-y", *argumente], capture_output=True, text=True)
    if ergebnis.returncode:
        raise SystemExit(ergebnis.stderr[-2000:])
    return ergebnis.stderr


def abweichung(grund: Path, roh: Path, bereich, b, h) -> float:
    """PSNR zwischen Grundbild und Rohfassung, der Gegenstandsbereich (plus Rand) geschwärzt."""
    x, y, w, hh = box(bereich, b, h, rand=5 * WEICH)
    schwaerzen = f"drawbox=x={x}:y={y}:w={w}:h={hh}:color=black:t=fill"
    log = ffmpeg(
        "-i", str(grund), "-i", str(roh), "-filter_complex",
        f"[0:v]format=gbrp,{schwaerzen}[a];[1:v]scale={b}:{h}:flags=lanczos,format=gbrp,{schwaerzen}[b];[a][b]psnr",
        "-frames:v", "1", "-f", "null", "-",
    )
    treffer = re.search(r"average:(\S+)", log)
    return float(treffer.group(1)) if treffer and treffer.group(1) != "inf" else 99.0


def einpassen(vid: str) -> bool:
    grund_id, bereich = EINZELN[vid]
    grund, roh, ziel = BILDER / f"{grund_id}.png", ROH / f"{vid}.png", BILDER / f"{vid}.png"
    if not roh.exists():
        return False
    b, h = groesse(grund)
    if groesse(roh)!=(b,h):
        raise SystemExit(f'{vid}: Rohfassung hat abweichende Größe {groesse(roh)}')
    psnr = abweichung(grund, roh, bereich, b, h)
    maskenpfad, daten = maskendatei(vid,b,h,grund)
    rohfilter='[1:v]format=gbrp[v];'
    if vid=='R3_FAX_OHNE_CVR':
        # Nur die neu sichtbar gewordene Rückkante an die vorhandenen Ecken
        # anschließen. Schlitz und Vorderkante behalten ihre Originalhöhe.
        rohfilter=('[1:v]split[r][s];[s]crop=1536:40:0:479,scale=1536:54:flags=lanczos[p];'
                   '[r][p]overlay=x=0:y=465:format=rgb,format=gbrp[v];')
    ffmpeg(
        "-i", str(grund), "-i", str(roh), "-i", str(maskenpfad), "-filter_complex",
        '[0:v]format=gbrp[g];'+rohfilter+'[2:v]format=gbrp[m];[g][v][m]maskedmerge,format=rgb24',
        "-frames:v", "1", str(ziel),
    )
    pruefen(vid,grund,ziel,daten)
    hinweis = "" if psnr >= WARNSCHWELLE else (
        "  ⚠ Das Modell hat außerhalb des Gegenstands deutlich verändert (verschoben oder umgezeichnet). "
        "Bitte den Übergang prüfen und notfalls neu erzeugen.")
    print(f"{vid}: eingepasst (Abweichung außerhalb: {psnr:.1f} dB){hinweis}")
    return True


def kombinieren(vid: str) -> bool:
    a, c = KOMBINIERT[vid]
    quelle_a, quelle_c = BILDER / f"{a}.png", BILDER / f"{c}.png"
    if not (quelle_a.exists() and quelle_c.exists()):
        return False
    grund_id, bereich_a = EINZELN[a]
    bereich_c = EINZELN[c][1]
    grund = BILDER / f"{grund_id}.png"
    b, h = groesse(grund)
    ma,da=maskendatei(a,b,h,grund,hart=True)
    mc,dc=maskendatei(c,b,h,grund,hart=True)
    ffmpeg(
        "-i", str(grund), "-i", str(quelle_a), "-i", str(quelle_c), "-i", str(ma), "-i", str(mc), "-filter_complex",
        f"[0:v]format=gbrp[g];[1:v]format=gbrp[a];[2:v]format=gbrp[c];"
        f"[3:v]format=gbrp[ma];[4:v]format=gbrp[mc];"
        f"[g][a][ma]maskedmerge[ga];[ga][c][mc]maskedmerge,format=rgb24",
        "-frames:v", "1", str(BILDER / f"{vid}.png"),
    )
    pruefen(vid,grund,BILDER/f'{vid}.png',bytearray(max(x,y) for x,y in zip(da,dc)))
    print(f"{vid}: aus {a} und {c} zusammengesetzt")
    return True


def main() -> None:
    bericht=ROH/'pruefbericht.json'
    if bericht.exists():
        BERICHT.update(json.loads(bericht.read_text()))
    gewuenscht = set(sys.argv[1:]) or set(EINZELN) | set(KOMBINIERT)
    unbekannt = gewuenscht - set(EINZELN) - set(KOMBINIERT)
    if unbekannt:
        raise SystemExit(f"Unbekannte ID: {', '.join(sorted(unbekannt))}")
    fehlt = [v for v in sorted(gewuenscht & set(EINZELN)) if not einpassen(v)]
    fehlt += [v for v in sorted(gewuenscht & set(KOMBINIERT)) if not kombinieren(v)]
    for v in fehlt:
        quelle = f"varianten-roh/{v}.png" if v in EINZELN else " und ".join(KOMBINIERT[v])
        print(f"{v}: übersprungen, es fehlt {quelle}")
    (ROH/'pruefbericht.json').write_text(json.dumps(BERICHT,ensure_ascii=False,indent=2)+'\n')
    print("Danach: npm run assets")


if __name__ == "__main__":
    main()
