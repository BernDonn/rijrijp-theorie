#!/usr/bin/env python3
"""Voegt content/part_*.json samen tot data.js en valideert alle vragen."""
import json, glob, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
ORDER = ["rangorde", "voorrang", "snelheid", "inhalen", "autosnelweg", "parkeren",
         "borden", "lichten", "verlichting", "mens", "gevaar", "milieu", "voertuig", "rijhulpsystemen"]
BORDEN = set(re.findall(r"^\s{4}([A-Z][0-9A-Za-z]*): \(", open(os.path.join(ROOT, "borden.js"), encoding="utf-8").read(), re.M))

modules, vragen, fouten = {}, [], []
for f in sorted(glob.glob(os.path.join(ROOT, "content", "part_*.json"))):
    d = json.load(open(f, encoding="utf-8"))
    for m in d.get("modules", []):
        modules[m["id"]] = m
    vragen += d.get("vragen", [])

ids = set()
for q in vragen:
    qid = q.get("id")
    if qid in ids: fouten.append(f"dubbel id {qid}")
    ids.add(qid)
    t = q.get("type")
    if q.get("module") not in ORDER: fouten.append(f"{qid}: onbekende module {q.get('module')}")
    for k in ("vraag", "uitleg", "bron"):
        if not str(q.get(k, "")).strip(): fouten.append(f"{qid}: leeg veld {k}")
    if t in ("mk", "jn", "gevaar"):
        o = q.get("opties") or []
        a = q.get("antwoord")
        if not isinstance(a, int) or not (0 <= a < len(o)): fouten.append(f"{qid}: antwoord-index ongeldig")
        if t == "jn" and o != ["Ja", "Nee"]: fouten.append(f"{qid}: jn-opties")
        if t == "gevaar" and o != ["Remmen", "Gas loslaten", "Niets doen"]: fouten.append(f"{qid}: gevaar-opties")
    elif t == "multi":
        o = q.get("opties") or []
        a = q.get("antwoord")
        if not (2 <= len(o) <= 4): fouten.append(f"{qid}: multi moet 2-4 opties hebben")
        if not isinstance(a, list) or len(a) < 2 or len(set(a)) != len(a) or not all(isinstance(i, int) and 0 <= i < len(o) for i in a):
            fouten.append(f"{qid}: multi antwoord moet lijst van >=2 geldige unieke indices zijn")
    elif t == "getal":
        if not isinstance(q.get("antwoord"), (int, float)): fouten.append(f"{qid}: getal-antwoord")
    else:
        fouten.append(f"{qid}: onbekend type {t}")
    if q.get("bord") and q["bord"] not in BORDEN: fouten.append(f"{qid}: bord {q['bord']} niet ondersteund")

mods = [modules[m] for m in ORDER if m in modules]
missing = [m for m in ORDER if m not in modules]
vragen.sort(key=lambda q: (ORDER.index(q["module"]) if q.get("module") in ORDER else 99, q["id"]))

with open(os.path.join(ROOT, "data.js"), "w", encoding="utf-8") as out:
    out.write("/* Gegenereerd door build.py – niet handmatig bewerken */\nwindow.DATA = ")
    json.dump({"modules": mods, "vragen": vragen}, out, ensure_ascii=False, indent=0)
    out.write(";\n")

from collections import Counter
print("modules:", len(mods), "ontbrekend:", missing)
print("vragen:", len(vragen), dict(Counter(q["module"] for q in vragen)))
print("types:", dict(Counter(q["type"] for q in vragen)))

# ---------------- theorie: content/theorie/*.json -> theorie.js ----------------
SYMBOLEN = set(re.findall(r"^\s{4}([a-z]+): \['#", open(os.path.join(ROOT, "beeld.js"), encoding="utf-8").read(), re.M))
ZICHT_KEYS = {"type", "weg", "stroken", "tegen", "tegenstroken", "rijstrook", "midden", "strookLijn", "fietspad", "parkeerstrook", "kruispunt", "zebra", "drempel",
              "pijlWeg", "tramrails", "borden", "licht", "lichten", "objecten", "route", "weer", "tijd", "grootlicht", "koplampen", "portaal", "spitsstrook",
              "snelheid", "dashboard", "spiegel", "spiegelAuto", "alt"}
OBJ_TYPES = {"auto", "vrachtwagen", "bus", "tram", "fietser", "brommer", "voetganger", "kind", "motor", "bal", "hond", "pion"}
OBJ_X = {"rijstrook", "links", "rechts", "tegen", "parkeerstrook", "parkeerstrook-links", "fietspad", "fietsstrook", "stoep", "stoep-links", "fietspad-links", "berm", "vluchtstrook", "midden"}
LIJN = {"onderbroken", "doorgetrokken", "dubbel", "blok", "geen", "gele-streep", "gele-blok"}
PLAT_STROKEN = {"stoep", "fietspad", "rijstrook", "vluchtstrook", "spitsstrook", "busbaan", "parkeerstrook", "berm", "middenberm"}

def check_beeld(b, waar, fout):
    t = b.get("type")
    def bord(code, w):
        if code not in BORDEN: fout.append(f"{w}: bord {code} bestaat niet (beschikbaar: {', '.join(sorted(BORDEN))})")
    if t == "foto":
        for k in b:
            if k not in ("type", "src", "snelheid", "route", "borden", "alt"): fout.append(f"{waar}: onbekende foto-sleutel '{k}'")
        src = b.get("src", "")
        if not src or not os.path.exists(os.path.join(ROOT, src)): fout.append(f"{waar}: foto niet gevonden: {src}")
        if b.get("route") not in (None, "links", "rechts", "rechtdoor"): fout.append(f"{waar}: route {b.get('route')}")
        for bb in b.get("borden", []): bord(bb.get("code"), waar)
    elif t == "zicht":
        for k in b:
            if k not in ZICHT_KEYS: fout.append(f"{waar}: onbekende zicht-sleutel '{k}'")
        if b.get("weg", "binnen") not in ("binnen", "buiten", "snelweg", "erf"): fout.append(f"{waar}: weg {b.get('weg')}")
        if b.get("midden", "geen") not in LIJN: fout.append(f"{waar}: midden {b.get('midden')}")
        if b.get("route") not in (None, "links", "rechts", "rechtdoor"): fout.append(f"{waar}: route {b.get('route')}")
        if b.get("licht") not in (None, "rood", "geel", "groen", "geel-knipper", "uit"): fout.append(f"{waar}: licht {b.get('licht')}")
        if b.get("fietspad") not in (None, "rechts", "beide", "strook"): fout.append(f"{waar}: fietspad {b.get('fietspad')}")
        if b.get("parkeerstrook") not in (None, True, False, "rechts", "beide"): fout.append(f"{waar}: parkeerstrook {b.get('parkeerstrook')}")
        if b.get("tijd") not in (None, "dag", "nacht", "schemer"): fout.append(f"{waar}: tijd {b.get('tijd')}")
        if b.get("weer") not in (None, "droog", "regen", "mist"): fout.append(f"{waar}: weer {b.get('weer')}")
        kp = b.get("kruispunt")
        if kp is not None:
            if not isinstance(kp, dict): fout.append(f"{waar}: kruispunt moet object zijn")
            else:
                for k in kp:
                    if k not in ("z", "breedte", "haaientanden", "haaientandenZij", "stopstreep", "zebra", "fietspaden"): fout.append(f"{waar}: onbekende kruispunt-sleutel '{k}'")
        for bb in b.get("borden", []):
            bord(bb.get("code"), waar)
            for k in bb:
                if k not in ("code", "waarde", "kant", "z", "groot", "onder"): fout.append(f"{waar}: onbekende bord-sleutel '{k}'")
        for o in b.get("objecten", []):
            if o.get("type") not in OBJ_TYPES: fout.append(f"{waar}: objecttype {o.get('type')}")
            x = o.get("x", "rijstrook")
            if not isinstance(x, (int, float)) and x not in OBJ_X: fout.append(f"{waar}: object-x {x}")
            if o.get("richting") not in (None, "mee", "tegen", "links", "rechts"): fout.append(f"{waar}: richting {o.get('richting')}")
            for k in o:
                if k not in ("type", "x", "z", "richting", "kleur", "label", "knipper", "remlicht"): fout.append(f"{waar}: onbekende object-sleutel '{k}'")
        for l in b.get("lichten", []):
            if l.get("kleur") not in ("rood", "geel", "groen", "geel-knipper", "uit"): fout.append(f"{waar}: lichtkleur {l.get('kleur')}")
    elif t == "boven":
        for k, v in (b.get("arms") or {}).items():
            if k not in "SWNE" or len(k) != 1: fout.append(f"{waar}: arm {k}")
            if v.get("type", "auto") not in ("auto", "fiets", "tram"): fout.append(f"{waar}: arm-type {v.get('type')}")
            if v.get("dir") not in ("rechtdoor", "links", "rechts", None): fout.append(f"{waar}: arm-dir {v.get('dir')}")
        if not b.get("arms"): fout.append(f"{waar}: boven zonder arms")
    elif t == "plattegrond":
        for s_ in b.get("stroken", []):
            if s_.get("type") not in PLAT_STROKEN: fout.append(f"{waar}: strooktype {s_.get('type')}")
        for l in b.get("lijnen", []):
            if l not in LIJN: fout.append(f"{waar}: lijn {l}")
        n = len(b.get("stroken", [])) or 4
        for o in b.get("objecten", []):
            if not isinstance(o.get("x"), (int, float)): fout.append(f"{waar}: plattegrond-object zonder x")
            if o.get("strook", 1) >= n: fout.append(f"{waar}: strook-index {o.get('strook')} te groot")
            if o.get("type", "auto") not in OBJ_TYPES - {"bal", "hond", "pion", "kind"}: fout.append(f"{waar}: plattegrond-objecttype {o.get('type')}")
        for bb in b.get("borden", []): bord(bb.get("code"), waar)
    elif t in ("borden", "bord"):
        for bb in (b.get("items") or [b]): bord(bb.get("code"), waar)
    elif t == "lichten":
        for l in b.get("items", []):
            if l.get("soort", "auto") not in ("auto", "fiets", "pijl", "kruis", "tram"): fout.append(f"{waar}: lichtsoort {l.get('soort')}")
    elif t == "symbolen":
        for it in b.get("items", []):
            c = it if isinstance(it, str) else it.get("code")
            if c not in SYMBOLEN: fout.append(f"{waar}: symbool {c} (beschikbaar: {', '.join(sorted(SYMBOLEN))})")
    else:
        fout.append(f"{waar}: onbekend beeldtype {t}")

def check_vraag(q, waar, fout):
    t = q.get("type")
    for k in ("vraag", "uitleg"):
        if not str(q.get(k, "")).strip(): fout.append(f"{waar}: leeg veld {k}")
    if t in ("mk", "jn", "gevaar"):
        o = q.get("opties") or []
        a = q.get("antwoord")
        if not isinstance(a, int) or not (0 <= a < len(o)): fout.append(f"{waar}: antwoord-index ongeldig")
        if t == "mk" and not (2 <= len(o) <= 4): fout.append(f"{waar}: mk moet 2-4 opties hebben")
        if t == "jn" and o != ["Ja", "Nee"]: fout.append(f"{waar}: jn-opties moeten ['Ja','Nee'] zijn")
        if t == "gevaar" and o != ["Remmen", "Gas loslaten", "Niets doen"]: fout.append(f"{waar}: gevaar-opties")
    elif t == "multi":
        o = q.get("opties") or []
        a = q.get("antwoord")
        if not (2 <= len(o) <= 4): fout.append(f"{waar}: multi moet 2-4 opties hebben")
        if not isinstance(a, list) or len(a) < 2 or len(set(a)) != len(a) or not all(isinstance(i, int) and 0 <= i < len(o) for i in a):
            fout.append(f"{waar}: multi antwoord ongeldig")
    elif t == "getal":
        if not isinstance(q.get("antwoord"), (int, float)): fout.append(f"{waar}: getal-antwoord")
    else:
        fout.append(f"{waar}: onbekend vraagtype {t}")
    if q.get("beeld"): check_beeld(q["beeld"], waar + " (beeld)", fout)

for q in vragen:
    if q.get("beeld"): check_beeld(q["beeld"], f"vraag {q.get('id')}", fouten)

hoofdstukken = {}
for f in sorted(glob.glob(os.path.join(ROOT, "content", "theorie", "*.json"))):
    naam = os.path.basename(f)
    try:
        h = json.load(open(f, encoding="utf-8"))
    except Exception as e:
        fouten.append(f"{naam}: ongeldige JSON: {e}"); continue
    mid = h.get("module")
    if mid not in ORDER: fouten.append(f"{naam}: onbekende module {mid}"); continue
    if not h.get("paragrafen"): fouten.append(f"{naam}: geen paragrafen")
    for pi, p in enumerate(h.get("paragrafen", []), 1):
        waarp = f"{naam} §{pi}"
        if not str(p.get("titel", "")).strip(): fouten.append(f"{waarp}: geen titel")
        for bi, b in enumerate(p.get("blokken", []), 1):
            soort = [k for k in ("tekst", "regel", "letop", "tip", "beeld") if k in b]
            if len(soort) != 1: fouten.append(f"{waarp} blok {bi}: precies één van tekst/regel/letop/tip/beeld verwacht, gevonden {list(b)}")
            if "beeld" in b: check_beeld(b["beeld"], f"{waarp} blok {bi}", fouten)
            for k in b:
                if k not in ("tekst", "regel", "letop", "tip", "beeld", "bron", "onderschrift"): fouten.append(f"{waarp} blok {bi}: onbekende sleutel {k}")
        for qi, q in enumerate(p.get("vragen", []), 1):
            q["id"] = f"th-{mid}-{pi}-{qi}"
            check_vraag(q, f"{waarp} vraag {qi}", fouten)
    hoofdstukken[mid] = h

th_lijst = [hoofdstukken[m] for m in ORDER if m in hoofdstukken]
with open(os.path.join(ROOT, "theorie.js"), "w", encoding="utf-8") as out:
    out.write("/* Gegenereerd door build.py uit content/theorie/*.json – niet handmatig bewerken */\nwindow.THEORIE = ")
    json.dump({"hoofdstukken": th_lijst}, out, ensure_ascii=False, separators=(",", ":"))
    out.write(";\n")
print("theorie:", len(th_lijst), "hoofdstukken,", sum(len(h["paragrafen"]) for h in th_lijst), "paragrafen,",
      sum(len(p.get("vragen", [])) for h in th_lijst for p in h["paragrafen"]), "toetsvragen", "ontbrekend:", [m for m in ORDER if m not in hoofdstukken])

if fouten:
    print("FOUTEN:"); [print(" -", x) for x in fouten]; sys.exit(1)
print("OK")
