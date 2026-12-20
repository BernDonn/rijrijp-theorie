/* RijRijp – tekenmodule voor theorie-plaatjes (eigen SVG, clean-room).
   beeldSVG(spec) met spec.type:
   - 'zicht'      : verkeerssituatie vanuit de bestuurdersstoel (zoals bij het CBR-examen)
   - 'boven'      : kruispunt van bovenaf (zie scenes.js)
   - 'plattegrond': rechte weg van bovenaf met rijstroken, voertuigen en maten
   - 'borden'     : rij verkeersborden met onderschrift
   - 'lichten'    : verkeerslichten in verschillende standen
   - 'symbolen'   : controlelampjes / verlichtingssymbolen */
(function () {
  'use strict';
  const W = 800, H = 450, Y0 = 190, F = 560, CAMH = 1.5, ZFAR = 600;
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const r1 = (n) => Math.round(n * 10) / 10;
  let uid = 0;

  /* ---------- perspectief ---------- */
  const px = (X, Z) => W / 2 + (F * X) / Z;
  const py = (Z, Y = 0) => Y0 + (F * (CAMH - Y)) / Z;
  const P = (X, Z, Y = 0) => `${r1(px(X, Z))},${r1(py(Z, Y))}`;
  const quad = (x1, x2, z1, z2, fill, extra = '') => `<polygon points="${P(x1, z1)} ${P(x2, z1)} ${P(x2, z2)} ${P(x1, z2)}" fill="${fill}" ${extra}/>`;
  const wand = (X, z1, z2, y1, y2, fill, extra = '') => `<polygon points="${P(X, z1, y1)} ${P(X, z2, y1)} ${P(X, z2, y2)} ${P(X, z1, y2)}" fill="${fill}" ${extra}/>`;
  const front = (x1, x2, Z, y1, y2, fill, extra = '') => `<polygon points="${P(x1, Z, y1)} ${P(x2, Z, y1)} ${P(x2, Z, y2)} ${P(x1, Z, y2)}" fill="${fill}" ${extra}/>`;

  /* ---------- sprites (in meters, oorsprong = midden onderkant, y omhoog negatief) ---------- */
  const KLEUREN = ['#3a86ff', '#8d99ae', '#e9c46a', '#2a9d8f', '#f4f1de', '#264653', '#e76f51', '#6d597a'];
  function sprite(o, kleur) {
    const k = kleur || o.kleur;
    switch (o.type) {
      case 'auto': {
        const c = k || '#3a86ff';
        if (o.richting === 'links' || o.richting === 'rechts') { // zijaanzicht
          const fl = o.richting === 'links' ? -1 : 1;
          return `<g transform="scale(${fl} 1)"><path d="M-2.2 -.35 V-.85 Q-2.2 -1 -2 -1 L-1.3 -1 L-.8 -1.45 H.9 L1.5 -1 L2.05 -.95 Q2.2 -.9 2.2 -.75 V-.35 Z" fill="${c}" stroke="#222" stroke-width=".03"/>
            <path d="M-.7 -1.38 H.05 V-1.02 H-1.15 Z M.15 -1.38 H.85 L1.3 -1.02 H.15 Z" fill="#bcd7f0"/><circle cx="-1.35" cy="-.32" r=".32" fill="#222"/><circle cx="1.35" cy="-.32" r=".32" fill="#222"/><circle cx="-1.35" cy="-.32" r=".13" fill="#999"/><circle cx="1.35" cy="-.32" r=".13" fill="#999"/><rect x="2.05" y="-.85" width=".12" height=".14" fill="#ffd166"/></g>`;
        }
        const tegen = o.richting === 'tegen';
        return `<rect x="-.92" y="-.75" width="1.84" height=".55" rx=".12" fill="${c}" stroke="#222" stroke-width=".03"/><path d="M-.78 -.75 L-.62 -1.38 H.62 L.78 -.75 Z" fill="${c}" stroke="#222" stroke-width=".03"/>
          <path d="M-.66 -.8 L-.54 -1.3 H.54 L.66 -.8 Z" fill="${tegen ? '#9fc2e0' : '#4a5a68'}"/><rect x="-.85" y="-.2" width=".3" height=".2" fill="#222"/><rect x=".55" y="-.2" width=".3" height=".2" fill="#222"/>
          ${tegen ? '<rect x="-.82" y="-.62" width=".34" height=".14" rx=".05" fill="#fff8d6"/><rect x=".48" y="-.62" width=".34" height=".14" rx=".05" fill="#fff8d6"/>' : '<rect x="-.84" y="-.64" width=".3" height=".16" fill="#c1121f"/><rect x=".54" y="-.64" width=".3" height=".16" fill="#c1121f"/>'}
          <rect x="-.25" y="-.5" width=".5" height=".14" fill="#eee"/>${o.knipper ? `<circle cx="${o.knipper === 'links' ? -.85 : .85}" cy="-.6" r=".16" fill="#ffb703"/>` : ''}${o.remlicht ? '<rect x="-.12" y="-1.36" width=".24" height=".06" fill="#ff2b2b"/>' : ''}`;
      }
      case 'vrachtwagen': {
        const c = k || '#e9ecef';
        if (o.richting === 'links' || o.richting === 'rechts') {
          const fl = o.richting === 'links' ? -1 : 1;
          return `<g transform="scale(${fl} 1)"><rect x="-6" y="-3.6" width="8.6" height="3.1" fill="${c}" stroke="#444" stroke-width=".05"/><path d="M2.7 -.5 V-2.9 H4.6 L5.4 -1.9 V-.5 Z" fill="#c1121f" stroke="#444" stroke-width=".05"/><path d="M3.9 -2.7 H4.5 L5.1 -1.95 H3.9 Z" fill="#bcd7f0"/>${[-4.8,-3.6,1,4.2].map(x=>`<circle cx="${x}" cy="-.45" r=".45" fill="#222"/>`).join('')}</g>`;
        }
        const tegen = o.richting === 'tegen';
        return tegen
          ? `<rect x="-1.25" y="-3.2" width="2.5" height="2.7" rx=".1" fill="#c1121f" stroke="#333" stroke-width=".04"/><rect x="-1.1" y="-3" width="2.2" height="1.1" fill="#9fc2e0"/><rect x="-1.15" y="-.95" width=".45" height=".2" fill="#fff8d6"/><rect x=".7" y="-.95" width=".45" height=".2" fill="#fff8d6"/><rect x="-1.25" y="-.55" width="2.5" height=".55" fill="#222"/>`
          : `<rect x="-1.27" y="-3.8" width="2.54" height="3.3" fill="${c}" stroke="#444" stroke-width=".05"/><path d="M0 -3.75 V-.55" stroke="#aaa" stroke-width=".04"/><rect x="-1.2" y="-.55" width="2.4" height=".35" fill="#333"/><rect x="-1.15" y="-.5" width=".35" height=".15" fill="#c1121f"/><rect x=".8" y="-.5" width=".35" height=".15" fill="#c1121f"/><rect x="-1.1" y="-.2" width=".6" height=".2" fill="#111"/><rect x=".5" y="-.2" width=".6" height=".2" fill="#111"/>`;
      }
      case 'bus': {
        const c = k || '#f1c40f';
        return `<rect x="-1.27" y="-3.1" width="2.54" height="2.8" rx=".2" fill="${c}" stroke="#333" stroke-width=".04"/><rect x="-1.1" y="-2.9" width="2.2" height="1.2" rx=".1" fill="${o.richting === 'tegen' ? '#9fc2e0' : '#4a5a68'}"/><rect x="-1.1" y="-.65" width=".4" height=".18" fill="${o.richting === 'tegen' ? '#fff8d6' : '#c1121f'}"/><rect x=".7" y="-.65" width=".4" height=".18" fill="${o.richting === 'tegen' ? '#fff8d6' : '#c1121f'}"/><rect x="-1.27" y="-.35" width="2.54" height=".35" fill="#222"/>`;
      }
      case 'tram': {
        const c = k || '#f2c230';
        if (o.richting === 'links' || o.richting === 'rechts') {
          return `<rect x="-9" y="-3.3" width="18" height="2.9" rx=".4" fill="${c}" stroke="#333" stroke-width=".05"/>${[-7,-4,-1,2,5].map(x=>`<rect x="${x}" y="-2.9" width="2.2" height="1.1" fill="#bcd7f0"/>`).join('')}<path d="M-1 -3.3 L0 -4 L1 -3.3 M0 -4 V-4.4" stroke="#333" stroke-width=".08" fill="none"/><rect x="-9" y="-.5" width="18" height=".3" fill="#333"/>`;
        }
        return `<path d="M-.6 -3.6 L0 -4.2 L.6 -3.6 M0 -4.2 V-4.6" stroke="#333" stroke-width=".08" fill="none"/><rect x="-1.2" y="-3.6" width="2.4" height="3.3" rx=".35" fill="${c}" stroke="#333" stroke-width=".05"/><rect x="-1" y="-3.3" width="2" height="1.3" rx=".1" fill="${o.richting === 'tegen' ? '#9fc2e0' : '#4a5a68'}"/><circle cx="-.75" cy="-.8" r=".14" fill="#fff8d6"/><circle cx=".75" cy="-.8" r=".14" fill="#fff8d6"/><rect x="-1.2" y="-.35" width="2.4" height=".25" fill="#333"/>`;
      }
      case 'fietser': case 'brommer': {
        const c = k || '#2a9d8f';
        if (o.richting === 'links' || o.richting === 'rechts') {
          const fl = o.richting === 'links' ? -1 : 1;
          return `<g transform="scale(${fl} 1)"><g fill="none" stroke="#222" stroke-width=".05"><circle cx="-.55" cy="-.35" r=".34"/><circle cx=".55" cy="-.35" r=".34"/><path d="M-.55 -.35 L-.15 -.8 H.4 L.55 -.35 M-.15 -.8 L0 -.35 M.35 -.95 H.5"/></g><path d="M-.1 -.85 L.05 -1.45" stroke="${c}" stroke-width=".22" stroke-linecap="round"/><path d="M.05 -1.4 L.4 -1.05" stroke="${c}" stroke-width=".1" stroke-linecap="round"/><path d="M-.05 -.85 L.15 -.45 L0 -.2" stroke="#333" stroke-width=".1" fill="none" stroke-linecap="round"/><circle cx=".1" cy="-1.62" r=".13" fill="#f1c27d"/>${o.type === 'brommer' ? '<circle cx=".1" cy="-1.64" r=".16" fill="#333"/>' : ''}</g>`;
        }
        return `<rect x="-.04" y="-.7" width=".08" height=".7" fill="#222"/><path d="M-.28 -1.05 L.28 -1.05" stroke="#222" stroke-width=".05"/><path d="M-.2 -1.55 L.2 -1.55 L.24 -.85 L-.24 -.85 Z" fill="${c}"/><path d="M-.12 -.85 L-.1 -.4 M.12 -.85 L.1 -.4" stroke="#333" stroke-width=".1" stroke-linecap="round"/><circle cx="0" cy="-1.7" r=".14" fill="#f1c27d"/>${o.type === 'brommer' ? '<circle cx="0" cy="-1.72" r=".17" fill="#333"/>' : ''}<rect x="-.07" y="-.4" width=".14" height=".08" fill="#c1121f"/>`;
      }
      case 'voetganger': case 'kind': {
        const s = o.type === 'kind' ? .66 : 1, c = k || (o.type === 'kind' ? '#e63946' : '#6d597a');
        const loop = o.richting === 'links' || o.richting === 'rechts';
        return `<g transform="scale(${(o.richting === 'links' ? -1 : 1) * s} ${s})"><path d="M-.07 -.85 L${loop ? '-.22' : '-.1'} 0 M.07 -.85 L${loop ? '.22' : '.1'} 0" stroke="#2b2d42" stroke-width=".13" stroke-linecap="round"/><path d="M-.2 -1.5 H.2 L.18 -.82 H-.18 Z" fill="${c}"/><path d="M-.2 -1.45 L${loop ? '-.32 -1' : '-.26 -.95'} M.2 -1.45 L${loop ? '.32 -1' : '.26 -.95'}" stroke="${c}" stroke-width=".1" stroke-linecap="round"/><circle cx="0" cy="-1.63" r=".13" fill="#f1c27d"/></g>`;
      }
      case 'motor': {
        const c = k || '#222';
        return `<rect x="-.1" y="-.7" width=".2" height=".7" fill="#222"/><path d="M-.35 -.9 H.35 L.3 -.6 H-.3 Z" fill="${c}"/><path d="M-.22 -1.5 H.22 L.26 -.9 H-.26 Z" fill="#333"/><circle cx="0" cy="-1.68" r=".17" fill="${k || '#e63946'}"/>${o.richting === 'tegen' ? '<circle cx="0" cy="-.72" r=".09" fill="#fff8d6"/>' : '<rect x="-.08" y="-.55" width=".16" height=".08" fill="#c1121f"/>'}`;
      }
      case 'bal': return `<circle cx="0" cy="-.12" r=".12" fill="#fff" stroke="#222" stroke-width=".02"/><path d="M-.05 -.18 l.06 .03 .02 .06 -.06 .02 -.04 -.05 z" fill="#222"/>`;
      case 'hond': return `<path d="M-.35 -.45 H.25 L.38 -.62 L.45 -.55 L.35 -.38 V-.1 M-.35 -.45 V-.08 M-.25 -.45 V-.08 M.2 -.45 V-.08 M-.35 -.42 L-.5 -.55" stroke="${k || '#8d5524'}" stroke-width=".1" fill="none" stroke-linecap="round"/>`;
      case 'pion': return `<path d="M-.18 0 L-.06 -.7 H.06 L.18 0 Z" fill="#ff6b00"/><rect x="-.11" y="-.45" width=".22" height=".08" fill="#fff"/><rect x="-.25" y="-.04" width=".5" height=".04" fill="#333"/>`;
      default: return '';
    }
  }

  function labelTag(sx, sy, tekst) {
    const w = 12 + String(tekst).length * 9;
    return `<g><rect x="${r1(sx - w / 2)}" y="${r1(sy - 30)}" width="${w}" height="24" rx="12" fill="#ffb703" stroke="#10242b" stroke-width="2"/><text x="${r1(sx)}" y="${r1(sy - 13)}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="15" font-weight="700" fill="#10242b">${esc(tekst)}</text></g>`;
  }

  /* ---------- zicht vanuit de bestuurdersstoel ---------- */
  function zicht(s) {
    const id = 'z' + (++uid);
    const weg = s.weg || 'binnen';
    const snelweg = weg === 'snelweg';
    const LW = snelweg ? 3.5 : (weg === 'erf' ? 2.6 : 3.1);
    const n = s.stroken || 1;               // rijstroken in jouw richting
    const m = s.tegen === false || snelweg ? 0 : (s.tegenstroken || 1); // rijstroken voor tegenliggers
    const eigen = s.rijstrook || 1;         // 1 = rechterstrook
    const XR = LW / 2 + (eigen - 1) * LW;   // rechter wegrand
    const XM = XR - n * LW;                 // grens eigen rijbaan/tegenliggers
    const XL = XM - m * LW;                 // linker wegrand
    const nacht = s.tijd === 'nacht', schemer = s.tijd === 'schemer';
    const ZK = s.kruispunt ? (s.kruispunt.z || 16) : null, KW = s.kruispunt ? (s.kruispunt.breedte || 7) : 0;
    const inKruis = (z1, z2) => ZK && z2 > ZK - KW / 2 && z1 < ZK + KW / 2;
    const fp = s.fietspad;                  // 'rechts' | 'beide' | 'strook'
    const FPR = fp === 'rechts' || fp === 'beide', FPL = fp === 'beide';
    const PK = s.parkeerstrook === 'rechts' || s.parkeerstrook === 'beide' || s.parkeerstrook === true, PKL = s.parkeerstrook === 'beide';
    const XRP = XR + (PK ? 2.3 : 0), XLP = XL - (PKL ? 2.3 : 0); // buitenrand parkeerstrook
    const XRB = XRP + (FPR ? 3.6 : 0);       // buitenrand fietspad rechts
    const XLB = XLP - (FPL ? 3.6 : 0);
    const ERF = weg === 'erf';
    const STOEP = weg === 'binnen' || ERF;
    const lucht = nacht ? ['#0b1320', '#1d2b44'] : schemer ? ['#3d4a6b', '#e9a073'] : s.weer === 'regen' ? ['#8a96a3', '#c5ccd3'] : ['#6fb1e8', '#d8ecfa'];
    const gras = nacht ? '#1f2d1d' : snelweg || weg === 'buiten' ? '#7fb35a' : '#86b860';
    const asfalt = nacht ? '#2a2d31' : ERF ? '#9a6a58' : s.weer === 'regen' ? '#4c5157' : '#6b7076';
    const wit = nacht ? '#cfd3d6' : '#f7f7f2';
    let o = `<defs><linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lucht[0]}"/><stop offset="1" stop-color="${lucht[1]}"/></linearGradient>
      <marker id="${id}p" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#ffb703"/></marker></defs>
      <rect width="${W}" height="${Y0 + 1}" fill="url(#${id}l)"/><rect y="${Y0}" width="${W}" height="${H - Y0}" fill="${gras}"/>`;
    // verre horizon: bomenrij / skyline
    if (!snelweg && weg !== 'binnen') o += `<path d="M0 ${Y0} ${Array.from({ length: 41 }, (_, i) => `L${i * 20} ${Y0 - 4 - ((i * 37) % 7)}`).join(' ')} L800 ${Y0} Z" fill="${nacht ? '#121c14' : '#5d8a47'}"/>`;
    const Zn = 2.6;
    // dwarsweg
    if (ZK) {
      o += quad(-140, 140, ZK - KW / 2, ZK + KW / 2, asfalt);
      if (s.kruispunt.fietspaden) { o += quad(-140, XLB - .5, ZK - KW / 2 - 2.4, ZK - KW / 2 - .4, '#b5523b') + quad(XRB + .5, 140, ZK - KW / 2 - 2.4, ZK - KW / 2 - .4, '#b5523b'); }
    }
    // stoep / berm / fietspad
    if (STOEP) { const sc2 = ERF ? asfalt : (nacht ? '#55585c' : '#b9b5ad'); o += quad(XRB, XRB + 2.5, Zn, ZFAR, sc2) + quad(XLB - 2.5, XLB, Zn, ZFAR, sc2); }
    if (PK) o += quad(XR, XRP, Zn, ZFAR, nacht ? '#33363a' : '#7d8187');
    if (PKL) o += quad(XLP, XL, Zn, ZFAR, nacht ? '#33363a' : '#7d8187');
    if (snelweg) { o += quad(XR, XR + 3, Zn, ZFAR, asfalt) + quad(XL - 1.2, XL, Zn, ZFAR, asfalt); }
    if (FPR) o += quad(XRP + .8, XRP + 3.6, Zn, ZFAR, nacht ? '#5a2a22' : '#b5523b') + quad(XRP, XRP + .8, Zn, ZFAR, nacht ? '#2b3a28' : '#9cbf7a');
    if (FPL) o += quad(XLP - 3.6, XLP - .8, Zn, ZFAR, nacht ? '#5a2a22' : '#b5523b') + quad(XLP - .8, XLP, Zn, ZFAR, nacht ? '#2b3a28' : '#9cbf7a');
    if (ZK) { // dwarsweg over stoep en fietspaden heen
      o += quad(-140, XL, ZK - KW / 2, ZK + KW / 2, asfalt) + quad(XR, 140, ZK - KW / 2, ZK + KW / 2, asfalt);
    }
    // hoofdweg
    o += quad(XL, XR, Zn, ZFAR, asfalt);
    if (fp === 'strook') o += quad(XR - 1.5, XR, Zn, ZFAR, nacht ? '#5a2a22' : '#b5523b');
    if (s.tramrails) { const tx = s.tramrails === 'midden' ? XM : 0; [-.72, .72].forEach(d => { o += `<polyline points="${P(tx + d, Zn)} ${P(tx + d, ZFAR)}" stroke="#9aa0a6" stroke-width="2" fill="none"/>`; }); }
    // markeringen
    const lijn = (X, soort, w = .12) => {
      if (!soort || soort === 'geen') return '';
      let r = '';
      const segs = soort === 'onderbroken' ? (snelweg ? [9, 12] : [3, 9]) : soort === 'blok' ? [1, 1] : soort === 'haai' ? null : [1e9, 0];
      const doe = (dx) => {
        if (segs[0] > 1e8) {
          const rng = ZK ? [[Zn, ZK - KW / 2], [ZK + KW / 2, 260]] : [[Zn, 260]];
          rng.forEach(([a, b]) => { r += quad(X + dx - w / 2, X + dx + w / 2, a, b, wit); });
        } else {
          for (let z = Zn + 1; z < 220; z += segs[0] + segs[1]) if (!inKruis(z, z + segs[0])) r += quad(X + dx - w / 2, X + dx + w / 2, z, Math.min(z + segs[0], 220), wit);
        }
      };
      if (soort === 'dubbel') { doe(-.15); doe(.15); } else if (soort === 'blok') { for (let z = Zn + 1; z < 220; z += 2) if (!inKruis(z, z + 1)) r += quad(X - .2, X + .2, z, z + 1, wit); } else doe(0);
      return r;
    };
    const midden = s.midden ?? (m ? (weg === 'erf' ? 'geen' : 'onderbroken') : 'geen');
    if (m) o += lijn(XM, midden);
    for (let i = 1; i < n; i++) o += lijn(XR - i * LW, s.strookLijn || 'onderbroken');
    if (snelweg) { o += lijn(XR, s.spitsstrook ? 'blok' : 'doorgetrokken', .2) + lijn(XL, 'doorgetrokken', .15); }
    else if (weg === 'buiten' && !FPR) { o += lijn(XR - .2, 'onderbroken', .1); }
    if (fp === 'strook') o += lijn(XR - 1.5, 'onderbroken', .12);
    // haaientanden / stopstreep / zebra
    if (ZK && s.kruispunt.haaientanden) { // iets overdreven groot getekend zodat ze goed zichtbaar zijn
      const zt = ZK - KW / 2 - .3;
      for (let x = XM + .2; x < XR - .5; x += 1.15) o += `<polygon points="${P(x, zt)} ${P(x + .85, zt)} ${P(x + .425, zt - 2.2)}" fill="${wit}"/>`;
    }
    if (ZK && s.kruispunt.stopstreep) o += quad(XM, XR, ZK - KW / 2 - .8, ZK - KW / 2 - .5, wit);
    if (ZK && s.kruispunt.haaientandenZij) { // haaientanden op de zijweg (zichtbaar als lijn langs de kruising)
      for (let z = ZK - KW / 2 + .3; z < ZK + KW / 2 - .6; z += 1.15) { o += `<polygon points="${P(XR + 2.4, z)} ${P(XR + 2.4, z + .85)} ${P(XR + .3, z + .425)}" fill="${wit}"/><polygon points="${P(XL - 2.4, z)} ${P(XL - 2.4, z + .85)} ${P(XL - .3, z + .425)}" fill="${wit}"/>`; }
    }
    const zebraZ = s.zebra ?? (ZK && s.kruispunt.zebra ? ZK - KW / 2 - 3.5 : null);
    if (zebraZ) for (let x = XL + .2; x < XR - .1; x += 1) o += quad(x, x + .5, zebraZ, zebraZ + 3, wit);
    if (s.drempel) o += quad(XL, XR, s.drempel, s.drempel + 1.2, '#9a9fa5') + [0, 1].map(i => quad(XL + .3 + i * (XR - XL) / 2, XL + .9 + i * (XR - XL) / 2, s.drempel, s.drempel + 1.2, wit)).join('');
    if (s.pijlWeg) { const pz = s.pijlWeg.z || 9; o += `<polygon points="${P(-.1, pz)} ${P(.1, pz)} ${P(.1, pz + 3)} ${P(.35, pz + 3)} ${P(0, pz + 4.6)} ${P(-.35, pz + 3)} ${P(-.1, pz + 3)}" fill="${wit}"/>`; }

    // decor (van ver naar dichtbij)
    const decor = [];
    if (weg === 'binnen' || weg === 'erf') {
      const kl = ['#b5523b', '#a4472f', '#c0673f', '#8e3b2b', '#c9a27e'];
      [[XRB + 3, 1], [XLB - 3, -1]].forEach(([X, kant]) => {
        for (let z = 6, i = 0; z < 170; z += 11, i++) {
          const z2 = z + 10;
          if (ZK && z2 > ZK - KW / 2 - 1 && z < ZK + KW / 2 + 1) continue;
          const hgt = 6 + ((i * 3 + (kant > 0 ? 1 : 2)) % 3) * 1.5, c = kl[(i + (kant > 0 ? 0 : 2)) % kl.length];
          let g = wand(X, z, z2, 0, hgt, nacht ? '#3a2a26' : c) + wand(X, z, z2, hgt, hgt + 1.6, nacht ? '#1f1b1b' : '#5a3d35');
          for (const wy of [1.2, 3.8]) for (let wz = z + 1.5; wz < z2 - 1; wz += 3) g += wand(X - kant * .01, wz, wz + 1.3, wy, wy + 1.4, nacht ? (i % 2 ? '#f5d98b' : '#2a3440') : '#d7e6f2', 'stroke="#fff" stroke-width=".6"');
          decor.push([z, g]);
        }
      });
    } else if (!snelweg) {
      [[XRB + 4, 1], [XLB - 5, -1]].forEach(([X, kant]) => {
        for (let z = 10 + (kant > 0 ? 0 : 7); z < 260; z += 16) {
          if (ZK && Math.abs(z - ZK) < KW) continue;
          const sc = F / z, x = px(X, z), y = py(z);
          decor.push([z, `<rect x="${r1(x - .15 * sc)}" y="${r1(y - 2.5 * sc)}" width="${r1(.3 * sc)}" height="${r1(2.5 * sc)}" fill="#5b3a29"/><circle cx="${r1(x)}" cy="${r1(y - 3.6 * sc)}" r="${r1(1.7 * sc)}" fill="${nacht ? '#14221a' : '#4f8a3c'}"/>`]);
        }
      });
    } else {
      // vangrail + portaal
      o += `<polyline points="${P(XL - 1.3, Zn, .7)} ${P(XL - 1.3, ZFAR, .7)}" stroke="#c9ced3" stroke-width="3" fill="none"/>`;
      if (s.portaal) {
        const zp = s.portaal.z || 45, sc = F / zp;
        let g = wand(XL - 1.5, zp, zp + .3, 0, 6.8, '#9aa0a6') + wand(XR + 3.2, zp, zp + .3, 0, 6.8, '#9aa0a6') + front(XL - 1.5, XR + 3.2, zp, 6.2, 6.8, '#9aa0a6');
        (s.portaal.borden || []).forEach((b, i) => {
          const X = XR - LW / 2 - i * LW, size = 1.6;
          const x = px(X, zp), y = py(zp, 5.6);
          g += `<rect x="${r1(x - size * sc / 2 - 2)}" y="${r1(y - size * sc / 2 - 2)}" width="${r1(size * sc + 4)}" height="${r1(size * sc + 4)}" fill="#111"/>` + kruisBord(b, x, y, size * sc);
        });
        decor.push([zp, g]);
      }
    }
    // borden langs de weg
    (s.borden || []).forEach(b => {
      const z = b.z || 18, links = b.kant === 'links';
      const X = links ? XLB - (STOEP ? 1.2 : .9) : XRB + (STOEP ? 1.2 : snelweg ? 3.8 : .9);
      const sc = F / z, x = px(X, z), size = (b.groot ? 2 : 1.5) * sc;
      const yTop = py(z, 3.2), yGround = py(z);
      let g = `<rect x="${r1(x - .04 * sc)}" y="${r1(yTop)}" width="${r1(Math.max(1.5, .08 * sc))}" height="${r1(yGround - yTop)}" fill="#8a8f94"/>`;
      g += nestBord(b.code, b.waarde, x - size / 2, yTop - size * .15 - size / 2, size);
      if (b.onder) { const w = size * 1.1, hh = size * .38; g += `<rect x="${r1(x - w / 2)}" y="${r1(yTop + size * .4)}" width="${r1(w)}" height="${r1(hh)}" fill="#fff" stroke="#222" stroke-width="1"/><text x="${r1(x)}" y="${r1(yTop + size * .4 + hh * .72)}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="${r1(hh * .62)}" fill="#111">${esc(b.onder)}</text>`; }
      decor.push([z, g]);
    });
    // verkeerslichten
    (s.lichten || (s.licht ? [{ kleur: s.licht, z: ZK ? ZK - KW / 2 - 1 : 22 }] : [])).forEach(l => {
      const z = l.z || 22, links = l.kant === 'links';
      const X = links ? XL - .8 : XR + .8, sc = F / z, x = px(X, z), yG = py(z), yT = py(z, 3.4);
      const hw = .42 * sc, hh = 1.15 * sc, aan = (c) => l.kleur === c || (c === 'geel' && l.kleur === 'geel-knipper');
      const lamp = (c, i, kleur) => `<circle cx="${r1(x)}" cy="${r1(yT + hh * (.2 + i * .3))}" r="${r1(hw * .36)}" fill="${aan(c) ? kleur : '#333'}" ${aan(c) ? `stroke="${kleur}" stroke-width="${r1(hw * .15)}" stroke-opacity=".45"` : ''}/>`;
      decor.push([z, `<rect x="${r1(x - .05 * sc)}" y="${r1(yT)}" width="${r1(Math.max(1.5, .1 * sc))}" height="${r1(yG - yT)}" fill="#55595e"/><rect x="${r1(x - hw / 2)}" y="${r1(yT)}" width="${r1(hw)}" height="${r1(hh)}" rx="${r1(hw * .2)}" fill="#1a1a1a"/>${lamp('rood', 0, '#ff3b30')}${lamp('geel', 1, '#ffcc00')}${lamp('groen', 2, '#34c759')}`]);
    });
    // weggebruikers
    const posX = (o2) => {
      if (typeof o2.x === 'number') return o2.x;
      const t = { rijstrook: 0, links: -LW, rechts: LW, tegen: XM - LW / 2, parkeerstrook: XR + 1.15, 'parkeerstrook-links': XL - 1.15, fietspad: XRP + 2.2, fietsstrook: XR - .75, stoep: XRB + 1.2, 'stoep-links': XLB - 1.2, 'fietspad-links': XLP - 2.2, berm: XRB + 1.5, vluchtstrook: XR + 1.5, midden: XM }[o2.x || 'rijstrook'];
      return t ?? 0;
    };
    (s.objecten || []).forEach((ob, i) => {
      const z = ob.z || 20, X = posX(ob), sc = F / z, x = px(X, z), y = py(z);
      const kleur = ob.kleur || (ob.type === 'auto' ? KLEUREN[i % KLEUREN.length] : null);
      let g = `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(sc * 100) / 100})">${sprite(ob, kleur)}</g>`;
      if (ob.label) { const hgt = { vrachtwagen: 3.8, bus: 3.1, tram: 4.4, auto: 1.45, fietser: 1.85, brommer: 1.85, voetganger: 1.8, kind: 1.2, motor: 1.85 }[ob.type] || 1; g += labelTag(x, y - hgt * sc - 4, ob.label); }
      decor.push([z - .01, g]);
    });
    decor.sort((a, b) => b[0] - a[0]).forEach(d => { o += d[1]; });
    // jouw route
    if (s.route) {
      const zs = ZK || 26, pts = [[0, 4], [0, zs - 3]];
      if (s.route === 'links') pts.push([0, zs - .5], [-3, zs + .8], [-14, zs + 1]);
      else if (s.route === 'rechts') pts.push([.4, zs - 2], [3.5, zs - 1.2], [12, zs - 1.2]);
      else pts.push([0, zs + 12]);
      o += `<polyline points="${pts.map(([X, Z]) => P(X, Z)).join(' ')}" fill="none" stroke="#ffb703" stroke-width="6" stroke-linejoin="round" stroke-dasharray="14 9" opacity=".9" marker-end="url(#${id}p)"/>`;
    }
    // weer
    if (s.weer === 'regen') o += `<g stroke="#dfe8f0" stroke-width="1.2" opacity=".55">${Array.from({ length: 90 }, (_, i) => { const x = (i * 97) % W, y = (i * 53) % 400; return `<line x1="${x}" y1="${y}" x2="${x - 6}" y2="${y + 18}"/>`; }).join('')}</g>`;
    if (s.weer === 'mist') o += `<rect width="${W}" height="${H}" fill="#dfe3e6" opacity=".62"/>`;
    if (nacht && s.koplampen !== false) o += `<polygon points="${P(-2.2, 3)} ${P(2.2, 3)} ${P(s.grootlicht ? 7 : 4, s.grootlicht ? 120 : 45)} ${P(s.grootlicht ? -7 : -4, s.grootlicht ? 120 : 45)}" fill="#fff6c8" opacity="${s.grootlicht ? .22 : .16}"/>`;
    // dashboard + binnenspiegel
    if (s.dashboard !== false) {
      o += `<path d="M0 ${H} V402 Q200 386 400 384 Q600 386 800 402 V${H} Z" fill="#1d1f22"/><path d="M0 402 Q200 386 400 384 Q600 386 800 402" stroke="#3a3d42" stroke-width="3" fill="none"/>`;
      o += `<path d="M120 ${H} A140 120 0 0 1 400 ${H}" fill="none" stroke="#2c2f33" stroke-width="22"/><path d="M120 ${H} A140 120 0 0 1 400 ${H}" fill="none" stroke="#45494f" stroke-width="3"/>`;
      if (s.snelheid != null) o += `<rect x="232" y="404" width="56" height="30" rx="6" fill="#0d1014" stroke="#45494f"/><text x="260" y="425" text-anchor="middle" font-family="Arial" font-weight="700" font-size="17" fill="#7ee3ff">${esc(s.snelheid)}</text><text x="260" y="444" text-anchor="middle" font-family="Arial" font-size="8" fill="#9aa">km/h</text>`;
      if (s.spiegel !== false) o += `<rect x="330" y="4" width="140" height="34" rx="12" fill="#1d1f22"/><rect x="336" y="9" width="128" height="24" rx="9" fill="${nacht ? '#1c2533' : '#a9c6de'}"/>${s.spiegelAuto ? '<rect x="388" y="15" width="24" height="13" rx="3" fill="#3a86ff"/><rect x="391" y="17" width="18" height="5" fill="#bcd7f0"/>' : ''}`;
    }
    return `<svg class="beeld zicht" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(s.alt || 'Verkeerssituatie vanuit de bestuurdersstoel')}">${o}</svg>`;
  }
  function nestBord(code, waarde, x, y, size) {
    const svg = window.bordSVG ? window.bordSVG(code, waarde) : '';
    return svg.replace('<svg class="bord"', `<svg x="${r1(x)}" y="${r1(y)}" width="${r1(size)}" height="${r1(size)}"`);
  }
  function kruisBord(b, x, y, size) { // matrixbord boven de rijstrook
    const t = typeof b === 'object' ? b : { tekst: b };
    if (t.kruis) return `<g stroke="#ff3b30" stroke-width="${r1(size * .12)}" stroke-linecap="round"><line x1="${r1(x - size * .3)}" y1="${r1(y - size * .3)}" x2="${r1(x + size * .3)}" y2="${r1(y + size * .3)}"/><line x1="${r1(x + size * .3)}" y1="${r1(y - size * .3)}" x2="${r1(x - size * .3)}" y2="${r1(y + size * .3)}"/></g>`;
    if (t.pijl) return `<path d="M${r1(x - size * .3)} ${r1(y - size * .3)} L${r1(x + size * .25)} ${r1(y + size * .25)} M${r1(x + size * .25)} ${r1(y - size * .05)} V${r1(y + size * .25)} H${r1(x - size * .05)}" stroke="#fff" stroke-width="${r1(size * .1)}" fill="none" ${t.pijl === 'links' ? `transform="translate(${r1(2 * x)} 0) scale(-1 1)"` : ''}/>`;
    return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(size * .42)}" fill="none" stroke="#ff3b30" stroke-width="${r1(size * .07)}"/><text x="${r1(x)}" y="${r1(y + size * .14)}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="${r1(size * .38)}" fill="#fff">${esc(t.tekst)}</text>`;
  }

  /* ---------- plattegrond (rechte weg van bovenaf) ---------- */
  function plattegrond(s) {
    const L = s.lengte || 60, PXM = W / L;
    const stroken = s.stroken || [{ type: 'stoep' }, { type: 'rijstrook', richting: 'links' }, { type: 'rijstrook', richting: 'rechts' }, { type: 'stoep' }];
    const hoogte = { stoep: 2, fietspad: 2, rijstrook: 3.2, vluchtstrook: 3, spitsstrook: 3.2, busbaan: 3.2, parkeerstrook: 2.4, berm: 2.5, middenberm: 3 };
    const kleur = { stoep: '#c9c4bb', fietspad: '#b5523b', rijstrook: '#6b7076', vluchtstrook: '#6b7076', spitsstrook: '#6b7076', busbaan: '#7a6a64', parkeerstrook: '#7d8187', berm: '#86b860', middenberm: '#86b860' };
    const PXH = 13; // px per meter in de hoogte
    let y = 10, rows = [];
    stroken.forEach(st => { const h = (hoogte[st.type] || 3) * PXH; rows.push({ ...st, y, h }); y += h; });
    const HH = y + 10 + (s.maten && s.maten.some(m => m.strook == null) ? 26 : 0);
    let o = `<rect width="${W}" height="${HH}" fill="#86b860"/>`;
    rows.forEach(r => { o += `<rect x="0" y="${r.y}" width="${W}" height="${r.h}" fill="${kleur[r.type] || '#6b7076'}"/>`; if (r.type === 'busbaan') o += `<text x="${W - 60}" y="${r.y + r.h / 2 + 5}" font-family="Arial" font-weight="700" font-size="14" fill="#fff">BUS</text>`; });
    // lijnen tussen stroken
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1], b = rows[i]; const yy = b.y; const soort = (s.lijnen || [])[i - 1] ?? ((a.type === 'rijstrook' || a.type === 'spitsstrook') && (b.type === 'rijstrook' || b.type === 'spitsstrook') ? 'onderbroken' : (a.type === 'vluchtstrook' || b.type === 'vluchtstrook') ? 'doorgetrokken' : 'geen');
      if (soort === 'onderbroken') for (let x = 0; x < W; x += 12 * PXM) o += `<rect x="${r1(x)}" y="${yy - 1.5}" width="${r1(3 * PXM)}" height="3" fill="#fff"/>`;
      if (soort === 'doorgetrokken') o += `<rect x="0" y="${yy - 1.5}" width="${W}" height="3" fill="#fff"/>`;
      if (soort === 'dubbel') o += `<rect x="0" y="${yy - 4}" width="${W}" height="2.5" fill="#fff"/><rect x="0" y="${yy + 1.5}" width="${W}" height="2.5" fill="#fff"/>`;
      if (soort === 'blok') for (let x = 0; x < W; x += 2 * PXM) o += `<rect x="${r1(x)}" y="${yy - 3}" width="${r1(PXM)}" height="6" fill="#fff"/>`;
      if (soort === 'gele-streep') o += `<rect x="${r1((s.geel?.van ?? 0) * PXM)}" y="${yy - 2}" width="${r1(((s.geel?.tot ?? L) - (s.geel?.van ?? 0)) * PXM)}" height="4" fill="#f5c400"/>`;
      if (soort === 'gele-blok') for (let x = (s.geel?.van ?? 0) * PXM; x < (s.geel?.tot ?? L) * PXM; x += 2 * PXM) o += `<rect x="${r1(x)}" y="${yy - 2}" width="${r1(PXM)}" height="4" fill="#f5c400"/>`;
    }
    if (s.kruising != null) { const kx = s.kruising * PXM, kw = 7 * PXM; o += `<rect x="${r1(kx - kw / 2)}" y="0" width="${r1(kw)}" height="${HH}" fill="#6b7076"/>`; }
    if (s.zebra != null) { const zx = s.zebra * PXM; const rr = rows.filter(r => r.type === 'rijstrook'); if (rr.length) { const y1 = rr[0].y, y2 = rr[rr.length - 1].y + rr[rr.length - 1].h; for (let yy = y1 + 3; yy < y2 - 4; yy += 14) o += `<rect x="${r1(zx)}" y="${yy}" width="${r1(3 * PXM)}" height="8" fill="#fff"/>`; } }
    // voertuigen
    (s.objecten || []).forEach((ob, i) => {
      const r = rows[ob.strook ?? 1] || rows[0];
      const len = { auto: 4.4, vrachtwagen: 10, bus: 12, fietser: 1.8, brommer: 1.8, voetganger: .6, tram: 20, motor: 2.2 }[ob.type || 'auto'] || 4.4;
      const br = { auto: 1.8, vrachtwagen: 2.5, bus: 2.5, fietser: .6, brommer: .7, voetganger: .6, tram: 2.4, motor: .8 }[ob.type || 'auto'] || 1.8;
      const x = ob.x * PXM, w = len * PXM, h = Math.min(r.h - 4, br * PXH), yy = r.y + (r.h - h) / 2;
      const c = ob.kleur || KLEUREN[i % KLEUREN.length];
      const naarLinks = ob.richting === 'links';
      if (ob.type === 'voetganger') o += `<circle cx="${r1(x)}" cy="${r1(r.y + r.h / 2)}" r="5" fill="${c}" stroke="#222"/>`;
      else {
        o += `<rect x="${r1(x - w / 2)}" y="${r1(yy)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(Math.min(6, h / 3))}" fill="${c}" stroke="#1b1b1b" stroke-width="1.2"/>`;
        if (ob.type === 'auto' || !ob.type) o += `<rect x="${r1(naarLinks ? x - w * .28 : x + w * .08)}" y="${r1(yy + h * .15)}" width="${r1(w * .2)}" height="${r1(h * .7)}" rx="2" fill="#d8ecff"/>`;
        o += `<path d="M${r1(naarLinks ? x - w / 2 - 2 : x + w / 2 + 2)} ${r1(yy + h / 2)} l${naarLinks ? -7 : 7} 0" stroke="#ffb703" stroke-width="3" marker-end="none"/>`;
      }
      if (ob.label) o += labelTag(x, yy + 2, ob.label);
    });
    // maten
    (s.maten || []).forEach(mt => {
      const x1 = mt.van * PXM, x2 = mt.tot * PXM;
      const yy = mt.strook != null ? rows[mt.strook].y + rows[mt.strook].h / 2 : HH - 14;
      o += `<g stroke="#10242b" stroke-width="2"><line x1="${r1(x1)}" y1="${yy}" x2="${r1(x2)}" y2="${yy}"/><line x1="${r1(x1)}" y1="${yy - 7}" x2="${r1(x1)}" y2="${yy + 7}"/><line x1="${r1(x2)}" y1="${yy - 7}" x2="${r1(x2)}" y2="${yy + 7}"/></g>
        <rect x="${r1((x1 + x2) / 2 - 30)}" y="${yy - 11}" width="60" height="22" rx="11" fill="#fff" stroke="#10242b" stroke-width="1.5"/><text x="${r1((x1 + x2) / 2)}" y="${yy + 5}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="13" fill="#10242b">${esc(mt.tekst)}</text>`;
    });
    (s.borden || []).forEach(b => { const x = b.x * PXM; const yy = b.kant === 'boven' ? 2 : HH - 46; o += nestBord(b.code, b.waarde, x - 20, yy, 40); });
    return `<svg class="beeld plat" viewBox="0 0 ${W} ${HH}" role="img" aria-label="${esc(s.alt || 'Weg van bovenaf gezien')}">${o}</svg>`;
  }

  /* ---------- rij borden ---------- */
  function borden(s) {
    const items = s.items || [];
    return `<div class="bordrij">${items.map(b => {
      const t = b.tekst !== undefined ? b.tekst : (window.bordNaam ? window.bordNaam(b.code, b.waarde).replace(/^Bord [^:]+: /, '') : '');
      const cap = t ? `<figcaption><b>${esc(b.code)}</b> ${esc(t)}</figcaption>` : '';
      return `<figure><div class="bordbox">${window.bordSVG(b.code, b.waarde)}</div>${cap}</figure>`;
    }).join('')}</div>`;
  }

  /* ---------- verkeerslichten ---------- */
  function lichten(s) {
    const items = s.items || [];
    return `<div class="bordrij">${items.map(l => {
      const k = l.kleur, soort = l.soort || 'auto';
      const kop = (c, i, kleur) => {
        const aan = k === c || (k === 'geel-knipper' && c === 'geel') || (k === 'rood-knipper' && c === 'rood');
        let sym = '';
        if (aan && soort === 'fiets') sym = `<g transform="translate(30 ${22 + i * 34}) scale(.42)" fill="none" stroke="#111" stroke-width="5"><circle cx="-11" cy="7" r="7.5"/><circle cx="11" cy="7" r="7.5"/><path d="M-11 7 L-3 -6 H8 L11 7"/></g>`;
        if (aan && soort === 'pijl') sym = `<path d="M${l.pijl === 'links' ? '38 ' + (22 + i * 34) + ' H22 M27 ' + (16 + i * 34) + ' L21 ' + (22 + i * 34) + ' L27 ' + (28 + i * 34) : l.pijl === 'rechts' ? '22 ' + (22 + i * 34) + ' H38 M33 ' + (16 + i * 34) + ' L39 ' + (22 + i * 34) + ' L33 ' + (28 + i * 34) : '30 ' + (31 + i * 34) + ' V14 M24 ' + (19 + i * 34) + ' L30 ' + (13 + i * 34) + ' L36 ' + (19 + i * 34)}" stroke="#111" stroke-width="4" fill="none"/>`;
        return `<circle cx="30" cy="${22 + i * 34}" r="13" fill="${aan ? kleur : '#2b2b2b'}"/>${sym}`;
      };
      const kast = soort === 'tram'
        ? `<rect x="6" y="4" width="48" height="92" rx="8" fill="#1a1a1a"/>${[['─', 22], ['│', 50], ['/', 78]].map(([t, cy], i) => `<circle cx="30" cy="${cy}" r="12" fill="${l.stand === i ? '#fff' : '#2b2b2b'}"/>`).join('')}<rect x="20" y="20" width="20" height="4" fill="#1a1a1a" opacity="${l.stand === 0 ? 1 : 0}"/><rect x="28" y="40" width="4" height="20" fill="#1a1a1a" opacity="${l.stand === 1 ? 1 : 0}"/>`
        : soort === 'kruis'
          ? `<rect x="6" y="4" width="48" height="58" rx="8" fill="#1a1a1a"/><circle cx="30" cy="33" r="20" fill="#2b2b2b"/><g stroke="${k === 'rood' ? '#ff3b30' : '#555'}" stroke-width="7" stroke-linecap="round"><line x1="19" y1="22" x2="41" y2="44"/><line x1="41" y1="22" x2="19" y2="44"/></g>`
          : `<rect x="6" y="4" width="48" height="106" rx="9" fill="#1a1a1a"/>${kop('rood', 0, '#ff3b30')}${kop('geel', 1, '#ffcc00')}${kop('groen', 2, '#34c759')}`;
      const hgt = soort === 'kruis' ? 66 : 114;
      return `<figure><div class="bordbox"><svg viewBox="0 0 60 ${hgt}" style="height:110px;width:auto">${kast}</svg></div><figcaption>${esc(l.tekst || '')}</figcaption></figure>`;
    }).join('')}</div>`;
  }

  /* ---------- controlelampjes ---------- */
  const SYM = {
    dimlicht: ['#2fb34a', 'Dimlicht', '<path d="M30 14 Q16 14 16 30 Q16 46 30 46 Z" fill="currentColor"/><path d="M36 18 L52 22 M36 26 L52 30 M36 34 L52 38 M36 42 L52 46" stroke="currentColor" stroke-width="4"/>'],
    grootlicht: ['#2a6fdb', 'Grootlicht', '<path d="M30 14 Q16 14 16 30 Q16 46 30 46 Z" fill="currentColor"/><path d="M36 18 H54 M36 26 H54 M36 34 H54 M36 42 H54" stroke="currentColor" stroke-width="4"/>'],
    stadslicht: ['#2fb34a', 'Stadslicht / parkeerlicht', '<path d="M22 18 Q12 30 22 42 M10 18 Q0 30 10 42 M38 18 Q48 30 38 42 M50 18 Q60 30 50 42" stroke="currentColor" stroke-width="4" fill="none"/><circle cx="30" cy="30" r="5" fill="currentColor"/>'],
    mistvoor: ['#2fb34a', 'Mistlicht voor', '<path d="M24 14 Q10 14 10 30 Q10 46 24 46 Z" fill="currentColor"/><path d="M30 18 L46 22 M30 30 L46 30 M30 42 L46 38" stroke="currentColor" stroke-width="4"/><path d="M38 12 Q34 30 38 48" stroke="currentColor" stroke-width="3" fill="none"/>'],
    mistachter: ['#f39c12', 'Mistachterlicht', '<path d="M36 14 Q50 14 50 30 Q50 46 36 46 Z" fill="currentColor"/><path d="M30 20 H12 M30 30 H12 M30 40 H12" stroke="currentColor" stroke-width="4"/><path d="M22 12 Q26 30 22 48" stroke="currentColor" stroke-width="3" fill="none"/>'],
    alarm: ['#e74c3c', 'Alarmlichten (gevarendriehoek)', '<path d="M30 8 L54 50 H6 Z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/><path d="M30 22 L42 44 H18 Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>'],
    richting: ['#2fb34a', 'Richtingaanwijzer', '<path d="M6 30 L20 18 V26 H28 V34 H20 V42 Z M54 30 L40 18 V26 H32 V34 H40 V42 Z" fill="currentColor"/>'],
    rem: ['#e74c3c', 'Remsysteem / handrem', '<circle cx="30" cy="30" r="14" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 16 Q4 30 12 44 M48 16 Q56 30 48 44" stroke="currentColor" stroke-width="4" fill="none"/><path d="M30 21 V32 M30 37 V39" stroke="currentColor" stroke-width="4"/>'],
    olie: ['#e74c3c', 'Oliedruk', '<path d="M8 36 H40 L52 26 L56 30 L44 42 H8 Z" fill="currentColor"/><path d="M14 36 V28 H30 V36 M22 28 V22 H16 M50 36 q2 6 0 8" stroke="currentColor" stroke-width="3" fill="none"/>'],
    motor: ['#f39c12', 'Motorstoring', '<path d="M12 22 H40 L46 28 H52 V40 H46 L40 46 H18 L12 40 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M22 22 V16 H34 V22 M6 30 V38" stroke="currentColor" stroke-width="4"/>'],
    accu: ['#e74c3c', 'Accu / dynamo', '<rect x="8" y="18" width="44" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="4"/><path d="M16 18 V12 H22 V18 M38 18 V12 H44 V18 M16 32 H24 M38 28 V36 M34 32 H42" stroke="currentColor" stroke-width="4"/>'],
    temperatuur: ['#e74c3c', 'Koelvloeistoftemperatuur', '<path d="M30 8 V36" stroke="currentColor" stroke-width="5"/><circle cx="30" cy="40" r="6" fill="currentColor"/><path d="M30 14 H38 M30 22 H38 M30 30 H38 M8 50 q6 -4 11 0 t11 0 t11 0 t11 0" stroke="currentColor" stroke-width="3" fill="none"/>'],
    gordel: ['#e74c3c', 'Gordel niet om', '<circle cx="30" cy="12" r="6" fill="currentColor"/><path d="M18 52 V30 Q18 22 30 22 Q42 22 42 30 V52" fill="currentColor"/><path d="M20 24 L42 48" stroke="#fff" stroke-width="4"/>'],
    bandenspanning: ['#f39c12', 'Bandenspanning te laag', '<path d="M14 18 Q8 30 14 46 H46 Q52 30 46 18" fill="none" stroke="currentColor" stroke-width="4"/><path d="M30 24 V36 M30 41 V43" stroke="currentColor" stroke-width="4"/>'],
    abs: ['#f39c12', 'ABS-storing', '<circle cx="30" cy="30" r="14" fill="none" stroke="currentColor" stroke-width="4"/><text x="30" y="35" text-anchor="middle" font-family="Arial" font-weight="700" font-size="12" fill="currentColor">ABS</text>'],
  };
  function symbolen(s) {
    return `<div class="bordrij">${(s.items || []).map(it => { const k = typeof it === 'string' ? it : it.code; const d = SYM[k]; if (!d) return ''; return `<figure><div class="bordbox"><svg viewBox="0 0 60 60" style="width:72px;height:72px;color:${d[0]};background:#14171a;border-radius:14px;padding:6px">${d[2]}</svg></div><figcaption>${esc((typeof it === 'object' && it.tekst) || d[1])}</figcaption></figure>`; }).join('')}</div>`;
  }

  window.beeldSVG = function (spec) {
    if (!spec) return '';
    try {
      switch (spec.type) {
        case 'zicht': return zicht(spec);
        case 'boven': return window.sceneSVG ? window.sceneSVG(spec) : '';
        case 'plattegrond': return plattegrond(spec);
        case 'borden': return borden(spec);
        case 'bord': return borden({ items: [spec] });
        case 'lichten': return lichten(spec);
        case 'symbolen': return symbolen(spec);
        default: return '';
      }
    } catch (e) { console.error('beeld', e, spec); return ''; }
  };
  window.BEELD_TYPES = ['zicht', 'boven', 'plattegrond', 'borden', 'bord', 'lichten', 'symbolen'];
  window.BEELD_SYMBOLEN = Object.keys(SYM);
})();
