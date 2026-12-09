/* Lehrer-Dashboard */
(function () {
  const ST = { pending: 'offen', approved: 'genehmigt', rejected: 'abgelehnt', building: 'im Bau', built: 'fertig', locked: 'gesperrt', available: 'verfügbar', discarded: 'verworfen', requested: 'beantragt' };
  let key = sessionStorage.getItem('oe_admin') || '', A = null, cfgLoaded = false, selInit = false;
  async function login() {
    if (window.oeAdminCmd) { key = 'lokal'; startLocal(); return; }
    const r = await fetch('/api/admin/key').then(r => r.ok ? r.json() : null).catch(() => null);
    if (r && r.key) { key = r.key; sessionStorage.setItem('oe_admin', key); start(); return; }
    if (key) { start(); return; }
    $('#login').classList.remove('hidden');
    $('#pinGo').onclick = () => { key = $('#pinIn').value.trim(); sessionStorage.setItem('oe_admin', key); $('#login').classList.add('hidden'); start(); };
  }
  function startLocal() { $('#pinInfo').textContent = window.JOIN_INFO ? 'Spielcode: ' + window.JOIN_INFO.code : ''; window.oeAdminSubscribe(d => { A = d; render(); }); bind(); }
  async function cmd(o) { o.key = key; const r = window.oeAdminCmd ? await window.oeAdminCmd(o) : await api('/api/admin', o); if (r.error) toast(r.error, 'err'); else toast('Ausgeführt', 'ok'); return r; }
  async function start() {
    const chk = await api('/api/admin', { key, type: 'ping' });
    if (chk.error) { sessionStorage.removeItem('oe_admin'); key = ''; $('#login').classList.remove('hidden'); toast('Falscher PIN', 'err'); $('#pinGo').onclick = () => { key = $('#pinIn').value.trim(); sessionStorage.setItem('oe_admin', key); $('#login').classList.add('hidden'); start(); }; return; }
    $('#pinInfo').textContent = 'PIN: ' + key;
    connect({ role: 'admin', key }, d => { if (d.error) { sessionStorage.removeItem('oe_admin'); location.reload(); return; } A = d; render(); });
    bind();
  }
  function bind() {
    $('#saveCfg').onclick = () => cmd({ type: 'config', players: Number($('#cPlayers').value), duration: Number($('#cDuration').value), difficulty: $('#cDiff').value, periods: Number($('#cPeriods').value), code: $('#cCode').value, ttsOn: $('#cTts').checked });
    $$('[data-time]').forEach(b => b.onclick = () => cmd({ type: 'time', delta: Number(b.dataset.time) }));
    $('#openProj').onclick = () => cmd({ type: 'openProjects' });
    $('#phaseGo').onclick = () => { if (confirm('Wirklich zu dieser Phase springen?')) cmd({ type: 'phase', index: Number($('#phaseSel').value) }); };
    $('#evGo').onclick = () => cmd({ type: 'event', id: $('#evSel').value });
    $('#evWin').onclick = () => cmd({ type: 'endEvent', success: true });
    $('#evFail').onclick = () => cmd({ type: 'endEvent', success: false });
    $('#evSkip').onclick = () => cmd({ type: 'skipScheduled' });
    $$('[data-budget]').forEach(b => b.onclick = () => cmd({ type: 'budget', delta: Number(b.dataset.budget) }));
    $$('[data-demand]').forEach(b => b.onclick = () => cmd({ type: 'demand', delta: Number(b.dataset.demand) }));
    $('#hintSend').onclick = async () => { const t = $('#hintText').value.trim(); if (!t) return; const r = await cmd({ type: 'hint', to: $('#hintTo').value, text: t }); if (!r.error) $('#hintText').value = ''; };
    const quick = ['Sprecht miteinander – nutzt die Nachrichten!', 'Speicher vor Krisen laden!', 'Achtet auf Netzengpässe – erst Netz ausbauen.', 'Budget ist knapp: priorisiert kosteneffiziente Projekte.', 'Prüft Schutzgebiete, bevor ihr genehmigt.', 'Fossile Kraftwerke erst abschalten, wenn genug Ersatz da ist.'];
    $('#hintQuick').innerHTML = quick.map(q => `<span class="chip" style="font-size:12px;padding:5px 8px">${esc(q)}</span>`).join('');
    $$('#hintQuick .chip').forEach(c => c.onclick = () => $('#hintText').value = c.textContent);
    $('#finStart').onclick = () => { if (confirm('Finale Mission jetzt starten?')) cmd({ type: 'startFinal' }); };
    $('#finRescue').onclick = () => cmd({ type: 'rescueBoost' });
    $('#projGo').onclick = () => cmd({ type: 'unlock', id: $('#projSel').value });
    $('#resetBtn').onclick = () => { if (confirm('Wirklich alles zurücksetzen? Alle Spieler müssen neu beitreten.')) { cmd({ type: 'reset' }).then(() => { cfgLoaded = false; }); } };
  }
  function render() {
    const t = A.timer, s = A.sim || {};
    const st = { lobby: ['Lobby', 'amber'], running: ['läuft', 'green'], paused: ['pausiert', 'blue'], ended: ['beendet', ''] }[A.status];
    $('#status').className = 'tag ' + st[1]; $('#status').textContent = st[0];
    $('#tTime').textContent = t.status === 'lobby' ? mmss(t.total) : t.remaining >= 0 ? mmss(t.remaining) : '+' + mmss(-t.remaining);
    $('#tPhase').textContent = t.status === 'lobby' ? 'Lobby' : t.phase;
    const mb = A.status === 'lobby' ? `<button class="btn primary" data-m="start">${ICON('play')} Spiel starten</button>` : A.status === 'running' ? `<button class="btn" data-m="pause">${ICON('pause')} Pause</button>` : A.status === 'paused' ? `<button class="btn primary" data-m="resume">${ICON('play')} Fortsetzen</button>` : '';
    if ($('#mainBtns').innerHTML !== mb) { $('#mainBtns').innerHTML = mb; $$('[data-m]').forEach(b => b.onclick = () => cmd({ type: b.dataset.m })); }
    // Einstellungen einmalig füllen
    if (!cfgLoaded) { cfgLoaded = true; const c = A.config; $('#cPlayers').value = c.players; $('#cDuration').value = c.duration; $('#cDiff').value = c.difficulty; $('#cPeriods').value = c.periods; $('#cCode').value = c.code; $('#cTts').checked = c.ttsOn; }
    ['cPlayers', 'cDuration', 'cDiff', 'cPeriods'].forEach(id => $('#' + id).disabled = A.status !== 'lobby');
    $('#planned').innerHTML = `<b>Vergeben werden:</b> ${A.plannedMinistries.map(esc).join(', ')}`;
    if (!selInit) {
      selInit = true;
      $('#phaseSel').innerHTML = t.phases.map((p, i) => `<option value="${i}">${i + 1}. ${esc(p.name)} (ab ${mmss(p.start)})</option>`).join('');
      $('#evSel').innerHTML = A.eventDefs.map(e => `<option value="${e.id}">${esc(e.name)}</option>`).join('');
      $('#projSel').innerHTML = A.projectsAll.map(p => `<option value="${p.id}">${esc(p.name)} (${esc(p.owner)})</option>`).join('');
    }
    const hk = JSON.stringify(A.playersFull.map(p => p.ministry));
    if ($('#hintTo').dataset.k !== hk) { $('#hintTo').dataset.k = hk; $('#hintTo').innerHTML = `<option value="all">An alle (auch Beamer)</option>` + A.playersFull.map(p => `<option value="${p.ministry}">${esc(p.mname)} – ${esc(p.name)}</option>`).join(''); }
    $('#phaseInfo').innerHTML = t.status === 'lobby' ? 'Das Spiel hat noch nicht begonnen.' : `Phase ${t.phaseIdx + 1}: <b>${esc(t.phase)}</b>, noch ${mmss(t.phaseRemaining)}, Periode ${t.period}/${t.periods}`;
    // Ereignisse
    $('#evInfo').innerHTML = (A.events.length ? A.events.map(e => `<div class="kv"><span>${ICON('krise')} ${esc(e.name)}</span><b>${e.pct} %, ${mmss(e.remaining)}</b></div>`).join('') : '<div class="muted">Keine aktive Krise.</div>') + (A.scheduled.length ? `<div class="tiny muted" style="margin-top:6px">Geplant: ${A.scheduled.map(x => `${esc(x.name)} bei ${mmss(x.at)}`).join(', ')}</div>` : '');
    // Spieler
    const mins = A.ministries;
    $('#players').innerHTML = `<tr><th>Name</th><th>ID</th><th>Ministerium</th><th>Online</th><th>Aktuelle Aufgabe</th><th>seit</th><th>Leerlauf</th><th>Gelöst</th><th>AP</th><th>Punkte</th><th>Anträge</th><th>Ziel</th><th>Aktionen</th></tr>` +
      A.playersFull.map(p => `<tr class="${p.help ? 'help' : ''}"><td><b>${esc(p.name)}</b>${p.help ? ' <span class="tag amber">Hilfe!</span>' : ''}</td><td class="num">${p.pid}</td>
        <td>${A.status === 'lobby' ? `<select data-assign="${p.id}">${mins.map(m => `<option value="${m.id}" ${m.id === p.ministry ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select>` : `<span style="color:${p.color}">●</span> ${esc(p.mname)}`}</td>
        <td>${p.connected ? '<span class="tag green">online</span>' : '<span class="tag red">offline</span>'}</td>
        <td>${p.task ? `${p.crisis ? '<span class="tag red">Krise</span> ' : ''}${esc(p.task)}` : '<span class="muted">–</span>'}</td><td class="num ${p.taskAge > 120 ? 'warn' : ''}">${p.task ? Math.round(p.taskAge) + ' s' : ''}</td>
        <td class="num ${p.idle > 90 ? 'bad' : ''}">${A.status === 'lobby' ? '' : Math.round(p.idle) + ' s'}</td><td class="num">${p.correct}/${p.done}</td><td class="num">${p.ap}</td><td class="num">${p.points}</td><td class="num">${p.inbox || ''}</td><td>${p.mission ? '✓' : ''}${p.secret ? ' ★' : ''}</td>
        <td class="row" style="gap:4px"><button class="btn sm" data-hint="${p.ministry}" title="Hinweis">${ICON('msg')}</button><button class="btn sm" data-ap="${p.id}" title="+2 Aktionspunkte">+AP</button><button class="btn sm" data-rp="${p.id}" title="Neue Aufgabe">↻</button>${A.status === 'lobby' ? `<button class="btn sm danger" data-rm="${p.id}">✕</button>` : ''}</td></tr>`).join('');
    $$('[data-assign]').forEach(s => s.onchange = () => cmd({ type: 'assign', id: s.dataset.assign, ministry: s.value }));
    $$('[data-hint]').forEach(b => b.onclick = () => { $('#hintTo').value = b.dataset.hint; $('#hintText').focus(); });
    $$('[data-ap]').forEach(b => b.onclick = () => cmd({ type: 'ap', id: b.dataset.ap }));
    $$('[data-rp]').forEach(b => b.onclick = () => cmd({ type: 'resetPlayer', id: b.dataset.rp }));
    $$('[data-rm]').forEach(b => b.onclick = () => cmd({ type: 'removePlayer', id: b.dataset.rm }));
    // Land
    if (s.lines) $('#country').innerHTML = `<div class="facts">${[['Bedarf / Erzeugung', `${de(s.demand)} / ${de(s.supply)} EE`], ['Mangel / Import', `${de(s.deficit)} / ${de(s.imported)} EE`], ['Erneuerbar', de(s.renewShare, 0) + ' %'], ['CO₂-Index', de(s.co2, 0)], ['Netzstabilität', de(s.stability, 0) + ' %'], ['Budget', de(s.budget) + ' Mrd €'], ['Zufriedenheit / Akzeptanz', `${de(s.satisfaction, 0)} / ${de(s.acceptance, 0)} %`], ['Speicher', `${de(s.charge)} / ${de(s.storageCap)} (${s.storageMode})`]].map(x => `<div class="kv"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div><div class="tiny muted" style="margin-top:6px">Ziele jetzt: ${A.goalsNow.filter(g => g.ok).length}/6 erfüllt</div>`;
    else $('#country').innerHTML = '<p class="muted">Startet mit dem Spiel.</p>';
    // Anträge
    $('#reqs').innerHTML = (A.requests.length ? A.requests.map(r => `<div class="proj"><div class="row"><b class="grow">${esc(r.project)}</b><span class="tag">${Math.round(r.age)} s</span></div><div class="tiny muted">von ${esc(r.from)}</div><div class="steps">${r.approvals.map(a => `<span class="tag ${a.status === 'ja' ? 'green' : a.status === 'nein' ? 'red' : 'amber'}">${esc(a.name)}</span>`).join('')}</div>${r.status === 'pending' ? `<button class="btn sm" style="margin-top:6px" data-force="${r.id}">Genehmigung erzwingen</button>` : ''}</div>`).join('') : '<p class="muted small">Keine offenen Anträge.</p>') +
      A.votesAll.map(v => `<div class="proj" style="border-color:var(--blue)"><b>${esc(v.title)}</b><div class="small">${v.options.map((o, i) => `${esc(o)}: ${v.tally[i]}`).join(', ')}, noch ${Math.ceil(v.remaining)} s</div><button class="btn sm" data-cv="${v.id}">Abstimmung beenden</button></div>`).join('');
    $$('[data-force]').forEach(b => b.onclick = () => cmd({ type: 'forceApprove', id: b.dataset.force }));
    $$('[data-cv]').forEach(b => b.onclick = () => cmd({ type: 'closeVote', id: b.dataset.cv }));
    // Nachrichten
    $('#msgLog').innerHTML = A.messages.slice().reverse().map(m => `<div class="msg ${m.from === 'Spielleitung' ? 'lead' : ''}"><div class="mh">${esc(m.from || '')}${m.fromName ? ' (' + esc(m.fromName) + ')' : ''} an ${esc(m.to || '')}, ${mmss(m.t)}</div>${esc(m.text)}</div>`).join('');
    // Finale
    const F = A.finalAdmin;
    $('#final').innerHTML = `<div class="row"><div><div class="tiny muted">Escape-Code</div><div class="code-show">${esc(A.code)}</div></div><span class="grow"></span><span class="tag ${F.status === 'solved' ? 'green' : F.status === 'active' ? 'blue' : ''}">${{ locked: 'noch gesperrt', active: 'läuft', solved: 'GELÖST' }[F.status]}</span></div>
      ${F.goals ? `<div class="small" style="margin:6px 0">Mindestziele: ${F.minOk ? '<span class="good">erreicht</span>' : '<span class="bad">verfehlt</span>'}. ${F.goals.map(g => (g.ok ? '✓ ' : '✗ ') + esc(g.label)).join(', ')}</div>` : '<div class="small muted">Das Finale startet automatisch in Phase 7 (wenn die Mindestziele erreicht sind, sonst nach dem Rettungsprogramm).</div>'}
      ${F.rescue ? `<div class="small">Rettungsprogramm: ${F.rescue.progress}/${F.rescue.required}</div>` : ''}
      ${F.stations.length ? `<table class="data" style="margin-top:8px"><tr><th>Station</th><th>Lösung</th><th>Ziffer</th><th>Gruppe</th><th>Versuche</th><th></th></tr>${F.stations.map((x, i) => `<tr><td>${esc(x.title)}</td><td class="num">${x.answer}</td><td class="num"><b>${x.digit}</b></td><td class="small">${x.members.map(esc).join(', ')}</td><td class="num">${x.attempts}</td><td>${x.solved ? '<span class="tag green">gelöst</span>' : `<button class="btn sm" data-rev="${i}">Aufdecken</button>`}</td></tr>`).join('')}</table>` : ''}`;
    $$('[data-rev]').forEach(b => b.onclick = () => cmd({ type: 'reveal', index: Number(b.dataset.rev) }));
    $('#projStat').textContent = (() => { const p = A.projectsAll.find(x => x.id === $('#projSel').value); return p ? 'Status: ' + (ST[p.status] || p.status) : ''; })();
    $('#inter').innerHTML = A.interactions.slice().reverse().map(i => `<div style="padding:4px 0;border-bottom:1px solid var(--line)"><b>${esc(i.from)}</b> → ${esc(i.to || 'keine Prüfung')}: ${esc(i.project)} <span class="tag">${esc(ST[i.status] || i.status)}</span></div>`).join('') || '<span class="muted">Noch keine.</span>';
    $('#log').innerHTML = A.log.slice().reverse().map(l => `<div style="padding:3px 0;border-bottom:1px solid var(--line)"><span class="muted num">${mmss(l.t)}</span> ${esc(l.text)}</div>`).join('');
  }
  login();
})();
