# Schrijfgids: theoriehoofdstuk RijRijp (auto B)

Je schrijft **één** hoofdstuk theorie als JSON-bestand `content/theorie/<module>.json` in de projectmap
`/Users/bernarddonners/.gemini/antigravity/scratch/theorie-in-1-dag`.
Voorbeeld van een af hoofdstuk: `content/theorie/voorrang.json` (lees dit eerst helemaal; volg stijl, opbouw en lengte).

## Harde regels
- Wijzig **alleen** jouw eigen bestand `content/theorie/<module>.json`. Raak geen andere bestanden aan (ook niet build.py, app.js, beeld.js, borden.js, data.js, theorie.js).
- Clean-room: schrijf alles zelf. Gebruik **geen** teksten of vragen van theorieboeken, theorie-sites of het CBR. Baseer de regels op de wetteksten in `bronnen/` (RVV 1990 = `bronnen/rvv_2026.txt`, Bijlage 1 met borden = `bronnen/bijlage1.txt`, Wegenverkeerswet = `bronnen/wvw_2026.txt`, Reglement rijbewijzen = `bronnen/reglement_rijbewijzen_2026.txt`, Regeling voertuigen = `bronnen/regeling_voertuigen_personenauto_5.2.txt`). De txt-bestanden hebben geen artikelkoppen; zoek met `grep -n` op kernwoorden.
- **Feitelijke juistheid gaat boven alles.** Zet geen regel, getal of bordbetekenis in de tekst die je niet in de bronnen of in de bestaande vragenbank (`content/part_*.json`, zelfde module) hebt teruggevonden. Twijfel je, laat het weg. Bronvermelding in de vorm `RVV art. 19`, `Bijlage 1 RVV, bord C2`, `WVW art. 8`, `Reglement rijbewijzen art. …`, `Regeling voertuigen art. 5.2.…`.
- Je mag de kernregels (`samenvatting`) en vragen van jouw module in `content/part_*.json` gebruiken als feitenbasis (die zijn al gecontroleerd); spreek ze niet tegen.
- Taal: eenvoudig Nederlands (B1-niveau), je-vorm, korte zinnen. Geen Engelse woorden.
- Valideer met `python3 build.py` (moet eindigen met `OK` en geen FOUTEN voor jouw bestand). Fouten in andere hoofdstukken (van collega's) mag je negeren.

## Opbouw
```json
{
  "module": "<module-id>",
  "intro": "2-3 zinnen: waarom dit onderwerp belangrijk is op het CBR-examen.",
  "paragrafen": [
    {
      "titel": "Korte titel",
      "blokken": [ { "tekst": "..." }, { "beeld": {...}, "onderschrift": "..." }, { "regel": "...", "bron": "RVV art. …" }, { "letop": "..." }, { "tip": "..." } ],
      "vragen": [ { "type": "jn", "vraag": "...", "opties": ["Ja","Nee"], "antwoord": 0, "beeld": {...}, "uitleg": "...", "bron": "..." } ]
    }
  ]
}
```
- **5 tot 7 paragrafen**, samen het hele onderwerp dekkend (gebruik de kernregels van de module als checklist).
- Elk blok heeft precies één van: `tekst`, `regel` (+ optioneel `bron`), `letop` (examentip/valkuil), `tip` (ezelsbruggetje), `beeld` (+ optioneel `onderschrift`).
- Tekstopmaak in `tekst`/`regel`/`letop`/`tip`: alinea's scheiden met `\n\n`, opsomming met regels die beginnen met `- `, nummering met `1. `, **vet** met `**...**`. Geen HTML.
- Per paragraaf **minstens 1 beeld** (liefst 2: bijv. een `borden`-rij én een `zicht`-situatie) en **1 tot 3 toetsvragen**. Totaal per hoofdstuk ongeveer 10-16 toetsvragen.
- Toetsvragen zoals bij het CBR: korte situatieschets, liefst met een `zicht`-plaatje (vanuit de bestuurdersstoel) of een bord. Types:
  - `jn`: opties precies `["Ja","Nee"]`, antwoord 0 (Ja) of 1 (Nee)
  - `mk`: 2-4 opties, `antwoord` = index (0-based). Gebruik bij voorkeur 3 opties; wissel de positie van het goede antwoord af.
  - `getal`: `antwoord` = getal, optioneel `"eenheid": "km/u"` / `"meter"` / `"seconden"`
  - `gevaar` (alleen hoofdstuk gevaarherkenning, mag elders ook): opties precies `["Remmen","Gas loslaten","Niets doen"]`. Regel: **Remmen** = je moet nu remmen om een botsing te voorkomen of omdat je moet stoppen; **Gas loslaten** = er is een mogelijk gevaar of je moet je snelheid aanpassen; **Niets doen** = er is geen gevaar en je rijdt al met een passende snelheid. Laat het `snelheid`-getal op het dashboard passen bij de situatie.
  - Elke vraag heeft `uitleg` (waarom het goede antwoord goed is) en `bron`.
  - Het plaatje moet het antwoord echt ondersteunen (bijv. het bord dat de vraag noemt staat in beeld). Vraag nooit iets dat je niet op het plaatje kunt zien als de vraag zegt "op de afbeelding".

## Beelden (`beeld`)
Alles wordt als SVG getekend door `beeld.js`. Gebruik alleen onderstaande opties (build.py controleert dit).

### `{"type":"borden","items":[{"code":"C2","tekst":"optioneel eigen onderschrift"}, ...]}`
Rij borden (2-6 stuks). `waarde` optioneel voor A1/A2/A4/A5 (getal), C19 (tekst zoals "3,5 m"), H1/H2 (plaatsnaam), D2/D4/D5 (`"links"`/`"rechts"`/`"rechtdoor"`).
Beschikbare borden: A1 A2 A4 A5 B1 B2 B3 B4 B5 B6 B7 C1 C2 C3 C4 C6 C7 C11 C12 C14 C16 C19 C22e D1 D2 D4 D5 E1 E2 E4 E5 E6 E7 E8c E9 E10 F1 F2 F3 F5 F6 F7 F13 G1 G2 G3 G4 G5 G6 G7 G11 G12a G13 H1 H2 J1 J2 J3 J8 J9 J10 J11 J14 J15 J16 J17 J20 J21 J22 J23 J24 J27 J29 J32 J33 J37 J38 L2 L3 L8.
Een bord dat niet in de lijst staat kun je niet tekenen: beschrijf het dan alleen in tekst.

### `{"type":"zicht", ...}` – situatie vanuit de bestuurdersstoel (zoals de CBR-foto's)
Camera = jij, in het midden van jouw rijstrook, kijkend vooruit. Afstanden in meters vóór je (`z`). Een dashboard met stuur staat onderin; `"snelheid": 50` toont je snelheid op het dashboard.
- `weg`: `"binnen"` (huizen, stoep; standaard), `"buiten"` (bomen, weilanden), `"snelweg"` (vluchtstrook, vangrail), `"erf"` (klinkers, geen stoep-kleur)
- `stroken` (rijstroken in jouw richting, standaard 1), `rijstrook` (1 = jij zit op de rechterstrook), `tegen` (false = geen tegenliggers; snelweg heeft nooit tegenliggers), `tegenstroken`
- `midden`: markering tussen jou en tegenliggers: `"onderbroken"`, `"doorgetrokken"`, `"dubbel"`, `"blok"`, `"geen"`; `strookLijn` idem tussen jouw eigen stroken
- `fietspad`: `"rechts"` | `"beide"` | `"strook"` (fietsstrook op de rijbaan); `parkeerstrook`: `"rechts"` | `"beide"`
- `kruispunt`: `{"z": 14-18, "haaientanden": true (op jouw weg), "haaientandenZij": true (op de zijwegen), "stopstreep": true, "zebra": true, "fietspaden": true}` – zijwegen links en rechts op afstand z. Houd z tussen 12 en 20 zodat het kruispunt goed zichtbaar is.
- `zebra`: z van een los zebrapad (bijv. 13); `drempel`: z van een verkeersdrempel; `tramrails`: `true` (in jouw strook) of `"midden"`
- `borden`: `[{"code":"A1","waarde":50,"z":10,"kant":"rechts"|"links","onder":"tekst onderbord","groot":true}]` – houd z tussen 8 en 25 (anders te klein of half buiten beeld). Max 3 borden.
- `licht`: `"rood"|"geel"|"groen"|"geel-knipper"|"uit"` (verkeerslicht rechts vóór het kruispunt), of `lichten`: `[{"kleur":"rood","z":15,"kant":"rechts"}]`
- `objecten`: `[{"type":..., "x":..., "z":..., "richting":..., "label":"A", "kleur":"#hex", "knipper":"links"|"rechts", "remlicht":true}]`
  - `type`: `auto`, `vrachtwagen`, `bus`, `tram`, `fietser`, `brommer`, `voetganger`, `kind`, `motor`, `bal`, `hond`, `pion`
  - `x`: getal in meters (0 = midden van jouw strook, + = rechts, − = links; een rijstrook is ongeveer 3,1 m breed) of een naam: `rijstrook` (vóór je), `links`/`rechts` (strook naast je), `tegen` (strook van tegenliggers), `parkeerstrook`, `fietspad`, `fietsstrook`, `stoep`, `stoep-links`, `fietspad-links`, `berm`, `vluchtstrook`, `midden`
  - Op een zijweg van een kruispunt: `x` ongeveer ±7 tot ±10 en `z` = kruispunt-z (±1).
  - `richting`: `mee` (rijdt voor je uit; standaard, achteraanzicht), `tegen` (komt je tegemoet, vooraanzicht), `links`/`rechts` (rijdt dwars naar links/rechts, zijaanzicht; gebruik dit op zijwegen en voor overstekende voetgangers)
  - `label`: korte letter of woord in een geel label boven het object (handig voor "wie mag eerst? A, B of C")
  - z: weggebruikers tussen 6 en 40 m; dichterbij dan 6 m valt achter het dashboard.
- `route`: `"links"|"rechts"|"rechtdoor"` – gele stippellijn: de route die jij wilt rijden (bij een kruispunt)
- `tijd`: `"dag"|"schemer"|"nacht"`; `weer`: `"droog"|"regen"|"mist"`; `grootlicht`: true (bij nacht: lange lichtbundel)
- `portaal` (alleen snelweg): `{"z":45,"borden":[{"tekst":"100"},{"kruis":true},{"pijl":"links"}]}` – matrixborden boven de rijstroken, van rechts naar links (eerste = jouw strook)
- `spitsstrook`: true (snelweg: blokmarkering rechts), `pijlWeg`: `{"z":9}` (pijl op het wegdek), `spiegelAuto`: true (auto zichtbaar in binnenspiegel), `dashboard`: false, `alt`: beschrijving

### `{"type":"boven", ...}` – kruispunt van bovenaf
`{"type":"boven","arms":{"S":{"type":"auto","kleur":"#e63946","label":"Jij","dir":"rechtdoor"},"E":{"type":"fiets","label":"Fietser","dir":"links"}},"haaientanden":["W","E"],"tramrails":["W"],"onverhard":["E"]}`
S = onder (meestal jij), N = boven, W = links, E = rechts. `type`: `auto`/`fiets`/`tram`; `dir`: `rechtdoor`/`links`/`rechts`. Labels kort houden (max 7 tekens).

### `{"type":"plattegrond", ...}` – rechte weg van bovenaf, met maten
`{"type":"plattegrond","lengte":50,"stroken":[{"type":"stoep"},{"type":"rijstrook"},{"type":"rijstrook"},{"type":"stoep"}],"lijnen":["geen","onderbroken","geen"],"objecten":[{"x":20,"strook":1,"label":"A","type":"auto","richting":"links"}],"maten":[{"van":30,"tot":35,"tekst":"5 m","strook":1}],"kruising":40,"zebra":12,"borden":[{"code":"E1","x":10,"kant":"boven"}],"geel":{"van":0,"tot":20}}`
- `stroken` van boven naar onder; types: `stoep`, `fietspad`, `rijstrook`, `vluchtstrook`, `spitsstrook`, `busbaan`, `parkeerstrook`, `berm`, `middenberm`
- `lijnen`: één minder dan het aantal stroken; per grens: `onderbroken`, `doorgetrokken`, `dubbel`, `blok`, `geen`, `gele-streep`, `gele-blok` (geel loopt van `geel.van` tot `geel.tot` meter)
- `objecten`: `x` in meters langs de weg (0 tot lengte), `strook` = index (0 = bovenste), `type`: auto/vrachtwagen/bus/fietser/brommer/voetganger/tram/motor; `richting`: `links`/`rechts`
- `maten`: maatlijn met tekst; zonder `strook` komt hij onder de weg
- `kruising`: x van een zijweg (dwars), `zebra`: x van een zebrapad

### `{"type":"lichten","items":[{"kleur":"rood","tekst":"Rood: stoppen"}, ...]}`
`kleur`: `rood|geel|groen|geel-knipper|rood-knipper|uit`; `soort`: `auto` (standaard), `fiets`, `pijl` (+ `"pijl":"links"|"rechts"|"rechtdoor"`), `kruis` (rood kruis boven rijstrook), `tram` (+ `"stand"`: 0 = liggende streep (stop), 1 = staande streep (rijden), 2 = schuin).

### `{"type":"symbolen","items":["dimlicht","grootlicht", ...]}`
Controlelampjes/verlichting: dimlicht, grootlicht, stadslicht, mistvoor, mistachter, alarm, richting, rem, olie, motor, accu, temperatuur, gordel, bandenspanning, abs. Eigen onderschrift: `{"code":"olie","tekst":"..."}`.

## Kwaliteit
- Elke paragraaf: uitleg in gewone taal → regel met wetsartikel → plaatje(s) → examentip of ezelsbruggetje → toetsvraag/vragen.
- Getallen (snelheden, afstanden, promillages, leeftijden) altijd controleren in de bronnen.
- Lever op door `python3 build.py` te draaien tot jouw bestand foutloos is. Meld daarna kort: aantal paragrafen, aantal toetsvragen, en welke feiten je niet zeker wist (en dus hebt weggelaten).
