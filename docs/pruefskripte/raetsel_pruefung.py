"""Prueft die rechnerischen Raetsel aus docs/04_raetseldesign.md auf Korrektheit und Eindeutigkeit."""
from itertools import combinations, permutations
from datetime import datetime, timedelta

ok = True
def check(name, cond, info=""):
    global ok
    print(("OK   " if cond else "FAIL ") + name + (f"  ({info})" if info else ""))
    ok &= cond

# R1-P1: Tatwaffe – nur ein Objekt mit 60 Grad Kante
objects = {"Leiterholm": 90, "Schreibtischkante": None, "Buch": None, "Kristallprisma": 60}
matches = [k for k, v in objects.items() if v == 60]
check("R1-P1 Tatwaffe eindeutig", matches == ["Kristallprisma"], str(matches))

# R1-P2: Tatzeit = erste Minute ohne Messung
hr = {"21:50": 71, "22:00": 74, "22:04": 72, "22:05": 88, "22:07": 104, "22:09": 115, "22:11": 128, "22:12": None}
first_none = [t for t, v in hr.items() if v is None][0]
check("R1-P2 Tatzeit", first_none == "22:12")
rise = (datetime.strptime("22:12", "%H:%M") - datetime.strptime("22:05", "%H:%M")).seconds // 60
check("R1-P2 Pulsanstieg 7 Minuten", rise == 7, f"{rise} min")

# R1-P3: PIN = Zuschlag 4200
check("R1-P3 PIN 4-stellig", len("4200") == 4)

# R1-P5: Rosette – Reihenfolge flussabwaerts ab Hamburg (Elbe-km ungefaehr)
places = {"Windmuehle (Lauenburg)": 569, "Kirchturm (Hamburg)": 623, "Leuchtturm (Blankenese)": 634,
          "Faehre (Glueckstadt)": 674, "Bake (Cuxhaven)": 725}
downstream = [p for p, km in sorted(places.items(), key=lambda x: x[1]) if km >= 623]
check("R1-P5 Rosette", downstream == ["Kirchturm (Hamburg)", "Leuchtturm (Blankenese)", "Faehre (Glueckstadt)", "Bake (Cuxhaven)"], " -> ".join(downstream))

# R1-Tuer: 2015 rueckwaerts
check("R1-Tuer 5102", "2015"[::-1] == "5102")

# R2-P2: Pigmentdatierung (Antike = 0)
pigments = {
    "Bleiweiss": ({"Pb"}, 0), "Kreide": ({"Ca"}, 0), "Eisenoxidrot": ({"Fe"}, 0),
    "Preussischblau": ({"Fe"}, 1706), "Kobaltblau": ({"Co"}, 1802), "Chromgelb": ({"Pb", "Cr"}, 1816),
    "Ultramarin": ({"Na", "Al", "Si", "S"}, 1828), "Zinkweiss": ({"Zn"}, 1834), "Chromoxidgruen": ({"Cr"}, 1862),
    "Lithopone": ({"Zn", "Ba"}, 1874), "Cadmiumrot": ({"Cd", "Se"}, 1910), "Titanweiss": ({"Ti"}, 1921),
    "Phthaloblau": ({"Cu"}, 1935),
}
def earliest(measured):
    # Fuer jedes Element: moegliche Pigmente = alle Elemente des Pigments wurden gemessen.
    # Ergebnis-Spanne ueber alle Interpretationen (min und max des jeweils juengsten Pigments).
    options = []
    for el in measured:
        cands = [y for n, (els, y) in pigments.items() if el in els and els <= measured]
        options.append(cands)
    lo = max(min(c) for c in options)
    hi = max(max(c) for c in options)
    return lo, hi
lo, hi = earliest({"Ti", "Zn", "Ca"})
check("R2-P2 Messung 0347 = 1921 (eindeutig)", lo == hi == 1921, f"{lo}-{hi}")
lo, hi = earliest({"Pb", "Co", "Fe"})
check("R2-P2 Messung 0348 = 1802 (eindeutig)", lo == hi == 1802, f"{lo}-{hi}")

# R2-Tuer: TI1921
check("R2-Tuer TI1921", "Ti".upper() + "1921" == "TI1921")

# R3-P2: Vertraege mit gleicher IBAN wie Vertrag 7
ibans = {1: "DE12200505501234567890", 2: "DE44200400000987654321", 3: "DK5000400440116243",
         4: "DE71701500000011223344", 5: "DK5000400440116243", 6: "DE27230501010000445566",
         7: "DK5000400440116243", 8: "DK18530100048827 91".replace(" ", "")}
same = [k for k, v in ibans.items() if v == ibans[7]]
check("R3-P2 Vertraege 3,5,7", same == [3, 5, 7], str(same))
check("R3 IBAN DK Laenge 18", len(ibans[7]) == 18)
check("R3-Tuer 116243", ibans[7][-6:] == "116243")

# R4-P1: Notstrom – Pflichtkreise und eindeutige gueltige Loesung
circuits = {1: 1.0, 2: 4.0, 3: 2.0, 4: 1.0, 5: 1.5, 6: 0.5, 7: 5.0, 8: 1.5, 9: 6.0, 10: 2.0}
mandatory = {1, 2, 3, 4, 5, 6}
valid = []
for r in range(len(circuits) + 1):
    for combo in combinations(circuits, r):
        s = set(combo)
        if mandatory <= s and sum(circuits[c] for c in s) <= 10.0:
            valid.append(sorted(s))
check("R4-P1 eindeutige Loesung Kreise 1-6", valid == [[1, 2, 3, 4, 5, 6]], str(valid))

# R4-P4: Zeitleiste – Status um 22:12 aus den Protokollen ableiten
def t(s): return datetime.strptime(s, "%H:%M")
access = {"Wolff": [("AUS", "21:05")], "Jonas": [("AUS", "21:40"), ("EIN", "22:35"), ("AUS", "22:38")],
          "Elif": [("AUS", "19:30")], "Bernd": [("EIN", "19:55")], "Sander": [("EIN", "17:52")]}
guard = {"22:08": "UG Lager West", "22:12": "UG Tresorvorraum", "22:16": "UG Lager Ost"}
def inside_at(events, when):
    state = True  # alle waren am Morgen/Abend im Haus, bevor Ereignisse greifen
    for kind, ts in events:
        if t(ts) <= t(when):
            state = (kind == "EIN")
    return state
status = {}
for p, ev in access.items():
    if not inside_at(ev, "22:12"):
        status[p] = "ausser Haus"
    elif p == "Bernd" and "22:12" in guard:
        status[p] = "im Haus, nachweislich woanders"
    else:
        status[p] = "im Haus, ohne Alibi"
expected = {"Wolff": "ausser Haus", "Jonas": "ausser Haus", "Elif": "ausser Haus",
            "Bernd": "im Haus, nachweislich woanders", "Sander": "im Haus, ohne Alibi"}
check("R4-P4 Zeitleiste 22:12", status == expected, str(status))
no_alibi = [p for p, s in status.items() if s == "im Haus, ohne Alibi"]
check("R4-P4 genau eine Person ohne Alibi", no_alibi == ["Sander"])

# R4-P4 Teil 2: Werkstatt 21:22:10-21:22:52 – wer war nachweislich woanders?
# Jonas: Streit im Buero 21:15-21:36 (Bernd hoerte ihn 21:18; Jonas raus 21:40). Bernd: Kontrollpunkt 1.OG Mitte 21:22:30.
at_2122 = {"Wolff": "ausser Haus", "Elif": "ausser Haus", "Jonas": "Buero Konrad (Streit)",
           "Bernd": "1.OG Mitte (21:22:30)", "Sander": "unbekannt"}
check("R4-P4 21:22 nur Sander ohne Beleg", [p for p, v in at_2122.items() if v == "unbekannt"] == ["Sander"])

# R4-Tuer: Dauer 21:44 -> 09:00
d = (datetime(2000, 1, 2, 9, 0) - datetime(2000, 1, 1, 21, 44))
h, m = d.seconds // 3600, (d.seconds % 3600) // 60
check("R4-Tuer 11:16", (h, m) == (11, 16), f"{h}:{m:02d}")
d2 = (datetime(2000, 1, 2, 9, 0) - datetime(2000, 1, 1, 21, 48))
print(f"     (Falle: mit 21:48 ergaebe sich {d2.seconds//3600}:{(d2.seconds%3600)//60:02d})")

# WLAN-Zuordnung: Trennzeit passt zu Drehkreuz/Garage (max. 2 min Differenz)
wlan_off = {"VW-iPhone": "21:05", "Pixel 8": "19:31", "Galaxy-JA": "21:41"}
badge_out = {"VW-iPhone": "21:05", "Pixel 8": "19:30", "Galaxy-JA": "21:40"}
check("R4-P3 WLAN-Zeiten konsistent", all(abs((t(wlan_off[k]) - t(badge_out[k])).seconds) <= 120 for k in wlan_off))

# Chronologie: Sander-Weg Notausgang 22:19 -> WLAN weg 22:21 -> Hotel 22:47
check("Chronologie Notausgang vor WLAN-Trennung", t("22:19") < t("22:21") < t("22:47"))
check("Chronologie Bernd am Notausgang nach Flucht", t("22:23") > t("22:19"))
check("Chronologie Entwurf (22:04) < PC-Sperre (22:09) < Tod (22:12)", t("22:04") < t("22:09") < t("22:12"))

print("\nGESAMT:", "ALLES OK" if ok else "FEHLER GEFUNDEN")
