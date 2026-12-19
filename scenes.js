/* Kruispuntscènes voor "wie mag als eerste?" (hotspot): klik op het voertuig dat als eerste mag. */
(function () {
  const ANG = { S: 0, W: 90, N: 180, E: 270 };
  const C = 200;
  function rot(x, y, a) {
    const r = (a * Math.PI) / 180, dx = x - C, dy = y - C;
    return [C + dx * Math.cos(r) - dy * Math.sin(r), C + dx * Math.sin(r) + dy * Math.cos(r)];
  }
  function arrow(dir) {
    // in S-frame: voertuig rijdt omhoog vanaf (220,300)
    const p = {
      rechtdoor: 'M220 292 L220 120',
      links: 'M220 292 L220 230 Q220 180 170 180 L118 180',
      rechts: 'M220 292 L220 255 Q220 220 255 220 L285 220',
    }[dir];
    return p ? `<path d="${p}" fill="none" stroke="rgba(255,255,255,.95)" stroke-width="5" stroke-dasharray="10 8" marker-end="url(#ah)"/>` : '';
  }
  function vehicle(v) {
    if (v.type === 'tram') {
      return `<rect class="ring" x="202" y="268" width="36" height="96" rx="10" fill="none"/>
        <rect class="body" x="206" y="272" width="28" height="88" rx="8" fill="${v.kleur || '#f2c230'}" stroke="#333" stroke-width="2"/>
        <rect x="210" y="278" width="20" height="12" rx="3" fill="#cfe3ff"/><rect x="210" y="300" width="20" height="10" fill="#fff" opacity=".7"/><rect x="210" y="320" width="20" height="10" fill="#fff" opacity=".7"/>`;
    }
    if (v.type === 'fiets') {
      return `<rect class="ring" x="206" y="290" width="28" height="56" rx="10" fill="none"/>
        <g class="body"><rect x="217" y="296" width="6" height="44" rx="3" fill="#333"/><circle cx="220" cy="318" r="9" fill="${v.kleur || '#2a9d8f'}"/><rect x="210" y="306" width="20" height="5" rx="2" fill="#333"/></g>`;
    }
    return `<rect class="ring" x="202" y="292" width="36" height="58" rx="10" fill="none"/>
      <rect class="body" x="206" y="296" width="28" height="50" rx="7" fill="${v.kleur || '#3a86ff'}" stroke="#1b1b1b" stroke-width="1.5"/>
      <rect x="210" y="304" width="20" height="10" rx="2" fill="#d8ecff"/><rect x="210" y="332" width="20" height="7" rx="2" fill="#d8ecff" opacity=".8"/>`;
  }
  window.sceneSVG = function (scene) {
    let s = `<svg class="scene" viewBox="0 0 400 400" role="img" aria-label="Kruispunt van bovenaf">
      <defs><marker id="ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#fff"/></marker></defs>
      <rect width="400" height="400" fill="#8cc56b"/>
      <rect x="0" y="0" width="150" height="150" fill="#7dba5c"/><rect x="250" y="250" width="150" height="150" fill="#7dba5c"/>
      <rect x="160" y="0" width="80" height="400" fill="#555b5e"/><rect x="0" y="160" width="400" height="80" fill="#555b5e"/>`;
    (scene.onverhard || []).forEach(a => {
      s += `<g transform="rotate(${ANG[a]} 200 200)"><rect x="160" y="240" width="80" height="160" fill="#c9a86a"/><g fill="#b08d50">${[0,1,2,3,4,5].map(i=>`<circle cx="${172+(i*29)%60}" cy="${258+i*24}" r="3"/>`).join('')}</g></g>`;
    });
    // middenstrepen
    s += `<g stroke="#fff" stroke-width="3" stroke-dasharray="14 12">`;
    ['S','N','W','E'].forEach(a => { if (!(scene.onverhard || []).includes(a)) s += `<line x1="200" y1="246" x2="200" y2="400" transform="rotate(${ANG[a]} 200 200)"/>`; });
    s += `</g>`;
    (scene.tramrails || []).forEach(a => {
      s += `<g transform="rotate(${ANG[a]} 200 200)" stroke="#9aa0a3" stroke-width="2.5"><line x1="212" y1="0" x2="212" y2="400"/><line x1="228" y1="0" x2="228" y2="400"/></g>`;
    });
    (scene.haaientanden || []).forEach(a => {
      s += `<g transform="rotate(${ANG[a]} 200 200)" fill="#fff">${[0,1,2,3].map(i=>`<path d="M${202+i*10} 246 h8 l-4 9 z"/>`).join('')}</g>`;
    });
    const arms = scene.arms || {};
    Object.keys(arms).forEach(a => {
      const v = arms[a];
      s += `<g transform="rotate(${ANG[a]} 200 200)">${arrow(v.dir)}</g>`;
    });
    Object.keys(arms).forEach(a => {
      const v = arms[a];
      s += `<g class="veh" data-veh="${a}" transform="rotate(${ANG[a]} 200 200)">${vehicle(v)}</g>`;
      const [lx, ly] = rot(220, v.type === 'tram' ? 378 : 368, ANG[a]);
      const tx = Math.min(370, Math.max(30, lx)), ty = Math.min(392, Math.max(14, ly));
      s += `<g pointer-events="none"><rect x="${tx-30}" y="${ty-12}" width="60" height="22" rx="11" fill="rgba(0,0,0,.65)"/><text x="${tx}" y="${ty+4}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="-apple-system,Arial">${v.label}</text></g>`;
    });
    return s + `</svg>`;
  };

  const JIJ = { type: 'auto', kleur: '#e63946', label: 'Jij' };
  window.SCENE_VRAGEN = [
    { id: 'kruispunt-001', module: 'voorrang', type: 'hotspot', niveau: 1,
      vraag: 'Gelijkwaardig kruispunt (geen borden, geen haaientanden). Wie mag als eerste?',
      scene: { arms: { S: { ...JIJ, dir: 'rechtdoor' }, E: { type: 'auto', label: 'Auto', dir: 'rechtdoor' } } },
      antwoord: 'E', uitleg: 'De auto komt voor jou van rechts. Op een gelijkwaardig kruispunt gaat verkeer van rechts voor.', bron: 'RVV art. 15 lid 1' },
    { id: 'kruispunt-002', module: 'voorrang', type: 'hotspot', niveau: 2,
      vraag: 'Gelijkwaardig kruispunt. Van links nadert een tram. Wie mag als eerste?',
      scene: { tramrails: ['W'], arms: { S: { ...JIJ, dir: 'rechtdoor' }, W: { type: 'tram', label: 'Tram', dir: 'rechtdoor' } } },
      antwoord: 'W', uitleg: 'Op een kruispunt verleen je voorrang aan een tram, ook als die van links komt. Dit is een uitzondering op "rechts gaat voor".', bron: 'RVV art. 15 lid 2b' },
    { id: 'kruispunt-003', module: 'voorrang', type: 'hotspot', niveau: 1,
      vraag: 'Er staan haaientanden op jouw weg. Wie mag als eerste?',
      scene: { haaientanden: ['S', 'N'], arms: { S: { ...JIJ, dir: 'rechtdoor' }, W: { type: 'auto', kleur: '#8338ec', label: 'Auto', dir: 'rechtdoor' } } },
      antwoord: 'W', uitleg: 'Haaientanden betekenen: voorrang verlenen aan al het verkeer op de kruisende weg, dus ook aan verkeer van links.', bron: 'RVV art. 80' },
    { id: 'kruispunt-004', module: 'voorrang', type: 'hotspot', niveau: 2,
      vraag: 'Jij slaat linksaf, de tegenligger slaat rechtsaf. Wie mag als eerste?',
      scene: { arms: { S: { ...JIJ, dir: 'links' }, N: { type: 'auto', kleur: '#ffbe0b', label: 'Auto', dir: 'rechts' } } },
      antwoord: 'N', uitleg: 'Wie linksaf slaat, laat tegemoetkomend verkeer dat op hetzelfde kruispunt rechtsaf slaat voorgaan.', bron: 'RVV art. 18 lid 2' },
    { id: 'kruispunt-005', module: 'voorrang', type: 'hotspot', niveau: 2,
      vraag: 'De kruisende weg heeft haaientanden, jij niet. Wie mag als eerste?',
      scene: { haaientanden: ['W', 'E'], arms: { S: { ...JIJ, dir: 'rechtdoor' }, W: { type: 'auto', kleur: '#3a86ff', label: 'Auto', dir: 'rechtdoor' } } },
      antwoord: 'S', uitleg: 'De auto van links heeft haaientanden en moet jou voorrang verlenen. Verkeerstekens gaan boven de hoofdregel.', bron: 'RVV art. 80 en 63' },
    { id: 'kruispunt-006', module: 'voorrang', type: 'hotspot', niveau: 3,
      vraag: 'Gelijkwaardig kruispunt met drie weggebruikers. Wie mag als eerste?',
      scene: { arms: { S: { ...JIJ, dir: 'rechtdoor' }, E: { type: 'auto', kleur: '#3a86ff', label: 'Auto', dir: 'rechtdoor' }, W: { type: 'fiets', label: 'Fietser', dir: 'rechtdoor' } } },
      antwoord: 'E', uitleg: 'De auto heeft niemand van rechts en gaat als eerste. Daarna ga jij (de fietser komt voor jou van links), en als laatste de fietser.', bron: 'RVV art. 15 lid 1' },
    { id: 'kruispunt-007', module: 'voorrang', type: 'hotspot', niveau: 2,
      vraag: 'Jij rijdt op een verharde weg. De fietser komt van rechts uit een onverharde zandweg. Wie mag als eerste?',
      scene: { onverhard: ['E'], arms: { S: { ...JIJ, dir: 'rechtdoor' }, E: { type: 'fiets', kleur: '#e76f51', label: 'Fietser', dir: 'rechtdoor' } } },
      antwoord: 'S', uitleg: 'Wie van een onverharde weg komt, verleent voorrang aan verkeer op een verharde weg, ook als hij van rechts komt.', bron: 'RVV art. 15 lid 2a' },
  ];
})();
