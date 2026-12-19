/* RijRijp – interactieve oefenomgeving theorie auto B */
(function () {
  'use strict';
  const D = window.DATA || { modules: [], vragen: [] };
  const ALLE = D.vragen.concat(window.SCENE_VRAGEN || []);
  const BYID = Object.fromEntries(ALLE.map(q => [q.id, q]));
  const MOD = Object.fromEntries(D.modules.map(m => [m.id, m]));
  const app = document.getElementById('app');
  const KEY = 'rijrijp.v1';

  /* ---------- opslag ---------- */
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    set(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} },
  };
  function S() { const s = store.get(); s.stats = s.stats || {}; s.examens = s.examens || []; return s; }
  function registreer(id, goed) {
    const s = S(); const r = s.stats[id] || { g: 0, f: 0 };
    goed ? r.g++ : r.f++; r.l = goed ? 1 : 0; r.t = Date.now(); s.stats[id] = r; store.set(s);
  }
  function modVoortgang(mid) {
    const s = S(); const qs = ALLE.filter(q => q.module === mid);
    const beh = qs.filter(q => s.stats[q.id] && s.stats[q.id].l === 1).length;
    const gezien = qs.filter(q => s.stats[q.id]).length;
    return { totaal: qs.length, beheerst: beh, gezien, pct: qs.length ? Math.round((beh / qs.length) * 100) : 0 };
  }

  /* ---------- helpers ---------- */
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const naam = () => (S().naam || '').trim();
  const fmtTijd = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  const TYPE_LABEL = { mk: 'Meerkeuze', jn: 'Ja / nee', getal: 'Vul het getal in', gevaar: 'Gevaarherkenning', hotspot: 'Klik op de weggebruiker' };
  const GEVAAR_ICO = ['🛑', '🦶', '✅'];
  function scrollTop() { window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' }); }
  function setNav(r) { document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('active', a.dataset.nav === r)); }

  /* ---------- views ---------- */
  function viewHome() {
    setNav('');
    const n = naam();
    const totaal = ALLE.length;
    const s = S();
    const laatste = s.examens[s.examens.length - 1];
    app.innerHTML = `
    <section class="hero"><div class="wrap hero-grid">
      <div>
        <span class="eyebrow">🚗 Autotheorie (B) · CBR-examen 2026</span>
        <h1>${n ? `Hoi ${esc(n)}, haal je theorie <span>in 1 dag</span>` : `Haal je autotheorie <span>in 1 dag</span>`}</h1>
        <p class="lead">Leer per onderwerp, oefen met ${totaal} vragen met uitleg en test jezelf met een proefexamen van 50 vragen in 30 minuten, precies zoals bij het CBR.</p>
        <div class="cta">
          <a class="btn btn-primary" href="#/oefenen">Start met oefenen →</a>
          <a class="btn btn-ghost" href="#/examen">Doe een proefexamen</a>
        </div>
        <div class="stats">
          <div><b>${totaal}</b>oefenvragen</div>
          <div><b>${D.modules.length}</b>onderwerpen</div>
          <div><b>44/50</b>om te slagen</div>
        </div>
      </div>
      <div class="hero-card">
        <h3>Zo ziet het CBR-examen eruit</h3>
        <div class="examfacts">
          <div class="fact"><b>50</b>examenvragen <span class="muted">(+2 testvragen)</span></div>
          <div class="fact"><b>44</b>goed = geslaagd</div>
          <div class="fact"><b>30</b>minuten <span class="muted">(verlengd: 45)</span></div>
          <div class="fact"><b>1,5</b>jaar geldig</div>
        </div>
        ${laatste ? `<p style="margin:14px 0 0">Laatste proefexamen: <b>${laatste.score}/50</b> ${laatste.geslaagd ? '✅ geslaagd' : '❌ nog niet geslaagd'}</p>` : ''}
      </div>
    </div></section>

    <section class="section"><div class="wrap">
      <h2>Zo werkt het</h2><p class="sub">In drie stappen klaar voor het examen.</p>
      <div class="grid g3">
        <div class="card step"><div class="num">1</div><h3>Leer de kern</h3><p class="muted">Per onderwerp de belangrijkste regels, met het wetsartikel erbij en handige ezelsbruggetjes.</p></div>
        <div class="card step"><div class="num">2</div><h3>Oefen met uitleg</h3><p class="muted">Na elke vraag zie je direct waarom het antwoord goed of fout is. Foute vragen kun je apart herhalen.</p></div>
        <div class="card step"><div class="num">3</div><h3>Test als bij het CBR</h3><p class="muted">50 vragen, 30 minuten, 44 goed om te slagen. Je ziet daarna precies wat je nog moet leren.</p></div>
      </div>
    </div></section>

    <section class="section"><div class="wrap">
      <h2>Onderwerpen</h2><p class="sub">Kies een onderwerp om te leren of te oefenen. De balk laat zien hoeveel vragen je beheerst.</p>
      <div class="grid g3">${D.modules.map(moduleCard).join('')}</div>
    </div></section>

    <section class="section faq"><div class="wrap">
      <h2>Veelgestelde vragen</h2>
      <details><summary>Zijn dit echte CBR-vragen?</summary><p>Nee. Alle vragen zijn zelf geschreven op basis van de officiële wetteksten (RVV 1990, Wegenverkeerswet, Reglement rijbewijzen, Regeling voertuigen). Bij elke vraag staat het artikel waar de regel vandaan komt.</p></details>
      <details><summary>Hoe werkt het echte examen?</summary><p>Je krijgt 50 examenvragen en 2 testvragen die niet meetellen, in 30 minuten (met verlengd examen 45 minuten). Je slaagt met minimaal 44 goed. Kennis, inzicht en gevaarherkenning zitten door elkaar.</p></details>
      <details><summary>Wordt mijn voortgang bewaard?</summary><p>Ja, op dit apparaat in je browser. Er gaat niets naar een server.</p></details>
    </div></section>`;
  }

  function moduleCard(m) {
    const v = modVoortgang(m.id);
    return `<a class="card module-card" href="#/leren/${m.id}">
      <div class="module-top"><h3>${esc(m.titel)}</h3><span class="pill">${v.totaal} vragen</span></div>
      <div class="bar"><i style="width:${v.pct}%"></i></div>
      <div class="muted" style="font-size:14px">${v.beheerst} van ${v.totaal} beheerst</div>
    </a>`;
  }

  function pageHead(titel, sub, crumbs) {
    return `<section class="pagehead"><div class="wrap">${crumbs ? `<div class="crumbs">${crumbs}</div>` : ''}<h1>${titel}</h1>${sub ? `<p>${sub}</p>` : ''}</div></section>`;
  }

  function viewLeren(mid) {
    setNav('leren');
    if (!mid || !MOD[mid]) {
      app.innerHTML = pageHead('Leren', 'Kies een onderwerp. Lees de kernregels en start daarna een oefenronde.') +
        `<div class="wrap section"><div class="grid g3">${D.modules.map(moduleCard).join('')}</div></div>`;
      return;
    }
    const m = MOD[mid]; const v = modVoortgang(mid);
    app.innerHTML = pageHead(esc(m.titel), `${v.totaal} oefenvragen · ${v.beheerst} beheerst`, `<a href="#/leren">← Alle onderwerpen</a>`) + `
      <div class="wrap"><div class="learn">
        <div class="card"><h2 style="margin-top:0">Kernregels</h2><ul>${(m.samenvatting || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="card"><h2 style="margin-top:0">Onthoud het zo</h2>${(m.ezelsbruggetjes || []).map(x => `<div class="tip">${esc(x)}</div>`).join('')}
          <div class="cta"><a class="btn btn-dark" href="#/oefenen/${mid}">Oefen dit onderwerp →</a></div>
        </div>
      </div></div>`;
  }

  function viewOefenKeuze() {
    setNav('oefenen');
    const s = S();
    const fout = ALLE.filter(q => s.stats[q.id] && s.stats[q.id].l === 0).length;
    app.innerHTML = pageHead('Oefenen', 'Je krijgt na elke vraag direct uitleg. Kies een onderwerp of oefen alles door elkaar.') + `
      <div class="wrap section">
        <div class="grid g3">
          <a class="card module-card" href="#/oefenen/mix"><div class="module-top"><h3>🎲 Alles door elkaar</h3><span class="pill">20 vragen</span></div><p class="muted">Willekeurige vragen uit alle onderwerpen.</p></a>
          <a class="card module-card" href="#/oefenen/fouten"><div class="module-top"><h3>🔁 Mijn foute vragen</h3><span class="pill">${fout}</span></div><p class="muted">Herhaal de vragen die je de laatste keer fout had.</p></a>
          <a class="card module-card" href="#/oefenen/kruispunt"><div class="module-top"><h3>🚦 Kruispunten</h3><span class="pill">${(window.SCENE_VRAGEN || []).length}</span></div><p class="muted">Klik aan wie er als eerste mag.</p></a>
        </div>
        <h2 style="margin-top:34px">Per onderwerp</h2>
        <div class="grid g3">${D.modules.map(m => { const v = modVoortgang(m.id); return `<a class="card module-card" href="#/oefenen/${m.id}"><div class="module-top"><h3>${esc(m.titel)}</h3><span class="pill">${v.totaal}</span></div><div class="bar"><i style="width:${v.pct}%"></i></div></a>`; }).join('')}</div>
      </div>`;
  }

  /* ---------- quiz-engine ---------- */
  let Q = null; // actieve sessie
  let timerId = null;

  function startOefen(sel) {
    setNav('oefenen');
    let set;
    const s = S();
    if (sel === 'mix') set = shuffle(ALLE).slice(0, 20);
    else if (sel === 'fouten') set = shuffle(ALLE.filter(q => s.stats[q.id] && s.stats[q.id].l === 0));
    else if (sel === 'kruispunt') set = shuffle(window.SCENE_VRAGEN || []);
    else set = shuffle(ALLE.filter(q => q.module === sel));
    if (!set.length) {
      app.innerHTML = pageHead('Oefenen', '') + `<div class="wrap section"><div class="card"><h3>Geen vragen gevonden</h3><p>${sel === 'fouten' ? 'Je hebt (nog) geen foute vragen. Goed bezig! 🎉' : 'Kies een ander onderwerp.'}</p><a class="btn btn-dark" href="#/oefenen">Terug</a></div></div>`;
      return;
    }
    Q = { modus: 'oefen', sel, vragen: set, i: 0, antwoorden: {}, bevestigd: {} };
    renderVraag();
  }

  const EXAMEN_VERDELING = { rangorde: 3, voorrang: 8, snelheid: 4, inhalen: 4, autosnelweg: 3, parkeren: 4, borden: 6, lichten: 3, verlichting: 2, mens: 4, gevaar: 6, milieu: 1, voertuig: 2 };
  function bouwExamen() {
    const gekozen = [];
    const used = new Set();
    Object.entries(EXAMEN_VERDELING).forEach(([mid, n]) => {
      let pool = ALLE.filter(q => q.module === mid && !used.has(q.id));
      shuffle(pool).slice(0, n).forEach(q => { gekozen.push(q); used.add(q.id); });
    });
    const rest = shuffle(ALLE.filter(q => !used.has(q.id)));
    while (gekozen.length < 50 && rest.length) gekozen.push(rest.pop());
    return shuffle(gekozen).slice(0, 50);
  }

  function viewExamenStart() {
    setNav('examen');
    const s = S();
    app.innerHTML = pageHead('Proefexamen', '50 vragen · 30 minuten · minimaal 44 goed. Je ziet pas na afloop wat goed en fout was.') + `
      <div class="wrap section"><div class="grid g2">
        <div class="card">
          <h2 style="margin-top:0">Klaar om te starten?</h2>
          <ul><li>Vragen uit alle onderwerpen, verdeeld zoals in het echte examen: kennis, inzicht en gevaarherkenning door elkaar.</li><li>Je kunt terugbladeren en antwoorden aanpassen tot je inlevert.</li><li>Is de tijd op, dan wordt het examen automatisch ingeleverd.</li></ul>
          <label class="switch" style="margin:14px 0"><input type="checkbox" id="verlengd"> Verlengd examen (45 minuten)</label>
          <div class="cta"><button class="btn btn-dark" data-action="start-examen">Start proefexamen →</button></div>
        </div>
        <div class="card"><h2 style="margin-top:0">Eerdere resultaten</h2>${s.examens.length ? `<table class="tbl"><tr><th>Datum</th><th>Score</th><th>Uitslag</th></tr>${s.examens.slice(-8).reverse().map(e => `<tr><td>${new Date(e.datum).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td><b>${e.score}</b>/50</td><td>${e.geslaagd ? '✅ Geslaagd' : '❌ Gezakt'}</td></tr>`).join('')}</table>` : '<p class="muted">Nog geen proefexamens gedaan.</p>'}</div>
      </div></div>`;
  }

  function startExamen(verlengd) {
    setNav('examen');
    const duur = verlengd ? 45 * 60 : 30 * 60;
    Q = { modus: 'examen', vragen: bouwExamen(), i: 0, antwoorden: {}, bevestigd: {}, einde: Date.now() + duur * 1000, duur };
    clearInterval(timerId);
    timerId = setInterval(tick, 1000);
    renderVraag();
  }
  function tick() {
    if (!Q || Q.modus !== 'examen') { clearInterval(timerId); return; }
    const rest = Math.max(0, Math.round((Q.einde - Date.now()) / 1000));
    const el = document.getElementById('timer');
    if (el) { el.textContent = '⏱ ' + fmtTijd(rest); el.classList.toggle('low', rest < 300); }
    if (rest <= 0) { clearInterval(timerId); leverIn(true); }
  }

  function isGoed(q, a) {
    if (a === undefined || a === null || a === '') return false;
    if (q.type === 'getal') { const x = parseFloat(String(a).replace(',', '.')); return !isNaN(x) && Math.abs(x - Number(q.antwoord)) < 1e-9; }
    return String(a) === String(q.antwoord);
  }
  function antwoordTekst(q, a) {
    if (a === undefined || a === null || a === '') return '— (niet beantwoord)';
    if (q.type === 'getal') return `${a}${q.eenheid ? ' ' + q.eenheid : ''}`;
    if (q.type === 'hotspot') { const v = q.scene.arms[a]; return v ? v.label : a; }
    return q.opties[a];
  }

  function renderVraag() {
    const q = Q.vragen[Q.i];
    const n = Q.vragen.length;
    const a = Q.antwoorden[q.id];
    const klaar = Q.modus === 'oefen' && Q.bevestigd[q.id];
    const visual = q.type === 'hotspot' ? sceneSVG(q.scene) : (q.bord ? bordSVG(q.bord, q.bordWaarde) : '');
    let opts = '';
    if (q.type === 'getal') {
      opts = `<div class="numin"><input id="numin" inputmode="decimal" autocomplete="off" placeholder="Jouw antwoord" value="${a !== undefined ? esc(a) : ''}" ${klaar ? 'disabled' : ''}>${q.eenheid ? `<span style="font-weight:700">${esc(q.eenheid)}</span>` : ''}</div>`;
    } else if (q.type !== 'hotspot') {
      const cls = q.type === 'gevaar' ? 'opts gevaar' : 'opts';
      opts = `<div class="${cls}">${q.opties.map((o, k) => {
        let c = 'opt';
        if (klaar) { if (k === Number(q.antwoord)) c += ' good'; else if (String(a) === String(k)) c += ' bad'; }
        else if (String(a) === String(k)) c += ' sel';
        const key = q.type === 'gevaar' ? `<span class="ico">${GEVAAR_ICO[k] || ''}</span>` : `<span class="key">${q.type === 'jn' ? (k ? 'N' : 'J') : 'ABCD'[k]}</span>`;
        return `<button class="${c}" data-action="kies" data-k="${k}" ${klaar ? 'disabled' : ''}>${key}<span>${esc(o)}</span></button>`;
      }).join('')}</div>`;
    }
    let fb = '';
    if (klaar) {
      const goed = isGoed(q, a);
      const m = MOD[q.module];
      fb = `<div class="feedback ${goed ? 'good' : 'bad'}"><h4>${goed ? '✅ Goed!' : '❌ Helaas, niet goed'}</h4>
        ${goed ? '' : `<p style="margin:0 0 6px">Juiste antwoord: <b>${esc(antwoordTekst(q, q.antwoord))}</b></p>`}
        <p style="margin:0">${esc(q.uitleg)}</p><div class="bron">📖 Bron: ${esc(q.bron)}${m ? ` · Onderwerp: ${esc(m.titel)}` : ''}</div></div>`;
    }
    const isLaatste = Q.i === n - 1;
    let nav;
    if (Q.modus === 'oefen') {
      nav = klaar
        ? `<span></span><button class="btn btn-dark" data-action="volgende">${isLaatste ? 'Bekijk resultaat' : 'Volgende vraag →'}</button>`
        : `<a class="btn btn-light" href="#/oefenen">Stoppen</a><button class="btn btn-dark" data-action="controleer" ${q.type === 'getal' ? '' : (a === undefined ? 'disabled' : '')}>Controleer</button>`;
    } else {
      nav = `<button class="btn btn-light" data-action="vorige" ${Q.i === 0 ? 'disabled' : ''}>← Vorige</button>
        ${isLaatste ? `<button class="btn btn-primary" data-action="inleveren">Inleveren</button>` : `<button class="btn btn-dark" data-action="volgende">Volgende →</button>`}`;
    }
    const overview = Q.modus === 'examen'
      ? `<div class="overview">${Q.vragen.map((x, k) => `<button class="${Q.antwoorden[x.id] !== undefined && Q.antwoorden[x.id] !== '' ? 'done' : ''} ${k === Q.i ? 'cur' : ''}" data-action="ga" data-k="${k}">${k + 1}</button>`).join('')}</div>
         <div class="qnav"><span class="muted">${Object.values(Q.antwoorden).filter(v => v !== '' && v !== undefined).length} van 50 beantwoord</span><button class="btn btn-light" data-action="inleveren">Examen inleveren</button></div>`
      : '';
    app.innerHTML = `<div class="quiz">
      <div class="qmeta"><span>${Q.modus === 'examen' ? 'Proefexamen' : 'Oefenen'} · vraag ${Q.i + 1} van ${n}</span>
        ${Q.modus === 'examen' ? `<span class="timer" id="timer">⏱ ${fmtTijd(Math.max(0, Math.round((Q.einde - Date.now()) / 1000)))}</span>` : `<span>${Object.values(Q.bevestigd).length ? `✔ ${Q.vragen.filter(x => Q.bevestigd[x.id] && isGoed(x, Q.antwoorden[x.id])).length} goed` : ''}</span>`}</div>
      <div class="bar" style="margin-bottom:14px"><i style="width:${Math.round(((Q.i + (klaar ? 1 : 0)) / n) * 100)}%"></i></div>
      <div class="qcard">
        <div class="qtype">${TYPE_LABEL[q.type] || ''}</div>
        ${visual ? `<div class="qvisual">${visual}</div>` : ''}
        ${q.type === 'hotspot' && !klaar ? `<div class="hotspot-hint">Klik op het voertuig dat als eerste mag rijden.</div>` : ''}
        <p class="qtext">${esc(q.vraag)}</p>
        ${opts}${fb}
        <div class="qnav">${nav}</div>
      </div>${overview}</div>`;
    if (q.type === 'hotspot') {
      const svg = app.querySelector('svg.scene');
      svg.querySelectorAll('.veh').forEach(g => {
        const id = g.dataset.veh;
        if (klaar) { if (id === q.antwoord) g.classList.add('good'); else if (id === a) g.classList.add('bad'); }
        else if (id === a) g.classList.add('sel');
        const v = q.scene.arms[id];
        g.setAttribute('aria-label', v ? v.label : id);
        if (!klaar) {
          g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0');
          const kies = () => { Q.antwoorden[q.id] = id; renderVraag(); const n = app.querySelector(`.veh[data-veh="${id}"]`); if (n) n.focus(); };
          g.addEventListener('click', kies);
          g.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); kies(); } });
        }
      });
    }
    const ni = document.getElementById('numin');
    if (ni && !klaar) {
      ni.addEventListener('input', () => { Q.antwoorden[q.id] = ni.value.trim(); });
      ni.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); act(Q.modus === 'oefen' ? 'controleer' : 'volgende'); } });
      if (Q.modus === 'oefen' || window.innerWidth > 860) ni.focus();
    }
  }

  function act(action, el) {
    if (!Q) return;
    const q = Q.vragen[Q.i];
    if (action === 'kies') { Q.antwoorden[q.id] = el.dataset.k; renderVraag(); return; }
    if (action === 'controleer') {
      const a = Q.antwoorden[q.id];
      if (a === undefined || a === '') return;
      Q.bevestigd[q.id] = true; registreer(q.id, isGoed(q, a)); renderVraag(); return;
    }
    if (action === 'volgende') {
      if (Q.i < Q.vragen.length - 1) { Q.i++; renderVraag(); scrollTop(); }
      else if (Q.modus === 'oefen') oefenResultaat();
      return;
    }
    if (action === 'vorige') { if (Q.i > 0) { Q.i--; renderVraag(); } return; }
    if (action === 'ga') { Q.i = Number(el.dataset.k); renderVraag(); return; }
    if (action === 'inleveren') {
      const open = Q.vragen.filter(x => Q.antwoorden[x.id] === undefined || Q.antwoorden[x.id] === '').length;
      if (open && !confirm(`Je hebt nog ${open} vraag/vragen niet beantwoord. Toch inleveren?`)) return;
      leverIn(false);
    }
  }

  function scoreRing(score, totaal, pass) {
    const pct = score / totaal; const r = 70, c = 2 * Math.PI * r;
    return `<svg class="score-ring" viewBox="0 0 170 170"><circle cx="85" cy="85" r="${r}" fill="none" stroke="#e9efee" stroke-width="16"/>
      <circle cx="85" cy="85" r="${r}" fill="none" stroke="${pass ? '#1f9d55' : '#d64545'}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${c * pct} ${c}" transform="rotate(-90 85 85)"/>
      <text x="85" y="82" text-anchor="middle" font-size="40" font-weight="800" fill="#10242b" font-family="-apple-system,Arial">${score}</text>
      <text x="85" y="108" text-anchor="middle" font-size="15" fill="#5b6b72" font-family="-apple-system,Arial">van ${totaal}</text></svg>`;
  }

  function reviewLijst(lijst) {
    return lijst.map(q => {
      const a = Q.antwoorden[q.id];
      return `<div class="review-item"><b>${esc(q.vraag)}</b>
        <div>Jouw antwoord: <span class="yours">${esc(antwoordTekst(q, a))}</span> · Juist: <span class="right">${esc(antwoordTekst(q, q.antwoord))}</span></div>
        <div class="muted">${esc(q.uitleg)} <i>(${esc(q.bron)})</i></div></div>`;
    }).join('');
  }

  function perModuleTabel(lijst) {
    const per = {};
    lijst.forEach(q => { const p = per[q.module] = per[q.module] || { g: 0, n: 0 }; p.n++; if (isGoed(q, Q.antwoorden[q.id])) p.g++; });
    return `<table class="tbl"><tr><th>Onderwerp</th><th>Score</th><th></th></tr>${Object.entries(per).map(([m, p]) => `<tr><td>${esc((MOD[m] || {}).titel || m)}</td><td>${p.g}/${p.n}</td><td>${p.g < p.n ? `<a href="#/leren/${m}">Herhaal →</a>` : '👍'}</td></tr>`).join('')}</table>`;
  }

  function leverIn(tijdOp) {
    clearInterval(timerId);
    const lijst = Q.vragen;
    const score = lijst.filter(q => isGoed(q, Q.antwoorden[q.id])).length;
    const geslaagd = score >= 44;
    lijst.forEach(q => registreer(q.id, isGoed(q, Q.antwoorden[q.id])));
    const s = S(); s.examens.push({ datum: Date.now(), score, geslaagd, duur: Q.duur - Math.max(0, Math.round((Q.einde - Date.now()) / 1000)) }); store.set(s);
    const fout = lijst.filter(q => !isGoed(q, Q.antwoorden[q.id]));
    app.innerHTML = pageHead('Uitslag proefexamen', tijdOp ? '⏰ De tijd was om – je examen is automatisch ingeleverd.' : '') + `
      <div class="wrap section"><div class="grid g2">
        <div class="card result-hero">${scoreRing(score, 50, geslaagd)}
          <span class="badge ${geslaagd ? 'pass' : 'fail'}">${geslaagd ? '🎉 Geslaagd!' : 'Nog niet geslaagd'}</span>
          <p class="muted">${geslaagd ? 'Je haalde de grens van 44 goed. Blijf oefenen om dit stabiel te halen.' : `Je had er ${44 - score} meer goed moeten hebben. Herhaal de onderwerpen hieronder.`}</p>
          <div class="cta" style="justify-content:center"><a class="btn btn-dark" href="#/examen">Nieuw proefexamen</a><a class="btn btn-light" href="#/oefenen/fouten">Oefen je fouten</a></div>
        </div>
        <div class="card"><h2 style="margin-top:0">Per onderwerp</h2>${perModuleTabel(lijst)}</div>
      </div>
      <div class="card" style="margin-top:16px"><h2 style="margin-top:0">Je fouten (${fout.length})</h2>${fout.length ? reviewLijst(fout) : '<p>Geen fouten – perfect! 🏆</p>'}</div></div>`;
    Q = null; scrollTop();
  }

  function oefenResultaat() {
    const lijst = Q.vragen;
    const score = lijst.filter(q => isGoed(q, Q.antwoorden[q.id])).length;
    const fout = lijst.filter(q => !isGoed(q, Q.antwoorden[q.id]));
    const sel = Q.sel;
    app.innerHTML = pageHead('Oefenronde klaar', '') + `
      <div class="wrap section"><div class="grid g2">
        <div class="card result-hero">${scoreRing(score, lijst.length, score / lijst.length >= 0.88)}
          <p class="muted">${score / lijst.length >= 0.88 ? 'Sterk! Dat is examenniveau (88% = 44 van 50).' : 'Examenniveau is 88% goed. Herhaal je fouten en probeer het nog eens.'}</p>
          <div class="cta" style="justify-content:center"><a class="btn btn-dark" href="#/oefenen/${sel}?r=${Date.now()}">Nog een ronde</a>${fout.length ? `<a class="btn btn-light" href="#/oefenen/fouten">Alleen fouten</a>` : ''}</div>
        </div>
        <div class="card"><h2 style="margin-top:0">Per onderwerp</h2>${perModuleTabel(lijst)}</div>
      </div>
      ${fout.length ? `<div class="card" style="margin-top:16px"><h2 style="margin-top:0">Om te onthouden</h2>${reviewLijst(fout)}</div>` : ''}</div>`;
    Q = null; scrollTop();
  }

  function viewVoortgang() {
    setNav('voortgang');
    const s = S();
    const totaal = ALLE.length;
    const beh = ALLE.filter(q => s.stats[q.id] && s.stats[q.id].l === 1).length;
    const gezien = ALLE.filter(q => s.stats[q.id]).length;
    app.innerHTML = pageHead('Jouw voortgang', 'Alles wordt alleen op dit apparaat bewaard.') + `
      <div class="wrap section">
        <div class="grid g3">
          <div class="card"><div class="muted">Beheerst</div><div style="font-size:36px;font-weight:800;color:var(--brand)">${beh}<span class="muted" style="font-size:18px">/${totaal}</span></div><div class="bar"><i style="width:${Math.round(beh / totaal * 100)}%"></i></div></div>
          <div class="card"><div class="muted">Vragen gezien</div><div style="font-size:36px;font-weight:800">${gezien}</div></div>
          <div class="card"><div class="muted">Proefexamens</div><div style="font-size:36px;font-weight:800">${s.examens.length}</div><div class="muted">${s.examens.filter(e => e.geslaagd).length} keer geslaagd</div></div>
        </div>
        <div class="card" style="margin-top:16px"><h2 style="margin-top:0">Per onderwerp</h2>
          <table class="tbl"><tr><th>Onderwerp</th><th>Beheerst</th><th style="width:40%"></th><th></th></tr>
          ${D.modules.map(m => { const v = modVoortgang(m.id); return `<tr><td>${esc(m.titel)}</td><td>${v.beheerst}/${v.totaal}</td><td><div class="bar"><i style="width:${v.pct}%"></i></div></td><td><a href="#/oefenen/${m.id}">Oefen →</a></td></tr>`; }).join('')}</table></div>
        <div class="card" style="margin-top:16px"><h2 style="margin-top:0">Instellingen</h2>
          <div class="form-row"><label for="naam"><b>Je naam</b></label><input id="naam" value="${esc(naam())}" placeholder="bijv. Boris"><button class="btn btn-dark" data-action="naam">Opslaan</button>
          <button class="btn btn-light" data-action="reset" style="margin-left:auto">Voortgang wissen</button></div></div>
      </div>`;
  }

  function viewDag() {
    setNav('dagprogramma');
    const rows = [
      ['07:00', 'Start', 'Welkom, uitleg examen en nulmeting (10 vragen)'],
      ['07:15', 'Blok 1 · Voorrang', 'Rangorde van regels, rechts gaat voor, tram, haaientanden, afslaan, rotondes, hulpdiensten'],
      ['08:10', 'Pauze', '8 minuten'],
      ['08:18', 'Blok 2 · Borden & lichten', 'Borden per hoofdstuk, onderborden, strepen, verkeerslichten'],
      ['09:10', 'Pauze', '8 minuten'],
      ['09:18', 'Blok 3 · Snelheid, inhalen, snelweg, parkeren', 'Getallen, uitzonderingen bij inhalen, stilstaan of parkeren'],
      ['10:15', 'Pauze', '8 minuten'],
      ['10:23', 'Blok 4 · Mens, voertuig & verlichting', 'Licht, gordel en kinderzitje, telefoon, alcohol, banden, rijbewijs'],
      ['11:05', 'Pauze', '8 minuten'],
      ['11:13', 'Blok 5 · Gevaarherkenning', 'Remmen, gas loslaten of niets doen'],
      ['11:50', 'Proefexamen', '50 vragen in 30 minuten'],
      ['12:25', 'Bespreking', 'Foutenanalyse en laatste tips'],
      ['13:00', 'Naar het CBR', 'Vervoer naar het examencentrum'],
      ['± 14:00', 'CBR-examen', 'Succes! 🍀'],
    ];
    app.innerHTML = pageHead('De cursusdag', 'Zo ziet een "theorie in 1 dag" eruit: ’s ochtends leren, ’s middags examen.') + `
      <div class="wrap section"><div class="grid g2">
        <div class="card"><table class="tbl"><tr><th>Tijd</th><th>Onderdeel</th></tr>${rows.map(r => `<tr><td><b>${r[0]}</b></td><td><b>${r[1]}</b><br><span class="muted">${r[2]}</span></td></tr>`).join('')}</table></div>
        <div class="card"><h2 style="margin-top:0">Voorbereiden</h2><p>Vooraf voorbereiden maakt de dag veel makkelijker:</p>
          <ol><li>Lees bij <a href="#/leren">Leren</a> de kernregels per onderwerp.</li><li>Oefen elk onderwerp tot de balk minstens 80% is.</li><li>Doe twee proefexamens. Haal je 44 of meer? Dan ben je klaar.</li></ol>
          <div class="tip">Neem op de examendag een geldig identiteitsbewijs mee: paspoort of ID-kaart.</div>
          <div class="cta"><a class="btn btn-dark" href="#/leren">Begin met leren →</a></div></div>
      </div></div>`;
  }

  /* ---------- router ---------- */
  function route() {
    if (Q && Q.modus === 'examen' && !location.hash.startsWith('#/examen/bezig')) {
      if (!confirm('Je bent bezig met een proefexamen. Wil je stoppen? Je antwoorden gaan verloren.')) { history.replaceState(null, '', '#/examen/bezig'); return; }
      clearInterval(timerId); Q = null;
    }
    const h = location.hash.replace(/^#\/?/, '').split('?')[0];
    const [p1, p2] = h.split('/');
    scrollTop();
    if (!p1) return viewHome();
    if (p1 === 'leren') return viewLeren(p2);
    if (p1 === 'oefenen') return p2 ? startOefen(p2) : viewOefenKeuze();
    if (p1 === 'examen') return (p2 === 'bezig' && Q) ? renderVraag() : viewExamenStart();
    if (p1 === 'voortgang') return viewVoortgang();
    if (p1 === 'dagprogramma') return viewDag();
    viewHome();
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const a = el.dataset.action;
    if (a === 'start-examen') {
      const verl = document.getElementById('verlengd')?.checked;
      history.replaceState(null, '', '#/examen/bezig');
      startExamen(verl); return;
    }
    if (a === 'naam') { const s = S(); s.naam = document.getElementById('naam').value.trim(); store.set(s); viewVoortgang(); return; }
    if (a === 'reset') { if (confirm('Weet je zeker dat je al je voortgang wilt wissen?')) { const s = S(); store.set({ naam: s.naam }); viewVoortgang(); } return; }
    act(a, el);
  });
  document.addEventListener('keydown', (e) => {
    if (!Q || e.target.tagName === 'INPUT') return;
    const q = Q.vragen[Q.i];
    const k = { a: 0, b: 1, c: 2, d: 3, j: 0, n: 1, '1': 0, '2': 1, '3': 2, '4': 3 }[e.key.toLowerCase()];
    if (k !== undefined && q.opties && k < q.opties.length && !(Q.modus === 'oefen' && Q.bevestigd[q.id])) { Q.antwoorden[q.id] = String(k); renderVraag(); }
    if (e.key === 'Enter') act(Q.modus === 'oefen' ? (Q.bevestigd[q.id] ? 'volgende' : 'controleer') : 'volgende');
  });
  window.addEventListener('hashchange', route);
  route();
})();
