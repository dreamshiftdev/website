// Bot helpers for the films: an SVG Bot that wakes, works, blinks and sleeps by time (no CSS animation, so frames are exact).
// The eyes are drawn every frame, painted on the head as on a sphere (scripts/bots.py draws the still ones the same way).
window.botSvg = (id, cls = '') => BOTDATA.dirs.flat[id].replace('<svg ', `<svg class="bot ${cls}" `);
window.botEl = (parent, id, size) => { const w = el(parent, 'abs'); w.innerHTML = botSvg(id); const svg = w.firstChild; css(w, { width: size + 'px', height: size + 'px' }); css(svg, { width: '100%', height: '100%', overflow: 'visible' });
  svg.querySelector('.ec')?.remove();
  const q = s => svg.querySelector(s), zz = q('.zz'); css(zz, { display: 'inline' });
  return { w, svg, act: q('.act'), halo: q('.halo'), live: q('.live'), hd: q('.hd'), zz, eyes: [...svg.querySelectorAll('.eo rect')], color: BOT(id).color }; };

const SLEEPY = '#57534e', LIVE = '#4ade80', HR = 58, HX = 90, HY = 94, EW = 0.25 * HR, EH = 0.5 * HR, SPLIT = 15.5;
const mix = (a, b, x) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], x))).join(' ')})`; };
// One eye: gaze = [yaw, pitch, roll] in degrees, open = 0 (shut) .. 1 (open), more is wide open; the lid comes down from the top.
const eye = (r, side, [yawd, pitchd, rolld], open) => {
  const d = Math.PI / 180, p = pitchd * d, cr = Math.cos(rolld * d), sr = Math.sin(rolld * d), yaw = (yawd + side * SPLIT) * d;
  const roll = (x, y) => [x * cr - y * sr, x * sr + y * cr];
  const [ox, oy] = roll(HR * Math.sin(yaw) * Math.cos(p), -HR * Math.sin(p)), T = roll(Math.cos(yaw), 0), D = roll(Math.sin(yaw) * Math.sin(p), Math.cos(p));
  const o = Math.max(0.07, open) * EH;
  r.setAttribute('x', -EW / 2); r.setAttribute('width', EW); r.setAttribute('y', EH / 2 - o); r.setAttribute('height', o); r.setAttribute('rx', Math.min(EW, o) / 2);
  r.setAttribute('transform', `matrix(${[T[0], T[1], D[0], D[1], HX + ox, HY + oy].map(v => v.toFixed(3))})`);
};
// wake: 0 asleep (grey, grey dot) .. 1 awake (its colour, green dot); work: 0..1 bounce of the tool, halo: 0..1 pulse.
window.botState = (b, { wake = 1, open = 1, gaze = [22, 14, -6], work = null, halo = null, zz = 0, zzOn = 1 - wake }) => {
  b.hd.setAttribute('fill', mix(SLEEPY, b.color, wake)); b.live.style.fill = mix(SLEEPY, LIVE, wake);
  b.eyes.forEach((r, i) => eye(r, i ? 1 : -1, gaze, open));
  if (work != null && work < 1) { const a = Math.sin(work * Math.PI) * (1 - work) * 2.2; b.act.style.transform = `translateY(${-8 * a}%) rotate(${-7 * a}deg) scale(${1 + 0.06 * a})`; } else b.act.style.transform = '';
  if (halo != null && wake > 0.5) { b.halo.style.opacity = (1 - halo) * 0.7 * wake; b.halo.style.transform = `scale(${1 + halo * 1.3})`; } else b.halo.style.opacity = 0;
  css(b.zz, { opacity: clamp(zzOn), transform: `translateY(${-Math.sin(zz * Math.PI * 2) * 4}%)` });
};
// Between keyframes [[t, value], ...], eased; values are numbers or arrays of numbers.
window.keys = (t, ks) => { let i = 0; while (i < ks.length - 1 && t > ks[i + 1][0]) i++;
  const [t0, a] = ks[i], [t1, b] = ks[Math.min(i + 1, ks.length - 1)], x = t1 > t0 ? eio(P(t, t0, t1)) : 1;
  return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], x)) : lerp(a, b, x); };
const bump = (t, c, w) => clamp(1 - Math.abs(t - c) / w);
const ASLEEP = [8, -14, -3];
// A night of a Bot by time t: asleep until `wake`; then it stirs, its eyes pop open and look at you, it hops, its colour and
// its dot come on, it blinks twice and turns to the work, looking where `look` says ([[t, gaze], ...]); at `sleep` its lids
// droop, its head sinks, the colour and the dot fade and the zz come back. Returns how awake it is (0..1).
window.botNight = (b, t, { wake, sleep, look }) => {
  const on = eio(P(t, wake + 0.12, wake + 0.5)) * (1 - eio(P(t, sleep + 0.2, sleep + 0.6)));
  let open;
  if (t < wake + 0.15) open = 0.12 + 0.03 * Math.sin(t * 2.4);
  else if (t < sleep) open = lerp(0.12, 1, back(P(t, wake + 0.15, wake + 0.45)))
    * (1 - 0.9 * Math.max(bump(t, wake + 0.8, 0.07), bump(t, wake + 0.98, 0.07), bump((t - wake) % 2.6, 2.3, 0.07)));
  else open = keys(t, [[sleep, 1], [sleep + 0.22, 0.5], [sleep + 0.32, 0.56], [sleep + 0.62, 0.12]]);
  const gaze = t < sleep ? keys(t, [[wake + 0.15, ASLEEP], [wake + 0.35, [2, 6, 0]], [wake + 0.75, [2, 6, 0]], [wake + 1.05, look(t)]])
    : keys(t, [[sleep, look(sleep)], [sleep + 0.6, ASLEEP]]);
  botState(b, { wake: on, open, gaze, work: t > wake + 0.6 && t < sleep ? ((t - wake) % 0.7) / 0.7 : null, halo: on > 0.5 ? ((t - wake) % 1.3) / 1.3 : null,
    zz: t, zzOn: 1 - eio(P(t, wake, wake + 0.2)) + eio(P(t, sleep + 0.35, sleep + 0.65)) });
  // The body: a squash as it stirs, a hop as it wakes, a slow breath asleep, a nod as it dozes off.
  const squash = bump(t, wake + 0.08, 0.1) * 0.06, hop = Math.sin(Math.PI * P(t, wake + 0.18, wake + 0.55)) * 14;
  const breath = (1 - on) * 0.012 * Math.sin(t * 2.4), nod = Math.sin(Math.PI * P(t, sleep + 0.25, sleep + 0.6)) * 6;
  css(b.svg, { transformOrigin: '50% 100%', transform: `translateY(${nod - hop}px) scale(${1 + squash + breath}, ${1 - squash + breath})` });
  return on;
};
window.BOT = id => BOTDATA.bots.find(b => b.id === id);
