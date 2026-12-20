/* RijRijp – opslag per student: lokaal (cache) + centraal via Supabase REST (indien geconfigureerd). */
(function () {
  'use strict';
  const CFG = window.RIJRIJP_CONFIG || {};
  const URL_ = (CFG.supabaseUrl || '').replace(/\/+$/, '');
  const KEY = CFG.supabaseAnonKey || '';
  const ONLINE = !!(URL_ && KEY);
  const CUR = 'rijrijp.huidig';
  const QUEUE = 'rijrijp.wachtrij';
  const PROF = (s) => 'rijrijp.v2.' + s;

  // Alleen voornamen: student-id = voornaam in kleine letters, weergave = voornaam met hoofdletter.
  const norm = (n) => (String(n || '').trim().split(/\s+/)[0] || '')
    .replace(/[^\p{L}\p{M}'’-]/gu, '').replace(/^[-'’]+|[-'’]+$/g, '').toLowerCase().slice(0, 30);
  const toon = (n) => norm(n).replace(/(^|[-'’])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  /* ---------- eenmalige omzetting van oude lokale gegevens (volledige namen) naar alleen voornamen ---------- */
  (function migreerNaarVoornamen() {
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('rijrijp.v2.') && k !== PROF('__gast__')) keys.push(k); }
      keys.forEach(k => {
        const oud = k.slice(11), nieuw = norm(oud);
        const p = ls.get(k, {}) || {};
        if (!nieuw) { localStorage.removeItem(k); return; }
        if (nieuw === oud) { if (p.naam !== toon(nieuw)) { p.naam = toon(nieuw); ls.set(k, p); } return; }
        const doel = ls.get(PROF(nieuw), null) || { stats: {}, examens: [] };
        for (const [vid, r] of Object.entries(p.stats || {})) if (!doel.stats[vid] || (r.t || 0) > (doel.stats[vid].t || 0)) doel.stats[vid] = r;
        doel.examens = (doel.examens || []).concat(p.examens || []);
        doel.naam = toon(nieuw);
        ls.set(PROF(nieuw), doel); localStorage.removeItem(k);
      });
      const h = ls.get(CUR, null);
      if (h) { const s = norm(h.student || h.naam); if (s) ls.set(CUR, { student: s, naam: toon(s) }); else localStorage.removeItem(CUR); }
      const q = ls.get(QUEUE, []);
      if (q.length) {
        q.forEach(job => job.rijen.forEach(r => { r.student = norm(r.student || r.naam); r.naam = toon(r.student); }));
        ls.set(QUEUE, q.map(job => ({ ...job, rijen: job.rijen.filter(r => r.student) })).filter(job => job.rijen.length));
      }
    } catch (e) { /* localStorage niet beschikbaar */ }
  })();
  const H = () => ({ apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' });

  async function rest(path, opts = {}) {
    const r = await fetch(URL_ + '/rest/v1/' + path, { ...opts, headers: { ...H(), ...(opts.headers || {}) } });
    if (!r.ok) throw new Error('Supabase ' + r.status + ': ' + (await r.text()).slice(0, 200));
    return r.status === 204 || opts.method === 'POST' ? null : r.json();
  }
  async function alles(path) { // pagineren (PostgREST max 1000 per request)
    const out = []; let from = 0; const step = 1000;
    for (;;) {
      const rows = await rest(path, { headers: { Range: `${from}-${from + step - 1}`, 'Range-Unit': 'items' } });
      out.push(...rows); if (rows.length < step) break; from += step;
    }
    return out;
  }

  /* ---------- wachtrij voor schrijfacties (werkt ook als je even offline bent) ---------- */
  let bezig = false;
  async function flush() {
    if (!ONLINE || bezig) return;
    bezig = true;
    try {
      let q = ls.get(QUEUE, []);
      while (q.length) {
        const job = q[0];
        let rijen = job.rijen;
        if (job.tabel === 'antwoorden') { // per batch alleen het laatste antwoord per student+vraag (zelfde tijdstempel op de server)
          const m = new Map(); rijen.forEach(r => { const k = r.student + '|' + r.vraag_id; m.delete(k); m.set(k, r); }); rijen = [...m.values()];
        }
        await rest(job.tabel, { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(rijen) });
        q = ls.get(QUEUE, []); q.shift(); ls.set(QUEUE, q);
      }
      setStatus('ok');
    } catch (e) { setStatus('fout', e.message); }
    finally { bezig = false; }
  }
  function enqueue(tabel, rijen) {
    const q = ls.get(QUEUE, []);
    const last = q[q.length - 1];
    if (last && last.tabel === tabel && last.rijen.length < 200) last.rijen.push(...rijen); else q.push({ tabel, rijen });
    ls.set(QUEUE, q);
    setTimeout(flush, 300);
  }
  window.addEventListener('online', flush);
  setInterval(flush, 15000);

  let status = { s: ONLINE ? 'ok' : 'lokaal', msg: '' };
  function setStatus(s, msg = '') { status = { s, msg }; document.dispatchEvent(new CustomEvent('rr-status')); }

  /* ---------- publieke API ---------- */
  const RR = {
    online: ONLINE,
    status: () => status,
    norm,
    toon,
    huidige() { return ls.get(CUR, null); }, // {student: voornaam in kleine letters, naam: voornaam met hoofdletter}
    profiel() {
      const h = RR.huidige();
      if (!h) { // gast: meteen kunnen oefenen zonder naam; lokaal bewaard tot je je naam invult
        const g = ls.get(PROF('__gast__'), null) || { naam: '', stats: {}, examens: [] };
        g.stats = g.stats || {}; g.examens = g.examens || []; g.naam = '';
        return g;
      }
      const p = ls.get(PROF(h.student), null) || { naam: toon(h.student), stats: {}, examens: [] };
      p.stats = p.stats || {}; p.examens = p.examens || []; p.naam = toon(h.student);
      return p;
    },
    bewaarProfiel(p) { const h = RR.huidige(); ls.set(PROF(h ? h.student : '__gast__'), p); },
    lokaleStudenten() {
      const out = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('rijrijp.v2.') && k !== PROF('__gast__')) { const p = ls.get(k, {}); const s = norm(k.slice(11)); if (s) out.push({ student: s, naam: toon(s), p }); }
      }
      return out;
    },
    async login(naam) {
      const student = norm(naam);
      if (!student) throw new Error('Vul je voornaam in');
      ls.set(CUR, { student, naam: toon(student) });
      // oude (v1) voortgang meenemen als die bij deze naam hoorde
      const v1 = ls.get('rijrijp.v1', null);
      let p = ls.get(PROF(student), null);
      if (!p && v1 && norm(v1.naam) === student) { p = { naam: toon(student), stats: v1.stats || {}, examens: v1.examens || [] }; }
      p = p || { naam: toon(student), stats: {}, examens: [] };
      // voortgang die als gast (zonder naam) is gemaakt, meenemen
      const gast = ls.get(PROF('__gast__'), null);
      if (gast && gast.stats) {
        for (const [vid, r] of Object.entries(gast.stats)) if (!p.stats[vid] || (r.t || 0) > (p.stats[vid].t || 0)) p.stats[vid] = r;
        p.examens = (p.examens || []).concat(gast.examens || []);
        localStorage.removeItem(PROF('__gast__'));
      }
      if (ONLINE) {
        try {
          await flush();
          const [stand, ex] = await Promise.all([
            alles(`stand?student=eq.${encodeURIComponent(student)}&select=vraag_id,goed,tijd`),
            alles(`examens?student=eq.${encodeURIComponent(student)}&select=score,geslaagd,duur_sec,tijd&order=tijd.asc`),
          ]);
          if (stand.length || ex.length) {
            const stats = {};
            stand.forEach(r => { stats[r.vraag_id] = { l: r.goed ? 1 : 0, t: Date.parse(r.tijd), g: r.goed ? 1 : 0, f: r.goed ? 0 : 1 }; });
            p.stats = stats;
            p.examens = ex.map(e => ({ datum: Date.parse(e.tijd), score: e.score, geslaagd: e.geslaagd, duur: e.duur_sec }));
          } else if (Object.keys(p.stats || {}).length) {
            // nieuwe student op de server maar met lokale voortgang: lokale stand uploaden
            enqueue('antwoorden', Object.entries(p.stats).map(([vid, r]) => ({ student, naam: toon(student), vraag_id: vid, module: (vid.split('-')[0]), goed: r.l === 1, modus: 'oefen' })));
          }
          setStatus('ok');
        } catch (e) { setStatus('fout', e.message); }
      }
      p.naam = RR.huidige().naam;
      ls.set(PROF(student), p);
      return p;
    },
    logout() { localStorage.removeItem(CUR); },
    logAntwoorden(lijst) { // [{vraag_id, module, goed, modus}]
      const h = RR.huidige(); if (!h || !ONLINE || !lijst.length) return;
      enqueue('antwoorden', lijst.map(x => ({ student: h.student, naam: toon(h.student), ...x })));
    },
    logExamen(e) { // {score, totaal, geslaagd, duur_sec, per_module}
      const h = RR.huidige(); if (!h || !ONLINE) return;
      enqueue('examens', [{ student: h.student, naam: toon(h.student), ...e }]);
    },
    async overzicht() {
      if (!ONLINE) {
        return RR.lokaleStudenten().map(({ student, naam, p }) => ({
          student, naam, stand: Object.entries(p.stats || {}).map(([vraag_id, r]) => ({ vraag_id, goed: r.l === 1, tijd: r.t })),
          examens: (p.examens || []).map(e => ({ score: e.score, geslaagd: e.geslaagd, tijd: e.datum, per_module: e.per_module })),
        }));
      }
      await flush();
      const [stand, ex] = await Promise.all([
        alles('stand?select=student,naam,vraag_id,module,goed,tijd'),
        alles('examens?select=student,naam,score,totaal,geslaagd,duur_sec,per_module,tijd&order=tijd.asc'),
      ]);
      const per = {};
      const get = (s) => { const id = norm(s); return (per[id] = per[id] || { student: id, naam: toon(id), stand: [], examens: [] }); };
      stand.forEach(r => get(r.student).stand.push({ ...r, student: norm(r.student), naam: toon(r.student), tijd: Date.parse(r.tijd) }));
      ex.forEach(r => get(r.student).examens.push({ ...r, student: norm(r.student), naam: toon(r.student), tijd: Date.parse(r.tijd) }));
      // per voornaam alleen de laatste stand per vraag houden
      Object.values(per).forEach(o => { const m = {}; o.stand.forEach(r => { if (!m[r.vraag_id] || r.tijd > m[r.vraag_id].tijd) m[r.vraag_id] = r; }); o.stand = Object.values(m); });
      return Object.values(per).filter(o => o.student);
    },
  };
  window.RR = RR;
  setTimeout(flush, 1000);
})();
