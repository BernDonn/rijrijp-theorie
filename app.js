/* RijRijp – interactieve oefenomgeving theorie auto B */
(function () {
  'use strict';
  const D = window.DATA || { modules: [], vragen: [] };
  const ALLE = D.vragen.concat(window.SCENE_VRAGEN || []);
  const BYID = Object.fromEntries(ALLE.map(q => [q.id, q]));
  const MOD = Object.fromEntries(D.modules.map(m => [m.id, m]));
  const app = document.getElementById('app');
  const RR = window.RR;

  /* ---------- opslag (per student, zie sync.js) ---------- */
  const store = { set(s) { RR.bewaarProfiel(s); } };
  function S() { return RR.profiel() || { stats: {}, examens: [] }; }
  function registreer(id, goed, modus = 'oefen', sync = true) {
    const s = S(); const r = s.stats[id] || { g: 0, f: 0 };
    goed ? r.g++ : r.f++; r.l = goed ? 1 : 0; r.t = Date.now(); s.stats[id] = r; store.set(s);
    if (sync) RR.logAntwoorden([{ vraag_id: id, module: (BYID[id] || {}).module || null, goed, modus }]);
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
  const naam = () => ((RR.huidige() || {}).naam || '').trim();
  const fmtTijd = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  const TYPE_LABEL = { mk: 'Meerkeuze', jn: 'Ja / nee', multi: 'Kies alle juiste antwoorden', getal: 'Vul het getal in', gevaar: 'Gevaarherkenning', hotspot: 'Klik op de weggebruiker' };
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
        <div class="card step"><div class="num">1</div><h3>Leer de theorie</h3><p class="muted">Per onderwerp een <a href="#/theorie">hoofdstuk theorie</a> met plaatjes zoals bij het CBR, het wetsartikel erbij en handige ezelsbruggetjes.</p></div>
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
      <details><summary>Hoe werkt het echte examen?</summary><p>Je krijgt 50 examenvragen en 2 testvragen die niet meetellen, in 30 minuten (met verlengd examen 45 minuten). Je slaagt met minimaal 44 goed. Kennis, inzicht en gevaarherkenning zitten door elkaar.</p></details>
      <details><summary>Wordt mijn voortgang bewaard?</summary><p>Ja, onder je voornaam: op dit apparaat én centraal opgeslagen, zodat je op elk apparaat verder kunt. Er is geen wachtwoord, dus vul alleen je eigen voornaam in.</p></details>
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

  const EXAMEN_VERDELING = { rangorde: 3, voorrang: 7, snelheid: 4, inhalen: 4, autosnelweg: 3, parkeren: 4, borden: 5, lichten: 3, verlichting: 2, mens: 4, gevaar: 5, milieu: 1, voertuig: 2, rijhulpsystemen: 3 };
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

  function isBeantwoord(v) { return Array.isArray(v) ? v.length > 0 : (v !== undefined && v !== null && v !== ''); }
  function isGoed(q, a) {
    if (!isBeantwoord(a)) return false;
    if (q.type === 'multi') {
      const sel = (Array.isArray(a) ? a : []).map(Number).sort((x, y) => x - y);
      const ans = (Array.isArray(q.antwoord) ? q.antwoord : []).map(Number).sort((x, y) => x - y);
      return sel.length === ans.length && sel.every((v, i) => v === ans[i]);
    }
    if (q.type === 'getal') { const x = parseFloat(String(a).replace(',', '.')); return !isNaN(x) && Math.abs(x - Number(q.antwoord)) < 1e-9; }
    return String(a) === String(q.antwoord);
  }
  function antwoordTekst(q, a) {
    if (!isBeantwoord(a)) return '— (niet beantwoord)';
    if (q.type === 'multi') return (Array.isArray(a) ? a : []).map(i => q.opties[i]).filter(Boolean).join(' · ');
    if (q.type === 'getal') return `${a}${q.eenheid ? ' ' + q.eenheid : ''}`;
    if (q.type === 'hotspot') { const v = q.scene.arms[a]; return v ? v.label : a; }
    return q.opties[a];
  }
  function toggleMulti(cur, k) {
    const arr = Array.isArray(cur) ? cur.slice() : [];
    const n = Number(k), idx = arr.indexOf(n);
    if (idx >= 0) arr.splice(idx, 1); else arr.push(n);
    return arr.sort((x, y) => x - y);
  }
  function renderOpties(q, a, klaar, action, extraAttr = '') {
    const isMulti = q.type === 'multi';
    const selSet = new Set(isMulti ? (Array.isArray(a) ? a.map(Number) : []) : (a !== undefined && a !== '' ? [Number(a)] : []));
    const ansSet = new Set(isMulti ? (Array.isArray(q.antwoord) ? q.antwoord.map(Number) : []) : [Number(q.antwoord)]);
    const cls = q.type === 'gevaar' ? 'opts gevaar' : 'opts';
    const hint = isMulti && !klaar ? `<div class="multi-hint">Meerdere antwoorden zijn goed. Vink alle juiste antwoorden aan.</div>` : '';
    return hint + `<div class="${cls}">${q.opties.map((o, k) => {
      let c = 'opt' + (isMulti ? ' opt-multi' : '');
      if (klaar) {
        if (ansSet.has(k) && selSet.has(k)) c += ' good';
        else if (ansSet.has(k)) c += (isMulti ? ' missed' : ' good');
        else if (selSet.has(k)) c += ' bad';
      } else if (selSet.has(k)) c += ' sel';
      const key = isMulti
        ? `<span class="key check">${selSet.has(k) ? '✓' : ''}</span>`
        : (q.type === 'gevaar' ? `<span class="ico">${GEVAAR_ICO[k] || ''}</span>` : `<span class="key">${q.type === 'jn' ? (k ? 'N' : 'J') : 'ABCD'[k]}</span>`);
      return `<button class="${c}" data-action="${action}" ${extraAttr} data-k="${k}" ${klaar ? 'disabled' : ''}>${key}<span>${esc(o)}</span></button>`;
    }).join('')}</div>`;
  }

  function renderVraag() {
    const q = Q.vragen[Q.i];
    const n = Q.vragen.length;
    const a = Q.antwoorden[q.id];
    const klaar = Q.modus === 'oefen' && Q.bevestigd[q.id];
    const visual = q.type === 'hotspot' ? sceneSVG(q.scene) : (q.beeld && window.beeldSVG ? beeldSVG(q.beeld) : (q.bord ? bordSVG(q.bord, q.bordWaarde) : ''));
    let opts = '';
    if (q.type === 'getal') {
      opts = `<div class="numin"><input id="numin" inputmode="decimal" autocomplete="off" placeholder="Jouw antwoord" value="${a !== undefined ? esc(a) : ''}" ${klaar ? 'disabled' : ''}>${q.eenheid ? `<span style="font-weight:700">${esc(q.eenheid)}</span>` : ''}</div>`;
    } else if (q.type !== 'hotspot') {
      opts = renderOpties(q, a, klaar, 'kies');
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
        : `<a class="btn btn-light" href="#/oefenen">Stoppen</a><button class="btn btn-dark" data-action="controleer" ${q.type === 'getal' ? '' : (!isBeantwoord(a) ? 'disabled' : '')}>Controleer</button>`;
    } else {
      nav = `<button class="btn btn-light" data-action="vorige" ${Q.i === 0 ? 'disabled' : ''}>← Vorige</button>
        ${isLaatste ? `<button class="btn btn-primary" data-action="inleveren">Inleveren</button>` : `<button class="btn btn-dark" data-action="volgende">Volgende →</button>`}`;
    }
    const overview = Q.modus === 'examen'
      ? `<div class="overview">${Q.vragen.map((x, k) => `<button class="${isBeantwoord(Q.antwoorden[x.id]) ? 'done' : ''} ${k === Q.i ? 'cur' : ''}" data-action="ga" data-k="${k}">${k + 1}</button>`).join('')}</div>
         <div class="qnav"><span class="muted">${Q.vragen.filter(x => isBeantwoord(Q.antwoorden[x.id])).length} van 50 beantwoord</span><button class="btn btn-light" data-action="inleveren">Examen inleveren</button></div>`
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
    if (action === 'kies') { Q.antwoorden[q.id] = q.type === 'multi' ? toggleMulti(Q.antwoorden[q.id], el.dataset.k) : el.dataset.k; renderVraag(); return; }
    if (action === 'controleer') {
      const a = Q.antwoorden[q.id];
      if (!isBeantwoord(a)) return;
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
      const open = Q.vragen.filter(x => !isBeantwoord(Q.antwoorden[x.id])).length;
      if (open && !confirm(`Je hebt nog ${open} vraag/vragen niet beantwoord. Toch inleveren?`)) return;
      leverIn(false);
    }
  }

  /* ---------- Gausskromme (normaalverdeling van proefexamenscores op schaal 0–50) ---------- */
  function gaussSVG({ score = null, punten = [], mu = 41, sigma = 4.2, titel = 'Scoreverdeling (Gausskromme)', bronTekst = 'Referentieverdeling (μ = 41, σ = 4,2 · slaaggrens 44/50)' } = {}) {
    const W = 680, H = 250, pL = 36, pR = 24, pT = 44, pB = 42;
    const cW = W - pL - pR, cH = H - pT - pB;
    const allScores = [...(score != null ? [score] : []), ...punten.map(p => p.score)];
    const xMin = Math.max(0, Math.min(20, ...(allScores.length ? allScores.map(s => Math.floor(s / 5) * 5 - 5) : [20])));
    const xMax = 50;
    const toX = (v) => pL + ((v - xMin) / (xMax - xMin)) * cW;
    const pdf = (x) => Math.exp(-0.5 * Math.pow((x - mu) / sigma, 2));
    const toY = (v) => pT + cH - pdf(v) * (cH - 8);
    const yBase = pT + cH;
    // normaal-CDF (benadering Abramowitz & Stegun) voor percentiel
    const cdf = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)); const d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z >= 0 ? 1 - p : p; };
    const pts = (a, b) => {
      const arr = []; const n = 80;
      for (let i = 0; i <= n; i++) { const v = a + (b - a) * (i / n); arr.push(`${toX(v).toFixed(1)},${toY(v).toFixed(1)}`); }
      return arr;
    };
    const passX = toX(44);
    const areaFail = `M${toX(xMin).toFixed(1)},${yBase} L${pts(xMin, 44).join(' L')} L${passX.toFixed(1)},${yBase} Z`;
    const areaPass = `M${passX.toFixed(1)},${yBase} L${pts(44, xMax).join(' L')} L${toX(xMax).toFixed(1)},${yBase} Z`;
    const curve = `M${pts(xMin, xMax).join(' L')}`;
    const ticks = []; for (let v = Math.ceil(xMin / 5) * 5; v <= 50; v += 5) if (Math.abs(v - 44) >= 2) ticks.push(v);
    let markers = '';
    // groepspunten (Overzicht deelnemers)
    if (punten.length) {
      const seen = {};
      punten.forEach(p => {
        const s = Math.max(xMin, Math.min(50, p.score));
        const k = Math.round(s); seen[k] = (seen[k] || 0) + 1;
        const cx = toX(s), cy = toY(s) - (seen[k] - 1) * 14;
        const col = s >= 44 ? '#1f9d55' : '#0d5c63';
        markers += `<line x1="${cx.toFixed(1)}" y1="${yBase}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${col}" stroke-width="1.5" opacity=".35"/>
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.5" fill="${col}" stroke="#fff" stroke-width="2"/>
          <text x="${cx.toFixed(1)}" y="${(cy - 9).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#10242b" font-family="-apple-system,Arial">${esc(p.label)} (${s})</text>`;
      });
    }
    // eigen scoremarker
    let toelichting = '';
    if (score != null) {
      const s = Math.max(xMin, Math.min(50, score));
      const sx = toX(s), sy = toY(s), pass = score >= 44, col = pass ? '#1f9d55' : '#d64545';
      const pct = Math.max(1, Math.min(99, Math.round(cdf((score - mu) / sigma) * 100)));
      const labelX = Math.max(pL + 58, Math.min(W - pR - 58, sx));
      markers += `<line x1="${sx.toFixed(1)}" y1="${yBase}" x2="${sx.toFixed(1)}" y2="${sy.toFixed(1)}" stroke="${col}" stroke-width="2.5"/>
        <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="9" fill="${col}" opacity=".22"/>
        <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="5.5" fill="${col}" stroke="#fff" stroke-width="2"/>
        <rect x="${(labelX - 56).toFixed(1)}" y="${Math.max(4, sy - 36).toFixed(1)}" width="112" height="24" rx="12" fill="${col}"/>
        <text x="${labelX.toFixed(1)}" y="${Math.max(20, sy - 20).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff" font-family="-apple-system,Arial">Jouw score: ${score}/50</text>`;
      toelichting = pass
        ? `Je score van <b>${score}/50</b> ligt in de <b>bovenste ${100 - pct}%</b> van de verdeling — boven de CBR-slaaggrens van 44/50.`
        : `Je score van <b>${score}/50</b> (percentiel ${pct}%) ligt nog <b>${44 - score} ${44 - score === 1 ? 'punt' : 'punten'}</b> onder de slaaggrens van 44/50.`;
    }
    return `<div class="gauss-card">
      <div class="gauss-head"><h3 style="margin:0">${esc(titel)}</h3><span class="muted" style="font-size:13px">${esc(bronTekst)}</span></div>
      <svg class="gauss-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titel)}">
        <defs>
          <linearGradient id="gFail" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#94a3b8" stop-opacity=".35"/><stop offset="100%" stop-color="#94a3b8" stop-opacity=".05"/></linearGradient>
          <linearGradient id="gPass" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1f9d55" stop-opacity=".42"/><stop offset="100%" stop-color="#1f9d55" stop-opacity=".08"/></linearGradient>
        </defs>
        <path d="${areaFail}" fill="url(#gFail)"/>
        <path d="${areaPass}" fill="url(#gPass)"/>
        <path d="${curve}" fill="none" stroke="#0d5c63" stroke-width="3" stroke-linecap="round"/>
        <line x1="${pL}" y1="${yBase}" x2="${W - pR}" y2="${yBase}" stroke="#cbd5e1" stroke-width="1.5"/>
        <line x1="${passX.toFixed(1)}" y1="${pT - 8}" x2="${passX.toFixed(1)}" y2="${yBase}" stroke="#1f9d55" stroke-width="2" stroke-dasharray="6 4"/>
        <text x="${passX.toFixed(1)}" y="${pT - 14}" text-anchor="middle" font-size="12" font-weight="800" fill="#1f9d55" font-family="-apple-system,Arial">Slaaggrens 44</text>
        <text x="${toX(mu).toFixed(1)}" y="${yBase + 32}" text-anchor="middle" font-size="11" fill="#64748b" font-family="-apple-system,Arial">gem. ${mu.toFixed(1).replace('.', ',')}</text>
        ${ticks.map(v => `<line x1="${toX(v).toFixed(1)}" y1="${yBase}" x2="${toX(v).toFixed(1)}" y2="${yBase + 5}" stroke="#94a3b8"/><text x="${toX(v).toFixed(1)}" y="${yBase + 19}" text-anchor="middle" font-size="12" fill="#475569" font-family="-apple-system,Arial">${v}</text>`).join('')}
        <text x="${passX.toFixed(1)}" y="${yBase + 19}" text-anchor="middle" font-size="12" font-weight="800" fill="#1f9d55" font-family="-apple-system,Arial">44</text>
        ${markers}
      </svg>
      ${toelichting ? `<p class="gauss-note">${toelichting}</p>` : ''}
    </div>`;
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
    lijst.forEach(q => registreer(q.id, isGoed(q, Q.antwoorden[q.id]), 'examen', false));
    RR.logAntwoorden(lijst.map(q => ({ vraag_id: q.id, module: q.module, goed: isGoed(q, Q.antwoorden[q.id]), modus: 'examen' })));
    const perMod = {};
    lijst.forEach(q => { const p = perMod[q.module] = perMod[q.module] || { goed: 0, totaal: 0 }; p.totaal++; if (isGoed(q, Q.antwoorden[q.id])) p.goed++; });
    const duurSec = Q.duur - Math.max(0, Math.round((Q.einde - Date.now()) / 1000));
    const s = S(); s.examens.push({ datum: Date.now(), score, geslaagd, duur: duurSec, per_module: perMod }); store.set(s);
    RR.logExamen({ score, totaal: 50, geslaagd, duur_sec: duurSec, per_module: perMod });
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
      <div class="card" style="margin-top:16px">${gaussSVG({ score, titel: 'Waar sta jij op de Gausskromme?' })}</div>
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
    app.innerHTML = pageHead('Jouw voortgang', RR.online && naam() ? 'Je voortgang wordt op dit apparaat én centraal onder je voornaam bewaard.' : 'Je voortgang wordt op dit apparaat bewaard.') + `
      <div class="wrap section">
        <div class="grid g3">
          <div class="card"><div class="muted">Beheerst</div><div style="font-size:36px;font-weight:800;color:var(--brand)">${beh}<span class="muted" style="font-size:18px">/${totaal}</span></div><div class="bar"><i style="width:${Math.round(beh / totaal * 100)}%"></i></div></div>
          <div class="card"><div class="muted">Vragen gezien</div><div style="font-size:36px;font-weight:800">${gezien}</div></div>
          <div class="card"><div class="muted">Proefexamens</div><div style="font-size:36px;font-weight:800">${s.examens.length}</div><div class="muted">${s.examens.filter(e => e.geslaagd).length} keer geslaagd</div></div>
        </div>
        <div class="card" style="margin-top:16px">${s.examens.length
          ? gaussSVG({ score: s.examens[s.examens.length - 1].score, titel: 'Jouw laatste proefexamen op de Gausskromme' })
          : gaussSVG({ titel: 'Gausskromme proefexamenscore (0–50)' }) + '<p class="muted" style="margin:8px 0 0">Zodra je een <a href="#/examen">proefexamen</a> maakt, zie je jouw score direct op de Gausskromme.</p>'}</div>
        <div class="card" style="margin-top:16px"><h2 style="margin-top:0">Per onderwerp</h2>
          <table class="tbl"><tr><th>Onderwerp</th><th>Beheerst</th><th style="width:40%"></th><th></th></tr>
          ${D.modules.map(m => { const v = modVoortgang(m.id); return `<tr><td>${esc(m.titel)}</td><td>${v.beheerst}/${v.totaal}</td><td><div class="bar"><i style="width:${v.pct}%"></i></div></td><td><a href="#/oefenen/${m.id}">Oefen →</a></td></tr>`; }).join('')}</table></div>
        <div class="card" style="margin-top:16px"><h2 style="margin-top:0">Student</h2>
          <div class="form-row"><span>${naam() ? `Je oefent als <b>${esc(naam())}</b>. ` : 'Je oefent nog zonder naam: je voortgang staat alleen op dit apparaat. Vul je voornaam in om je scores te bewaren. '}${RR.online && naam() ? 'Je scores worden centraal opgeslagen onder deze voornaam, dus je kunt op elk apparaat verder.' : ''}</span>
          <button class="btn btn-light" data-action="wissel" style="margin-left:auto">${naam() ? 'Wissel van student' : 'Vul je voornaam in'}</button></div></div>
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
      ['11:13', 'Blok 5 · Gevaarherkenning & rijhulpsystemen', 'Gevaren herkennen, anticiperen en moderne rijhulpsystemen (ADAS)'],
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

  /* ---------- theorie (hoofdstukken met tekst, plaatjes en 'test jezelf') ---------- */
  const TH = window.THEORIE || { hoofdstukken: [] };
  const THMAP = Object.fromEntries(TH.hoofdstukken.map(h => [h.module, h]));
  const THVRAGEN = {}; TH.hoofdstukken.forEach(h => h.paragrafen.forEach(p => (p.vragen || []).forEach(q => { THVRAGEN[q.id] = { ...q, module: h.module }; })));
  const thAntw = {}; // tijdelijke keuze per vraag (tot 'controleer')
  function md(t) { // markdown-light: alinea's, '- ' opsommingen, '1. ' nummering, **vet**, _cursief_
    const inl = (x) => esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])_(.+?)_(?=[\s.,;:!?)]|$)/g, '$1<i>$2</i>');
    return String(t || '').split(/\n{2,}/).map(blok => {
      let out = '', lijst = null, p = [];
      const sluitP = () => { if (p.length) { out += `<p>${p.join('<br>')}</p>`; p = []; } };
      const sluitL = () => { if (lijst) { out += `<${lijst.tag}>${lijst.items.map(i => `<li>${i}</li>`).join('')}</${lijst.tag}>`; lijst = null; } };
      blok.split('\n').forEach(r => {
        const ul = r.match(/^\s*[-•] (.*)/), ol = r.match(/^\s*\d+[.)] (.*)/);
        if (ul || ol) { sluitP(); const tag = ul ? 'ul' : 'ol'; if (!lijst || lijst.tag !== tag) { sluitL(); lijst = { tag, items: [] }; } lijst.items.push(inl((ul || ol)[1])); }
        else { sluitL(); p.push(inl(r)); }
      });
      sluitP(); sluitL();
      return out;
    }).join('');
  }
  function thVoortgang(mid) {
    const h = THMAP[mid]; if (!h) return { goed: 0, totaal: 0, pct: 0 };
    const s = S(); const ids = h.paragrafen.flatMap(p => (p.vragen || []).map(q => q.id));
    const goed = ids.filter(id => s.stats[id] && s.stats[id].l === 1).length;
    return { goed, totaal: ids.length, pct: ids.length ? Math.round(goed / ids.length * 100) : 0 };
  }
  function thBlok(b) {
    if (b.tekst) return `<div class="th-tekst">${md(b.tekst)}</div>`;
    if (b.regel) return `<div class="th-regel"><div class="th-regel-kop">📘 Regel</div>${md(b.regel)}${b.bron ? `<div class="bron">📖 ${esc(b.bron)}</div>` : ''}</div>`;
    if (b.letop) return `<div class="th-letop"><b>⚠️ Let op bij het examen</b>${md(b.letop)}</div>`;
    if (b.tip) return `<div class="tip">${md(b.tip).replace(/^<p>|<\/p>$/g, '')}</div>`;
    if (b.beeld) return `<figure class="th-beeld ${b.beeld.type === 'foto' || b.beeld.type === 'zicht' || b.beeld.type === 'plattegrond' ? 'breed' : ''} ${b.beeld.type === 'boven' ? 'vierkant' : ''}">${beeldSVG(b.beeld)}${b.onderschrift ? `<figcaption>${md(b.onderschrift).replace(/^<p>|<\/p>$/g, '')}</figcaption>` : ''}</figure>`;
    return '';
  }
  function thVraag(q) {
    const s = S(); const st = s.stats[q.id];
    const klaar = thAntw[q.id] && thAntw[q.id].klaar;
    const a = thAntw[q.id] ? thAntw[q.id].a : undefined;
    const visual = q.beeld ? beeldSVG(q.beeld) : '';
    let opts = '';
    if (q.type === 'getal') {
      opts = `<div class="numin"><input data-th-num="${q.id}" inputmode="decimal" autocomplete="off" placeholder="Jouw antwoord" value="${a !== undefined ? esc(a) : ''}" ${klaar ? 'disabled' : ''}>${q.eenheid ? `<span style="font-weight:700">${esc(q.eenheid)}</span>` : ''}</div>`;
    } else {
      opts = renderOpties(q, a, klaar, 'th-kies', `data-q="${q.id}"`);
    }
    let fb = '';
    if (klaar) {
      const goed = isGoed(q, a);
      fb = `<div class="feedback ${goed ? 'good' : 'bad'}"><h4>${goed ? '✅ Goed!' : '❌ Helaas, niet goed'}</h4>${goed ? '' : `<p style="margin:0 0 6px">Juiste antwoord: <b>${esc(antwoordTekst(q, q.antwoord))}</b></p>`}<p style="margin:0">${esc(q.uitleg)}</p>${q.bron ? `<div class="bron">📖 Bron: ${esc(q.bron)}</div>` : ''}</div>`;
    }
    const eerder = !klaar && st ? `<span class="pill ${st.l === 1 ? 'pill-good' : 'pill-bad'}">${st.l === 1 ? '✔ eerder goed' : '✘ eerder fout'}</span>` : '';
    return `<div class="examvraag" id="v-${q.id}">
      <div class="ev-kop"><span>📝 Test jezelf · ${TYPE_LABEL[q.type] || 'Vraag'}</span>${eerder}</div>
      <div class="ev-body ${visual ? '' : 'zonder'}">${visual ? `<div class="ev-beeld">${visual}</div>` : ''}
        <div class="ev-vraag"><p class="qtext">${esc(q.vraag)}</p>${opts}${fb}
          <div class="qnav">${klaar ? `<button class="btn btn-light" data-action="th-opnieuw" data-q="${q.id}">↻ Opnieuw</button>` : `<span></span><button class="btn btn-dark" data-action="th-check" data-q="${q.id}" ${q.type !== 'getal' && !isBeantwoord(a) ? 'disabled' : ''}>Controleer</button>`}</div>
        </div></div></div>`;
  }
  function thHerteken(qid) {
    const el = document.getElementById('v-' + qid); if (!el) return;
    el.outerHTML = thVraag(THVRAGEN[qid]);
    const inp = document.querySelector(`[data-th-num="${qid}"]`);
    if (inp && !inp.disabled) { inp.addEventListener('input', () => { thAntw[qid] = { a: inp.value.trim() }; }); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); thActie('th-check', qid); } }); }
    const m = THVRAGEN[qid].module; const v = thVoortgang(m); const b = document.getElementById('th-voortgang'); if (b) b.innerHTML = thVoortgangHTML(v);
  }
  function thVoortgangHTML(v) { return `<div class="bar"><i style="width:${v.pct}%"></i></div><div class="muted" style="font-size:13px;margin-top:4px">${v.goed} van ${v.totaal} toetsvragen goed</div>`; }
  function thActie(a, qid, k) {
    const q = THVRAGEN[qid]; if (!q) return;
    if (a === 'th-kies') { thAntw[qid] = { a: q.type === 'multi' ? toggleMulti(thAntw[qid] && thAntw[qid].a, k) : String(k) }; thHerteken(qid); return; }
    if (a === 'th-opnieuw') { delete thAntw[qid]; thHerteken(qid); return; }
    if (a === 'th-check') {
      const cur = thAntw[qid]; if (!cur || !isBeantwoord(cur.a)) return;
      cur.klaar = true;
      const goed = isGoed(q, cur.a);
      const s = S(); const r = s.stats[qid] || { g: 0, f: 0 };
      goed ? r.g++ : r.f++; r.l = goed ? 1 : 0; r.t = Date.now(); s.stats[qid] = r; store.set(s);
      RR.logAntwoorden([{ vraag_id: qid, module: q.module, goed, modus: 'theorie' }]);
      thHerteken(qid);
    }
  }
  function thKaart(h, i) {
    const m = MOD[h.module] || { titel: h.module }; const v = thVoortgang(h.module);
    return `<a class="card th-kaart" href="#/theorie/${h.module}"><div class="th-thumb" style="background-image:url('img/theorie/klein/${h.module}.jpg')"><span>Hoofdstuk ${i + 1}</span></div>
      <div class="th-kaart-body"><h3>${esc(m.titel)}</h3><p class="muted">${h.paragrafen.length} paragrafen · ${v.totaal} toetsvragen</p><div class="bar"><i style="width:${v.pct}%"></i></div></div></a>`;
  }
  function viewTheorie(mid) {
    setNav('theorie');
    const lijst = TH.hoofdstukken;
    if (!mid || !THMAP[mid]) {
      app.innerHTML = pageHead('Theorie', 'Per onderwerp een hoofdstuk met uitleg, plaatjes zoals bij het CBR-examen en vragen om jezelf te testen.') +
        `<div class="wrap section">${lijst.length ? `<div class="grid g3">${lijst.map(thKaart).join('')}</div>` : '<div class="card"><p>De theorie wordt nog geschreven.</p></div>'}</div>`;
      return;
    }
    const idx = lijst.findIndex(h => h.module === mid), h = lijst[idx], m = MOD[mid] || { titel: mid };
    const vorige = lijst[idx - 1], volgende = lijst[idx + 1];
    const v = thVoortgang(mid);
    app.innerHTML = `
      <section class="th-hero" style="background-image:linear-gradient(90deg,rgba(8,30,34,.88),rgba(8,30,34,.35)),url('img/theorie/${mid}.jpg')"><div class="wrap">
        <div class="crumbs"><a href="#/theorie">← Alle hoofdstukken</a></div>
        <span class="eyebrow">Hoofdstuk ${idx + 1} van ${lijst.length}</span><h1>${esc(m.titel)}</h1>${h.intro ? `<p class="lead">${esc(h.intro)}</p>` : ''}
      </div></section>
      <div class="wrap th-layout">
        <aside class="th-toc"><div class="card"><b>In dit hoofdstuk</b><ol>${h.paragrafen.map((p, i) => `<li><a href="#/theorie/${mid}/${i + 1}" data-th-p="${i + 1}">${esc(p.titel)}</a></li>`).join('')}<li><a href="#/theorie/${mid}/samenvatting" data-th-p="samenvatting">Samenvatting</a></li></ol>
          <div id="th-voortgang">${thVoortgangHTML(v)}</div></div></aside>
        <article class="th-inhoud" data-mid="${mid}">
          ${h.paragrafen.map((p, i) => `<section class="th-par" id="par-${i + 1}"><h2><span class="th-nr">${idx + 1}.${i + 1}</span> ${esc(p.titel)}</h2>
            ${(p.blokken || []).map(thBlok).join('')}
            ${(p.vragen || []).map(thVraag).join('')}</section>`).join('')}
          <section class="th-par" id="par-samenvatting"><h2><span class="th-nr">${idx + 1}.${h.paragrafen.length + 1}</span> Samenvatting</h2>
            <div class="grid g2"><div class="card"><h3 style="margin-top:0">Kernregels</h3><ul>${(m.samenvatting || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
            <div class="card"><h3 style="margin-top:0">Onthoud het zo</h3>${(m.ezelsbruggetjes || []).map(x => `<div class="tip">${esc(x)}</div>`).join('')}</div></div>
            <div class="cta"><a class="btn btn-dark" href="#/oefenen/${mid}">Oefen alle vragen over dit onderwerp →</a></div>
            <div class="th-volgende">${vorige ? `<a class="btn btn-light" href="#/theorie/${vorige.module}">← ${esc((MOD[vorige.module] || {}).titel || vorige.module)}</a>` : '<span></span>'}${volgende ? `<a class="btn btn-primary" href="#/theorie/${volgende.module}">Volgend hoofdstuk: ${esc((MOD[volgende.module] || {}).titel || volgende.module)} →</a>` : ''}</div>
          </section>
        </article>
      </div>`;
    app.querySelectorAll('[data-th-num]').forEach(inp => { const qid = inp.dataset.thNum; inp.addEventListener('input', () => { thAntw[qid] = { a: inp.value.trim() }; }); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); thActie('th-check', qid); } }); });
  }
  function thScroll(p) {
    const el = document.getElementById('par-' + p);
    if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  }

  /* ---------- student kiezen ---------- */
  let naLogin = '#/';
  function viewStart() {
    setNav('');
    const lokaal = RR.lokaleStudenten().sort((a, b) => a.naam.localeCompare(b.naam));
    app.innerHTML = `
      <section class="hero" style="padding:48px 0"><div class="wrap hero-grid">
        <div>
          <span class="eyebrow">🚗 Autotheorie (B) · oefenen onder je voornaam</span>
          <h1>Wie gaat er <span>oefenen?</span></h1>
          <p class="lead">Vul je voornaam in. Je scores en voortgang worden onder je voornaam bewaard${RR.online ? ', zodat je op elk apparaat verder kunt en je resultaten in het overzicht van de deelnemers verschijnen' : ''}.</p>
        </div>
        <div class="hero-card">
          <h3><label for="loginnaam">Wat is je voornaam?</label></h3>
          <form id="loginform" class="form-row" style="flex-direction:column;align-items:stretch">
            <input id="loginnaam" autocomplete="given-name" autocapitalize="words" maxlength="30" placeholder="Voornaam" style="font-size:18px;padding:14px" required>
            <button class="btn btn-dark" type="submit">Start →</button>
          </form>
          <p class="muted" style="font-size:13px;margin:10px 0 0">Hoofdletters maken niet uit.</p>
          ${lokaal.length ? `<p style="margin:14px 0 6px;font-weight:700">Eerder op dit apparaat:</p><div class="chips">${lokaal.map(l => `<button class="chip" data-action="kies-student" data-naam="${esc(l.naam)}">👤 ${esc(l.naam)}</button>`).join('')}</div>` : ''}
          <p id="loginmsg" class="muted" style="margin:10px 0 0"></p>
        </div>
      </div></section>`;
    const f = document.getElementById('loginform');
    f.addEventListener('submit', (e) => { e.preventDefault(); doLogin(); });
    document.getElementById('loginnaam').focus();
  }
  async function doLogin() {
    const inp = document.getElementById('loginnaam'); const msg = document.getElementById('loginmsg');
    const n = RR.norm(inp.value);
    if (n.length < 2) { msg.textContent = 'Vul je voornaam in (minstens 2 letters).'; return; }
    msg.textContent = RR.online ? 'Je scores worden opgehaald…' : '';
    await RR.login(n);
    renderUser();
    const doel = naLogin && !naLogin.startsWith('#/start') ? naLogin : '#/';
    naLogin = '#/';
    if (location.hash === doel) route(); else location.hash = doel;
  }
  function renderUser() {
    let el = document.getElementById('userchip');
    if (!el) { el = document.createElement('div'); el.id = 'userchip'; el.className = 'userchip'; document.querySelector('.topbar').appendChild(el); }
    const h = RR.huidige();
    const st = RR.status();
    const dot = !RR.online ? '' : `<span class="dot ${st.s === 'fout' ? 'bad' : 'ok'}" title="${st.s === 'fout' ? 'Opslaan op de server mislukt, wordt later opnieuw geprobeerd: ' + esc(st.msg) : 'Centraal opgeslagen'}"></span>`;
    el.innerHTML = h ? `${dot}<span>👤 <b>${esc(h.naam)}</b></span><button class="linkbtn" data-action="wissel">wissel</button>` : `<a href="#/start">Vul je voornaam in</a>`;
  }
  document.addEventListener('rr-status', renderUser);

  /* ---------- overzicht deelnemers ---------- */
  async function viewOverzicht(sel) {
    setNav('overzicht');
    app.innerHTML = pageHead('Overzicht deelnemers', RR.online ? 'Scores van alle deelnemers (centraal opgeslagen).' : 'Let op: centrale opslag is nog niet ingesteld – je ziet alleen deelnemers die op dít apparaat hebben geoefend.') + `<div class="wrap section"><div class="card"><p>Laden…</p></div></div>`;
    let data;
    try { data = await RR.overzicht(); }
    catch (e) { app.querySelector('.section').innerHTML = `<div class="card"><h3>Kon de gegevens niet laden</h3><p class="muted">${esc(e.message)}</p></div>`; return; }
    const TOT = ALLE.length;
    const rij = data.map(s => {
      const beh = s.stand.filter(r => r.goed && BYID[r.vraag_id]).length;
      const ex = s.examens; const laatste = ex[ex.length - 1];
      const beste = ex.reduce((m, e) => Math.max(m, e.score), 0);
      const actief = Math.max(0, ...s.stand.map(r => r.tijd || 0), ...ex.map(e => e.tijd || 0));
      return { ...s, beh, n: ex.length, laatste, beste, geslaagd: ex.filter(e => e.geslaagd).length, actief };
    }).sort((a, b) => b.actief - a.actief);
    const dt = (t) => t ? new Date(t).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–';
    let html = '';
    if (sel) {
      const s = rij.find(r => r.student === RR.norm(sel));
      if (!s) { html = `<div class="card"><p>Deelnemer niet gevonden.</p></div>`; }
      else {
        const perMod = D.modules.map(m => {
          const qs = ALLE.filter(q => q.module === m.id);
          const st = s.stand.filter(r => BYID[r.vraag_id] && BYID[r.vraag_id].module === m.id);
          const beh = st.filter(r => r.goed).length;
          const thTot = Object.values(THVRAGEN).filter(q => q.module === m.id).length;
          const thGoed = s.stand.filter(r => r.goed && THVRAGEN[r.vraag_id] && THVRAGEN[r.vraag_id].module === m.id).length;
          return `<tr><td>${esc(m.titel)}</td><td>${beh}/${qs.length}</td><td style="width:35%"><div class="bar"><i style="width:${Math.round(beh / qs.length * 100)}%"></i></div></td><td class="muted">${st.length - beh} fout</td><td class="muted">${thTot ? `theorie ${thGoed}/${thTot}` : ''}</td></tr>`;
        }).join('');
        html = `<p><a href="#/overzicht">← Alle deelnemers</a></p>
          <div class="grid g3">
            <div class="card"><div class="muted">Deelnemer</div><div style="font-size:26px;font-weight:800">${esc(s.naam)}</div><div class="muted">Laatst actief: ${dt(s.actief)}</div></div>
            <div class="card"><div class="muted">Beheerst</div><div style="font-size:32px;font-weight:800;color:var(--brand)">${s.beh}<span class="muted" style="font-size:16px">/${TOT}</span></div><div class="bar"><i style="width:${Math.round(s.beh / TOT * 100)}%"></i></div></div>
            <div class="card"><div class="muted">Proefexamens</div><div style="font-size:32px;font-weight:800">${s.n}</div><div class="muted">beste ${s.beste}/50 · ${s.geslaagd}× geslaagd</div></div>
          </div>
          <div class="grid g2" style="margin-top:16px">
            <div class="card"><h2 style="margin-top:0">Per onderwerp</h2><table class="tbl">${perMod}</table></div>
            <div class="card"><h2 style="margin-top:0">Proefexamens</h2>${s.examens.length ? `<table class="tbl"><tr><th>Datum</th><th>Score</th><th>Uitslag</th></tr>${s.examens.slice().reverse().map(e => `<tr><td>${dt(e.tijd)}</td><td><b>${e.score}</b>/50</td><td>${e.geslaagd ? '✅ Geslaagd' : '❌ Gezakt'}</td></tr>`).join('')}</table>` : '<p class="muted">Nog geen proefexamens.</p>'}</div>
          </div>
          ${s.examens.length ? `<div class="card" style="margin-top:16px">${gaussSVG({ score: s.beste, titel: `Beste proefexamen van ${s.naam} op de Gausskromme` })}</div>` : ''}`;
      }
    } else {
      const metEx = rij.filter(s => s.n > 0);
      const scores = metEx.map(s => s.beste);
      const mu = scores.length >= 3 ? scores.reduce((a, b) => a + b, 0) / scores.length : 41;
      const sd = scores.length >= 3 ? Math.max(2.5, Math.sqrt(scores.reduce((a, b) => a + Math.pow(b - mu, 2), 0) / scores.length)) : 4.2;
      const gaussBlok = metEx.length
        ? `<div class="card" style="margin-bottom:16px">${gaussSVG({ punten: metEx.map(s => ({ label: s.naam, score: s.beste })), mu, sigma: sd, titel: 'Scoreverdeling deelnemers (beste proefexamen)', bronTekst: scores.length >= 3 ? `Groepsverdeling (n = ${scores.length}, μ = ${mu.toFixed(1).replace('.', ',')}, σ = ${sd.toFixed(1).replace('.', ',')})` : 'Referentieverdeling met huidige deelnemers (slaaggrens 44/50)' })}</div>`
        : '';
      html = `${gaussBlok}<div class="card"><div class="form-row" style="justify-content:space-between"><h2 style="margin:0">${rij.length} deelnemer${rij.length === 1 ? '' : 's'}</h2><button class="btn btn-light" data-action="ververs">↻ Vernieuwen</button></div>
        ${rij.length ? `<div style="overflow-x:auto"><table class="tbl" style="margin-top:10px"><tr><th>Voornaam</th><th>Beheerst</th><th></th><th>Examens</th><th>Laatste</th><th>Beste</th><th>Laatst actief</th></tr>
        ${rij.map(s => `<tr><td><a href="#/overzicht/${encodeURIComponent(s.student)}"><b>${esc(s.naam)}</b></a></td><td>${s.beh}/${TOT}</td><td style="min-width:120px"><div class="bar"><i style="width:${Math.round(s.beh / TOT * 100)}%"></i></div></td><td>${s.n}</td><td>${s.laatste ? `${s.laatste.score}/50 ${s.laatste.geslaagd ? '✅' : '❌'}` : '–'}</td><td>${s.n ? s.beste + '/50' : '–'}</td><td class="muted">${dt(s.actief)}</td></tr>`).join('')}</table></div>` : '<p class="muted">Nog geen deelnemers. Zodra iemand zijn voornaam invult en oefent, verschijnt die hier.</p>'}</div>`;
    }
    app.querySelector('.section').innerHTML = html;
  }

  /* ---------- router ---------- */
  function route() {
    if (Q && Q.modus === 'examen' && !location.hash.startsWith('#/examen/bezig')) {
      if (!confirm('Je bent bezig met een proefexamen. Wil je stoppen? Je antwoorden gaan verloren.')) { history.replaceState(null, '', '#/examen/bezig'); return; }
      clearInterval(timerId); Q = null;
    }
    const h = location.hash.replace(/^#\/?/, '').split('?')[0];
    const [p1, p2raw] = h.split('/');
    const p2 = p2raw ? decodeURIComponent(p2raw) : p2raw;
    if (p1 === 'theorie') {
      const p3 = h.split('/')[2];
      if (p3 && app.querySelector(`.th-inhoud[data-mid="${p2}"]`)) { thScroll(p3); return; } // binnen hetzelfde hoofdstuk alleen scrollen
      scrollTop(); viewTheorie(p2); if (p3) thScroll(p3); return;
    }
    scrollTop();
    const OPEN = ['start', 'overzicht', 'dagprogramma'];
    if (p1 === 'start') return viewStart();
    if (p1 === 'docent') { location.replace('#/overzicht' + (p2raw ? '/' + p2raw : '')); return; } // oude links
    if (p1 === 'overzicht') return viewOverzicht(p2);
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
    if (a === 'ververs') { route(); return; }
    if (a === 'th-kies' || a === 'th-check' || a === 'th-opnieuw') { thActie(a, el.dataset.q, el.dataset.k); return; }
    if (a === 'wissel') { RR.logout(); renderUser(); location.hash = '#/start'; return; }
    if (a === 'login') { doLogin(); return; }
    if (a === 'kies-student') { document.getElementById('loginnaam').value = el.dataset.naam; doLogin(); return; }
    act(a, el);
  });
  document.addEventListener('keydown', (e) => {
    if (!Q || e.target.tagName === 'INPUT') return;
    const q = Q.vragen[Q.i];
    const k = { a: 0, b: 1, c: 2, d: 3, j: 0, n: 1, '1': 0, '2': 1, '3': 2, '4': 3 }[e.key.toLowerCase()];
    if (k !== undefined && q.opties && k < q.opties.length && !(Q.modus === 'oefen' && Q.bevestigd[q.id])) { Q.antwoorden[q.id] = q.type === 'multi' ? toggleMulti(Q.antwoorden[q.id], k) : String(k); renderVraag(); }
    if (e.key === 'Enter') act(Q.modus === 'oefen' ? (Q.bevestigd[q.id] ? 'volgende' : 'controleer') : 'volgende');
  });
  window.addEventListener('hashchange', route);
  renderUser();
  route();
})();
