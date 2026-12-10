"""Erzeugt alle UI-Icons als SVG (48 × 48, einfarbig über currentColor).

Ausgabe:
  media/icons/<name>.svg   einzelne Icons
  media/icons/sprite.svg   alle Icons als <symbol id="i-<name>">
  design/styleguide.html   der Sprite wird zwischen den Markern ICON-SPRITE eingesetzt

Aufruf: python3 design/icons_erzeugen.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "media" / "icons"
STYLEGUIDE = ROOT / "design" / "styleguide.html"


def rr(x, y, w, h, r):
    """Abgerundetes Rechteck als Pfad (für Aussparungen mit evenodd)."""
    return (f"M{x + r} {y}h{w - 2 * r}a{r} {r} 0 0 1 {r} {r}v{h - 2 * r}a{r} {r} 0 0 1 -{r} {r}"
            f"h-{w - 2 * r}a{r} {r} 0 0 1 -{r} -{r}v-{h - 2 * r}a{r} {r} 0 0 1 {r} -{r}z")


def kreis(cx, cy, r):
    return f"M{cx - r} {cy}a{r} {r} 0 1 0 {2 * r} 0a{r} {r} 0 1 0 -{2 * r} 0z"


def pfad(*teile):
    return f'<path fill-rule="evenodd" d="{" ".join(teile)}"/>'


def linie(d, breite=5):
    return (f'<path d="{d}" fill="none" stroke="currentColor" stroke-width="{breite}" '
            f'stroke-linecap="round" stroke-linejoin="round"/>')


ICONS = {
    # Spielleiste
    "inventar": linie("M18 14v-2a6 6 0 0 1 12 0v2", 4.5) + pfad(rr(8, 14, 32, 28, 9), rr(16, 24, 16, 8, 3)),
    "fallakte": pfad(rr(10, 5, 30, 38, 6), rr(14, 9, 2.5, 30, 1.25), rr(20, 13, 15, 4, 2), rr(20, 21, 15, 4, 2),
                     rr(20, 29, 10, 4, 2)),
    "telefon": ('<path d="M14.5 6.5c1.6-.9 3.6-.4 4.5 1.2l3.4 5.9c.9 1.6.5 3.5-.9 4.5l-2.6 1.9c1.9 4.1 5.2 7.5 '
                '9.3 9.4l1.9-2.6c1-1.4 3-1.8 4.5-.9l5.9 3.4c1.6.9 2.1 2.9 1.2 4.5l-2 3.4c-1.2 2.1-3.6 3.3-6 '
                '2.8C19.1 37.4 10.6 28.9 8 16.4c-.5-2.4.7-4.8 2.8-6z"/>'),
    "lupe": pfad(kreis(21, 21, 14), kreis(21, 21, 8.5)) + linie("M31.5 31.5L40 40", 7),
    "uhr": pfad(kreis(24, 24, 20), kreis(24, 24, 14.5)) + linie("M24 14v10l7 5", 4.5),
    "menue": pfad(rr(8, 10, 32, 6, 3), rr(8, 21, 32, 6, 3), rr(8, 32, 32, 6, 3)),
    "zurueck": linie("M29 10L15 24l14 14", 6.5),
    "drehen": linie("M37 27a13 13 0 1 1-3.6-12.4") + linie("M36.5 6.5v10h-10"),
    "lautsprecher": ('<path d="M8 19a3 3 0 0 1 3-3h6l9-8a2 2 0 0 1 3.4 1.5v29a2 2 0 0 1-3.4 1.5l-9-8h-6a3 3 0 0 '
                     '1-3-3z"/>' + linie("M34 18a8 8 0 0 1 0 12", 4) + linie("M38.5 13a15 15 0 0 1 0 22", 4)),
    "stern": ('<path d="M24 7l5 10.5 11.5 1.6-8.3 8 2 11.4L24 33l-10.2 5.5 2-11.4-8.3-8L19 17.5z" '
              'stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>'),
    "haken": linie("M11 25l9 9 17-19", 6.5),
    "kreuz": linie("M13 13l22 22M35 13L13 35", 6.5),
    "schloss": linie("M16 22v-6a8 8 0 0 1 16 0v6", 5) + pfad(rr(9, 21, 30, 22, 7), kreis(24, 30, 3.5),
                                                              rr(22.5, 31, 3, 7, 1.5)),
    "hinweis": pfad(kreis(24, 20, 14), rr(19, 31, 10, 3, 1.5)) + pfad(rr(18, 34, 12, 5, 2.5), rr(20, 40, 8, 4, 2)),
    # Fallpfad: Räume
    "raum-buero": (pfad(rr(10, 39, 28, 5, 2.5)) + linie("M24 39V27l-8-9", 4) +
                   '<path d="M13 9l14 6-3 7a8 8 0 0 1-14-6z"/>' + pfad(kreis(15, 25, 2.5))),
    "raum-werkstatt": pfad("M24 6C13 6 5 14 5 23c0 8 6 13 12 12 3-.5 3-4 6-4 4 0 3 6 8 6 6 0 12-6 12-14C43 "
                           "13 35 6 24 6z", kreis(15, 19, 3), kreis(23, 14, 3), kreis(32, 16, 3), kreis(35, 25, 3)),
    "raum-archiv": pfad(rr(10, 5, 28, 38, 5), rr(14, 9, 20, 9, 2), rr(21, 11.5, 6, 3, 1.5), rr(14, 21, 20, 9, 2),
                        rr(21, 23.5, 6, 3, 1.5), rr(14, 33, 20, 6, 2)),
    "raum-zentrale": (pfad(rr(5, 8, 38, 26, 5), rr(9, 12, 30, 18, 2), kreis(24, 21, 4.5)) +
                      pfad(rr(21, 34, 6, 5, 1), rr(14, 38, 20, 4, 2))),
    "raum-saal": ('<g transform="rotate(-38 24 24)">' + pfad(rr(11, 7, 24, 12, 4)) + pfad(rr(20.5, 17, 5, 23, 2.5)) +
                  '</g>' + pfad(rr(27, 38, 15, 5, 2.5))),
    # Rätsel R1: Symbole der Rosette
    "sym-kirchturm": pfad("M24 3l6 15H18z") + pfad(rr(17, 18, 14, 23, 2), kreis(24, 25, 3.5)) +
                     pfad(rr(12, 38, 24, 6, 2)),
    "sym-leuchtturm": ('<path d="M17 8l7-5 7 5z"/>' + pfad(rr(18, 8, 12, 7, 2), rr(21, 10, 6, 3, 1)) +
                       pfad("M19 16h10l3 27H16z", "M18.4 22h11.2l.6 5H17.8z") +
                       linie("M14 11.5H8M40 11.5h-6", 3.5)),
    "sym-faehre": (pfad(rr(14, 20, 20, 10, 3), kreis(19, 25, 2), kreis(24, 25, 2), kreis(29, 25, 2)) +
                   pfad(rr(27, 12, 5, 8, 1.5)) + '<path d="M5 30h38l-5 9H10z"/>' +
                   linie("M6 44c3-2.5 6-2.5 9 0s6 2.5 9 0 6-2.5 9 0 6 2.5 9 0", 3)),
    "sym-bake": (linie("M14 43l10-22 10 22M17.5 35h13M20.5 28h7", 3.5) + pfad(rr(22, 10, 4, 33, 2)) +
                 pfad(kreis(24, 10, 7))),
    "sym-windmuehle": (pfad("M19 22h10l4 22H15z", rr(21.5, 35, 5, 9, 2)) +
                       "".join(f'<g transform="rotate({w} 24 18)">{pfad(rr(21.5, 1, 5, 16, 2))}</g>'
                               for w in (45, 135, 225, 315)) + pfad(kreis(24, 18, 4))),
    "sym-moewe": linie("M5 24c5-8 11-8 15 0 4-8 10-8 15 0", 4.5) + linie("M27 36c2.5-4 5.5-4 7.5 0 2-4 5-4 7.5 0", 3),
}


def svg(inhalt):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="currentColor">{inhalt}</svg>\n'


LOGO = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 120" role="img" aria-label="Der letzte Zuschlag">
  <circle cx="60" cy="64" r="50" fill="#C98500"/>
  <circle cx="60" cy="58" r="50" fill="#FFB020"/>
  <g fill="#14213D" transform="translate(24 24) scale(1.5)">
    <g transform="rotate(-38 24 24)"><rect x="11" y="7" width="24" height="12" rx="4"/><rect x="20.5" y="17" width="5" height="23" rx="2.5"/></g>
    <rect x="27" y="38" width="15" height="5" rx="2.5"/>
  </g>
  <text x="128" y="50" fill="#A9B6D3" font-family="Nunito, ui-rounded, 'SF Pro Rounded', system-ui, sans-serif" font-weight="800" font-size="24" letter-spacing="3">DER LETZTE</text>
  <text x="125" y="98" fill="#F4F6FB" font-family="Nunito, ui-rounded, 'SF Pro Rounded', system-ui, sans-serif" font-weight="900" font-size="52" letter-spacing="-0.5">ZUSCHLAG</text>
</svg>
"""


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    symbole = []
    for name, inhalt in ICONS.items():
        (OUT / f"{name}.svg").write_text(svg(inhalt), encoding="utf-8")
        symbole.append(f'<symbol id="i-{name}" viewBox="0 0 48 48" fill="currentColor">{inhalt}</symbol>')
    sprite = ('<svg xmlns="http://www.w3.org/2000/svg" style="display:none" fill="currentColor">'
              + "".join(symbole) + "</svg>")
    (OUT / "sprite.svg").write_text(sprite + "\n", encoding="utf-8")
    (OUT / "logo.svg").write_text(LOGO, encoding="utf-8")

    if STYLEGUIDE.exists():
        html = STYLEGUIDE.read_text(encoding="utf-8")
        a, b = "<!-- ICON-SPRITE:START -->", "<!-- ICON-SPRITE:END -->"
        vorne, rest = html.split(a, 1)
        _, hinten = rest.split(b, 1)
        html = f"{vorne}{a}\n{sprite}\n{b}{hinten}"
        STYLEGUIDE.write_text(html, encoding="utf-8")
    print(f"{len(ICONS)} Icons + Logo geschrieben nach {OUT}")


if __name__ == "__main__":
    main()
