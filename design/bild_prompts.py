"""Einzige Quelle für alle Bild-Prompts (OpenAI Image 2.5).

Erzeugt:
  docs/08_bild_prompts.md     – zum Kopieren: jeder Prompt vollständig (Stilblock + Motiv)
  media/bilder/manifest.json  – Bildliste für die Umsetzung (ID, Datei, Größe, Hintergrund, Verwendung)

Aufruf: python3 design/bild_prompts.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# ---------------------------------------------------------------------------
# Stilblöcke: werden jedem Prompt vorangestellt, damit alle Bilder zusammenpassen
# ---------------------------------------------------------------------------
STIL = {
    "szene": (
        "Flat geometric vector illustration in a modern, polished game-art style. Everything is built from simple, "
        "slightly rounded shapes with crisp edges and NO outlines. Two-tone cel shading: every surface has one light "
        "tone and one shadow tone, no soft gradients except a subtle glow around light sources. Limited moody night "
        "palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, weathered brick red (#A8452F), warm "
        "lantern amber (#FFB020) only for light sources and highlights, cream (#F7F1E3) for paper and bright accents. "
        "Fine paper-grain texture overlay. Cinematic, calm, slightly mysterious crime-story atmosphere for adults, "
        "never cute. Absolutely no text, letters, numbers, logos or signage anywhere: every paper, screen, label, "
        "sign and book spine is blank or shows only abstract lines."
    ),
    "nah": (
        "Close-up view. Flat geometric vector illustration in a modern, polished game-art style, simple slightly "
        "rounded shapes, crisp edges, NO outlines, two-tone cel shading, subtle glow only around light sources. "
        "Palette: deep navy (#14213D), dark blue (#1E2F52), muted petrol teal, brick red (#A8452F), warm lantern "
        "amber (#FFB020) for light, cream (#F7F1E3) for paper. Fine paper-grain texture. Objects are large, clearly "
        "separated and easy to recognise, with calm empty space around the important ones. Absolutely no text, "
        "letters or numbers anywhere: papers, screens, labels and plaques are blank or show only abstract lines."
    ),
    "figur": (
        "Character portrait in a flat geometric vector style: simplified rounded shapes, crisp edges, NO outlines, "
        "two-tone cel shading, warm amber key light from the left and a cool navy shadow side. Slightly stylised "
        "proportions (head a little larger than realistic) but clearly adult and serious, expressive simple face "
        "with readable eyes and eyebrows. Bust from mid-chest up, three-quarter view toward the viewer, centred "
        "with some space above the head. Fully transparent background, no ground shadow, no frame. Palette "
        "harmonised with deep navy, brick red, amber and cream. No text, no logos, no lettering on clothing."
    ),
    "objekt": (
        "Single game inventory object. Flat geometric vector illustration, simplified rounded shapes, crisp edges, "
        "NO outlines, two-tone cel shading, warm amber key light from the upper left. Slight three-quarter view, "
        "centred with generous padding (object fills about 70 % of the canvas). Fully transparent background, no "
        "shadow, no frame. Palette harmonised with deep navy, brick red, amber and cream. No text, letters or "
        "numbers on the object: any label, plaque or paper is blank or shows only abstract lines."
    ),
    "textur": (
        "Flat, straight-on, evenly lit texture of a single sheet filling the entire canvas edge to edge, no "
        "perspective, no objects on it, no shadows, no text, no letters, no numbers, no lines of writing. "
        "Subtle realistic grain so that text can later be placed on top and stay readable."
    ),
}

GROESSE = {"quer": "1536x1024", "quadrat": "1024x1024", "hoch": "1024x1536"}

# Figurenbeschreibungen: in jedem Bild, in dem die Figur vorkommt, wörtlich gleich
FIG = {
    "HAN": ("Hanne Voss, a 58-year-old Hamburg police detective: short silver-grey practical pixie cut, reading "
            "glasses pushed up into her hair, warm crinkled eyes, faint smile lines, dark navy wool pea coat with "
            "the collar turned up over a petrol-teal knitted sweater"),
    "BER": ("Bernd Kowalski, a 61-year-old night watchman: stocky and broad-shouldered, short grey buzz cut, grey "
            "stubble, kind tired eyes, plain dark navy security jacket with an empty blank patch on the chest"),
    "WOL": ("Viktor Wolff, a 54-year-old auction house partner: slim, dark hair slicked back and greying at the "
            "temples, thin rimless glasses, expensive charcoal suit, loosened burgundy tie, light shine of sweat on "
            "his forehead"),
    "JON": ("Jonas Albers, a 31-year-old man: messy dark-blond hair, three-day beard, red-rimmed tired eyes, "
            "grey hoodie under a dark green casual bomber jacket"),
    "ELI": ("Elif Demir, a 38-year-old Turkish-German art restorer: dark curly hair in a loose bun with a pencil "
            "stuck through it, round tortoiseshell glasses, white lab coat over a mustard-yellow sweater"),
    "SAN": ("Dr. Miriam Sander, a 46-year-old art historian: sleek dark auburn chin-length bob, sharp cheekbones, "
            "pearl stud earrings, thin gold necklace, tailored camel coat over a black turtleneck"),
    "KON": ("Konrad Albers, a 67-year-old Hanseatic gentleman and auctioneer: silver hair combed back, neatly "
            "trimmed white beard, tweed three-piece suit, deep red bow tie and pocket square"),
}

REF = " Use the attached character portrait(s) as reference for faces, hair and clothing."

# ---------------------------------------------------------------------------
# Bildliste: (ID, Gruppe, Stil, Format, Hintergrund, Verwendung, Motiv)
# Hintergrund: "deckend" oder "transparent"
# ---------------------------------------------------------------------------
B = []


def bild(id_, gruppe, stil, fmt, verwendung, motiv, hintergrund="deckend", referenz=None):
    B.append({"id": id_, "gruppe": gruppe, "stil": stil, "format": fmt, "groesse": GROESSE[fmt],
              "hintergrund": hintergrund, "verwendung": verwendung, "motiv": motiv,
              "referenz": referenz or []})


# 1 Figuren (zuerst erzeugen, dienen als Referenz für alle Szenen) ------------------------------
G = "1 Figuren"
bild("P_HANNE", G, "figur", "quadrat", "Hinweis-Panel, Sprechblasen, Zwischensequenzen",
     f"{FIG['HAN']}. Calm, attentive expression with a dry, wry half-smile, holding a white enamel coffee mug "
     "at chest height.", "transparent")
bild("P_HANNE_TELEFON", G, "figur", "quadrat", "Anruf-Animation, Prolog",
     f"{FIG['HAN']}. Holding a smartphone to her ear, eyebrows slightly raised, listening and thinking.",
     "transparent", ["P_HANNE"])
bild("P_BERND", G, "figur", "quadrat", "Prolog, Fallakte",
     f"{FIG['BER']}. Holding his dark cap in both hands in front of his chest, shoulders slightly hunched, "
     "sad and shaken but honest expression.", "transparent")
bild("P_WOLFF", G, "figur", "quadrat", "Vernehmung, Fallakte, Konfrontation",
     f"{FIG['WOL']}. Arms crossed defensively, jaw tense, looking slightly away, nervous and irritated.",
     "transparent")
bild("P_JONAS", G, "figur", "quadrat", "Vernehmung, Fallakte, Konfrontation",
     f"{FIG['JON']}. Hands in his jacket pockets, defiant chin but grieving eyes.", "transparent")
bild("P_ELIF", G, "figur", "quadrat", "Sprachnachricht, Fallakte, Epilog",
     f"{FIG['ELI']}. Holding a smartphone close to her chest with both hands, anxious, gentle, eyes wide.",
     "transparent")
bild("P_SANDER", G, "figur", "quadrat", "Vernehmung, Fallakte, Konfrontation (Behauptungen 1–5)",
     f"{FIG['SAN']}. Composed and confident, chin slightly raised, a cool, polite, superior smile.",
     "transparent")
bild("P_SANDER_ERSCHUETTERT", G, "figur", "quadrat", "Konfrontation (ab Behauptung 6), Geständnis",
     f"{FIG['SAN']}, now shaken: face pale, eyes wide and glassy, one hand at her throat, a few strands of her "
     "bob out of place, composure broken.", "transparent", ["P_SANDER"])
bild("P_KONRAD", G, "figur", "quadrat", "Fallakte (Opfer), Rückblenden",
     f"{FIG['KON']}. Warm, dignified, slightly melancholic expression, as in an official portrait.",
     "transparent")

# 2 Titel und Fallpfad -------------------------------------------------------------------------
G = "2 Titel und Fallpfad"
bild("KEYART", G, "szene", "quer", "Startbildschirm (Logo wird oben links per HTML gesetzt)",
     "A tall five-storey red-brick warehouse of the Hamburg Speicherstadt at night during a storm, seen from "
     "across a narrow canal (Fleet). Gothic-revival gables, green copper roof, a small arched iron bridge on the "
     "right. Heavy diagonal rain, dark clouds. Only one window glows warm amber, on the second floor. The canal "
     "reflects the light in broken stripes. Keep the upper left third calm and dark (space for the title logo).")
bild("FALLPFAD", G, "szene", "quer", "Fallpfad-Hintergrund (Knoten per HTML)",
     "A cut-away cross-section of the same red-brick Speicherstadt warehouse at night, like a doll's house seen "
     "from the front, exactly five floors stacked evenly, each taking one fifth of the height, from bottom to "
     "top: basement with a dim security room full of monitors and a server rack; ground floor with an elegant "
     "auction hall with rows of chairs and a podium; first floor with an archive of metal shelves and a small "
     "office; second floor with a wood-panelled private office with bookshelves and a desk lamp; attic with a "
     "restoration workshop under sloped skylights and an easel. Rooms are softly lit, the walls between them "
     "are thick brick. Rain outside on both sides. Keep the right quarter of the image quiet (space for a "
     "status card).")

# 3 Zwischensequenzen --------------------------------------------------------------------------
G = "3 Zwischensequenzen"
bild("CS_PRO_01", G, "szene", "quer", "Prolog PRO_01",
     "Hamburg Speicherstadt at night in a December storm: rows of red-brick warehouses along a canal, wind "
     "whipping rain across old lanterns, water high in the canal. Atmospheric establishing shot, no people.")
bild("CS_PRO_02", G, "szene", "quer", "Prolog PRO_02–PRO_04 (Hannes Anruf)",
     f"{FIG['HAN']}, sitting at her desk in a police headquarters office at night, phone to her ear, desk lamp "
     "on, a coffee mug and a stack of blank folders, rainy window with city lights behind her." + REF,
     referenz=["P_HANNE_TELEFON"])
bild("CS_PRO_03", G, "szene", "quer", "Prolog PRO_05–PRO_14 (Foyer)",
     f"Foyer of the auction house inside the brick warehouse at night: polished stone floor, a reception desk, "
     f"a waist-high card-reader turnstile, cast-iron columns. {FIG['BER']} stands in the foyer holding his cap "
     "in both hands, looking toward the viewer. Only emergency and desk lights are on." + REF,
     referenz=["P_BERND"])
bild("CS_PRO_04", G, "szene", "quer", "Prolog PRO_15 (vor dem Büro)",
     f"A dim corridor on the second floor of the warehouse, brick walls, a wooden office door slightly ajar with "
     f"warm lamp light spilling out. {FIG['BER']} stands a step back from the door, seen from behind at a "
     "three-quarter angle, hesitating." + REF, referenz=["P_BERND"])
bild("CS_ZW1", G, "szene", "quer", "Zwischensequenz 1 (Vernehmung Wolff, 00:30)",
     f"A plain interrogation room in Hamburg police headquarters at night: grey table, two chairs, a recording "
     f"device. {FIG['WOL']} sits at the table, tense, fingers interlaced. In the foreground, seen from behind "
     f"over her shoulder, {FIG['HAN']}." + REF, referenz=["P_WOLFF", "P_HANNE"])
bild("CS_ZW2", G, "szene", "quer", "Zwischensequenz 2 (Telefonat Sander, 02:20)",
     f"An elegant hotel room at night with a large window overlooking a canal and lit warehouses. {FIG['SAN']} "
     "stands by the window in a silk blouse with the camel coat thrown over a chair, phone to her ear, calm "
     "face, a glass of water on the side table." + REF, referenz=["P_SANDER"])
bild("CS_ZW3", G, "szene", "quer", "Zwischensequenz 3 (Vernehmung Jonas, 03:45)",
     f"The same plain interrogation room as before. {FIG['JON']} sits slumped at the grey table, elbows on the "
     f"table, rubbing his face. In the foreground, seen from behind over her shoulder, {FIG['HAN']}." + REF,
     referenz=["P_JONAS", "P_HANNE"])
bild("CS_R2_ELIF", G, "szene", "quer", "Elifs Sprachnachricht (02:10)",
     f"A small dark kitchen in a Hamburg apartment at night. {FIG['ELI']}, now in a cardigan instead of the lab "
     "coat, sits at the kitchen table, her face lit only by the cold glow of her phone screen (screen not "
     "visible). Rain on the window." + REF, referenz=["P_ELIF"])
bild("CS_R4_STROMAUSFALL", G, "szene", "quer", "Einstieg Raum 4 (Stromausfall)",
     "The Speicherstadt canal at night during the storm at the exact moment of a power cut: all street lanterns "
     "and windows are dark, only a faint red emergency light glows in one basement window just above the water "
     "line. Lightning far away.")
bild("CS_R5_VERSAMMLUNG", G, "szene", "quer", "Einstieg Konfrontation (09:30); falls das Modell nicht alle 6 Referenzen annimmt: ohne Referenzen erzeugen, die Szene ist kurz zu sehen",
     f"The elegant auction hall in the morning: tall arched windows with pale winter light, cast-iron columns, "
     f"rows of empty chairs, a large painting on an easel under a spotlight. Standing in a loose semicircle: "
     f"{FIG['WOL']}; {FIG['JON']}; {FIG['ELI']}; {FIG['BER']}; {FIG['HAN']}; and slightly apart {FIG['SAN']}. "
     "Two uniformed "
     "police officers wait at the door (plain uniforms, no lettering)." + REF,
     referenz=["P_WOLFF", "P_JONAS", "P_ELIF", "P_BERND", "P_HANNE", "P_SANDER"])
bild("CS_GEST", G, "szene", "quer", "Geständnis",
     f"{FIG['SAN']}, seen from the side, standing very still in the auction hall in front of a large "
     "expressionist painting of a night ferry, staring at it. Her shoulders have dropped. Pale morning light, "
     "everything else dark and blurred." + REF, referenz=["P_SANDER_ERSCHUETTERT"])
bild("CS_EPI_01", G, "szene", "quer", "Epilog EPI_03 (Atelier Kopenhagen)",
     "A cluttered painter's studio in Copenhagen in grey afternoon light: two half-finished paintings in an early "
     "20th-century expressionist manner on easels, stacked blank canvases with fresh white priming, a metal "
     "drying cabinet with its door open, jars of brushes. Silhouettes of police officers at the doorway (no "
     "lettering on uniforms).")
bild("CS_EPI_02", G, "szene", "quer", "Epilog EPI_06 (Elif ein Jahr später)",
     f"A bright, modern provenance research lab inside the brick warehouse, a year later, daylight through large "
     f"windows. {FIG['ELI']} stands confidently at a light table examining a painting with a magnifier, a calm "
     "proud smile." + REF, referenz=["P_ELIF"])
bild("CS_EPI_03", G, "szene", "quer", "Epilog EPI_07 (Der Auktionshammer)",
     "Konrad's oak desk in morning light, tidy now. An old wooden auction gavel lies on the desk exactly where a "
     "glass prism used to stand. A young man's hand (sleeve of a dark green bomber jacket) is just letting go of "
     "it. The banker's lamp is off, dust dancing in the sunlight.")
bild("CS_EPI_04", G, "szene", "quer", "Epilog EPI_08 (Franzbrötchen)",
     f"Early morning after the storm at the harbour promenade, clear pale-gold sky over the river and cranes. "
     f"{FIG['HAN']} holds out a small paper bakery bag with a cinnamon pastry toward the viewer, tired but "
     "warmly smiling." + REF, referenz=["P_HANNE"])

# 4 Raum 1 – Konrads Büro ----------------------------------------------------------------------
G = "4 Raum 1 – Büro"
bild("R1_MAIN", G, "szene", "quer", "Raumansicht R1 (Hotspots per HTML)",
     "Interior of a wood-panelled private office on the second floor of a converted red-brick warehouse, at "
     "night, seen from the doorway. Layout from left to right: (1) a wall with three framed pictures hanging "
     "above a low sideboard (an antique map, a framed catalogue page, a press photo); (2) a floor-to-ceiling "
     "library bookshelf with a wooden rolling library ladder on a brass rail, the ladder standing slightly "
     "askew, one book lying open on the floor and four small yellow evidence marker tents on the rug; (3) in the "
     "centre a large antique oak desk with a green banker's lamp that is still on, a computer monitor, a small "
     "triangular crystal prism award, drawers pulled open and papers rummaged; (4) behind the desk a tall arched "
     "warehouse window with storm and rain outside and a cast-iron radiator with a wooden slatted cover below "
     "it; (5) on the right an antique mahogany secretary desk with a round brass rosette ornament on its front; "
     "(6) at the far right edge an open door to the dark corridor. No people, no body.")
bild("R1_SCHREIBTISCH", G, "nah", "quer", "Nahansicht Schreibtisch",
     "High-angle close-up of the antique oak desk top: green banker's lamp casting a warm circle of light, a "
     "computer monitor with a dark screen, a small equilateral triangular crystal prism award standing upright "
     "(blank side toward the viewer), a clear plastic evidence bag with a black smartwatch inside, a folded "
     "sheet of paper, a brass letter opener, an empty phone charging cable lying loose with nothing connected, "
     "two drawers pulled open with rummaged papers.")
bild("R1_BIBLIOTHEK", G, "nah", "quer", "Nahansicht Bibliothekswand",
     "Close-up of a floor-to-ceiling library bookshelf full of art books with blank spines, a wooden rolling "
     "library ladder with rectangular side rails on a brass rail, pushed slightly askew. On the rug in front: a "
     "heavy art book lying open face-down and four small yellow evidence marker tents (blank).")
bild("R1_SEKRETAER", G, "nah", "quer", "Nahansicht Sekretär (Rosette per SVG)",
     "Close-up front view of an antique mahogany secretary desk with inlaid wood. In the centre of its closed "
     "front flap: a large round brass rosette mechanism divided into four empty circular dials arranged in a "
     "row, each dial blank and smooth. Below the rosette a small rectangular brass plaque, blank. Warm lamp light "
     "from the left.")
bild("R1_WAND", G, "nah", "quer", "Nahansicht Bilderwand (Inhalte per HTML)",
     "Close-up of a wood-panelled wall with three empty picture frames hanging side by side above a low "
     "sideboard: a wide gilded antique frame on the left, a simple black frame in the middle, a silver photo "
     "frame on the right. The inside of each frame is plain cream, completely empty.")
bild("R1_ELBKARTE", G, "nah", "quer", "Antike Elbkarte (Symbole und Beschriftung per SVG/HTML)",
     "An antique hand-coloured map on aged parchment, straight-on view filling the canvas: a broad river enters "
     "from the right edge, winds westward and widens into an estuary that opens into the sea at the upper left. "
     "Soft green marshland, tiny painted waves in the sea, a decorative compass rose in the lower left corner. "
     "No towns, no symbols, no labels, no writing at all.")
bild("R1_HEIZKOERPER_DUNKEL", G, "nah", "quer", "Nahansicht Heizkörper (ohne Licht)",
     "Close-up at floor level of a wooden slatted radiator cover under a storm-lashed window at night. The "
     "narrow gap between the cover and the floor is pitch black. Rain streaks on the glass above.")
bild("R1_HEIZKOERPER_LICHT", G, "nah", "quer", "Nahansicht Heizkörper (Taschenlampe)",
     "The same close-up of the wooden radiator cover, now lit by a bright round flashlight beam pointed into "
     "the narrow gap at floor level: in the gap the edge of a white plastic card glints, with a small torn piece "
     "of black lanyard clip attached. The card is blank.", referenz=["R1_HEIZKOERPER_DUNKEL"])
bild("FOTO_2015", G, "nah", "quer", "Pressefoto 2015 (Prisma, Gravur nach vorn)",
     f"A slightly faded press photograph: {FIG['KON']} at a festive award ceremony, smiling, holding up a small "
     "triangular crystal prism award; a small engraved plate on the front of the prism faces the camera (no "
     "readable text, only fine lines). Stage curtain behind him.", referenz=["P_KONRAD"])
bild("FOTO_2011", G, "nah", "quer", "Optionaler Fund: Foto Konrad und Miriam 2011",
     f"A warm, slightly faded snapshot photograph: {FIG['KON']}, fifteen years younger, standing in a gallery "
     "next to a young woman of about 31 with a dark auburn ponytail and a simple blazer (the young Miriam "
     "Sander), both looking at a painting together and laughing. Visible photo print border.",
     referenz=["P_KONRAD", "P_SANDER"])
bild("ART_MOEWEN", G, "nah", "quer", "Katalogseite: Holzschnitt „Möwen über dem Fleet“ (1911)",
     "A black-and-cream woodcut print in an early 20th-century expressionist manner: seagulls with angular "
     "wings flying over a narrow canal between warehouse gables, strong carved lines and visible wood grain. "
     "Straight-on, filling the canvas, no signature, no text.")

# 5 Raum 2 – Restaurierungswerkstatt -----------------------------------------------------------
G = "5 Raum 2 – Werkstatt"
bild("R2_MAIN", G, "szene", "quer", "Raumansicht R2",
     "Interior of a restoration workshop in the attic of the brick warehouse at night, wooden roof beams and two "
     "sloped skylights with rain running down. Layout from left to right: (1) a tall wooden pigment cabinet with "
     "glass doors and rows of jars of coloured powder; (2) a long workbench with a hardbound lab notebook, a pen "
     "cup with pencils and a hand-held UV lamp; (3) in the centre, on a small side table, a pistol-shaped "
     "hand-held X-ray fluorescence analyser standing in its charging dock with a dark screen; (4) a cork pinboard "
     "with four small photographs and a few cards pinned on it; (5) on the right a wooden easel with a canvas "
     "covered by a cloth. Warm clamp lamps, cold blue light from the skylights. No people.")
bild("R2_WERKBANK", G, "nah", "quer", "Nahansicht Werkbank",
     "Close-up of the wooden workbench: an open hardbound lab notebook with blank cream pages and a torn paper "
     "edge where a page was ripped out, a ceramic pen cup with pencils, a hand-held UV lamp with a dark violet "
     "lens, a magnifying lamp, cotton swabs and small brushes.")
bild("R2_RFA", G, "nah", "quer", "Nahansicht RFA-Gerät (Display per HTML)",
     "Close-up of a pistol-shaped hand-held X-ray fluorescence analyser standing in a charging dock on a side "
     "table, with a large rectangular screen that is plain dark and empty. A small receipt printer next to it.")
bild("R2_PIGMENTSCHRANK", G, "nah", "quer", "Nahansicht Pigmentschrank (Etiketten per HTML)",
     "Straight-on close-up of an open wooden pigment cabinet: three shelves holding exactly 13 identical glass "
     "jars with cork lids in a neat row (5, 4 and 4 jars), each filled with powder pigment, in this order: lead "
     "white, chalk white, iron oxide red, Prussian blue, cobalt blue / chrome yellow, ultramarine blue, zinc "
     "white, chromium oxide green / pale grey-white lithopone, cadmium red, brilliant titanium white, phthalo "
     "blue-green. Each jar has a blank cream label. A blank sticker on the cabinet door.")
bild("R2_PINNWAND", G, "nah", "quer", "Nahansicht Pinnwand (Fotos per HTML)",
     "Straight-on close-up of a cork pinboard on a brick wall: four empty white photo-print frames pinned in a "
     "row with coloured pins (photos are added later, frames plain white inside), below them a blank index card "
     "and, in the corner, a small blank business card. A clamp lamp above.")
for k, name, beschr in [
    ("A", "Elbstrand-Studie, 2017 – echt",
     "an irregular, organic crack network with islands of very different sizes, cracks deep and wide, island "
     "edges slightly lifted and curled; sandy ochre and pale blue paint"),
    ("B", "Hafenkräne, 2019 – künstlich",
     "a strikingly regular diamond-shaped crack grid with almost identical small islands, cracks thin and shallow "
     "and filled with black ink; grey-blue and rust paint"),
    ("C", "Bildnis M., 2022 – künstlich",
     "a strikingly regular grid of almost identical small islands, cracks thin and shallow and filled with dark "
     "ink; warm flesh-tone and dark green paint"),
    ("D", "Nachtfähre, 2026 – künstlich",
     "a strikingly regular grid of almost identical small islands, cracks thin and shallow and filled with dark "
     "ink; deep night blue paint with a fleck of amber"),
]:
    bild(f"CRAQUELE_{k}", G, "nah", "quadrat", f"Mikroskop-Foto {k}: {name}",
         f"Extreme macro view through a microscope of the surface of an old oil painting, filling the whole "
         f"square: {beschr}. Circular microscope vignette at the edges. Stylised but clearly readable.")
bild("ART_NACHTFAEHRE", G, "nah", "quer", "Das Gemälde „Nachtfähre“ (R2, R5, Epilog)",
     "An oil painting in the style of early German Expressionism around 1913 (original composition): a small "
     "steam ferry crossing a dark harbour river at night, angular jagged waves, a crooked lantern-lit pier, "
     "warehouse gables leaning in, a violent amber and cobalt sky with a thin crescent moon. Thick visible "
     "brushstrokes, bold flat colour fields, dark contours typical of the period. Straight-on, the painting fills "
     "the whole canvas, no frame, no signature.")

# 6 Raum 3 – Archiv ----------------------------------------------------------------------------
G = "6 Raum 3 – Archiv"
bild("R3_MAIN", G, "szene", "quer", "Raumansicht R3",
     "Interior of a long archive room on the first floor of the brick warehouse at night, lit by cold "
     "fluorescent tubes, one of them flickering. Layout from left to right: (1) a tall wooden bookshelf with art "
     "books; (2) a grey metal hanging-file cabinet with one drawer pulled out; (3) in the centre a large glowing "
     "light table with an open document folder on it; (4) behind it rows of grey metal shelving with identical "
     "archive boxes; (5) a wall with a single handwritten note pinned to it; (6) on the right a small desk with "
     "an old fax machine and paper trays, next to a wooden card-index cabinet. No people.")
bild("R3_LEUCHTTISCH", G, "nah", "quer", "Nahansicht Leuchttisch (Dokumente per HTML)",
     "High-angle close-up of a glowing white light table with an open cardboard document folder on it. Inside: "
     "a yellowed old letter (blank), a stapled modern report (blank) and a small yellow sticky note (blank).")
bild("R3_HAENGEREGISTER", G, "nah", "quer", "Nahansicht Hängeregister",
     "Close-up from above into a pulled-out metal drawer of hanging file folders in green and grey, all tabs "
     "blank, several folders slightly raised.")
bild("R3_BUECHERREGAL", G, "nah", "quer", "Nahansicht Bücherregal",
     "Close-up of a wooden bookshelf with art monographs (blank spines). One thick book lies face-up on the "
     "shelf; its cover shows only a small expressionist harbour painting and no text.")
bild("R3_FAX", G, "nah", "quer", "Nahansicht Fax / Ablage Konrad",
     "Close-up of a small office desk with an old beige fax machine; a single sheet of thermal fax paper curls "
     "out of it (blank). Next to it two stacked wire paper trays with blank letters.")
bild("R3_WAND", G, "nah", "quer", "Nahansicht Wand mit Spickzettel (Text per HTML)",
     "Close-up of a painted brick wall under cold fluorescent light with a single large cream sheet of paper "
     "pinned to it with four pins, the sheet completely blank.")

# 7 Raum 4 – Sicherheitszentrale ---------------------------------------------------------------
G = "7 Raum 4 – Sicherheitszentrale"
bild("R4_MAIN_DARK", G, "szene", "quer", "Raumansicht R4 im Stromausfall",
     "Interior of a windowless security control room in the brick basement of the warehouse during a power cut: "
     "almost dark, only small red emergency lights and the green glow of an emergency exit lamp (no text). "
     "Layout from left to right: (1) a wall-mounted grey electrical fuse panel with a row of switches next to a "
     "UPS unit with a small lit display; (2) a tall server rack with a few blinking lights; (3) in the centre an "
     "admin desk with a dark computer monitor, a card reader and a printer; (4) a wall of eight dark CCTV "
     "monitors; (5) a pinboard on the right. Low vaulted brick ceiling, pipes along the walls.")
bild("R4_MAIN_POWER", G, "szene", "quer", "Raumansicht R4 mit Notstrom",
     "The same security control room after emergency power is restored: the admin monitor glows bright blue, "
     "server rack lights blink blue and green, the card reader and printer have small green status lights; the "
     "CCTV monitor wall stays dark; red emergency lights still on. Same layout and camera angle as the dark "
     "version.", referenz=["R4_MAIN_DARK"])
bild("R4_SICHERUNGSFELD", G, "nah", "quer", "Nahansicht Sicherungsfeld (Schalter per HTML)",
     "Straight-on close-up of an open grey metal electrical panel with an empty white mounting rail across the "
     "middle where switches will be placed, and a small rectangular black display at the top, dark. Red "
     "emergency light from above.")
bild("R4_SERVER", G, "nah", "quer", "Nahansicht Serverschrank",
     "Close-up of a black server rack with blinking status lights and a blank warning sticker on its side, "
     "cooling fans at the top.")
bild("R4_ADMINPC", G, "nah", "quer", "Nahansicht Admin-Arbeitsplatz (Bildschirm per HTML)",
     "Close-up of a basement admin desk: a large monitor with a plain dark-blue empty screen, a keyboard, a flat "
     "card reader pad with a small green light, and a compact office printer on the right.")

# 8 Raum 5 – Auktionssaal ----------------------------------------------------------------------
G = "8 Raum 5 – Auktionssaal"
bild("R5_MAIN_NACHT", G, "szene", "quer", "Raumansicht R5 um 05:30 (Beweiswand)",
     "An elegant auction hall on the ground floor of the brick warehouse before dawn: tall arched windows with "
     "deep blue early light, slender cast-iron columns, rows of empty upholstered chairs, an auctioneer's wooden "
     "podium with a gavel on the right, and on the left a large painting on a display wall behind protective "
     "glass under a single spotlight. In the foreground a wide empty dark board on an easel (evidence wall). No "
     "people.")
bild("R5_MAIN_TAG", G, "szene", "quer", "Raumansicht R5 um 09:30 (Konfrontation)",
     "The same auction hall at 09:30 in pale winter morning light through the arched windows, chandeliers on, "
     "chairs in rows, podium on the right, the painting on the left under its spotlight. Empty of people (the "
     "characters are added as separate portraits). Same layout as the dawn version.",
     referenz=["R5_MAIN_NACHT"])
bild("R5_BEWEISWAND", G, "nah", "quer", "Hintergrund Beweiswand (Karten per HTML)",
     "Straight-on close-up of a large dark navy fabric board with a thin brass frame, completely empty, with a "
     "few loose brass pins and red string coiled at the lower edge. Soft spotlight from above.")
bild("R5_PODIUM", G, "nah", "quer", "Nahansicht Podium",
     "Close-up of a polished wooden auctioneer's podium with a classic wooden gavel and its round sound block "
     "on top, a blank lot card beside it. Dramatic spotlight.")

# 9 Türen --------------------------------------------------------------------------------------
G = "9 Türen"
bild("TUER_CODESCHLOSS", G, "nah", "hoch", "Tür-Rätsel Werkstatt, Archiv, Zentrale (Tastenfeld per HTML)",
     "Straight-on view of a heavy grey steel fire door set into a red-brick wall, with a vertical metal push "
     "handle. On the wall to the right an empty dark rectangular panel where a keypad will be placed, with a "
     "small red light above it. Cold corridor light.")
bild("TUER_SAAL", G, "nah", "hoch", "Tür-Rätsel Auktionssaal (Drehscheiben per HTML)",
     "Straight-on view of a tall, reinforced double door of dark polished wood with brass fittings in a "
     "brick-walled foyer, with a round brass plate in the middle where two dials will be placed (plate empty).")

# 10 Gegenstände -------------------------------------------------------------------------------
G = "10 Gegenstände"
for id_, beschr in [
    ("I_TASCHENLAMPE", "A black metal police flashlight, switched off."),
    ("I_BRIEFOEFFNER", "An antique brass letter opener with an ornamented handle and a thin flat blade."),
    ("I_PRISMA", "A solid crystal award shaped as an upright equilateral triangular prism, clear glass with "
                 "pale blue facets; on one face a small rectangular engraved plate with only fine abstract lines."),
    ("I_NOTIZBUCH", "A worn dark brown leather notebook, closed, with an elastic band and a ribbon bookmark."),
    ("I_G07", "A white plastic guest card on a short piece of black lanyard whose clip is torn off; the card "
              "is completely blank."),
    ("I_EMAIL", "A single printed A4 page, slightly curled, with only grey abstract lines instead of text."),
    ("I_BLEISTIFT", "A sharpened yellow graphite pencil with a pink eraser."),
    ("I_UVLAMPE", "A compact hand-held UV lamp with a dark violet lens glowing faintly purple."),
    ("I_RFA", "A short curled strip of white receipt paper from a measuring device, with abstract grey lines."),
    ("I_VISITENKARTE", "A single cream business card, blank."),
    ("I_PROVENIENZ", "An old yellowed folded letter with a faded wax seal, the paper blank."),
    ("I_CVR", "A curled sheet of thermal fax paper with faint grey abstract lines."),
    ("I_DOSSIER", "A thick beige cardboard folder tied with red string, a few blank papers sticking out."),
    ("I_ZUTRITT", "A stack of continuous-form computer printout paper with perforated edges and abstract lines."),
    ("I_WLAN", "A second, shorter stack of continuous-form printout paper with a single amber highlighter mark."),
]:
    bild(id_, G, "objekt", "quadrat", "Inventar und Großansicht", beschr, "transparent")

# 11 Papier-Texturen ---------------------------------------------------------------------------
G = "11 Papier-Texturen"
bild("TEX_PAPIER_ALT", G, "textur", "hoch", "Briefe von 1937/1938",
     "Aged, yellowed laid writing paper from the 1930s with faint foxing spots and slightly darker edges.")
bild("TEX_PAPIER_NEU", G, "textur", "hoch", "Moderne Dokumente, Ausdrucke, Gutachten",
     "Clean, bright white modern office paper with an extremely subtle fibre texture.")
bild("TEX_NOTIZBUCH", G, "textur", "hoch", "Konrads Notizbuch, Laborbuch",
     "A cream notebook page with faint pale blue horizontal ruled lines and a thin red margin line on the left, "
     "slight soft wear at the corners.")
bild("TEX_FAX", G, "textur", "hoch", "CVR-Auszug (Fax)",
     "Thermal fax paper with a slightly grey tint and faint horizontal streaks from the print head.")


# ---------------------------------------------------------------------------
def voller_prompt(b):
    return f"{STIL[b['stil']]}\n\nSubject: {b['motiv']}"


def main():
    ids = [b["id"] for b in B]
    assert len(ids) == len(set(ids)), "doppelte Bild-ID"
    for b in B:
        for r in b["referenz"]:
            assert r in ids and ids.index(r) < ids.index(b["id"]), f"Referenz {r} fehlt oder kommt zu spät"

    manifest = [{k: b[k] for k in ("id", "gruppe", "groesse", "hintergrund", "verwendung", "referenz")}
                | {"datei": f"bilder/{b['id']}.png"} for b in B]
    out = ROOT / "media" / "bilder" / "manifest.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    # Bildvarianten (Eintrag mit "variante_von", z. B. R1_SCHREIBTISCH_OHNE_PRISMA) werden von Hand im Manifest
    # gepflegt und hier nicht erzeugt: beim Neuschreiben hinter ihrem Grundbild erhalten.
    if out.exists():
        for v in [e for e in json.loads(out.read_text(encoding="utf-8")) if e.get("variante_von")]:
            pos = [i for i, e in enumerate(manifest) if v["variante_von"] in (e["id"], e.get("variante_von"))]
            assert pos, f"Grundbild {v['variante_von']} der Variante {v['id']} fehlt"
            manifest.insert(pos[-1] + 1, v)
    out.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    z = []
    z.append("# Schritt 3b – Bild-Prompts für OpenAI Image 2.5\n")
    z.append("Erzeugt aus [design/bild_prompts.py](../design/bild_prompts.py). Änderungen bitte dort machen und "
             "das Skript neu ausführen (`python3 design/bild_prompts.py`). Die Bildliste für die Umsetzung steht "
             "in `media/bilder/manifest.json`.\n")
    z.append("## So gehst du vor\n")
    z.append("1. **Reihenfolge:** zuerst die Gruppe **1 Figuren**, dann **KEYART** und **R1_MAIN**. Prüfe an "
             "diesen Bildern, ob der Stil stimmt, bevor du den Rest erzeugst.")
    z.append("2. **Referenzbilder:** Wo „Referenz“ steht, das genannte, bereits erzeugte Bild als Bildeingabe "
             "anhängen. So bleiben Gesichter, Kleidung und Raumaufbau gleich.")
    z.append("3. **Prompt kopieren:** Jeder Codeblock ist ein vollständiger Prompt (Stilblock + Motiv). Bitte "
             "unverändert verwenden, Englisch funktioniert bei Bildmodellen am zuverlässigsten.")
    z.append("4. **Größe und Hintergrund** wie angegeben einstellen. *Transparent* heißt: PNG mit transparentem "
             "Hintergrund (Option „background: transparent“). Bietet das Modell andere Größen an, das "
             "Seitenverhältnis beibehalten (3:2 quer, 1:1, 2:3 hoch).")
    z.append("5. **Speichern** als `media/bilder/<ID>.png` (genau die ID als Dateiname). Das Spiel lädt die "
             "Bilder über diesen Namen. Umwandlung in WebP und Verkleinerung passieren in Schritt 4.")
    z.append("6. **Prüfen:** kein Text, keine Buchstaben oder Zahlen im Bild (Modelle schmuggeln gern welche "
             "ein). Alle Schrift setzt das Spiel selbst, damit sie lesbar, korrekt und vertont ist. Bei "
             "Textresten bitte neu erzeugen oder die Stelle ausbessern lassen.\n")
    z.append("**Bildausschnitt:** Die Bühne ist 16:9, die Querbilder sind 3:2. Oben und unten werden je etwa "
             "8 % abgeschnitten. Wichtige Dinge daher nicht an den oberen oder unteren Rand legen.\n")
    z.append("**Warum so viele Stellen leer bleiben:** Codes, Gravuren, Briefe, Protokolle, Bildschirme und "
             "Etiketten sind Teil der Rätsel. Sie müssen exakt stimmen und werden deshalb als HTML über das "
             "Bild gelegt. Die Elbkarte bekommt ihre Symbole aus den eigenen SVG-Icons, damit die Reihenfolge "
             "garantiert richtig ist.\n")
    z.append("**Keine Gewaltdarstellung:** Der Leichnam wird nie gezeigt. Die Tat wird nur erzählt.\n")

    z.append("## Übersicht\n")
    z.append("| # | ID | Gruppe | Größe | Hintergrund | Referenz | Verwendung |")
    z.append("|---|---|---|---|---|---|---|")
    for i, b in enumerate(B, 1):
        z.append(f"| {i} | `{b['id']}` | {b['gruppe']} | {b['groesse']} | {b['hintergrund']} | "
                 f"{', '.join(b['referenz']) or '–'} | {b['verwendung']} |")
    z.append(f"\n**Gesamt: {len(B)} Bilder.**\n")

    z.append("## Stilblöcke\n")
    z.append("Diese Blöcke stecken bereits in jedem Prompt unten. Hier stehen sie nur zur Übersicht.\n")
    for k, v in STIL.items():
        z.append(f"**{k}**\n```\n{v}\n```\n")

    z.append("## Figuren-Steckbriefe\n")
    z.append("Diese Beschreibungen werden in allen Prompts wörtlich gleich verwendet.\n")
    for k, v in FIG.items():
        z.append(f"- **{k}:** {v}")
    z.append("")

    gruppe = None
    for i, b in enumerate(B, 1):
        if b["gruppe"] != gruppe:
            gruppe = b["gruppe"]
            z.append(f"## {gruppe}\n")
        meta = f"{b['groesse']} · {b['hintergrund']}"
        if b["referenz"]:
            meta += " · Referenz: " + ", ".join(f"`{r}`" for r in b["referenz"])
        z.append(f"### {i}. `{b['id']}`\n")
        z.append(f"*{b['verwendung']}* · {meta} · Datei: `media/bilder/{b['id']}.png`\n")
        z.append(f"```\n{voller_prompt(b)}\n```\n")

    (ROOT / "docs" / "08_bild_prompts.md").write_text("\n".join(z), encoding="utf-8")
    print(f"{len(B)} Bilder → docs/08_bild_prompts.md und media/bilder/manifest.json")


if __name__ == "__main__":
    main()
