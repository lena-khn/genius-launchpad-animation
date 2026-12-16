// The Genius Launchpad — opening scene. frameSVG(t) returns the full frame at time t (seconds).
// Scene space = background space (1672 x 941), output 1920 x 1080.
const fs = require('fs');
const path = require('path');
const { character, POSES, NEUTRAL } = require('./rig');

const KIT = path.join(__dirname, '..', 'src-kit');
const DURATION = 8.0;
const OUT_W = 1920, OUT_H = 1080, SW = 1672, SH = 941;
const NAVY = '#000072';

// ---------- easing ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const outCubic = (x) => 1 - Math.pow(1 - x, 3);
const inQuad = (x) => x * x;
const outBack = (x, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
const r2 = (n) => Math.round(n * 100) / 100;

// ---------- artwork ----------
const bgSrc = fs.readFileSync(path.join(KIT, 'Launchpad-Background-No-Cloud.svg'), 'utf8')
  .replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const logoSrc = fs.readFileSync(path.join(KIT, 'Genius-Launchpad-Layered.svg'), 'utf8');
const grab = (re) => { const m = logoSrc.match(re); if (!m) throw new Error('missing ' + re); return m[0]; };
const MASK_DEFS = grab(/<defs>[\s\S]*?<\/defs>/);
const CIRCLE_INNER = grab(/<circle cx="678"[^>]*\/>/);
const LOGO_SPARKS = [...grab(/<g fill="white">[\s\S]*?<\/g>/).matchAll(/<path d="[^"]*"\/>/g)].map((m) => m[0]);
const ROCKET_G = grab(/<g id="Rocket">[\s\S]*?<g id="Text">/).replace(/<g id="Text">$/, '');
// split rocket into flame (first 4 paths: navy exhaust, red, yellow, white) and body (rest)
const rocketInner = ROCKET_G.replace(/^<g id="Rocket">\s*<g fill="#000072">/, '').replace(/<\/g>\s*<\/g>\s*$/, '');
const rp = rocketInner.split(/(?=<path |<g |<circle )/);
const FLAME = rp.slice(0, 4).join('');
const BODY = rp.slice(4).join('');
const TEXT_OUTLINE = grab(/<g id="White-outline"[\s\S]*?<\/g>/);
const TITLE = grab(/<g id="The-Genius-Launchpad"[\s\S]*?<\/g>/);
const TAGLINE = grab(/<g id="Where-learning-takes-off"[\s\S]*?<\/g>/);

// ---------- layout ----------
const LOGO = { x: 260, y: 70, k: 0.85 };               // logo space -> scene
const ROCKET_C = [680, 190];                            // rocket pivot in logo space
const FLAME_ROOT = [627, 318];
const PAD = { x: 553, top: 850 };
const PAD_K = 0.95;
const ROCKET_PAD = { x: PAD.x - 5.8 * PAD_K, y: PAD.top + 10 - 157 * PAD_K, rot: -25, k: PAD_K };
const ROCKET_END = { x: LOGO.x + LOGO.k * ROCKET_C[0], y: LOGO.y + LOGO.k * ROCKET_C[1], rot: 0, k: LOGO.k };
const CIRCLE_C = [LOGO.x + LOGO.k * 678, LOGO.y + LOGO.k * 209.85];
const BOY = { x: 230, feet: 880, k: 0.42 };

// ---------- boy acting ----------
const P = (name, extra = {}) => ({ ...NEUTRAL, ...POSES[name], ...extra });
const BOY_KEYS = [
  // [time, pose, ease used to arrive at this key]
  [0.0, P('idle'), inOut],
  [1.22, P('idle'), inOut],
  [1.34, P('idle', { squash: 0.96, head: 2, body: [0, 4] }), inOut],      // flinch (anticipation)
  [1.52, P('startled'), (x) => outBack(x, 2.2)],                           // snap + overshoot
  [2.42, P('startled', { head: -1 }), inOut],
  [2.70, P('lookUp'), (x) => outBack(x, 1.4)],                             // follows the launch
  [5.55, P('lookUp', { head: -7, look: [6, -5] }), inOut],                 // eyes track rocket into logo
  [5.80, P('crouch'), inOut],                                              // anticipation for the hop
  [6.02, P('cheer'), outCubic],                                            // up
  [6.22, P('cheer', { body: [0, 0], squash: 0.94 }), inQuad],              // land
  [6.40, P('cheer', { body: [0, 0], squash: 1 }), (x) => outBack(x, 2)],   // settle
  [DURATION, P('cheer', { body: [0, 0], squash: 1 }), inOut],
];
const DISCRETE_AT = 0.4; // swap eyes / mouth / hands 40% into a move
function mixArm(a, b, t, d) {
  return { shoulder: lerp(a.shoulder, b.shoulder, t), bend: lerp(a.bend, b.bend, t),
    handTwist: lerp(a.handTwist || 0, b.handTwist || 0, t), hand: d ? b.hand : a.hand };
}
function boyPose(t) {
  let i = BOY_KEYS.findIndex((k) => k[0] > t);
  if (i === -1) i = BOY_KEYS.length - 1;
  if (i === 0) i = 1;
  const [t0, a] = BOY_KEYS[i - 1], [t1, b, ease] = BOY_KEYS[i];
  const raw = prog(t, t0, t1), e = ease(raw), d = raw >= DISCRETE_AT;
  const pose = {
    front: mixArm(a.front, b.front, e, d), back: mixArm(a.back, b.back, e, d),
    head: lerp(a.head, b.head, e), lean: lerp(a.lean, b.lean, e), squash: lerp(a.squash, b.squash, e),
    look: [lerp(a.look[0], b.look[0], e), lerp(a.look[1], b.look[1], e)],
    body: [lerp(a.body[0], b.body[0], e), lerp(a.body[1], b.body[1], e)],
    eyes: d ? b.eyes : a.eyes, brows: d ? b.brows : a.brows, mouth: d ? b.mouth : a.mouth,
  };
  // blinks (not while eyes are closed-happy)
  const blinks = [0.7, 3.4, 7.1];
  if (pose.eyes !== 'happy' && blinks.some((bt) => t >= bt && t < bt + 0.1)) pose.eyes = 'blink';
  // gentle breathing so holds never freeze
  pose.squash *= 1 + 0.006 * Math.sin(t * 2 * Math.PI / 2.4);
  return pose;
}

// ---------- rocket ----------
const bez = (p0, p1, p2, p3, u) => {
  const v = 1 - u;
  return [0, 1].map((i) => v * v * v * p0[i] + 3 * v * v * u * p1[i] + 3 * v * u * u * p2[i] + u * u * u * p3[i]);
};
const LAUNCH = 2.5, FLIGHT = 1.45;
const PATH = [[ROCKET_PAD.x, ROCKET_PAD.y], [ROCKET_PAD.x + 10, 330], [ROCKET_END.x - 170, 250], [ROCKET_END.x, ROCKET_END.y]];
function rocketState(t) {
  let x = ROCKET_PAD.x, y = ROCKET_PAD.y, rot = ROCKET_PAD.rot, k = ROCKET_PAD.k, stretch = 0, flame = 0;
  // rumble 1.0 -> 2.2 (grows), tiny anticipation squash 2.2 -> 2.5
  if (t >= 1.0 && t < LAUNCH) {
    const amp = 4 * inQuad(prog(t, 1.0, 2.2));
    x += amp * Math.sin(t * 71) * 0.8;
    y += amp * Math.sin(t * 53 + 1) * 0.5;
    rot += amp * 0.35 * Math.sin(t * 61 + 2);
  }
  if (t >= 2.2 && t < LAUNCH) { const s = Math.sin(Math.PI * prog(t, 2.2, LAUNCH)); stretch = -0.09 * s; y += 14 * s; }
  if (t >= 2.25) flame = 0.7 * outBack(prog(t, 2.25, 2.45), 2);
  if (t >= LAUNCH) {
    const f = prog(t, LAUNCH, LAUNCH + FLIGHT);
    const x2 = prog(f, 0.55, 1);
    const u = (f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2) + 0.07 * Math.pow(Math.sin(Math.PI * x2), 2);
    [x, y] = bez(...PATH, u);
    rot = lerp(ROCKET_PAD.rot, 0, outBack(prog(f, 0.1, 0.95), 1.6));
    k = lerp(ROCKET_PAD.k, ROCKET_END.k, inOut(f));
    stretch = 0.16 * Math.sin(Math.PI * clamp(f / 0.8)) * (1 - prog(f, 0.6, 0.8)) - 0.05 * Math.sin(Math.PI * prog(f, 0.8, 1));
    flame = f < 0.15 ? lerp(0.7, 1.35, f / 0.15) : lerp(1.35, 1, prog(f, 0.6, 1));
  }
  return { x, y, rot, k, stretch, flame };
}
function rocketMatrix(s) {
  // scene point = translate(x,y) rotate(rot) scale(k) (local - C)   [stretch ignored for emitters]
  const c = Math.cos((s.rot * Math.PI) / 180), sn = Math.sin((s.rot * Math.PI) / 180);
  return (lx, ly) => { const dx = (lx - ROCKET_C[0]) * s.k, dy = (ly - ROCKET_C[1]) * s.k; return [s.x + dx * c - dy * sn, s.y + dx * sn + dy * c]; };
}
function rocketSVG(t, s) {
  const fl = s.flame;
  const flick = 1 + 0.1 * Math.sin(t * 47) + 0.06 * Math.sin(t * 83 + 1);
  const flameSVG = fl > 0.001
    ? `<g transform="translate(${FLAME_ROOT[0]} ${FLAME_ROOT[1]}) rotate(-25) scale(${r2(fl * (2 - flick) * 0.5 + fl * 0.5)} ${r2(fl * flick)}) rotate(25) translate(${-FLAME_ROOT[0]} ${-FLAME_ROOT[1]})"><g fill="${NAVY}">${FLAME}</g></g>` : '';
  const st = s.stretch;
  return `<g transform="translate(${r2(s.x)} ${r2(s.y)}) rotate(${r2(s.rot)}) scale(${r2(s.k)}) rotate(25) scale(${r2(1 - st / 2)} ${r2(1 + st)}) rotate(-25) translate(${-ROCKET_C[0]} ${-ROCKET_C[1]})">${flameSVG}<g fill="${NAVY}">${BODY}</g></g>`;
}

// ---------- smoke ----------
// Puffs are drawn as one cloud: an outline pass under a fill pass, so overlapping puffs merge.
// They dissipate by shrinking (cartoon style), not by transparency.
const rand = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function smokeSVG(t) {
  const puffs = [];
  // rumble puffs at the pad base
  for (let i = 0; i < 12; i++) {
    const born = 1.3 + i * 0.08, life = 0.65, a = prog(t, born, born + life);
    if (t < born || a >= 1) continue;
    const side = i % 2 ? 1 : -1;
    const grow = Math.sin(Math.PI * Math.min(1, a * 1.1));
    puffs.push([PAD.x + side * (50 + 60 * outCubic(a)), PAD.top + 40 - 30 * a - 10 * rand(i), (10 + 8 * rand(i + 9)) * (0.3 + grow)]);
  }
  if (t >= LAUNCH - 0.05) {
    // launch burst: puffs roll out along the ground both ways
    for (let i = 0; i < 18; i++) {
      const side = i % 2 ? 1 : -1, n = Math.floor(i / 2);
      const born = LAUNCH - 0.05 + n * 0.025, life = 1.5 + 0.3 * rand(i), a = prog(t, born, born + life);
      if (t < born || a >= 1) continue;
      const e = outCubic(a);
      const size = (24 + n * 3 + 12 * rand(i + 3)) * Math.min(1, e * 3) * (1 - Math.pow(a, 2.5));
      puffs.push([PAD.x + side * (30 + (40 + n * 30) * e), PAD.top + 36 - (8 + 26 * rand(i + 7)) * e, size]);
    }
    // trail puffs from the nozzle during the climb
    for (let i = 0; i < 9; i++) {
      const born = LAUNCH + i * 0.07, life = 0.5;
      if (t < born || t > born + life) continue;
      const st = rocketState(born), [nx, ny] = rocketMatrix(st)(610, 360);
      const a = prog(t, born, born + life);
      puffs.push([nx + 10 * (rand(i) - 0.5), ny + 18 * a, (18 + 8 * rand(i + 5) - i) * (1 + 0.6 * outCubic(a)) * (1 - Math.pow(a, 2))]);
    }
  }
  for (let i = puffs.length - 1; i >= 0; i--) if (puffs[i][2] < 7) puffs.splice(i, 1); // no leftover specks
  if (!puffs.length) return '';
  const c = (p, extra) => `<circle cx="${r2(p[0])}" cy="${r2(p[1])}" r="${r2(Math.max(0, p[2] + extra))}"/>`;
  return `<g fill="${NAVY}">${puffs.map((p) => c(p, 5)).join('')}</g><g fill="#ffffff">${puffs.map((p) => c(p, 0)).join('')}</g>`;
}

// ---------- launch pad (new art in the logo palette) ----------
function padSVG(t) {
  const glow = t >= 2.25 && t < LAUNCH + 0.4 ? 0.5 + 0.5 * Math.sin(t * 40) : 0;
  return `<g stroke="${NAVY}" stroke-width="6" stroke-linejoin="round">
<path d="M${PAD.x - 92} ${PAD.top + 42}L${PAD.x - 70} ${PAD.top + 8}H${PAD.x + 70}L${PAD.x + 92} ${PAD.top + 42}Z" fill="#b2b2d4"/>
<path d="M${PAD.x - 120} ${PAD.top + 42}H${PAD.x + 120}V${PAD.top + 58}H${PAD.x - 120}Z" fill="#fc0332"/>
<path d="M${PAD.x - 60} ${PAD.top + 8}H${PAD.x + 60}" fill="none"/>
<path d="M${PAD.x - 46} ${PAD.top + 42}L${PAD.x - 34} ${PAD.top + 8}M${PAD.x} ${PAD.top + 42}V${PAD.top + 8}M${PAD.x + 46} ${PAD.top + 42}L${PAD.x + 34} ${PAD.top + 8}" fill="none" stroke-width="4"/>
<ellipse cx="${PAD.x}" cy="${PAD.top + 4}" rx="44" ry="7" fill="#ffda40" opacity="${r2(glow)}" stroke="none"/></g>`;
}

// ---------- logo pieces ----------
const sparkAt = (src, cx, cy, s) => `<g transform="translate(${cx} ${cy}) scale(${r2(s)}) translate(${-cx} ${-cy})">${src}</g>`;
const LOGO_SPARK_C = [[558.2, 175.5], [613.7, 74.7], [815.4, 197.7]];
function logoSVG(t) {
  const circleIn = prog(t, 3.5, 3.85);
  let out = `<g transform="translate(${LOGO.x} ${LOGO.y}) scale(${LOGO.k})">`;
  if (circleIn > 0) {
    const s = outBack(circleIn, 2.2);
    const cx = 678, cy = 209.85;
    const sparks = LOGO_SPARKS.map((p, i) => {
      const a = prog(t, 3.8 + i * 0.12, 4.1 + i * 0.12);
      const tw = a >= 1 ? 1 + 0.15 * Math.sin((t - 4.2) * 5 + i * 2) : outBack(a, 3);
      return a > 0 ? sparkAt(p, ...LOGO_SPARK_C[i], tw) : '';
    }).join('');
    const disc = `<circle cx="${cx}" cy="${cy}" r="172.8" fill="#ffda40"/><g fill="white">${sparks}</g>`;
    const gap = prog(t, 3.95, 4.15); // fade in the white clearance gap once the rocket is home
    out += `<g transform="translate(${cx} ${cy}) scale(${r2(s)}) translate(${-cx} ${-cy})">`;
    out += `<g mask="url(#clearance)">${disc}</g>`;
    if (gap < 1) out += `<g opacity="${r2(1 - gap)}">${disc}</g>`;
    out += `</g>`;
  }
  out += `</g>`;
  return out;
}
function textSVG(t) {
  const w = inOut(prog(t, 4.15, 5.35));
  const tg = prog(t, 5.3, 5.8);
  let out = `<g transform="translate(${LOGO.x} ${LOGO.y}) scale(${LOGO.k})">`;
  if (w > 0) out += `<g clip-path="url(#wipe)">${TEXT_OUTLINE}${TITLE}</g>`;
  if (tg > 0) out += `<g opacity="${r2(clamp(tg * 2))}" transform="translate(0 ${r2(24 * (1 - outBack(tg, 2)))})">${TAGLINE}</g>`;
  out += `</g>`;
  return { svg: out, wipe: w };
}

// ---------- background ----------
function bgSVG(t) {
  let i = 0;
  return bgSrc.replace(/(id="Sparkle\d"[^>]*?transform="translate\([^)]*\)) scale\(([\d.]+)\)/g, (m, pre, sc) => {
    const n = i++;
    return `${pre} scale(${r2(parseFloat(sc) * (1 + 0.14 * Math.sin(t * 3 + n * 2.1)))})`;
  });
}

// ---------- frame ----------
function frameSVG(t) {
  const rs = rocketState(t);
  const text = textSVG(t);
  const boyT = `translate(${r2(BOY.x - 880 * BOY.k)} ${r2(BOY.feet - 870 * BOY.k)}) scale(${BOY.k})`;
  const shadow = (cx, cy, rx, o) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${r2(rx * 0.12)}" fill="#709327" opacity="${o}"/>`;
  const hop = boyPose(t).body[1];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OUT_W}" height="${OUT_H}" viewBox="0 0 ${SW} ${SH}">
${MASK_DEFS}<defs><clipPath id="sky"><rect x="-100" y="-400" width="1900" height="${PAD.top + 42 + 400}"/></clipPath><clipPath id="wipe"><rect x="-40" y="-40" width="${r2(1440 * text.wipe)}" height="640"/></clipPath></defs>
${bgSVG(t)}
${logoSVG(t)}
${shadow(PAD.x, PAD.top + 58, 130, 0.25)}
<g clip-path="url(#sky)">${rocketSVG(t, rs)}</g>
${padSVG(t)}
${smokeSVG(t)}
${text.svg}
${shadow(BOY.x + 10, BOY.feet - 6, r2(110 * (1 + hop / 400)), 0.25)}
<g transform="${boyT}">${character(boyPose(t))}</g>
</svg>`;
}

module.exports = { frameSVG, DURATION };
