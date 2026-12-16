// The ant, seen from above (it crawls on the arm and face, which face the viewer).
// Drawn facing +x, centred on the thorax. Every leg is ONE stroke from hip to foot that
// starts inside the body, so legs can swing but never detach. Body parts are fixed to each other.
const INK = '#281d35';
const BODY = '#a63d24';
const BODY_DARK = '#7d2a17';
const r = (n) => Math.round(n * 100) / 100;

// [hip x, foot x at rest, side] for the 3 legs on each side; tripod gait groups
const LEGS = [
  [5, 22, -1, 0], [0, 2, -1, 1], [-5, -20, -1, 0],
  [5, 22, 1, 1], [0, 2, 1, 0], [-5, -20, 1, 1],
];

// phase: walk cycle position (radians), stride: 0..1 how much the legs swing,
// antenna: 0..1 extra antenna wiggle, t: time for idle twitches
function ant({ phase = 0, stride = 1, antenna = 0, t = 0, flail = 0 } = {}) {
  let legs = '';
  for (const [hx, fx, side, group] of LEGS) {
    const ph = phase + (group ? Math.PI : 0);
    const swing = Math.sin(ph) * 6 * stride + Math.sin(t * 40 + hx) * 7 * flail;
    const lift = Math.max(0, Math.cos(ph)) * 2 * stride;
    const kx = (hx + fx) / 2 + swing * 0.5, ky = side * (15 - lift);
    const footx = fx + swing, footy = side * (23 - lift * 0.5 + 3 * flail * Math.sin(t * 33 + hx));
    legs += `<path d="M${hx} ${side * 3}L${r(kx)} ${r(ky)}L${r(footx)} ${r(footy)}"/>`;
  }
  const aw = Math.sin(t * 9) * 2 + Math.sin(t * 31) * 5 * antenna;
  const aw2 = Math.sin(t * 9 + 1.3) * 2 + Math.sin(t * 29 + 0.7) * 5 * antenna;
  const ants = `<path d="M24 -5Q32 ${r(-16 + aw)} ${r(42 + aw * 0.3)} ${r(-14 + aw)}"/><path d="M24 5Q32 ${r(16 + aw2)} ${r(42 + aw2 * 0.3)} ${r(14 + aw2)}"/>`;
  const tips = `<circle cx="${r(42 + aw * 0.3)}" cy="${r(-14 + aw)}" r="3" fill="${BODY_DARK}"/><circle cx="${r(42 + aw2 * 0.3)}" cy="${r(14 + aw2)}" r="3" fill="${BODY_DARK}"/>`;
  return `<g stroke="${INK}" stroke-linecap="round" stroke-linejoin="round">
<g fill="none" stroke-width="3.6">${legs}${ants}</g>${tips.replace(/<circle/g, '<circle stroke-width="2"')}
<g stroke-width="3"><ellipse cx="-22" cy="0" rx="15" ry="11.5" fill="${BODY}"/><path d="M-30 -9Q-26 0 -30 9M-20 -11Q-16 0 -20 11" fill="none" stroke="${BODY_DARK}" stroke-width="2.6"/>
<circle cx="-8" cy="0" r="3.6" fill="${BODY}"/><ellipse cx="2" cy="0" rx="8.5" ry="7" fill="${BODY}"/><circle cx="17" cy="0" r="10" fill="${BODY}"/></g>
<g stroke="none"><circle cx="21" cy="-5.2" r="4.4" fill="#fff"/><circle cx="21" cy="5.2" r="4.4" fill="#fff"/><circle cx="22.6" cy="-4.8" r="2.3" fill="${INK}"/><circle cx="22.6" cy="4.8" r="2.3" fill="${INK}"/></g>
<g fill="none" stroke-width="1.6"><circle cx="21" cy="-5.2" r="4.4"/><circle cx="21" cy="5.2" r="4.4"/></g></g>`;
}

module.exports = { ant };
