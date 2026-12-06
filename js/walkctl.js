// F-022 (the founder's device test, 5 Dec: during the walks between rooms, "scroll, press Escape, click. Pass: you can stop, skip or turn
// back" failed: the wheel and a click did nothing). A walk between rooms now answers the visitor as a walk in a room does, on both pages:
//  - scrolling forward (two fingers, the wheel, a swipe up on a touch screen, the up arrow) hurries it, up to 3.5 times its pace;
//  - scrolling back (or the down arrow) slows it, stops it, then walks it back the way it came; walked back to its start, the walk ends
//    there and the visitor is where they were, with nothing cut;
//  - a tap or a click on the picture, or Space, pauses it and starts it again (the bar's middle button says which);
//  - Escape still goes straight back, Enter still skips to the arrival.
export const walkCtl = () => ({ push: 0, paused: false, tap: null });
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// the walk's own clock runs at this rate (1: its pace; 0: still; below 0: back the way it came)
export function walkRate(W, dt, hold = 0){ W.push *= Math.exp(-2.5 * dt); return clamp((W.paused ? 0 : 1) + W.push + hold, -2.5, 3.5); }
// a scroll: 150 px of a trackpad's two-finger scroll is one more pace (as Gallery IV's walking, which takes 200 px a step)
export function walkWheel(W, dy){ W.push = clamp(W.push + dy / 150, -4, 3); }
// the arrow keys held: up hurries, down walks back
export const walkHold = has => (has('arrowup') || has('w') ? 1.5 : 0) - (has('arrowdown') || has('s') ? 2.5 : 0);
// a finger or the mouse on the picture: a vertical drag pushes (up is forward); a tap (under 10 px, under half a second) pauses
export function walkDown(W, e){ W.tap = { x: e.clientX, y: e.clientY, y0: e.clientY, t: performance.now(), moved: false }; }
export function walkMove(W, e){ const T = W.tap; if (!T) return; if (Math.hypot(e.clientX - T.x, e.clientY - T.y0) > 10) T.moved = true; if (T.moved) walkWheel(W, (T.y - e.clientY) * 1.25); T.y = e.clientY; }
export function walkUp(W){ const T = W.tap; W.tap = null; return !!T && !T.moved && performance.now() - T.t < 500; }
// the bar's middle button and the hint under it
// pausing stops at once: what was left of a scroll's push is dropped
export function walkToggle(W){ W.paused = !W.paused; if (W.paused) W.push = 0; return W.paused; }
export function walkPauseUI(W, labels){ const b = document.getElementById('wkPause'); if (!b) return; b.textContent = W && W.paused ? labels.go : labels.pause; b.setAttribute('aria-pressed', W && W.paused ? 'true' : 'false'); }
