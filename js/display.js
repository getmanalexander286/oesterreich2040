/* Beamer-Ansicht */
(function () {
  const FINAL_ONLY = !!window.FINAL_ONLY;
  let D = null, map = null, ips = [], port = 3000, introShown = false, introTimer = null, tickerKey = '', ovKey = '', lastTickSec = -1;
  if (!FINAL_ONLY) map = MapView($('#map'));
  SND.vol = Number(localStorage.getItem('oe_vol') || 0.7);
  if ($('#vol')) volumeControl($('#vol'), true);
  if (!window.JOIN_INFO) fetch('/api/info').then(r => r.json()).then(i => { ips = i.ips; port = i.port; render(); });
  $('#gateBtn').onclick = () => { SND.init(); SND.play('news'); $('#gate').remove(); TTS.pickVoice(); try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); } catch (e) { } };

  (window.oeDisplaySource || (cb => connect({ role: 'display' }, cb)))(d => {
    D = d; render();
    handleFx(d.fx, f => {
      if (f.type === 'say') { if (d.config.ttsOn) TTS.say(f.text); return; }
      if (['correct', 'wrong', 'request', 'message', 'rejected', 'warn', 'mission'].includes(f.type)) return;
      SND.play(f.type);
      if (f.type === 'start') showIntro(true);
      if (f.type === 'victory') confetti();
    });
  });

  const SRC = [['hydro', 'Wasser', '#60a5fa'], ['wind', 'Wind', '#67e8f9'], ['solar', 'Sonne', '#fde047'], ['bio', 'Biomasse', '#84cc16'], ['h2', 'H₂', '#38bdf8'], ['storageOut', 'Speicher', '#a3e635'], ['fossil', 'Fossil', '#9ca3af'], ['imported', 'Import', '#c084fc']];
  function gauge(l, v, max, cls, txt) { return `<div class="gauge-row"><span class="lbl">${l}</span><div class="bar ${cls || ''}"><i style="width:${Math.max(0, Math.min(100, v / max * 100))}%"></i></div><b class="small">${txt}</b></div>`; }
  function spark(hist) {
    if (!hist || hist.length < 2) return '';
    const W = 270, H = 46, xs = hist.map(h => h.t), min = Math.min(...hist.map(h => Math.min(h.d, h.p))) - 2, max = Math.max(...hist.map(h => Math.max(h.d, h.p))) + 2;
    const X = t => (t - xs[0]) / Math.max(1, xs[xs.length - 1] - xs[0]) * W, Y = v => H - (v - min) / Math.max(1, max - min) * H;
    const path = k => hist.map((h, i) => (i ? 'L' : 'M') + X(h.t).toFixed(1) + ',' + Y(h[k]).toFixed(1)).join('');
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:46px;display:block;margin-top:4px"><path d="${path('p')}" fill="none" stroke="#22c55e" stroke-width="2"/><path d="${path('d')}" fill="none" stroke="#f87171" stroke-width="2" stroke-dasharray="4 3"/></svg><div class="legend"><span><i style="background:#22c55e"></i>Erzeugung</span><span><i style="background:#f87171"></i>Bedarf</span></div>`;
  }

  function render() {
    if (!D) return;
    if (FINAL_ONLY) { renderFinalPage(); return; }
    const s = D.sim, t = D.timer, g = D.goals;
    // Phasen
    $('#steps').innerHTML = t.phases.map((p, i) => { const end = i < t.phases.length - 1 ? t.phases[i + 1].start : t.total; const pg = i === t.phaseIdx && t.status !== 'lobby' ? Math.min(100, (t.elapsed - p.start) / Math.max(1, end - p.start) * 100) : 0; return `<div class="st ${t.status === 'lobby' ? '' : i < t.phaseIdx ? 'done' : i === t.phaseIdx ? 'on' : ''}">${i + 1}. ${esc(p.name)}<span class="pg" style="width:${pg}%"></span></div>`; }).join('');
    drawTimer();
    if (t.status !== 'lobby' && s.lines) {
      // Seiten
      const tot = s.supply || 1;
      $('#left').innerHTML = `
        <div class="panel"><h3>${ICON('bolt')} Energie</h3>
          <div class="metric big"><span>Bedarf</span><b>${de(s.demand)} EE</b></div>
          <div class="metric big"><span>Erzeugung</span><b class="${s.deficit > 0 ? 'bad' : 'good'}">${de(s.supply)} EE</b></div>
          <div class="stack">${SRC.map(([k, , c]) => `<i style="width:${(s[k] || 0) / Math.max(tot, s.demand) * 100}%;background:${c}"></i>`).join('')}</div>
          <div class="legend">${SRC.filter(([k]) => s[k] > 0).map(([k, l, c]) => `<span><i style="background:${c}"></i>${l} ${de(s[k], 0)}</span>`).join('')}</div>
          <div class="metric"><span>Erneuerbarer Anteil</span><b class="${s.renewShare >= g.renew ? 'good' : ''}">${de(s.renewShare, 0)} %</b></div>
          <div class="metric"><span>Fossiler Anteil</span><b>${de(100 - s.renewShare, 0)} %</b></div>
          <div class="metric"><span>Bilanz</span><b class="${s.deficit > 0 ? 'bad' : 'good'}">${s.deficit > 0 ? 'MANGEL −' + de(s.deficit) : s.imported > 0 ? 'Import ' + de(s.imported) : s.surplus > 0.5 ? 'Überschuss +' + de(s.surplus) : 'ausgeglichen'}</b></div>
          ${spark(D.history)}</div>
        <div class="panel"><h3>${ICON('umwelt')} Umwelt</h3>
          <div class="metric big"><span>CO₂-Index</span><b class="${s.co2 <= g.co2 ? 'good' : 'bad'}">${de(s.co2, 0)}</b></div>
          ${gauge('Ziel ≤ ' + g.co2, Math.max(0, 110 - s.co2), 110, s.co2 <= g.co2 ? '' : 'red', '')}
          <div class="metric"><span>CO₂-Reduktion seit Start</span><b>${de(Math.max(0, (94 - s.co2) / 94 * 100), 0)} %</b></div>
          <div class="metric"><span>Nachhaltigkeitswert</span><b>${de((s.renewShare + Math.max(0, 100 - s.co2) + s.acceptance) / 3, 0)} / 100</b></div>
          <div class="metric small"><span>Wärme · Verkehr · Industrie</span><b class="small">${de(s.heat, 0)} · ${de(s.traffic, 0)} · ${de(s.industry, 0)}</b></div></div>`;
      $('#right').innerHTML = `
        <div class="panel"><h3>${ICON('netz')} Infrastruktur</h3>
          ${gauge('Netzstabilität', s.stability, 100, s.stability < 35 ? 'red' : s.stability < 55 ? 'amber' : '', de(s.stability, 0) + '%')}
          <div class="metric"><span>Netzkapazität</span><b>${de(s.gridCap, 0)} EE</b></div>
          <div class="metric"><span>Engpässe</span><b class="${s.overCount ? 'bad' : 'good'}">${s.overCount}</b></div>
          ${gauge('Speicher', s.charge, Math.max(1, s.storageCap), '', de(s.charge, 0) + '/' + de(s.storageCap, 0))}
          <div class="metric"><span>Speichermodus</span><b>${({ laden: 'Laden', reserve: 'Reserve', einspeisen: 'Einspeisen' })[s.storageMode]}</b></div>
          <div class="metric"><span>Aktive Kraftwerke</span><b>${s.plantsActive}</b></div></div>
        <div class="panel"><h3>${ICON('euro')} Wirtschaft</h3>
          <div class="metric big"><span>Staatsbudget</span><b class="${s.budget < 0 ? 'bad' : ''}">${de(s.budget)} Mrd €</b></div>
          <div class="metric"><span>Investitionen</span><b>${de(s.invested)} Mrd €</b></div>
          <div class="metric"><span>Schulden</span><b class="${s.debt > 0 ? 'bad' : ''}">${de(s.debt)} Mrd €</b></div>
          <div class="metric"><span>Laufende Kosten</span><b>${de(s.costRate)} Mrd €/min</b></div></div>
        <div class="panel"><h3>${ICON('people')} Bevölkerung</h3>
          ${gauge('Zufriedenheit', s.satisfaction, 100, s.satisfaction < 40 ? 'red' : '', de(s.satisfaction, 0) + '%')}
          ${gauge('Akzeptanz', s.acceptance, 100, s.acceptance < 40 ? 'amber' : '', de(s.acceptance, 0) + '%')}
          ${gauge('Versorgung', s.security, 100, s.security < 40 ? 'red' : '', de(s.security, 0) + '%')}
          <div class="metric"><span>Proteste · Blackouts</span><b class="${s.protests || s.blackouts ? 'warn' : ''}">${s.protests} · ${s.blackouts}</b></div>
          ${D.country.focus ? `<div class="tag blue" style="margin-top:6px">Schwerpunkt: ${esc(D.country.focus)}</div>` : ''}</div>`;
      map.update(D);
    }
    // Ticker
    const tk = D.ticker.map(n => n.id).join(',');
    if (tk !== tickerKey) { tickerKey = tk; const items = D.ticker.slice().reverse().map(n => `<span class="${n.kind}">● ${esc(n.text)}</span>`).join(''); $('#ticker').innerHTML = items + items; $('#ticker').style.animationDuration = Math.max(40, D.ticker.length * 9) + 's'; }
    // Minister
    $('#ministers').innerHTML = (D.players || []).map(p => `<div class="mdot ${p.active ? '' : 'off'} ${p.crisis ? 'crisis' : ''}" style="color:${p.color};border-color:${p.color}55" title="${esc(p.mname)} – ${esc(p.name)}">${ICON(p.icon)}</div>`).join('');
    // Krise
    const ev = D.events[0];
    $('#crisisOv').innerHTML = ev ? `<div class="crisis-ov"><h2><span style="color:var(--red2)">${ICON('krise')}</span> ${ev.defId === 'final' ? 'FINALE ENERGIEKRISE' : 'KRISE'}: ${esc(ev.name)}</h2><p>${esc(ev.text)}</p><div class="row"><div class="bar red grow" style="height:12px"><i style="width:${ev.pct}%"></i></div><b class="num">${ev.pct} %</b><span class="muted num">${mmss(ev.remaining)}</span></div><div class="tiny muted" style="margin-top:4px">Krisenbewältigung – alle Ministerien haben Krisenaufgaben erhalten.</div></div>` : '';
    // Abstimmung
    const v = (D.votes || []).find(x => x.status === 'open') || (D.votes || [])[0];
    $('#voteOv').innerHTML = v ? `<div class="vote-ov"><div class="row"><b style="font-size:18px">${ICON('vote')} ${esc(v.title)}</b><span class="grow"></span><span class="tag blue">${v.status === 'open' ? `noch ${Math.ceil(v.remaining)} s · ${v.count}/${v.voters}` : 'Ergebnis: ' + esc(v.options[v.result])}</span></div>${v.options.map((o, i) => `<div class="vote-bar"><span style="width:190px">${esc(o)}</span><div class="bar"><i style="width:${v.voters ? v.tally[i] / Math.max(1, v.count) * 100 : 0}%"></i></div><b class="num">${v.tally[i]}</b></div>`).join('')}</div>` : '';
    // Overlays
    renderOverlay();
  }

  function drawTimer() {
    const t = D.timer;
    const rem = t.remaining;
    $('#timer').textContent = t.status === 'lobby' ? mmss(t.total) : rem >= 0 ? mmss(rem) : '+' + mmss(-rem);
    $('#timer').classList.toggle('low', t.status === 'running' && (rem < 300 || t.phaseRemaining < 11));
    $('#timerSub').textContent = t.status === 'lobby' ? 'bereit' : t.status === 'paused' ? 'PAUSIERT' : rem < 0 ? 'Nachspielzeit' : `${t.phase} · noch ${mmss(t.phaseRemaining)}`;
  }

  function renderOverlay() {
    const t = D.timer, F = D.final;
    let key, h = '';
    if (t.status === 'lobby') {
      key = 'lobby' + JSON.stringify(D.lobby) + ips.join() + (window.JOIN_INFO ? window.JOIN_INFO.code : '');
      const urls = window.JOIN_INFO ? [window.JOIN_INFO.url] : ips.length ? ips.map(ip => `${ip}:${port}/join`) : [location.host + '/join'];
      const slots = Array.from({ length: Math.max(10, D.config.players || 10) }, (_, i) => (D.lobby || [])[i]);
      h = `<div class="overlay"><div class="ov-card"><div class="row"><div class="logo"><div class="logo-mark"></div><h1 class="title">ÖSTERREICH 2040<small>MISSION ENERGIEWENDE</small></h1></div><span class="grow"></span><div style="text-align:right"><div class="muted">Schüler-Laptops öffnen:</div>${urls.map(u => `<div class="join-url" style="font-size:30px">${esc(u)}</div>`).join('')}${window.JOIN_INFO ? `<div class="muted" style="margin-top:6px">Spielcode</div><div class="join-url" style="font-size:64px;letter-spacing:.15em;color:#fff">${esc(window.JOIN_INFO.code)}</div>` : ''}</div></div>
        <p class="muted" style="font-size:18px;margin:18px 0 0">Die Bundesregierung versammelt sich. ${(D.lobby || []).length} von ${D.config.players} Ministerien besetzt.</p>
        <div class="lobby-grid">${slots.map(p => p ? `<div class="lobby-slot" style="border-color:${p.color}66"><div class="min-badge" style="background:${p.color}22;color:${p.color};border:1px solid ${p.color}">${ICON(p.icon)}</div><div><b>${esc(p.name)}</b><div class="tiny muted">${esc(p.ministry)}</div></div></div>` : `<div class="lobby-slot"><div class="muted small pulse">frei …</div></div>`).join('')}</div></div></div>`;
    } else if (F.status === 'solved' && D.results) {
      key = 'win' + F.code;
      const r = D.results;
      h = `<div class="overlay"><div class="ov-card" style="text-align:center"><div class="muted" style="letter-spacing:.4em">MISSION ERFÜLLT</div><h1 class="title" style="font-size:46px;margin:8px 0">${r.goals.filter(g => g.ok).length >= 4 ? 'Österreich hat die Energiewende gemeistert!' : 'Code geknackt – aber die Energiewende bleibt eine Baustelle.'}</h1><div class="muted" style="font-size:18px">Euer Escape-Code für den nächsten Raum:</div><div class="code-big">${F.code.split('').map(d => `<div class="digit on">${d}</div>`).join('')}</div>
        <div class="goal-list" style="grid-template-columns:repeat(3,1fr);text-align:left">${r.goals.map(g => `<div class="goal ${g.ok ? 'ok' : 'no'}" style="font-size:15px"><span>${g.ok ? '✓' : '✗'} ${esc(g.label)}</span><b>${esc(g.value)}</b></div>`).join('')}</div>
        <div class="muted">${r.built.length} Projekte umgesetzt · ${de(r.sim.invested)} Mrd € investiert · ${r.sim.blackouts} Blackout(s) · Spielzeit ${mmss(r.time)}</div></div></div>`;
    } else if (F.status === 'active') {
      key = 'final' + JSON.stringify(F.stations.map(s => s.solved));
      h = `<div class="overlay"><div class="ov-card"><div class="row"><div><div class="muted" style="letter-spacing:.3em">FINALE MISSION</div><h1 class="title" style="font-size:36px">Der Escape-Code</h1></div><span class="grow"></span><div class="stations-digits">${F.digits.map(d => `<div class="digit ${d !== null ? 'on' : ''}" style="width:80px;height:100px;font-size:60px">${d !== null ? d : '?'}</div>`).join('')}</div></div>
        <p class="muted" style="font-size:17px">Jede Station berechnet eine Ziffer. Die Informationen sind auf eure Laptops verteilt – nur gemeinsam findet ihr das Ergebnis. Die Einerstelle jedes Ergebnisses ist eine Code-Ziffer.</p>
        <div class="final-stations">${F.stations.map((s, i) => `<div class="fst ${s.solved ? 'ok' : ''}"><div class="tiny muted">Ziffer ${i + 1}</div><b>${esc(s.title)}</b><div class="small muted">${esc(s.theme)}</div><div class="small" style="margin-top:6px">${s.members.map(esc).join(', ')}</div><div style="font-size:30px;font-weight:900;margin-top:6px" class="${s.solved ? 'good' : 'muted'}">${s.solved ? s.digit : '?'}</div></div>`).join('')}</div>
        ${F.goals ? `<div class="small muted" style="margin-top:14px">Regierungsbericht: ${F.met} von 6 Zielen erreicht · finale Krise zu ${Math.round((F.crisisScore || 0) * 100)} % bewältigt</div>` : ''}</div></div>`;
    } else if (F.rescue && F.status === 'locked') {
      key = 'rescue' + F.rescue.progress;
      h = `<div class="overlay clear"><div style="position:absolute;top:120px;left:50%;transform:translateX(-50%);width:min(820px,90%)" class="ov-card"><h2 style="margin:0;color:#fbbf24">Regierungsbericht: Mindestziele verfehlt</h2><div class="goal-list" style="grid-template-columns:1fr 1fr">${(F.goals || []).map(g => `<div class="goal ${g.ok ? 'ok' : 'no'}" style="font-size:14px"><span>${g.ok ? '✓' : '✗'} ${esc(g.label)}</span><b>${esc(g.value)}</b></div>`).join('')}</div><b>RETTUNGSPROGRAMM: ${F.rescue.progress} / ${F.rescue.required} Aufgaben</b><div class="bar amber" style="height:14px;margin-top:6px"><i style="width:${Math.min(100, F.rescue.progress / F.rescue.required * 100)}%"></i></div><div class="small muted" style="margin-top:6px">Jede richtig gelöste Aufgabe zählt. Dann wird die finale Mission freigeschaltet.</div></div></div>`;
    } else if (t.status === 'paused') {
      key = 'paused'; h = `<div class="overlay"><div class="ov-card" style="text-align:center;max-width:600px"><h1 class="title">Sitzung unterbrochen</h1><p class="muted">Die Spielleitung hat das Spiel pausiert.</p></div></div>`;
    } else key = 'none';
    if (introTimer) return; // Intro hat Vorrang
    if (key !== ovKey) { ovKey = key; $('#ov').innerHTML = h; }
    if (!introShown && t.status === 'running' && t.elapsed < 30) showIntro(false);
  }

  function showIntro(fromStart) {
    if (introShown) return; introShown = true;
    const nar = 'Österreich, Jahr 2040. Die Energieversorgung unseres Landes steht vor einer historischen Herausforderung. Der Energiebedarf steigt. Die fossile Abhängigkeit muss reduziert werden. Die Stromnetze sind teilweise überlastet. Die Bundesregierung muss handeln. Jeder von Ihnen übernimmt ein Ministerium. Ihre Entscheidungen beeinflussen das gesamte Land. Die Sitzung ist eröffnet.';
    const news = ['EILMELDUNG: Stromverbrauch auf Rekordniveau', 'Salzburgleitung überlastet – Netzbetreiber warnen', 'Gaspreise schwanken stark – Industrie besorgt', 'EU fordert schnellere Energiewende von Österreich'];
    $('#ov').innerHTML = `<div class="intro"><div class="alarm"></div><div class="txt"><div class="yr">ÖSTERREICH · 2040</div><div class="hl">ENERGIEKRISE</div><div class="nar" id="nar"></div><div class="news-flash" id="news"></div><button class="btn ghost" id="skipIntro" style="margin-top:22px">Weiter zur Karte</button></div></div>`;
    ovKey = 'intro';
    let i = 0; const el = $('#nar');
    const typer = setInterval(() => { i += 2; el.textContent = nar.slice(0, i); if (i >= nar.length) clearInterval(typer); }, 45);
    news.forEach((n, k) => setTimeout(() => { const d = document.createElement('div'); d.textContent = '▶ ' + n; $('#news') && $('#news').appendChild(d); SND.play('news'); }, 6000 + k * 5000));
    const end = () => { clearInterval(typer); clearTimeout(introTimer); introTimer = null; ovKey = ''; $('#ov').innerHTML = ''; renderOverlay(); };
    introTimer = setTimeout(end, 34000);
    $('#skipIntro').onclick = end;
  }

  function confetti() {
    const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
    const ctx = c.getContext('2d'); const cols = ['#ef4444', '#ffffff', '#22c55e', '#3b82f6', '#fde047'];
    const ps = Array.from({ length: 220 }, () => ({ x: Math.random() * c.width, y: -Math.random() * c.height, vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 4, r: 4 + Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * 6 }));
    let n = 0; (function f() { ctx.clearRect(0, 0, c.width, c.height); ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.a += .1; ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); }); if (++n < 420) requestAnimationFrame(f); else c.remove(); })();
  }

  function renderFinalPage() {
    const F = D.final;
    const body = $('#finalBody');
    let h = `<div class="logo"><div class="logo-mark"></div><h1 class="title">FINALE MISSION<small>ÖSTERREICH 2040</small></h1></div>`;
    if (F.status === 'locked' && !F.rescue) h += `<p class="muted" style="font-size:20px;margin-top:30px">Die finale Mission ist noch nicht freigeschaltet. Phase: ${esc(D.timer.phase)} · noch ${mmss(D.timer.remaining)}</p>`;
    else if (F.status === 'locked' && F.rescue) h += `<p style="font-size:20px;margin-top:30px">Rettungsprogramm: ${F.rescue.progress} / ${F.rescue.required}</p>`;
    else {
      h += `<div class="code-big">${F.digits.map(d => `<div class="digit ${d !== null ? 'on' : ''}">${d !== null ? d : '?'}</div>`).join('')}</div>`;
      h += `<div class="final-stations">${F.stations.map((s, i) => `<div class="fst ${s.solved ? 'ok' : ''}"><div class="tiny muted">Ziffer ${i + 1}</div><b>${esc(s.title)}</b><div class="small">${s.members.map(esc).join(', ')}</div></div>`).join('')}</div>`;
      if (F.code) h += `<h2 class="good" style="text-align:center;font-size:32px">Code: ${F.code}</h2>`;
    }
    if (body.innerHTML !== h) body.innerHTML = h;
  }

  // Lokaler Timer und Countdown-Ticks
  setInterval(() => {
    if (!D || FINAL_ONLY) return;
    const t = D.timer;
    if (t.status === 'running') { t.remaining -= 1; t.elapsed += 1; t.phaseRemaining = Math.max(0, t.phaseRemaining - 1); drawTimer(); const sec = Math.ceil(t.phaseRemaining); if (sec <= 10 && sec > 0 && sec !== lastTickSec) { lastTickSec = sec; SND.play('tick'); } }
  }, 1000);
})();
