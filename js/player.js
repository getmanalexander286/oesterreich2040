/* Schüler-Terminal */
(function () {
  const token = window.oeToken || localStorage.getItem('oe_token');
  if (!token) { location.href = '/join'; return; }
  let S = null, tab = localStorage.getItem('oe_tab') || 'projekte', taskKey = '', urgentKey = '', seenMsgs = Number(localStorage.getItem('oe_seen') || 0), lastFinalKey = '';
  SND.vol = Number(localStorage.getItem('oe_vol') || 0.45);
  volumeControl($('#vol'), false);
  $('#helpBtn').innerHTML = ICON('help') + ' Hilfe';
  $('#helpBtn').onclick = async () => { const r = await act({ type: 'help' }); if (!r.error) toast(S && !S.you.help ? 'Die Lehrkraft wurde informiert.' : 'Hilfe-Anfrage zurückgenommen.', 'ok'); };

  async function act(o) { o.token = token; const r = window.oeAct ? await window.oeAct(o) : await api('/api/action', o); if (r.error) { toast(r.error, 'err'); } return r; }
  const EFF = { solar: ['Sonne', 'EE', 1], wind: ['Wind', 'EE', 1], hydro: ['Wasser', 'EE', 1], bio: ['Biomasse', 'EE', 1], fossil: ['Fossil', 'EE', -1], h2: ['H₂-Kraftwerk', 'EE', 1], storage: ['Speicher', '', 1], power: ['Speicherleistung', 'EE', 1], gridCap: ['Netzkapazität', 'EE', 1], stability: ['Netzstabilität', '', 1], demand: ['Strombedarf', 'EE', -1], heat: ['Wärme-CO₂', '', -1], traffic: ['Verkehrs-CO₂', '', -1], industry: ['Industrie-CO₂', '', -1], satisfaction: ['Zufriedenheit', '', 1], acceptance: ['Akzeptanz', '', 1], budget: ['Budget', 'Mrd €', 1], resilience: ['Krisenfestigkeit', '', 1], solarF: ['Solarertrag', '%', 1], protests: ['Proteste', '', -1] };
  function effTags(p) {
    const out = [];
    Object.keys(p.effects || {}).forEach(k => {
      if (k === 'lines') { Object.keys(p.effects.lines).forEach(l => out.push(`<span class="tag green">Leitung ${l} +${p.effects.lines[l]}</span>`)); return; }
      const e = EFF[k]; if (!e) return; let v = p.effects[k]; if (k === 'solarF') v = Math.round(v * 100);
      const good = (v > 0 ? 1 : -1) * e[2] > 0;
      out.push(`<span class="tag ${good ? 'green' : 'red'}">${e[0]} ${v > 0 ? '+' : ''}${de(v)}${e[1] ? ' ' + e[1] : ''}</span>`);
    });
    Object.keys(p.lineAdd || {}).forEach(l => { if (p.lineAdd[l] > 0) out.push(`<span class="tag amber">belastet ${l} +${p.lineAdd[l]}</span>`); else out.push(`<span class="tag green">entlastet ${l} ${p.lineAdd[l]}</span>`); });
    if ((p.effects.solar || p.effects.wind || p.effects.hydro) && !p.effects.fossil) out.push('<span class="tag green">verdrängt fossilen Strom → CO₂ sinkt</span>');
    return out.join('');
  }
  const NEED = { finanzen: 'Finanzen', netz: 'Netz', umwelt: 'Umwelt' };

  (window.oeSubscribe || (cb => connect({ role: 'player', token }, cb)))((d) => {
    if (d.kicked) { if (window.oeKicked) return window.oeKicked(); localStorage.removeItem('oe_token'); location.href = '/join'; return; }
    S = d; render();
    handleFx(d.fx, f => { if (f.type !== 'say') SND.play(f.type); if (f.type === 'crisis') toast('Krise: ' + (f.text || ''), 'err'); });
  });
  // Fehlerfall: Token unbekannt (Server neu gestartet)
  if (!window.oeSubscribe) fetch('/api/stream?role=player&token=' + encodeURIComponent(token)).then(r => { if (r.status === 401) { localStorage.removeItem('oe_token'); location.href = '/join'; } else r.body && r.body.cancel && r.body.cancel(); }).catch(() => { });

  function render() {
    const m = S.ministry, y = S.you;
    document.documentElement.style.setProperty('--accent', m.color);
    $('#mBadge').style.background = m.color + '22'; $('#mBadge').style.border = '1px solid ' + m.color; $('#mBadge').style.color = m.color; $('#mBadge').innerHTML = ICON(m.icon);
    $('#mTitle').textContent = m.title; $('#mSub').innerHTML = `${esc(y.name)}, ${esc(m.name)}. Deine Spiel-ID: <b>${y.pid}</b>`;
    const t = S.timer;
    $('#tTime').textContent = t.status === 'lobby' ? '--:--' : (t.remaining >= 0 ? mmss(t.remaining) : '+' + mmss(-t.remaining));
    $('#tPhase').textContent = t.status === 'lobby' ? 'Warte auf Start' : t.status === 'paused' ? 'Pausiert' : t.phase;
    $('#ap').innerHTML = Array.from({ length: 6 }, (_, i) => `<i class="${i < y.ap ? 'on' : ''}"></i>`).join('') ;
    $('#ap').title = `Aktionspunkte: ${y.ap}/6 – Projekte beantragen kostet 1 AP. Richtige Aufgaben geben +1 AP, außerdem +1 AP alle 45 s.`;
    $('#pts').textContent = y.points;
    $('#helpBtn').classList.toggle('primary', y.help);
    renderCrisis(); renderUrgent(); renderTask(); renderTabs();
  }

  function renderCrisis() {
    const ev = S.events[0];
    let h = '';
    if (ev) h = `<div class="crisis-banner"><div style="font-size:28px">${ICON('krise')}</div><div class="grow"><b style="font-size:19px;color:var(--rot)">Krise: ${esc(ev.name)}</b><div class="small">${esc(ev.text)}</div><div class="bar red" style="margin-top:7px"><i style="width:${ev.pct}%"></i></div><div class="tiny muted">Krise zu ${ev.pct} % bewältigt, noch ${mmss(ev.remaining)}. Löst Krisenaufgaben, um sie abzuwenden.</div></div></div>`;
    if (S.final && S.final.rescue && S.final.status === 'locked') h += `<div class="crisis-banner"><div class="grow"><b>Rettungsprogramm:</b> Die Mindestziele wurden verfehlt. Löst gemeinsam Aufgaben, um die finale Mission freizuschalten: <b>${S.final.rescue.progress} / ${S.final.rescue.required}</b><div class="bar amber" style="margin-top:6px"><i style="width:${Math.min(100, S.final.rescue.progress / S.final.rescue.required * 100)}%"></i></div></div></div>`;
    if (S.timer.status === 'paused') h += `<div class="crisis-banner" style="border-color:var(--blue);background:rgba(20,40,90,.5);animation:none"><b>Die Sitzung ist pausiert.</b></div>`;
    if ($('#crisis').innerHTML !== h) $('#crisis').innerHTML = h;
  }

  /* ---------- Dringendes: Abstimmungen & Anträge ---------- */
  function renderUrgent() {
    const votes = S.votes || [], inbox = S.inbox || [];
    const key = JSON.stringify([votes.map(v => [v.id, v.mine, v.status, v.count, v.result]), inbox.map(r => r.id), S.timer.status]);
    if (key === urgentKey) { // nur Restzeiten aktualisieren
      votes.forEach(v => { const el = $(`[data-vrem="${v.id}"]`); if (el) el.textContent = v.status === 'open' ? `noch ${Math.max(0, Math.ceil(v.remaining))} s, ${v.count} von ${v.voters} Stimmen` : 'beendet'; });
      return;
    }
    urgentKey = key;
    let h = '';
    votes.forEach(v => {
      if (v.status === 'closed') { h += `<div class="card vote"><div class="kicker">${ICON('vote')} Kabinettsbeschluss</div><h2>${esc(v.title)}</h2><div>Ergebnis: <b>${esc(v.options[v.result])}</b> (${(v.counts || []).join(' : ')})</div></div>`; return; }
      h += `<div class="card vote"><div class="kicker">${ICON('vote')} Kabinettsabstimmung, <span data-vrem="${v.id}">noch ${Math.ceil(v.remaining)} s, ${v.count} von ${v.voters} Stimmen</span></div><h2>${esc(v.title)}</h2><div class="muted" style="margin-bottom:10px">${esc(v.text)}</div>`;
      if (v.mine !== undefined) h += `<div class="tag blue">Du hast abgestimmt: ${esc(v.options[v.mine])}</div>`;
      else h += `<div class="opts">${v.options.map((o, i) => `<button class="opt" data-vote="${v.id}" data-o="${i}">${esc(o)}</button>`).join('')}</div>`;
      h += '</div>';
    });
    inbox.forEach(r => {
      const lbl = { finanzen: ['Finanzieren', 'Ablehnen – Budget reicht nicht'], netz: ['Anschließen', 'Ablehnen – Netzausbau nötig'], umwelt: ['Umweltverträglich', 'Ablehnen – Naturschutz'] }[S.you.ministry] || ['Genehmigen', 'Ablehnen'];
      h += `<div class="card urgent"><div class="kicker">${ICON('msg')} Antrag von ${esc(r.from)}</div><h2>${esc(r.project)}</h2><div class="prompt">${esc(r.q)}</div><div class="facts">${r.rows.map(x => `<div class="kv"><span>${esc(x[0])}</span><b>${esc(x[1])}</b></div>`).join('')}</div>${r.hint ? `<div class="small muted" style="margin:6px 0 10px">${ICON('info')} ${esc(r.hint)}</div>` : ''}<div class="row wrap"><button class="btn primary" data-appr="${r.id}" data-d="ja">${ICON('check')} ${lbl[0]}</button><button class="btn danger" data-appr="${r.id}" data-d="nein">${ICON('x')} ${lbl[1]}</button></div></div>`;
    });
    $('#urgent').innerHTML = h;
    $$('[data-vote]').forEach(b => b.onclick = async () => { $$(`[data-vote="${b.dataset.vote}"]`).forEach(x => x.disabled = true); const r = await act({ type: 'vote', vote: b.dataset.vote, option: Number(b.dataset.o) }); if (!r.error) SND.play('vote'); });
    $$('[data-appr]').forEach(b => b.onclick = async () => { $$(`[data-appr="${b.dataset.appr}"]`).forEach(x => x.disabled = true); const r = await act({ type: 'approve', request: b.dataset.appr, decision: b.dataset.d }); if (r.error) $$(`[data-appr="${b.dataset.appr}"]`).forEach(x => x.disabled = false); });
  }

  /* ---------- Aufgabe / Feedback / Finale / Lobby ---------- */
  function renderTask() {
    const A = $('#taskArea');
    if (S.timer.status === 'lobby') {
      const k = 'lobby' + S.ministry.id;
      if (taskKey === k) return; taskKey = k;
      A.innerHTML = `<div class="card lobby-wait"><div class="min-badge" style="margin:0 auto 14px;width:84px;height:84px;background:${S.ministry.color}22;border:1px solid ${S.ministry.color};color:${S.ministry.color}">${ICON(S.ministry.icon).replace('class="icon', 'style="width:48px;height:48px" class="icon')}</div><div class="kicker" style="justify-content:center">Dein Amt</div><h2 style="font-size:30px">${esc(S.ministry.title)}</h2><p class="muted" style="font-size:17px">${esc(S.ministry.desc)}</p><p><span class="tag blue">Spezialfähigkeit: ${esc(S.ministry.ability.name)}</span></p><p class="pulse" style="margin-top:22px">Warte, bis die Lehrkraft die Sitzung eröffnet …</p><p class="small muted">Merke dir deine Spiel-ID: <b style="font-size:18px">${S.you.pid}</b> (falls du den Laptop wechseln musst)</p></div>`;
      return;
    }
    const F = S.final;
    if (F && (F.status === 'active' || F.status === 'solved')) return renderFinal(A, F);
    if (S.feedback) {
      const fb = S.feedback; const k = 'fb' + fb.id; if (taskKey === k) return; taskKey = k;
      A.innerHTML = `<div class="feedback ${fb.correct ? 'ok' : 'no'}"><h2>${ICON(fb.correct ? 'check' : 'x')} ${fb.correct ? 'Richtig!' : 'Leider falsch.'} <span class="tag ${fb.correct ? 'green' : 'red'}">${fb.correct ? '+' + fb.points + ' Punkte' : '0 Punkte'}</span></h2><div class="muted small">${esc(fb.title)}</div><p style="font-size:16px">${esc(fb.explain || '')}</p>${fb.extra ? `<p class="good"><b>${esc(fb.extra)}</b></p>` : ''}<button class="btn primary" id="fbNext">Nächste Aufgabe ${ICON('play')}</button></div>`;
      const go = () => act({ type: 'dismissFeedback', id: fb.id });
      $('#fbNext').onclick = go; clearTimeout(window._fbT); window._fbT = setTimeout(go, 25000);
      return;
    }
    const t = S.task;
    if (!t) { const k = 'none'; if (taskKey === k) return; taskKey = k; A.innerHTML = `<div class="card"><div class="kicker">${ICON('clock')} Aufgaben</div><h2 class="pulse">Neue Aufgabe wird zugeteilt …</h2><p class="muted">Nutze die Zeit: Prüfe deine Projekte oder schreibe anderen Ministerien.</p></div>`; return; }
    const k = 't' + t.id + ':' + t.attemptsLeft;
    if (taskKey === k) return; taskKey = k;
    A.innerHTML = '';
    A.appendChild(buildTask(t));
  }

  function taskHead(t) {
    return `<div class="kicker">${t.crisis ? `<span class="tag red">${ICON('krise')} Krisenaufgabe</span>` : ''}${t.analysis ? '<span class="tag blue">Analyse</span>' : ''}<span>${esc(t.cat || 'Aufgabe')}</span><span class="grow"></span><span class="tag">+${t.points} Punkte</span>${t.attemptsLeft > 1 ? `<span class="tag">${t.attemptsLeft} Versuche</span>` : ''}</div><h2>${esc(t.title)}</h2><div class="prompt">${esc(t.prompt)}</div>${t.table ? `<table class="task-table"><tr>${t.table.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${t.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>` : ''}`;
  }
  async function submit(t, answer, btn) {
    if (btn) btn.disabled = true;
    const r = await act({ type: 'answer', taskId: t.id, answer });
    if (r.retry) { SND.play('wrong'); toast(r.msg, 'err'); if (btn) btn.disabled = false; }
    else if (r.error && btn) btn.disabled = false;
  }
  function buildTask(t) {
    const el = document.createElement('div'); el.className = 'card' + (t.crisis ? ' crisis' : ''); el.dataset.task = t.id;
    el.innerHTML = taskHead(t);
    const body = document.createElement('div'); el.appendChild(body);
    const foot = document.createElement('div'); foot.className = 'row'; foot.style.marginTop = '12px'; el.appendChild(foot);
    const btn = document.createElement('button'); btn.className = 'btn primary lg'; btn.innerHTML = ICON('check') + ' Ergebnis abgeben';
    if (t.type === 'choice') {
      body.innerHTML = `<div class="opts">${t.options.map(o => `<button class="opt" data-id="${o.id}">${esc(o.label)}</button>`).join('')}</div>`;
      $$('.opt', body).forEach(b => b.onclick = () => { $$('.opt', body).forEach(x => x.disabled = true); submit(t, b.dataset.id); setTimeout(() => $$('.opt', body).forEach(x => x.disabled = false), 1500); });
      return el;
    }
    if (t.type === 'number') {
      body.innerHTML = `<div class="numrow"><input type="text" inputmode="decimal" placeholder="Ergebnis" autocomplete="off"><span class="unit">${esc(t.unit || '')}</span></div><div class="tiny muted" style="margin-top:6px">Kommazahlen mit Komma oder Punkt. Ein kleiner Rundungsfehler ist erlaubt.</div>`;
      const inp = $('input', body); setTimeout(() => inp.focus(), 50);
      const go = () => { if (inp.value.trim() === '') return toast('Bitte gib eine Zahl ein.', 'err'); submit(t, inp.value, btn); };
      btn.onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
      foot.appendChild(btn); return el;
    }
    if (t.type === 'multi') {
      const sel = new Set();
      body.innerHTML = `<div class="chips" style="flex-direction:column">${t.items.map(i => `<div class="chip" data-id="${i.id}">${ICON('check', 'ck')} ${esc(i.label)}</div>`).join('')}</div><div class="tiny muted">Mehrfachauswahl möglich (auch keine).</div>`;
      $$('.chip', body).forEach(c => c.onclick = () => { const id = c.dataset.id; sel.has(id) ? sel.delete(id) : sel.add(id); c.classList.toggle('sel'); });
      btn.onclick = () => submit(t, [...sel], btn); foot.appendChild(btn); return el;
    }
    if (t.type === 'order') {
      let order = t.items.map(i => i.id); const lab = Object.fromEntries(t.items.map(i => [i.id, i.label]));
      const list = document.createElement('div'); list.className = 'order-list'; body.appendChild(list);
      let dragId = null;
      const draw = () => {
        list.innerHTML = order.map((id, i) => `<div class="order-item" draggable="true" data-id="${id}"><span class="n">${i + 1}</span><span class="lbl">${esc(lab[id])}</span><button class="btn sm" data-up="${i}" ${i === 0 ? 'disabled' : ''}>▲</button><button class="btn sm" data-dn="${i}" ${i === order.length - 1 ? 'disabled' : ''}>▼</button></div>`).join('');
        $$('[data-up]', list).forEach(b => b.onclick = () => { const i = +b.dataset.up; [order[i - 1], order[i]] = [order[i], order[i - 1]]; draw(); });
        $$('[data-dn]', list).forEach(b => b.onclick = () => { const i = +b.dataset.dn; [order[i + 1], order[i]] = [order[i], order[i + 1]]; draw(); });
        $$('.order-item', list).forEach(it => {
          it.ondragstart = e => { dragId = it.dataset.id; it.classList.add('drag'); e.dataTransfer.setData('text/plain', dragId); };
          it.ondragend = () => it.classList.remove('drag');
          it.ondragover = e => { e.preventDefault(); it.classList.add('over'); };
          it.ondragleave = () => it.classList.remove('over');
          it.ondrop = e => { e.preventDefault(); const to = order.indexOf(it.dataset.id), from = order.indexOf(dragId); if (from < 0 || to < 0) return; order.splice(from, 1); order.splice(to, 0, dragId); draw(); };
        });
      };
      draw(); btn.onclick = () => submit(t, order, btn); foot.appendChild(btn); return el;
    }
    if (t.type === 'sort') {
      const map = {}; let picked = null;
      body.innerHTML = `<div class="tiny muted">Ziehe die Begriffe in die passende Kategorie – oder tippe erst einen Begriff und dann die Kategorie an.</div><div class="chips" data-pool></div><div class="zones">${t.categories.map(c => `<div class="zone" data-cat="${c.id}"><div class="zt">${esc(c.label)}</div><div data-in></div></div>`).join('')}</div>`;
      const draw = () => {
        $('[data-pool]', body).innerHTML = t.items.filter(i => !map[i.id]).map(i => `<div class="chip ${picked === i.id ? 'sel' : ''}" draggable="true" data-id="${i.id}">${esc(i.label)}</div>`).join('') || '<span class="tiny muted">Alle Begriffe zugeordnet ✓</span>';
        $$('.zone', body).forEach(z => { $('[data-in]', z).innerHTML = t.items.filter(i => map[i.id] === z.dataset.cat).map(i => `<span class="chip" draggable="true" data-id="${i.id}" title="Antippen, um den Begriff zurückzulegen">${esc(i.label)}</span>`).join(''); z.classList.toggle('ready', !!picked); });
        $$('.chip', body).forEach(c => {
          c.ondragstart = e => e.dataTransfer.setData('text/plain', c.dataset.id);
          c.onclick = (e) => {
            e.stopPropagation(); const id = c.dataset.id;
            const zone = c.closest('.zone');
            if (zone && picked && picked !== id) { map[picked] = zone.dataset.cat; picked = null; } // in eine Kategorie tippen, auch wenn dort schon ein Begriff liegt
            else if (map[id]) { delete map[id]; picked = null; }
            else picked = picked === id ? null : id;
            draw();
          };
        });
      };
      $$('.zone', body).forEach(z => {
        z.ondragover = e => { e.preventDefault(); z.classList.add('over'); }; z.ondragleave = () => z.classList.remove('over');
        z.ondrop = e => { e.preventDefault(); z.classList.remove('over'); const id = e.dataTransfer.getData('text/plain'); if (id) { map[id] = z.dataset.cat; picked = null; draw(); } };
        z.onclick = () => { if (picked) { map[picked] = z.dataset.cat; picked = null; draw(); } };
      });
      draw();
      btn.onclick = () => { if (t.items.some(i => !map[i.id])) return toast('Ordne zuerst alle Begriffe zu.', 'err'); submit(t, map, btn); };
      foot.appendChild(btn); return el;
    }
    if (t.type === 'allocate') {
      const val = {}; t.slots.forEach(s => val[s.id] = s.min);
      body.innerHTML = t.slots.map(s => `<div class="alloc-row"><div><b>${esc(s.label)}</b><div class="tiny muted">Mindestens ${s.min} EE, höchstens ${s.max} EE</div></div><input type="range" min="0" max="${s.max}" step="1" value="${s.min}" data-s="${s.id}"><div class="v num" data-v="${s.id}">${s.min}</div></div>`).join('') + `<div class="row" style="margin-top:10px"><b>Verteilt:</b><span class="num" data-sum style="font-size:20px;font-weight:800"></span><span class="muted">/ ${t.total} EE</span><div class="bar grow"><i data-sb></i></div></div>`;
      const upd = () => { let sum = 0; t.slots.forEach(s => sum += val[s.id]); $('[data-sum]', body).textContent = sum; $('[data-sum]', body).className = 'num ' + (sum === t.total ? 'good' : sum > t.total ? 'bad' : 'warn'); $('[data-sb]', body).style.width = Math.min(100, sum / t.total * 100) + '%'; t.slots.forEach(s => { $(`[data-v="${s.id}"]`, body).className = 'v num ' + (val[s.id] < s.min ? 'bad' : ''); }); };
      $$('input[type=range]', body).forEach(r => r.oninput = () => { val[r.dataset.s] = Number(r.value); $(`[data-v="${r.dataset.s}"]`, body).textContent = r.value; upd(); });
      upd(); btn.onclick = () => submit(t, val, btn); foot.appendChild(btn); return el;
    }
    if (t.type === 'graph') {
      const sel = new Set(); const g = t.graph; const N = Object.fromEntries(g.nodes.map(n => [n.id, n]));
      body.innerHTML = `<svg class="graph-svg" viewBox="0 0 410 250"></svg><div class="row"><span>Kosten: <b class="num" data-cost>0</b> / ${t.budget}</span><span class="grow"></span><span data-conn class="tag">nicht alle verbunden</span></div>`;
      const svg = $('svg', body);
      const conn = () => { const par = {}; g.nodes.forEach(n => par[n.id] = n.id); const f = x => par[x] === x ? x : (par[x] = f(par[x])); sel.forEach(id => { const e = g.edges.find(x => x.id === id); par[f(e.a)] = f(e.b); }); return new Set(g.nodes.map(n => f(n.id))).size === 1; };
      const draw = () => {
        let h = '', cost = 0;
        g.edges.forEach(e => { const a = N[e.a], b = N[e.b], on = sel.has(e.id); if (on) cost += e.cost; const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          h += `<g class="edge" data-e="${e.id}"><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="transparent" stroke-width="18"/><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${e.broken ? '#C8102E' : on ? '#1C5FA8' : '#AEB9C4'}" stroke-width="${on ? 6 : 3}" ${e.broken ? 'stroke-dasharray="6 6"' : ''}/><circle cx="${mx}" cy="${my}" r="11" fill="#FFFFFF" stroke="${e.broken ? '#C8102E' : on ? '#1C5FA8' : '#AEB9C4'}" stroke-width="1.5"/><text x="${mx}" y="${my + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="${e.broken ? '#C8102E' : '#17212B'}">${e.broken ? '✖' : e.cost}</text></g>`; });
        g.nodes.forEach(n => { h += `<circle cx="${n.x}" cy="${n.y}" r="9" fill="#17212B" stroke="#fff" stroke-width="2"/><text x="${n.x}" y="${n.y - 14}" text-anchor="middle" font-size="11" font-weight="700" fill="#17212B">${esc(n.label)}</text>`; });
        svg.innerHTML = h;
        $('[data-cost]', body).textContent = cost; $('[data-cost]', body).className = 'num ' + (cost > t.budget ? 'bad' : '');
        const c = conn(); const tg = $('[data-conn]', body); tg.textContent = c ? 'alle verbunden ✓' : 'nicht alle verbunden'; tg.className = 'tag ' + (c ? 'green' : '');
        $$('.edge', svg).forEach(gg => gg.onclick = () => { const e = g.edges.find(x => x.id === gg.dataset.e); if (e.broken) return toast('Diese Leitung ist zerstört.', 'err'); sel.has(e.id) ? sel.delete(e.id) : sel.add(e.id); draw(); });
      };
      draw(); btn.onclick = () => submit(t, [...sel], btn); foot.appendChild(btn); return el;
    }
    body.textContent = 'Unbekannter Aufgabentyp'; return el;
  }

  function renderFinal(A, F) {
    const st = F.station;
    const k = 'final' + F.status + (st ? st.id + st.solved + Math.ceil(st.lock) : '') + (F.digits || []).join(',');
    if (k === lastFinalKey && taskKey.startsWith('final')) return; lastFinalKey = k; taskKey = 'final';
    const digits = `<div class="stations-digits">${F.digits.map(d => `<div class="digit ${d !== null ? 'on' : ''}">${d !== null ? d : '?'}</div>`).join('')}</div>`;
    if (F.status === 'solved') { A.innerHTML = `<div class="card" style="text-align:center;border-color:var(--green)"><div class="kicker" style="justify-content:center">Mission erfüllt</div><h2 style="font-size:30px">Österreich hat die Energiewende gemeistert!</h2>${digits}<p class="muted">Schaut auf den Beamer – dort steht euer Escape-Code.</p></div>`; return; }
    if (!st) { A.innerHTML = `<div class="card"><h2>Finale Mission</h2>${digits}<p>Hilf den anderen Stationen!</p></div>`; return; }
    A.innerHTML = `<div class="card" style="border-left:6px solid var(--ink)"><div class="kicker">${ICON('target')} Finale Mission: ${esc(st.theme)}</div><h2>${esc(st.title)}</h2>${digits}
      <p class="small muted">Deine Station: ${st.members.map(m => `<b>${esc(m.name)}</b> (${esc(m.ministry)})`).join(', ')}. Jede Person hat andere Informationen – tauscht sie mündlich aus!</p>
      <div class="kicker" style="margin-top:8px">Deine Informationen</div>${st.pieces.map(p => `<div class="piece">${esc(p)}</div>`).join('')}
      <div class="prompt" style="margin-top:12px"><b>Frage:</b> ${esc(st.question)}</div>
      ${st.solved ? `<div class="feedback ok"><h2>${ICON('check')} Gelöst! Eure Code-Ziffer: ${st.digit}</h2><p>Die Ziffer ist die Einerstelle eures Ergebnisses. Helft jetzt den anderen Stationen!</p></div>` :
      `<div class="numrow"><input type="text" inputmode="decimal" id="finIn" placeholder="Ergebnis" ${st.lock > 0 ? 'disabled' : ''}><span class="unit">${esc(st.unit)}</span><button class="btn primary lg" id="finGo" ${st.lock > 0 ? 'disabled' : ''}>Prüfen</button></div>${st.lock > 0 ? `<p class="bad">Gesperrt nach falscher Eingabe: ${Math.ceil(st.lock)} s</p>` : ''}<p class="tiny muted">Die Einerstelle eures Ergebnisses ist eine Ziffer des Escape-Codes. Nur eine Person muss eingeben.</p>`}</div>`;
    const go = async () => { const v = $('#finIn').value; if (!v) return; const r = await act({ type: 'final', station: st.id, value: v }); if (r.correct === false) { SND.play('wrong'); toast(r.msg, 'err'); } };
    if ($('#finGo')) { $('#finGo').onclick = go; $('#finIn').onkeydown = e => { if (e.key === 'Enter') go(); }; }
    if (st.lock > 0) setTimeout(() => { lastFinalKey = ''; renderTask(); }, 1000);
  }

  /* ---------- Reiter ---------- */
  function renderTabs() {
    const newMsgs = (S.messages || []).filter(m => !m.mine && Number(String(m.id).replace(/\D/g, '')) > seenMsgs).length;
    const avail = (S.projects || []).filter(p => p.status === 'available').length;
    const tabsDef = [['projekte', 'Projekte', S.projectsOpen && avail && S.you.ap ? 1 : 0], ['pult', 'Pult', 0], ['mission', 'Mission', 0], ['infos', 'Infos', 0], ['nachrichten', 'Nachrichten', newMsgs], ['land', 'Land', 0]];
    const th = tabsDef.map(([id, l, dot]) => `<button class="tab ${tab === id ? 'on' : ''}" data-tab="${id}">${l}${dot ? '<span class="dot"></span>' : ''}</button>`).join('');
    if ($('#tabs').innerHTML !== th) { $('#tabs').innerHTML = th; $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; localStorage.setItem('oe_tab', tab); renderTabs(); }); }
    if (tab === 'nachrichten') { const mx = Math.max(seenMsgs, ...(S.messages || []).map(m => Number(String(m.id).replace(/\D/g, '')) || 0)); if (mx > seenMsgs) { seenMsgs = mx; localStorage.setItem('oe_seen', mx); } }
    $('#composer').classList.toggle('hidden', tab !== 'nachrichten');
    if (tab === 'nachrichten') buildComposer();
    const h = ({ projekte: tabProjects, pult: tabPult, mission: tabMission, infos: tabInfos, nachrichten: tabMsgs, land: tabLand })[tab]();
    if (window._lastTabH !== h) {
      const body = $('#tabBody');
      const keep = body.scrollTop; const selVal = $('#abTarget') ? $('#abTarget').value : null;
      body.innerHTML = h; if (selVal && $('#abTarget')) $('#abTarget').value = selVal; window._lastTabH = h; bindTab(); body.scrollTop = keep;
      const ml = $('.msgs', body); if (ml) ml.scrollTop = ml.scrollHeight;
    }
  }
  function tabProjects() {
    if (!S.projects.length) return '<p class="muted">Dein Ministerium hat keine eigenen Projekte. Deine Stärke: Anträge prüfen, Krisen lösen und andere unterstützen.</p>';
    let h = S.projectsOpen ? `<p class="small muted">Projekte beantragen kostet 1 Aktionspunkt. Andere Ministerien müssen zustimmen.</p>` : `<p class="tag amber">Projekte können ab der 1. Regierungsrunde beantragt werden. Bereite dich vor!</p>`;
    if (S.covers && S.covers.length) h += `<p class="small">Du vertrittst zusätzlich: <b>${S.covers.map(esc).join(', ')}</b></p>`;
    const order = { available: 0, requested: 1, vote: 1, building: 2, rejected: 3, locked: 4, built: 5, discarded: 6 };
    S.projects.slice().sort((a, b) => order[a.status] - order[b.status]).forEach(p => {
      const st = { available: '<span class="tag green">verfügbar</span>', requested: '<span class="tag amber">beantragt</span>', vote: '<span class="tag blue">Abstimmung läuft</span>', building: `<span class="tag blue">im Bau ${p.build}%</span>`, built: '<span class="tag green">✓ fertig</span>', rejected: `<span class="tag red">abgelehnt</span>`, locked: `<span class="tag">${ICON('lock')} gesperrt</span>`, discarded: '<span class="tag red">verworfen</span>' }[p.status];
      h += `<div class="proj ${p.status}"><div class="ph"><div><div class="pn">${esc(p.name)}</div><div class="small muted">${esc(p.desc)}</div></div>${st}</div>`;
      if (p.status !== 'locked') h += `<div class="eff"><span class="tag">${p.cost ? de(p.cost) + ' Mrd €' : 'kostenlos'}</span>${effTags(p)}</div>`;
      if (p.site && p.status !== 'locked') h += `<div class="tiny muted">${ICON('map')} ${esc(p.site.name)}${p.site.info ? ' – ' + esc(p.site.info) : ''}</div>`;
      if (p.status === 'locked') h += `<div class="tiny muted">${esc(p.lockReason)}</div>`;
      if (p.status === 'available') h += `<div class="row wrap" style="margin-top:8px"><span class="tiny muted">Braucht: ${p.needs.length ? p.needs.map(n => NEED[n]).join(', ') : 'keine Prüfung'}${p.big ? ' + Kabinettsabstimmung' : ''}</span><span class="grow"></span><button class="btn primary sm" data-submit="${p.id}" ${!S.projectsOpen || S.you.ap < 1 ? 'disabled' : ''}>Beantragen (1 AP)</button></div>`;
      if (['requested', 'vote'].includes(p.status)) h += `<div class="steps">${p.approvals.map(a => `<span class="tag ${a.status === 'ja' ? 'green' : a.status === 'nein' ? 'red' : 'amber'}">${a.status === 'ja' ? '✓' : a.status === 'nein' ? '✗' : '…'} ${esc(a.name)}</span>`).join('')}${p.notes.map(n => `<span class="tag">${esc(n)}</span>`).join('')}${p.big ? `<span class="tag ${p.status === 'vote' ? 'blue' : ''}">Kabinett</span>` : ''}</div>${p.approvals.some(a => a.status === 'pending') ? '<div class="tiny muted" style="margin-top:4px">Tipp: Schreib den zuständigen Ministerien eine Nachricht!</div>' : ''}`;
      if (p.status === 'building') h += `<div class="bar" style="margin-top:8px"><i style="width:${p.build}%"></i></div>`;
      if (p.status === 'rejected') h += `<div class="tiny bad">${esc(p.reason || '')} – erneut möglich in ${Math.max(0, Math.ceil(p.cooldown))} s</div>`;
      h += '</div>';
    });
    return h;
  }
  function tabPult() {
    const m = S.ministry, c = S.controls, y = S.you;
    let h = `<div class="proj" style="border-color:${m.color}66"><div class="pn">${ICON('star')} Spezialfähigkeit: ${esc(m.ability.name)}</div><div class="small muted" style="margin:4px 0 8px">${esc(m.ability.desc)}</div>`;
    if (y.abilityUsed) h += '<span class="tag">bereits eingesetzt</span>';
    else if (m.ability.target === 'project') { const reqs = (c.focus && c.focus.requests) || []; h += reqs.length ? `<div class="row"><select id="abTarget" class="grow">${reqs.map(r => `<option value="${r.project}">${esc(r.name)}</option>`).join('')}</select><button class="btn blue sm" data-ability>Einsetzen</button></div>` : '<div class="tiny muted">Sobald ein Projekt beantragt ist, kannst du es priorisieren.</div>'; }
    else h += `<button class="btn blue" data-ability ${S.timer.status !== 'running' ? 'disabled' : ''}>Jetzt einsetzen</button>`;
    h += '</div>';
    if (c.storage) { const s = c.storage, pct = s.cap ? Math.round(s.charge / s.cap * 100) : 0; h += `<div class="proj"><div class="pn">${ICON('speicher')} Speicher-Pult</div><div class="row" style="margin:8px 0"><div class="bar grow" style="height:14px"><i style="width:${pct}%"></i></div><b class="num">${pct} %</b></div><div class="small muted">Füllstand ${de(s.charge)} von ${de(s.cap)}, max. Leistung ${de(s.power)} EE, speist gerade ${de(s.out)} EE ein</div><div class="mode-btns" style="margin-top:8px">${[['laden', 'Laden'], ['reserve', 'Reserve halten'], ['einspeisen', 'Einspeisen']].map(([k, l]) => `<button class="btn ${s.mode === k ? 'on' : ''}" data-ctl="storageMode" data-v="${k}">${l}</button>`).join('')}</div><div class="tiny muted" style="margin-top:6px">Laden nutzt Überschuss – sonst Gaskraftwerke (CO₂!). Einspeisen deckt Lücken. Bei Krisen rechtzeitig umschalten!</div></div>`; }
    if (c.crisis) h += `<div class="proj"><div class="pn">${ICON('krise')} Notfallstufe</div><div class="small muted">Jede Stufe senkt den Bedarf um 3 EE (Sparappelle, Rationierung) – verärgert aber die Bevölkerung.</div><div class="mode-btns" style="grid-template-columns:repeat(4,1fr);margin-top:8px">${[0, 1, 2, 3].map(l => `<button class="btn ${c.crisis.level === l ? 'on' : ''}" data-ctl="crisisLevel" data-v="${l}">${l === 0 ? 'Normal' : 'Stufe ' + l}</button>`).join('')}</div></div>`;
    if (c.industry) h += `<div class="proj"><div class="pn">${ICON('industrie')} Industrielles Lastmanagement</div><div class="small muted">−5 EE Bedarf, kostet laufend Produktion (Budget).</div><button class="btn ${c.industry.on ? 'danger' : ''}" style="margin-top:8px" data-ctl="industryShift" data-v="${c.industry.on ? '' : '1'}">${c.industry.on ? 'Lastmanagement beenden' : 'Lastmanagement starten'}</button></div>`;
    if (c.focus) h += `<div class="proj"><div class="pn">${ICON('flag')} Regierungsschwerpunkt</div><div class="small muted">Projekte im Schwerpunkt werden 25 % schneller gebaut (5 Minuten).${c.focus.cooldown ? ` Änderung in ${Math.ceil(c.focus.cooldown)} s möglich.` : ''}</div><div class="mode-btns" style="grid-template-columns:1fr 1fr;margin-top:8px">${Object.keys(c.focus.names).map(k => `<button class="btn sm ${c.focus.value === k ? 'on' : ''}" data-ctl="focus" data-v="${k}">${esc(c.focus.names[k])}</button>`).join('')}</div></div>`;
    if (c.campaign) h += `<div class="proj"><div class="pn">${ICON('komm')} Informationskampagne</div><div class="small muted">Akzeptanz +3, Zufriedenheit +1, kostet 0,5 Mrd €.</div><button class="btn" style="margin-top:8px" data-ctl="campaign" data-v="1" ${c.campaign.cooldown > 0 ? 'disabled' : ''}>${c.campaign.cooldown > 0 ? 'Wieder möglich in ' + Math.ceil(c.campaign.cooldown) + ' s' : 'Kampagne starten'}</button></div>`;
    if (c.finance) h += `<div class="proj"><div class="pn">${ICON('finanzen')} Haushalt</div><div class="facts"><div class="kv"><span>Budget</span><b class="${c.finance.budget < 0 ? 'bad' : ''}">${de(c.finance.budget)} Mrd €</b></div><div class="kv"><span>Investiert</span><b>${de(c.finance.invested)} Mrd €</b></div><div class="kv"><span>Offene Anträge</span><b>${de(c.finance.pending)} Mrd €</b></div></div><div class="tiny muted">Schuldenbremse: höchstens 5 Mrd € Schulden. Genehmigtes Geld wird sofort reserviert.</div></div>`;
    if (c.grid) h += `<div class="proj"><div class="pn">${ICON('netz')} Netzleitstelle</div><table class="data" style="margin-top:6px">${c.grid.lines.map(l => `<tr><td class="small">${esc(l.name)}</td><td class="num small ${l.damaged ? 'bad' : l.over ? 'bad' : l.load / l.cap > 0.85 ? 'warn' : 'good'}">${l.damaged ? 'AUSGEFALLEN' : de(l.load) + ' / ' + de(l.cap)}</td></tr>`).join('')}</table></div>`;
    return h;
  }
  function tabMission() {
    const m = S.mission, sc = S.secret;
    let h = `<div class="proj" style="border-color:${m.done ? 'var(--green)' : 'var(--line2)'}"><div class="kicker">${ICON('target')} Ministeriumsziel</div><div class="pn" style="margin:4px 0">${esc(m.text)}</div><div class="row"><span class="tag ${m.done ? 'green' : 'amber'}">${m.done ? 'erfüllt' : 'offen'}</span><span class="small muted">${esc(m.prog)}</span></div><div class="tiny muted" style="margin-top:4px">+30 Punkte bei Erfüllung</div></div>`;
    if (sc) h += `<div class="proj" style="border-color:${sc.done ? 'var(--green)' : 'var(--line2)'}"><div class="kicker">${ICON('lock')} Geheime Mission</div><div class="pn" style="margin:4px 0">${esc(sc.text)}</div><div class="row"><span class="tag ${sc.done ? 'green' : 'amber'}">${sc.done ? 'erfüllt' : 'offen'}</span><span class="small muted">${esc(sc.prog)}</span></div></div>`;
    else h += '<div class="proj locked"><div class="kicker">Geheime Mission</div><div class="small muted">Wird in der 2. Regierungsrunde vergeben.</div></div>';
    const g = S.goals, s = S.sim;
    h += `<div class="kicker" style="margin:12px 0 6px">Ziele der Regierung</div><div class="facts">
      <div class="kv"><span>Erneuerbare ≥ ${g.renew} %</span><b class="${s.renewShare >= g.renew ? 'good' : 'bad'}">${de(s.renewShare, 0)} %</b></div>
      <div class="kv"><span>CO₂-Index ≤ ${g.co2}</span><b class="${s.co2 <= g.co2 ? 'good' : 'bad'}">${de(s.co2, 0)}</b></div>
      <div class="kv"><span>Netzstabilität ≥ ${g.stability} %</span><b class="${s.stability >= g.stability ? 'good' : 'bad'}">${de(s.stability, 0)} %</b></div>
      <div class="kv"><span>Schulden ≤ ${g.debt} Mrd €</span><b class="${s.budget >= -g.debt ? 'good' : 'bad'}">${de(s.budget)} Mrd €</b></div>
      <div class="kv"><span>Zufriedenheit ≥ ${g.satisfaction} %</span><b class="${s.satisfaction >= g.satisfaction ? 'good' : 'bad'}">${de(s.satisfaction, 0)} %</b></div>
      <div class="kv"><span>Kein Strommangel</span><b class="${s.deficit === 0 ? 'good' : 'bad'}">${s.deficit === 0 ? 'ok' : de(s.deficit) + ' EE fehlen'}</b></div></div>`;
    return h;
  }
  function tabInfos() {
    return `<div class="small muted" style="margin-bottom:8px">${esc(S.ministry.desc)}</div><div class="kicker" style="margin-bottom:6px">${ICON('lock')} Vertrauliche Informationen – nur für dich</div>${S.intel.map(i => `<div class="msg ${/^⚠/.test(i) ? 'sys' : ''}">${esc(i)}</div>`).join('')}<div class="kicker" style="margin:12px 0 6px">Letzte Meldungen</div>${S.ticker.slice().reverse().map(n => `<div class="small" style="padding:3px 0;border-bottom:1px solid var(--line)"><span class="${n.kind === 'alert' ? 'bad' : n.kind === 'good' ? 'good' : n.kind === 'warn' ? 'warn' : ''}">${esc(n.text)}</span></div>`).join('')}`;
  }
  function tabMsgs() {
    const ms = S.messages || [];
    return `<div class="msgs">${ms.length ? ms.map(m => `<div class="msg ${m.mine ? 'mine' : ''} ${m.from === 'Spielleitung' ? 'lead' : ''} ${m.from === 'System' ? 'sys' : ''}"><div class="mh">${esc(m.from)}${m.fromName ? ' (' + esc(m.fromName) + ')' : ''} an ${esc(m.to)}, ${mmss(m.t)}</div>${esc(m.text)}</div>`).join('') : '<p class="muted small">Noch keine Nachrichten. Koordiniert euch!</p>'}</div>`;
  }
  let composerBuilt = '';
  function buildComposer() {
    const key = JSON.stringify(S.directory.map(d => d.ministry));
    if (composerBuilt === key) return; composerBuilt = key;
    const opts = `<option value="all">An alle (Kabinett)</option>` + S.directory.filter(d => d.ministry !== S.you.ministry).map(d => `<option value="${d.ministry}">${esc(d.name)} – ${esc(d.player)}</option>`).join('');
    const quick = ['Bitte prüft meinen Antrag!', 'Achtung: Krise – Speicher bereit halten!', 'Brauche Unterstützung bei der Abstimmung.', 'Netzkapazität ist knapp – erst Netzausbau!', 'Budget ist knapp – bitte priorisieren.', 'Erledigt ✓'];
    $('#composer').innerHTML = `<div class="row" style="margin-bottom:6px"><select id="msgTo" class="grow">${opts}</select></div><div class="chips">${quick.map(q => `<span class="chip" data-q="${esc(q)}" style="font-size:12px;padding:5px 8px">${esc(q)}</span>`).join('')}</div><div class="row"><input id="msgText" class="grow" maxlength="220" placeholder="Nachricht schreiben …"><button class="btn blue" id="msgSend">${ICON('send')}</button></div>`;
    const send = async () => { const t = $('#msgText').value.trim(); if (!t) return; const r = await act({ type: 'message', to: $('#msgTo').value, text: t }); if (!r.error) $('#msgText').value = ''; };
    $('#msgSend').onclick = send; $('#msgText').onkeydown = e => { if (e.key === 'Enter') send(); };
    $$('[data-q]', $('#composer')).forEach(c => c.onclick = () => { $('#msgText').value = c.dataset.q; $('#msgText').focus(); });
  }
  function tabLand() {
    const s = S.sim;
    const g = (l, v, max, cls, txt) => `<div class="gauge-row"><span class="lbl">${l}</span><div class="bar ${cls || ''}"><i style="width:${Math.max(0, Math.min(100, v / max * 100))}%"></i></div><b class="small">${txt}</b></div>`;
    return `<div class="facts"><div class="kv"><span>Strombedarf</span><b>${de(s.demand)} EE</b></div><div class="kv"><span>Erzeugung</span><b>${de(s.supply)} EE</b></div><div class="kv"><span>Bilanz</span><b class="${s.deficit > 0 ? 'bad' : 'good'}">${s.deficit > 0 ? 'Mangel ' + de(s.deficit) : 'gedeckt'}${s.imported ? ' (Import ' + de(s.imported) + ')' : ''}</b></div>
      <div class="kv"><span>Sonne / Wind / Wasser</span><b>${de(s.solar)} / ${de(s.wind)} / ${de(s.hydro)}</b></div><div class="kv"><span>Fossil (Kapazität)</span><b>${de(s.fossil)} (${de(s.fossilCap)})</b></div><div class="kv"><span>Budget</span><b class="${s.budget < 0 ? 'bad' : ''}">${de(s.budget)} Mrd €</b></div></div>
      ${g('Erneuerbar', s.renewShare, 100, '', de(s.renewShare, 0) + '%')}${g('CO₂-Index', s.co2, 110, 'red', de(s.co2, 0))}${g('Netzstabilität', s.stability, 100, s.stability < 40 ? 'red' : '', de(s.stability, 0) + '%')}${g('Speicher', s.charge, Math.max(1, s.storageCap), '', de(s.charge, 0) + '/' + de(s.storageCap, 0))}${g('Zufriedenheit', s.satisfaction, 100, s.satisfaction < 40 ? 'amber' : '', de(s.satisfaction, 0) + '%')}${g('Akzeptanz', s.acceptance, 100, '', de(s.acceptance, 0) + '%')}
      <div class="small muted" style="margin-top:6px">1 EE (Energieeinheit) ≈ 100 MW Leistung. Proteste: ${s.protests}. Blackouts: ${s.blackouts}.</div>`;
  }
  function bindTab() {
    $$('[data-submit]').forEach(b => b.onclick = async () => { b.disabled = true; const r = await act({ type: 'submit', project: b.dataset.submit }); if (!r.error) { toast('Antrag eingereicht!', 'ok'); SND.play('request'); } else b.disabled = false; });
    $$('[data-ctl]').forEach(b => b.onclick = async () => { const kind = b.dataset.ctl; let v = b.dataset.v; if (kind === 'industryShift') v = !!v; const r = await act({ type: 'control', kind, value: v }); if (!r.error) SND.play('request'); });
    const ab = $('[data-ability]'); if (ab) ab.onclick = async () => { const tgt = $('#abTarget') ? $('#abTarget').value : null; ab.disabled = true; const r = await act({ type: 'ability', target: tgt }); if (r.error) ab.disabled = false; };
  }
  // Timer lokal weiterlaufen lassen
  setInterval(() => { if (S && S.timer.status === 'running') { S.timer.remaining -= 1; $('#tTime').textContent = S.timer.remaining >= 0 ? mmss(S.timer.remaining) : '+' + mmss(-S.timer.remaining); } }, 1000);
})();
