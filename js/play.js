/* Schüler: mit Spielcode verbinden, beitreten, dann Schüler-Terminal laden */
(function () {
  const qs = new URLSearchParams(location.search);
  let code = (qs.get('c') || qs.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const cid = 'c' + Math.random().toString(36).slice(2, 12);
  const show = id => ['stepCode', 'stepConn', 'stepName'].forEach(x => $('#' + x).classList.toggle('hidden', x !== id));
  let mq, hostSeen = false, subs = [], lastView = null, token = null, started = false;
  const pending = new Map();
  const send = o => mq.publish(NET.topicHost(code), JSON.stringify(Object.assign({ cid }, o)));
  const request = o => new Promise(res => { const rid = Math.random().toString(36).slice(2); pending.set(rid, res); send(Object.assign({ rid }, o)); setTimeout(() => { if (pending.has(rid)) { pending.delete(rid); res({ error: 'Keine Antwort vom Beamer-Laptop. Bitte nochmal versuchen.' }); } }, 9000); });

  if (code.length === 4) connectTo(); else { show('stepCode'); }
  $('#codeGo').onclick = () => { const c = $('#codeIn').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 4) return toast('Der Code hat 4 Zeichen.', 'err'); code = c; history.replaceState(null, '', '?c=' + c + (qs.get('broker') ? '&broker=' + encodeURIComponent(qs.get('broker')) : '')); connectTo(); };
  $('#codeIn').onkeydown = e => { if (e.key === 'Enter') $('#codeGo').click(); };

  async function connectTo() {
    show('stepConn'); $('#connMsg').textContent = 'Verbinde mit dem Spiel ' + code + ' …';
    mq = new NET.MQ({ brokers: NET.brokersFromUrl(), onstatus: (s, u) => { $('#connSub').textContent = s === 'open' ? 'Verbunden – suche Spielleiter-Laptop …' : 'Verbindungsaufbau …'; showConn(s === 'open'); } });
    mq.subscribe(NET.topicClient(code, cid));
    mq.onMessage((t, payload) => { let o; try { o = JSON.parse(payload); } catch (e) { return; } onMsg(o); });
    await mq.connect();
    const tryHello = () => { if (!hostSeen) { send({ t: 'hello' }); setTimeout(tryHello, 2000); } };
    tryHello();
    setTimeout(() => { if (!hostSeen) $('#connMsg').textContent = 'Kein Spiel mit dem Code ' + code + ' gefunden. Stimmt der Code? Ist das Beamer-Fenster offen? Ich versuche es weiter …'; }, 9000);
    setInterval(() => { if (token) send({ t: 'ping', token }); }, 4000);
  }
  function onMsg(o) {
    if (o.t === 'hi' && !hostSeen) { hostSeen = true; token = localStorage.getItem('oe_tok_' + code); if (token) send({ t: 'auth', token }); else askName(); }
    else if (o.t === 'res' && pending.has(o.rid)) { pending.get(o.rid)(o.r); pending.delete(o.rid); }
    else if (o.t === 'view') { lastView = o.d; if (!started) startApp(); subs.forEach(f => f(o.d)); }
    else if (o.t === 'live' && lastView) { lastView = Object.assign({}, lastView, o.d); subs.forEach(f => f(lastView)); }
    else if (o.t === 'kicked') { localStorage.removeItem('oe_tok_' + code); token = null; if (started) location.reload(); else askName(); }
  }
  function askName() {
    show('stepName'); $('#codeTag').textContent = 'Spiel ' + code + ' gefunden ✓';
    const go = async () => { const name = $('#name').value.trim(); if (!name) return toast('Bitte gib deinen Namen ein.', 'err'); $('#go').disabled = true; const r = await request({ t: 'join', name }); $('#go').disabled = false; if (r.error) return toast(r.error, 'err'); gotToken(r.token); };
    $('#go').onclick = go; $('#name').onkeydown = e => { if (e.key === 'Enter') go(); };
    $('#re').onclick = async () => { const r = await request({ t: 'rejoin', pid: $('#pid').value }); if (r.error) return toast(r.error, 'err'); gotToken(r.token); };
  }
  function gotToken(t) { token = t; localStorage.setItem('oe_tok_' + code, t); send({ t: 'auth', token }); }
  function startApp() {
    started = true;
    $('#joinBox').remove(); $('#app').classList.remove('hidden');
    window.oeToken = token;
    window.oeSubscribe = cb => { subs.push(cb); if (lastView) cb(lastView); };
    window.oeAct = o => request(Object.assign({}, o, { t: 'act', type: o.type, token }));
    window.oeKicked = () => { localStorage.removeItem('oe_tok_' + code); location.reload(); };
    const s = document.createElement('script'); s.src = 'js/player.js'; document.body.appendChild(s);
  }
  let banner;
  function showConn(ok) { if (!started) return; if (!ok && !banner) { banner = document.createElement('div'); banner.className = 'conn'; banner.textContent = 'Verbindung unterbrochen – verbinde neu …'; document.body.appendChild(banner); } if (ok && banner) { banner.remove(); banner = null; } }
})();
