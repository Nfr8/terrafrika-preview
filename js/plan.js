// Ribbon Loop — the museum plan in the glide rail: a schematic strip of the galleries and the corridors between them.
// Main Pavilion — Gallery I — Gallery II — Gallery III — Gallery IV, left to right, in the order of the volumes (D-026); Galleries I
// and II are closed rooms on the route for now (dashed). The window slides with the visitor: it shows the gallery they are in and
// its neighbours; while they walk a corridor it slides along. Each gallery's entrance (the arch at 90°) points left and its far
// passage points right, so the arrow matches the room. The Main Pavilion is turned so that its gate to the galleries points right
// (rot); its way in, the park gate (green) and the short corridor to the themed experiences (dashed) are drawn round it (D-035).
// Internal ids: A = Main Pavilion, I, II, B = Gallery III, C = Gallery IV.
export const PLAN = { ids: ['A', 'I', 'II', 'B', 'C'], x: { A: 0, I: 34, II: 64, B: 100, C: 150 }, rr: { A: 12.5, I: 10, II: 10, B: 13, C: 13 }, r: 13, W: 92, H: 40,
  rot: { A: 54 }, ry: { A: .9 },
  label: { I: 'I', II: 'II', B: 'III', C: 'IV' } };
const VIEW = { A: -16, I: -12, II: 18, B: 54, C: 104 };   // left edge of the window for each gallery

function extras(id, on){ if (id !== 'A') return ''; const { x, rr, ry, rot } = PLAN, r = rr.A, k = ry.A, at = (deg, f = 1) => { const a = (deg + 90 + rot.A) * Math.PI / 180; return [x.A + Math.cos(a) * r * f, Math.sin(a) * r * k * f]; };
  const [px, py] = at(270), [p0x, p0y] = at(255), [p1x, p1y] = at(285), [ex, ey] = at(90, 1.25), [e0x, e0y] = at(90, .92), [t0x, t0y] = at(324, .98), [t1x, t1y] = at(324, 1.38), [tcx, tcy] = at(324, 1.62);
  return `<path d="M${p0x.toFixed(1)},${p0y.toFixed(1)} A${r},${r * k} 0 0 1 ${p1x.toFixed(1)},${p1y.toFixed(1)}" fill="none" stroke="#7da552" stroke-width="3"/>`   // the park gate
    + `<circle cx="${(px + (px - x.A) * .22).toFixed(1)}" cy="${(py * 1.22).toFixed(1)}" r="2.2" fill="#9cbf72"/>`
    + `<line x1="${t0x.toFixed(1)}" y1="${t0y.toFixed(1)}" x2="${t1x.toFixed(1)}" y2="${t1y.toFixed(1)}" stroke="#c9b48c" stroke-width="3.2"/><circle cx="${tcx.toFixed(1)}" cy="${tcy.toFixed(1)}" r="3" fill="rgba(43,34,25,.04)" stroke="#b9ab95" stroke-width="1" stroke-dasharray="2 1.5"/>`
    + `<line x1="${e0x.toFixed(1)}" y1="${e0y.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="#b9ab95" stroke-width="1.2"/>`; }

export function planMarkup(cur, live = { A: true, I: false, II: false, B: true, C: true }){
  const { x, rr, label } = PLAN, g = id => {
    const on = id === cur, ok = live[id], r = rr[id];
    const ry = r * (PLAN.ry[id] || .78);
    return extras(id, on) + `<ellipse cx="${x[id]}" cy="0" rx="${r}" ry="${ry}" fill="${on ? 'rgba(176,141,87,.24)' : 'rgba(43,34,25,.05)'}" stroke="${on ? '#9c7743' : '#b9ab95'}" stroke-width="1.4"${ok ? '' : ' stroke-dasharray="3 2"'}/>`
      + (label[id] ? `<text x="${x[id]}" y="${ry + 7.5}" text-anchor="middle" font-size="6.5" font-family="Georgia, serif" fill="${on ? '#7a5a2c' : '#a2937c'}">${label[id]}</text>` : ''); };
  const c = (a, b) => { const x0 = x[a] + rr[a] - .5, x1 = x[b] - rr[b] + .5; return `<rect class="pass" x="${x0}" y="-2.6" width="${x1 - x0}" height="5.2" rx="1" fill="#d9c08f" stroke="#9c7743" stroke-width=".8"/>`; };
  return PLAN.ids.slice(1).map((id, i) => c(PLAN.ids[i], id)).join('') + PLAN.ids.map(g).join('')
    + `<g id="me"><circle r="5" fill="rgba(43,34,25,.12)"/><path d="M7,0 L-4,4.5 L-1.5,0 L-4,-4.5Z" fill="#2b2219"/></g>`;
}
// slide the window: from one gallery's view to another's (u = 0 … 1), e.g. while walking a corridor
export function planView(svg, from, to = from, u = 0){ const v = VIEW[from] + (VIEW[to] - VIEW[from]) * Math.min(1, Math.max(0, u));
  svg.setAttribute('viewBox', `${v.toFixed(2)} ${-PLAN.H / 2} ${PLAN.W} ${PLAN.H}`); }
// the visitor inside a gallery: local position (x, z) on an ellipse of half-axes (a, b), and the local direction of view
export function planMeIn(svg, id, lx, lz, a, b, fx, fz){ const me = svg.querySelector('#me'); if (!me) return;
  const rot = (PLAN.rot[id] || 0) * Math.PI / 180, nx = lx / a, nz = lz / b, rad = Math.min(1, Math.hypot(nx, nz)), al = Math.atan2(nz, nx) + Math.PI / 2 + rot, R = PLAN.rr[id] * .86;
  const px = PLAN.x[id] + Math.cos(al) * rad * R, py = Math.sin(al) * rad * R * (PLAN.ry[id] || .78), dir = Math.atan2(fz, fx) + Math.PI / 2 + rot;
  me.setAttribute('transform', `translate(${px.toFixed(2)},${py.toFixed(2)}) rotate(${(dir * 180 / Math.PI).toFixed(0)})`); }
// the visitor in a corridor, u = 0 at the first gallery's wall … 1 at the second's (rooms between are crossed on the way)
export function planMeOn(svg, from, to, u){ const me = svg.querySelector('#me'); if (!me) return; const { x, rr } = PLAN, s = Math.sign(x[to] - x[from]);
  const px = x[from] + s * rr[from] + (x[to] - x[from] - s * (rr[from] + rr[to])) * Math.min(1, Math.max(0, u)); me.setAttribute('transform', `translate(${px.toFixed(2)},0) rotate(${s > 0 ? 0 : 180})`); }
