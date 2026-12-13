// Ribbon Loop — the museum plan in the glide rail: a schematic strip of the rooms and the corridors between them.
// Founder, 7 Dec 2026 (D-058, D-060): the Main Pavilion in the middle, its way in from the garden below and the park gate above; one way
// WEST to the General History of Africa (Gallery I — II — III — IV, in the order of the volumes, D-026; I and II are closed rooms for now,
// dashed) and one way EAST to the exhibitions (Exhibition I, then II — III — IV through each one's back door; drawn as rounded squares,
// dashed until open). The window slides with the visitor; while they walk, the arrow follows the corridor. Each room is turned so
// that its way towards the Pavilion faces the Pavilion (rot). Internal ids: A = Main Pavilion, I, II, B = Gallery III, C = Gallery IV,
// E1–E4 = Exhibitions I–IV.
export const PLAN = { ids: ['A', 'I', 'II', 'B', 'C'], ex: ['E1', 'E2', 'E3', 'E4'],
  x: { A: 0, I: -34, II: -64, B: -100, C: -150, E1: 34, E2: 62, E3: 90, E4: 118 }, rr: { A: 12.5, I: 10, II: 10, B: 13, C: 13, E1: 9.5, E2: 8, E3: 8, E4: 8 }, r: 13, W: 92, H: 40,
  rot: { A: -90, I: 180, II: 180, B: 180, C: 180 }, ry: { A: .9 },
  label: { I: 'I', II: 'II', B: 'III', C: 'IV', E1: 'Ex. I', E2: 'Ex. II', E3: 'Ex. III', E4: 'Ex. IV' } };
const VIEW = id => PLAN.x[id] - PLAN.W / 2;   // left edge of the window for each room: the room in the middle
// D-066: Exhibition II (The Crossing) and D-075: Gallery I (The Well of Time) have pages of their own
const LIVE = { A: true, I: true, II: false, B: true, C: true, E1: true, E2: true, E3: false, E4: false };

function extras(id, on){ if (id !== 'A') return ''; const { x, rr, ry, rot } = PLAN, r = rr.A, k = ry.A, at = (deg, f = 1) => { const a = (deg + 90 + rot.A) * Math.PI / 180; return [x.A + Math.cos(a) * r * f, Math.sin(a) * r * k * f]; };
  const [px, py] = at(270), [p0x, p0y] = at(255), [p1x, p1y] = at(285), [ex, ey] = at(90, 1.25), [e0x, e0y] = at(90, .92);
  return `<path d="M${p0x.toFixed(1)},${p0y.toFixed(1)} A${r},${r * k} 0 0 1 ${p1x.toFixed(1)},${p1y.toFixed(1)}" fill="none" stroke="#7da552" stroke-width="3"/>`   // the park gate
    + `<circle cx="${(px + (px - x.A) * .22).toFixed(1)}" cy="${(py * 1.22).toFixed(1)}" r="2.2" fill="#9cbf72"/>`
    + `<line x1="${e0x.toFixed(1)}" y1="${e0y.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="#b9ab95" stroke-width="1.2"/>`; }

export function planMarkup(cur, live = {}){ live = { ...LIVE, ...live };
  const { x, rr, label } = PLAN, txt = (id, y, on) => label[id] ? `<text x="${x[id]}" y="${y}" text-anchor="middle" font-size="6.5" font-family="Georgia, serif" fill="${on ? '#7a5a2c' : '#a2937c'}">${label[id]}</text>` : '';
  const fill = on => on ? 'rgba(176,141,87,.24)' : 'rgba(43,34,25,.05)', stroke = on => on ? '#9c7743' : '#b9ab95';
  const g = id => { const on = id === cur, ok = live[id], r = rr[id], ry = r * (PLAN.ry[id] || .78);
    return extras(id, on) + `<ellipse cx="${x[id]}" cy="0" rx="${r}" ry="${ry}" fill="${fill(on)}" stroke="${stroke(on)}" stroke-width="1.4"${ok ? '' : ' stroke-dasharray="3 2"'}/>` + txt(id, ry + 7.5, on); };
  const e = id => { const on = id === cur, ok = live[id], r = rr[id];   // an exhibition: a rounded square
    return `<rect x="${x[id] - r}" y="${-r * .78}" width="${2 * r}" height="${2 * r * .78}" rx="3" fill="${fill(on)}" stroke="${stroke(on)}" stroke-width="1.4"${ok ? '' : ' stroke-dasharray="3 2"'}/>` + txt(id, r * .78 + 7.5, on); };
  const c = (a, b) => { const s = Math.sign(x[b] - x[a]), x0 = x[a] + s * (rr[a] - .5), x1 = x[b] - s * (rr[b] - .5), lo = Math.min(x0, x1);
    return `<rect class="pass" x="${lo}" y="-2.6" width="${Math.abs(x1 - x0)}" height="5.2" rx="1" fill="${live[b] ? '#d9c08f' : '#e8dcc4'}" stroke="#9c7743" stroke-width=".8"/>`; };
  const chain = ids => ids.slice(1).map((id, i) => c(ids[i], id)).join('');
  return chain(PLAN.ids) + chain(['A', ...PLAN.ex]) + PLAN.ids.map(g).join('') + PLAN.ex.map(e).join('')
    + `<g id="me"><circle r="5" fill="rgba(43,34,25,.12)"/><path d="M7,0 L-4,4.5 L-1.5,0 L-4,-4.5Z" fill="#2b2219"/></g>`;
}
// slide the window: from one gallery's view to another's (u = 0 … 1), e.g. while walking a corridor
export function planView(svg, from, to = from, u = 0){ const v = VIEW(from) + (VIEW(to) - VIEW(from)) * Math.min(1, Math.max(0, u));
  svg.setAttribute('viewBox', `${v.toFixed(2)} ${-PLAN.H / 2} ${PLAN.W} ${PLAN.H}`); }
// the visitor inside a gallery: local position (x, z) on an ellipse of half-axes (a, b), and the local direction of view
export function planMeIn(svg, id, lx, lz, a, b, fx, fz){ const me = svg.querySelector('#me'); if (!me) return;
  const rot = (PLAN.rot[id] || 0) * Math.PI / 180, nx = lx / a, nz = lz / b, rad = Math.min(1, Math.hypot(nx, nz)), al = Math.atan2(nz, nx) + Math.PI / 2 + rot, R = PLAN.rr[id] * .86;
  const px = PLAN.x[id] + Math.cos(al) * rad * R, py = Math.sin(al) * rad * R * (PLAN.ry[id] || .78), dir = Math.atan2(fz, fx) + Math.PI / 2 + rot;
  me.setAttribute('transform', `translate(${px.toFixed(2)},${py.toFixed(2)}) rotate(${(dir * 180 / Math.PI).toFixed(0)})`); }
// the visitor in a corridor, u = 0 at the first gallery's wall … 1 at the second's (rooms between are crossed on the way)
export function planMeOn(svg, from, to, u){ const me = svg.querySelector('#me'); if (!me) return; const { x, rr } = PLAN, s = Math.sign(x[to] - x[from]);
  const px = x[from] + s * rr[from] + (x[to] - x[from] - s * (rr[from] + rr[to])) * Math.min(1, Math.max(0, u)); me.setAttribute('transform', `translate(${px.toFixed(2)},0) rotate(${s > 0 ? 0 : 180})`); }
