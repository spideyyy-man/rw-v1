#!/usr/bin/env node
// Turn a physical spring into a CSS linear() easing plus the duration it needs.
//
//   node spring.mjs [stiffness=170] [damping=26] [mass=1] [tolerance=0.002]
//
// Prints the settle duration in ms and a linear() value. Use them together:
//   transition: translate 480ms linear(...);
// The duration matters: linear() only reshapes time, so a spring easing on the
// wrong duration is a different spring.
//
// damping ratio z = damping / (2 * sqrt(stiffness * mass)).
//   z >= 1  no overshoot (critically / over damped): calm UI, the default
//   z ~ 0.7 a small overshoot (~5%): toggles, chips, things the hand moved
//   z < 0.5 visible bounce: rarely right outside playful brands
// Bounce is an attention device. Under Calm, swap to --ease-out (no overshoot).

const [k = 170, c = 26, m = 1, tol = 0.002] = process.argv.slice(2).map(Number);

const dt = 1 / 1000;              // 1 ms steps, semi-implicit Euler
let x = 0, v = 0, t = 0, calmFor = 0;
const pts = [[0, 0]];
while (t < 5) {
  const a = (-k * (x - 1) - c * v) / m;
  v += a * dt; x += v * dt; t += dt;
  pts.push([t, x]);
  if (Math.abs(x - 1) < 0.001 && Math.abs(v) < 0.01) { calmFor += dt; if (calmFor > 0.03) break; }
  else calmFor = 0;
}
const T = t;

// Ramer-Douglas-Peucker: keep only the points needed to stay within `tol`.
function rdp(p, eps) {
  if (p.length < 3) return p;
  const [x0, y0] = p[0], [x1, y1] = p[p.length - 1];
  let best = -1, idx = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const [px, py] = p[i];
    const yLine = y0 + (y1 - y0) * ((px - x0) / (x1 - x0));
    const d = Math.abs(py - yLine);
    if (d > best) { best = d; idx = i; }
  }
  if (best <= eps) return [p[0], p[p.length - 1]];
  return [...rdp(p.slice(0, idx + 1), eps).slice(0, -1), ...rdp(p.slice(idx), eps)];
}

const kept = rdp(pts, tol);
kept[kept.length - 1] = [T, 1];
const stops = kept.map(([pt, px], i) => {
  const val = +px.toFixed(4);
  if (i === 0 || i === kept.length - 1) return String(val);
  return `${val} ${+(pt / T * 100).toFixed(2)}%`;
});
const peak = Math.max(...pts.map((q) => q[1]));
const z = c / (2 * Math.sqrt(k * m));
console.log(`/* spring k=${k} c=${c} m=${m}  damping ratio ${z.toFixed(2)}  overshoot ${(Math.max(0, peak - 1) * 100).toFixed(1)}%  ${kept.length} stops */`);
console.log(`--dur: ${Math.round(T * 1000)}ms;`);
console.log(`--ease: linear(${stops.join(', ')});`);
