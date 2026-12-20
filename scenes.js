/* Kruispuntscènes voor "wie mag als eerste?" (hotspot): klik op het voertuig dat als eerste mag. */
(function () {
  const ANG = { S: 0, W: 90, N: 180, E: 270 };
  const C = 200;
  function rot(x, y, a) {
    const r = (a * Math.PI) / 180, dx = x - C, dy = y - C;
    return [C + dx * Math.cos(r) - dy * Math.sin(r), C + dx * Math.sin(r) + dy * Math.cos(r)];
  }
  let suid = 0;
  function arrow(dir, mid) {
    // in S-frame: voertuig rijdt omhoog vanaf (220,300)
    const p = {
      rechtdoor: 'M220 288 L220 124',
      links: 'M220 288 L220 226 Q220 180 174 180 L120 180',
      rechts: 'M220 288 L220 254 Q220 220 254 220 L286 220',
    }[dir];
    return p ? `<path d="${p}" fill="none" stroke="rgba(15,23,42,.38)" stroke-width="8" stroke-linecap="round" stroke-dasharray="10 9"/>
      <path d="${p}" fill="none" stroke="#ffb703" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="10 9" marker-end="url(#${mid})"/>` : '';
  }
  function vehicle(v, shid) {
    if (v.type === 'tram') {
      return `<rect class="ring" x="200" y="266" width="40" height="100" rx="11" fill="none"/>
        <g class="body" filter="url(#${shid})">
          <rect x="206" y="272" width="28" height="88" rx="9" fill="${v.kleur || '#eab308'}" stroke="#854d0e" stroke-width="1.5"/>
          <rect x="209" y="277" width="22" height="13" rx="4" fill="#bfdbfe"/>
          <rect x="209" y="344" width="22" height="10" rx="3" fill="#93c5fd" opacity=".8"/>
          <rect x="211" y="298" width="18" height="12" rx="2" fill="#fff" opacity=".65"/>
          <rect x="211" y="318" width="18" height="12" rx="2" fill="#fff" opacity=".65"/>
          <line x1="214" y1="312" x2="226" y2="312" stroke="#334155" stroke-width="2"/>
        </g>`;
    }
    if (v.type === 'fiets') {
      return `<rect class="ring" x="204" y="288" width="32" height="60" rx="11" fill="none"/>
        <g class="body" filter="url(#${shid})">
          <rect x="217.5" y="294" width="5" height="46" rx="2.5" fill="#1e293b"/>
          <rect x="208" y="305" width="24" height="4.5" rx="2" fill="#1e293b"/>
          <ellipse cx="220" cy="321" rx="9" ry="11" fill="${v.kleur || '#0f766e'}" stroke="#fff" stroke-width="1.2"/>
          <circle cx="220" cy="316" r="5.5" fill="#f1c27d"/>
          <path d="M214.5 316 A5.5 5.5 0 0 0 225.5 316 Z" fill="#3b2f2f"/>
        </g>`;
    }
    const c = v.kleur || '#2563eb';
    return `<rect class="ring" x="200" y="290" width="40" height="62" rx="11" fill="none"/>
      <g class="body" filter="url(#${shid})">
        <rect x="205" y="295" width="30" height="52" rx="9" fill="${c}" stroke="rgba(15,23,42,.55)" stroke-width="1.4"/>
        <rect x="209" y="303" width="22" height="12" rx="3.5" fill="#bfdbfe"/>
        <rect x="210" y="331" width="20" height="8" rx="2.5" fill="#93c5fd" opacity=".8"/>
        <rect x="210" y="317" width="20" height="12" rx="3" fill="rgba(255,255,255,.16)"/>
        <rect x="208" y="295" width="6" height="3" rx="1" fill="#fef08a"/><rect x="226" y="295" width="6" height="3" rx="1" fill="#fef08a"/>
        <rect x="208" y="344" width="6" height="3" rx="1" fill="#dc2626"/><rect x="226" y="344" width="6" height="3" rx="1" fill="#dc2626"/>
      </g>`;
  }
  window.sceneSVG = function (scene) {
    const id = 'sc' + (++suid);
    const mid = id + 'ah', shid = id + 'sh';
    let s = `<svg class="scene" viewBox="0 0 400 400" role="img" aria-label="Kruispunt van bovenaf">
      <defs>
        <marker id="${mid}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#ffb703"/></marker>
        <filter id="${shid}" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="2.5" stdDeviation="2.5" flood-color="#0f172a" flood-opacity=".38"/></filter>
      </defs>
      <rect width="400" height="400" fill="#7cb35d"/>
      <!-- stoep + afgeronde hoeken -->
      <rect x="144" y="0" width="112" height="400" fill="#d5d1c8"/>
      <rect x="0" y="144" width="400" height="112" fill="#d5d1c8"/>
      <rect x="0" y="0" width="144" height="144" rx="26" fill="#6fa651" stroke="#b9b3a7" stroke-width="2"/>
      <rect x="256" y="0" width="144" height="144" rx="26" fill="#76ad57" stroke="#b9b3a7" stroke-width="2"/>
      <rect x="0" y="256" width="144" height="144" rx="26" fill="#76ad57" stroke="#b9b3a7" stroke-width="2"/>
      <rect x="256" y="256" width="144" height="144" rx="26" fill="#6fa651" stroke="#b9b3a7" stroke-width="2"/>
      <!-- subtiele bomen/struiken in de hoeken -->
      <g opacity=".85">
        <circle cx="48" cy="48" r="24" fill="#4f823b"/><circle cx="42" cy="42" r="16" fill="#639a4b"/>
        <circle cx="352" cy="54" r="22" fill="#4f823b"/><circle cx="346" cy="48" r="14" fill="#639a4b"/>
        <circle cx="52" cy="348" r="22" fill="#4f823b"/><circle cx="46" cy="342" r="14" fill="#639a4b"/>
        <circle cx="348" cy="346" r="25" fill="#4f823b"/><circle cx="342" cy="340" r="16" fill="#639a4b"/>
      </g>
      <!-- asfalt kruispunt met afgeronde bochten -->
      <rect x="158" y="0" width="84" height="400" fill="#525962"/>
      <rect x="0" y="158" width="400" height="84" fill="#525962"/>
      <path d="M138 158 Q158 158 158 138 V158 Z M262 158 Q242 158 242 138 V158 Z M138 242 Q158 242 158 262 V242 Z M262 242 Q242 242 242 262 V242 Z" fill="#525962"/>`;
    (scene.onverhard || []).forEach(a => {
      s += `<g transform="rotate(${ANG[a]} 200 200)"><rect x="158" y="242" width="84" height="158" fill="#c6a56b"/><g fill="#a9864c">${[0,1,2,3,4,5,6,7].map(i=>`<circle cx="${170+(i*29)%62}" cy="${254+i*18}" r="3"/>`).join('')}</g></g>`;
    });
    // middenstrepen
    s += `<g stroke="#f8fafc" stroke-width="3" stroke-dasharray="13 11">`;
    ['S','N','W','E'].forEach(a => { if (!(scene.onverhard || []).includes(a)) s += `<line x1="200" y1="248" x2="200" y2="400" transform="rotate(${ANG[a]} 200 200)"/>`; });
    s += `</g>`;
    (scene.tramrails || []).forEach(a => {
      s += `<g transform="rotate(${ANG[a]} 200 200)" stroke="#cbd5e1" stroke-width="2.5"><line x1="212" y1="0" x2="212" y2="400"/><line x1="228" y1="0" x2="228" y2="400"/></g>`;
    });
    (scene.haaientanden || []).forEach(a => {
      s += `<g transform="rotate(${ANG[a]} 200 200)" fill="#f8fafc">${[0,1,2,3].map(i=>`<path d="M${202+i*10} 246 h8 l-4 10 z"/>`).join('')}</g>`;
    });
    const arms = scene.arms || {};
    Object.keys(arms).forEach(a => {
      const v = arms[a];
      s += `<g transform="rotate(${ANG[a]} 200 200)">${arrow(v.dir, mid)}</g>`;
    });
    Object.keys(arms).forEach(a => {
      const v = arms[a];
      s += `<g class="veh" data-veh="${a}" transform="rotate(${ANG[a]} 200 200)">${vehicle(v, shid)}</g>`;
      const [lx, ly] = rot(220, v.type === 'tram' ? 378 : 368, ANG[a]);
      const tx = Math.min(364, Math.max(36, lx)), ty = Math.min(388, Math.max(18, ly));
      const w = Math.max(46, 18 + String(v.label || '').length * 7.5);
      s += `<g pointer-events="none" filter="url(#${shid})"><rect x="${tx - w / 2}" y="${ty - 12}" width="${w}" height="24" rx="12" fill="#10242b" stroke="#fff" stroke-width="1.8"/><text x="${tx}" y="${ty + 4.5}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff" font-family="-apple-system,BlinkMacSystemFont,Arial,sans-serif">${v.label}</text></g>`;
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
