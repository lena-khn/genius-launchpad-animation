// Poses for the apple-eating scene (helmet off). Wrist positions are solved so the
// apple's bitten edge lands exactly on the mouth.
const { wristFor } = require('./rig');

const MOUTH = [918, 386];                       // mouth centre (head space)
// apple-space point on the left edge that touches the lips, per bite stage
const EDGE = [[994, 398], [1013, 398], [1037, 402], [1061, 398]];
const HAND = (st) => (st ? 'apple' + st : 'apple');

function at(st, mouthPoint, ang, extra = {}) {
  return { hand: HAND(st), wrist: wristFor(HAND(st), EDGE[st], mouthPoint, ang), handAngle: ang, elbowOut: 1, ...extra };
}

const OFF = { helmet: false };
const FRONT_REST = { shoulder: 98, bend: 53, hand: 'open' };
const FRONT_BELLY = { wrist: [852, 596], handAngle: 0, hand: 'open', elbowOut: -1 };

// st = how many bites already taken (0..3)
const EAT = {
  hold: (st = 0) => ({ ...OFF, back: { shoulder: 45, bend: -95, hand: HAND(st) }, front: FRONT_REST, mouth: 'open' }),
  admire: (st = 0) => ({ ...OFF, handFront: true, back: at(st, [968, 366], -55), front: FRONT_REST,
    eyes: 'normal', look: [6, 2], brows: 'raised', mouth: 'open' }),
  open: (st = 0) => ({ ...OFF, handFront: true, back: at(st, [946, 380], -66), front: FRONT_REST,
    eyes: 'normal', look: [6, 3], brows: 'raised', mouth: 'bite', head: 3 }),
  bite: (st = 0) => ({ ...OFF, handFront: true, back: at(st, [MOUTH[0] - 4, MOUTH[1] + 2], -70), front: FRONT_REST,
    eyes: 'blink', brows: 'raised', mouth: 'chomp', head: 5 }),
  pull: (st = 1) => ({ ...OFF, handFront: true, back: at(st, [985, 394], -60), front: FRONT_REST,
    eyes: 'happy', mouth: 'chomp', puff: 1, head: -1 }),
  chewA: (st = 1) => ({ ...EAT.pull(st), mouth: 'chewA', puff: 0.65 }),
  chewB: (st = 1) => ({ ...EAT.pull(st), mouth: 'chewB', puff: 0.85 }),
  yum: (st = 1) => ({ ...OFF, back: { shoulder: 45, bend: -95, hand: HAND(st) }, front: FRONT_BELLY,
    eyes: 'happy', brows: 'raised', mouth: 'yum', head: -3 }),
};

module.exports = { EAT, MOUTH, EDGE };
