/*!
 * Strapwork — a toroidal Islamic-strapwork rotation puzzle (Hankin's method on the 4.8.8 tiling).
 * Self-contained Web Component, no dependencies.  Usage:
 *   <script type="module" src="strapwork.js"></script>
 *   <strapwork-puzzle size="4" symmetry="C2" logic="local" starting="0.25"
 *                     assists="light" colours="distinct" seed="daily" theme="auto"></strapwork-puzzle>
 * See HANDOFF.md for the full attribute/event reference.
 */
const CSS="\n:host{--sw-text:#1f2937;--sw-text-secondary:#6b7280;--sw-success:#15803d;--sw-warning:#b45309;--sw-accent-bg:#e0e7ff;--sw-accent-text:#3730a3;--sw-panel-bg:#f3f4f6;--sw-radius:10px;--sw-btn-bg:#fff;--sw-btn-border:#d1d5db;\ndisplay:block;max-width:560px;margin:0 auto;font-family:var(--sw-font,system-ui,-apple-system,Segoe UI,sans-serif);color:var(--sw-text)}\n:host([theme=dark]){--sw-text:#e5e7eb;--sw-text-secondary:#9ca3af;--sw-success:#4ade80;--sw-warning:#fbbf24;--sw-accent-bg:#312e81;--sw-accent-text:#c7d2fe;--sw-panel-bg:#1f2937;--sw-btn-bg:#111827;--sw-btn-border:#374151}\n@media (prefers-color-scheme:dark){:host([theme=auto]){--sw-text:#e5e7eb;--sw-text-secondary:#9ca3af;--sw-success:#4ade80;--sw-warning:#fbbf24;--sw-accent-bg:#312e81;--sw-accent-text:#c7d2fe;--sw-panel-bg:#1f2937;--sw-btn-bg:#111827;--sw-btn-border:#374151}}\n.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}\nbutton,select{font:inherit;font-size:14px;color:inherit;background:var(--sw-btn-bg);border:1px solid var(--sw-btn-border);border-radius:8px;padding:5px 10px;cursor:pointer}\nbutton:hover{filter:brightness(.96)}\n#bd{touch-action:manipulation;user-select:none;-webkit-user-select:none}\n:host([controls=minimal]) .ctl,:host([controls=none]) .ctl{display:none}\n:host([controls=none]) .help{display:none}\n\n.hd{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:1rem 0 8px}\n.hd label{font-size:14px;color:var(--text-secondary)}\n.sp{flex:1}\n.bw{text-align:center}\n.bw svg{width:100%;max-width:480px;height:auto}\n.ft{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:8px}\n.ft span{font-size:13px;color:var(--text-secondary)}\n";
const HTML="<h2 class=\"sr-only\">Toroidal strapwork rotation puzzle with coloured loops, loose-end markers, starting tiles, hints and adjustable board size.</h2>\n\n<div class=\"ctl\"><div class=\"hd\"><label for=\"sz\">Size</label><select id=\"sz\"><option value=\"3\">3×3</option><option value=\"4\" selected>4×4</option><option value=\"5\">5×5</option></select><label for=\"grp\">Symmetry</label><select id=\"grp\"><option value=\"D4\">D4</option><option value=\"D2\">D2</option><option value=\"C4\">C4</option><option value=\"D1\">D1</option><option value=\"C2\" selected>C2</option><option value=\"C1\">C1</option></select><label for=\"dif\">Logic</label><select id=\"dif\"><option value=\"local\" selected>Local</option><option value=\"hard\">Global</option></select></div>\n<div class=\"hd\"><label for=\"gv\">Starting tiles</label><select id=\"gv\"><option value=\"0\">None</option><option value=\"0.25\" selected>Some</option><option value=\"0.5\">Many</option></select><label for=\"as\">Assists</label><select id=\"as\"><option value=\"full\">Full</option><option value=\"light\" selected>Light</option><option value=\"none\">None</option></select><label for=\"cm\">Loop colours</label><select id=\"cm\"><option value=\"distinct\" selected>Distinct</option><option value=\"shape\">By shape</option></select><span class=\"sp\"></span><button id=\"nw\">New puzzle</button></div></div>\n<div class=\"ft\" style=\"margin:0 0 8px\"><span id=\"jn\" style=\"font-weight:500\"></span><span id=\"lc\" style=\"font-weight:500\"></span></div>\n<div class=\"bw\"><svg id=\"bd\" viewBox=\"-240 -240 480 480\"></svg></div>\n<div class=\"ft\"><span id=\"meta\"></span><span id=\"st\"></span></div>\n<div id=\"why\" style=\"display:none;background:var(--sw-panel-bg);border-radius:var(--sw-radius);padding:12px 14px;margin:10px 0 0;font-size:14px;line-height:1.6\"><div style=\"display:flex;gap:10px;align-items:flex-start\"><svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"color:var(--sw-warning);margin-top:2px;flex:none\"><path d=\"M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z\"/></svg><div><div style=\"display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 10px\"><figure style=\"margin:0;text-align:center\"><div id=\"wbA\"></div><figcaption style=\"font-size:12px;color:var(--sw-text-secondary);margin-top:4px\">Before</figcaption></figure><span aria-hidden=\"true\" style=\"font-size:20px;color:var(--sw-text-secondary)\">→</span><figure style=\"margin:0;text-align:center\"><div id=\"wbB\"></div><figcaption style=\"font-size:12px;color:var(--sw-text-secondary);margin-top:4px\">After</figcaption></figure></div><span id=\"whyt\"></span><div style=\"font-size:13px;color:var(--sw-text-secondary);margin-top:6px\">The amber tile is the one placed; its straps are drawn in gold. Ring: a strap must leave here. Cross: this edge must stay empty. Coral marks are broken before the move; gold marks are satisfied after it. Dashed outlines show the neighbours that decide it.</div></div></div></div>\n<p class=\"help\" style=\"font-size:13px;color:var(--sw-text-secondary);text-align:center;margin:8px 0 0\">Assists: Full adds coral dots on loose strap ends and lightens fully joined tiles; Light keeps only loop colours; None hides all live feedback, but Check reports mismatched edges. Teal tiles are placed or look the same however they turn. Plum tiles are your own pins: they won’t rotate until unpinned. The board wraps at its edges.</p>\n<div style=\"display:flex;gap:10px;justify-content:center;margin-top:10px\"><button id=\"pm\" aria-pressed=\"false\">Pin mode</button><button id=\"ck\" style=\"display:none\">Check</button><button id=\"hn\"><svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"color:var(--sw-warning);margin-top:2px;flex:none\"><path d=\"M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z\"/></svg> Hint</button><button id=\"sv\">Show solution</button></div>";

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function seedFrom(s){if(s==null||s==='')return null;if(s==='daily'){const d=new Date();s=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}

function mountStrapwork(root,host){
let RAND=Math.random,SEEDED=false;

let S = 95, TH = 60 * Math.PI / 180, MINX = 40, N = 4, PCL = 0.85;
function setSize(n) { N = n; S = Math.round(400 / n); }
const lo = () => -Math.floor(N / 2), DC = () => 0;
const A_ = () => S / (1 + Math.SQRT2);
const rnd = n => Math.floor(RAND() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function setAngle(d) { TH = d * Math.PI / 180; }
const TYPES = {
  oct: { n: 8, phi: e => Math.PI / 4 * e, ap: () => S / 2 },
  sq: { n: 4, phi: e => Math.PI / 4 + Math.PI / 2 * e, ap: () => A_() / 2 },
};
const WN = v => { const a = Math.round(v * 2), m = 2 * N, l = 2 * lo() - 1; return ((a - l) % m + m) % m + l; };
const ck = (x, y) => WN(x) + ',' + WN(y);
function makeBoard() {
  const tiles = [];
  for (let i = lo(); i < lo() + N; i++) for (let j = lo(); j < lo() + N; j++) { tiles.push({ type: 'oct', x: i, y: j }); tiles.push({ type: 'sq', x: i - .5, y: j - .5 }); }
  tiles.sort((a, b) => (Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y)) || (Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x)));
  const idx = new Map(tiles.map((t, i) => [ck(t.x, t.y), i]));
  tiles.forEach(t => {
    const T = TYPES[t.type]; t.n = T.n;
    t.nbr = [];
    for (let e = 0; e < T.n; e++) {
      const f = T.phi(e), other = t.type === 'oct' && e % 2 === 0 ? 1 : Math.SQRT1_2;
      const j = idx.get(ck(t.x + other * Math.cos(f), t.y + other * Math.sin(f)));
      if (j === undefined) { t.nbr.push(null); continue; }
      const u = tiles[j], fe = f + Math.PI;
      t.nbr.push([j, edgeAt(u.type, fe)]);
    }
  });
  return { tiles, idx };
}
function edgeAt(type, f) {
  const T = TYPES[type], n = T.n;
  for (let e = 0; e < n; e++) { const d = Math.atan2(Math.sin(f - T.phi(e)), Math.cos(f - T.phi(e))); if (Math.abs(d) < 1e-6) return e; }
  throw new Error('edge');
}
function ray(type, p) {
  const T = TYPES[type], e = p >> 1, s = (p & 1) ? 1 : -1, a = T.phi(e), ap = T.ap();
  const M = [ap * Math.cos(a), ap * Math.sin(a)], n = [-Math.cos(a), -Math.sin(a)], t = [-Math.sin(a), Math.cos(a)];
  return { M, d: [s * Math.cos(TH) * t[0] + Math.sin(TH) * n[0], s * Math.cos(TH) * t[1] + Math.sin(TH) * n[1]] };
}
function insidePoly(type, P, f) { const T = TYPES[type], ap = T.ap(); for (let e = 0; e < T.n; e++) { const a = T.phi(e); if (P[0] * Math.cos(a) + P[1] * Math.sin(a) > ap * f) return false; } return true; }
const apexCache = new Map();
function apex(type, p, q) {
  const k = type + TH + ':' + S + ':' + Math.min(p, q) + ',' + Math.max(p, q);
  if (apexCache.has(k)) return apexCache.get(k);
  const A = ray(type, p), B = ray(type, q), d = A.d[0] * B.d[1] - A.d[1] * B.d[0];
  let res = null;
  if (Math.abs(d) > 1e-9) {
    const dx = B.M[0] - A.M[0], dy = B.M[1] - A.M[1];
    const s = (dx * B.d[1] - dy * B.d[0]) / d, u = (dx * A.d[1] - dy * A.d[0]) / d;
    if (s > 0.12 * A_() && u > 0.12 * A_()) { const P = [A.M[0] + s * A.d[0], A.M[1] + s * A.d[1]]; if (insidePoly(type, P, 0.95)) res = P; }
  }
  apexCache.set(k, res); return res;
}
function segX(p1, p2, p3, p4) {
  const d = (p2[0]-p1[0])*(p4[1]-p3[1]) - (p2[1]-p1[1])*(p4[0]-p3[0]);
  if (Math.abs(d) < 1e-9) return null;
  const s = ((p3[0]-p1[0])*(p4[1]-p3[1]) - (p3[1]-p1[1])*(p4[0]-p3[0])) / d;
  const u = ((p3[0]-p1[0])*(p2[1]-p1[1]) - (p3[1]-p1[1])*(p2[0]-p1[0])) / d;
  return (s >= 0 && s <= 1 && u >= 0 && u <= 1) ? [s, u] : null;
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function ptSeg(P, A, B) { const vx = B[0]-A[0], vy = B[1]-A[1], t = Math.max(0, Math.min(1, ((P[0]-A[0])*vx + (P[1]-A[1])*vy) / (vx*vx + vy*vy))); return dist(P, [A[0]+t*vx, A[1]+t*vy]); }
function segPts(type, a, b) { return [ray(type, a).M, apex(type, a, b), ray(type, b).M]; }
function crossings(A, B) {
  const out = [];
  for (let m = 0; m < 2; m++) for (let n = 0; n < 2; n++) {
    const h = segX(A[m], A[m+1], B[n], B[n+1]);
    if (!h) continue;
    const P = [A[m][0] + h[0] * (A[m+1][0] - A[m][0]), A[m][1] + h[0] * (A[m+1][1] - A[m][1])];
    if (dist(P, A[0]) < 0.02 * S || dist(P, A[2]) < 0.02 * S) continue;
    const u = [A[m+1][0]-A[m][0], A[m+1][1]-A[m][1]], v = [B[n+1][0]-B[n][0], B[n+1][1]-B[n][1]];
    const sn = Math.abs(u[0]*v[1]-u[1]*v[0]) / (Math.hypot(...u) * Math.hypot(...v));
    out.push({ ta: m + h[0], tb: n + h[1], P, sn });
  }
  return out;
}
function compatible(segs, pts, xsP) {
  const a = A_();
  for (const o of segs) {
    if (Math.min(ptSeg(pts[1], o.pts[0], o.pts[1]), ptSeg(pts[1], o.pts[1], o.pts[2])) < 0.3 * a) return false;
    if (Math.min(ptSeg(o.pts[1], pts[0], pts[1]), ptSeg(o.pts[1], pts[1], pts[2])) < 0.3 * a) return false;
    for (const x of crossings(pts, o.pts)) {
      if (x.sn < Math.sin(MINX * Math.PI / 180)) return false;
      for (const P of xsP) if (dist(P, x.P) < 0.3 * a) return false;
      xsP.push(x.P);
    }
  }
  return true;
}
const isClassic = (n, p, q) => { if (!(p & 1)) [p, q] = [q, p]; return (p & 1) && !(q & 1) && (q >> 1) === ((p >> 1) + 1) % n; };
const MATS = { I: [1,0,0,1], R90: [0,-1,1,0], R180: [-1,0,0,-1], R270: [0,1,-1,0], MX: [-1,0,0,1], MY: [1,0,0,-1], MD: [0,1,1,0], MA: [0,-1,-1,0] };
const GROUPS = { C1: ['I'], C2: ['I','R180'], D1: ['I','MX'], C4: ['I','R90','R180','R270'], D2: ['I','R180','MX','MY'], D4: ['I','R90','R180','R270','MX','MY','MD','MA'] };
const app = (m, x, y) => [m[0]*x + m[1]*y, m[2]*x + m[3]*y];
const det = m => m[0]*m[3] - m[1]*m[2];
function mapPort(m, type, p) {
  const T = TYPES[type], e = p >> 1, b = p & 1, f = T.phi(e);
  const [vx, vy] = app(m, Math.cos(f), Math.sin(f));
  return 2 * edgeAt(type, Math.atan2(vy, vx)) + (det(m) < 0 ? 1 - b : b);
}
function mapEdge(m, type, e) { return mapPort(m, type, 2 * e) >> 1; }
function generate(group, p) {
  const { tiles, idx } = makeBoard();
  const G = GROUPS[group].map(k => MATS[k]);
  const img = (m, i) => { const t = tiles[i], [x, y] = app(m, t.x, t.y); return idx.get(ck(x, y)); };
  const edgeKey = (i, e) => { const nb = tiles[i].nbr[e]; return nb[0] < i ? nb[0] + ':' + nb[1] : i + ':' + e; };
  const act = tiles.map(t => new Array(t.n).fill(false));
  const edgeOrbit = (i, e) => G.map(m => [img(m, i), mapEdge(m, tiles[i].type, e)]);
  const setOrbit = (i, e, v) => edgeOrbit(i, e).forEach(([j, f]) => { const nb = tiles[j].nbr[f]; act[j][f] = v; act[nb[0]][nb[1]] = v; });
  const seen = new Set();
  tiles.forEach((t, i) => t.nbr.forEach((nb, e) => {
    if (!nb || seen.has(edgeKey(i, e))) return;
    edgeOrbit(i, e).forEach(([j, f]) => seen.add(edgeKey(j, f)));
    if (RAND() < p) setOrbit(i, e, true);
  }));
  const rep = tiles.map(() => -1), toRep = tiles.map(() => null);
  tiles.forEach((t, i) => {
    if (rep[i] >= 0) return;
    G.forEach(m => { const j = img(m, i); if (rep[j] < 0) { rep[j] = i; toRep[j] = m; } });
  });
  for (let guard = 0; guard < 400; guard++) {
    const bad = tiles.map((t, i) => i).filter(i => act[i].filter(Boolean).length === 1);
    if (bad.length) {
      const i = bad[rnd(bad.length)];
      if (RAND() < 0.5) setOrbit(i, act[i].indexOf(true), false);
      else { const o = act[i].map((v, e) => !v && tiles[i].nbr[e] ? e : -1).filter(e => e >= 0); setOrbit(i, o[rnd(o.length)], true); }
      continue;
    }
    let fail = -1;
    const wiring = new Map();
    for (let i = 0; i < tiles.length && fail < 0; i++) {
      if (rep[i] !== i) continue;
      const stab = G.filter(m => img(m, i) === i);
      const w = wire(tiles[i].type, act[i], stab);
      if (!w) fail = i; else wiring.set(i, w);
    }
    if (fail >= 0) { const es = act[fail].map((v, e) => v ? e : -1).filter(e => e >= 0); setOrbit(fail, es[rnd(es.length)], false); continue; }
    tiles.forEach((t, i) => {
      const r = rep[i], m = toRep[i], w = wiring.get(r);
      const pairs = w.map(([a, b]) => [mapPort(m, t.type, a), mapPort(m, t.type, b)]);
      t.tile = buildTile(t.type, pairs);
    });
    assignAlternation(tiles);
    const sym = weaveSymmetry(tiles, G, img);
    return { tiles, idx, sym };
  }
  return null;
}
function wire(type, active, stab) {
  const n = TYPES[type].n, ports = [];
  active.forEach((on, e) => { if (on) ports.push(2 * e, 2 * e + 1); });
  if (!ports.length) return [];
  let budget = 3000;
  const used = new Set(), segs = [], xsP = [], pairs = [];
  function orbitPairs(p, q) {
    const out = [], ks = new Set();
    for (const m of stab) { let a = mapPort(m, type, p), b = mapPort(m, type, q); if (a > b) [a, b] = [b, a]; const k = a + ',' + b; if (!ks.has(k)) { ks.add(k); out.push([a, b]); } }
    return out;
  }
  function go() {
    if (--budget < 0) return false;
    const f = ports.find(p => !used.has(p));
    if (f === undefined) return true;
    const cands = ports.filter(q => q !== f && !used.has(q) && apex(type, f, q));
    const cl = cands.filter(q => isClassic(n, f, q)), ot = shuffle(cands.filter(q => !isClassic(n, f, q)));
    const order = RAND() < PCL ? [...cl, ...ot] : [...ot, ...cl];
    for (const q of order) {
      const op = orbitPairs(f, q), ps = op.flat();
      if (new Set(ps).size !== ps.length || ps.some(x => used.has(x))) continue;
      if (op.some(([a, b]) => !apex(type, a, b))) continue;
      const sv = segs.length, xv = xsP.length; let ok = true;
      for (const [a, b] of op) { const pts = segPts(type, a, b); if (!compatible(segs, pts, xsP)) { ok = false; break; } segs.push({ pts }); }
      if (ok) { ps.forEach(x => used.add(x)); pairs.push(...op); if (go()) return true; pairs.length -= op.length; ps.forEach(x => used.delete(x)); }
      segs.length = sv; xsP.length = xv;
    }
    return false;
  }
  return go() ? pairs.slice() : null;
}
function buildTile(type, pairs) {
  const segs = pairs.map(([a, b]) => ({ a, b, pts: segPts(type, a, b) }));
  const xs = [];
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++)
    for (const x of crossings(segs[i].pts, segs[j].pts)) xs.push({ i, ti: x.ta, j, tj: x.tb, P: x.P, over: null });
  return { type, n: TYPES[type].n, segs, xs, flags: new Array(TYPES[type].n).fill(0) };
}
function traverse(tiles, rot) {
  const segAt = new Map();
  tiles.forEach((t, ci) => { const n = t.n; t.tile.segs.forEach((s, si) => { for (const lp of [s.a, s.b]) segAt.set(ci + ':' + (2 * (((lp >> 1) + rot[ci]) % n) + (lp & 1)), [ci, si, lp]); }); });
  const seen = new Set(), strands = [];
  for (let ci = 0; ci < tiles.length; ci++) for (let si = 0; si < tiles[ci].tile.segs.length; si++) {
    if (seen.has(ci + ':' + si)) continue;
    const pass = []; let c = ci, sg = si, enter = tiles[ci].tile.segs[si].a, guard = 0, ok = true;
    while (true) {
      seen.add(c + ':' + sg);
      const T = tiles[c].tile, Sg = T.segs[sg], fwd = enter === Sg.a, n = tiles[c].n;
      const ps = T.xs.map((x, xi) => x.i === sg ? { t: x.ti, xi } : x.j === sg ? { t: x.tj, xi } : null).filter(Boolean);
      ps.sort((u, v) => fwd ? u.t - v.t : v.t - u.t);
      ps.forEach(pp => pass.push({ k: 'x', c, xi: pp.xi, sg }));
      const exitL = fwd ? Sg.b : Sg.a, slot = ((exitL >> 1) + rot[c]) % n, b = exitL & 1;
      pass.push({ k: 'e', c, e: exitL >> 1, s: b });
      const nb = tiles[c].nbr[slot];
      const nx = nb ? segAt.get(nb[0] + ':' + (2 * nb[1] + b)) : null;
      if (!nx) { ok = false; break; }
      [c, sg, enter] = nx;
      if (c === ci && sg === si) break;
      if (++guard > 20000) { ok = false; break; }
    }
    strands.push(ok ? pass : null);
  }
  return strands;
}
function assignAlternation(tiles) {
  const strands = traverse(tiles, tiles.map(() => 0));
  const canon = p => { const nb = tiles[p.c].nbr[p.e]; return nb[0] < p.c ? nb[0] + ':' + nb[1] : p.c + ':' + p.e; };
  const pid = p => p.k === 'x' ? 'x' + p.c + ':' + p.xi + ':' + p.sg : 'e' + canon(p) + ':' + p.s;
  const partner = p => { if (p.k === 'x') { const x = tiles[p.c].tile.xs[p.xi]; return 'x' + p.c + ':' + p.xi + ':' + (x.i === p.sg ? x.j : x.i); } return 'e' + canon(p) + ':' + (1 - p.s); };
  const where = new Map();
  strands.forEach((st, si) => st.forEach((p, k) => where.set(pid(p), [si, k])));
  const ph = strands.map(() => -1);
  const apply = si => strands[si].forEach((p, k) => {
    if ((k + ph[si]) % 2 !== 0) return;
    if (p.k === 'x') tiles[p.c].tile.xs[p.xi].over = p.sg;
    else { const nb = tiles[p.c].nbr[p.e]; tiles[p.c].tile.flags[p.e] = p.s + 1; tiles[nb[0]].tile.flags[nb[1]] = p.s + 1; }
  });
  for (let s0 = 0; s0 < strands.length; s0++) {
    if (ph[s0] >= 0) continue;
    ph[s0] = 0; const qu = [s0];
    while (qu.length) {
      const u = qu.shift(); apply(u);
      strands[u].forEach((p, k) => { const [v, kv] = where.get(partner(p)); if (ph[v] < 0) { const o = (k + ph[u]) % 2 === 0; ph[v] = o ? (kv + 1) % 2 : kv % 2; qu.push(v); } });
    }
  }
  return strands.length;
}
function weaveSymmetry(tiles, G, img) {
  return G.map(m => {
    let keep = 0, flip = 0;
    tiles.forEach((t, i) => {
      const j = img(m, i), u = tiles[j], dm = det(m) < 0;
      t.tile.flags.forEach((f, e) => { if (!f) return; const e2 = mapEdge(m, t.type, e), want = dm ? 1 - (f - 1) : f - 1; (u.tile.flags[e2] - 1 === want) ? keep++ : flip++; });
      const segMap = t.tile.segs.map(s => { let a = mapPort(m, t.type, s.a), b = mapPort(m, t.type, s.b); return u.tile.segs.findIndex(z => (z.a === a && z.b === b) || (z.a === b && z.b === a)); });
      t.tile.xs.forEach(x => {
        const gi = segMap[x.i], gj = segMap[x.j];
        const [px, py] = app(m, x.P[0], x.P[1]);
        const y = u.tile.xs.find(z => ((z.i === gi && z.j === gj) || (z.i === gj && z.j === gi)) && Math.hypot(z.P[0] - px, z.P[1] - py) < 1e-3);
        if (!y) return;
        (y.over === segMap[x.over]) ? keep++ : flip++;
      });
    });
    return flip === 0 ? 'keep' : keep === 0 ? 'flip' : 'mixed';
  });
}
function vKey(tile, k) {
  const n = tile.n;
  return tile.segs.map((s, si) => {
    const a = 2 * (((s.a >> 1) + k) % n) + (s.a & 1), b = 2 * (((s.b >> 1) + k) % n) + (s.b & 1);
    const ovs = tile.xs.filter(x => x.i === si || x.j === si).map(x => x.over === si ? 'o' : 'u').sort().join('');
    return Math.min(a, b) + '-' + Math.max(a, b) + ':' + ovs;
  }).sort().join(' ');
}
function vOptions(tile) { const seen = new Set(), out = []; for (let k = 0; k < tile.n; k++) { const s = vKey(tile, k); if (!seen.has(s)) { seen.add(s); out.push(k); } } return out; }
function portsOf(t) { const m = new Array(t.n).fill(false); t.tile.segs.forEach(s => { m[s.a >> 1] = m[s.b >> 1] = true; }); return m; }
function propagateDom(tiles, P, dom) {
  const sig = (i, k, sl) => P[i][(sl - k + tiles[i].n) % tiles[i].n];
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < tiles.length; i++) {
      if (dom[i].length < 2 && dom[i].length > 0) {
        const t = tiles[i], k = dom[i][0];
        let ok = true;
        for (let sl = 0; sl < t.n && ok; sl++) { const [j, sj] = t.nbr[sl], v = sig(i, k, sl); if (!dom[j].some(kj => sig(j, kj, sj) === v)) ok = false; }
        if (!ok) { dom[i] = []; return false; }
        continue;
      }
      const t = tiles[i];
      const nd = dom[i].filter(k => { for (let sl = 0; sl < t.n; sl++) { const [j, sj] = t.nbr[sl], v = sig(i, k, sl); if (!dom[j].some(kj => sig(j, kj, sj) === v)) return false; } return true; });
      if (!nd.length) return false;
      if (nd.length < dom[i].length) { dom[i] = nd; changed = true; }
    }
  }
  return true;
}
const loopCount = (tiles, rot) => { const st = traverse(tiles, rot); return st.some(x => !x) ? -1 : st.length; };
function solve(tiles, K, locks, limit = 2, budget = 200000) {
  const P = tiles.map(portsOf);
  const dom0 = tiles.map((t, i) => locks.has(i) ? [0] : vOptions(t.tile));
  const sols = []; let nodes = 0, aborted = false;
  const d1 = dom0.map(d => d.slice());
  if (!propagateDom(tiles, P, d1)) return { count: 0, sols, globalTiles: 0, nodes };
  const globalTiles = d1.filter(d => d.length > 1).length;
  (function go(dom) {
    if (sols.length >= limit || aborted) return;
    if (++nodes > budget) { aborted = true; return; }
    let best = -1;
    dom.forEach((d, i) => { if (d.length > 1 && (best < 0 || d.length < dom[best].length)) best = i; });
    if (best < 0) { const rot = dom.map(d => d[0]); if (K === null ? loopCount(tiles, rot) > 0 : loopCount(tiles, rot) === K) sols.push(rot); return; }
    for (const k of dom[best]) { const nd = dom.map(d => d.slice()); nd[best] = [k]; if (propagateDom(tiles, P, nd)) go(nd); }
  })(d1);
  return { count: aborted ? limit : sols.length, sols, globalTiles, nodes, aborted };
}
function makePuzzle(group, p, pcl) {
  PCL = pcl;
  let g = null, last = null;
  for (let tries = 0; tries < 30 && !g; tries++) { g = generate(group, p); if (g) last = g; if (g && g.sym.includes('mixed')) g = null; }
  g = g || last;
  const { tiles, sym, idx } = g, locks = new Set();
  const K = loopCount(tiles, tiles.map(() => 0));
  const same = (i, k) => vKey(tiles[i].tile, k) === vKey(tiles[i].tile, 0);
  for (let guard = 0; guard < 60; guard++) {
    const r = solve(tiles, K, locks);
    if (r.count <= 1) break;
    let diff = r.sols.flatMap(sol => sol.map((k, i) => !same(i, k) && !locks.has(i) ? i : -1)).filter(i => i >= 0);
    if (!diff.length) diff = tiles.map((t, i) => !locks.has(i) && vOptions(t.tile).length > 1 ? i : -1).filter(i => i >= 0);
    locks.add(diff[rnd(diff.length)]);
  }
  for (const i of shuffle([...locks])) { locks.delete(i); if (solve(tiles, K, locks).count !== 1) locks.add(i); }
  const fin = solve(tiles, K, locks);
  const G = GROUPS[group].map(k => MATS[k]), seenO = new Set(); let orbits = 0;
  tiles.forEach((t, i) => {
    if (seenO.has(i)) return;
    const orb = G.map(m => { const [x, y] = app(m, t.x, t.y); return idx.get(ck(x, y)); });
    orb.forEach(j => seenO.add(j));
    if (orb.some(j => !locks.has(j) && vOptions(tiles[j].tile).length > 1)) orbits++;
  });
  return { tiles, locks, sym, group, orbits, K, globalTiles: fin.globalTiles, nodes: fin.nodes, unique: fin.count === 1 };
}
const PAL=['#3B82C4','#C6D84E','#D0623A','#2BB3A3','#B5679E','#E0A93B','#8E7CE0','#7FC7F0','#7BAE4F','#E87FA4'];
const mixC=(a,b,t)=>'#'+[1,3,5].map(k=>Math.round(parseInt(a.substr(k,2),16)*(1-t)+parseInt(b.substr(k,2),16)*t).toString(16).padStart(2,'0')).join('');
const PALE=PAL.map(c=>mixC(c,'#EEE5D1',0.5));
const hashStr=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const CBG='#17202E',COUT='#0B1018',CREAM='#EEE5D1',CGRD='#2C3A50';
const polyPts=(type,grow=0)=>{const n=TYPES[type].n,ap=TYPES[type].ap()+grow,r=ap/Math.cos(Math.PI/n),off=type==='oct'?Math.PI/8:0;return Array.from({length:n},(_,k)=>{const a=off+2*Math.PI*k/n;return (r*Math.cos(a)).toFixed(2)+','+(r*Math.sin(a)).toFixed(2)}).join(' ')};
const pd=pts=>'M'+pts.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L');
function sub(pts,t0,t1){t0=Math.max(0,t0);t1=Math.min(pts.length-1,t1);const at=t=>{const i=Math.min(Math.floor(t),pts.length-2),f=t-i;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f]};const o=[at(t0)];for(let i=Math.ceil(t0);i<t1;i++)o.push(pts[i]);o.push(at(t1));return o}
const ext=(p,q,e)=>{const L=dist(p,q);return[p[0]+(p[0]-q[0])/L*e,p[1]+(p[1]-q[1])/L*e]};
const J='stroke-linejoin="miter" stroke-miterlimit="6" fill="none"';
const MARG=0.45;
const OFFS=()=>{const o=[];for(const a of [-1,0,1])for(const b of [-1,0,1])o.push([a*N,b*N]);return o};
const near=(t,o)=>Math.abs(t.x+o[0]-DC())<N/2+MARG+0.8&&Math.abs(t.y+o[1]-DC())<N/2+MARG+0.8;
function liveLoops(tiles,rot,distinct){
 const segAt=new Map(),ids=[],id=new Map();
 tiles.forEach((t,ci)=>{const n=t.n;t.tile.segs.forEach((s,si)=>{id.set(ci+':'+si,ids.length);ids.push(ci+':'+si);for(const lp of [s.a,s.b])segAt.set(ci+':'+(2*(((lp>>1)+rot[ci])%n)+(lp&1)),[ci,si]);});});
 const par=ids.map((_,i)=>i),find=x=>par[x]===x?x:(par[x]=find(par[x]));const open=new Array(ids.length).fill(0);
 tiles.forEach((t,ci)=>{const n=t.n;t.tile.segs.forEach((s,si)=>{for(const lp of [s.a,s.b]){const slot=((lp>>1)+rot[ci])%n,nb=t.nbr[slot],nx=nb?segAt.get(nb[0]+':'+(2*nb[1]+(lp&1))):null;
  const me=id.get(ci+':'+si);if(!nx){open[me]++;continue}const o=id.get(nx[0]+':'+nx[1]);par[find(me)]=find(o);}})});
 const size=new Map(),loose=new Map();ids.forEach((k,i)=>{const r=find(i);size.set(r,(size.get(r)||0)+1);loose.set(r,(loose.get(r)||0)+open[i])});
 const col=new Map();let closed=0;size.forEach((n,r)=>{if(loose.get(r)===0)closed++});
 if(distinct){const minK=new Map();ids.forEach((k,i)=>{const r=find(i);if(!minK.has(r))minK.set(r,k)});
  const ext=(base,m,l)=>{const p=base.slice();for(let k=0;p.length<m;k++)p.push(`hsl(${Math.round((k*137.5+20)%360)},55%,${l}%)`);return p};
  const pick=(roots,pal)=>{const out=new Map();roots.sort((a,b)=>hashStr(minK.get(a))-hashStr(minK.get(b))).forEach((r,k)=>out.set(r,pal[k]));return out};
  const cR=[...size.keys()].filter(r=>loose.get(r)===0),oR=[...size.keys()].filter(r=>loose.get(r)>0&&size.get(r)>=4);
  const cl=pick(cR,ext(PAL,cR.length,58)),op=pick(oR,ext(PALE,oR.length,80));
  ids.forEach((k,i)=>{const r=find(i);if(cl.has(r))col.set(k,cl.get(r));else if(op.has(r))col.set(k,op.get(r))});}
 else ids.forEach((k,i)=>{const r=find(i),n=size.get(r);if(loose.get(r)===0)col.set(k,PAL[hashStr('L'+n)%PAL.length]);else if(n>=4)col.set(k,PALE[hashStr('L'+Math.floor(n/2))%PAL.length]);});
 const ok=new Set();ids.forEach((k,i)=>{if(!open[i])ok.add(k)});
 return{col,closed,ok}}
function tlayers(tile,colOf,weave){const strands=[],pieces=[[],[],[]];
 tile.segs.forEach((sg,si)=>{const P=sg.pts;strands.push([pd([ext(P[0],P[1],1.2),P[1],ext(P[2],P[1],1.2)]),colOf(si)])});
 [8,9,10].forEach((h,li)=>{
 for(const x of tile.xs){const si=x.over,t=si===x.i?x.ti:x.tj,sg=tile.segs[si];const m=Math.min(Math.floor(t),1);const dl=h/dist(sg.pts[m],sg.pts[m+1]);pieces[li].push([pd(sub(sg.pts,t-dl,t+dl)),colOf(si)])}
 if(weave)tile.segs.forEach((sg,si)=>{for(const [end,pt,nx] of [[sg.a,sg.pts[0],sg.pts[1]],[sg.b,sg.pts[2],sg.pts[1]]]){
  if(tile.flags[end>>1]!==(end&1)+1)continue;const f=(h+1)/dist(pt,nx);pieces[li].push([pd([ext(pt,nx,1.2),[pt[0]+(nx[0]-pt[0])*f,pt[1]+(nx[1]-pt[1])*f]]),colOf(si)])}})});
 return{strands,pieces}}
function tboard(tiles,rot,opt){const H=N/2*S,V=(N/2+MARG)*S,c=DC()*S;let base='',L=['','','','',''],hits='',marks='';
 const lp=liveLoops(tiles,rot,opt.distinct),P=tiles.map(portsOf);
 const has=(i,sl)=>P[i][(sl-rot[i]+tiles[i].n)%tiles[i].n];
 const sat=tiles.map((t,i)=>t.tile.segs.length>0&&[...Array(t.n).keys()].every(sl=>!has(i,sl)||has(t.nbr[sl][0],t.nbr[sl][1])));
 const fixedLook=tiles.map(t=>vOptions(t.tile).length<2);
 const lay=tiles.map((t,i)=>tlayers(t.tile,si=>opt.mini&&opt.hint&&opt.hint.i===i?'#FAC775':opt.colour?(lp.col.get(i+':'+si)||CREAM):CREAM,opt.weave));
 OFFS().forEach(o=>tiles.forEach((t,i)=>{if(!near(t,o))return;const X=(t.x+o[0])*S,Y=(t.y+o[1])*S,tt=`translate(${X.toFixed(2)},${Y.toFixed(2)})`,tr=`${tt} rotate(${360/t.n*rot[i]})`;
  const bgc=!opt.play?CBG:(opt.hint&&opt.hint.i===i)?'#5A4818':(opt.fixed.has(i)||fixedLook[i])?'#174241':(opt.pins&&opt.pins.has(i))?'#4A2443':(opt.shade&&sat[i])?'#24344C':CBG;base+=`<polygon transform="${tt}" points="${polyPts(t.type,.6)}" fill="${bgc}" stroke="${bgc}"/>`;
  if(opt.play)base+=`<polygon transform="${tr}" points="${polyPts(t.type)}" fill="none" stroke="${CGRD}"/>`;
  const {strands,pieces}=lay[i];const g=x=>`<g transform="${tr}">${x}</g>`;
  L[0]+=g(strands.map(([d])=>`<path d="${d}" stroke="${COUT}" stroke-width="8" ${J}/>`).join(''));
  L[1]+=g(strands.map(([d,col])=>`<path d="${d}" stroke="${col}" stroke-width="4.5" ${J}/>`).join(''));
  L[2]+=g(pieces[0].map(([d])=>`<path d="${d}" stroke="${bgc}" stroke-width="13" fill="none"/>`).join(''));
  L[3]+=g(pieces[1].map(([d])=>`<path d="${d}" stroke="${COUT}" stroke-width="8" ${J}/>`).join(''));
  L[4]+=g(pieces[2].map(([d,col])=>`<path d="${d}" stroke="${col}" stroke-width="4.5" ${J}/>`).join(''));
  if(!opt.play)return;
  let nub='';if(opt.nubs)for(let e=0;e<t.n;e++){if(!P[i][e])continue;const sl=(e+rot[i])%t.n,nb=t.nbr[sl];if(has(nb[0],nb[1]))continue;const M=ray(t.type,2*e).M;nub+=`<circle cx="${M[0].toFixed(1)}" cy="${M[1].toFixed(1)}" r="4.2" fill="#F0997B" stroke="${COUT}" stroke-width="1.2"/>`}
  if(nub)marks+=g(nub);
  if(!opt.mini&&!(opt.fixed.has(i)||fixedLook[i])){hits+=`<polygon data-i="${i}" transform="${tt}" points="${polyPts(t.type)}" fill="transparent" style="cursor:pointer"/>`;}
  const hn=opt.hint;if(hn&&hn.nb.has(i))marks+=`<polygon transform="${tt}" points="${polyPts(t.type,-3)}" fill="none" stroke="#FAC775" stroke-width="1.5" stroke-dasharray="5 4" pointer-events="none"/>`;
  if(hn&&hn.i===i){
   hn.marks.forEach(m=>{const a=TYPES[t.type].phi(m.sl),ap=TYPES[t.type].ap(),ok=has(i,m.sl)===m.v,mc=ok?'#FAC775':'#F0997B',x=X+ap*Math.cos(a),y=Y+ap*Math.sin(a),xo=X+(ap+10)*Math.cos(a),yo=Y+(ap+10)*Math.sin(a);
    marks+=m.v?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="none" stroke="${mc}" stroke-width="3" pointer-events="none"/>`:`<g stroke="${mc}" stroke-width="3" stroke-linecap="round" pointer-events="none"><line x1="${xo-5}" y1="${yo-5}" x2="${xo+5}" y2="${yo+5}"/><line x1="${xo-5}" y1="${yo+5}" x2="${xo+5}" y2="${yo-5}"/></g>`})}}));
 const veil=`<path d="M${c-V} ${c-V}H${c+V}V${c+V}H${c-V}Z M${c-H} ${c-H}V${c+H}H${c+H}V${c-H}Z" fill="#0B1018" fill-opacity="0.6" fill-rule="evenodd" pointer-events="none"/><rect x="${c-H}" y="${c-H}" width="${2*H}" height="${2*H}" fill="none" stroke="#9FA9B8" stroke-width="1" stroke-dasharray="4 4" pointer-events="none"/>`;
 const vb=`${(c-V).toFixed(1)} ${(c-V).toFixed(1)} ${(2*V).toFixed(1)} ${(2*V).toFixed(1)}`;
 if(opt.mini)return base+L.join('')+marks;
 return{svg:`<defs><clipPath id="vc"><rect x="${c-V}" y="${c-V}" width="${2*V}" height="${2*V}"/></clipPath></defs><g clip-path="url(#vc)">${base}${L.join('')}${marks}${hits}${veil}</g>`,vb,closed:lp.closed,bad:tiles.reduce((s,t,i)=>s+[...Array(t.n).keys()].filter(sl=>has(i,sl)!==has(t.nbr[sl][0],t.nbr[sl][1])).length,0)/2,sat:sat.filter(Boolean).length,total:tiles.filter(t=>t.tile.segs.length).length}}
setAngle(60);
const DESC={D4:'4 rotations and 4 mirrors',D2:'half-turn and 2 mirrors',C4:'4 rotations',D1:'1 mirror',C2:'half-turn',C1:'no symmetry'};
let PZ=null,ROT=[],SHOW=false,FIX=new Set(),HN=null,PIN=new Set(),PMODE=false,LP=null,LPF=false,TAPS=0,PAR=0,HINTS=0,CHECKS=0,CHK='';
const $=id=>root.getElementById(id);
const solved=()=>PZ.tiles.every((t,i)=>vKey(t.tile,ROT[i])===vKey(t.tile,0));
function draw(){const ok=solved(),fin=SHOW||ok,rot=fin?PZ.tiles.map(()=>0):ROT,as=$('as').value;
 const r=tboard(PZ.tiles,rot,{colour:fin||as!=='none',distinct:$('cm').value==='distinct',play:!fin,nubs:as==='full',shade:as==='full',fixed:FIX,pins:PIN,weave:fin,hint:fin?null:HN});$('bd').setAttribute('viewBox',r.vb);$('bd').innerHTML=r.svg;
 $('lc').textContent=as==='none'&&!fin?`Target: ${PZ.K} loops`:`Closed loops ${r.closed} / ${PZ.K}`;$('lc').style.color=(as!=='none'||fin)&&r.closed===PZ.K?'var(--sw-success)':'';
 $('jn').textContent=fin?'':(as==='full'?`Joined tiles ${r.sat} / ${r.total}`:`Taps ${TAPS} · par ${PAR}`)+(PIN.size?` · pinned ${PIN.size}`:'');
 $('meta').textContent=`${PZ.group} · ${DESC[PZ.group]}`+(PZ.globalTiles?` · ${PZ.globalTiles} tiles need global reasoning`:' · solvable by local matching');
 const extra=[HINTS?`${HINTS} hint${HINTS>1?'s':''}`:'',CHECKS?`${CHECKS} check${CHECKS>1?'s':''}`:''].filter(Boolean).join(', ');
 $('st').textContent=SHOW?'Showing solution':ok?`Solved in ${TAPS} taps (par ${PAR})`+(extra?` · ${extra}`:''):CHK||(PMODE?'Pin mode: tap tiles to pin or unpin':'Tap to rotate · shift-click or long-press to pin');$('st').style.color=!SHOW&&ok?'var(--sw-success)':'';
 $('ck').style.display=as==='none'&&!fin?'':'none';
 $('sv').textContent=SHOW?'Hide solution':'Show solution'}
function step(i,dir){const t=PZ.tiles[i].tile,o=vOptions(t),ks=o.map(k=>vKey(t,k)),cur=ks.indexOf(vKey(t,ROT[i]));ROT[i]=o[(cur+dir+o.length)%o.length];TAPS++;CHK='';HN=null;$('why').style.display='none';draw()}
function newPuzzle(){$('st').textContent='Generating…';
 setTimeout(()=>{setSize(+$('sz').value);const g=$('grp').value,hard=$('dif').value==='hard',t0=Date.now();let best=null,tries=0;
  while(true){const z=makePuzzle(g,.75,.6);const score=(z.K>=3?1000:z.K*100)+(hard?z.globalTiles:-z.globalTiles);if(!best||score>best.s)best={z,s:score};
   if(best.z.K>=3&&(hard?best.z.globalTiles>=Math.min(5,N+1):best.z.globalTiles===0))break;if(SEEDED?++tries>=40:Date.now()-t0>2500)break}
  PZ=best.z;SHOW=false;HN=null;PIN=new Set();TAPS=0;HINTS=0;CHECKS=0;CHK='';$('why').style.display='none';
  const free=PZ.tiles.map((t,i)=>!PZ.locks.has(i)&&vOptions(t.tile).length>1?i:-1).filter(i=>i>=0);
  FIX=new Set(PZ.locks);shuffle(free).slice(0,Math.round(free.length*+$('gv').value)).forEach(i=>FIX.add(i));
  ROT=PZ.tiles.map((t,i)=>{if(FIX.has(i))return 0;const o=vOptions(t.tile).filter(k=>vKey(t.tile,k)!==vKey(t.tile,0));return o.length?o[rnd(o.length)]:0});
  PAR=PZ.tiles.reduce((s,t,i)=>{if(FIX.has(i))return s;const o=vOptions(t.tile),ks=o.map(k=>vKey(t.tile,k)),L=o.length,c=ks.indexOf(vKey(t.tile,ROT[i])),g=ks.indexOf(vKey(t.tile,0));return s+Math.min((g-c+L)%L,(c-g+L)%L)},0);draw()},20)}
const DIRW=['right','bottom-right','bottom','bottom-left','left','top-left','top','top-right'];
const slotDir=(t,sl)=>{const a=TYPES[t.type].phi(sl);return DIRW[((Math.round(a/(Math.PI/4))%8)+8)%8]};
const TN={oct:'octagon',sq:'square'};
const listJoin=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function explainHint(T,FIX,ROT,K){
 const n=T.length,P=T.map(portsOf),sig=(i,k,sl)=>P[i][(sl-k+T[i].n)%T[i].n];
 const isRight=i=>vKey(T[i].tile,ROT[i])===vKey(T[i].tile,0);
 let dom=T.map((t,i)=>FIX.has(i)?[0]:vOptions(t.tile));const info=new Map();
 for(let r=1;r<=60;r++){const nd=dom.map(d=>d.slice());let ch=false;
  for(let i=0;i<n;i++){if(dom[i].length<2)continue;const t=T[i];
   const allowed=t.nbr.map(([j,sj])=>new Set(dom[j].map(kj=>sig(j,kj,sj))));
   const f=dom[i].filter(k=>allowed.every((S,sl)=>S.has(sig(i,k,sl))));
   if(f.length<dom[i].length){nd[i]=f;ch=true;if(f.length===1&&!info.has(i))info.set(i,{round:r,allowed,prev:dom.map(d=>d.length),opts:dom[i].slice()})}}
  dom=nd;if(!ch)break}
 const build=i=>{const I=info.get(i),t=T[i];
  const cons=[];I.allowed.forEach((S,sl)=>{if(S.size===1)cons.push({sl,v:[...S][0]})});
  let left=I.opts.filter(k=>vKey(t.tile,k)!==vKey(t.tile,0));const used=[];
  const rank=c=>{const j=t.nbr[c.sl][0];return FIX.has(j)?0:vOptions(T[j].tile).length===1?1:I.prev[j]===1?2:3};
  while(left.length){let best=null,bk=[];for(const c of cons){if(used.includes(c))continue;const el=left.filter(k=>sig(i,k,c.sl)!==c.v);if(el.length>bk.length||(el.length===bk.length&&el.length&&rank(c)<rank(best))){best=c;bk=el}}if(!best)break;used.push(best);left=left.filter(k=>!bk.includes(k))}
  const desc=c=>{const [j]=t.nbr[c.sl],u=T[j],nm=TN[u.type],dir=slotDir(t,c.sl),full=vOptions(u.tile).length;let who,how;
   if(!u.tile.segs.length){who=`the ${nm} there`;how='is blank'}
   else if(FIX.has(j)){who=`the placed ${nm} there`;how=c.v?'has a strap ending on that edge':'has no strap on that side'}
   else if(full===1){who=`the ${nm} there looks the same every way round and`;how=c.v?'always has a strap on that side':'never has a strap on that side'}
   else if(I.prev[j]===1){who=`the ${nm} there, which is already forced,`;how=c.v?'has a strap ending on that edge':'has no strap on that side'}
   else if(I.prev[j]<full){who=`the ${nm} there`;how=c.v?'has a strap on that side in every orientation still open to it':'has no strap on that side in any orientation still open to it'}
   else{who=`the ${nm} there`;how=c.v?'has a strap on that side whichever way it turns':'never has a strap on that side, whichever way it turns'}
   return c.v?`A strap must leave through its ${dir} edge: ${who} ${how}.`:`Its ${dir} edge must stay empty: ${who} ${how}.`};
  const cnt=used.length===1?'that edge':used.length===2?'both edges':`all ${used.length} of those edges`;
  const score=I.round*10+used.length+used.reduce((a,c)=>a+rank(c),0)*0.5;
  return{i,score,txt:`This ${TN[t.type]} can only sit one way. `+used.map(desc).join(' ')+` Of its ${I.opts.length} possible orientations, only this one fits ${cnt}.`,marks:used.map(c=>({sl:c.sl,v:c.v,j:t.nbr[c.sl][0]}))}};
 const cands=[...info.keys()].filter(i=>!isRight(i)).map(build).sort((a,b)=>a.score-b.score);
 if(cands.length)return cands[0];
 const wrong=[...Array(n).keys()].filter(i=>!FIX.has(i)&&!isRight(i)&&dom[i].length>1);
 for(const i of shuffle(wrong)){let dead=0,loops=[],ok=true;
  for(const k of dom[i]){if(vKey(T[i].tile,k)===vKey(T[i].tile,0))continue;const d2=dom.map(d=>d.slice());d2[i]=[k];
   if(!propagateDom(T,P,d2)){dead++;continue}
   if(d2.every(d=>d.length===1)){const lc=loopCount(T,d2.map(d=>d[0]));if(lc!==K){loops.push(lc);continue}}
   ok=false;break}
  if(!ok)continue;const t=T[i];const parts=[];
  if(dead)parts.push(`${dead===1?'one other orientation':dead+' other orientations'} set off a chain of forced moves that leaves a strap with nowhere to go`);
  if(loops.length)parts.push(`${loops.length===1?'one other orientation':loops.length+' others'} would close the pattern into ${listJoin([...new Set(loops)].map(String))} loop${loops.length===1&&loops[0]===1?'':'s'} instead of ${K}`);
  return{i,txt:`No tile can be settled by its neighbours alone right now, so this one needs a what-if. Try turning this ${TN[t.type]} any other way: ${listJoin(parts)}. Only this orientation survives.`,marks:[]}}
 if(!wrong.length)return null;
 const i=wrong[0];return{i,txt:`This ${TN[T[i].type]} can't be settled by its neighbours or a single what-if yet; it needs a longer chain of reasoning. Here is its correct orientation.`,marks:[]}}
function hint(){if(!PZ||solved())return;const H=explainHint(PZ.tiles,FIX,ROT,PZ.K);if(!H)return;
 const before=ROT.slice(),fixBefore=new Set(FIX),t=PZ.tiles[H.i];
 ROT[H.i]=0;FIX.add(H.i);PIN.delete(H.i);HINTS++;CHK='';HN={i:H.i,marks:H.marks,nb:new Set(H.marks.map(m=>m.j))};
 const vb=`${(t.x*S-1.35*S).toFixed(1)} ${(t.y*S-1.35*S).toFixed(1)} ${(2.7*S).toFixed(1)} ${(2.7*S).toFixed(1)}`;
 const mini=(rot,fx)=>`<svg viewBox="${vb}" width="150" height="150" style="border-radius:8px;background:${CBG};display:block">${tboard(PZ.tiles,rot,{colour:false,play:true,mini:true,nubs:false,shade:false,fixed:fx,pins:new Set(),weave:false,hint:HN})}</svg>`;
 $('wbA').innerHTML=mini(before,fixBefore);$('wbB').innerHTML=mini(ROT,FIX);
 const b=before[H.i],n=t.n,turn=b===0?'':b<=n/2?` It turned ${b} step${b>1?'s':''} anticlockwise (${Math.round(b*360/n)}°).`:` It turned ${n-b} step${n-b>1?'s':''} clockwise (${Math.round((n-b)*360/n)}°).`;
 $('whyt').textContent=H.txt+turn;$('why').style.display='block';draw()}
const tileAt=e=>{const a=e.target.getAttribute&&e.target.getAttribute('data-i');return a===null||a===undefined?-1:+a};
function togglePin(i){PIN.has(i)?PIN.delete(i):PIN.add(i);HN=null;$('why').style.display='none';draw()}
$('bd').addEventListener('pointerdown',e=>{const i=tileAt(e);LPF=false;clearTimeout(LP);if(i<0||SHOW||solved())return;LP=setTimeout(()=>{LPF=true;togglePin(i)},450)});
['pointerup','pointerleave','pointercancel'].forEach(ev=>$('bd').addEventListener(ev,()=>clearTimeout(LP)));
$('bd').addEventListener('click',e=>{if(LPF){LPF=false;return}if(SHOW||solved())return;const i=tileAt(e);if(i<0)return;if(PMODE||e.shiftKey){togglePin(i);return}if(PIN.has(i))return;step(i,1)});
$('bd').addEventListener('contextmenu',e=>{const i=tileAt(e);if(i<0)return;e.preventDefault();if(LPF||SHOW||solved()||PIN.has(i)||PMODE)return;step(i,-1)});
$('pm').onclick=()=>{PMODE=!PMODE;$('pm').setAttribute('aria-pressed',PMODE);$('pm').style.background=PMODE?'var(--sw-accent-bg)':'';$('pm').style.color=PMODE?'var(--sw-accent-text)':'';draw()};
$('nw').onclick=newPuzzle;['sz','grp','dif','gv'].forEach(id=>$(id).onchange=newPuzzle);
$('cm').onchange=draw;$('as').onchange=()=>{CHK='';draw()};
$('ck').onclick=()=>{if(!PZ||solved())return;CHECKS++;const r=tboard(PZ.tiles,ROT,{colour:false,play:true,nubs:false,shade:false,fixed:FIX,pins:PIN,weave:false,hint:null});CHK=r.bad?`${r.bad} edge${r.bad>1?'s':''} don’t join · ${r.closed} closed loop${r.closed===1?'':'s'}`:`Every strap joins · ${r.closed} closed loop${r.closed===1?'':'s'} (need ${PZ.K})`;draw()};$('hn').onclick=hint;$('sv').onclick=()=>{SHOW=!SHOW;draw()};

// ---- public API (wired by the custom element) ----
function reseed(){const sd=seedFrom(host.getAttribute('seed'));SEEDED=sd!==null;
  // the seed also folds in the settings, so "daily" gives a distinct puzzle per difficulty
  RAND=SEEDED?mulberry32(seedFrom(sd+'|'+$('sz').value+$('grp').value+$('dif').value+$('gv').value)):Math.random}
const _draw=draw;let solvedFired=false;
draw=function(){_draw();if(PZ&&!SHOW&&solved()&&!solvedFired){solvedFired=true;host.dispatchEvent(new CustomEvent('strapwork-solved',{bubbles:true,composed:true,detail:{taps:TAPS,par:PAR,hints:HINTS,checks:CHECKS,size:N,symmetry:PZ.group,loops:PZ.K,seed:host.getAttribute('seed')}}))}};
const _np=newPuzzle;newPuzzle=function(){reseed();solvedFired=false;_np()};
$('nw').onclick=()=>{if(host.hasAttribute('seed')){host.removeAttribute('seed');return}newPuzzle()};
['sz','grp','dif','gv'].forEach(id=>$(id).onchange=newPuzzle);
return{newPuzzle,draw,set(id,v){if(v!=null&&$(id).querySelector('option[value="'+v+'"]'))$(id).value=v}};
}

const ATTR={size:'sz',symmetry:'grp',logic:'dif',starting:'gv',assists:'as',colours:'cm'};
class StrapworkPuzzle extends HTMLElement{
  static get observedAttributes(){return[...Object.keys(ATTR),'seed']}
  connectedCallback(){if(this._api)return;const r=this.attachShadow({mode:'open'});r.innerHTML='<style>'+CSS+'</style>'+HTML;
    this._api=mountStrapwork(r,this);for(const[a,id]of Object.entries(ATTR))this._api.set(id,this.getAttribute(a));this._api.newPuzzle()}
  attributeChangedCallback(name,_o,v){if(!this._api)return;if(name==='seed'){this._api.newPuzzle();return}
    this._api.set(ATTR[name],v);(name==='assists'||name==='colours')?this._api.draw():this._api.newPuzzle()}
  newPuzzle(){this._api&&this._api.newPuzzle()}
}
if(!customElements.get('strapwork-puzzle'))customElements.define('strapwork-puzzle',StrapworkPuzzle);
export{StrapworkPuzzle};
