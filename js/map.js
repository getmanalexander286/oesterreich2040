/* Interaktive Österreich-Karte (SVG) */
(function () {
  const M = window.MAPDATA;
  const TYPE = { solar: ['#fde047', 'solar'], wind: ['#67e8f9', 'wind'], hydro: ['#60a5fa', 'wasser'], bio: ['#84cc16', 'umwelt'], fossil: ['#9ca3af', 'industrie'], storage: ['#a3e635', 'speicher'], grid: ['#fb923c', 'netz'], eff: ['#f472b6', 'gebaeude'], heat: ['#fb7185', 'waerme'], traffic: ['#818cf8', 'verkehr'], gov: ['#e2e8f0', 'kanzler'], research: ['#c084fc', 'forschung'], fossiloff: ['#64748b', 'x'], h2: ['#38bdf8', 'bolt'] };
  const STATE_FILL = { V: '#122c45', T: '#11324a', S: '#153752', O: '#123049', N: '#112b43', W: '#1d4a6e', B: '#173843', St: '#13334a', K: '#16364e' };
  const CITY = Object.fromEntries(M.CITIES.map(c => [c.id, M.proj(c.ll[0], c.ll[1])]));

  function icon(x, y, type, r, extra) {
    const t = TYPE[type] || TYPE.gov; r = r || 10;
    const sc = (r * 1.25) / 24;
    return `<g transform="translate(${x},${y})" ${extra || ''}><circle r="${r}" fill="#07101f" stroke="${t[0]}" stroke-width="1.6"/><g transform="translate(${-12 * sc},${-12 * sc}) scale(${sc})"><path d="${window.ICONPATH[t[1]] || ''}" fill="none" stroke="${t[0]}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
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
        <pattern id="gridp" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#0f1d36" stroke-width="1"/></pattern>
        <radialGradient id="vign" cx="50%" cy="50%" r="70%"><stop offset="60%" stop-color="#ef4444" stop-opacity="0"/><stop offset="100%" stop-color="#ef4444" stop-opacity=".55"/></radialGradient>
        <radialGradient id="heat" cx="60%" cy="60%" r="70%"><stop offset="0%" stop-color="#f97316" stop-opacity=".28"/><stop offset="100%" stop-color="#f97316" stop-opacity="0"/></radialGradient>
        <linearGradient id="fog" x1="0" x2="1"><stop offset="0" stop-color="#94a3b8" stop-opacity=".0"/><stop offset=".5" stop-color="#94a3b8" stop-opacity=".35"/><stop offset="1" stop-color="#94a3b8" stop-opacity=".0"/></linearGradient>
        <pattern id="scan" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="2" fill="#22c55e" opacity=".12"/></pattern>
      </defs>
      <style>
        .flow{animation:mdash linear infinite} @keyframes mdash{to{stroke-dashoffset:-32}}
        .blink{animation:mblink 1s infinite} @keyframes mblink{50%{opacity:.15}}
        .spin{animation:mspin 3s linear infinite;transform-box:fill-box;transform-origin:center} @keyframes mspin{to{transform:rotate(360deg)}}
        .popin{animation:mpop .8s ease-out} @keyframes mpop{0%{transform:scale(0)}70%{transform:scale(1.4)}100%{transform:scale(1)}}
        .breathe{animation:mbr 2.4s ease-in-out infinite} @keyframes mbr{50%{opacity:.55}}
        .hex{transition:fill .8s} .hex.bo{fill:#020409!important;animation:mblink 1.4s infinite}
        .drift{animation:mdrift 14s linear infinite} @keyframes mdrift{from{transform:translateX(-300px)}to{transform:translateX(300px)}}
        .snow{animation:msnow 6s linear infinite} @keyframes msnow{from{transform:translateY(-40px)}to{transform:translateY(560px)}}
      </style>
      <rect width="${M.W}" height="${M.H}" fill="url(#gridp)"/>
      <path d="M${outline.map(p => p.join(',')).join('L')}Z" fill="none" stroke="#22d3ee" stroke-width="7" opacity=".18" filter="url(#glow2)"/>
      <g id="hexes">${hexes.map(h => `<path class="hex st-${h.s}" d="${M.hexPath(h.x, h.y, 10.4)}" fill="${STATE_FILL[h.s]}" stroke="#08121f" stroke-width="1.2"/>`).join('')}</g>
      <path d="M${outline.map(p => p.join(',')).join('L')}Z" fill="none" stroke="#38bdf8" stroke-width="1.6" opacity=".75"/>
      <g id="slabels">${Object.entries({ V: [9.82, 47.12], T: [11.55, 47.05], S: [13.2, 47.28], O: [13.85, 48.52], N: [15.35, 48.68], B: [16.42, 47.22], St: [14.75, 47.2], K: [13.95, 46.73] }).map(([k, ll]) => { const p = M.proj(ll[0], ll[1]); return `<text x="${p[0]}" y="${p[1]}" text-anchor="middle" font-size="12" letter-spacing="3" fill="#3f5a80" font-weight="700">${M.STATES[k].name.toUpperCase()}</text>`; }).join('')}</g>
      <g id="overUnder"></g>
      <g id="lines"></g>
      <g id="plants"></g>
      <g id="projects"></g>
      <g id="cities">${M.CITIES.map(c => { const p = CITY[c.id]; return `<g><circle cx="${p[0]}" cy="${p[1]}" r="${c.cap ? 6 : 4}" fill="#e2e8f0" stroke="#0b1426" stroke-width="2"/><text x="${p[0] + 8}" y="${p[1] - 7}" font-size="${c.cap ? 14 : 12}" font-weight="700" fill="#e2e8f0" stroke="#050a14" stroke-width="3" paint-order="stroke">${c.name}</text></g>`; }).join('')}</g>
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
        const col = l.damaged ? '#ef4444' : l.over ? '#ef4444' : ratio > 0.85 ? '#f59e0b' : '#22c55e';
        const w = 2 + Math.min(4, l.cap / 8);
        lh += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#0a1a33" stroke-width="${w + 5}" stroke-linecap="round"/>`;
        if (up) lh += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#22d3ee" stroke-width="${w + 3}" opacity=".35" stroke-linecap="round" filter="url(#glow)"/>`;
        if (l.damaged) {
          lh += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#ef4444" stroke-width="${w}" stroke-dasharray="4 9" class="blink"/>`;
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
          lh += `<g class="blink" transform="translate(${mx},${my})"><circle r="13" fill="#450a0a" stroke="#ef4444" stroke-width="2"/><path d="M-6,-6L6,6M6,-6L-6,6" stroke="#fecaca" stroke-width="3" stroke-linecap="round"/></g>`;
        } else {
          const speed = Math.max(0.5, 3.2 - ratio * 2.4);
          lh += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity=".9" stroke-dasharray="10 6" class="flow" style="animation-duration:${speed}s" ${l.over ? 'filter="url(#glow)"' : ''}/>`;
          if (l.over) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; lh += `<g class="blink" transform="translate(${mx},${my})"><rect x="-26" y="-10" width="52" height="18" rx="5" fill="#450a0a" stroke="#ef4444"/><text y="3" text-anchor="middle" font-size="10" font-weight="800" fill="#fecaca">ENGPASS</text></g>`; }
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
          else if (type === 'fossil') { const load = sim.fossilCap ? sim.fossil / sim.fossilCap : 0; op = 0.45 + 0.55 * load; if (load > 0.6) ph += `<circle cx="${x}" cy="${y}" r="${14 + load * 8}" fill="#9ca3af" opacity=".12" class="breathe"/>`; }
        }
        if (p.type === 'storage') {
          const pct = sim.storageCap ? sim.charge / sim.storageCap : 0;
          ph += `<rect x="${x - 15}" y="${y + 13}" width="30" height="5" rx="2" fill="#0b1426" stroke="#a3e635" stroke-width=".8"/><rect x="${x - 15}" y="${y + 13}" width="${30 * pct}" height="5" rx="2" fill="#a3e635"/>`;
          if (sim.storageOut > 0) ph += `<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#a3e635" stroke-width="2" class="breathe"/>`;
          if (sim.chargeIn > 0) ph += `<circle cx="${x}" cy="${y}" r="16" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="3 3" class="spin"/>`;
        }
        ph += icon(x, y, type, 9 + Math.min(5, p.cap / 5), `opacity="${op}"`);
        if (label) ph += `<text x="${x}" y="${y + 24}" text-anchor="middle" font-size="9" fill="#94a3b8">${label}</text>`;
      });
      G('plants').innerHTML = ph;
      // Neue Projekte
      const projs = (D.projects || []).filter(p => p.ll && p.type !== 'fossiloff');
      const key = JSON.stringify(projs.map(p => [p.id, p.status, p.pct, p.flawed]));
      if (key !== lastProj) {
        lastProj = key;
        let h = '';
        projs.forEach(p => {
          const [x, y] = M.proj(p.ll[0], p.ll[1]);
          if (p.status === 'building') {
            h += `<g><circle cx="${x}" cy="${y}" r="15" fill="none" stroke="${(TYPE[p.type] || TYPE.gov)[0]}" stroke-width="2" stroke-dasharray="5 5" class="spin"/>${icon(x, y, p.type, 9, 'opacity=".55"')}<text x="${x}" y="${y + 27}" text-anchor="middle" font-size="10" font-weight="700" fill="#fbbf24" stroke="#050a14" stroke-width="3" paint-order="stroke">BAU ${p.pct}%</text></g>`;
          } else {
            const isNew = !seenBuilt.has(p.id) && !first; seenBuilt.add(p.id);
            h += `<g>${isNew ? `<circle cx="${x}" cy="${y}" r="26" fill="${(TYPE[p.type] || TYPE.gov)[0]}" opacity=".25" class="breathe"/>` : ''}<g class="${isNew ? 'popin' : ''}" style="transform-box:fill-box;transform-origin:center">${icon(x, y, p.type, 11)}</g>${p.flawed ? `<text x="${x}" y="${y - 16}" text-anchor="middle" font-size="14" fill="#ef4444">⚠</text>` : ''}</g>`;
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
        if (ev.defId === 'kaelte' || ev.defId === 'final') { for (let i = 0; i < 40; i++) oh += `<text x="${(i * 97) % M.W}" y="0" font-size="${10 + (i % 3) * 4}" fill="#e0f2fe" opacity=".55" class="snow" style="animation-delay:-${(i * 0.37) % 6}s;animation-duration:${5 + (i % 4)}s">❄</text>`; }
        if (ev.defId === 'cyber') oh += `<rect width="${M.W}" height="${M.H}" fill="url(#scan)" class="blink"/>`;
        if (ev.defId === 'hochwasser') oh += `<rect width="${M.W}" height="${M.H}" fill="#1d4ed8" opacity=".12" class="breathe"/>`;
        if (ev.defId === 'protest') { [[16.6, 48.0], [16.3, 47.6], [15.6, 48.5]].forEach(ll => { const [x, y] = M.proj(ll[0], ll[1]); oh += `<g class="blink" transform="translate(${x},${y - 24})"><rect x="-30" y="-11" width="60" height="20" rx="5" fill="#7c2d12" stroke="#fb923c"/><text y="4" text-anchor="middle" font-size="10" font-weight="800" fill="#fed7aa">PROTEST</text></g>`; }); }
      }
      if (bo) { const c = stateCenters[bo]; if (c) oh += `<g class="blink"><rect x="${c.x - 55}" y="${c.y - 16}" width="110" height="26" rx="6" fill="#000" stroke="#ef4444" stroke-width="2"/><text x="${c.x}" y="${c.y + 2}" text-anchor="middle" font-size="13" font-weight="900" fill="#f87171">BLACKOUT</text></g>`; }
      G('overlay').innerHTML = oh;
    }
    return { update };
  };
})();
