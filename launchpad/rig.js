// Astronaut boy rig, built from Astronaut-Apple.svg (coordinates kept in its original space).
// Arms are single continuous tubes (shoulder -> elbow -> wrist) with a rounded bend,
// so there is never a seam or gap at the elbow. Legs keep the original drawing (no knee joint).

const INK = '#281d35';
const SUIT = '#fffaf0';
const ORANGE = '#ff8a16';
const LINE = 7;

const r = (n) => Math.round(n * 100) / 100;
const rad = (d) => (d * Math.PI) / 180;
const pt = (p, ang, len) => [p[0] + Math.cos(rad(ang)) * len, p[1] + Math.sin(rad(ang)) * len];

// ---------- original artwork pieces ----------
const PACK = `<g id="pack"><path d="M816 477Q708 466 691 501L668 570Q661 598 696 603L725 606 708 671Q705 710 810 693Z"/><path d="M775 500Q726 491 724 520L694 579M744 666L797 665" fill="none" stroke="#b7b0bc"/></g>`;

const LEGS = `<g id="legs">
<g id="leg-left"><path d="M808 623Q766 657 773 695C730 739 765 787 834 770Q855 769 861 742L902 681 890 623"/><path id="boot-left" fill="${ORANGE}" d="M786 770L777 790Q745 773 758 815C705 794 679 828 683 850Q687 878 813 855Q831 853 821 823L832 792 815 794 820 773Z"/><path d="M777 790L815 794M696 856Q752 866 783 853" fill="none"/></g>
<g id="leg-right"><path fill="${ORANGE}" id="boot-right" d="M911 757L906 793Q877 772 892 818Q878 856 896 856Q1037 877 1047 841C1050 811 1017 787 951 812Q978 774 939 791L945 757Z"/><path d="M906 793L939 791M919 853Q976 867 1030 855" fill="none"/><path stroke="none" d="M850 631H963L978 694 963 739 902 748 891 701 851 707Z"/><path d="M963 629Q995 685 973 717Q992 758 944 771Q888 786 878 749L891 724 886 702" fill="none"/></g></g>`;

const SUIT_BODY = `<g id="suit"><path d="M813 487L922 456Q968 506 960 563Q982 596 965 629Q902 660 796 623L806 553Z"/>
<path id="belt" fill="${ORANGE}" d="M797 611Q870 637 970 607L966 641Q888 668 794 642Z"/><path fill="#ffcd22" d="M884 615L935 609Q946 619 941 655L888 661Q874 646 884 615Z"/>
<path id="badge" stroke-width="5" fill="#ffce22" d="M905 515L920 535 945 533 935 554 943 575 920 569 901 584 899 558 877 545 901 539Z"/></g>`;

const COLLAR = `<path id="collar" fill="${ORANGE}" d="M795 474Q806 526 931 489Q963 475 944 447Z"/>`;

// Head without brows / eyes / nose / mouth (those are swapped for expressions).
const HEAD_GEAR = `<g id="antenna"><path d="M676 150L638 66"/><circle fill="${ORANGE}" cx="637" cy="64" r="24"/></g>
<path id="helmet" fill="#fff" d="M628 407C556 211 693 73 835 61C989 48 1080 183 1045 316Q1032 419 918 459Q725 518 628 407Z"/>
<ellipse id="earpiece" fill="${ORANGE}" cx="624" cy="391" rx="26" ry="45" transform="rotate(-22 624 391)"/>`;
const HAIR = `<path id="hair" fill="#aa511c" d="M734 410C696 399 666 359 670 325C620 311 635 245 694 247C666 185 737 148 770 197C797 120 859 102 876 157C927 97 1003 135 974 187C1028 209 978 300 945 249L908 206Q881 222 852 207Q862 260 782 255Q799 292 766 317Q800 359 777 391Z"/>
<path id="curls" fill="none" stroke-width="6" d="M694 247C698 177 771 226 723 243Q696 257 681 215M670 325C664 284 738 317 693 335Q668 345 660 318M766 317Q714 332 733 282M782 255Q738 237 774 207M852 207C843 148 762 206 817 212Q841 209 828 190M876 157C838 115 830 190 865 166Q904 134 859 102M974 187Q937 161 932 196Q942 214 959 188M945 249Q935 213 968 230"/>`;
const HEAD_FACE = `<path id="skin" fill="#ffc386" d="M731 351C680 209 895 103 962 298C1020 315 1004 427 893 449L894 464 853 473 850 452Q782 453 746 419Z"/>
@@HAIR@@
<path id="ear" fill="#ffc386" d="M778 391C726 350 699 443 761 444Q779 443 791 428"/>
<path fill="none" stroke-width="4" stroke="#be693e" d="M740 410Q751 392 763 414"/>
`;

function cheeks(puff = 0) {
  const k = 1 + 0.35 * puff;
  return `<g id="cheeks" fill="#ff9967" stroke="none"><ellipse cx="834" cy="${382 + 3 * puff}" rx="${24 * k}" ry="${18 * k}"/><ellipse cx="${962 + 4 * puff}" cy="331" rx="${19 * k}" ry="${16 * k}"/></g>`;
}
// chewing bulge on the far cheek: a skin bump that grows out of the face edge
function cheekBulge(puff = 0) {
  if (puff <= 0.02) return '';
  const r0 = 26 * puff;
  return `<g id="bulge"><circle cx="${980 + 6 * puff}" cy="352" r="${r0 + 3.5}" fill="${INK}" stroke="none"/><circle cx="${980 + 6 * puff}" cy="352" r="${r0 - 3.5}" fill="#ffc386" stroke="none"/></g>`;
}
const FRECKLES = `<g id="freckles" fill="#ae5726" stroke="none"><circle cx="816" cy="375" r="4"/><circle cx="830" cy="389" r="4"/><circle cx="834" cy="364" r="4"/><circle cx="847" cy="381" r="4"/><circle cx="956" cy="334" r="4"/><circle cx="968" cy="317" r="4"/><circle cx="974" cy="335" r="4"/></g>`;
const NOSE = `<path id="nose" fill="none" stroke-width="5" d="M901 330Q910 310 921 324Q926 331 917 338"/>`;

// ---------- expressions ----------
const EYE_C = [[858, 330], [924, 300]];
function eyes(kind = 'normal', look = [0, 0], lookAt = null) {
  return `<g id="eyes">` + EYE_C.map(([x, y], idx) => {
    let [lx, ly] = look;
    if (lookAt) {
      const dx = lookAt[0] - x, dy = lookAt[1] - y, d = Math.hypot(dx, dy) || 1, m = Math.min(7, d * 0.2);
      lx = dx / d * m; ly = dy / d * m;
    }
    if (kind === 'dizzy') { // swirly eyes after a crash
      const sp = idx === 0 ? 1 : -1;
      return `<path fill="none" stroke-width="4" d="M${x} ${y}m-2 0a2 2 0 1 ${sp > 0 ? 1 : 0} 4 0a5 5 0 1 ${sp > 0 ? 1 : 0} -10 0a8 8 0 1 ${sp > 0 ? 1 : 0} 16 0a11 11 0 1 ${sp > 0 ? 1 : 0} -22 0"/>`;
    }
    if (kind === 'half') { // heavy lids before a sneeze
      x += lx * 0.5; y += ly * 0.5 + 3;
      return `<g transform="rotate(-23 ${x} ${y})"><ellipse fill="${INK}" stroke="none" cx="${x}" cy="${y + 3}" rx="8" ry="10"/><path fill="#ffc386" stroke="none" d="M${x - 13} ${y - 16}H${x + 13}V${y + 1}H${x - 13}Z"/><path fill="none" stroke-width="5" d="M${x - 11} ${y + 1}Q${x} ${y - 3} ${x + 11} ${y + 1}"/></g>`;
    }
    if (kind === 'squeeze') { // > <  tight shut
      const sgn = idx === 0 ? 1 : -1;
      return `<path fill="none" stroke-width="5.5" transform="rotate(-23 ${x} ${y})" d="M${x - 9 * sgn} ${y - 9}L${x + 7 * sgn} ${y}L${x - 9 * sgn} ${y + 9}"/>`;
    }
    x += lx; y += ly;
    if (kind === 'blink')
      return `<path fill="none" stroke-width="5" transform="rotate(-23 ${x} ${y})" d="M${x - 10} ${y - 1}Q${x} ${y + 7} ${x + 10} ${y - 1}"/>`;
    if (kind === 'happy')
      return `<path fill="none" stroke-width="5" transform="rotate(-23 ${x} ${y})" d="M${x - 11} ${y + 4}Q${x} ${y - 10} ${x + 11} ${y + 4}"/>`;
    const [rx, ry] = kind === 'wide' ? [10, 20] : [8, 16];
    return `<ellipse fill="${INK}" stroke="none" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(-23 ${x} ${y})"/>`;
  }).join('') + `</g>`;
}
function brows(kind = 'normal') {
  if (kind === 'worried')
    return `<g id="brows" fill="none" transform="translate(0 -8)"><path transform="rotate(-16 825 288)" d="M815 301Q818 273 835 276"/><path transform="rotate(16 903 249)" d="M891 248Q905 239 916 253"/></g>`;
  const up = kind === 'raised' ? -12 : 0;
  return `<g id="brows" fill="none" transform="translate(0 ${up})"><path d="M815 301Q818 273 835 276"/><path d="M891 248Q905 239 916 253"/></g>`;
}
const TONGUE = '#f37456';
function mouth(kind = 'open', size = 1) {
  switch (kind) {
    case 'aah': { // inhale before the sneeze, grows with size 0..1
      const rx = 7 + 6 * size, ry = 7 + 13 * size;
      return `<g id="mouth"><ellipse fill="${INK}" stroke-width="5" cx="916" cy="${384 + 4 * size}" rx="${rx}" ry="${ry}" transform="rotate(-20 916 384)"/><ellipse fill="${TONGUE}" stroke="none" cx="919" cy="${390 + 9 * size}" rx="${rx * 0.55}" ry="${ry * 0.3}" transform="rotate(-20 916 384)"/></g>`;
    }
    case 'sneeze': // open blast: straight top lip (a shout, not a smile)
      return `<g id="mouth"><path fill="${INK}" stroke-width="5" d="M888 362Q922 352 956 343C968 404 912 436 888 362Z"/><path stroke="none" fill="${TONGUE}" d="M906 404Q928 390 950 396Q934 424 906 404Z"/></g>`;
    case 'smile':
      return `<path id="mouth" fill="none" stroke-width="5" d="M887 366Q916 390 945 357"/>`;
    case 'gasp':
      return `<g id="mouth"><ellipse fill="${INK}" stroke-width="5" cx="913" cy="383" rx="13" ry="17" transform="rotate(-20 913 383)"/><ellipse fill="${TONGUE}" stroke="none" cx="916" cy="392" rx="7" ry="5" transform="rotate(-20 916 392)"/></g>`;
    case 'cheer':
      return `<g id="mouth"><path fill="${INK}" stroke-width="5" d="M880 364Q918 380 951 346C964 420 906 448 880 364Z"/><path stroke="none" fill="${TONGUE}" d="M900 396Q920 381 940 400Q922 420 900 396Z"/></g>`;
    case 'bite': // wide open, top teeth showing
      return `<g id="mouth"><path fill="${INK}" stroke-width="5" d="M880 360Q918 373 954 340C968 424 898 454 880 360Z"/><path stroke="none" fill="#ffffff" d="M887 365Q918 377 949 347L950 360Q918 388 889 377Z"/><path stroke="none" fill="${TONGUE}" d="M898 410Q920 394 944 404Q926 432 898 410Z"/></g>`;
    case 'chomp': // lips pressed shut on a mouthful
      return `<path id="mouth" fill="none" stroke-width="5" d="M889 374Q902 384 915 374Q929 363 945 364"/>`;
    case 'chewA':
      return `<path id="mouth" fill="none" stroke-width="5" d="M895 380Q907 388 919 378Q930 370 940 373"/>`;
    case 'chewB':
      return `<g id="mouth"><ellipse fill="${INK}" stroke-width="4" cx="917" cy="381" rx="11" ry="7" transform="rotate(-22 917 381)"/></g>`;
    case 'yum': // closed smile, tongue licking the corner
      return `<g id="mouth"><path fill="${TONGUE}" stroke-width="4" d="M934 362Q950 350 957 363Q953 375 940 370Z"/><path fill="none" stroke-width="5" d="M887 366Q916 390 945 357"/></g>`;
    default: // original open smile
      return `<g id="mouth"><path fill="${INK}" stroke-width="5" d="M888 366Q917 376 943 354C950 407 916 434 888 366Z"/><path stroke="none" fill="${TONGUE}" d="M905 389Q920 379 934 398Q921 413 905 389Z"/></g>`;
  }
}

// ---------- apple stages ----------
const APPLE_SHAPE = 'M1069 345C1001 293 974 422 1046 448Q1056 450 1071 445C1122 467 1166 315 1088 337Z';
const APPLE_SKIN = `<path fill="#ec3926" d="${APPLE_SHAPE}"/><path d="M1017 376Q1017 361 1033 352" stroke="#ff9351" stroke-width="10" fill="none"/>`;
const APPLE_TOP = `<path fill="#77aa36" d="M1076 326Q1096 273 1147 286Q1117 335 1076 326Z"/><path d="M1060 352L1080 351M1070 352L1075 297M1075 326L1111 304" fill="none"/>`;
const FLESH = '#fff1cc';
const BITES = [
  [],
  [[999, 372, 20], [992, 397, 22], [999, 422, 19]],
  [[999, 372, 20], [992, 397, 22], [999, 422, 19], [1022, 377, 20], [1017, 402, 22], [1023, 427, 18]],
  [[999, 372, 20], [992, 397, 22], [999, 422, 19], [1022, 377, 20], [1017, 402, 22], [1023, 427, 18], [1043, 384, 21], [1040, 410, 22]],
];
const circ = (c, r, a = '') => `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" ${a}/>`;
function appleDefs() {
  let d = '';
  for (let st = 1; st < BITES.length; st++) {
    const B = BITES[st];
    d += `<mask id="ap-out-${st}" style="stroke:none" maskUnits="userSpaceOnUse" x="900" y="250" width="300" height="250"><rect x="900" y="250" width="300" height="250" fill="#fff"/>${B.map((b) => circ(b, b[2], 'fill="#000"')).join('')}</mask>`;
    d += `<mask id="ap-in-${st}" style="stroke:none" maskUnits="userSpaceOnUse" x="900" y="250" width="300" height="250"><path d="${APPLE_SHAPE}" fill="#fff" style="stroke:#fff;stroke-width:3"/>${B.map((b) => circ(b, b[2], 'fill="#000"')).join('')}</mask>`;
    B.forEach((b, i) => {
      d += `<mask id="ap-edge-${st}-${i}" style="stroke:none" maskUnits="userSpaceOnUse" x="900" y="250" width="300" height="250"><path d="${APPLE_SHAPE}" fill="#fff" style="stroke:#fff;stroke-width:8"/>${B.filter((_, j) => j !== i).map((o) => circ(o, o[2] - 0.5, 'fill="#000"')).join('')}</mask>`;
    });
  }
  return `<defs>${d}</defs>`;
}
function appleArt(stage = 0) {
  if (!stage) return `<g id="apple">${APPLE_SKIN.replace('<path fill="#ec3926"', '<path fill="#ec3926"')}${APPLE_TOP}</g>`;
  const B = BITES[stage];
  const flesh = `<g mask="url(#ap-in-${stage})" stroke="none">${B.map((b) => circ(b, b[2] + 13, `fill="${FLESH}"`)).join('')}${stage >= 3 ? `<ellipse cx="1069" cy="392" rx="4" ry="7" fill="#5b3216" transform="rotate(-20 1069 392)"/><ellipse cx="1067" cy="414" rx="4" ry="7" fill="#5b3216" transform="rotate(15 1067 414)"/>` : ''}</g>`;
  const edges = B.map((b, i) => `<g mask="url(#ap-edge-${stage}-${i})">${circ(b, b[2], `fill="none" stroke-width="6"`)}</g>`).join('');
  return `<g id="apple"><g mask="url(#ap-out-${stage})">${APPLE_SKIN}</g>${flesh}${edges}${APPLE_TOP}</g>`;
}
// small bitten-off pieces, drawn at x,y
function crumb(x, y, rot = 0, k = 1) {
  return `<g transform="translate(${r(x)} ${r(y)}) rotate(${r(rot)}) scale(${r(k)})" stroke-width="3.5"><path fill="${FLESH}" d="M-15 -6Q-2 -19 14 -10Q20 4 7 13Q-9 17 -17 5Z"/><path fill="#ec3926" d="M-15 -6Q-2 -19 14 -10L10 -4Q-2 -11 -11 -1Z"/></g>`;
}

// ---------- hands (original art, re-based so the wrist is at 0,0 pointing along +x) ----------
const HANDS = {
  // front glove + cuff, from arm-left. Wrist (cuff centre) 723,631, pointing 128deg.
  open: { o: [723.3, 633.9], base: 151, art: `<path fill="${ORANGE}" d="M704 597Q747 607 761 637L737 665 686 631Z"/><path d="M696 626Q646 628 636 650Q631 666 666 662Q623 697 654 699L682 677Q660 713 687 714Q702 711 714 682Q727 713 742 696L735 654Q718 633 696 626Z"/>`},
  // apple grip + cuff, from arm-right. Wrist 1040,488, pointing -60deg.
  apple: { o: [1041, 486.4], base: -50, art: `<path fill="${ORANGE}" d="M1002 489L1027 452 1086 472 1077 508Q1049 524 1002 489Z"/><path d="M1035 477Q993 426 1031 410L1101 405 1122 437 1067 490Z"/>@@APPLE@@<path d="M1025 463Q1035 435 1066 441Q1074 390 1094 412Q1107 392 1116 409Q1134 398 1127 432Q1120 460 1076 487Q1052 488 1025 463Z"/><path fill="none" d="M1094 412Q1098 424 1093 441M1116 409Q1119 421 1111 434"/>` },
  // new: closed fist with cuff, drawn in wrist space (pointing +x)
  fist: { o: [0, 0], base: 0, art: `<g transform="scale(1.5)" stroke-width="4.7"><path d="M18 -26Q56 -34 66 -6Q72 22 44 30Q16 34 12 12Z"/><path fill="none" stroke-width="5" d="M40 -24Q50 -14 44 -2M54 -16Q62 -6 56 6M40 6Q50 14 46 26"/><path d="M14 -20Q-2 -6 18 4" fill="none" stroke-width="5"/><path fill="${ORANGE}" d="M-14 -26L14 -30 22 26 -8 30Z"/></g>` },
};
for (let st = 1; st < 4; st++) HANDS['apple' + st] = { ...HANDS.apple, art: HANDS.apple.art.replace('@@APPLE@@', appleArt(st)) };
HANDS.apple.art = HANDS.apple.art.replace('@@APPLE@@', appleArt(0));
function hand(name, wrist, ang) {
  const h = HANDS[name];
  let art = h.art;
  if (h.order === 'glove-first') {
    // put glove path before cuff path
    const parts = art.split('/>').filter(Boolean).map((p) => p + '/>');
    art = parts.slice(1).join('') + parts[0];
  }
  return `<g transform="translate(${r(wrist[0])} ${r(wrist[1])}) rotate(${r(ang)})"><g transform="rotate(${-h.base}) translate(${-h.o[0]} ${-h.o[1]})">${art}</g></g>`;
}

// ---------- continuous arm tube ----------
// Outline stroke underneath, fill stroke on top: one path, so the bend is always seamless.
function tube(S, E, W, width) {
  // rounded elbow: straight to 55% of upper arm, curve through elbow, straight to wrist
  const a = [S[0] + (E[0] - S[0]) * 0.55, S[1] + (E[1] - S[1]) * 0.55];
  const b = [E[0] + (W[0] - E[0]) * 0.45, E[1] + (W[1] - E[1]) * 0.45];
  const d = `M${r(S[0])} ${r(S[1])}L${r(a[0])} ${r(a[1])}Q${r(E[0])} ${r(E[1])} ${r(b[0])} ${r(b[1])}L${r(W[0])} ${r(W[1])}`;
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${width + LINE * 2}" stroke-linecap="round" stroke-linejoin="round"/>` +
         `<path d="${d}" fill="none" stroke="${SUIT}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

const ARMS = {
  front: { S: [812, 508], upper: 84, fore: 88, width: 44 }, // screen-left arm (in front of body)
  back: { S: [936, 494], upper: 76, fore: 80, width: 46 },  // screen-right arm (behind body), holds the apple
};
// Two-bone IK: wrist target -> shoulder / bend. elbowOut = +1 or -1 picks which side the elbow bows to.
function solveIK(which, W, elbowOut = 1) {
  const A = ARMS[which];
  const dx = W[0] - A.S[0], dy = W[1] - A.S[1];
  let d = Math.hypot(dx, dy);
  d = Math.min(A.upper + A.fore - 0.5, Math.max(Math.abs(A.upper - A.fore) + 0.5, d));
  const a0 = Math.atan2(dy, dx) * 180 / Math.PI;
  const al = Math.acos((A.upper ** 2 + d ** 2 - A.fore ** 2) / (2 * A.upper * d)) * 180 / Math.PI;
  const shoulder = a0 + elbowOut * al;
  const E = pt(A.S, shoulder, A.upper);
  const fa = Math.atan2(W[1] - E[1], W[0] - E[0]) * 180 / Math.PI;
  return { shoulder, bend: fa - shoulder };
}
// where the wrist must go so that apple-space point P lands on screen point M, with the hand at angle ang
function wristFor(handName, P, M, ang) {
  const h = HANDS[handName];
  const th = (ang - h.base) * Math.PI / 180, c = Math.cos(th), sn = Math.sin(th);
  const vx = P[0] - h.o[0], vy = P[1] - h.o[1];
  return [M[0] - (vx * c - vy * sn), M[1] - (vx * sn + vy * c)];
}
function arm(which, spec) {
  const A = ARMS[which];
  let { shoulder, bend, hand: handName, handTwist = 0 } = spec;
  if (spec.wrist) ({ shoulder, bend } = solveIK(which, spec.wrist, spec.elbowOut || 1));
  const E = pt(A.S, shoulder, A.upper);
  const fa = shoulder + bend;
  const W = pt(E, fa, A.fore);
  const ang = spec.handAngle !== undefined ? spec.handAngle : fa + handTwist;
  const handSVG = hand(handName, W, ang);
  return { svg: `<g id="arm-${which}">${tube(A.S, E, W, A.width)}${handSVG}</g>`, tube: tube(A.S, E, W, A.width), hand: handSVG, E, W, fa };
}

// ---------- poses ----------
const NEUTRAL = {
  front: { shoulder: 98, bend: 53, hand: 'open' },
  back: { shoulder: 45, bend: -95, hand: 'apple' },
  head: 0, eyes: 'normal', look: [0, 0], brows: 'normal', mouth: 'open',
  body: [0, 0], squash: 1, lean: 0, helmet: true, puff: 0, handFront: false, mouthSize: 1, lookAt: null, nose: null, hair: null,
};
const POSES = {
  idle: {},
  startled: {
    front: { shoulder: 118, bend: 10, hand: 'open', handTwist: -10 },
    back: { shoulder: 35, bend: -62, hand: 'apple', handTwist: -12 },
    head: -3, eyes: 'wide', brows: 'raised', mouth: 'gasp', body: [0, -6],
  },
  lookUp: {
    front: { shoulder: 165, bend: 35, hand: 'open', handTwist: 10 },
    back: { shoulder: 50, bend: -100, hand: 'apple' },
    head: -9, eyes: 'normal', look: [4, -7], brows: 'raised', mouth: 'open', lean: -2,
  },
  crouch: {
    front: { shoulder: 115, bend: 30, hand: 'fist' },
    back: { shoulder: 70, bend: -120, hand: 'apple' },
    head: 3, eyes: 'normal', look: [0, 3], brows: 'normal', mouth: 'smile', squash: 0.92,
  },
  cheer: {
    front: { shoulder: 140, bend: 15, hand: 'open', handTwist: -15 },
    back: { shoulder: -62, bend: 8, hand: 'apple', handTwist: 55 },
    head: -5, eyes: 'happy', brows: 'raised', mouth: 'cheer', body: [0, -40], squash: 1.04,
  },
  blink: { eyes: 'blink' },
};

const NECK = [880, 470];
const HIP = [880, 640];
const FEET_Y = 870;

function character(pose = {}, opts = {}) {
  const p = { ...NEUTRAL, ...pose };
  const front = arm('front', p.front);
  const back = arm('back', p.back);
  const nose = p.nose ? `<g transform="translate(${r(p.nose[0])} ${r(p.nose[1])}) rotate(${r(p.nose[2] || 0)} 911 324) translate(911 324) scale(${r(p.nose[3] || 1)}) translate(-911 -324)">${NOSE}</g>` : NOSE;
  const hair = p.hair ? `<g transform="translate(${r(p.hair[0])} ${r(p.hair[1])}) rotate(${r(p.hair[2] || 0)} 830 230)">${HAIR}</g>` : HAIR;
  const head = `<g id="head" transform="rotate(${r(p.head)} ${NECK[0]} ${NECK[1]})">${p.helmet ? HEAD_GEAR : ''}${cheekBulge(p.puff)}${HEAD_FACE.replace('@@HAIR@@', hair)}${cheeks(p.puff)}${FRECKLES}${brows(p.brows)}${eyes(p.eyes, p.look, p.lookAt)}${nose}${mouth(p.mouth, p.mouthSize)}${p.overHead || ''}</g>`;
  // upper body leans about the hip; whole figure squashes from the feet.
  // handFront: the apple hand is drawn over the face (eating); its sleeve stays behind the body.
  const backLayer = p.handFront ? back.tube : back.svg;
  const upper = `<g transform="rotate(${p.lean} ${HIP[0]} ${HIP[1]})">${PACK}${backLayer}${SUIT_BODY}${front.svg}${COLLAR}${head}${p.handFront ? back.hand : ''}${p.overUpper || ''}</g>`;
  const body = `<g transform="translate(${p.body[0]} ${p.body[1]}) translate(880 ${FEET_Y}) scale(${2 - p.squash} ${p.squash}) translate(-880 ${-FEET_Y})">${LEGS}${upper}</g>`;
  return `<g stroke="${INK}" stroke-width="${LINE}" stroke-linejoin="round" stroke-linecap="round" fill="${SUIT}">${appleDefs()}${body}</g>`;
}

function resolveArm(which, spec) {
  let { shoulder, bend, handTwist = 0 } = spec;
  if (spec.wrist) ({ shoulder, bend } = solveIK(which, spec.wrist, spec.elbowOut || 1));
  const ang = spec.handAngle !== undefined ? spec.handAngle : shoulder + bend + handTwist;
  return { shoulder, bend, handAngle: ang, hand: spec.hand };
}
module.exports = { resolveArm, NECK, HIP, character, POSES, NEUTRAL, arm, hand, eyes, mouth, brows, INK, ARMS, appleArt, appleDefs, crumb, wristFor, HEAD_GEAR, ORANGE };
