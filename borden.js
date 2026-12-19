/* Eigen SVG-tekeningen van Nederlandse verkeersborden (vereenvoudigd), op basis van de omschrijvingen in Bijlage 1 RVV. */
(function () {
  const RED = '#d0021b', BLUE = '#1f5fbf', YEL = '#f5c400';
  const wrap = (inner, label) =>
    `<svg class="bord" viewBox="0 0 100 100" role="img" aria-label="${label}">${inner}</svg>`;
  const ring = (fill = '#fff') =>
    `<circle cx="50" cy="50" r="46" fill="${RED}"/><circle cx="50" cy="50" r="35" fill="${fill}"/>`;
  const num = (v, color = '#111', size = 34) =>
    `<text x="50" y="50" dy=".35em" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${size}" fill="${color}">${v}</text>`;
  const blueSq = (inner) => `<rect x="6" y="6" width="88" height="88" rx="10" fill="${BLUE}" stroke="#fff" stroke-width="3"/>${inner}`;
  const tri = (up) => up
    ? `<path d="M50 8 L94 88 H6 Z" fill="${RED}" stroke="${RED}" stroke-width="4" stroke-linejoin="round"/><path d="M50 27 L79 79 H21 Z" fill="#fff"/>`
    : `<path d="M6 12 H94 L50 92 Z" fill="${RED}" stroke="${RED}" stroke-width="4" stroke-linejoin="round"/><path d="M24 21 H76 L50 70 Z" fill="#fff"/>`;
  const diamond = `<rect x="18" y="18" width="64" height="64" transform="rotate(45 50 50)" fill="#fff" stroke="#222" stroke-width="1.5"/><rect x="29" y="29" width="42" height="42" transform="rotate(45 50 50)" fill="${YEL}"/>`;
  const stripes = (clip) => `<g clip-path="url(#${clip})" stroke="#111" stroke-width="3.5">${[-30,-15,0,15,30].map(o=>`<line x1="${20+o}" y1="90" x2="${80+o}" y2="10"/>`).join('')}</g>`;

  const bike = (c) => `<g fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="31" cy="60" r="12"/><circle cx="69" cy="60" r="12"/><path d="M31 60 L44 40 H62 L69 60 M44 40 L53 60 H31 M58 33 H66 M62 40 L58 33"/></g>`;
  const car = (c) => `<g fill="${c}"><path d="M22 60 L28 44 Q30 39 36 39 H64 Q70 39 72 44 L78 60 Z"/><rect x="18" y="58" width="64" height="14" rx="4"/><circle cx="32" cy="74" r="6" fill="${c}"/><circle cx="68" cy="74" r="6" fill="${c}"/></g><rect x="34" y="44" width="32" height="12" rx="2" fill="${BLUE}"/>`;

  const DEF = {
    A1: (v) => [ring() + num(v ?? 50), `Bord A1: maximumsnelheid ${v ?? ''}`],
    A2: (v) => [`<defs><clipPath id="a2c"><circle cx="50" cy="50" r="40"/></clipPath></defs><circle cx="50" cy="50" r="46" fill="#fff" stroke="#333" stroke-width="2"/>${num(v ?? 50, '#888')}<g clip-path="url(#a2c)" stroke="#222" stroke-width="3">${[-24,-12,0,12,24].map(o=>`<line x1="${18+o}" y1="${82+o*0}" x2="${82+o}" y2="18"/>`).join('')}</g>`, `Bord A2: einde maximumsnelheid ${v ?? ''}`],
    A4: (v) => [blueSq(num(v ?? 50, '#fff', 38)), `Bord A4: adviessnelheid ${v ?? ''}`],
    B1: () => [diamond, 'Bord B1: voorrangsweg'],
    B2: () => [`<defs><clipPath id="b2c"><rect x="18" y="18" width="64" height="64" transform="rotate(45 50 50)"/></clipPath></defs>${diamond}${stripes('b2c')}`, 'Bord B2: einde voorrangsweg'],
    B3: () => [tri(true) + `<rect x="46" y="38" width="8" height="38" fill="#111"/><rect x="34" y="55" width="32" height="4" fill="#111"/>`, 'Bord B3: voorrangskruispunt'],
    B6: () => [tri(false), 'Bord B6: verleen voorrang'],
    B7: () => [`<path d="M31 4 H69 L96 31 V69 L69 96 H31 L4 69 V31 Z" fill="${RED}" stroke="#fff" stroke-width="3"/>` + num('STOP', '#fff', 24), 'Bord B7: stop, verleen voorrang'],
    C1: () => [ring(), 'Bord C1: gesloten in beide richtingen'],
    C2: () => [`<circle cx="50" cy="50" r="46" fill="${RED}"/><rect x="18" y="42" width="64" height="16" fill="#fff"/>`, 'Bord C2: eenrichtingsweg, in deze richting gesloten'],
    D1: () => [`<circle cx="50" cy="50" r="46" fill="${BLUE}" stroke="#fff" stroke-width="3"/><g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round">${[0,120,240].map(a=>`<path d="M50 22 A28 28 0 0 0 26 36" transform="rotate(${a} 50 50)"/>`).join('')}</g><g fill="#fff">${[0,120,240].map(a=>`<path d="M20 30 L34 30 L24 44 Z" transform="rotate(${a} 50 50)"/>`).join('')}</g>`, 'Bord D1: rotonde, verplichte rijrichting'],
    E1: () => [`<circle cx="50" cy="50" r="46" fill="${RED}"/><circle cx="50" cy="50" r="36" fill="${BLUE}"/><line x1="25" y1="25" x2="75" y2="75" stroke="${RED}" stroke-width="10"/>`, 'Bord E1: parkeerverbod'],
    E2: () => [`<circle cx="50" cy="50" r="46" fill="${RED}"/><circle cx="50" cy="50" r="36" fill="${BLUE}"/><path d="M25 25 L75 75 M75 25 L25 75" stroke="${RED}" stroke-width="10"/>`, 'Bord E2: verbod stil te staan'],
    E4: () => [blueSq(num('P', '#fff', 56)), 'Bord E4: parkeergelegenheid'],
    G1: () => [blueSq(`<path d="M30 88 L44 30 M70 88 L56 30" stroke="#fff" stroke-width="6"/><path d="M50 88 V74 M50 64 V52 M50 44 V36" stroke="#fff" stroke-width="4"/><rect x="18" y="22" width="64" height="10" rx="2" fill="#fff"/>`), 'Bord G1: autosnelweg'],
    G3: () => [blueSq(car('#fff')), 'Bord G3: autoweg'],
    G5: () => [blueSq(`<path d="M14 50 L30 36 L46 50 V70 H14 Z" fill="#fff"/><circle cx="62" cy="40" r="6" fill="#fff"/><path d="M62 47 V66 M62 66 L55 80 M62 66 L69 80 M53 54 H71" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="56" r="4" fill="#fff"/><path d="M80 61 V72" stroke="#fff" stroke-width="4" stroke-linecap="round"/><rect x="12" y="80" width="76" height="4" fill="#fff"/>`), 'Bord G5: erf'],
    G11: () => [`<circle cx="50" cy="50" r="46" fill="${BLUE}" stroke="#fff" stroke-width="3"/>${bike('#fff')}`, 'Bord G11: verplicht fietspad'],
  };

  window.bordSVG = function (code, value) {
    const f = DEF[code];
    if (!f) return '';
    const [inner, label] = f(value);
    return wrap(inner, label);
  };
  window.BORDEN_BESCHIKBAAR = Object.keys(DEF);
})();
