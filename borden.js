/* Eigen SVG-tekeningen van Nederlandse verkeersborden (vereenvoudigd), op basis van de omschrijvingen in Bijlage 1 RVV. */
(function () {
  const RED = '#d0021b', BLUE = '#1f5fbf', YEL = '#f5c400', INK = '#111';
  let uid = 0;
  const wrap = (inner, label) =>
    `<svg class="bord" viewBox="0 0 100 100" role="img" aria-label="${label}">${inner}</svg>`;
  const ring = (fill = '#fff') =>
    `<circle cx="50" cy="50" r="46" fill="${RED}"/><circle cx="50" cy="50" r="35" fill="${fill}"/>`;
  const num = (v, color = INK, size = 34, y = 50) =>
    `<text x="50" y="${y}" dy=".35em" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${size}" fill="${color}">${v}</text>`;
  const blueSq = (inner) => `<rect x="6" y="6" width="88" height="88" rx="10" fill="${BLUE}" stroke="#fff" stroke-width="3"/>${inner}`;
  const blueRond = (inner) => `<circle cx="50" cy="50" r="46" fill="${BLUE}" stroke="#fff" stroke-width="3"/>${inner}`;
  const tri = (up) => up
    ? `<path d="M50 8 L94 88 H6 Z" fill="${RED}" stroke="${RED}" stroke-width="4" stroke-linejoin="round"/><path d="M50 27 L79 79 H21 Z" fill="#fff"/>`
    : `<path d="M6 12 H94 L50 92 Z" fill="${RED}" stroke="${RED}" stroke-width="4" stroke-linejoin="round"/><path d="M24 21 H76 L50 70 Z" fill="#fff"/>`;
  const warn = (icon) => tri(true) + `<g transform="translate(50 62)">${icon}</g>`; // icoon in lokaal assenstelsel rond (0,0), ca. 30 breed
  const diamond = `<rect x="18" y="18" width="64" height="64" transform="rotate(45 50 50)" fill="#fff" stroke="#222" stroke-width="1.5"/><rect x="29" y="29" width="42" height="42" transform="rotate(45 50 50)" fill="${YEL}"/>`;
  const stripes = (clip, color = '#111') => `<g clip-path="url(#${clip})" stroke="${color}" stroke-width="3.5">${[-30,-15,0,15,30].map(o=>`<line x1="${20+o}" y1="90" x2="${80+o}" y2="10"/>`).join('')}</g>`;
  const einde = (inner, shape) => { // grijs/zwart gestreept "einde"-bord
    const id = 'e' + (++uid);
    return `<defs><clipPath id="${id}">${shape}</clipPath></defs>${inner}${stripes(id, 'rgba(0,0,0,.8)')}`;
  };
  const schuin = `<line x1="16" y1="84" x2="84" y2="16" stroke="${RED}" stroke-width="7"/>`;
  const verbod = (icon) => ring() + `<g transform="translate(50 50)">${icon}</g>`;

  /* ---------- pictogrammen (lokaal, rond 0,0) ---------- */
  const S = (c, w = 3.6) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const voetganger = (c = INK, s = 1) => `<g transform="scale(${s})"><circle cx="1" cy="-15" r="4" fill="${c}"/><path d="M1 -10 L-1 4 M-1 4 L-7 16 M-1 4 L5 9 L6 16 M0 -7 L-7 -1 M0 -7 L7 -2" ${S(c, 4)}/></g>`;
  const fiets = (c = INK, s = 1) => `<g transform="scale(${s})" ${S(c, 3)}><circle cx="-11" cy="7" r="7.5"/><circle cx="11" cy="7" r="7.5"/><path d="M-11 7 L-3 -6 H8 L11 7 M-3 -6 L1 7 H-11 M5 -11 H10 M8 -6 L5 -11"/></g>`;
  const brommer = (c = INK, s = 1) => `<g transform="scale(${s})"><g ${S(c, 3)}><circle cx="-11" cy="8" r="6.5"/><circle cx="11" cy="8" r="6.5"/><path d="M-11 8 L-2 8 L4 -2 H10 L11 8 M7 -2 L5 -9 H10"/></g><rect x="-10" y="-2" width="10" height="5" rx="2" fill="${c}"/></g>`;
  const autoZij = (c = INK, s = 1) => `<g transform="scale(${s})" fill="${c}"><path d="M-17 3 L-12 -6 Q-10 -9 -6 -9 H6 Q10 -9 12 -6 L17 3 Z"/><rect x="-20" y="2" width="40" height="8" rx="3"/><circle cx="-11" cy="11" r="4"/><circle cx="11" cy="11" r="4"/></g>`;
  const autoVoor = (c = INK, s = 1) => `<g transform="scale(${s})" fill="${c}"><path d="M-14 -2 L-10 -12 H10 L14 -2 Z"/><rect x="-17" y="-3" width="34" height="12" rx="3"/><rect x="-16" y="8" width="7" height="6" rx="1"/><rect x="9" y="8" width="7" height="6" rx="1"/><circle cx="-10" cy="3" r="2.5" fill="#fff"/><circle cx="10" cy="3" r="2.5" fill="#fff"/></g>`;
  const vracht = (c = INK, s = 1) => `<g transform="scale(${s})" fill="${c}"><rect x="-21" y="-12" width="27" height="19" rx="1"/><path d="M8 -6 H15 L21 1 V7 H8 Z"/><circle cx="-14" cy="10" r="4"/><circle cx="14" cy="10" r="4"/></g>`;
  const tram = (c = INK, s = 1) => `<g transform="scale(${s})"><path d="M-6 -18 L0 -13 L6 -18 M0 -13 V-10" ${S(c, 2)}/><rect x="-11" y="-10" width="22" height="24" rx="4" fill="${c}"/><rect x="-8" y="-7" width="16" height="7" rx="1" fill="#fff"/><circle cx="-6" cy="8" r="2" fill="#fff"/><circle cx="6" cy="8" r="2" fill="#fff"/></g>`;
  const motor = (c = INK, s = 1) => `<g transform="scale(${s})"><g ${S(c, 3)}><circle cx="-12" cy="8" r="6.5"/><circle cx="12" cy="8" r="6.5"/></g><path d="M-12 8 L-4 -2 H6 L12 8 Z M4 -2 L8 -8" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/></g>`;
  const kind = (c = INK) => `<g transform="translate(-7 0) scale(.95)">${voetganger(c)}</g><g transform="translate(9 4) scale(.7)">${voetganger(c)}</g>`;
  const pijl = (d, c = '#fff', w = 8) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const kop = (x, y, rot, c = '#fff', s = 1) => `<path d="M0 -9 L9 3 H-9 Z" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="${c}"/>`;
  const naamBord = (bg, fg, tekst) => `<rect x="4" y="24" width="92" height="52" rx="6" fill="${bg}" stroke="${fg}" stroke-width="2.5"/>` +
    `<text x="50" y="50" dy=".35em" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${Math.min(18, 150 / Math.max(6, tekst.length))}" fill="${fg}">${tekst}</text>`;

  const DEF = {
    /* A: snelheid */
    A1: (v) => [ring() + num(v ?? 50), `Bord A1: maximumsnelheid ${v ?? ''}`],
    A2: (v) => [einde(`<circle cx="50" cy="50" r="46" fill="#fff" stroke="#333" stroke-width="2"/>${num(v ?? 50, '#888')}`, '<circle cx="50" cy="50" r="40"/>'), `Bord A2: einde maximumsnelheid ${v ?? ''}`],
    A4: (v) => [blueSq(num(v ?? 50, '#fff', 38)), `Bord A4: adviessnelheid ${v ?? ''}`],
    A5: (v) => [blueSq(num(v ?? 50, '#fff', 38)) + `<line x1="14" y1="86" x2="86" y2="14" stroke="#111" stroke-width="5"/>`, `Bord A5: einde adviessnelheid ${v ?? ''}`],
    /* B: voorrang */
    B1: () => [diamond, 'Bord B1: voorrangsweg'],
    B2: () => [einde(diamond, '<rect x="18" y="18" width="64" height="64" transform="rotate(45 50 50)"/>'), 'Bord B2: einde voorrangsweg'],
    B3: () => [tri(true) + `<rect x="46" y="38" width="8" height="38" fill="#111"/><rect x="34" y="55" width="32" height="4" fill="#111"/>`, 'Bord B3: voorrangskruispunt'],
    B4: () => [tri(true) + `<rect x="46" y="38" width="8" height="38" fill="#111"/><rect x="33" y="55" width="15" height="4" fill="#111"/>`, 'Bord B4: voorrangskruispunt, zijweg links'],
    B5: () => [tri(true) + `<rect x="46" y="38" width="8" height="38" fill="#111"/><rect x="52" y="55" width="15" height="4" fill="#111"/>`, 'Bord B5: voorrangskruispunt, zijweg rechts'],
    B6: () => [tri(false), 'Bord B6: verleen voorrang'],
    B7: () => [`<path d="M31 4 H69 L96 31 V69 L69 96 H31 L4 69 V31 Z" fill="${RED}" stroke="#fff" stroke-width="3"/>` + num('STOP', '#fff', 24), 'Bord B7: stop, verleen voorrang'],
    /* C: geslotenverklaringen */
    C1: () => [ring(), 'Bord C1: gesloten in beide richtingen'],
    C2: () => [`<circle cx="50" cy="50" r="46" fill="${RED}"/><rect x="18" y="42" width="64" height="16" fill="#fff"/>`, 'Bord C2: eenrichtingsweg, in deze richting gesloten'],
    C3: () => [`<rect x="4" y="30" width="92" height="40" rx="5" fill="${BLUE}" stroke="#fff" stroke-width="3"/>${pijl('M14 50 H72', '#fff', 9)}${kop(80, 50, 90, '#fff', 1.6)}`, 'Bord C3: eenrichtingsweg'],
    C4: () => [blueSq(pijl('M50 82 V34', '#fff', 10) + kop(50, 28, 0, '#fff', 1.9)), 'Bord C4: eenrichtingsweg'],
    C6: () => [verbod(autoZij(INK, 1.2)), 'Bord C6: gesloten voor auto’s (motorvoertuigen op meer dan twee wielen)'],
    C7: () => [verbod(vracht(INK, 1.15)), 'Bord C7: gesloten voor vrachtauto’s'],
    C11: () => [verbod(motor(INK, 1.15)), 'Bord C11: gesloten voor motorfietsen'],
    C12: () => [ring() + `<g transform="translate(50 39)">${autoZij(INK, .85)}</g><g transform="translate(50 61)">${motor(INK, .8)}</g>`, 'Bord C12: gesloten voor alle motorvoertuigen'],
    C14: () => [verbod(fiets(INK, 1.15)), 'Bord C14: gesloten voor fietsen'],
    C16: () => [verbod(voetganger(INK, 1.15)), 'Bord C16: gesloten voor voetgangers'],
    C19: (v) => [ring() + `<path d="M50 22 L42 31 H58 Z M50 78 L42 69 H58 Z" fill="${INK}"/>` + num(v ?? '3,5 m', INK, 15), `Bord C19: gesloten voor voertuigen hoger dan ${v ?? '3,5 m'}`],
    C22e: () => [ring() + `<g transform="translate(50 50)">${autoZij(INK, 1.05)}</g><path d="M28 64 q4 -4 8 0" ${S('#555', 2.5)}/>`, 'Bord C22e: milieuzone (geslotenverklaring vanwege emissie-eisen)'],
    /* D: gebodsborden */
    D1: () => [blueRond(`<g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round">${[0,120,240].map(a=>`<path d="M50 22 A28 28 0 0 0 26 36" transform="rotate(${a} 50 50)"/>`).join('')}</g><g fill="#fff">${[0,120,240].map(a=>`<path d="M20 30 L34 30 L24 44 Z" transform="rotate(${a} 50 50)"/>`).join('')}</g>`), 'Bord D1: rotonde, verplichte rijrichting'],
    D2: (v) => { const l = v === 'links'; return [blueRond(pijl(l ? 'M68 30 L36 62' : 'M32 30 L64 62', '#fff', 9) + kop(l ? 32 : 68, 66, l ? 225 : 135, '#fff', 1.7)), `Bord D2: voorbijgaan aan de ${l ? 'linker' : 'rechter'}zijde`]; },
    D4: (v) => { const r = { links: 270, rechts: 90 }[v] ?? 0; return [blueRond(`<g transform="rotate(${r} 50 50)">${pijl('M50 78 V36', '#fff', 10)}${kop(50, 30, 0, '#fff', 1.9)}</g>`), `Bord D4: verplichte rijrichting ${v || 'rechtdoor'}`]; },
    D5: (v) => { const l = v === 'links'; return [blueRond(`<g transform="${l ? 'translate(100 0) scale(-1 1)' : ''}">${pijl('M42 78 V52 Q42 40 54 40 H62', '#fff', 10)}${kop(68, 40, 90, '#fff', 1.9)}</g>`), `Bord D5: verplichte rijrichting ${l ? 'links' : 'rechts'}af`]; },
    /* E: parkeren */
    E1: () => [`<circle cx="50" cy="50" r="46" fill="${RED}"/><circle cx="50" cy="50" r="36" fill="${BLUE}"/><line x1="25" y1="25" x2="75" y2="75" stroke="${RED}" stroke-width="10"/>`, 'Bord E1: parkeerverbod'],
    E2: () => [`<circle cx="50" cy="50" r="46" fill="${RED}"/><circle cx="50" cy="50" r="36" fill="${BLUE}"/><path d="M25 25 L75 75 M75 25 L25 75" stroke="${RED}" stroke-width="10"/>`, 'Bord E2: verbod stil te staan'],
    E4: () => [blueSq(num('P', '#fff', 56)), 'Bord E4: parkeergelegenheid'],
    E5: () => [blueSq(num('TAXI', '#fff', 22)), 'Bord E5: taxistandplaats'],
    E6: () => [blueSq(num('P', '#fff', 40, 32) + `<g transform="translate(50 68) scale(.9)" ${S('#fff', 4)}><circle cx="2" cy="-14" r="3.5" fill="#fff" stroke="none"/><path d="M2 -9 V2 H12 L16 12 M2 -4 H10"/><path d="M-4 -3 A11 11 0 1 0 10 10"/></g>`), 'Bord E6: gehandicaptenparkeerplaats'],
    E7: () => [blueSq(num('P', '#fff', 40, 30) + `<g transform="translate(50 68)">${vracht('#fff', .9)}</g>`), 'Bord E7: laden en lossen'],
    E8c: () => [blueSq(num('P', '#fff', 40, 30) + `<g transform="translate(50 68)"><rect x="-12" y="-12" width="16" height="24" rx="3" fill="#fff"/><path d="M4 -4 H10 V8" ${S('#fff', 3)}/><path d="M-5 -8 L-9 0 H-3 L-7 8" ${S(BLUE, 2.5)}/></g>`), 'Bord E8c: parkeren alleen voor opladen van elektrische voertuigen'],
    E9: () => [blueSq(num('P', '#fff', 40, 30) + `<rect x="18" y="56" width="64" height="22" rx="3" fill="#fff"/>${num('vergunning', BLUE, 11, 67)}`), 'Bord E9: parkeren alleen voor vergunninghouders'],
    E10: () => [`<rect x="10" y="4" width="80" height="92" rx="6" fill="#fff" stroke="#222" stroke-width="2"/><rect x="20" y="12" width="60" height="42" rx="6" fill="${BLUE}"/>${num('P', '#fff', 34, 33)}<rect x="30" y="60" width="40" height="30" rx="3" fill="${BLUE}"/><circle cx="50" cy="75" r="10" fill="#fff"/><path d="M50 75 V68 M50 75 H56" ${S(BLUE, 2)}/>`, 'Bord E10: parkeerschijfzone'],
    /* F: inhalen, tegemoetkomend verkeer, busbaan */
    F1: () => [ring() + `<g transform="translate(38 50)">${autoVoor(RED, .7)}</g><g transform="translate(62 50)">${autoVoor(INK, .7)}</g>`, 'Bord F1: inhaalverbod voor motorvoertuigen'],
    F2: () => [einde(`<circle cx="50" cy="50" r="46" fill="#fff" stroke="#333" stroke-width="2"/><g transform="translate(38 50)">${autoVoor('#999', .7)}</g><g transform="translate(62 50)">${autoVoor('#999', .7)}</g>`, '<circle cx="50" cy="50" r="40"/>'), 'Bord F2: einde inhaalverbod'],
    F3: () => [ring() + `<g transform="translate(38 50)">${autoVoor(INK, .7)}</g><g transform="translate(62 50)">${vracht(RED, .6)}</g>`, 'Bord F3: inhaalverbod voor vrachtauto’s'],
    F5: () => [ring() + `${pijl('M38 26 V64', INK, 6)}${kop(38, 70, 180, INK, 1.2)}${pijl('M62 74 V36', RED, 6)}${kop(62, 30, 0, RED, 1.2)}`, 'Bord F5: tegemoetkomend verkeer voor laten gaan'],
    F6: () => [blueSq(`${pijl('M38 22 V66', RED, 7)}${kop(38, 72, 180, RED, 1.4)}${pijl('M62 80 V34', '#fff', 7)}${kop(62, 28, 0, '#fff', 1.4)}`), 'Bord F6: voorrang ten opzichte van tegemoetkomend verkeer'],
    F7: () => [ring() + `<path d="M40 72 V44 Q40 30 52 30 Q64 30 64 44 V52" ${S(INK, 6)}/>${kop(64, 58, 180, INK, 1.1)}${schuin}`, 'Bord F7: keerverbod'],
    F13: () => [blueSq(num('BUS', '#fff', 26)), 'Bord F13: busbaan'],
    /* G: wegtypen */
    G1: () => [blueSq(`<path d="M30 88 L44 30 M70 88 L56 30" stroke="#fff" stroke-width="6"/><path d="M50 88 V74 M50 64 V52 M50 44 V36" stroke="#fff" stroke-width="4"/><rect x="18" y="22" width="64" height="10" rx="2" fill="#fff"/>`), 'Bord G1: autosnelweg'],
    G2: () => [blueSq(`<path d="M30 88 L44 30 M70 88 L56 30" stroke="#fff" stroke-width="6"/><path d="M50 88 V74 M50 64 V52 M50 44 V36" stroke="#fff" stroke-width="4"/><rect x="18" y="22" width="64" height="10" rx="2" fill="#fff"/>`) + `<line x1="12" y1="88" x2="88" y2="12" stroke="${RED}" stroke-width="7"/>`, 'Bord G2: einde autosnelweg'],
    G3: () => [blueSq(`<g transform="translate(50 54)">${autoZij('#fff', 1.6)}</g>`), 'Bord G3: autoweg'],
    G4: () => [blueSq(`<g transform="translate(50 54)">${autoZij('#fff', 1.6)}</g>`) + `<line x1="12" y1="88" x2="88" y2="12" stroke="${RED}" stroke-width="7"/>`, 'Bord G4: einde autoweg'],
    G5: () => [blueSq(`<path d="M14 50 L30 36 L46 50 V70 H14 Z" fill="#fff"/><circle cx="62" cy="40" r="6" fill="#fff"/><path d="M62 47 V66 M62 66 L55 80 M62 66 L69 80 M53 54 H71" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="56" r="4" fill="#fff"/><path d="M80 61 V72" stroke="#fff" stroke-width="4" stroke-linecap="round"/><rect x="12" y="80" width="76" height="4" fill="#fff"/>`), 'Bord G5: erf'],
    G6: () => [blueSq(`<path d="M14 50 L30 36 L46 50 V70 H14 Z" fill="#fff"/><circle cx="62" cy="40" r="6" fill="#fff"/><path d="M62 47 V66 M62 66 L55 80 M62 66 L69 80 M53 54 H71" stroke="#fff" stroke-width="5" stroke-linecap="round"/><rect x="12" y="80" width="76" height="4" fill="#fff"/>`) + `<line x1="12" y1="88" x2="88" y2="12" stroke="${RED}" stroke-width="7"/>`, 'Bord G6: einde erf'],
    G7: () => [blueRond(`<g transform="translate(50 52)">${voetganger('#fff', 1.6)}</g>`), 'Bord G7: voetpad'],
    G11: () => [blueRond(`<g transform="translate(50 52)">${fiets('#fff', 1.5)}</g>`), 'Bord G11: verplicht fietspad'],
    G12a: () => [blueSq(`<g transform="translate(50 32)">${fiets('#fff', 1.05)}</g><g transform="translate(50 68)">${brommer('#fff', 1.05)}</g>`), 'Bord G12a: fiets/bromfietspad'],
    G13: () => [`<rect x="4" y="28" width="92" height="44" rx="6" fill="#111" stroke="#fff" stroke-width="2"/>${num('fietspad', '#fff', 17)}`, 'Bord G13: onverplicht fietspad'],
    /* H: bebouwde kom */
    H1: (v) => [naamBord(BLUE, '#fff', v || 'Rijrijp'), `Bord H1: begin bebouwde kom ${v || ''}`],
    H2: (v) => [naamBord(BLUE, '#fff', v || 'Rijrijp') + `<line x1="10" y1="72" x2="90" y2="28" stroke="${RED}" stroke-width="7"/>`, `Bord H2: einde bebouwde kom ${v || ''}`],
    /* J: waarschuwingsborden */
    J1: () => [warn(`<path d="M-16 10 Q-12 2 -8 10 Q-4 2 0 10 Q4 2 8 10 Q12 2 16 10" ${S(INK, 3.5)}/><path d="M-16 0 H16" ${S(INK, 2)} opacity="0"/>`), 'Bord J1: slecht wegdek'],
    J2: () => [warn(`<path d="M-5 15 V0 Q-5 -11 9 -13" ${S(INK, 5.5)}/>`), 'Bord J2: bocht naar rechts'],
    J3: () => [warn(`<path d="M5 15 V0 Q5 -11 -9 -13" ${S(INK, 5.5)}/>`), 'Bord J3: bocht naar links'],
    J8: () => [warn(`<path d="M0 14 V-14 M-14 0 H14" ${S(INK, 5)}/>`), 'Bord J8: gevaarlijk kruispunt'],
    J9: () => [warn(`<g fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round">${[0,120,240].map(a=>`<path d="M0 -11 A11 11 0 0 0 -9.5 -5.5" transform="rotate(${a})"/>`).join('')}</g><g fill="${INK}">${[0,120,240].map(a=>`<path d="M-13 -8 L-6 -8 L-11 -1 Z" transform="rotate(${a})"/>`).join('')}</g>`), 'Bord J9: rotonde'],
    J10: () => [warn(`<path d="M-14 2 H14" stroke="${INK}" stroke-width="5"/><path d="M-10 2 H-4 M2 2 H8" stroke="#fff" stroke-width="3"/><path d="M-14 -4 V14 M14 -4 V14" stroke="${INK}" stroke-width="2.5"/>`), 'Bord J10: overweg met slagbomen'],
    J11: () => [warn(`<g fill="${INK}"><rect x="-16" y="-4" width="20" height="11" rx="2"/><rect x="4" y="-12" width="11" height="19" rx="1"/><rect x="-12" y="-12" width="4" height="8"/><circle cx="-10" cy="10" r="4"/><circle cx="0" cy="10" r="4"/><circle cx="10" cy="10" r="4"/></g><rect x="6" y="-9" width="7" height="6" fill="#fff"/><path d="M-19 15 H19" stroke="${INK}" stroke-width="2"/>`), 'Bord J11: overweg zonder slagbomen'],
    J14: () => [warn(`<g transform="translate(0 0)">${tram(INK, .75)}</g>`), 'Bord J14: tram'],
    J15: () => [warn(`<path d="M-16 12 H16" stroke="${INK}" stroke-width="3"/><path d="M-14 8 L-2 -8 M14 8 L2 -8" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M-18 16 q4 -3 8 0 t8 0 t8 0 t8 0" ${S(INK, 1.8)}/>`), 'Bord J15: beweegbare brug'],
    J16: () => [warn(`<circle cx="4" cy="-12" r="3.5" fill="${INK}"/><path d="M3 -8 L-3 4 L-8 14 M-3 4 L3 14 M2 -6 L-10 -4 M-10 -4 L-12 12" ${S(INK, 3.6)}/><path d="M6 10 Q12 4 18 10 Z" fill="${INK}"/>`), 'Bord J16: werk in uitvoering'],
    J17: () => [warn(`<path d="M-10 14 V4 L-4 -4 V-14 M10 14 V4 L4 -4 V-14" ${S(INK, 4)}/>`), 'Bord J17: rijbaanversmalling'],
    J20: () => [warn(`<g transform="translate(0 -4)">${autoZij(INK, .7)}</g><path d="M-14 8 q4 6 0 10 M0 8 q-4 6 0 10 M12 8 q4 6 0 10" ${S(INK, 2.5)}/>`), 'Bord J20: slipgevaar'],
    J21: () => [warn(kind(INK)), 'Bord J21: kinderen'],
    J22: () => [warn(`<g transform="translate(0 -2) scale(.85)">${voetganger(INK)}</g><path d="M-16 15 H-10 M-6 15 H0 M4 15 H10 M14 15 H18" stroke="${INK}" stroke-width="3"/>`), 'Bord J22: voetgangersoversteekplaats'],
    J23: () => [warn(voetganger(INK)), 'Bord J23: voetgangers'],
    J24: () => [warn(`<g transform="translate(0 2)">${fiets(INK, .85)}</g>`), 'Bord J24: fietsers en bromfietsers'],
    J27: () => [warn(`<path d="M-16 -2 L-10 -6 L6 -6 L10 -11 L9 -16 L12 -12 L15 -16 L14 -10 L17 -8 L14 -5 L11 -4 L9 2 L13 14 L10 14 L5 4 L-6 4 L-12 14 L-15 14 L-11 2 Z" fill="${INK}"/>`), 'Bord J27: groot wild'],
    J29: () => [warn(`${pijl('M-6 14 V-6', INK, 4)}${kop(-6, -10, 0, INK, .8)}${pijl('M6 -14 V6', RED, 4)}${kop(6, 10, 180, RED, .8)}`), 'Bord J29: tegenliggers'],
    J32: () => [warn(`<rect x="-6" y="-17" width="12" height="32" rx="3" fill="${INK}"/><circle cx="0" cy="-10" r="3.6" fill="${RED}"/><circle cx="0" cy="-1" r="3.6" fill="${YEL}"/><circle cx="0" cy="8" r="3.6" fill="#1f9d55"/>`), 'Bord J32: verkeerslichten'],
    J33: () => [warn(`<g transform="translate(0 6)">${autoVoor(INK, .55)}</g><g transform="translate(0 -6)">${autoVoor(INK, .45)}</g>`), 'Bord J33: file'],
    J37: () => [warn(`<rect x="-3.2" y="-16" width="6.4" height="22" rx="2" fill="${INK}"/><circle cx="0" cy="12" r="3.6" fill="${INK}"/>`), 'Bord J37: gevaar'],
    J38: () => [warn(`<path d="M-18 12 H-8 Q0 -4 8 12 H18" ${S(INK, 4)}/>`), 'Bord J38: verkeersdrempel'],
    /* L: informatie */
    L2: () => [blueSq(`<path d="M50 14 L88 86 H12 Z" fill="#fff"/><g transform="translate(52 58) scale(1.1)">${voetganger(INK)}</g><path d="M26 80 H36 M42 80 H52 M58 80 H68 M74 80 H78" stroke="${INK}" stroke-width="4"/>`), 'Bord L2: voetgangersoversteekplaats'],
    L3: () => [blueSq(`<rect x="22" y="22" width="56" height="56" rx="4" fill="#fff"/><g transform="translate(50 50)"><rect x="-18" y="-14" width="36" height="24" rx="4" fill="${BLUE}"/><rect x="-14" y="-10" width="28" height="9" rx="1" fill="#fff"/><circle cx="-10" cy="13" r="4" fill="${BLUE}"/><circle cx="10" cy="13" r="4" fill="${BLUE}"/></g>`), 'Bord L3: bushalte'],
    L8: () => [blueSq(`<rect x="42" y="38" width="16" height="48" fill="#fff"/><rect x="22" y="20" width="56" height="16" fill="${RED}"/>`), 'Bord L8: doodlopende weg'],
  };

  window.bordSVG = function (code, value) {
    const f = DEF[code];
    if (!f) return '';
    const [inner, label] = f(value);
    return wrap(inner, label);
  };
  window.bordNaam = function (code, value) { const f = DEF[code]; return f ? f(value)[1] : code; };
  window.BORDEN_BESCHIKBAAR = Object.keys(DEF);
})();
