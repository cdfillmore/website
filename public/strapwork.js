/*!
 * Strapwork — a toroidal Islamic-strapwork rotation puzzle (Hankin's method on the 4.8.8 tiling).
 * Self-contained Web Component, no dependencies.  Usage:
 *   <script type="module" src="strapwork.js"></script>
 *   <strapwork-puzzle size="4" symmetry="C2" logic="local" starting="0.25"
 *                     assists="light" colours="distinct" seed="daily" theme="auto"></strapwork-puzzle>
 * See HANDOFF.md for the full attribute/event reference.
 */
const CSS="\n:host{--sw-text:#1f2937;--sw-text-secondary:#6b7280;--sw-success:#15803d;--sw-warning:#b45309;--sw-accent-bg:#e0e7ff;--sw-accent-text:#3730a3;--sw-panel-bg:#f3f4f6;--sw-radius:10px;--sw-btn-bg:#fff;--sw-btn-border:#d1d5db;\ndisplay:block;max-width:560px;margin:0 auto;font-family:var(--sw-font,system-ui,-apple-system,Segoe UI,sans-serif);color:var(--sw-text)}\n:host([theme=dark]){--sw-text:#e5e7eb;--sw-text-secondary:#9ca3af;--sw-success:#4ade80;--sw-warning:#fbbf24;--sw-accent-bg:#312e81;--sw-accent-text:#c7d2fe;--sw-panel-bg:#1f2937;--sw-btn-bg:#111827;--sw-btn-border:#374151}\n@media (prefers-color-scheme:dark){:host([theme=auto]){--sw-text:#e5e7eb;--sw-text-secondary:#9ca3af;--sw-success:#4ade80;--sw-warning:#fbbf24;--sw-accent-bg:#312e81;--sw-accent-text:#c7d2fe;--sw-panel-bg:#1f2937;--sw-btn-bg:#111827;--sw-btn-border:#374151}}\n.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}\nbutton,select{font:inherit;font-size:14px;color:inherit;background:var(--sw-btn-bg);border:1px solid var(--sw-btn-border);border-radius:8px;padding:5px 10px;cursor:pointer}\nbutton:hover{filter:brightness(.96)}\n#bd{touch-action:manipulation;user-select:none;-webkit-user-select:none}\n:host([controls=minimal]) .ctl,:host([controls=none]) .ctl{display:none}\n:host([controls=none]) .help{display:none}\n\n.hd{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:1rem 0 8px}\n.hd label{font-size:14px;color:var(--text-secondary)}\n.sp{flex:1}\n.bw{text-align:center}\n.bw svg{width:100%;max-width:480px;height:auto}\n.ft{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:8px}\n.ft span{font-size:13px;color:var(--text-secondary)}\n@keyframes swp{0%{stroke-opacity:.95;stroke-width:5}35%{stroke-opacity:.75;stroke-width:15}100%{stroke-opacity:0;stroke-width:22}}\n.pl{stroke-opacity:0;animation:swp .9s ease-out 1}\n.hv{opacity:0;transition:opacity .12s}.hv.on{opacity:1}\n@keyframes swt{0%{opacity:.9;transform:scale(.55)}100%{opacity:0;transform:scale(1.25)}}\n.tp{transform-box:fill-box;transform-origin:center;animation:swt .6s ease-out 1 forwards}\n@media (prefers-reduced-motion:reduce){.pl{animation:none}.tp{animation:none;opacity:.6}}\n:host([demo]) .ctl,:host([demo]) .ft,:host([demo]) #why,:host([demo]) .help,:host([demo]) .bt,:host([demo]) .sws{display:none!important}\n:host([demo]) #bd{pointer-events:none}\n.sws{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:8px 0 0;font-size:12px;color:var(--sw-text-secondary)}.sws span{display:inline-flex;align-items:center;gap:4px}.sws i{width:14px;height:14px;border-radius:3px;display:inline-block}\n.lg summary{cursor:pointer;font-size:13px;color:var(--sw-text-secondary);margin-top:6px}\n.lg div{font-size:13px;color:var(--sw-text-secondary);margin-top:4px}\n";
const HTML="<h2 class=\"sr-only\">Toroidal strapwork rotation puzzle with coloured loops, loose-end markers, starting tiles, hints and adjustable board size.</h2>\n\n<div class=\"ctl\"><div class=\"hd\"><label for=\"sz\">Size</label><select id=\"sz\"><option value=\"3\">3×3</option><option value=\"4\" selected>4×4</option><option value=\"5\">5×5</option><option value=\"6\">6×6</option></select><label for=\"grp\">Symmetry</label><select id=\"grp\"><option value=\"D4\">D4</option><option value=\"D2\">D2</option><option value=\"C4\">C4</option><option value=\"D1\">D1</option><option value=\"C2\" selected>C2</option><option value=\"C1\">C1</option></select><label for=\"dif\">Logic</label><select id=\"dif\"><option value=\"local\" selected>Local</option><option value=\"hard\">Global</option></select></div>\n<div class=\"hd\"><label for=\"gv\">Starting tiles</label><select id=\"gv\"><option value=\"0\">None</option><option value=\"0.25\" selected>Some</option><option value=\"0.5\">Many</option></select><label for=\"as\">Assists</label><select id=\"as\"><option value=\"full\">Full</option><option value=\"light\" selected>Light</option><option value=\"none\">None</option></select><label for=\"cm\">Loop colours</label><select id=\"cm\"><option value=\"distinct\" selected>Distinct</option><option value=\"shape\">By shape</option><option value=\"sym\">Symmetric</option></select><label for=\"pl\">Palette</label><select id=\"pl\"><option value=\"orig\">Original</option><option value=\"golden\">Golden angle</option><option value=\"even\">Even spacing</option><option value=\"graph\">Graph colouring</option></select><button id=\"rc\">New colours</button><label for=\"sh\"><input type=\"checkbox\" id=\"sh\"> Hide centre</label><span class=\"sp\"></span><button id=\"nw\">New puzzle</button></div></div>\n<div class=\"ft\" style=\"margin:0 0 8px\"><span id=\"jn\" style=\"font-weight:500\"></span><span id=\"lc\" style=\"font-weight:500\"></span></div>\n<div class=\"bw\"><svg id=\"bd\" viewBox=\"-240 -240 480 480\"></svg></div><div id=\"sws\" class=\"sws\"></div>\n<div class=\"ft\"><span id=\"meta\"></span><span id=\"st\"></span></div>\n<div id=\"why\" style=\"display:none;background:var(--sw-panel-bg);border-radius:var(--sw-radius);padding:12px 14px;margin:10px 0 0;font-size:14px;line-height:1.6\"><div style=\"display:flex;gap:10px;align-items:flex-start\"><svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"color:var(--sw-warning);margin-top:2px;flex:none\"><path d=\"M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z\"/></svg><div><div style=\"display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 10px\"><figure style=\"margin:0;text-align:center\"><div id=\"wbA\"></div><figcaption id=\"wcA\" style=\"font-size:12px;color:var(--sw-text-secondary);margin-top:4px\">Before</figcaption></figure><span id=\"wAr\"><span aria-hidden=\"true\" style=\"font-size:20px;color:var(--sw-text-secondary)\">→</span></span><figure id=\"wfB\" style=\"margin:0;text-align:center\"><div id=\"wbB\"></div><figcaption style=\"font-size:12px;color:var(--sw-text-secondary);margin-top:4px\">After</figcaption></figure><figure id=\"wfC\" style=\"margin:0;text-align:center;display:none\"><div id=\"wbC\"></div><figcaption id=\"wcC\" style=\"font-size:12px;color:var(--sw-text-secondary);margin-top:4px\">What if</figcaption></figure></div><span id=\"whyt\"></span><details class=\"lg\"><summary>What the marks mean</summary><div>The amber tile is the one placed; its straps are drawn in gold. Ring: a strap must leave here. Cross: this edge must stay empty. Coral marks are broken before the move; gold marks are satisfied after it. Dashed outlines show the neighbours that decide it. Numbered tiles show a chain, in order: blue steps are forced, a coral number is where the what-if breaks.</div></details></div></div></div>\n<p class=\"help\" style=\"font-size:13px;color:var(--sw-text-secondary);text-align:center;margin:8px 0 0\">Assists: Full adds coral dots on loose strap ends and lightens fully joined tiles; Light keeps only loop colours; None hides all live feedback, but Check reports mismatched edges. Teal tiles are placed or look the same however they turn. Plum tiles are your own pins: they won’t rotate until unpinned. The board wraps at its edges.</p>\n<div class=\"bt\" style=\"display:flex;gap:10px;justify-content:center;margin-top:10px\"><button id=\"pm\" aria-pressed=\"false\">Pin mode</button><button id=\"ck\" style=\"display:none\">Check</button><button id=\"cs\" aria-pressed=\"false\" title=\"Colour each loop on its own, or give loops that are symmetric copies of each other the same colour\">Colours: per loop</button><button id=\"le\" aria-pressed=\"false\" title=\"Mark strap ends that don’t meet a strap on the neighbouring tile\">Loose straps</button><button id=\"hn\"><svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"color:var(--sw-warning);margin-top:2px;flex:none\"><path d=\"M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z\"/></svg> Hint</button><button id=\"au\">Solve it for me</button><button id=\"ht\" aria-pressed=\"false\" style=\"display:none\">Hide tiles</button><button id=\"sv\">Show solution</button></div>";

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function seedFrom(s){if(s==null||s==='')return null;if(s==='daily'){const d=new Date();s=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}

function mountStrapwork(root,host){
let RAND=Math.random,SEEDED=false;

let S = 95, TH = 60 * Math.PI / 180, MINX = 40, N = 4, PCL = 0.85;
function setSize(n) { N = n; S = Math.round(400 / n); }
const lo = () => -Math.floor(N / 2), DC = () => 0;
let VC = [0, 0], SPAN = null;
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
const PAL0=['#3B82C4','#C6D84E','#D0623A','#2BB3A3','#B5679E','#E0A93B','#8E7CE0','#7FC7F0','#7BAE4F','#E87FA4'];
const mixC=(a,b,t)=>'#'+[1,3,5].map(k=>Math.round(parseInt(a.substr(k,2),16)*(1-t)+parseInt(b.substr(k,2),16)*t).toString(16).padStart(2,'0')).join('');
const PALE=PAL0.map(c=>mixC(c,'#EEE5D1',0.5));
const GA=137.50776405;
const hsl2hex=(h,s,l)=>{s/=100;l/=100;const f=n=>{const k=(n+h/30)%12,c=l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(c*255).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)};
const evenPal=(h0,n)=>Array.from({length:Math.max(1,n)},(_,k)=>hsl2hex((h0+k*360/Math.max(1,n))%360,62,58));
const hueHex=c=>{const[r,g,b]=[1,3,5].map(k=>parseInt(c.substr(k,2),16)/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(!d)return 0;const h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return(h*60+360)%360};
const hueGap=(a,b)=>{const d=Math.abs(hueHex(a)-hueHex(b));return Math.min(d,360-d)};
// spread K even hue slots over the classes so classes that touch sit far apart: maximise the smallest gap between touching classes, then the weighted log-gaps; swap hill-climbing from many random starts
function spreadSlots(K,E,rng){if(K<3)return[...Array(K).keys()];const cd=(p,q)=>{const d=Math.abs(p-q);return Math.min(d,K-d)};
 const sc=P=>{let mn=1e9,s=0;for(const[a,b,w]of E){const d=cd(P[a],P[b]);if(d<mn)mn=d;s+=w*Math.log(d)}return mn*1e4+s};
 let best=null,bs=-Infinity;for(let r=0;r<40;r++){const P=[...Array(K).keys()];for(let i=K-1;i>0;i--){const j=Math.floor(rng()*(i+1));[P[i],P[j]]=[P[j],P[i]]}
  let cur=sc(P),imp=true;while(imp){imp=false;for(let a=0;a<K;a++)for(let b=a+1;b<K;b++){[P[a],P[b]]=[P[b],P[a]];const v=sc(P);if(v>cur+1e-9){cur=v;imp=true}else[P[a],P[b]]=[P[b],P[a]]}}
  if(cur>bs){bs=cur;best=P.slice()}}return best}
const goldenPal=(h0,n=48)=>Array.from({length:n},(_,k)=>hsl2hex((h0+k*GA)%360,62,58));
const hashStr=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const CBG='#000000',COUT='#0B1018',CREAM='#EEE5D1',CGRD='#2C3A50',CNEU='#B9B3A6',CFIX='#174241',CFIXL='#3FBFAE';
const polyPts=(type,grow=0)=>{const n=TYPES[type].n,ap=TYPES[type].ap()+grow,r=ap/Math.cos(Math.PI/n),off=type==='oct'?Math.PI/8:0;return Array.from({length:n},(_,k)=>{const a=off+2*Math.PI*k/n;return (r*Math.cos(a)).toFixed(2)+','+(r*Math.sin(a)).toFixed(2)}).join(' ')};
const pd=pts=>'M'+pts.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L');
function sub(pts,t0,t1){t0=Math.max(0,t0);t1=Math.min(pts.length-1,t1);const at=t=>{const i=Math.min(Math.floor(t),pts.length-2),f=t-i;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f]};const o=[at(t0)];for(let i=Math.ceil(t0);i<t1;i++)o.push(pts[i]);o.push(at(t1));return o}
const ext=(p,q,e)=>{const L=dist(p,q);return[p[0]+(p[0]-q[0])/L*e,p[1]+(p[1]-q[1])/L*e]};
const J='stroke-linejoin="miter" stroke-miterlimit="6" fill="none"';
const MARG=0.45;
const OFFS=()=>{const o=[];for(const a of [-1,0,1])for(const b of [-1,0,1])o.push([a*N,b*N]);return o};
// tiles near the view window; while panning, near the box spanning both windows. Hint close-ups (pad) stay on the torus square.
const near=(t,o,pad)=>{const b=N/2+MARG+(pad?2.6:0.8),A=pad?[0,0]:SPAN?SPAN[0]:VC,B=pad?[0,0]:SPAN?SPAN[1]:VC;
 return Math.abs(t.x+o[0]-(A[0]+B[0])/2)<b+Math.abs(A[0]-B[0])/2&&Math.abs(t.y+o[1]-(A[1]+B[1])/2)<b+Math.abs(A[1]-B[1])/2};
const inWin=(t,o)=>{const dx=t.x+o[0]-VC[0],dy=t.y+o[1]-VC[1];return dx>=-N/2&&dx<N/2&&dy>=-N/2&&dy<N/2};
function liveLoops(tiles,rot,distinct,solCol,PAL=PAL0){
 const segAt=new Map(),ids=[],id=new Map();
 tiles.forEach((t,ci)=>{const n=t.n;t.tile.segs.forEach((s,si)=>{id.set(ci+':'+si,ids.length);ids.push(ci+':'+si);for(const lp of [s.a,s.b])segAt.set(ci+':'+(2*(((lp>>1)+rot[ci])%n)+(lp&1)),[ci,si]);});});
 const par=ids.map((_,i)=>i),find=x=>par[x]===x?x:(par[x]=find(par[x]));const open=new Array(ids.length).fill(0);
 tiles.forEach((t,ci)=>{const n=t.n;t.tile.segs.forEach((s,si)=>{for(const lp of [s.a,s.b]){const slot=((lp>>1)+rot[ci])%n,nb=t.nbr[slot],nx=nb?segAt.get(nb[0]+':'+(2*nb[1]+(lp&1))):null;
  const me=id.get(ci+':'+si);if(!nx){open[me]++;continue}const o=id.get(nx[0]+':'+nx[1]);par[find(me)]=find(o);}})});
 const size=new Map(),loose=new Map();ids.forEach((k,i)=>{const r=find(i);size.set(r,(size.get(r)||0)+1);loose.set(r,(loose.get(r)||0)+open[i])});
 const col=new Map();let closed=0;size.forEach((n,r)=>{if(loose.get(r)===0)closed++});
 // a loop's id is its smallest segment key: stable while the loop itself doesn't change
 const minK=new Map();ids.forEach((k,i)=>{const r=find(i);if(!minK.has(r)||k<minK.get(r))minK.set(r,k)});
 const loopOf=new Map(),closedIds=new Set();ids.forEach((k,i)=>{const r=find(i);loopOf.set(k,minK.get(r));if(loose.get(r)===0)closedIds.add(minK.get(r))});
 if(distinct){
  const ext=(base,m,l)=>{const p=base.slice();for(let k=0;p.length<m;k++)p.push(`hsl(${Math.round((k*137.5+20)%360)},55%,${l}%)`);return p};
  const pick=(roots,pal)=>{const out=new Map();roots.sort((a,b)=>hashStr(minK.get(a))-hashStr(minK.get(b))).forEach((r,k)=>out.set(r,pal[k]));return out};
  const cR=[...size.keys()].filter(r=>loose.get(r)===0);
  // closed loops keep the colour they have in the solution, so colours don't shuffle as more loops close;
  // open strands stay neutral (CNEU) until their loop closes
  const cl=solCol?new Map(cR.map(r=>[r,solCol.get(minK.get(r))||PAL[hashStr(minK.get(r))%PAL.length]])):pick(cR,ext(PAL,cR.length,58));
  ids.forEach((k,i)=>{const r=find(i);if(cl.has(r))col.set(k,cl.get(r))});}
 else ids.forEach((k,i)=>{const r=find(i),n=size.get(r);if(loose.get(r)===0)col.set(k,PAL[hashStr('L'+n)%PAL.length])});
 const ok=new Set();ids.forEach((k,i)=>{if(!open[i])ok.add(k)});
 return{col,closed,ok,loopOf,closedIds}}
function tlayers(tile,colOf,weave){const strands=[],pieces=[[],[],[]];
 tile.segs.forEach((sg,si)=>{const P=sg.pts;strands.push([pd([ext(P[0],P[1],1.2),P[1],ext(P[2],P[1],1.2)]),colOf(si)])});
 [8,9,10].forEach((h,li)=>{
 for(const x of tile.xs){const si=x.over,t=si===x.i?x.ti:x.tj,sg=tile.segs[si];const m=Math.min(Math.floor(t),1);const dl=h/dist(sg.pts[m],sg.pts[m+1]);pieces[li].push([pd(sub(sg.pts,t-dl,t+dl)),colOf(si)])}
 if(weave)tile.segs.forEach((sg,si)=>{for(const [end,pt,nx] of [[sg.a,sg.pts[0],sg.pts[1]],[sg.b,sg.pts[2],sg.pts[1]]]){
  if(tile.flags[end>>1]!==(end&1)+1||(weave!==true&&!weave(end)))continue;const f=(h+1)/dist(pt,nx);pieces[li].push([pd([ext(pt,nx,1.2),[pt[0]+(nx[0]-pt[0])*f,pt[1]+(nx[1]-pt[1])*f]]),colOf(si)])}})});
 return{strands,pieces}}
function tboard(tiles,rot,opt){const H=N/2*S,V=(N/2+MARG)*S,c=0,cx=VC[0]*S,cy=VC[1]*S;let base='',L=['','','','',''],hits='',marks='';
 const lp=liveLoops(tiles,rot,opt.distinct,opt.solCol,opt.pal||PAL0),P=tiles.map(portsOf);
 const has=(i,sl)=>P[i][(sl-rot[i]+tiles[i].n)%tiles[i].n];
 // loops that closed since the previous draw get a one-off glow
 const pulse=opt.prevClosed?new Set([...lp.closedIds].filter(x=>!opt.prevClosed.has(x))):new Set();let hov='';
 // while playing, the over-under weave at a tile edge appears once the straps across that edge join up
 const joinedEnd=i=>end=>{const t=tiles[i],sl=((end>>1)+rot[i])%t.n,nb=t.nbr[sl];return !!nb&&has(nb[0],nb[1])};
 const sat=tiles.map((t,i)=>t.tile.segs.length>0&&[...Array(t.n).keys()].every(sl=>!has(i,sl)||has(t.nbr[sl][0],t.nbr[sl][1])));
 const fixedLook=tiles.map(t=>vOptions(t.tile).length<2);
 const lay=tiles.map((t,i)=>tlayers(t.tile,si=>opt.mini&&opt.hint&&opt.hint.i===i?'#FAC775':opt.colour?(lp.col.get(i+':'+si)||(opt.mini?CREAM:CNEU)):CREAM,opt.weave===true?true:opt.weave?joinedEnd(i):()=>false));
 OFFS().forEach(o=>tiles.forEach((t,i)=>{if(!near(t,o,opt.pad))return;const X=(t.x+o[0])*S,Y=(t.y+o[1])*S,tt=`translate(${X.toFixed(2)},${Y.toFixed(2)})`,tr=`${tt} rotate(${360/t.n*rot[i]})`;
  const bgc=!opt.play?CBG:(opt.hint&&opt.hint.i===i)?'#5A4818':(opt.fixed.has(i)||fixedLook[i])?CFIX:(opt.pins&&opt.pins.has(i))?'#4A2443':(opt.shade&&sat[i])?'#24344C':CBG;base+=`<polygon transform="${tt}" points="${polyPts(t.type,.6)}" fill="${bgc}" stroke="${bgc}"/>`;
  const da=opt.mini?'':` data-t="${i}" data-tt="${tt}" data-r="${360/t.n*rot[i]}"`;
  if(opt.play||opt.grid)base+=`<polygon${da} transform="${tr}" points="${polyPts(t.type)}" fill="none" stroke="${CGRD}"/>`;
  if(opt.play&&!opt.mini&&(opt.fixed.has(i)||fixedLook[i])&&!(opt.hint&&opt.hint.i===i))base+=`<polygon transform="${tt}" points="${polyPts(t.type,-2.5)}" fill="none" stroke="${CFIXL}" stroke-opacity=".7" stroke-width="1.5"/>`;
  const {strands,pieces}=lay[i];const g=x=>`<g${da} transform="${tr}">${x}</g>`;
  L[0]+=g(strands.map(([d,col],si)=>(pulse.has(lp.loopOf.get(i+':'+si))?`<path class="pl" d="${d}" stroke="${col}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="none"/>`:'')+`<path d="${d}" stroke="${COUT}" stroke-width="8" ${J}/>`).join(''));
  L[1]+=g(strands.map(([d,col])=>`<path d="${d}" stroke="${col}" stroke-width="4.5" ${J}/>`).join(''));
  L[2]+=g(pieces[0].map(([d])=>`<path d="${d}" stroke="${bgc}" stroke-width="13" fill="none"/>`).join(''));
  L[3]+=g(pieces[1].map(([d])=>`<path d="${d}" stroke="${COUT}" stroke-width="8" ${J}/>`).join(''));
  L[4]+=g(pieces[2].map(([d,col])=>`<path d="${d}" stroke="${col}" stroke-width="4.5" ${J}/>`).join(''));
  if(!opt.play)return;
  let nub='';if(opt.nubs)for(let e=0;e<t.n;e++){if(!P[i][e])continue;const sl=(e+rot[i])%t.n,nb=t.nbr[sl];if(has(nb[0],nb[1]))continue;const M=ray(t.type,2*e).M;nub+=`<circle cx="${M[0].toFixed(1)}" cy="${M[1].toFixed(1)}" r="4.2" fill="#F0997B" stroke="${COUT}" stroke-width="1.2"/>`}
  if(nub)marks+=g(nub);
  if(!opt.mini&&!(opt.fixed.has(i)||fixedLook[i])){hits+=`<polygon data-i="${i}" transform="${tt}" points="${polyPts(t.type)}" fill="transparent" style="cursor:pointer"/>`;
   // hover outline on every copy of the tile, drawn above the veil so the wrapped copies show through
   hov+=`<polygon class="hv${opt.hover===i?' on':''}" data-h="${i}" transform="${tt}" points="${polyPts(t.type,-1.5)}" fill="#9FD8F5" fill-opacity=".10" stroke="#9FD8F5" stroke-width="2" pointer-events="none"/>`;}
  if(opt.tap===i&&inWin(t,o))marks+=`<circle class="tp" cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${(S*.3).toFixed(1)}" fill="#FFFFFF" fill-opacity=".18" stroke="#FFFFFF" stroke-opacity=".8" stroke-width="2" pointer-events="none"/>`;
  const hn=opt.hint;const bd=hn&&hn.badges&&hn.badges.find(b=>b.j===i);if(bd){const bc=bd.bad?'#F0997B':'#7FC7F0';marks+=`<polygon transform="${tt}" points="${polyPts(t.type,-3)}" fill="none" stroke="${bc}" stroke-width="${opt.mini?S*.035:2}" pointer-events="none"/><circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${opt.mini?(S*.2).toFixed(1):13}" fill="${COUT}" stroke="${bc}" stroke-width="${opt.mini?S*.04:2.5}" pointer-events="none"/><text x="${X.toFixed(1)}" y="${(Y+(opt.mini?S*.085:5.5)).toFixed(1)}" text-anchor="middle" font-size="${opt.mini?(S*.24).toFixed(1):15}" font-weight="600" font-family="system-ui,sans-serif" fill="${bc}" pointer-events="none">${String(bd.l).replace(/[①-⑳]/,ch=>ch.charCodeAt(0)-0x245F)}</text>`}
  if(hn&&hn.nb.has(i))marks+=`<polygon transform="${tt}" points="${polyPts(t.type,-3)}" fill="none" stroke="#FAC775" stroke-width="1.5" stroke-dasharray="5 4" pointer-events="none"/>`;
  if(hn&&hn.i===i){
   hn.marks.forEach(m=>{const a=TYPES[t.type].phi(m.sl),ap=TYPES[t.type].ap(),ok=has(i,m.sl)===m.v,mc=ok?'#FAC775':'#F0997B',x=X+ap*Math.cos(a),y=Y+ap*Math.sin(a),xo=X+(ap+10)*Math.cos(a),yo=Y+(ap+10)*Math.sin(a);
    marks+=m.v?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="none" stroke="${mc}" stroke-width="3" pointer-events="none"/>`:`<g stroke="${mc}" stroke-width="3" stroke-linecap="round" pointer-events="none"><line x1="${xo-5}" y1="${yo-5}" x2="${xo+5}" y2="${yo+5}"/><line x1="${xo-5}" y1="${yo+5}" x2="${xo+5}" y2="${yo-5}"/></g>`})}}));
 const veil=opt.bare?`<g id="vl"></g>`:`<g id="vl" transform="translate(${cx.toFixed(2)},${cy.toFixed(2)})"><path d="M${c-V} ${c-V}H${c+V}V${c+V}H${c-V}Z M${c-H} ${c-H}V${c+H}H${c+H}V${c-H}Z" fill="#0B1018" fill-opacity="0.6" fill-rule="evenodd" pointer-events="none"/><rect x="${c-H}" y="${c-H}" width="${2*H}" height="${2*H}" fill="none" stroke="#9FA9B8" stroke-width="1" stroke-dasharray="4 4" pointer-events="none"/></g>`;
 const vb=`${(cx-V).toFixed(1)} ${(cy-V).toFixed(1)} ${(2*V).toFixed(1)} ${(2*V).toFixed(1)}`;
 const W=SPAN||[VC,VC],k0=Math.min(W[0][0],W[1][0])*S-V,k1=Math.min(W[0][1],W[1][1])*S-V,kw=Math.abs(W[0][0]-W[1][0])*S+2*V,kh=Math.abs(W[0][1]-W[1][1])*S+2*V;
 if(opt.mini)return base+L.join('')+marks;
 return{svg:`<defs><clipPath id="vc"><rect x="${k0}" y="${k1}" width="${kw}" height="${kh}"/></clipPath></defs><g clip-path="url(#vc)">${base}${L.join('')}${marks}${hits}${veil}${hov}</g>`,vb,closed:lp.closed,closedIds:lp.closedIds,bad:tiles.reduce((s,t,i)=>s+[...Array(t.n).keys()].filter(sl=>has(i,sl)!==has(t.nbr[sl][0],t.nbr[sl][1])).length,0)/2,sat:sat.filter(Boolean).length,total:tiles.filter(t=>t.tile.segs.length).length}}
setAngle(60);
const DESC={D4:'4 rotations and 4 mirrors',D2:'half-turn and 2 mirrors',C4:'4 rotations',D1:'1 mirror',C2:'half-turn',C1:'no symmetry'};
let LOOSE=false,PZ=null,ROT=[],SHOW=false,FIX=new Set(),HN=null,PIN=new Set(),PMODE=false,LP=null,LPF=false,TAPS=0,PAR=0,HINTS=0,CHECKS=0,CHK='',PREVC=null,HOV=-1,TAPI=-1,DEMO=null,SHIFTON=false,SHIFT=[0,0],PREVFIN=null,PANA=0,FREE=false,DRAG=null,RC=[0,0],AUTO=0,AUTOD=false,HIDET=false,GOLD=false,PMODE2='orig',H0=0,PAL=PAL0;
const $=id=>root.getElementById(id);

// ---- hidden centre: the window starts on an octagon no symmetry fixes, and pans to the symmetry centre once solved ----
function pickShift(){SHIFT=[0,0];if(!SHIFTON||!PZ||PZ.group==='C1'||host.hasAttribute('demo'))return;
 const G=GROUPS[PZ.group].map(k=>MATS[k]),c=[];
 for(let x=lo();x<lo()+N;x++)for(let y=lo();y<lo()+N;y++){if(!x&&!y)continue;const st=G.filter(m=>{const[a,b]=app(m,x,y);return ck(a,b)===ck(x,y)}).length;c.push({x,y,st})}
 const m=Math.min(...c.map(q=>q.st)),best=c.filter(q=>q.st===m);const q=best[rnd(best.length)];SHIFT=[q.x,q.y]}
function setView(){const V=(N/2+MARG)*S,bd=$('bd'),vl=bd.querySelector('#vl');bd.setAttribute('viewBox',`${(VC[0]*S-V).toFixed(1)} ${(VC[1]*S-V).toFixed(1)} ${(2*V).toFixed(1)} ${(2*V).toFixed(1)}`);if(vl)vl.setAttribute('transform',`translate(${(VC[0]*S).toFixed(2)},${(VC[1]*S).toFixed(2)})`)}
function startPan(to,dl=0){cancelAnimationFrame(PANA);const from=VC.slice(),V=(N/2+MARG)*S,t0=performance.now()+dl,DUR=Math.hypot(to[0]-from[0],to[1]-from[1])<1?320:1500,ez=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
 const f=now=>{const u=Math.max(0,Math.min(1,(now-t0)/DUR)),k=ez(u);VC=[from[0]+(to[0]-from[0])*k,from[1]+(to[1]-from[1])*k];
  setView();
  if(u<1)PANA=requestAnimationFrame(f);else{VC=to.slice();SPAN=null}};PANA=requestAnimationFrame(f)}
const solved=()=>PZ.tiles.every((t,i)=>vKey(t.tile,ROT[i])===vKey(t.tile,0));
// ---- rotation animation: each turning tile carries an angular offset that eases back to 0 ----
const ANIM=new Map(),RM=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const ADUR=240,ease=u=>{const c=1.3,v=u-1;return 1+(c+1)*v*v*v+c*v*v};// ease-out with a small overshoot
let AF=0;
const animOff=(i,now)=>{const a=ANIM.get(i);if(!a)return 0;const u=Math.min(1,(now-a.t0)/ADUR);return a.from*(1-ease(u))};
function applyAnim(now){const bd=$('bd');ANIM.forEach((a,i)=>{const off=animOff(i,now);
  bd.querySelectorAll(`[data-t="${i}"]`).forEach(el=>el.setAttribute('transform',`${el.dataset.tt} rotate(${(+el.dataset.r+off).toFixed(2)})`));
  if(now-a.t0>=ADUR)ANIM.delete(i)})}
function tick(now){applyAnim(now);AF=ANIM.size?requestAnimationFrame(tick):0}
function spin(i,deg){if(RM||!deg)return;const now=performance.now();ANIM.set(i,{from:animOff(i,now)-deg,t0:now});if(!AF)AF=requestAnimationFrame(tick)}
function draw(){const ok=solved(),fin=SHOW||ok,rot=fin?PZ.tiles.map(()=>0):ROT,as=$('as').value;
 if(!fin)FREE=false;const tgt=fin?(FREE?FREE.slice():[0,0]):SHIFT,pan=PREVFIN!==null&&!RM&&(Math.abs(VC[0]-tgt[0])>1e-6||Math.abs(VC[1]-tgt[1])>1e-6);if(pan)SPAN=[VC.slice(),tgt];else{cancelAnimationFrame(PANA);VC=tgt.slice();SPAN=null}
 const r=tboard(PZ.tiles,rot,{colour:fin||as!=='none',distinct:$('cm').value!=='shape',solCol:$('cm').value==='sym'?PZ.symCol:PZ.solCol,play:!fin,nubs:as==='full'||LOOSE,shade:as==='full',fixed:FIX,pins:PIN,pal:PAL,weave:fin?true:as!=='none',grid:!(fin&&HIDET),bare:fin&&HIDET,hint:fin?null:HN,prevClosed:SHOW||as==='none'?null:PREVC,hover:fin?-1:HOV,tap:fin?-1:TAPI});PREVC=SHOW?null:r.closedIds;$('bd').setAttribute('viewBox',r.vb);$('bd').innerHTML=r.svg;if(ANIM.size)applyAnim(performance.now());if(pan)startPan(tgt,fin&&PREVFIN===false?700:0);PREVFIN=fin;RC=VC.slice();$('bd').style.cursor=fin?(DRAG?'grabbing':'grab'):'';$('bd').style.touchAction=fin?'none':'';
 $('lc').textContent=as==='none'&&!fin?`Target: ${PZ.K} loops`:`Closed loops ${r.closed} / ${PZ.K}`;$('lc').style.color=(as!=='none'||fin)&&r.closed===PZ.K?'var(--sw-success)':'';
 $('jn').textContent=fin?'':(as==='full'?`Joined tiles ${r.sat} / ${r.total}`:`Taps ${TAPS} · par ${PAR}`)+(PIN.size?` · pinned ${PIN.size}`:'');
 $('meta').textContent=`${PZ.group} · ${DESC[PZ.group]}`+(PZ.grade.whatIfs?` · global logic: ${PZ.grade.whatIfs>1?PZ.grade.whatIfs+' what-ifs, each':'1 what-if,'} ≤ ${PZ.grade.maxChain} step${PZ.grade.maxChain>1?'s':''}`:' · local logic: matching neighbours is enough')+(PZ.grade.added.length?` · ${PZ.grade.added.length} extra tile${PZ.grade.added.length>1?'s':''} placed to keep chains short`:'');
 const extra=[HINTS?`${HINTS} hint${HINTS>1?'s':''}`:'',CHECKS?`${CHECKS} check${CHECKS>1?'s':''}`:''].filter(Boolean).join(', ');
 $('st').textContent=SHOW?'Showing solution':ok&&AUTOD?'Solved for you':ok?`Solved in ${TAPS} taps (par ${PAR})`+(extra?` · ${extra}`:''):CHK||(PMODE?'Pin mode: tap tiles to pin or unpin':'Tap to turn · right-click turns back · long-press or shift-click to pin');$('st').style.color=!SHOW&&ok?'var(--sw-success)':'';
 $('ck').style.display=as==='none'&&!fin?'':'none';$('le').style.display=as==='full'||fin?'none':'';
 $('sv').textContent=SHOW?'Hide solution':'Show solution';$('rc').style.display=PMODE2!=='orig'?'':'none';{const L=$('cm').value==='sym'?PZ.symList:PZ.solList,hue=c=>{const[r,g,b]=[1,3,5].map(k=>parseInt(c.substr(k,2),16)/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(!d)return 0;let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return Math.round((h*60+360)%360)};$('sws').innerHTML=L.map((c,k)=>`<span><i style="background:${c}"></i>${k+1}: ${hue(c)}°</span>`).join('')+(PMODE2==='golden'?`<span>start ${Math.round(H0)}°, step 137.5°</span>`:(PMODE2==='even'||PMODE2==='graph')?`<span>${L.length} colour${L.length>1?'s':''}, ${Math.round(360/L.length*10)/10}° apart</span>`:'')+(()=>{const gp=$('cm').value==='sym'?PZ.symColGap:PZ.solColGap;return gp==null?'':`<span><b style="color:var(--sw-text)">${gp.pairs} of ${gp.all} pairs touch · closest ${Math.round(gp.min)}° · weighted mean gap ${Math.round(gp.mean)}°</b></span>`})()}$('au').style.display=fin?'none':'';$('ht').style.display=fin?'':'none';$('ht').textContent=HIDET?'Show tiles':'Hide tiles';$('ht').setAttribute('aria-pressed',HIDET);$('ht').style.background=HIDET?'var(--sw-accent-bg)':'';$('ht').style.color=HIDET?'var(--sw-accent-text)':'';$('au').disabled=!!AUTO;{const sy=$('cm').value==='sym';$('cs').textContent=sy?'Colours: symmetric':'Colours: per loop';$('cs').setAttribute('aria-pressed',sy);$('cs').style.background=sy?'var(--sw-accent-bg)':'';$('cs').style.color=sy?'var(--sw-accent-text)':''}}
function step(i,dir){const t=PZ.tiles[i].tile,o=vOptions(t),ks=o.map(k=>vKey(t,k)),cur=ks.indexOf(vKey(t,ROT[i])),n=t.n,old=ROT[i];ROT[i]=o[(cur+dir+o.length)%o.length];
 let d=((ROT[i]-old)%n+n)%n;if(dir<0&&d>0)d-=n;spin(i,d*360/n);TAPS++;CHK='';HN=null;$('why').style.display='none';draw()}
function newPuzzle(){$('st').textContent='Generating…';
 setTimeout(()=>{setSize(+$('sz').value);const g=$('grp').value,hard=$('dif').value==='hard',t0=Date.now();let best=null,tries=0;
  while(true){const z=makePuzzle(g,.75,.6);if(!(hard&&z.globalTiles===0)){z.grade=grade(z.tiles,z.K,z.locks);if(z.grade.added.length){z.locks=z.grade.locks;z.globalTiles=solve(z.tiles,z.K,z.locks).globalTiles}}
   if(z.grade){const ok=z.grade.ok,glob=ok&&z.grade.whatIfs>0;const score=(z.K>=3?1000:z.K*100)+(ok?500:0)+(hard?(glob?200:0)+z.globalTiles:-z.globalTiles);if(!best||score>best.s)best={z,s:score}}
   if(best&&best.z.K>=3&&best.z.grade.ok&&(hard?best.z.grade.whatIfs>0:best.z.globalTiles===0))break;if((SEEDED?++tries>=100:Date.now()-t0>4000)&&best)break}
  PZ=best.z;ANIM.clear();SHOW=false;HN=null;PIN=new Set();TAPS=0;HINTS=0;CHECKS=0;CHK='';PREVC=null;HOV=-1;TAPI=-1;$('why').style.display='none';
  
  const free=PZ.tiles.map((t,i)=>!PZ.locks.has(i)&&vOptions(t.tile).length>1?i:-1).filter(i=>i>=0);
  FIX=new Set(PZ.locks);shuffle(free).slice(0,Math.round(free.length*+$('gv').value)).forEach(i=>FIX.add(i));
  ROT=PZ.tiles.map((t,i)=>{if(FIX.has(i))return 0;const o=vOptions(t.tile).filter(k=>vKey(t.tile,k)!==vKey(t.tile,0));return o.length?o[rnd(o.length)]:0});
  PAR=PZ.tiles.reduce((s,t,i)=>{if(FIX.has(i))return s;const o=vOptions(t.tile),ks=o.map(k=>vKey(t.tile,k)),L=o.length,c=ks.indexOf(vKey(t.tile,ROT[i])),g=ks.indexOf(vKey(t.tile,0));return s+Math.min((g-c+L)%L,(c-g+L)%L)},0);pickShift();H0=RAND()*360;setPalette();buildCols();PREVFIN=null;FREE=false;DRAG=null;clearTimeout(AUTO);AUTO=0;AUTOD=false;draw();if(host.hasAttribute('demo'))startDemo()},20)}
// ---- demo mode: plays the puzzle by itself, tile by tile, then starts over ----
function scramble(){ROT=PZ.tiles.map((t,i)=>{if(FIX.has(i))return 0;const o=vOptions(t.tile).filter(k=>vKey(t.tile,k)!==vKey(t.tile,0));return o.length?o[rnd(o.length)]:0})}
function startDemo(){clearTimeout(DEMO);const right=i=>vKey(PZ.tiles[i].tile,ROT[i])===vKey(PZ.tiles[i].tile,0);
 const order=PZ.tiles.map((t,i)=>i).filter(i=>!FIX.has(i)&&vOptions(PZ.tiles[i].tile).length>1).sort((a,b)=>(PZ.tiles[a].y-PZ.tiles[b].y)||(PZ.tiles[a].x-PZ.tiles[b].x));
 const tick=()=>{if(!host.isConnected)return;if(solved()){TAPI=-1;DEMO=setTimeout(()=>{scramble();PREVC=null;draw();DEMO=setTimeout(tick,900)},2800);return}
  const i=order.find(j=>!right(j));const t=PZ.tiles[i].tile,o=vOptions(t),ks=o.map(k=>vKey(t,k)),L=o.length,c=ks.indexOf(vKey(t,ROT[i])),g=ks.indexOf(vKey(t,0));
  TAPI=i;step(i,(g-c+L)%L<=(c-g+L)%L?1:-1);DEMO=setTimeout(tick,right(i)?520:380)};
 DEMO=setTimeout(tick,900)}
const DIRW=['right','bottom-right','bottom','bottom-left','left','top-left','top','top-right'];
const slotDir=(t,sl)=>{const a=TYPES[t.type].phi(sl);return DIRW[((Math.round(a/(Math.PI/4))%8)+8)%8]};
const TN={oct:'octagon',sq:'square'};
const listJoin=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const LMAX=2;
function prop(T,P,dom,seed){const sig=(i,k,sl)=>P[i][(sl-k+T[i].n)%T[i].n];dom=dom.map(d=>d.slice());
 const when=new Map(),cause=new Map(),info=new Map(),ev=new Map();seed.forEach(i=>when.set(i,0));
 for(let r=1;r<=120;r++){const nd=dom.map(d=>d.slice());let ch=false;
  for(let i=0;i<T.length;i++){const t=T[i];
   const allowed=t.nbr.map(([j,sj])=>new Set(dom[j].map(kj=>sig(j,kj,sj))));
   const f=dom[i].filter(k=>allowed.every((S,sl)=>S.has(sig(i,k,sl))));
   if(f.length===dom[i].length)continue;
   const cs=cause.get(i)||new Set();
   for(const k of dom[i]){if(f.includes(k))continue;let pick=-1,best=1e9;
    for(let sl=0;sl<t.n;sl++){if(allowed[sl].has(sig(i,k,sl)))continue;const j=t.nbr[sl][0];if(when.has(j)&&when.get(j)<r&&when.get(j)<best){best=when.get(j);pick=j}}
    if(pick>=0)cs.add(pick)}
   const ecs=new Set();for(const k of dom[i]){if(f.includes(k))continue;let pick=-1,best=1e9;for(let sl=0;sl<t.n;sl++){if(allowed[sl].has(sig(i,k,sl)))continue;const j=t.nbr[sl][0];if(when.has(j)&&when.get(j)<r&&when.get(j)<best){best=when.get(j);pick=j}}if(pick>=0)ecs.add(pick)}if(!ev.has(i))ev.set(i,[]);ev.get(i).push({r,cs:ecs});cause.set(i,cs);nd[i]=f;ch=true;if(!when.has(i))when.set(i,r);
   if(f.length===1&&!info.has(i))info.set(i,{round:r,allowed,prev:dom.map(d=>d.length),opts:dom[i].slice()});
   if(!f.length)return{dom:nd,dead:i,when,cause,info,ev}}
  dom=nd;if(!ch)break}
 return{dom,dead:-1,when,cause,info,ev}}
function closure(R,end,root){const need=new Map([[end,1e9]]),q=[end];
 while(q.length){const x=q.pop(),L=need.get(x);for(const e of R.ev.get(x)||[]){if(e.r>L)continue;for(const c of e.cs){if(c===root)continue;if(!need.has(c)||need.get(c)<e.r-1){need.set(c,e.r-1);q.push(c)}}}}
 const tm=new Map();need.forEach((L,x)=>{let m=0;for(const e of R.ev.get(x)||[])if(e.r<=L)m=Math.max(m,e.r);tm.set(x,x===end?1e9:m)});
 const out=[...need.keys()].sort((a,b)=>tm.get(a)-tm.get(b));R.tm=tm;R.need=need;if(root<0)out.pop();return out}
function refOf(R,j,chain,root){const L=R.need.get(j),pos=chain.indexOf(j);let best=null;for(const e of R.ev.get(j)||[]){if(e.r>L)continue;for(const c of e.cs){const p=chain.indexOf(c);if(p>=0&&p<pos&&(best===null||p>chain.indexOf(best)))best=c}}return best===null?root:best}
function whatIf(T,P,dom,i,k,K){const d=dom.map(x=>x.slice());d[i]=[k];const R=prop(T,P,d,[i]);
 if(R.dead>=0){const ch=closure(R,R.dead,i);return{kind:'dead',k,chain:ch,cost:ch.length,R}}
 if(R.dom.every(x=>x.length===1)){const lc=loopCount(T,R.dom.map(x=>x[0]));if(lc!==K){const ch=[...R.when.keys()].filter(j=>j!==i).sort((a,b)=>R.when.get(a)-R.when.get(b));return{kind:'loops',k,lc,chain:ch,cost:ch.length,R}}}
 return null}
function bestWhatIf(T,P,dom,K,ok){let best=null;
 for(let i=0;i<T.length;i++){if(dom[i].length<2||!ok(i))continue;const t=T[i].tile,alts=dom[i].filter(k=>vKey(t,k)!==vKey(t,0));const ws=[];let cost=0,fail=false;
  for(const k of alts){const w=whatIf(T,P,dom,i,k,K);if(!w){fail=true;break}ws.push(w);cost=Math.max(cost,w.cost);if(best&&cost>best.cost){fail=true;break}}
  if(fail)continue;if(!best||cost<best.cost||(cost===best.cost&&ws.length<best.ws.length))best={i,ws,cost}}
 return best}
function grade(T,K,locks0){const P=T.map(portsOf),locks=new Set(locks0),known=new Set(locks0),added=[];let maxChain=0,whatIfs=0,maxFwd=0;
 const mk=()=>T.map((t,i)=>known.has(i)?[0]:vOptions(t.tile));
 const done=()=>T.every((t,i)=>known.has(i)||vOptions(t.tile).length<2);
 const fwdBest=B=>{let b=null;for(const i of B.info.keys()){if(known.has(i))continue;const L=closure(B,i,-1).length+1;if(!b||L<b.L)b={i,L}}return b};
 const step=()=>{const B=prop(T,P,mk(),[]);const f=fwdBest(B);if(f&&f.L<=LMAX)return{kind:'f',i:f.i,L:f.L,B,f};
  const w=B.dom.some((d,i)=>!known.has(i)&&d.length>1)?bestWhatIf(T,P,B.dom,K,i=>!known.has(i)):null;if(w&&w.cost<=LMAX)return{kind:'w',i:w.i,L:w.cost,B,f,w};return{kind:'x',B,f,w}};
 for(let g=0;g<600;g++){if(done())return{ok:true,maxChain,maxFwd,whatIfs,locks,added};
  const s=step();
  if(s.kind==='f'){known.add(s.i);maxFwd=Math.max(maxFwd,s.L);continue}
  if(s.kind==='w'){known.add(s.i);maxChain=Math.max(maxChain,s.L);whatIfs++;continue}
  const cand=new Set();if(s.f){closure(s.B,s.f.i,-1).forEach(j=>cand.add(j));cand.add(s.f.i)}if(s.w)s.w.ws.forEach(x=>x.chain.forEach(j=>cand.add(j)));
  if(!cand.size)T.forEach((t,j)=>{if(!known.has(j)&&vOptions(t.tile).length>1)cand.add(j)});
  let pick=null;for(const j of cand){if(known.has(j)||vOptions(T[j].tile).length<2)continue;known.add(j);const s2=done()?{kind:'f',L:0}:step();known.delete(j);
   const v=s2.kind==='w'?3:s2.kind==='f'?2:-((s2.w&&s2.w.cost)||(s2.f&&s2.f.L)||99)/100;if(!pick||v>pick.v)pick={j,v}}
  if(!pick)return{ok:false,maxChain,maxFwd,whatIfs,locks,added};
  locks.add(pick.j);known.add(pick.j);added.push(pick.j)}
 return{ok:false,maxChain,maxFwd,whatIfs,locks,added}}

const CIRC=['①','②','③','④','⑤','⑥','⑦','⑧','⑨','⑩','⑪','⑫','⑬','⑭','⑮','⑯','⑰','⑱','⑲','⑳'];
const REL={right:'to the right of',left:'to the left of',top:'above',bottom:'below','top-right':'up and right of','top-left':'up and left of','bottom-right':'down and right of','bottom-left':'down and left of'};
const nbDir=(a,b)=>{const t=PZ.tiles[a];const sl=t.nbr.findIndex(([j])=>j===b);return sl<0?'next to':REL[slotDir(t,sl)]};
const turnTxt=(k,n)=>k<=n/2?`${Math.round(k*360/n)}° anticlockwise`:`${Math.round((n-k)*360/n)}° clockwise`;
function explainHint(T,FIX,ROT,K,PINS){
 const n=T.length,P=T.map(portsOf),sig=(i,k,sl)=>P[i][(sl-k+T[i].n)%T[i].n];
 const isRight=i=>vKey(T[i].tile,ROT[i])===vKey(T[i].tile,0);
 PINS=PINS||new Set();const good=new Set([...PINS].filter(i=>!FIX.has(i)&&isRight(i))),bad=[...PINS].filter(i=>!FIX.has(i)&&!isRight(i));
 const base=new Set([...FIX,...good]),conf=[];
 const mk=F=>T.map((t,i)=>F.has(i)?[0]:vOptions(t.tile));
 const label=(j,nm)=>FIX.has(j)?`the placed ${nm} there`:good.has(j)?`your pinned ${nm} there`:conf.includes(j)?`the ${nm} there, just locked in,`:`the ${nm} there`;
 const story=(R,chain,root,rootName,num)=>{const refT=j=>refOf(R,j,chain,root);const ref=j=>{const c=refT(j);return c===root?rootName:num.get(c)};
  return chain.map((j,q)=>{const u=T[j],last=q===chain.length-1&&R.dead===j,where=`the ${TN[u.type]} ${nbDir(refT(j),j)} ${ref(j)}`;
   return last?`${num.get(j)} ${where} is left with no orientation that fits`:`${num.get(j)} ${where} is ${R.dom[j].length===1?'forced':'narrowed down'}`}).join(', then ')};
 const edgeWhy=(i,k,doms,sls)=>sls.map(sl=>{const t=T[i],[j,sj]=t.nbr[sl],u=T[j],nm=TN[u.type],dir=slotDir(t,sl),full=vOptions(u.tile).length,v=!sig(i,k,sl);
   const vals=new Set(doms[j].map(kj=>sig(j,kj,sj)));let how;
   if(!u.tile.segs.length)how=`${label(j,nm)} is blank`;
   else if(FIX.has(j)||good.has(j)||conf.includes(j))how=`${label(j,nm)} ${v?'has a strap ending on that edge':'has no strap on that side'}`;
   else if(full===1)how=`the ${nm} there looks the same every way round and ${v?'always':'never'} has a strap on that side`;
   else how=`the ${nm} there ${v?'has a strap on that side whichever way it turns':'never has a strap on that side, whichever way it turns'}`;
   return {sl,v,j,txt:`Its ${dir} edge ${v?'is empty, but a strap must leave there':'has a strap, but that edge must stay empty'}: ${how}.`}});
 // 1. wrong pins that the known tiles already rule out
 let bp=null;
 for(const p of bad){const d=mk(base);if(!d[p].includes(ROT[p]))d[p].push(ROT[p]);d[p]=[ROT[p]];const R=prop(T,P,d,[p]);if(R.dead<0)continue;
  const chain=closure(R,R.dead,p).filter(j=>j!==p);if(chain.length>LMAX)continue;if(!bp||chain.length<bp.chain.length)bp={p,R,chain}}
 if(bp){const {p,R,chain}=bp,t=T[p],tn=TN[t.type];
  if(!chain.length){const d0=mk(base);const sls=[...Array(t.n).keys()].filter(sl=>{const [j,sj]=t.nbr[sl];return !d0[j].some(kj=>sig(j,kj,sj)===sig(p,ROT[p],sl))});const ex=edgeWhy(p,ROT[p],d0,sls);
   return{i:p,kind:'badpin',badges:[],confirm:[],marks:ex.map(e=>({sl:e.sl,v:e.v,j:e.j})),txt:`Your pinned ${tn} can't sit the way it is. `+ex.map(e=>e.txt).join(' ')+` It's now unpinned; turn it until ${ex.length>1?'those edges match':'that edge matches'}.`}}
  const num=new Map(chain.map((j,q)=>[j,CIRC[q]||'#'+(q+1)]));const endsAtPin=R.dead===p;
  return{i:p,kind:'badpin',R,chain,badges:chain.map((j,q)=>({j,l:num.get(j),bad:!endsAtPin&&q===chain.length-1})),confirm:[],marks:[],
   txt:`Your pinned ${tn} can't sit the way it is: chain of ${chain.length} step${chain.length>1?'s':''}. Keep the placed tiles and your correct pins, and leave this ${tn} as pinned. Then ${story(R,chain,p,`this ${tn}`,num)}${endsAtPin?`, and that leaves no room for this ${tn} as pinned`:''}. It's now unpinned; the "Chain" view shows the clash.`}}
 // 2. forward deductions, locking in tiles the player already has right to keep chains short
 let F=new Set(base),B=null,fw=null;
 for(let g=0;g<200;g++){B=prop(T,P,mk(F),[]);let c=null,r=null;
  for(const i of B.info.keys()){if(F.has(i))continue;const L=closure(B,i,-1).length;if(isRight(i)){if(!r||L<r.L)r={i,L}}else if(!c||L<c.L)c={i,L}}
  if(c&&c.L<LMAX){fw=c.i;break}
  if(r&&r.L<LMAX){F.add(r.i);conf.push(r.i);continue}
  break}
 const lead=conf.length?`First, ${conf.length} tile${conf.length>1?'s':''} you already have right ${conf.length>1?'are':'is'} locked in (now teal). `:'';
 if(fw!==null){const i=fw,I=B.info.get(i),t=T[i];const pre=closure(B,i,-1);const num=new Map(pre.map((j,q)=>[j,CIRC[q]||'#'+(q+1)]));
  const cons=[];I.allowed.forEach((S,sl)=>{if(S.size===1)cons.push({sl,v:[...S][0]})});
  let left=I.opts.filter(k=>vKey(t.tile,k)!==vKey(t.tile,0));const used=[];
  const rank=c=>{const j=t.nbr[c.sl][0];return F.has(j)?0:vOptions(T[j].tile).length===1?1:I.prev[j]===1?2:3};
  while(left.length){let best=null,bk=[];for(const c of cons){if(used.includes(c))continue;const el=left.filter(k=>sig(i,k,c.sl)!==c.v);if(el.length>bk.length||(el.length===bk.length&&el.length&&rank(c)<rank(best))){best=c;bk=el}}if(!best)break;used.push(best);left=left.filter(k=>!bk.includes(k))}
  const desc=c=>{const [j]=t.nbr[c.sl],u=T[j],nm=TN[u.type],dir=slotDir(t,c.sl),full=vOptions(u.tile).length;let who,how;
   if(!u.tile.segs.length){who=`the ${nm} there`;how='is blank'}
   else if(F.has(j)){who=label(j,nm);how=c.v?'has a strap ending on that edge':'has no strap on that side'}
   else if(full===1){who=`the ${nm} there looks the same every way round and`;how=c.v?'always has a strap on that side':'never has a strap on that side'}
   else if(num.has(j)){who=`the ${nm} there (${num.get(j)}), which the chain has ${I.prev[j]===1?'forced':'narrowed'},`;how=c.v?(I.prev[j]===1?'has a strap ending on that edge':'has a strap on that side in every orientation still open to it'):(I.prev[j]===1?'has no strap on that side':'has no strap on that side in any orientation still open to it')}
   else{who=`the ${nm} there`;how=c.v?'has a strap on that side whichever way it turns':'never has a strap on that side, whichever way it turns'}
   return c.v?`A strap must leave through its ${dir} edge: ${who} ${how}.`:`Its ${dir} edge must stay empty: ${who} ${how}.`};
  const cnt=used.length===1?'that edge':used.length===2?'both edges':`all ${used.length} of those edges`;
  const okPre=pre.filter(j=>B.dom[j].length===1&&isRight(j));let head=`This ${TN[t.type]} can only sit one way. `;
  if(pre.length){const steps=pre.map(j=>{const ref=refOf(B,j,pre,-2);return `${num.get(j)} the ${TN[T[j].type]}`+(ref!==-2?` ${nbDir(ref,j)} ${num.get(ref)}`:(nbDir(i,j)!=='next to'?` ${nbDir(i,j)} this one`:''))});
   head=`Chain of ${pre.length+1} steps. Neighbours alone don't settle this ${TN[t.type]}; it comes at the end of a chain of deductions: ${listJoin(steps)}, then this one. `+(okPre.length?`You already have ${listJoin(okPre.map(j=>num.get(j)))} right, so ${okPre.length>1?'they are':'it is'} now marked as placed. `:'')}
  return{i,kind:'fwd',confirm:[...conf,...okPre],badges:pre.map(j=>({j,l:num.get(j)})),txt:lead+head+used.map(desc).join(' ')+` Of its ${I.opts.length} possible orientations, only this one fits ${cnt}.`,marks:used.map(c=>({sl:c.sl,v:c.v,j:t.nbr[c.sl][0]}))}}
 // 3. what-if
 const W=B.dom.some((d,i)=>!F.has(i)&&d.length>1)?bestWhatIf(T,P,B.dom,K,i=>!F.has(i)):null;
 if(W){const i=W.i,t=T[i],tn=TN[t.type],w=W.ws.reduce((a,b)=>b.cost>a.cost?b:a);
  const num=new Map(w.chain.map((j,q)=>[j,CIRC[q]||'#'+(q+1)]));const R=w.R;closure(R,R.dead>=0?R.dead:w.chain[w.chain.length-1],i);
  const st=w.kind==='dead'?story(R,w.chain,i,'this one',num)+'.':`every remaining tile is forced in turn (${w.chain.length} of them), and the finished pattern has ${w.lc} loop${w.lc===1?'':'s'} instead of ${K}.`;
  const others=W.ws.filter(x=>x!==w),om=Math.max(0,...others.map(x=>x.cost)),oth=others.length?` ${others.length===1?'The other wrong orientation':`The other ${others.length} wrong orientations`} also break${others.length===1?'s':''}${others.some(x=>x.kind==='loops')?' (some only at the loop count)':''}, within ${om} step${om===1?'':'s'}.`:'';
  const pre=isRight(i)?`You already have this ${tn} right; here's why it can't be anything else. `:'';
  return{i,kind:'whatif',cost:W.cost,w,badges:w.chain.map((j,q)=>({j,l:num.get(j),bad:w.kind==='dead'&&q===w.chain.length-1})),confirm:conf.slice(),
   txt:lead+pre+`What-if: chain of ${W.cost} step${W.cost>1?'s':''}. No tile is settled by its neighbours alone right now. Suppose this ${tn} sat ${turnTxt(w.k,t.n)} from where it belongs (the "What if" view): ${st}${oth} Only the orientation shown in "After" survives.`+(W.cost>LMAX?' This is a longer chain than this puzzle should need.':''),marks:[]}}
 const wrong=[...Array(n).keys()].filter(i=>!F.has(i)&&!isRight(i));if(!wrong.length)return conf.length?{i:conf[conf.length-1],kind:'fwd',confirm:conf,badges:[],marks:[],txt:lead}:null;
 const i=wrong[0];return{i,kind:'reveal',badges:[],confirm:conf.slice(),txt:lead+`This ${TN[T[i].type]} can't be settled by its neighbours or by a single what-if yet; here is its correct orientation.`,marks:[]}}
function buildCols(){const z0=PZ.tiles.map(()=>0),L0=liveLoops(PZ.tiles,z0,true,null,PAL),sc=new Map();PZ.tiles.forEach((t,i)=>t.tile.segs.forEach((s,si)=>{const k=i+':'+si,c=L0.col.get(k);if(c)sc.set(L0.loopOf.get(k),c)}));PZ.solCol=sc;
   const G=GROUPS[PZ.group].map(k=>MATS[k]),T=PZ.tiles,ix=new Map(T.map((t,i)=>[ck(t.x,t.y),i])),one=new Map();L0.loopOf.forEach((id,k)=>{if(!one.has(id))one.set(id,k)});
   const imgLoop=(m,k)=>{const[i,si]=k.split(':').map(Number),t=T[i],sg=t.tile.segs[si],[x,y]=app(m,t.x,t.y),j=ix.get(ck(x,y)),a=mapPort(m,t.type,sg.a),b=mapPort(m,t.type,sg.b),sj=T[j].tile.segs.findIndex(z=>(z.a===a&&z.b===b)||(z.a===b&&z.b===a));return sj<0?null:L0.loopOf.get(j+':'+sj)};
   const ids=[...one.keys()].sort((u,v)=>hashStr(u)-hashStr(v)),orb=new Map();let no=0;
   for(const id of ids){if(orb.has(id))continue;const q=[id];orb.set(id,no);while(q.length){const u=q.pop();for(const m of G){const v=imgLoop(m,one.get(u));if(v&&!orb.has(v)){orb.set(v,no);q.push(v)}}}no++}
   PZ.symCol=new Map([...orb].map(([id,o])=>[id,o<PAL.length?PAL[o]:`hsl(${Math.round((o*137.5+20)%360)},55%,58%)`]));PZ.orbits=no;
 const order=m=>[...new Set(m.values())].sort((a,b)=>PAL.indexOf(a)-PAL.indexOf(b));
 // which classes touch: loops sharing a tile (weight 1 per tile), plus 2 per crossing between them
 const graphOf=m=>{const W=new Map(),add=(a,b,w)=>{if(!a||!b||a===b)return;const k=a<b?a+'|'+b:b+'|'+a;W.set(k,(W.get(k)||0)+w)},cl=(i,si)=>m.get(L0.loopOf.get(i+':'+si));
  PZ.tiles.forEach((t,i)=>{const cs=[...new Set(t.tile.segs.map((_,si)=>cl(i,si)))];for(let a=0;a<cs.length;a++)for(let b=a+1;b<cs.length;b++)add(cs[a],cs[b],1);t.tile.xs.forEach(x=>add(cl(i,x.i),cl(i,x.j),2))});
  return[...W].map(([k,w])=>{const[a,b]=k.split('|');return[a,b,w]})};
 const G0={solCol:graphOf(PZ.solCol),symCol:graphOf(PZ.symCol)};
 if(PMODE2==='even'||PMODE2==='graph'){const rng=mulberry32(Math.floor(H0*1e4)+7);for(const k of ['solCol','symCol']){const o=order(PZ[k]),K=o.length,ev=evenPal(H0,K),ix=new Map(o.map((c,q)=>[c,q]));
   const P=PMODE2==='graph'?spreadSlots(K,G0[k].map(([a,b,w])=>[ix.get(a),ix.get(b),w]),rng):[...Array(K).keys()],re=new Map(o.map((c,q)=>[c,ev[P[q]]]));
   PZ[k]=new Map([...PZ[k]].map(([id,c])=>[id,re.get(c)]));G0[k]=G0[k].map(([a,b,w])=>[re.get(a),re.get(b),w])}
  PZ.solList=evenPal(H0,order(PZ.solCol).length);PZ.symList=evenPal(H0,order(PZ.symCol).length)}
 else{PZ.solList=order(PZ.solCol);PZ.symList=order(PZ.symCol)}
 // closest pair of colours among classes that touch, for comparing palettes
 for(const k of ['solCol','symCol']){const E=G0[k],K=new Set(PZ[k].values()).size,W=E.reduce((t,e)=>t+e[2],0);PZ[k+'Gap']=E.length?{min:Math.min(...E.map(([a,b])=>hueGap(a,b))),mean:E.reduce((t,[a,b,w])=>t+w*hueGap(a,b),0)/W,pairs:E.length,all:K*(K-1)/2}:null}}
function setPalette(){PAL=PMODE2==='orig'?PAL0:goldenPal(H0)}
function autoSolve(){if(!PZ||solved()||SHOW||AUTO)return;AUTOD=true;HN=null;PIN=new Set();$('why').style.display='none';
 const T=PZ.tiles,right=i=>vKey(T[i].tile,ROT[i])===vKey(T[i].tile,0),order=T.map((t,i)=>i).filter(i=>!FIX.has(i)&&vOptions(T[i].tile).length>1).sort((a,b)=>(T[a].y-T[b].y)||(T[a].x-T[b].x));
 const tick=()=>{AUTO=0;if(!host.isConnected||solved()||SHOW){TAPI=-1;draw();return}const i=order.find(j=>!right(j));if(i===undefined)return;
  const t=T[i].tile,o=vOptions(t),ks=o.map(k=>vKey(t,k)),L=o.length,c=ks.indexOf(vKey(t,ROT[i])),g=ks.indexOf(vKey(t,0));
  AUTO=setTimeout(tick,(g-c+L)%L===1||(c-g+L)%L===1?170:120);TAPI=i;step(i,(g-c+L)%L<=(c-g+L)%L?1:-1)};tick()}
function hint(){if(!PZ||solved())return;const H=explainHint(PZ.tiles,FIX,ROT,PZ.K,PIN);if(!H)return;
 const before=ROT.slice(),fixBefore=new Set(FIX),t=PZ.tiles[H.i],BP=H.kind==='badpin';
 if(BP)PIN.delete(H.i);else{const b0=ROT[H.i],n0=t.n;let d=((-b0)%n0+n0)%n0;if(d>n0/2)d-=n0;spin(H.i,d*360/n0);ROT[H.i]=0;FIX.add(H.i);PIN.delete(H.i)}
 H.confirm.forEach(j=>{FIX.add(j);PIN.delete(j)});HINTS++;CHK='';HN={i:H.i,marks:H.marks,nb:new Set(H.marks.map(m=>m.j)),badges:H.badges};
 const wr=v=>((v+N/2)%N+N)%N-N/2;let x0=-1.35,x1=1.35,y0=-1.35,y1=1.35;H.badges.forEach(({j})=>{const u=PZ.tiles[j],dx=wr(u.x-t.x),dy=wr(u.y-t.y);x0=Math.min(x0,dx-.85);x1=Math.max(x1,dx+.85);y0=Math.min(y0,dy-.85);y1=Math.max(y1,dy+.85)});const sp=Math.max(x1-x0,y1-y0),cx=(x0+x1)/2,cy=(y0+y1)/2,px=Math.min(230,Math.round(150*sp/2.7));
 const vb=`${((t.x+cx-sp/2)*S).toFixed(1)} ${((t.y+cy-sp/2)*S).toFixed(1)} ${(sp*S).toFixed(1)} ${(sp*S).toFixed(1)}`;
 const mini=(rot,fx,hn)=>`<svg viewBox="${vb}" width="${px}" height="${px}" style="border-radius:8px;background:${CBG};display:block">${tboard(PZ.tiles,rot,{colour:false,play:true,mini:true,pad:true,nubs:false,shade:false,fixed:fx,pins:new Set(),weave:false,hint:hn||HN})}</svg>`;
 $('wbA').innerHTML=mini(before,fixBefore);$('wcA').textContent=BP?'Your pin':'Before';$('wfB').style.display=BP?'none':'';$('wAr').style.display=BP?'none':'';if(!BP)$('wbB').innerHTML=mini(ROT,FIX);
 const chainView=(R,chain,rot0)=>{const w2=rot0.slice();chain.forEach(j=>{if(R.dom[j].length===1)w2[j]=R.dom[j][0]});return w2};
 if(H.kind==='whatif'){const w2=chainView(H.w.R,H.w.chain,ROT);w2[H.i]=H.w.k;$('wbC').innerHTML=mini(w2,FIX,{...HN,marks:[]});$('wcC').textContent='What if';$('wfC').style.display=''}
 else if(BP&&H.chain&&H.chain.length){$('wbC').innerHTML=mini(chainView(H.R,H.chain,ROT),FIX,{...HN,marks:[]});$('wcC').textContent='Chain';$('wfC').style.display=''}
 else $('wfC').style.display='none';
 const b=before[H.i],n=t.n,turn=BP||b===0?'':b<=n/2?` It turned ${b} step${b>1?'s':''} anticlockwise (${Math.round(b*360/n)}°).`:` It turned ${n-b} step${n-b>1?'s':''} clockwise (${Math.round((n-b)*360/n)}°).`;
 $('whyt').textContent=H.txt+turn;$('why').style.display='block';draw()}
const tileAt=e=>{const a=e.target.getAttribute&&e.target.getAttribute('data-i');return a===null||a===undefined?-1:+a};
function setHover(i){if(i===HOV)return;HOV=i;$('bd').querySelectorAll('.hv').forEach(el=>el.classList.toggle('on',+el.dataset.h===i))}
$('bd').addEventListener('pointerover',e=>{if(e.pointerType==='mouse')setHover(tileAt(e))});
$('bd').addEventListener('pointerleave',()=>setHover(-1));
// ---- drag to pan the finished pattern; the torus wraps, so it pans forever ----
$('bd').addEventListener('pointerdown',e=>{if(!PZ||!(SHOW||solved())||e.button>0)return;cancelAnimationFrame(PANA);SPAN=null;FREE=VC.slice();
 const m=$('bd').getScreenCTM();DRAG={x:e.clientX,y:e.clientY,vc:VC.slice(),k:m&&m.a?m.a:1};try{$('bd').setPointerCapture(e.pointerId)}catch{}$('bd').style.cursor='grabbing';e.preventDefault()});
$('bd').addEventListener('pointermove',e=>{if(!DRAG)return;VC=[DRAG.vc[0]-(e.clientX-DRAG.x)/DRAG.k/S,DRAG.vc[1]-(e.clientY-DRAG.y)/DRAG.k/S];
 if(Math.abs(VC[0]-RC[0])>.6||Math.abs(VC[1]-RC[1])>.6){const w=v=>((v+N/2)%N+N)%N-N/2,nv=[w(VC[0]),w(VC[1])];DRAG.vc=[DRAG.vc[0]+nv[0]-VC[0],DRAG.vc[1]+nv[1]-VC[1]];VC=nv;FREE=VC.slice();draw()}else setView()});
['pointerup','pointercancel'].forEach(ev=>$('bd').addEventListener(ev,()=>{if(!DRAG)return;DRAG=null;
 const o=VC.map(Math.round),q=VC.map(v=>Math.floor(v)+.5),d=a=>Math.hypot(a[0]-VC[0],a[1]-VC[1]);FREE=d(o)<=d(q)?o:q;draw()}));
function togglePin(i){PIN.has(i)?PIN.delete(i):PIN.add(i);HN=null;$('why').style.display='none';draw()}
$('bd').addEventListener('pointerdown',e=>{const i=tileAt(e);LPF=false;clearTimeout(LP);if(i<0||SHOW||solved())return;LP=setTimeout(()=>{LPF=true;togglePin(i)},450)});
['pointerup','pointerleave','pointercancel'].forEach(ev=>$('bd').addEventListener(ev,()=>clearTimeout(LP)));
$('bd').addEventListener('click',e=>{if(LPF){LPF=false;return}if(SHOW||solved())return;const i=tileAt(e);if(i<0)return;if(PMODE||e.shiftKey){togglePin(i);return}if(PIN.has(i))return;step(i,1)});
$('bd').addEventListener('contextmenu',e=>{const i=tileAt(e);if(i<0)return;e.preventDefault();if(LPF||SHOW||solved()||PIN.has(i)||PMODE)return;step(i,-1)});
$('le').onclick=()=>{LOOSE=!LOOSE;$('le').setAttribute('aria-pressed',LOOSE);$('le').style.background=LOOSE?'var(--sw-accent-bg)':'';$('le').style.color=LOOSE?'var(--sw-accent-text)':'';draw()};
$('pm').onclick=()=>{PMODE=!PMODE;$('pm').setAttribute('aria-pressed',PMODE);$('pm').style.background=PMODE?'var(--sw-accent-bg)':'';$('pm').style.color=PMODE?'var(--sw-accent-text)':'';draw()};
$('nw').onclick=newPuzzle;['sz','grp','dif','gv'].forEach(id=>$(id).onchange=newPuzzle);
$('cm').onchange=draw;$('cs').onclick=()=>{$('cm').value=$('cm').value==='sym'?'distinct':'sym';draw()};$('sh').onchange=()=>{SHIFTON=$('sh').checked;pickShift();PREVFIN=null;draw()};$('as').onchange=()=>{CHK='';draw()};
$('ck').onclick=()=>{if(!PZ||solved())return;CHECKS++;const r=tboard(PZ.tiles,ROT,{colour:false,play:true,nubs:false,shade:false,fixed:FIX,pins:PIN,weave:false,hint:null});CHK=r.bad?`${r.bad} edge${r.bad>1?'s':''} don’t join · ${r.closed} closed loop${r.closed===1?'':'s'}`:`Every strap joins · ${r.closed} closed loop${r.closed===1?'':'s'} (need ${PZ.K})`;draw()};$('hn').onclick=hint;$('au').onclick=autoSolve;$('ht').onclick=()=>{HIDET=!HIDET;draw()};$('pl').onchange=()=>{PMODE2=$('pl').value;setPalette();buildCols();draw()};$('rc').onclick=()=>{H0=Math.random()*360;setPalette();buildCols();draw()};$('sv').onclick=()=>{if(PZ&&!SHOW&&solved()){FREE=false;draw();return}SHOW=!SHOW;draw()};

// ---- public API (wired by the custom element) ----
function reseed(){const sd=seedFrom(host.getAttribute('seed'));SEEDED=sd!==null;
  // the seed also folds in the settings, so "daily" gives a distinct puzzle per difficulty
  RAND=SEEDED?mulberry32(seedFrom(sd+'|'+$('sz').value+$('grp').value+$('dif').value+$('gv').value)):Math.random}
const _draw=draw;let solvedFired=false;
draw=function(){_draw();if(PZ&&!SHOW&&solved()&&!solvedFired){solvedFired=true;host.dispatchEvent(new CustomEvent('strapwork-solved',{bubbles:true,composed:true,detail:{taps:TAPS,par:PAR,hints:HINTS,checks:CHECKS,size:N,symmetry:PZ.group,loops:PZ.K,seed:host.getAttribute('seed')}}))}};
const _np=newPuzzle;let npT=null;newPuzzle=function(){solvedFired=false;clearTimeout(npT);npT=setTimeout(()=>{reseed();_np()},50)};
$('nw').onclick=()=>{if(host.hasAttribute('seed')){host.removeAttribute('seed');return}newPuzzle()};
['sz','grp','dif','gv'].forEach(id=>$(id).onchange=newPuzzle);
return{newPuzzle,draw,gold(v){PMODE2=['golden','even','graph'].includes(v)?v:'orig';$('pl').value=PMODE2},shift(v){SHIFTON=v;$('sh').checked=v},set(id,v){if(v!=null&&$(id).querySelector('option[value="'+v+'"]'))$(id).value=v}};
}

const ATTR={size:'sz',symmetry:'grp',logic:'dif',starting:'gv',assists:'as',colours:'cm'};
class StrapworkPuzzle extends HTMLElement{
  static get observedAttributes(){return[...Object.keys(ATTR),'seed','shift']}
  connectedCallback(){if(this._api)return;const r=this.attachShadow({mode:'open'});r.innerHTML='<style>'+CSS+'</style>'+HTML;
    this._api=mountStrapwork(r,this);this._api.shift(this.hasAttribute('shift'));this._api.gold(this.getAttribute('palette'));for(const[a,id]of Object.entries(ATTR))this._api.set(id,this.getAttribute(a));this._api.newPuzzle()}
  attributeChangedCallback(name,_o,v){if(!this._api)return;if(name==='shift'){this._api.shift(v!==null);this._api.newPuzzle();return}if(name==='seed'){this._api.newPuzzle();return}
    this._api.set(ATTR[name],v);(name==='assists'||name==='colours')?this._api.draw():this._api.newPuzzle()}
  newPuzzle(){this._api&&this._api.newPuzzle()}
}
if(!customElements.get('strapwork-puzzle'))customElements.define('strapwork-puzzle',StrapworkPuzzle);
export{StrapworkPuzzle};
