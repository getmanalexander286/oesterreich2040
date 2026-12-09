/* Gemeinsame Hilfen: Icons, Verbindung, Sound, Sprachausgabe */
(function () {
  const P = {
    kanzler: 'M3 21h18M5 21V11M9.5 21V11M14.5 21V11M19 21V11M2 11l10-7 10 7z',
    solar: 'M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 1.5v2.5M12 20v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M1.5 12H4M20 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8',
    wind: 'M3 8.5h10.5a2.5 2.5 0 1 0-2.5-2.5M3 12.5h15.5a3 3 0 1 1-3 3M3 16.5h7',
    wasser: 'M12 2.5C8.2 7.6 6 10.9 6 14.2a6 6 0 0 0 12 0c0-3.3-2.2-6.6-6-11.7zM9.2 15.2a2.8 2.8 0 0 0 2.8 2.6',
    speicher: 'M3 7.5h15v9H3zM18 10.5h2.5v3H18M6.5 10.5v3M9.5 10.5v3M12.5 10.5v3',
    netz: 'M12 2L7.5 22M12 2l4.5 20M8.6 17h6.8M9.6 12h4.8M5.5 6.5h13M10.3 6.5l3.4 5.5M13.7 6.5l-3.4 5.5',
    finanzen: 'M17.5 6.8A6.5 6.5 0 1 0 17.5 17.2M4 10.2h9.5M4 13.8h9.5',
    umwelt: 'M5 19.5c0-8.5 5.5-14.5 15-15.5-.8 9.8-6.8 15.5-15 15.5zM5 19.5l7.5-7.5',
    industrie: 'M2.5 21V10.5l6 3.6v-3.6l6 3.6V6.5l7 3.5V21zM2.5 21h19M7 17.5h2M12 17.5h2M17 17.5h2',
    krise: 'M12 3L22 20.5H2zM12 9.5v5M12 17.6v.1',
    waerme: 'M12 2.5c.8 3.8 5 6 5 10.8a5 5 0 0 1-10 0c0-2.6 1.6-3.9 2-6.3 1.7 1 2.6 2.6 2.8 4.5.9-1.7.5-5.6.2-9z',
    komm: 'M3 10v4h3.5l8 5V5l-8 5zM18 8.5a4.5 4.5 0 0 1 0 7M6.5 14l1.2 6h2.6l-1-6',
    verkehr: 'M4 16.5l1.8-5.5h12.4l1.8 5.5M3 16.5h18v3.5H3zM7 20v1.5M17 20v1.5M7.5 18.2h.1M16.5 18.2h.1M11 4l-2 4h4l-2 3',
    gebaeude: 'M3 11.2L12 3.5l9 7.7M5.2 9.5V21h13.6V9.5M10 21v-6h4v6',
    forschung: 'M9 3h6M10 3v6.2L4.8 18.8A2 2 0 0 0 6.6 21.8h10.8a2 2 0 0 0 1.8-3L14 9.2V3M7.5 15h9',
    bolt: 'M13 2L4 14h7l-1 8 9-12h-7z', check: 'M4.5 12.5l5 5 10-11', x: 'M6 6l12 12M18 6L6 18', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5.5l3.5 2',
    msg: 'M4 4.5h16v11H9l-5 4z', vote: 'M4 11.5l4.5 4.5L20 5M4 20h16', map: 'M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5zM9 4v13.5M15 6.5V20',
    info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7.6v.1', target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 11.5v1',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', send: 'M3 11.5L21 3l-8.5 18-2-7.5z', help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.3a2.6 2.6 0 1 1 3.6 2.4c-.7.3-1.1.9-1.1 1.6v.6M12 16.8v.1',
    sound: 'M4 9.5v5h3.5L13 19V5L7.5 9.5zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12', mute: 'M4 9.5v5h3.5L13 19V5L7.5 9.5zM17 9.5l5 5M22 9.5l-5 5',
    flag: 'M5 21V4M5 4h12l-2.5 4L17 12H5', lock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11', co2: 'M7 15.5a4 4 0 1 1 0-7M14 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M19.5 15.5h2.5l-2.5 3h2.5',
    people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.5-3.6 3.2-5.5 6.5-5.5s6 1.9 6.5 5.5M16 4.5a3.3 3.3 0 0 1 0 6.3M18 14.8c2 .6 3.3 2.2 3.6 5.2',
    euro: 'M17.5 6.8A6.5 6.5 0 1 0 17.5 17.2M4 10.2h9.5M4 13.8h9.5', grid: 'M12 2L7.5 22M12 2l4.5 20M8.6 17h6.8M9.6 12h4.8M5.5 6.5h13',
    play: 'M7 4.5v15l12-7.5z', pause: 'M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z'
  };
  window.ICONPATH = P;
  window.ICON = function (name, cls) { return `<svg class="icon ${cls || ''}" viewBox="0 0 24 24"><path d="${P[name] || P.info}"/></svg>`; };
  window.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); };
  window.de = function (n, d = 1) { if (n == null || isNaN(n)) return '–'; if (Math.abs(n) < Math.pow(10, -d) / 2) n = 0; return Number(n).toLocaleString('de-AT', { maximumFractionDigits: d, minimumFractionDigits: 0 }); };
  window.mmss = function (sec) { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60), s = sec % 60; return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); };
  window.$ = (sel, root) => (root || document).querySelector(sel);
  window.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  // Toasts
  window.toast = function (text, kind) {
    let w = $('.toast-wrap'); if (!w) { w = document.createElement('div'); w.className = 'toast-wrap'; document.body.appendChild(w); }
    const t = document.createElement('div'); t.className = 'toast ' + (kind || ''); t.textContent = text; w.appendChild(t);
    setTimeout(() => t.remove(), 3800);
  };

  // Verbindung (Server-Sent Events)
  window.connect = function (params, onData) {
    let es, banner, lastOk = Date.now();
    const show = (on) => { if (on && !banner) { banner = document.createElement('div'); banner.className = 'conn'; banner.textContent = 'Verbindung zum Spielserver unterbrochen – verbinde neu …'; document.body.appendChild(banner); } if (!on && banner) { banner.remove(); banner = null; } };
    function open() {
      es = new EventSource('/api/stream?' + new URLSearchParams(params).toString());
      es.onmessage = (ev) => { lastOk = Date.now(); show(false); try { onData(JSON.parse(ev.data)); } catch (e) { console.error(e); } };
      es.onerror = () => { show(true); if (es.readyState === 2) { setTimeout(open, 2500); } };
    }
    open();
    setInterval(() => { if (Date.now() - lastOk > 25000) { show(true); try { es.close(); } catch (e) { } open(); lastOk = Date.now(); } }, 5000);
  };
  window.api = async function (url, data) {
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data || {}) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok && !j.error) j.error = 'Fehler ' + r.status;
      return j;
    } catch (e) { return { error: 'Keine Verbindung zum Server.' }; }
  };

  // Sound (synthetisch, keine Audiodateien nötig)
  const Snd = {
    ctx: null, vol: Number(localStorage.getItem('oe_vol') || 0.6), muted: localStorage.getItem('oe_mute') === '1',
    init() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
    setVol(v) { this.vol = v; localStorage.setItem('oe_vol', v); }, setMute(m) { this.muted = m; localStorage.setItem('oe_mute', m ? '1' : '0'); if (m && window.speechSynthesis) speechSynthesis.cancel(); },
    tone(f, dur, type, vol, delay, slide) {
      if (!this.ctx || this.muted) return; const c = this.ctx, t = c.currentTime + (delay || 0);
      const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      const v = (vol || 0.3) * this.vol; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
    },
    noise(dur, vol, delay, from, to) {
      if (!this.ctx || this.muted) return; const c = this.ctx, t = c.currentTime + (delay || 0);
      const b = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(from || 400, t); f.frequency.exponentialRampToValueAtTime(to || 2000, t + dur);
      const g = c.createGain(); g.gain.setValueAtTime((vol || 0.2) * this.vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + dur);
    },
    play(type) {
      switch (type) {
        case 'start': for (let i = 0; i < 3; i++) { this.tone(620, 0.45, 'sawtooth', 0.18, i * 0.6, 880); this.tone(310, 0.45, 'square', 0.06, i * 0.6, 440); } break;
        case 'crisis': case 'alert': for (let i = 0; i < 4; i++) { this.tone(i % 2 ? 660 : 880, 0.32, 'square', 0.12, i * 0.34); } break;
        case 'news': this.tone(988, 0.25, 'sine', 0.25); this.tone(784, 0.45, 'sine', 0.25, 0.22); break;
        case 'phase': this.noise(0.9, 0.18, 0, 200, 3000); this.tone(392, 0.5, 'triangle', 0.2, 0.3); this.tone(523, 0.7, 'triangle', 0.2, 0.55); break;
        case 'correct': this.tone(523, 0.12, 'triangle', 0.28); this.tone(659, 0.12, 'triangle', 0.28, 0.1); this.tone(784, 0.25, 'triangle', 0.28, 0.2); break;
        case 'wrong': this.tone(180, 0.35, 'sawtooth', 0.18); this.tone(140, 0.4, 'sawtooth', 0.14, 0.12); break;
        case 'request': case 'message': case 'warn': this.tone(880, 0.09, 'sine', 0.22); this.tone(1320, 0.14, 'sine', 0.2, 0.09); break;
        case 'rejected': this.tone(392, 0.18, 'triangle', 0.2); this.tone(311, 0.3, 'triangle', 0.2, 0.15); break;
        case 'vote': this.tone(220, 1.2, 'sine', 0.3); this.tone(330, 1.2, 'sine', 0.15); this.tone(440, 1.0, 'sine', 0.08, 0.05); break;
        case 'built': this.tone(392, 0.18, 'triangle', 0.22); this.tone(523, 0.18, 'triangle', 0.22, 0.12); this.tone(659, 0.18, 'triangle', 0.22, 0.24); this.tone(784, 0.4, 'triangle', 0.22, 0.36); break;
        case 'buildstart': this.tone(300, 0.12, 'square', 0.08); this.tone(300, 0.12, 'square', 0.08, 0.16); break;
        case 'blackout': this.tone(440, 1.4, 'sawtooth', 0.22, 0, 40); this.noise(1.2, 0.25, 0.1, 2000, 100); break;
        case 'digit': this.tone(1046, 0.15, 'sine', 0.3); this.tone(1568, 0.35, 'sine', 0.25, 0.1); break;
        case 'success': case 'mission': this.tone(523, 0.15, 'triangle', 0.22); this.tone(784, 0.3, 'triangle', 0.22, 0.13); break;
        case 'ability': this.noise(0.5, 0.12, 0, 600, 4000); this.tone(660, 0.3, 'sine', 0.18, 0.1, 990); break;
        case 'final': [392, 494, 587, 784].forEach((f, i) => this.tone(f, 0.35, 'sawtooth', 0.12, i * 0.22)); break;
        case 'victory': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone(f, i === 5 ? 1.2 : 0.22, 'triangle', 0.3, i * 0.18)); this.tone(262, 1.6, 'sine', 0.2, 0.9); break;
        case 'tick': this.tone(1200, 0.05, 'square', 0.07); break;
        case 'join': this.tone(660, 0.1, 'sine', 0.15); break;
      }
    }
  };
  window.SND = Snd;

  // Sprachausgabe (Deutsch)
  const TTS = {
    on: localStorage.getItem('oe_tts') !== '0', voice: null,
    pickVoice() { if (!window.speechSynthesis) return; const vs = speechSynthesis.getVoices(); this.voice = vs.find(v => /de[-_]AT/i.test(v.lang)) || vs.find(v => /de[-_]DE/i.test(v.lang) && /Google|Microsoft|Natural/i.test(v.name)) || vs.find(v => /^de/i.test(v.lang)) || null; },
    say(text) {
      if (!this.on || Snd.muted || !window.speechSynthesis || !text) return;
      if (!this.voice) this.pickVoice();
      if (speechSynthesis.speaking && speechSynthesis.pending) speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = 'de-AT'; if (this.voice) u.voice = this.voice; u.rate = 1.0; u.pitch = 0.95; u.volume = Math.min(1, Snd.vol + 0.2);
      speechSynthesis.speak(u);
    },
    set(on) { this.on = on; localStorage.setItem('oe_tts', on ? '1' : '0'); if (!on && window.speechSynthesis) speechSynthesis.cancel(); }
  };
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => TTS.pickVoice();
  window.TTS = TTS;

  // Effekte aus dem Spielzustand abspielen (nur neue)
  let seenFx = null;
  window.handleFx = function (list, cb) {
    if (!list) return;
    const ids = list.map(f => Number(String(f.id).slice(1)));
    if (seenFx === null) { seenFx = Math.max(0, ...ids); return; }
    list.forEach((f, i) => { if (ids[i] > seenFx) { seenFx = ids[i]; cb(f); } });
  };

  window.volumeControl = function (el, withTts) {
    el.innerHTML = `<span class="vol"><button class="btn sm ghost" data-mute title="Ton an/aus">${ICON(Snd.muted ? 'mute' : 'sound')}</button><input type="range" min="0" max="1" step="0.05" value="${Snd.vol}" title="Lautstärke">${withTts ? `<label class="small"><input type="checkbox" data-tts ${TTS.on ? 'checked' : ''}> Sprache</label>` : ''}</span>`;
    el.querySelector('[data-mute]').onclick = (e) => { Snd.init(); Snd.setMute(!Snd.muted); e.currentTarget.innerHTML = ICON(Snd.muted ? 'mute' : 'sound'); };
    el.querySelector('input[type=range]').oninput = (e) => { Snd.init(); Snd.setVol(Number(e.target.value)); };
    const t = el.querySelector('[data-tts]'); if (t) t.onchange = (e) => TTS.set(e.target.checked);
  };
  document.addEventListener('pointerdown', () => Snd.init(), { once: false });
})();
