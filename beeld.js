/* RijRijp – tekenmodule voor theorie-plaatjes (eigen SVG, clean-room, CBR-stijl).
   beeldSVG(spec) met spec.type:
   - 'zicht'      : verkeerssituatie vanuit de bestuurdersstoel (met cockpit, schaduwen en diepte)
   - 'boven'      : kruispunt van bovenaf (zie scenes.js)
   - 'plattegrond': rechte weg van bovenaf met rijstroken, voertuigen en maten
   - 'borden'     : rij verkeersborden met onderschrift
   - 'lichten'    : verkeerslichten in verschillende standen
   - 'symbolen'   : controlelampjes / verlichtingssymbolen (dashboardstijl) */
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

  /* ---------- kleur-helpers ---------- */
  function tint(hex, pct) {
    if (!hex || hex[0] !== '#' || (hex.length !== 7 && hex.length !== 4)) return hex || '#4a6fa5';
    const h = hex.length === 4 ? '#' + hex[1]+hex[1]+hex[2]+hex[2]+hex[3]+hex[3] : hex;
    const n = parseInt(h.slice(1), 16);
    const ch = (s) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) + pct)));
    return '#' + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1);
  }

  /* ---------- sprites (in meters, oorsprong = midden op de grond, y omhoog negatief) ---------- */
  const KLEUREN = ['#2b6cb0', '#64748b', '#d97706', '#0f766e', '#e2e8f0', '#334155', '#c2410c', '#6d28d9'];
  function sprite(o, kleur) {
    const k = kleur || o.kleur;
    switch (o.type) {
      case 'auto': {
        const c = k || '#2b6cb0', cD = tint(c, -32), cL = tint(c, 26);
        if (o.richting === 'links' || o.richting === 'rechts') {
          const fl = o.richting === 'links' ? -1 : 1;
          return `<ellipse cx="0" cy=".02" rx="2.35" ry=".18" fill="rgba(15,23,42,.34)"/>
            <g transform="scale(${fl} 1)">
              <path d="M-2.25 -.36 L-2.18 -.88 Q-2.12 -1.04 -1.88 -1.06 L-1.22 -1.08 L-.72 -1.52 Q-.6 -1.58 -.35 -1.58 H.72 Q.98 -1.58 1.15 -1.44 L1.62 -1.04 L2.12 -.96 Q2.28 -.9 2.28 -.72 V-.36 Q2.28 -.26 2.12 -.26 H-2.12 Q-2.25 -.26 -2.25 -.36 Z" fill="${c}" stroke="${cD}" stroke-width=".035"/>
              <path d="M-2.2 -.54 H2.22 V-.36 Q2.22 -.28 2.1 -.28 H-2.1 Q-2.2 -.28 -2.2 -.36 Z" fill="${cD}" opacity=".45"/>
              <path d="M-.66 -1.48 H.02 V-1.06 H-1.08 Z" fill="#8fb8de" stroke="#2c3e50" stroke-width=".025"/>
              <path d="M.12 -1.48 H.74 Q.92 -1.48 1.04 -1.36 L1.42 -1.06 H.12 Z" fill="#a8cceb" stroke="#2c3e50" stroke-width=".025"/>
              <path d="M.22 -1.44 H.52 L.34 -1.1 H.16 Z" fill="#fff" opacity=".28"/>
              <line x1="-1.1" y1="-.92" x2="1.35" y2="-.92" stroke="${cL}" stroke-width=".03" opacity=".6"/>
              <rect x=".95" y="-1.04" width=".16" height=".1" rx=".04" fill="${cD}"/>
              <rect x="2.04" y="-.84" width=".22" height=".16" rx=".04" fill="#fff3b0"/>
              <rect x="-2.24" y="-.84" width=".18" height=".18" rx=".04" fill="#dc2626"/>
              <circle cx="-1.35" cy="-.32" r=".36" fill="#1e293b"/><circle cx="-1.35" cy="-.32" r=".2" fill="#cbd5e1"/><circle cx="-1.35" cy="-.32" r=".08" fill="#475569"/>
              <circle cx="1.35" cy="-.32" r=".36" fill="#1e293b"/><circle cx="1.35" cy="-.32" r=".2" fill="#cbd5e1"/><circle cx="1.35" cy="-.32" r=".08" fill="#475569"/>
            </g>`;
        }
        const tegen = o.richting === 'tegen';
        return `<ellipse cx="0" cy=".03" rx="1.15" ry=".14" fill="rgba(15,23,42,.38)"/>
          <rect x="-.9" y="-.24" width=".28" height=".24" rx=".05" fill="#111827"/>
          <rect x=".62" y="-.24" width=".28" height=".24" rx=".05" fill="#111827"/>
          <path d="M-.96 -.24 Q-.98 -.78 -.88 -.86 L-.7 -1.4 Q-.64 -1.52 -.46 -1.52 H.46 Q.64 -1.52 .7 -1.4 L.88 -.86 Q.98 -.78 .96 -.24 Z" fill="${c}" stroke="${cD}" stroke-width=".03"/>
          <rect x="-.94" y="-.42" width="1.88" height=".2" rx=".05" fill="${cD}" opacity=".55"/>
          <rect x="-1.06" y="-.94" width=".2" height=".11" rx=".04" fill="${cD}"/><rect x=".86" y="-.94" width=".2" height=".11" rx=".04" fill="${cD}"/>
          <path d="M-.74 -.88 L-.6 -1.4 Q-.56 -1.46 -.44 -1.46 H.44 Q.56 -1.46 .6 -1.4 L.74 -.88 Z" fill="${tegen ? '#8fb8de' : '#3b4a59'}" stroke="#1e293b" stroke-width=".025"/>
          <path d="M-.52 -1.42 H-.15 L-.38 -.92 H-.66 Z" fill="#fff" opacity="${tegen ? .28 : .14}"/>
          <rect x="-.27" y="-.52" width=".54" height=".14" rx=".02" fill="#f5c400" stroke="#333" stroke-width=".015"/><rect x="-.27" y="-.52" width=".07" height=".14" fill="#1d4ed8"/>
          ${tegen
            ? '<rect x="-.86" y="-.68" width=".36" height=".15" rx=".05" fill="#fffbeb" stroke="#e2e8f0" stroke-width=".02"/><rect x=".5" y="-.68" width=".36" height=".15" rx=".05" fill="#fffbeb" stroke="#e2e8f0" stroke-width=".02"/><rect x="-.38" y="-.66" width=".76" height=".12" rx=".03" fill="#1e293b"/>'
            : `<rect x="-.88" y="-.72" width=".34" height=".16" rx=".04" fill="${o.remlicht ? '#ff2a2a' : '#b91c1c'}"/><rect x=".54" y="-.72" width=".34" height=".16" rx=".04" fill="${o.remlicht ? '#ff2a2a' : '#b91c1c'}"/>
               ${o.remlicht ? '<ellipse cx="-.71" cy="-.64" rx=".3" ry=".18" fill="#ff3b30" opacity=".45"/><ellipse cx=".71" cy="-.64" rx=".3" ry=".18" fill="#ff3b30" opacity=".45"/><rect x="-.2" y="-1.42" width=".4" height=".06" rx=".02" fill="#ff2a2a"/>' : ''}`}
          ${o.knipper ? `<circle cx="${o.knipper === 'links' ? -.86 : .86}" cy="-.64" r=".17" fill="#fbbf24" opacity=".95"/><circle cx="${o.knipper === 'links' ? -.86 : .86}" cy="-.64" r=".28" fill="#fbbf24" opacity=".35"/>` : ''}`;
      }
      case 'vrachtwagen': {
        const c = k || '#f1f5f9', cD = tint(c, -26);
        if (o.richting === 'links' || o.richting === 'rechts') {
          const fl = o.richting === 'links' ? -1 : 1;
          return `<ellipse cx="-.5" cy=".04" rx="6.2" ry=".24" fill="rgba(15,23,42,.32)"/>
            <g transform="scale(${fl} 1)">
              <rect x="-6.1" y="-3.7" width="8.7" height="3.1" rx=".12" fill="${c}" stroke="#64748b" stroke-width=".05"/>
              <rect x="-6.1" y="-.9" width="8.7" height=".3" fill="${cD}"/>
              <path d="M2.75 -.55 V-3.05 Q2.75 -3.2 2.95 -3.2 H4.55 L5.35 -2.05 V-.55 Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width=".05"/>
              <path d="M3.85 -2.95 H4.48 L5.08 -2.1 H3.85 Z" fill="#a8cceb"/>
              <rect x="5.05" y="-1.05" width=".28" height=".2" rx=".04" fill="#fff3b0"/>
              ${[-4.8,-3.5,1.1,4.2].map(x=>`<circle cx="${x}" cy="-.46" r=".46" fill="#1e293b"/><circle cx="${x}" cy="-.46" r=".22" fill="#94a3b8"/>`).join('')}
            </g>`;
        }
        const tegen = o.richting === 'tegen';
        return `<ellipse cx="0" cy=".04" rx="1.45" ry=".18" fill="rgba(15,23,42,.38)"/>` + (tegen
          ? `<rect x="-1.28" y="-3.35" width="2.56" height="2.8" rx=".14" fill="#b91c1c" stroke="#7f1d1d" stroke-width=".04"/>
             <rect x="-1.14" y="-3.1" width="2.28" height="1.15" rx=".06" fill="#8fb8de"/>
             <path d="M-.9 -3.04 H-.2 L-.55 -2.0 H-1.08 Z" fill="#fff" opacity=".25"/>
             <rect x="-1.1" y="-1.7" width="2.2" height=".65" rx=".06" fill="#1e293b"/>
             <rect x="-1.16" y="-.95" width=".46" height=".2" rx=".04" fill="#fffbeb"/><rect x=".7" y="-.95" width=".46" height=".2" rx=".04" fill="#fffbeb"/>
             <rect x="-1.28" y="-.55" width="2.56" height=".35" fill="#334155"/><rect x="-1.15" y="-.22" width=".5" height=".22" fill="#111"/><rect x=".65" y="-.22" width=".5" height=".22" fill="#111"/>`
          : `<rect x="-1.3" y="-3.85" width="2.6" height="3.32" rx=".08" fill="${c}" stroke="#64748b" stroke-width=".05"/>
             <rect x="-1.3" y="-3.85" width="2.6" height=".18" fill="${cD}"/><line x1="0" y1="-3.75" x2="0" y2="-.58" stroke="#94a3b8" stroke-width=".04"/>
             <rect x="-1.12" y="-.92" width=".58" height=".18" fill="#facc15" stroke="#dc2626" stroke-width=".03"/><rect x=".54" y="-.92" width=".58" height=".18" fill="#facc15" stroke="#dc2626" stroke-width=".03"/>
             <rect x="-1.24" y="-.55" width="2.48" height=".32" fill="#1e293b"/>
             <rect x="-1.16" y="-.48" width=".38" height=".16" rx=".03" fill="#dc2626"/><rect x=".78" y="-.48" width=".38" height=".16" rx=".03" fill="#dc2626"/>
             <rect x="-.3" y="-.48" width=".6" height=".14" fill="#f5c400"/>
             <rect x="-1.15" y="-.24" width=".58" height=".24" rx=".04" fill="#111827"/><rect x=".57" y="-.24" width=".58" height=".24" rx=".04" fill="#111827"/>`);
      }
      case 'bus': {
        const c = k || '#eab308', cD = tint(c, -28);
        return `<ellipse cx="0" cy=".04" rx="1.45" ry=".18" fill="rgba(15,23,42,.38)"/>
          <rect x="-1.28" y="-3.15" width="2.56" height="2.8" rx=".22" fill="${c}" stroke="${cD}" stroke-width=".04"/>
          <rect x="-1.14" y="-2.94" width="2.28" height="1.26" rx=".1" fill="${o.richting === 'tegen' ? '#8fb8de' : '#334155'}"/>
          <rect x="-1.14" y="-2.94" width="2.28" height=".24" rx=".05" fill="#0f172a"/>
          <rect x="-1.28" y="-1.5" width="2.56" height=".24" fill="#1d4ed8"/>
          <rect x="-1.12" y="-.68" width=".42" height=".18" rx=".04" fill="${o.richting === 'tegen' ? '#fffbeb' : '#dc2626'}"/>
          <rect x=".7" y="-.68" width=".42" height=".18" rx=".04" fill="${o.richting === 'tegen' ? '#fffbeb' : '#dc2626'}"/>
          <rect x="-1.28" y="-.38" width="2.56" height=".24" fill="#1e293b"/>
          <rect x="-1.12" y="-.18" width=".44" height=".18" fill="#111"/><rect x=".68" y="-.18" width=".44" height=".18" fill="#111"/>`;
      }
      case 'tram': {
        const c = k || '#eab308', cD = tint(c, -30);
        if (o.richting === 'links' || o.richting === 'rechts') {
          return `<ellipse cx="0" cy=".04" rx="9.2" ry=".22" fill="rgba(15,23,42,.3)"/>
            <rect x="-9" y="-3.35" width="18" height="2.9" rx=".42" fill="${c}" stroke="${cD}" stroke-width=".06"/>
            <rect x="-9" y="-1.65" width="18" height=".3" fill="#1e40af"/>
            ${[-7.2,-4.2,-1.2,1.8,4.8].map(x=>`<rect x="${x}" y="-2.95" width="2.4" height="1.15" rx=".1" fill="#a8cceb"/>`).join('')}
            <path d="M-1 -3.35 L0 -4.05 L1 -3.35 M0 -4.05 V-4.45" stroke="#334155" stroke-width=".09" fill="none"/>
            <rect x="-9" y="-.48" width="18" height=".32" fill="#1e293b"/>`;
        }
        return `<ellipse cx="0" cy=".04" rx="1.35" ry=".16" fill="rgba(15,23,42,.36)"/>
          <path d="M-.65 -3.65 L0 -4.25 L.65 -3.65 M0 -4.25 V-4.65" stroke="#334155" stroke-width=".09" fill="none"/>
          <rect x="-1.22" y="-3.65" width="2.44" height="3.32" rx=".38" fill="${c}" stroke="${cD}" stroke-width=".05"/>
          <rect x="-1.04" y="-3.35" width="2.08" height="1.35" rx=".12" fill="${o.richting === 'tegen' ? '#8fb8de' : '#334155'}"/>
          <rect x="-1.22" y="-1.8" width="2.44" height=".25" fill="#1e40af"/>
          <circle cx="-.76" cy="-.82" r=".16" fill="#fffbeb"/><circle cx=".76" cy="-.82" r=".16" fill="#fffbeb"/>
          <rect x="-1.22" y="-.35" width="2.44" height=".25" fill="#1e293b"/>`;
      }
      case 'fietser': case 'brommer': {
        const c = k || '#0f766e';
        if (o.richting === 'links' || o.richting === 'rechts') {
          const fl = o.richting === 'links' ? -1 : 1;
          return `<ellipse cx="0" cy=".02" rx=".95" ry=".11" fill="rgba(15,23,42,.3)"/>
            <g transform="scale(${fl} 1)">
              <g fill="none" stroke="#1e293b" stroke-width=".06"><circle cx="-.56" cy="-.36" r=".34"/><circle cx=".56" cy="-.36" r=".34"/><path d="M-.56 -.36 L-.15 -.84 H.42 L.56 -.36 M-.15 -.84 L0 -.36 M.34 -1.02 H.54"/></g>
              <circle cx="-.56" cy="-.36" r=".05" fill="#64748b"/><circle cx=".56" cy="-.36" r=".05" fill="#64748b"/>
              <path d="M-.08 -.84 L.12 -.42 L-.04 -.18" stroke="#334155" stroke-width=".13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M-.18 -.88 L.04 -1.48 L.22 -1.42 L.04 -.84 Z" fill="${c}"/>
              <path d="M.06 -1.4 L.42 -1.02" stroke="${c}" stroke-width=".11" stroke-linecap="round"/>
              <circle cx=".1" cy="-1.65" r=".14" fill="#f1c27d"/>
              ${o.type === 'brommer' ? '<path d="M-.06 -1.66 A.17 .17 0 1 1 .26 -1.66 Z" fill="#1e293b"/>' : '<path d="M-.04 -1.72 Q.1 -1.86 .24 -1.7 Z" fill="#3b2f2f"/>'}
            </g>`;
        }
        return `<ellipse cx="0" cy=".02" rx=".36" ry=".09" fill="rgba(15,23,42,.32)"/>
          <rect x="-.05" y="-.72" width=".1" height=".72" rx=".03" fill="#1e293b"/>
          <path d="M-.32 -1.08 H.32" stroke="#1e293b" stroke-width=".06" stroke-linecap="round"/>
          <path d="M-.22 -1.56 Q0 -1.62 .22 -1.56 L.26 -.84 H-.26 Z" fill="${c}"/>
          <path d="M-.13 -.84 L-.1 -.36 M.13 -.84 L.1 -.36" stroke="#334155" stroke-width=".12" stroke-linecap="round"/>
          <circle cx="0" cy="-1.72" r=".14" fill="#f1c27d"/>
          ${o.type === 'brommer' ? '<circle cx="0" cy="-1.75" r=".17" fill="#1e293b"/>' : '<path d="M-.14 -1.76 Q0 -1.9 .14 -1.76 Z" fill="#3b2f2f"/>'}
          <rect x="-.08" y="-.42" width=".16" height=".09" rx=".02" fill="#dc2626"/>`;
      }
      case 'voetganger': case 'kind': {
        const s = o.type === 'kind' ? .68 : 1, c = k || (o.type === 'kind' ? '#e11d48' : '#4f46e5');
        const loop = o.richting === 'links' || o.richting === 'rechts';
        return `<ellipse cx="0" cy=".02" rx="${r1(.32 * s)}" ry="${r1(.08 * s)}" fill="rgba(15,23,42,.3)"/>
          <g transform="scale(${(o.richting === 'links' ? -1 : 1) * s} ${s})">
            <path d="M-.08 -.82 L${loop ? '-.24' : '-.1'} -.03 M.08 -.82 L${loop ? '.24' : '.1'} -.03" stroke="#1e293b" stroke-width=".14" stroke-linecap="round"/>
            <path d="M-.22 -1.52 Q0 -1.58 .22 -1.52 L.2 -.8 H-.2 Z" fill="${c}"/>
            <path d="M-.2 -1.46 L${loop ? '-.34 -.98' : '-.26 -.92'} M.2 -1.46 L${loop ? '.34 -.98' : '.26 -.92'}" stroke="${tint(c, -15)}" stroke-width=".11" stroke-linecap="round"/>
            <circle cx="0" cy="-1.68" r=".14" fill="#f1c27d"/>
            <path d="M-.14 -1.72 Q0 -1.86 .14 -1.72 Z" fill="#3b2f2f"/>
          </g>`;
      }
      case 'motor': {
        const c = k || '#1e293b';
        return `<ellipse cx="0" cy=".02" rx=".42" ry=".1" fill="rgba(15,23,42,.35)"/>
          <rect x="-.12" y="-.72" width=".24" height=".72" rx=".06" fill="#111827"/>
          <path d="M-.38 -.94 H.38 L.32 -.58 H-.32 Z" fill="${c}"/>
          <path d="M-.24 -1.52 Q0 -1.58 .24 -1.52 L.28 -.9 H-.28 Z" fill="#1e293b"/>
          <circle cx="0" cy="-1.7" r=".18" fill="${k || '#dc2626'}"/>
          ${o.richting === 'tegen' ? '<circle cx="0" cy="-.74" r=".12" fill="#fffbeb"/><circle cx="0" cy="-.74" r=".22" fill="#fffbeb" opacity=".35"/>' : '<rect x="-.1" y="-.56" width=".2" height=".09" rx=".02" fill="#dc2626"/>'}`;
      }
      case 'bal': return `<ellipse cx="0" cy=".01" rx=".15" ry=".05" fill="rgba(15,23,42,.3)"/><circle cx="0" cy="-.13" r=".13" fill="#fff" stroke="#1e293b" stroke-width=".022"/><path d="M-.05 -.19 l.06 .03 .02 .06 -.06 .02 -.04 -.05 z" fill="#1e293b"/>`;
      case 'hond': return `<ellipse cx="0" cy=".02" rx=".45" ry=".09" fill="rgba(15,23,42,.28)"/><path d="M-.35 -.45 H.25 L.38 -.62 L.46 -.55 L.35 -.38 V-.08 M-.35 -.45 V-.06 M-.24 -.45 V-.06 M.2 -.45 V-.06 M-.35 -.42 L-.52 -.56" stroke="${k || '#8d5524'}" stroke-width=".11" fill="none" stroke-linecap="round"/>`;
      case 'pion': return `<ellipse cx="0" cy=".02" rx=".28" ry=".06" fill="rgba(15,23,42,.28)"/><path d="M-.18 0 L-.06 -.72 H.06 L.18 0 Z" fill="#f97316"/><rect x="-.12" y="-.46" width=".24" height=".11" fill="#fff"/><rect x="-.25" y="-.05" width=".5" height=".05" rx=".02" fill="#1e293b"/>`;
      default: return '';
    }
  }

  function labelTag(sx, sy, tekst, filterId) {
    const t = String(tekst);
    const w = Math.max(28, 16 + t.length * 8.5);
    const x = r1(sx - w / 2), y = r1(sy - 32);
    return `<g ${filterId ? `filter="url(#${filterId})"` : ''}>
      <path d="M${r1(sx - 5)} ${r1(y + 24)} L${r1(sx)} ${r1(y + 30)} L${r1(sx + 5)} ${r1(y + 24)} Z" fill="#ffb703"/>
      <rect x="${x}" y="${y}" width="${w}" height="25" rx="12.5" fill="#ffb703" stroke="#fff" stroke-width="2"/>
      <text x="${r1(sx)}" y="${r1(y + 17)}" text-anchor="middle" font-family="-apple-system,BlinkMacSystemFont,Arial,sans-serif" font-size="14" font-weight="800" fill="#10242b">${esc(t)}</text>
    </g>`;
  }

  /* ---------- zicht vanuit de bestuurdersstoel ---------- */
  function zicht(s) {
    const id = 'z' + (++uid);
    const weg = s.weg || 'binnen';
    const snelweg = weg === 'snelweg';
    const LW = snelweg ? 3.5 : (weg === 'erf' ? 2.6 : 3.1);
    const n = s.stroken || 1;
    const m = s.tegen === false || snelweg ? 0 : (s.tegenstroken || 1);
    const eigen = s.rijstrook || 1;
    const XR = LW / 2 + (eigen - 1) * LW;
    const XM = XR - n * LW;
    const XL = XM - m * LW;
    const nacht = s.tijd === 'nacht', schemer = s.tijd === 'schemer';
    const ZK = s.kruispunt ? (s.kruispunt.z || 16) : null, KW = s.kruispunt ? (s.kruispunt.breedte || 7) : 0;
    const inKruis = (z1, z2) => ZK && z2 > ZK - KW / 2 && z1 < ZK + KW / 2;
    const fp = s.fietspad;
    const FPR = fp === 'rechts' || fp === 'beide', FPL = fp === 'beide';
    const PK = s.parkeerstrook === 'rechts' || s.parkeerstrook === 'beide' || s.parkeerstrook === true, PKL = s.parkeerstrook === 'beide';
    const XRP = XR + (PK ? 2.3 : 0), XLP = XL - (PKL ? 2.3 : 0);
    const XRB = XRP + (FPR ? 3.6 : 0);
    const XLB = XLP - (FPL ? 3.6 : 0);
    const ERF = weg === 'erf';
    const STOEP = weg === 'binnen' || ERF;

    const lucht = nacht ? ['#08101e', '#132038', '#1e2f4d']
      : schemer ? ['#2e3b5c', '#9c6c78', '#f0a97a']
      : s.weer === 'regen' ? ['#6e7c8c', '#9aa6b2', '#cfd6dc']
      : s.weer === 'mist' ? ['#9fb0bf', '#c5d0d9', '#e2e8ec']
      : ['#4a90d9', '#8ec2ef', '#d8ecfc'];
    const gras1 = nacht ? '#142016' : '#588c42', gras2 = nacht ? '#1e2f1e' : '#78ad58';
    const asfalt1 = nacht ? '#1e2228' : ERF ? '#8a5d4b' : s.weer === 'regen' ? '#3d434a' : '#525860';
    const asfalt2 = nacht ? '#2d333b' : ERF ? '#a37260' : s.weer === 'regen' ? '#555c65' : '#6c737c';
    const wit = nacht ? '#d6dce2' : '#f8fafc';

    let o = `<defs>
      <linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${lucht[0]}"/><stop offset="62%" stop-color="${lucht[1]}"/><stop offset="100%" stop-color="${lucht[2]}"/></linearGradient>
      <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${gras1}"/><stop offset="100%" stop-color="${gras2}"/></linearGradient>
      <linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${asfalt2}"/><stop offset="100%" stop-color="${asfalt1}"/></linearGradient>
      <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${nacht ? '#4b231d' : '#a94838'}"/><stop offset="100%" stop-color="${nacht ? '#3b1a15' : '#8f392b'}"/></linearGradient>
      <linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2b3138"/><stop offset="35%" stop-color="#1c2026"/><stop offset="100%" stop-color="#111418"/></linearGradient>
      <linearGradient id="${id}haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${lucht[2]}" stop-opacity=".65"/><stop offset="100%" stop-color="${lucht[2]}" stop-opacity="0"/></linearGradient>
      <filter id="${id}sh" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0f172a" flood-opacity=".35"/></filter>
      <marker id="${id}p" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#ffb703"/></marker>
    </defs>
    <rect width="${W}" height="${Y0 + 2}" fill="url(#${id}l)"/>
    <rect y="${Y0}" width="${W}" height="${H - Y0}" fill="url(#${id}g)"/>`;

    // subtiele wolken overdag
    if (!nacht && !schemer && s.weer !== 'mist') {
      const cw = s.weer === 'regen' ? '#dce2e8' : '#ffffff', cop = s.weer === 'regen' ? .35 : .65;
      o += `<g fill="${cw}" opacity="${cop}">
        <ellipse cx="145" cy="68" rx="58" ry="18"/><ellipse cx="185" cy="64" rx="44" ry="16"/><ellipse cx="118" cy="72" rx="34" ry="12"/>
        <ellipse cx="635" cy="54" rx="64" ry="18"/><ellipse cx="680" cy="58" rx="40" ry="14"/><ellipse cx="595" cy="60" rx="36" ry="12"/>
      </g>`;
    }
    // zachte horizon-bomenrij (geen zaagtand)
    if (weg !== 'binnen') {
      o += `<path d="M0 ${Y0 + 1} L0 ${Y0 - 10} Q70 ${Y0 - 18} 150 ${Y0 - 9} Q230 ${Y0 - 20} 320 ${Y0 - 10} Q410 ${Y0 - 16} 500 ${Y0 - 8} Q600 ${Y0 - 22} 700 ${Y0 - 11} Q755 ${Y0 - 16} 800 ${Y0 - 9} L800 ${Y0 + 1} Z" fill="${nacht ? '#101a16' : '#588255'}" opacity=".75"/>`;
    }

    const Zn = 2.6;
    const asfalt = `url(#${id}a)`, fietspadFill = `url(#${id}f)`;
    // dwarsweg
    if (ZK) {
      o += quad(-140, 140, ZK - KW / 2, ZK + KW / 2, asfalt);
      if (s.kruispunt.fietspaden) { o += quad(-140, XLB - .5, ZK - KW / 2 - 2.4, ZK - KW / 2 - .4, fietspadFill) + quad(XRB + .5, 140, ZK - KW / 2 - 2.4, ZK - KW / 2 - .4, fietspadFill); }
    }
    // stoep / berm / fietspad / stoeprand
    if (STOEP) {
      const sc2 = ERF ? asfalt : (nacht ? '#4b5058' : '#cbc6bd');
      const rand = ERF ? '#6d483a' : (nacht ? '#34383e' : '#9c968c');
      o += quad(XRB, XRB + 2.8, Zn, ZFAR, sc2) + quad(XLB - 2.8, XLB, Zn, ZFAR, sc2);
      if (!ERF) o += quad(XRB, XRB + .18, Zn, ZFAR, rand) + quad(XLB - .18, XLB, Zn, ZFAR, rand);
    }
    if (PK) o += quad(XR, XRP, Zn, ZFAR, nacht ? '#2d3138' : '#6f757e') + quad(XR - .06, XR + .06, Zn, ZFAR, wit, 'opacity=".55"');
    if (PKL) o += quad(XLP, XL, Zn, ZFAR, nacht ? '#2d3138' : '#6f757e') + quad(XL - .06, XL + .06, Zn, ZFAR, wit, 'opacity=".55"');
    if (snelweg) { o += quad(XR, XR + 3, Zn, ZFAR, asfalt) + quad(XL - 1.2, XL, Zn, ZFAR, asfalt); }
    if (FPR) o += quad(XRP + .8, XRP + 3.6, Zn, ZFAR, fietspadFill) + quad(XRP, XRP + .8, Zn, ZFAR, nacht ? '#223322' : '#7fb062');
    if (FPL) o += quad(XLP - 3.6, XLP - .8, Zn, ZFAR, fietspadFill) + quad(XLP - .8, XLP, Zn, ZFAR, nacht ? '#223322' : '#7fb062');
    if (ZK) o += quad(-140, XL, ZK - KW / 2, ZK + KW / 2, asfalt) + quad(XR, 140, ZK - KW / 2, ZK + KW / 2, asfalt);
    // hoofdweg
    o += quad(XL, XR, Zn, ZFAR, asfalt);
    if (fp === 'strook') o += quad(XR - 1.5, XR, Zn, ZFAR, fietspadFill);
    if (s.tramrails) { const tx = s.tramrails === 'midden' ? XM : 0; [-.72, .72].forEach(d => { o += `<polyline points="${P(tx + d, Zn)} ${P(tx + d, ZFAR)}" stroke="#94a3b8" stroke-width="2.2" fill="none"/>`; }); }

    // markeringen
    const lijn = (X, soort, w = .12) => {
      if (!soort || soort === 'geen') return '';
      let r = '';
      const segs = soort === 'onderbroken' ? (snelweg ? [9, 12] : [3, 9]) : soort === 'blok' ? [1, 1] : [1e9, 0];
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
    if (ZK && s.kruispunt.haaientanden) {
      const zt = ZK - KW / 2 - .3;
      for (let x = XM + .2; x < XR - .5; x += 1.15) o += `<polygon points="${P(x, zt)} ${P(x + .85, zt)} ${P(x + .425, zt - 2.2)}" fill="${wit}"/>`;
    }
    if (ZK && s.kruispunt.stopstreep) o += quad(XM, XR, ZK - KW / 2 - .85, ZK - KW / 2 - .45, wit);
    if (ZK && s.kruispunt.haaientandenZij) {
      for (let z = ZK - KW / 2 + .3; z < ZK + KW / 2 - .6; z += 1.15) { o += `<polygon points="${P(XR + 2.4, z)} ${P(XR + 2.4, z + .85)} ${P(XR + .3, z + .425)}" fill="${wit}"/><polygon points="${P(XL - 2.4, z)} ${P(XL - 2.4, z + .85)} ${P(XL - .3, z + .425)}" fill="${wit}"/>`; }
    }
    const zebraZ = s.zebra ?? (ZK && s.kruispunt.zebra ? ZK - KW / 2 - 3.5 : null);
    if (zebraZ) for (let x = XL + .2; x < XR - .1; x += 1) o += quad(x, x + .52, zebraZ, zebraZ + 3, wit);
    if (s.drempel) o += quad(XL, XR, s.drempel, s.drempel + 1.2, '#8b929a') + [0, 1].map(i => quad(XL + .3 + i * (XR - XL) / 2, XL + .95 + i * (XR - XL) / 2, s.drempel, s.drempel + 1.2, wit)).join('');
    if (s.pijlWeg) { const pz = s.pijlWeg.z || 9; o += `<polygon points="${P(-.1, pz)} ${P(.1, pz)} ${P(.1, pz + 3)} ${P(.35, pz + 3)} ${P(0, pz + 4.6)} ${P(-.35, pz + 3)} ${P(-.1, pz + 3)}" fill="${wit}"/>`; }

    // zachte horizon-dieptewaas over het verre wegdek
    o += `<rect y="${Y0 - 4}" width="${W}" height="28" fill="url(#${id}haze)"/>`;

    // decor (van ver naar dichtbij)
    const decor = [];
    if (weg === 'binnen' || weg === 'erf') {
      const kl = ['#a65446', '#8d4a3d', '#b87654', '#9e5d48', '#bfa184'];
      const daken = ['#4a3531', '#3b3e45', '#5c3c34'];
      [[XRB + 3, 1], [XLB - 3, -1]].forEach(([X, kant]) => {
        for (let z = 6, i = 0; z < 165; z += 11, i++) {
          const z2 = z + 10.6;
          if (ZK && z2 > ZK - KW / 2 - 1 && z < ZK + KW / 2 + 1) continue;
          const hgt = 6.2 + ((i * 3 + (kant > 0 ? 1 : 2)) % 3) * 1.4;
          const c = nacht ? '#2d2324' : kl[(i + (kant > 0 ? 0 : 2)) % kl.length];
          const dak = nacht ? '#181a20' : daken[(i + (kant > 0 ? 1 : 0)) % daken.length];
          let g = wand(X, z, z2, 0, hgt, c, `stroke="${tint(c, -22)}" stroke-width=".6"`)
            + wand(X, z, z2, hgt - .18, hgt + .05, '#2b2d30') // dakgoot
            + wand(X, z, z2, hgt, hgt + 1.7, dak)
            + wand(X - kant * .01, z, z2, 0, .45, nacht ? '#1d1f22' : '#7b756d'); // plint
          // voordeur
          g += wand(X - kant * .02, z + 1.1, z + 2.2, 0, 2.2, nacht ? '#1c242e' : '#2f4550', 'stroke="#e5e7eb" stroke-width=".7"');
          // ramen met kozijn
          for (const wy of [1.1, 3.6]) for (let wz = z + 3.2; wz < z2 - 1.2; wz += 3.1) {
            const winC = nacht ? ((i + Math.round(wy)) % 2 ? '#f3d27a' : '#1e293b') : '#7fa2bf';
            g += wand(X - kant * .02, wz, wz + 1.35, wy, wy + 1.45, winC, 'stroke="#f1f5f9" stroke-width="1"');
          }
          decor.push([z, g]);
        }
      });
    } else if (!snelweg) {
      [[XRB + 4.2, 1], [XLB - 5.2, -1]].forEach(([X, kant]) => {
        for (let z = 10 + (kant > 0 ? 0 : 7); z < 230; z += 17) {
          if (ZK && Math.abs(z - ZK) < KW) continue;
          const sc = F / z, x = px(X, z), y = py(z);
          const l1 = nacht ? '#101d15' : '#3a6b2d', l2 = nacht ? '#182b1e' : '#4f8a3c', l3 = nacht ? '#203827' : '#6da652';
          decor.push([z, `<ellipse cx="${r1(x + .3 * sc)}" cy="${r1(y + .05 * sc)}" rx="${r1(1.5 * sc)}" ry="${r1(.28 * sc)}" fill="rgba(15,23,42,.22)"/>
            <rect x="${r1(x - .18 * sc)}" y="${r1(y - 2.6 * sc)}" width="${r1(.36 * sc)}" height="${r1(2.6 * sc)}" fill="#5c4033"/>
            <circle cx="${r1(x)}" cy="${r1(y - 3.6 * sc)}" r="${r1(1.75 * sc)}" fill="${l1}"/>
            <circle cx="${r1(x - .45 * sc)}" cy="${r1(y - 3.9 * sc)}" r="${r1(1.35 * sc)}" fill="${l2}"/>
            <circle cx="${r1(x + .5 * sc)}" cy="${r1(y - 4.1 * sc)}" r="${r1(1.15 * sc)}" fill="${l3}"/>`]);
        }
      });
    } else {
      o += `<polyline points="${P(XL - 1.3, Zn, .72)} ${P(XL - 1.3, ZFAR, .72)}" stroke="#cbd5e1" stroke-width="3.5" fill="none"/>
        <polyline points="${P(XL - 1.3, Zn, .65)} ${P(XL - 1.3, ZFAR, .65)}" stroke="#64748b" stroke-width="1.2" fill="none"/>`;
      if (s.portaal) {
        const zp = s.portaal.z || 45, sc = F / zp;
        let g = wand(XL - 1.5, zp, zp + .35, 0, 6.8, '#94a3b8') + wand(XR + 3.2, zp, zp + .35, 0, 6.8, '#94a3b8') + front(XL - 1.5, XR + 3.2, zp, 6.15, 6.8, '#cbd5e1', 'stroke="#64748b" stroke-width="1"');
        (s.portaal.borden || []).forEach((b, i) => {
          const X = XR - LW / 2 - i * LW, size = 1.65;
          const x = px(X, zp), y = py(zp, 5.6);
          g += `<rect x="${r1(x - size * sc / 2 - 2)}" y="${r1(y - size * sc / 2 - 2)}" width="${r1(size * sc + 4)}" height="${r1(size * sc + 4)}" rx="3" fill="#0f172a" stroke="#475569" stroke-width="1"/>` + kruisBord(b, x, y, size * sc);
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
      let g = `<ellipse cx="${r1(x)}" cy="${r1(yGround)}" rx="${r1(.28 * sc)}" ry="${r1(.06 * sc)}" fill="rgba(15,23,42,.28)"/>
        <rect x="${r1(x - .045 * sc)}" y="${r1(yTop)}" width="${r1(Math.max(2, .09 * sc))}" height="${r1(yGround - yTop)}" fill="#94a3b8" stroke="#64748b" stroke-width=".6"/>`;
      g += `<g filter="url(#${id}sh)">${nestBord(b.code, b.waarde, x - size / 2, yTop - size * .15 - size / 2, size)}</g>`;
      if (b.onder) { const w = size * 1.15, hh = size * .38; g += `<rect x="${r1(x - w / 2)}" y="${r1(yTop + size * .4)}" width="${r1(w)}" height="${r1(hh)}" rx="2" fill="#fff" stroke="#1e293b" stroke-width="1.2"/><text x="${r1(x)}" y="${r1(yTop + size * .4 + hh * .72)}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="${r1(hh * .6)}" fill="#111">${esc(b.onder)}</text>`; }
      decor.push([z, g]);
    });

    // verkeerslichten
    (s.lichten || (s.licht ? [{ kleur: s.licht, z: ZK ? ZK - KW / 2 - 1 : 22 }] : [])).forEach(l => {
      const z = l.z || 22, links = l.kant === 'links';
      const X = links ? XL - .8 : XR + .8, sc = F / z, x = px(X, z), yG = py(z), yT = py(z, 3.5);
      const hw = .46 * sc, hh = 1.24 * sc, aan = (c) => l.kleur === c || (c === 'geel' && l.kleur === 'geel-knipper');
      const lamp = (c, i, kleur) => {
        const cy = r1(yT + hh * (.2 + i * .3)), r = r1(hw * .34);
        return (aan(c) ? `<circle cx="${r1(x)}" cy="${cy}" r="${r1(r * 1.7)}" fill="${kleur}" opacity=".32"/>` : '') +
          `<circle cx="${r1(x)}" cy="${cy}" r="${r}" fill="${aan(c) ? kleur : '#262b33'}" stroke="#0f172a" stroke-width=".8"/>`;
      };
      decor.push([z, `<rect x="${r1(x - .05 * sc)}" y="${r1(yT)}" width="${r1(Math.max(2, .1 * sc))}" height="${r1(yG - yT)}" fill="#64748b"/>
        <rect x="${r1(x - hw / 2)}" y="${r1(yT)}" width="${r1(hw)}" height="${r1(hh)}" rx="${r1(hw * .24)}" fill="#181c22" stroke="#475569" stroke-width="1"/>${lamp('rood', 0, '#ff3b30')}${lamp('geel', 1, '#ffcc00')}${lamp('groen', 2, '#34c759')}`]);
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
      if (ob.label) { const hgt = { vrachtwagen: 3.9, bus: 3.2, tram: 4.5, auto: 1.55, fietser: 1.9, brommer: 1.9, voetganger: 1.85, kind: 1.25, motor: 1.9 }[ob.type] || 1; g += labelTag(x, y - hgt * sc - 4, ob.label, id + 'sh'); }
      decor.push([z - .01, g]);
    });
    decor.sort((a, b) => b[0] - a[0]).forEach(d => { o += d[1]; });

    // jouw route
    if (s.route) {
      const zs = ZK || 26, pts = [[0, 4], [0, zs - 3]];
      if (s.route === 'links') pts.push([0, zs - .5], [-3, zs + .8], [-14, zs + 1]);
      else if (s.route === 'rechts') pts.push([.4, zs - 2], [3.5, zs - 1.2], [12, zs - 1.2]);
      else pts.push([0, zs + 12]);
      const pstr = pts.map(([X, Z]) => P(X, Z)).join(' ');
      o += `<polyline points="${pstr}" fill="none" stroke="rgba(16,36,43,.45)" stroke-width="9" stroke-linejoin="round" stroke-dasharray="14 9"/>
        <polyline points="${pstr}" fill="none" stroke="#ffb703" stroke-width="5.5" stroke-linejoin="round" stroke-dasharray="14 9" marker-end="url(#${id}p)"/>`;
    }

    // weer & koplampen
    if (s.weer === 'regen') o += `<g stroke="#e2ecf5" stroke-width="1.3" opacity=".55">${Array.from({ length: 85 }, (_, i) => { const x = (i * 97) % W, y = (i * 53) % 390; return `<line x1="${x}" y1="${y}" x2="${x - 5}" y2="${y + 18}"/>`; }).join('')}</g>`;
    if (s.weer === 'mist') o += `<rect width="${W}" height="${H}" fill="#e2e8ec" opacity=".55"/>`;
    if (nacht && s.koplampen !== false) o += `<polygon points="${P(-2.2, 3)} ${P(2.2, 3)} ${P(s.grootlicht ? 7.5 : 4.2, s.grootlicht ? 130 : 48)} ${P(s.grootlicht ? -7.5 : -4.2, s.grootlicht ? 130 : 48)}" fill="#fff6c8" opacity="${s.grootlicht ? .22 : .16}"/>`;

    // moderne auto-cockpit (A-stijlen, dashboard, 3-spaaks stuur, snelheidsmeter, binnenspiegel)
    if (s.dashboard !== false) {
      // subtiele A-stijlen links/rechts voor realistisch bestuurderskader
      o += `<path d="M0 0 H28 L8 395 H0 Z M800 0 H772 L792 395 H800 Z" fill="#171b20" opacity=".88"/>`;
      // dashboard met tellerkuip
      o += `<path d="M0 ${H} V402 Q130 386 205 376 Q260 368 315 376 Q480 388 800 400 V${H} Z" fill="url(#${id}d)"/>
        <path d="M0 402 Q130 386 205 376 Q260 368 315 376 Q480 388 800 400" stroke="#475569" stroke-width="2" fill="none" opacity=".7"/>`;
      // digitale snelheidsmeter in tellerkuip
      if (s.snelheid != null) {
        o += `<rect x="224" y="384" width="72" height="38" rx="9" fill="#090d12" stroke="#334155" stroke-width="1.5"/>
          <text x="260" y="408" text-anchor="middle" font-family="-apple-system,Arial,sans-serif" font-weight="800" font-size="20" fill="#38bdf8">${esc(s.snelheid)}</text>
          <text x="260" y="419" text-anchor="middle" font-family="Arial,sans-serif" font-size="8.5" font-weight="600" fill="#94a3b8">km/u</text>`;
      }
      // 3-spaaks stuurwiel
      o += `<g>
        <path d="M132 ${H} A130 112 0 0 1 388 ${H}" fill="none" stroke="#111418" stroke-width="24"/>
        <path d="M132 ${H} A130 112 0 0 1 388 ${H}" fill="none" stroke="#2c323a" stroke-width="18"/>
        <path d="M142 435 A120 102 0 0 1 378 435" fill="none" stroke="#475569" stroke-width="2" opacity=".55"/>
        <path d="M168 438 L225 446 M352 438 L295 446" stroke="#252a31" stroke-width="16" stroke-linecap="round"/>
        <ellipse cx="260" cy="454" rx="46" ry="26" fill="#1c2026" stroke="#3b424d" stroke-width="2"/>
      </g>`;
      // binnenspiegel met steun
      if (s.spiegel !== false) {
        o += `<rect x="396" y="0" width="8" height="14" fill="#171b20"/>
          <rect x="326" y="8" width="148" height="38" rx="13" fill="#171b20" stroke="#334155" stroke-width="1.5"/>
          <rect x="332" y="13" width="136" height="28" rx="9" fill="${nacht ? '#162033' : '#9cc2e3'}"/>
          <rect x="332" y="28" width="136" height="13" rx="4" fill="${nacht ? '#22262c' : '#646b73'}"/>
          ${s.spiegelAuto ? '<rect x="384" y="20" width="32" height="15" rx="4" fill="#2563eb" stroke="#1e3a8a" stroke-width="1"/><rect x="389" y="22" width="22" height="6" rx="1.5" fill="#bfdbfe"/><rect x="386" y="29" width="6" height="3" fill="#fffbeb"/><rect x="408" y="29" width="6" height="3" fill="#fffbeb"/>' : ''}`;
      }
    }
    return `<svg class="beeld zicht" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(s.alt || 'Verkeerssituatie vanuit de bestuurdersstoel')}">${o}</svg>`;
  }

  function nestBord(code, waarde, x, y, size) {
    const svg = window.bordSVG ? window.bordSVG(code, waarde) : '';
    return svg.replace('<svg class="bord"', `<svg x="${r1(x)}" y="${r1(y)}" width="${r1(size)}" height="${r1(size)}"`);
  }
  function kruisBord(b, x, y, size) {
    const t = typeof b === 'object' ? b : { tekst: b };
    if (t.kruis) return `<g stroke="#ff3b30" stroke-width="${r1(size * .12)}" stroke-linecap="round"><line x1="${r1(x - size * .28)}" y1="${r1(y - size * .28)}" x2="${r1(x + size * .28)}" y2="${r1(y + size * .28)}"/><line x1="${r1(x + size * .28)}" y1="${r1(y - size * .28)}" x2="${r1(x - size * .28)}" y2="${r1(y + size * .28)}"/></g>`;
    if (t.pijl) return `<path d="M${r1(x - size * .28)} ${r1(y - size * .28)} L${r1(x + size * .24)} ${r1(y + size * .24)} M${r1(x + size * .24)} ${r1(y - size * .05)} V${r1(y + size * .24)} H${r1(x - size * .05)}" stroke="#fff" stroke-width="${r1(size * .1)}" fill="none" ${t.pijl === 'links' ? `transform="translate(${r1(2 * x)} 0) scale(-1 1)"` : ''}/>`;
    return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(size * .4)}" fill="none" stroke="#ff3b30" stroke-width="${r1(size * .07)}"/><text x="${r1(x)}" y="${r1(y + size * .14)}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="${r1(size * .36)}" fill="#fff">${esc(t.tekst)}</text>`;
  }

  /* ---------- plattegrond (rechte weg van bovenaf) ---------- */
  function plattegrond(s) {
    const id = 'p' + (++uid);
    const L = s.lengte || 60, PXM = W / L;
    const stroken = s.stroken || [{ type: 'stoep' }, { type: 'rijstrook', richting: 'links' }, { type: 'rijstrook', richting: 'rechts' }, { type: 'stoep' }];
    const hoogte = { stoep: 2.2, fietspad: 2.2, rijstrook: 3.3, vluchtstrook: 3, spitsstrook: 3.3, busbaan: 3.3, parkeerstrook: 2.6, berm: 2.5, middenberm: 3 };
    const kleur = { stoep: '#d6d2c9', fietspad: '#b34b3b', rijstrook: '#565d66', vluchtstrook: '#565d66', spitsstrook: '#565d66', busbaan: '#6e5c55', parkeerstrook: '#686f78', berm: '#7aae59', middenberm: '#7aae59' };
    const PXH = 13.5;
    const padTop = 30, padBot = 24 + (s.maten && s.maten.length ? 18 : 0);
    let y = padTop, rows = [];
    stroken.forEach(st => { const h = (hoogte[st.type] || 3) * PXH; rows.push({ ...st, y, h }); y += h; });
    const HH = y + padBot;
    let o = `<defs>
      <filter id="${id}sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#0f172a" flood-opacity=".35"/></filter>
    </defs><rect width="${W}" height="${HH}" fill="#7aae59"/>`;
    rows.forEach(r => {
      o += `<rect x="0" y="${r.y}" width="${W}" height="${r.h}" fill="${kleur[r.type] || '#565d66'}"/>`;
      if (r.type === 'stoep') o += `<line x1="0" y1="${r.y}" x2="${W}" y2="${r.y}" stroke="#b8b2a6" stroke-width="2"/><line x1="0" y1="${r.y + r.h}" x2="${W}" y2="${r.y + r.h}" stroke="#b8b2a6" stroke-width="2"/>`;
      if (r.type === 'busbaan') o += `<text x="${W - 72}" y="${r.y + r.h / 2 + 5}" font-family="-apple-system,Arial,sans-serif" font-weight="800" font-size="15" letter-spacing="2" fill="rgba(255,255,255,.85)">BUS</text>`;
    });
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1], b = rows[i], yy = b.y;
      const soort = (s.lijnen || [])[i - 1] ?? ((a.type === 'rijstrook' || a.type === 'spitsstrook') && (b.type === 'rijstrook' || b.type === 'spitsstrook') ? 'onderbroken' : (a.type === 'vluchtstrook' || b.type === 'vluchtstrook') ? 'doorgetrokken' : 'geen');
      if (soort === 'onderbroken') for (let x = 0; x < W; x += 12 * PXM) o += `<rect x="${r1(x)}" y="${yy - 1.5}" width="${r1(3.2 * PXM)}" height="3" rx="1" fill="#f8fafc"/>`;
      if (soort === 'doorgetrokken') o += `<rect x="0" y="${yy - 1.5}" width="${W}" height="3" fill="#f8fafc"/>`;
      if (soort === 'dubbel') o += `<rect x="0" y="${yy - 4}" width="${W}" height="2.4" fill="#f8fafc"/><rect x="0" y="${yy + 1.6}" width="${W}" height="2.4" fill="#f8fafc"/>`;
      if (soort === 'blok') for (let x = 0; x < W; x += 2 * PXM) o += `<rect x="${r1(x)}" y="${yy - 3}" width="${r1(PXM)}" height="6" fill="#f8fafc"/>`;
      if (soort === 'gele-streep') o += `<rect x="${r1((s.geel?.van ?? 0) * PXM)}" y="${yy - 2.5}" width="${r1(((s.geel?.tot ?? L) - (s.geel?.van ?? 0)) * PXM)}" height="5" fill="#f5c400"/>`;
      if (soort === 'gele-blok') for (let x = (s.geel?.van ?? 0) * PXM; x < (s.geel?.tot ?? L) * PXM; x += 2 * PXM) o += `<rect x="${r1(x)}" y="${yy - 2.5}" width="${r1(PXM)}" height="5" fill="#f5c400"/>`;
    }
    if (s.kruising != null) {
      const kx = s.kruising * PXM, kw = 7.4 * PXM;
      o += `<rect x="${r1(kx - kw / 2)}" y="0" width="${r1(kw)}" height="${HH}" fill="#565d66"/>`;
    }
    if (s.zebra != null) {
      const zx = s.zebra * PXM;
      const rr = rows.filter(r => r.type === 'rijstrook');
      if (rr.length) {
        const y1 = rr[0].y, y2 = rr[rr.length - 1].y + rr[rr.length - 1].h;
        for (let yy = y1 + 4; yy < y2 - 5; yy += 14) o += `<rect x="${r1(zx)}" y="${yy}" width="${r1(3.2 * PXM)}" height="8" rx="1" fill="#f8fafc"/>`;
      }
    }
    // voertuigen met schaduw, voorruit en richtingpijl
    (s.objecten || []).forEach((ob, i) => {
      const r = rows[ob.strook ?? 1] || rows[0];
      const len = { auto: 4.5, vrachtwagen: 10, bus: 12, fietser: 1.9, brommer: 1.9, voetganger: .7, tram: 20, motor: 2.3 }[ob.type || 'auto'] || 4.5;
      const br = { auto: 1.9, vrachtwagen: 2.5, bus: 2.5, fietser: .7, brommer: .8, voetganger: .7, tram: 2.4, motor: .85 }[ob.type || 'auto'] || 1.9;
      const x = ob.x * PXM, w = len * PXM, h = Math.min(r.h - 6, br * PXH), yy = r.y + (r.h - h) / 2;
      const c = ob.kleur || KLEUREN[i % KLEUREN.length];
      const naarLinks = ob.richting === 'links';
      if (ob.type === 'voetganger') {
        o += `<circle cx="${r1(x)}" cy="${r1(r.y + r.h / 2)}" r="6" fill="${c}" stroke="#fff" stroke-width="1.5" filter="url(#${id}sh)"/>`;
      } else {
        o += `<g filter="url(#${id}sh)">
          <rect x="${r1(x - w / 2)}" y="${r1(yy)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(Math.min(7, h / 3))}" fill="${c}" stroke="${tint(c, -35)}" stroke-width="1.2"/>
          ${(ob.type === 'auto' || !ob.type) ? `<rect x="${r1(naarLinks ? x - w * .3 : x + w * .08)}" y="${r1(yy + h * .14)}" width="${r1(w * .22)}" height="${r1(h * .72)}" rx="2.5" fill="#bfdbfe"/>
            <rect x="${r1(naarLinks ? x + w * .18 : x - w * .32)}" y="${r1(yy + h * .18)}" width="${r1(w * .14)}" height="${r1(h * .64)}" rx="2" fill="#93c5fd" opacity=".75"/>` : ''}
        </g>`;
        const ax = naarLinks ? x - w / 2 - 4 : x + w / 2 + 4, d = naarLinks ? -9 : 9;
        o += `<path d="M${r1(ax)} ${r1(yy + h / 2)} l${d} 0" stroke="#ffb703" stroke-width="3" stroke-linecap="round"/>
          <polygon points="${r1(ax + d)} ${r1(yy + h / 2)} ${r1(ax + d - (naarLinks ? -5 : 5))} ${r1(yy + h / 2 - 4)} ${r1(ax + d - (naarLinks ? -5 : 5))} ${r1(yy + h / 2 + 4)}" fill="#ffb703"/>`;
      }
      if (ob.label) o += labelTag(x, yy + 3, ob.label, id + 'sh');
    });
    // maten: altijd netjes leesbaar onderaan of vrij van voertuigen
    (s.maten || []).forEach(mt => {
      const x1 = mt.van * PXM, x2 = mt.tot * PXM;
      const yy = HH - 18;
      const pw = Math.max(54, 18 + String(mt.tekst).length * 7.5);
      o += `<g stroke="#10242b" stroke-width="2"><line x1="${r1(x1)}" y1="${yy}" x2="${r1(x2)}" y2="${yy}"/><line x1="${r1(x1)}" y1="${yy - 7}" x2="${r1(x1)}" y2="${yy + 7}"/><line x1="${r1(x2)}" y1="${yy - 7}" x2="${r1(x2)}" y2="${yy + 7}"/></g>
        <rect x="${r1((x1 + x2) / 2 - pw / 2)}" y="${yy - 12}" width="${pw}" height="24" rx="12" fill="#fff" stroke="#10242b" stroke-width="1.5" filter="url(#${id}sh)"/>
        <text x="${r1((x1 + x2) / 2)}" y="${yy + 5}" text-anchor="middle" font-family="-apple-system,Arial,sans-serif" font-weight="800" font-size="13" fill="#10242b">${esc(mt.tekst)}</text>`;
    });
    (s.borden || []).forEach(b => { const x = b.x * PXM; const yy = b.kant === 'boven' ? 4 : HH - 46; o += `<g filter="url(#${id}sh)">${nestBord(b.code, b.waarde, x - 20, yy, 40)}</g>`; });
    return `<svg class="beeld plat" viewBox="0 0 ${W} ${HH}" role="img" aria-label="${esc(s.alt || 'Weg van bovenaf gezien')}">${o}</svg>`;
  }

  /* ---------- rij borden ---------- */
  function borden(s) {
    const items = s.items || [];
    return `<div class="bordrij">${items.map(b => {
      const t = b.tekst !== undefined ? b.tekst : (window.bordNaam ? window.bordNaam(b.code, b.waarde).replace(/^Bord [^:]+: /, '') : '');
      const cap = t ? `<figcaption><b>${esc(b.code)}</b> ${esc(t)}</figcaption>` : '';
      return `<figure class="bordkaart"><div class="bordbox">${window.bordSVG(b.code, b.waarde)}</div>${cap}</figure>`;
    }).join('')}</div>`;
  }

  /* ---------- verkeerslichten ---------- */
  function lichten(s) {
    const items = s.items || [];
    return `<div class="bordrij">${items.map(l => {
      const k = l.kleur, soort = l.soort || 'auto';
      const kop = (c, i, kleur) => {
        const aan = k === c || (k === 'geel-knipper' && c === 'geel') || (k === 'rood-knipper' && c === 'rood');
        const cy = 22 + i * 34;
        let sym = '';
        if (aan && soort === 'fiets') sym = `<g transform="translate(30 ${cy}) scale(.42)" fill="none" stroke="#111" stroke-width="5"><circle cx="-11" cy="7" r="7.5"/><circle cx="11" cy="7" r="7.5"/><path d="M-11 7 L-3 -6 H8 L11 7"/></g>`;
        if (aan && soort === 'pijl') sym = `<path d="M${l.pijl === 'links' ? '38 ' + cy + ' H22 M27 ' + (cy - 6) + ' L21 ' + cy + ' L27 ' + (cy + 6) : l.pijl === 'rechts' ? '22 ' + cy + ' H38 M33 ' + (cy - 6) + ' L39 ' + cy + ' L33 ' + (cy + 6) : '30 ' + (cy + 9) + ' V' + (cy - 8) + ' M24 ' + (cy - 3) + ' L30 ' + (cy - 9) + ' L36 ' + (cy - 3)}" stroke="#111" stroke-width="4" fill="none"/>`;
        return (aan ? `<circle cx="30" cy="${cy}" r="18" fill="${kleur}" opacity=".25"/>` : '') +
          `<circle cx="30" cy="${cy}" r="12.5" fill="${aan ? kleur : '#242930'}" stroke="#0f172a" stroke-width="1.5"/>` +
          `<path d="M18 ${cy - 6} A13 13 0 0 1 42 ${cy - 6}" fill="none" stroke="#0b0e12" stroke-width="3"/>${sym}`;
      };
      const kast = soort === 'tram'
        ? `<rect x="6" y="4" width="48" height="92" rx="9" fill="#181c22" stroke="#475569" stroke-width="1.5"/>${[['─', 22], ['│', 50], ['/', 78]].map(([t, cy], i) => `<circle cx="30" cy="${cy}" r="12" fill="${l.stand === i ? '#f8fafc' : '#242930'}"/>`).join('')}<rect x="20" y="20" width="20" height="4" fill="#181c22" opacity="${l.stand === 0 ? 1 : 0}"/><rect x="28" y="40" width="4" height="20" fill="#181c22" opacity="${l.stand === 1 ? 1 : 0}"/>`
        : soort === 'kruis'
          ? `<rect x="6" y="4" width="48" height="58" rx="9" fill="#181c22" stroke="#475569" stroke-width="1.5"/><circle cx="30" cy="33" r="20" fill="#242930"/><g stroke="${k === 'rood' ? '#ff3b30' : '#555'}" stroke-width="7" stroke-linecap="round"><line x1="19" y1="22" x2="41" y2="44"/><line x1="41" y1="22" x2="19" y2="44"/></g>`
          : `<rect x="6" y="4" width="48" height="106" rx="10" fill="#181c22" stroke="#475569" stroke-width="1.5"/>${kop('rood', 0, '#ff3b30')}${kop('geel', 1, '#ffcc00')}${kop('groen', 2, '#34c759')}`;
      const hgt = soort === 'kruis' ? 66 : 114;
      return `<figure class="bordkaart"><div class="bordbox"><svg viewBox="0 0 60 ${hgt}" style="height:108px;width:auto">${kast}</svg></div><figcaption>${esc(l.tekst || '')}</figcaption></figure>`;
    }).join('')}</div>`;
  }

  /* ---------- controlelampjes (dashboardstijl) ---------- */
  const SYM = {
    dimlicht: ['#22c55e', 'Dimlicht', '<path d="M30 14 Q16 14 16 30 Q16 46 30 46 Z" fill="currentColor"/><path d="M36 18 L52 22 M36 26 L52 30 M36 34 L52 38 M36 42 L52 46" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'],
    grootlicht: ['#3b82f6', 'Grootlicht', '<path d="M30 14 Q16 14 16 30 Q16 46 30 46 Z" fill="currentColor"/><path d="M36 18 H54 M36 26 H54 M36 34 H54 M36 42 H54" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'],
    stadslicht: ['#22c55e', 'Stadslicht / parkeerlicht', '<path d="M22 18 Q12 30 22 42 M10 18 Q0 30 10 42 M38 18 Q48 30 38 42 M50 18 Q60 30 50 42" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="30" cy="30" r="5" fill="currentColor"/>'],
    mistvoor: ['#22c55e', 'Mistlicht voor', '<path d="M24 14 Q10 14 10 30 Q10 46 24 46 Z" fill="currentColor"/><path d="M30 18 L46 22 M30 30 L46 30 M30 42 L46 38" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M38 12 Q34 30 38 48" stroke="currentColor" stroke-width="3" fill="none"/>'],
    mistachter: ['#f59e0b', 'Mistachterlicht', '<path d="M36 14 Q50 14 50 30 Q50 46 36 46 Z" fill="currentColor"/><path d="M30 20 H12 M30 30 H12 M30 40 H12" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M22 12 Q26 30 22 48" stroke="currentColor" stroke-width="3" fill="none"/>'],
    alarm: ['#ef4444', 'Alarmlichten (gevarendriehoek)', '<path d="M30 8 L54 50 H6 Z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/><path d="M30 22 L42 44 H18 Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>'],
    richting: ['#22c55e', 'Richtingaanwijzer', '<path d="M6 30 L20 18 V26 H28 V34 H20 V42 Z M54 30 L40 18 V26 H32 V34 H40 V42 Z" fill="currentColor"/>'],
    rem: ['#ef4444', 'Remsysteem / handrem', '<circle cx="30" cy="30" r="14" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 16 Q4 30 12 44 M48 16 Q56 30 48 44" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M30 21 V32 M30 37 V39" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'],
    olie: ['#ef4444', 'Oliedruk', '<path d="M8 36 H40 L52 26 L56 30 L44 42 H8 Z" fill="currentColor"/><path d="M14 36 V28 H30 V36 M22 28 V22 H16 M50 36 q2 6 0 8" stroke="currentColor" stroke-width="3" fill="none"/>'],
    motor: ['#f59e0b', 'Motorstoring', '<path d="M12 22 H40 L46 28 H52 V40 H46 L40 46 H18 L12 40 Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M22 22 V16 H34 V22 M6 30 V38" stroke="currentColor" stroke-width="4"/>'],
    accu: ['#ef4444', 'Accu / dynamo', '<rect x="8" y="18" width="44" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="4"/><path d="M16 18 V12 H22 V18 M38 18 V12 H44 V18 M16 32 H24 M38 28 V36 M34 32 H42" stroke="currentColor" stroke-width="4"/>'],
    temperatuur: ['#ef4444', 'Koelvloeistoftemperatuur', '<path d="M30 8 V36" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="40" r="6" fill="currentColor"/><path d="M30 14 H38 M30 22 H38 M30 30 H38 M8 50 q6 -4 11 0 t11 0 t11 0 t11 0" stroke="currentColor" stroke-width="3" fill="none"/>'],
    gordel: ['#ef4444', 'Gordel niet om', '<circle cx="30" cy="12" r="6" fill="currentColor"/><path d="M18 52 V30 Q18 22 30 22 Q42 22 42 30 V52" fill="currentColor"/><path d="M20 24 L42 48" stroke="#111827" stroke-width="4.5"/>'],
    bandenspanning: ['#f59e0b', 'Bandenspanning te laag', '<path d="M14 18 Q8 30 14 46 H46 Q52 30 46 18" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M30 24 V36 M30 41 V43" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'],
    abs: ['#f59e0b', 'ABS-storing', '<circle cx="30" cy="30" r="14" fill="none" stroke="currentColor" stroke-width="4"/><text x="30" y="35" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="12" fill="currentColor">ABS</text>'],
    acc: ['#22c55e', 'Adaptive Cruise Control (ACC)', '<circle cx="24" cy="34" r="14" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M24 34 L32 24 M42 20 H54 M42 28 H54 M42 36 H54" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>'],
    lka: ['#22c55e', 'Rijstrookassistent (LKA)', '<path d="M16 50 L22 10 M44 50 L38 10" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><rect x="25" y="24" width="10" height="18" rx="3" fill="currentColor"/>'],
    bsm: ['#f59e0b', 'Dodehoekdetectie (BSM)', '<rect x="10" y="16" width="14" height="22" rx="3" fill="currentColor"/><rect x="34" y="26" width="14" height="22" rx="3" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M26 26 Q32 22 36 24 M26 32 Q31 29 34 31" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'],
    aeb: ['#ef4444', 'Noodremsysteem (AEB)', '<rect x="8" y="26" width="18" height="14" rx="3" fill="currentColor"/><rect x="36" y="26" width="16" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M28 14 L32 22 L28 24 L33 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'],
    parkeersensor: ['#38bdf8', 'Parkeersensoren', '<text x="20" y="38" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="24" fill="currentColor">P</text><path d="M34 22 Q40 30 34 38 M41 16 Q50 30 41 44" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>'],
  };
  function symbolen(s) {
    return `<div class="dash-tray">${(s.items || []).map(it => {
      const k = typeof it === 'string' ? it : it.code;
      const d = SYM[k]; if (!d) return '';
      return `<figure class="dash-item"><div class="dash-icon" style="color:${d[0]}"><svg viewBox="0 0 60 60">${d[2]}</svg></div><figcaption>${esc((typeof it === 'object' && it.tekst) || d[1])}</figcaption></figure>`;
    }).join('')}</div>`;
  }

  /* ---------- fotorealistische CBR-situatie met optionele HUD (snelheid, route, bord-badge) ---------- */
  function foto(s) {
    const ROUTE = { links: '↩ Jij wilt linksaf', rechts: '↪ Jij wilt rechtsaf', rechtdoor: '↑ Jij wilt rechtdoor' };
    const bordenHTML = (s.borden && s.borden.length && window.bordSVG)
      ? `<div class="foto-borden">${s.borden.map(b => `<span class="foto-bord">${window.bordSVG(b.code, b.waarde)}</span>`).join('')}</div>` : '';
    const speedHTML = s.snelheid != null ? `<span class="foto-hud foto-speed"><b>${esc(s.snelheid)}</b> km/u</span>` : '';
    const routeHTML = s.route && ROUTE[s.route] ? `<span class="foto-hud foto-route">${ROUTE[s.route]}</span>` : '';
    return `<div class="foto-wrap"><img class="foto-img" src="${esc(s.src)}" alt="${esc(s.alt || 'Verkeerssituatie vanuit de bestuurdersstoel')}" loading="lazy">${bordenHTML}${speedHTML}${routeHTML}</div>`;
  }

  window.beeldSVG = function (spec) {
    if (!spec) return '';
    try {
      switch (spec.type) {
        case 'foto': return foto(spec);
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
  window.BEELD_TYPES = ['foto', 'zicht', 'boven', 'plattegrond', 'borden', 'bord', 'lichten', 'symbolen'];
  window.BEELD_SYMBOLEN = Object.keys(SYM);
})();
