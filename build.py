#!/usr/bin/env python3
"""Voegt content/part_*.json samen tot data.js en valideert alle vragen."""
import json, glob, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
ORDER = ["rangorde", "voorrang", "snelheid", "inhalen", "autosnelweg", "parkeren",
         "borden", "lichten", "verlichting", "mens", "gevaar", "milieu", "voertuig"]
BORDEN = {"A1", "A2", "A4", "B1", "B2", "B3", "B6", "B7", "C1", "C2", "D1", "E1", "E2", "E4", "G1", "G3", "G5", "G11"}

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
if fouten:
    print("FOUTEN:"); [print(" -", x) for x in fouten]; sys.exit(1)
print("OK")
