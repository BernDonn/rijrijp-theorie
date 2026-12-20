# RijRijp · Theorie in 1 dag (auto B)

Interactieve oefensite voor het CBR theorie-examen auto (rijbewijs B). Alle inhoud is eigen materiaal (clean-room), geschreven op basis van de officiële wetteksten. Er zijn geen vragen of teksten van theorie-opleiders of van het CBR gebruikt.

**Functies**
- **Theorie:** 14 hoofdstukken (één per onderwerp, inclusief Rijhulpsystemen/ADAS vanaf 1 april 2026) met uitgebreide uitleg, 97 fotorealistische CBR-situaties, verkeersborden en 196 "Test jezelf"-vragen met directe uitleg.
- **Leren:** 14 onderwerpen met kernregels (inclusief wetsartikel) en eigen ezelsbruggetjes.
- **Oefenen:** 224 vragen (allemaal met beeld/foto) plus 7 interactieve kruispuntscènes, inclusief meerkeuzevragen met meerdere goede antwoorden en vernieuwde gevaarherkenning. Na elk antwoord zie je direct de uitleg en de bron. Er is een modus voor "foute vragen herhalen".
- **Proefexamen:** 50 vragen in 30 minuten (verlengd 45 minuten), geslaagd bij ≥ 44 goed. Daarna volgt een analyse per onderwerp.
- **Voortgang:** deelnemers vullen alleen hun voornaam in (geen wachtwoord). Voortgang wordt lokaal bewaard én centraal in Supabase (`config.js` + `sync.js`, publishable key, beveiliging via RLS). Student-id is de voornaam in kleine letters, weergave met hoofdletter.
- **Overzicht deelnemers:** scores en proefexamens van alle deelnemers.

**Supabase**: `supabase/schema.sql` maakt de tabellen `antwoorden` en `examens` en de view `stand`. Met `supabase/opruimen_testdata.sql` verwijder je eenmalig de testdata (Boris de Vries, Anna Jansen, Testkees, Testmila).

**Bronnen** (open data, repository.officiele-overheidspublicaties.nl), in `bronnen/`:
RVV 1990 (versie 1-7-2026) met Bijlage 1, Wegenverkeerswet 1994 (1-9-2026), Reglement rijbewijzen (1-10-2026) en Regeling voertuigen art. 5.2 (1-7-2026). Wetteksten zijn vrij van auteursrecht (Auteurswet art. 11).

**Ontwikkelen**
- Vragen staan in `content/part_*.json`, theoriehoofdstukken in `content/theorie/*.json`.
- `python3 build.py` valideert de vragen en theoriehoofdstukken en genereert `data.js` en `theorie.js`.
- Kruispuntscènes staan in `scenes.js`, verkeersborden (SVG) in `borden.js`, situatietekeningen (SVG) in `beeld.js`, en sfeerfoto's in `img/theorie/`.

| Bestand | Inhoud |
|---|---|
| `01_onderwerpenkaart.md` | Modules met kernstof en wetsartikel |
| `02_dagprogramma.md` | Lesdag 07:00–13:00 en CBR-examen rond 14:00 |
| `03_oefenvragen_set1.md` | Eerste set van 50 vragen (bron voor de JSON) |

> Laat de vragen nalezen door een rijinstructeur voordat je ze breed inzet.
