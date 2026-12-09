/* Interaktive Österreich-Karte (SVG) */
(function () {
  const M = window.MAPDATA;
  const TYPE = { solar: ['#B88A00', 'solar'], wind: ['#0B8597', 'wind'], hydro: ['#1C5FA8', 'wasser'], bio: ['#5C8A12', 'umwelt'], fossil: ['#4A5866', 'industrie'], storage: ['#2B7A4B', 'speicher'], grid: ['#C2410C', 'netz'], eff: ['#9C36B5', 'gebaeude'], heat: ['#C2255C', 'waerme'], traffic: ['#3B5BDB', 'verkehr'], gov: ['#17212B', 'kanzler'], research: ['#6741D9', 'forschung'], fossiloff: ['#AEB9C4', 'x'], h2: ['#0B8597', 'bolt'] };
  const STATE_FILL = { V: '#DCE3E9', T: '#D3DBE2', S: '#DDE4EA', O: '#D6DEE5', N: '#DAE1E8', W: '#C3CED8', B: '#D1D9E0', St: '#D8DFE6', K: '#D2DAE1' };
  const CITY = Object.fromEntries(M.CITIES.map(c => [c.id, M.proj(c.ll[0], c.ll[1])]));

  function icon(x, y, type, r, extra) {
    const t = TYPE[type] || TYPE.gov; r = r || 10;
    const sc = (r * 1.25) / 24;
    return `<g transform="translate(${x},${y})" ${extra || ''}><circle r="${r}" fill="#FFFFFF" stroke="${t[0]}" stroke-width="1.8"/><g transform="translate(${-12 * sc},${-12 * sc}) scale(${sc})"><path d="${window.ICONPATH[t[1]] || ''}" fill="none" stroke="${t[0]}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
  }

  window.MapView = function (svg) {
    const hexes = M.buildHexes(11);
    const stateCenters = {};
    hexes.forEach(h => { const c = stateCenters[h.s] || (stateCenters[h.s] = { x: 0, y: 0, n: 0 }); c.x += h.x; c.y += h.y; c.n++; });
    Object.values(stateCenters).forEach(c => { c.x /= c.n; c.y /= c.n; });
    const outline = M.OUTLINE.map(p => M.proj(p[0], p[1]));
    svg.setAttribute('viewBox', `0 0 ${M.W} ${M.H}`);
    svg.innerHTML = `
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="glow2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
        <pattern id="gridp" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#EEF1F4" stroke-width="1"/></pattern>
        <radialGradient id="vign" cx="50%" cy="50%" r="70%"><stop offset="70%" stop-color="#C8102E" stop-opacity="0"/><stop offset="100%" stop-color="#C8102E" stop-opacity=".22"/></radialGradient>
        <radialGradient id="heat" cx="60%" cy="60%" r="70%"><stop offset="0%" stop-color="#f97316" stop-opacity=".28"/><stop offset="100%" stop-color="#f97316" stop-opacity="0"/></radialGradient>
        <linearGradient id="fog" x1="0" x2="1"><stop offset="0" stop-color="#8C99A6" stop-opacity=".0"/><stop offset=".5" stop-color="#8C99A6" stop-opacity=".45"/><stop offset="1" stop-color="#8C99A6" stop-opacity=".0"/></linearGradient>
        <pattern id="scan" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="2" fill="#2B7A4B" opacity=".14"/></pattern>
      </defs>
      <style>
        .flow{animation:mdash linear infinite} @keyframes mdash{to{stroke-dashoffset:-32}}
        .blink{animation:mblink 1s infinite} @keyframes mblink{50%{opacity:.15}}
        .spin{animation:mspin 3s linear infinite;transform-box:fill-box;transform-origin:center} @keyframes mspin{to{transform:rotate(360deg)}}
        .popin{animation:mpop .8s ease-out} @keyframes mpop{0%{transform:scale(0)}70%{transform:scale(1.4)}100%{transform:scale(1)}}
        .breathe{animation:mbr 2.4s ease-in-out infinite} @keyframes mbr{50%{opacity:.55}}
        .hex{transition:fill .8s} .hex.bo{fill:#2A3440!important}
        .drift{animation:mdrift 14s linear infinite} @keyframes mdrift{from{transform:translateX(-300px)}to{transform:translateX(300px)}}
        .snow{animation:msnow 6s linear infinite} @keyframes msnow{from{transform:translateY(-40px)}to{transform:translateY(560px)}}
      </style>
      <rect width="${M.W}" height="${M.H}" fill="url(#gridp)"/>
      <path d="M${outline.map(p => p.join(',')).join('L')}Z" fill="none" stroke="#17212B" stroke-width="6" opacity=".06"/>
      <g id="hexes">${hexes.map(h => `<path class="hex st-${h.s}" d="${M.hexPath(h.x, h.y, 10.4)}" fill="${STATE_FILL[h.s]}" stroke="#FFFFFF" stroke-width="1.6"/>`).join('')}</g>
      <path d="M${outline.map(p => p.join(',')).join('L')}Z" fill="none" stroke="#4A5866" stroke-width="1.4"/>
      <g id="slabels">${Object.entries({ V: [9.82, 47.12], T: [11.55, 47.05], S: [13.2, 47.28], O: [13.85, 48.52], N: [15.35, 48.68], B: [16.42, 47.22], St: [14.75, 47.2], K: [13.95, 46.73] }).map(([k, ll]) => { const p = M.proj(ll[0], ll[1]); return `<text x="${p[0]}" y="${p[1]}" text-anchor="middle" font-size="12" letter-spacing="3" fill="#7A8794" font-weight="700" font-stretch="80%">${M.STATES[k].name.toUpperCase()}</text>`; }).join('')}</g>
      <g id="overUnder"></g>
      <g id="lines"></g>
      <g id="plants"></g>
      <g id="projects"></g>
      <g id="cities">${M.CITIES.map(c => { const p = CITY[c.id]; return `<g><circle cx="${p[0]}" cy="${p[1]}" r="${c.cap ? 6 : 4}" fill="#17212B" stroke="#FFFFFF" stroke-width="2"/><text x="${p[0] + 8}" y="${p[1] - 7}" font-size="${c.cap ? 15 : 13}" font-weight="800" fill="#17212B" stroke="#FFFFFF" stroke-width="3.5" paint-order="stroke">${c.name}</text></g>`; }).join('')}</g>
      <g id="overlay"></g>`;
    const G = id => svg.querySelector('#' + id);
    let lastProj = '', seenBuilt = new Set(), first = true;

    function update(D) {
      const sim = D.sim || {}, lines = sim.lines || [];
      // Blackout-Region
      const bo = D.country && D.country.blackoutRegion;
      svg.querySelectorAll('.hex').forEach(h => h.classList.toggle('bo', !!bo && h.classList.contains('st-' + bo)));
      // Leitungen
      let lh = '';
      lines.forEach(l => {
        const a = CITY[l.a], b = CITY[l.b]; if (!a || !b) return;
        const base = M.LINES.find(x => x.id === l.id); const up = l.cap > base.cap;
        const ratio = l.cap ? l.load / l.cap : 0;
        const col = l.damaged ? '#C8102E' : l.over ? '#C8102E' : ratio > 0.85 ? '#C77D00' : '#2B7A4B';
        const w = 2 + Math.min(4, l.cap / 8);
        lh += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#FFFFFF" stroke-width="${w + 5}" stroke-linecap="round"/>`;
        if (up) lh += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#17212B" stroke-width="${w + 4}" opacity=".18" stroke-linecap="round"/>`;
        if (l.damaged) {
          lh += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#C8102E" stroke-width="${w}" stroke-dasharray="4 9" class="blink"/>`;
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
          lh += `<g class="blink" transform="translate(${mx},${my})"><circle r="13" fill="#C8102E" stroke="#FFFFFF" stroke-width="2"/><path d="M-6,-6L6,6M6,-6L-6,6" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/></g>`;
        } else {
          const speed = Math.max(0.5, 3.2 - ratio * 2.4);
          lh += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity=".9" stroke-dasharray="10 6" class="flow" style="animation-duration:${speed}s"/>`;
          if (l.over) { const mx = a[0] + (b[0] - a[0]) * 0.62, my = a[1] + (b[1] - a[1]) * 0.62; lh += `<g class="blink" transform="translate(${mx},${my})"><rect x="-30" y="-10" width="60" height="19" rx="2" fill="#C8102E"/><text y="4" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF">Engpass</text></g>`; }
        }
      });
      G('lines').innerHTML = lh;
      // Bestehende Anlagen
      const f = sim.factors || { solar: 1, wind: 1, hydro: 1 };
      const built = new Set((D.projects || []).filter(p => p.status === 'built').map(p => p.id));
      let ph = '';
      M.PLANTS.forEach(p => {
        const [x, y] = M.proj(p.ll[0], p.ll[1]);
        let type = p.type, op = 1, cls = '', label = '';
        if (p.type === 'solar') op = 0.25 + 0.75 * Math.min(1, f.solar);
        if (p.type === 'wind') op = 0.25 + 0.75 * Math.min(1, f.wind);
        if (p.type === 'hydro') op = 0.3 + 0.7 * Math.min(1, f.hydro);
        if (p.type === 'fossil') {
          const off = (p.id === 'p_timelkam' && built.has('u_timelkam')) || (p.id === 'p_mellach' && built.has('u_mellach'));
          if (p.id === 'p_simmering' && built.has('k_h2kw')) { type = 'h2'; label = 'H₂'; }
          if (off) { type = 'fossiloff'; op = 0.6; label = 'stillgelegt'; }
          else if (type === 'fossil') { const load = sim.fossilCap ? sim.fossil / sim.fossilCap : 0; op = 0.45 + 0.55 * load; if (load > 0.6) ph += `<circle cx="${x}" cy="${y}" r="${14 + load * 8}" fill="#4A5866" opacity=".10" class="breathe"/>`; }
        }
        if (p.type === 'storage') {
          const pct = sim.storageCap ? sim.charge / sim.storageCap : 0;
          ph += `<rect x="${x - 15}" y="${y + 13}" width="30" height="5" rx="2" fill="#FFFFFF" stroke="#2B7A4B" stroke-width="1"/><rect x="${x - 15}" y="${y + 13}" width="${30 * pct}" height="5" rx="1" fill="#2B7A4B"/>`;
          if (sim.storageOut > 0) ph += `<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#2B7A4B" stroke-width="2.5" class="breathe"/>`;
          if (sim.chargeIn > 0) ph += `<circle cx="${x}" cy="${y}" r="16" fill="none" stroke="#1C5FA8" stroke-width="1.5" stroke-dasharray="3 3" class="spin"/>`;
        }
        ph += icon(x, y, type, 9 + Math.min(5, p.cap / 5), `opacity="${op}"`);
        if (label) ph += `<text x="${x}" y="${y + 25}" text-anchor="middle" font-size="10" font-weight="700" fill="#4A5866" stroke="#FFFFFF" stroke-width="3" paint-order="stroke">${label}</text>`;
      });
      G('plants').innerHTML = ph;
      // Neue Projekte
      const projs = (D.projects || []).filter(p => p.ll && p.type !== 'fossiloff');
      const key = JSON.stringify(projs.map(p => [p.id, p.status, p.pct, p.flawed]));
      if (key !== lastProj) {
        lastProj = key;
        let h = '';
        const placed = [];
        projs.forEach(p => {
          let [x, y] = M.proj(p.ll[0], p.ll[1]);
          for (let k = 0; k < 6 && placed.some(q => Math.hypot(q[0] - x, q[1] - y) < 26); k++) { x += 20 * Math.cos(k * 2.1); y += 20 * Math.sin(k * 2.1); }
          placed.push([x, y]);
          if (p.status === 'building') {
            h += `<g><circle cx="${x}" cy="${y}" r="15" fill="none" stroke="${(TYPE[p.type] || TYPE.gov)[0]}" stroke-width="2" stroke-dasharray="5 5" class="spin"/>${icon(x, y, p.type, 9, 'opacity=".55"')}<text x="${x}" y="${y + 27}" text-anchor="middle" font-size="10" font-weight="800" fill="#A86A00" stroke="#FFFFFF" stroke-width="3" paint-order="stroke">Bau ${p.pct} %</text></g>`;
          } else {
            const isNew = !seenBuilt.has(p.id) && !first; seenBuilt.add(p.id);
            h += `<g>${isNew ? `<circle cx="${x}" cy="${y}" r="26" fill="${(TYPE[p.type] || TYPE.gov)[0]}" opacity=".25" class="breathe"/>` : ''}<g class="${isNew ? 'popin' : ''}" style="transform-box:fill-box;transform-origin:center">${icon(x, y, p.type, 11)}</g>${p.flawed ? `<text x="${x}" y="${y - 16}" text-anchor="middle" font-size="15" font-weight="900" fill="#C8102E">!</text>` : ''}</g>`;
          }
        });
        G('projects').innerHTML = h;
        first = false;
      }
      // Krisen-Overlays
      const ev = (D.events || [])[0];
      let oh = '';
      if (ev) {
        oh += `<rect width="${M.W}" height="${M.H}" fill="url(#vign)" class="breathe" pointer-events="none"/>`;
        if (ev.defId === 'dunkelflaute' || ev.defId === 'final') { oh += `<g class="drift" opacity=".9"><rect x="0" y="120" width="${M.W}" height="320" fill="url(#fog)"/><rect x="-200" y="200" width="${M.W}" height="200" fill="url(#fog)"/></g>`; }
        if (ev.defId === 'hitze') oh += `<rect width="${M.W}" height="${M.H}" fill="url(#heat)"/>`;
        if (ev.defId === 'kaelte' || ev.defId === 'final') { for (let i = 0; i < 40; i++) oh += `<text x="${(i * 97) % M.W}" y="0" font-size="${10 + (i % 3) * 4}" fill="#5B8DC4" opacity=".6" class="snow" style="animation-delay:-${(i * 0.37) % 6}s;animation-duration:${5 + (i % 4)}s">❄</text>`; }
        if (ev.defId === 'cyber') oh += `<rect width="${M.W}" height="${M.H}" fill="url(#scan)" class="blink"/>`;
        if (ev.defId === 'hochwasser') oh += `<rect width="${M.W}" height="${M.H}" fill="#1C5FA8" opacity=".10" class="breathe"/>`;
        if (ev.defId === 'protest') { [[16.6, 48.0], [16.3, 47.6], [15.6, 48.5]].forEach(ll => { const [x, y] = M.proj(ll[0], ll[1]); oh += `<g class="blink" transform="translate(${x},${y - 24})"><rect x="-30" y="-11" width="60" height="20" rx="2" fill="#A86A00"/><text y="4" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF">Protest</text></g>`; }); }
      }
      if (bo) { const c = stateCenters[bo]; if (c) oh += `<g class="blink"><rect x="${c.x - 50}" y="${c.y - 16}" width="100" height="26" rx="2" fill="#17212B"/><text x="${c.x}" y="${c.y + 2}" text-anchor="middle" font-size="14" font-weight="900" fill="#FFFFFF">Blackout</text></g>`; }
      G('overlay').innerHTML = oh;
    }
    return { update };
  };
})();
