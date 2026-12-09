/* Verbindet das Lehrer-Dashboard mit dem Beamer-Fenster (gleicher Laptop, gleicher Browser) */
(function () {
  const code = new URLSearchParams(location.search).get('code');
  if (!code) { document.body.innerHTML = '<div class="hero"><h1>Bitte die Steuerung über das Beamer-Fenster öffnen.</h1></div>'; return; }
  window.JOIN_INFO = { code };
  const bc = new BroadcastChannel('oe2040-' + code);
  const pending = new Map(); let subs = [], last = null, lastSeen = 0;
  bc.onmessage = ev => {
    const o = ev.data || {};
    if (o.t === 'admin') { last = o.d; lastSeen = Date.now(); subs.forEach(f => f(o.d)); }
    if (o.t === 'res' && pending.has(o.rid)) { pending.get(o.rid)(o.r); pending.delete(o.rid); }
  };
  window.oeAdminSubscribe = cb => { subs.push(cb); if (last) cb(last); };
  window.oeAdminCmd = cmd => new Promise(res => { const rid = Math.random().toString(36).slice(2); pending.set(rid, res); bc.postMessage({ t: 'cmd', rid, cmd }); setTimeout(() => { if (pending.has(rid)) { pending.delete(rid); res({ error: 'Das Beamer-Fenster antwortet nicht. Ist es noch offen?' }); } }, 4000); });
  bc.postMessage({ t: 'hello' });
  setInterval(() => { const el = document.getElementById('linkState'); if (!el) return; const ok = Date.now() - lastSeen < 4000; el.className = 'tag ' + (ok ? 'green' : 'red'); el.textContent = ok ? 'mit Beamer verbunden · Code ' + code : 'Beamer-Fenster nicht erreichbar'; if (!ok) bc.postMessage({ t: 'hello' }); }, 1500);
})();
