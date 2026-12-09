/* Gemeinsame Kartendaten (Server + Browser). Koordinaten: [Längengrad, Breitengrad] */
(function (root) {
  const W = 1000, H = 540;
  function proj(lon, lat) {
    return [Math.round(((lon - 9.4) * 0.676 * 187) * 10) / 10, Math.round(((49.15 - lat) * 187) * 10) / 10];
  }
  const OUTLINE = [[9.55,47.53],[9.75,47.58],[9.97,47.55],[10.2,47.38],[10.45,47.56],[10.9,47.5],[11.25,47.42],[11.6,47.58],[12.2,47.7],[12.5,47.68],[12.75,47.67],[12.95,47.52],[13.08,47.7],[13.0,47.85],[12.92,47.95],[12.98,48.2],[13.3,48.3],[13.45,48.57],[13.84,48.77],[14.3,48.55],[14.7,48.6],[15.03,49.02],[15.6,48.9],[16.1,48.75],[16.5,48.78],[16.9,48.6],[16.95,48.3],[17.08,48.12],[17.16,48.0],[17.05,47.85],[17.05,47.7],[16.75,47.68],[16.65,47.6],[16.45,47.4],[16.5,47.2],[16.3,47.0],[16.05,46.85],[16.0,46.68],[15.65,46.7],[15.4,46.65],[15.0,46.6],[14.6,46.43],[14.15,46.44],[13.7,46.52],[13.3,46.56],[12.9,46.62],[12.4,46.7],[12.15,46.9],[11.75,46.97],[11.5,47.0],[11.1,46.9],[10.75,46.8],[10.47,46.86],[10.1,46.85],[9.85,46.95],[9.6,47.05],[9.53,47.27]];

  const STATES = {
    V: { name: 'Vorarlberg', seeds: [[9.85,47.25],[9.8,47.45]] },
    T: { name: 'Tirol', seeds: [[10.6,47.2],[11.4,47.27],[12.0,47.45],[10.9,47.05],[11.8,47.15],[12.5,46.88],[12.3,46.78]] },
    S: { name: 'Salzburg', seeds: [[13.05,47.8],[13.2,47.35],[12.8,47.25],[13.6,47.2],[12.95,47.45]] },
    O: { name: 'Oberösterreich', seeds: [[14.0,48.2],[13.5,48.2],[14.3,48.5],[13.7,47.8],[14.4,47.8],[13.3,48.0]] },
    N: { name: 'Niederösterreich', seeds: [[15.6,48.3],[15.2,48.6],[16.0,48.6],[15.7,47.9],[16.1,47.85],[16.7,48.3],[15.1,48.05],[16.6,48.6]] },
    W: { name: 'Wien', seeds: [[16.37,48.21]] },
    B: { name: 'Burgenland', seeds: [[16.75,47.85],[16.4,47.4],[16.25,47.08],[16.6,47.65]] },
    St: { name: 'Steiermark', seeds: [[15.4,47.1],[14.6,47.3],[15.0,47.5],[15.8,47.2],[14.0,47.45],[15.6,46.85]] },
    K: { name: 'Kärnten', seeds: [[14.3,46.7],[13.6,46.8],[14.8,46.7],[13.2,46.85]] }
  };

  const CITIES = [
    { id: 'wien', name: 'Wien', ll: [16.37,48.21], cap: true, state: 'W' },
    { id: 'graz', name: 'Graz', ll: [15.44,47.07], state: 'St' },
    { id: 'linz', name: 'Linz', ll: [14.29,48.31], state: 'O' },
    { id: 'salzburg', name: 'Salzburg', ll: [13.04,47.8], state: 'S' },
    { id: 'innsbruck', name: 'Innsbruck', ll: [11.39,47.27], state: 'T' },
    { id: 'klagenfurt', name: 'Klagenfurt', ll: [14.31,46.62], state: 'K' },
    { id: 'stpoelten', name: 'St. Pölten', ll: [15.63,48.2], state: 'N' },
    { id: 'bregenz', name: 'Bregenz', ll: [9.75,47.5], state: 'V' },
    { id: 'eisenstadt', name: 'Eisenstadt', ll: [16.52,47.85], state: 'B' },
    { id: 'lienz', name: 'Lienz', ll: [12.77,46.83], state: 'T' }
  ];

  // Hochspannungsleitungen (Spielwerte, Kapazität und Grundlast in Energieeinheiten EE)
  const LINES = [
    { id: 'L1', name: 'Arlberg (Bregenz–Innsbruck)', a: 'bregenz', b: 'innsbruck', cap: 14, base: 9 },
    { id: 'L2', name: 'Inntal (Innsbruck–Salzburg)', a: 'innsbruck', b: 'salzburg', cap: 16, base: 12 },
    { id: 'L3', name: 'Salzburgleitung (Salzburg–Linz)', a: 'salzburg', b: 'linz', cap: 18, base: 19 },
    { id: 'L4', name: 'Donauachse West (Linz–St. Pölten)', a: 'linz', b: 'stpoelten', cap: 22, base: 16 },
    { id: 'L5', name: 'Donauachse Ost (St. Pölten–Wien)', a: 'stpoelten', b: 'wien', cap: 24, base: 17 },
    { id: 'L6', name: 'Wien–Burgenland', a: 'wien', b: 'eisenstadt', cap: 15, base: 11 },
    { id: 'L7', name: 'Südbahn (Wien–Graz)', a: 'wien', b: 'graz', cap: 18, base: 13 },
    { id: 'L8', name: 'Koralm (Graz–Klagenfurt)', a: 'graz', b: 'klagenfurt', cap: 14, base: 15 },
    { id: 'L9', name: 'Tauern (Salzburg–Klagenfurt)', a: 'salzburg', b: 'klagenfurt', cap: 13, base: 10 },
    { id: 'L10', name: 'Drautal (Klagenfurt–Lienz)', a: 'klagenfurt', b: 'lienz', cap: 10, base: 6 },
    { id: 'L11', name: 'Pyhrn (Linz–Graz)', a: 'linz', b: 'graz', cap: 13, base: 9 },
    { id: 'L12', name: 'Burgenland-Süd (Eisenstadt–Graz)', a: 'eisenstadt', b: 'graz', cap: 10, base: 11 }
  ];

  // Bestehende Anlagen 2040 (Spielwerte)
  const PLANTS = [
    { id: 'p_simmering', name: 'Gaskraftwerk Simmering', type: 'fossil', ll: [16.43,48.15], cap: 18 },
    { id: 'p_mellach', name: 'Gaskraftwerk Mellach', type: 'fossil', ll: [15.48,46.93], cap: 15 },
    { id: 'p_timelkam', name: 'Gaskraftwerk Timelkam', type: 'fossil', ll: [13.6,48.0], cap: 12 },
    { id: 'p_donau', name: 'Donaukraftwerke', type: 'hydro', ll: [15.05,48.17], cap: 18 },
    { id: 'p_kaprun', name: 'Speicherkraftwerk Kaprun', type: 'hydro', ll: [12.72,47.22], cap: 8 },
    { id: 'p_malta', name: 'Kraftwerk Malta', type: 'hydro', ll: [13.4,47.05], cap: 5 },
    { id: 'p_inn', name: 'Innkraftwerke', type: 'hydro', ll: [11.05,47.25], cap: 4 },
    { id: 'p_parndorf', name: 'Windpark Parndorf', type: 'wind', ll: [16.85,47.98], cap: 7 },
    { id: 'p_weinviertel', name: 'Windpark Weinviertel', type: 'wind', ll: [16.45,48.58], cap: 3 },
    { id: 'p_pv_st', name: 'PV Südsteiermark', type: 'solar', ll: [15.65,46.8], cap: 2 },
    { id: 'p_pv_noe', name: 'PV Tullnerfeld', type: 'solar', ll: [15.95,48.33], cap: 2 },
    { id: 'p_pv_ooe', name: 'PV Eferding', type: 'solar', ll: [14.0,48.32], cap: 2 },
    { id: 'p_bio', name: 'Biomasse Mürztal', type: 'bio', ll: [15.4,47.5], cap: 4 },
    { id: 'p_pump', name: 'Pumpspeicher Kaprun-Limberg', type: 'storage', ll: [12.6,47.15], cap: 10 }
  ];

  function pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function buildHexes(r) {
    r = r || 12;
    const poly = OUTLINE.map(p => proj(p[0], p[1]));
    const seeds = [];
    Object.keys(STATES).forEach(k => STATES[k].seeds.forEach(s => seeds.push({ k, p: proj(s[0], s[1]) })));
    const wien = proj(16.37, 48.21);
    const hexes = [];
    const w = Math.sqrt(3) * r, vs = 1.5 * r;
    let row = 0;
    for (let y = r; y < H; y += vs, row++) {
      for (let x = (row % 2 ? w / 2 : 0) + w / 2; x < W; x += w) {
        if (!pointInPoly(x, y, poly)) continue;
        let best = null, bd = 1e9;
        const dw = Math.hypot(x - wien[0], y - wien[1]);
        if (dw < r * 1.6) { best = 'W'; } else {
          seeds.forEach(s => { if (s.k === 'W') return; const d = Math.hypot(x - s.p[0], y - s.p[1]); if (d < bd) { bd = d; best = s.k; } });
        }
        hexes.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, s: best });
      }
    }
    return hexes;
  }

  function hexPath(x, y, r) {
    let d = '';
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 180 * (60 * i - 30);
      d += (i ? 'L' : 'M') + (x + r * Math.cos(a)).toFixed(1) + ',' + (y + r * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
  }

  const api = { W, H, proj, OUTLINE, STATES, CITIES, LINES, PLANTS, buildHexes, hexPath, pointInPoly };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MAPDATA = api;
})(this);
