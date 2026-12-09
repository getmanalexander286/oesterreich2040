/* Spielleiter-Laptop: führt die Spiellogik aus, verbindet Schüler über den Spielcode,
   zeigt den Beamer an und versorgt das Lehrer-Dashboard (zweites Fenster) über BroadcastChannel. */
(function () {
  const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const SAVE_KEY = 'oe2040_host';
  const newCode = () => Array.from({ length: 4 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('');
  let saved = null; try { saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { }
  const qs = new URLSearchParams(location.search);

  const setup = document.getElementById('setup');
  const hasSaved = saved && saved.state && saved.state.v === 1 && saved.state.status !== 'lobby';
  setup.querySelector('#resumeBox').innerHTML = hasSaved ? `<button class="btn lg" id="resumeBtn" style="width:100%;margin-top:10px">Laufendes Spiel fortsetzen (Code ${esc(saved.code)})</button><div class="tiny muted" style="margin-top:4px">Gespeichert ${new Date(saved.savedAt).toLocaleTimeString('de-AT')} · Die Schüler kommen mit demselben Code automatisch zurück.</div>` : '';
  document.getElementById('newBtn').onclick = () => begin(false);
  if (hasSaved) document.getElementById('resumeBtn').onclick = () => begin(true);

  function begin(resume) {
    SND.init(); TTS.pickVoice();
    try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); } catch (e) { }
    let game, code;
    if (resume) { code = saved.code; const st = saved.state; if (st.status === 'running') st.status = 'paused'; Object.values(st.players).forEach(p => p.connected = false); game = new OE.Game(st); }
    else { code = qs.get('code') || newCode(); game = new OE.Game(OE.freshState(saved && saved.state ? saved.state.config : undefined)); }
    window.GAME = game; // für Tests und Fehlersuche
    setup.remove();
    run(game, code);
  }

  function run(game, code) {
    const base = location.href.replace(/[^/]*(\?.*)?(#.*)?$/, '');
    window.JOIN_INFO = { code, url: base.replace(/^https?:\/\//, '') + '?c=' + code, full: base + '?c=' + code };
    // ---------- Netzwerk ----------
    const clients = new Map(); // cid -> {mq, pid, last}
    const rl = new Map();
    const brokers = NET.brokersFromUrl();
    const status = brokers.map(() => 'connecting');
    let mqs = null;
    mqs = brokers.map((url, i) => {
      const m = new NET.MQ({ brokers: [url], onstatus: s => { status[i] = s; drawBar(); } });
      m.subscribe(NET.topicHost(code));
      m.onMessage((t, payload) => onMsg(m, payload));
      m.connect();
      return m;
    });
    const reply = (c, cid, obj) => c.publish(NET.topicClient(code, cid), JSON.stringify(obj));
    let pushSoon = false;
    function playerAction(p, a) {
      switch (a.type) {
        case 'answer': return game.answer(p, a.taskId, a.answer);
        case 'dismissFeedback': if (p.feedback && p.feedback.id === a.id) { p.feedback = null; game.dirty = true; } return { ok: true };
        case 'submit': return game.submitProject(p, a.project);
        case 'approve': return game.approve(p, a.request, a.decision);
        case 'vote': return game.castVote(p, a.vote, a.option);
        case 'message': return game.message(p, a.to, a.text);
        case 'ability': return game.ability(p, a.target);
        case 'control': return game.control(p, a.kind, a.value);
        case 'final': return game.finalAnswer(p, a.station, a.value);
        case 'help': p.help = !p.help; game.dirty = true; game.log(`${p.name} ${p.help ? 'bittet um Hilfe' : 'braucht keine Hilfe mehr'}.`); return { ok: true };
        case 'ping': return { ok: true };
      }
      return { error: 'Unbekannte Aktion' };
    }
    function onMsg(m, payload) {
      let o; try { o = JSON.parse(payload); } catch (e) { return; }
      if (!o || typeof o.cid !== 'string' || o.cid.length > 40) return;
      const cid = o.cid;
      let c = clients.get(cid); if (!c) { c = { mq: m, pid: null, last: 0 }; clients.set(cid, c); }
      c.mq = m; c.last = Date.now();
      const res = r => reply(m, cid, { t: 'res', rid: o.rid, r });
      const bindTok = tok => { const p = tok && game.playerByToken(tok); if (p) { c.pid = p.id; p.lastSeen = Date.now(); } return p; };
      try {
        if (o.t === 'hello') return reply(m, cid, { t: 'hi', status: game.s.status });
        if (o.t === 'join') { const r = game.join(o.name); if (r.token) c.pid = r.id; pushSoon = true; return res(r); }
        if (o.t === 'rejoin') { const r = game.rejoin(o.pid); if (r.token) c.pid = r.id; return res(r); }
        if (o.t === 'auth' || o.t === 'ping') { const p = bindTok(o.token); if (!p) return reply(m, cid, { t: 'kicked' }); if (o.t === 'auth') { c.lastHeavy = null; reply(m, cid, { t: 'view', d: game.playerView(p) }); } return; }
        if (o.t === 'act') {
          const p = bindTok(o.token); if (!p) return res({ error: 'Unbekannter Zugang – bitte neu beitreten.' });
          const now = Date.now(); const arr = (rl.get(p.id) || []).filter(x => now - x < 1000); arr.push(now); rl.set(p.id, arr);
          if (arr.length > 8) return res({ error: 'Zu viele Klicks – kurz warten.' });
          let r; try { r = playerAction(p, o); } catch (e) { console.error(e); r = { error: 'Interner Fehler' }; }
          res(r || { ok: true }); pushSoon = true; game.dirty = true; return;
        }
      } catch (e) { console.error(e); }
    }
    // ---------- Lehrer-Dashboard (zweites Fenster) ----------
    const bc = new BroadcastChannel('oe2040-' + code);
    let adminDirty = true;
    bc.onmessage = (ev) => {
      const o = ev.data || {};
      if (o.t === 'hello') { adminDirty = true; return; }
      if (o.t === 'cmd') {
        let r;
        if (o.cmd.type === 'reset') { const cfg = Object.assign({}, game.s.config); game = new OE.Game(OE.freshState(cfg)); window.GAME = game; clients.forEach(c => c.pid = null); r = { ok: true }; }
        else { try { r = game.admin(o.cmd); } catch (e) { r = { error: 'Fehler: ' + e.message }; } }
        bc.postMessage({ t: 'res', rid: o.rid, r }); game.dirty = true; pushSoon = true;
      }
    };
    // ---------- Beamer (diese Seite) ----------
    let displayCb = null;
    window.oeDisplaySource = cb => { displayCb = cb; cb(game.displayView()); };
    // ---------- Takt ----------
    // Takt über einen Worker: läuft auch weiter, wenn dieses Fenster verdeckt ist (Browser drosseln sonst Zeitgeber)
    let lastTick = Date.now(), lastPing = Date.now();
    let lastNet = 0, netDirty = true, lastAdmin = 0;
    const loop = () => {
      const now = Date.now();
      let steps = 0;
      while (now - lastTick >= 1000 && steps < 15) { try { game.tick(1); } catch (e) { console.error('Tick-Fehler', e); } lastTick += 1000; steps++; }
      if (now - lastTick > 15000) lastTick = now;
      if (now - lastPing > 15000) { lastPing = now; mqs.forEach(m => m.ping()); }
      // Online-Status aus den Lebenszeichen
      const live = new Set(); clients.forEach((c, cid) => { if (now - c.last < 12000 && c.pid) live.add(c.pid); if (now - c.last > 60000) clients.delete(cid); });
      game.playersArr().forEach(p => { const on = live.has(p.id); if (p.connected !== on) { p.connected = on; game.dirty = true; } });
      if (game.dirty) { game.dirty = false; netDirty = true; adminDirty = true; if (displayCb) displayCb(game.displayView()); }
      if ((adminDirty || now - lastAdmin > 2000) && now - lastAdmin > 500) { adminDirty = false; lastAdmin = now; try { bc.postMessage({ t: 'admin', d: game.adminView() }); } catch (e) { } }
      if (netDirty && (now - lastNet > 1200 || (pushSoon && now - lastNet > 150))) {
        netDirty = false; pushSoon = false; lastNet = now;
        const cache = {};
        clients.forEach((c, cid) => {
          if (!c.pid || now - c.last > 15000) return;
          const p = game.s.players[c.pid]; if (!p) { reply(c.mq, cid, { t: 'kicked' }); c.pid = null; return; }
          let e = cache[p.id];
          if (!e) {
            const v = game.playerView(p);
            const live = { now: v.now, timer: v.timer, sim: v.sim, events: v.events, controls: v.controls, you: v.you, fx: v.fx, votes: v.votes };
            const heavy = Object.assign({}, v); Object.keys(live).forEach(k => delete heavy[k]);
            const hs = JSON.stringify(heavy);
            e = cache[p.id] = { hs, full: JSON.stringify({ t: 'view', d: v }), live: JSON.stringify({ t: 'live', d: live }) };
          }
          // Großer Teil nur bei Änderung (oder alle 20 s zur Sicherheit), sonst nur laufende Werte
          if (c.lastHeavy !== e.hs || now - (c.lastFull || 0) > 20000) { c.lastHeavy = e.hs; c.lastFull = now; c.mq.publish(NET.topicClient(code, cid), e.full); }
          else c.mq.publish(NET.topicClient(code, cid), e.live);
        });
      }
    };
    let worker = null;
    try { worker = new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},150)'], { type: 'text/javascript' }))); worker.onmessage = loop; } catch (e) { setInterval(loop, 150); }
    setInterval(() => { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ code, state: game.s, savedAt: Date.now() })); } catch (e) { } }, 3000);
    window.addEventListener('beforeunload', (e) => { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ code, state: game.s, savedAt: Date.now() })); } catch (x) { } if (game.s.status === 'running') { e.preventDefault(); e.returnValue = ''; } });
    // ---------- Leiste ----------
    function drawBar() {
      const bar = document.getElementById('hostbar'); if (!bar || !mqs) return;
      const ok = status.filter(s => s === 'open').length;
      bar.innerHTML = `<span class="tag" style="font-size:14px">Code <b style="font-size:18px;letter-spacing:.1em;color:var(--ink);margin-left:6px">${esc(code)}</b></span><span class="tag ${ok ? 'green' : 'red'}" title="${brokers.map((b, i) => b + ': ' + status[i]).join('\n')}">${ok ? '● online' : '● keine Verbindung'}</span><button class="btn sm blue" id="openAdmin">Steuerung öffnen</button>`;
      document.getElementById('openAdmin').onclick = () => window.open('admin.html?code=' + encodeURIComponent(code) + (qs.get('broker') ? '&broker=' + encodeURIComponent(qs.get('broker')) : ''), 'oe2040admin', 'width=1400,height=900');
    }
    drawBar();
    const s = document.createElement('script'); s.src = 'js/display.js'; document.body.appendChild(s);
  }
})();
