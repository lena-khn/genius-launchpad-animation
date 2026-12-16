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

// Side view: the ant standing on a surface, facing +x. Origin is on the ground line under the
// middle legs, so (x, y) is exactly where its feet touch. Every leg is one stroke from inside the body.
function antSide({ phase = 0, stride = 0, antenna = 0, t = 0, flail = 0, breathe = 0 } = {}) {
  const by = -24 + breathe * Math.sin(t * 5);                 // body height above the ground
  const legs = (far) => {
    let o = '';
    [[7, 16], [1, 1], [-5, -15]].forEach(([hx, fx], i) => {
      const ph = phase + (i % 2 ? Math.PI : 0) + (far ? Math.PI : 0);
      const swing = Math.sin(ph) * 6 * stride + Math.sin(t * 38 + i * 2 + (far ? 1 : 0)) * 8 * flail;
      const lift = Math.max(0, Math.cos(ph)) * 4 * stride + flail * 6 * (0.5 + 0.5 * Math.sin(t * 31 + i));
      const kx = hx + [13, 2, -13][i] + swing * 0.6, ky = by + 6 - lift * 0.5;   // knee: out to the side, a bit below the body
      o += `<path d="M${hx} ${r(by + 3)}L${r(kx)} ${r(ky)}L${r(fx + [6, 0, -6][i] + swing)} ${r(-lift)}"/>`;
    });
    return o;
  };
  const aw = Math.sin(t * 9) * 2 + Math.sin(t * 31) * 4 * antenna;
  const aw2 = Math.sin(t * 9 + 1.1) * 2 + Math.sin(t * 27 + 0.6) * 4 * antenna;
  return `<g stroke="${INK}" stroke-linecap="round" stroke-linejoin="round">
<g fill="none" stroke-width="3.4" opacity="0.55">${legs(true)}</g>
<g fill="none" stroke-width="3.2"><path d="M22 ${r(by - 8)}Q26 ${r(by - 26 + aw)} ${r(36 + aw * 0.4)} ${r(by - 30 + aw)}"/><path d="M19 ${r(by - 9)}Q20 ${r(by - 28 + aw2)} ${r(28 + aw2 * 0.4)} ${r(by - 34 + aw2)}"/></g>
<circle cx="${r(36 + aw * 0.4)}" cy="${r(by - 30 + aw)}" r="3" fill="${BODY_DARK}" stroke-width="2"/><circle cx="${r(28 + aw2 * 0.4)}" cy="${r(by - 34 + aw2)}" r="3" fill="${BODY_DARK}" stroke-width="2"/>
<g stroke-width="3"><ellipse cx="-22" cy="${r(by - 3)}" rx="15" ry="11.5" fill="${BODY}" transform="rotate(-12 -22 ${r(by - 3)})"/><path d="M-27 ${r(by - 13)}Q-23 ${r(by - 3)} -28 ${r(by + 7)}M-18 ${r(by - 15)}Q-14 ${r(by - 3)} -19 ${r(by + 8)}" fill="none" stroke="${BODY_DARK}" stroke-width="2.6"/>
<circle cx="-8" cy="${r(by)}" r="3.6" fill="${BODY}"/><ellipse cx="2" cy="${r(by)}" rx="8.5" ry="7" fill="${BODY}"/><circle cx="17" cy="${r(by - 3)}" r="10" fill="${BODY}"/></g>
<circle cx="20" cy="${r(by - 5)}" r="4.6" fill="#fff" stroke-width="1.6"/><circle cx="21.6" cy="${r(by - 4.6)}" r="2.4" fill="${INK}" stroke="none"/>
<path d="M18 ${r(by + 3)}Q22 ${r(by + 6)} 25 ${r(by + 2)}" fill="none" stroke-width="1.8"/>
<g fill="none" stroke-width="3.6">${legs(false)}</g></g>`;
}

module.exports = { ant, antSide };
