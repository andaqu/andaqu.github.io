/* Falling snow, from 1 December to 6 January.

   Every flake that drifts in from the top has a 1-in-100 chance of being the big
   one, which appears once per browser session. Click it and it swirls around,
   then writes "Happy holidays!". */
(function () {
  // In season by the visitor's own calendar, both days included.
  const today = new Date(), month = today.getMonth() + 1, day = today.getDate();
  if (!(month === 12 || (month === 1 && day <= 6))) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const BIG_CHANCE = 1 / 100;

  // What the big flake does once clicked, in seconds. HOLD is how long the
  // finished message stays up before it fades.
  const SWIRL = 1.6, WRITE = 3.5, HOLD = 2, FADE = 0.9;

  // The light page is nearly white, so its snow is icy blue instead.
  const THEMES = {
    light: { snow: '#79b3e6', ink: '#2784c6', glow: '#ffffff', mist: '#ffffff' },
    dark: { snow: '#ffffff', ink: '#ffffff', glow: '#4aa3ff', mist: '#090c16' }
  };
  const currentTheme = () => THEMES[document.documentElement.classList.contains('dark') ? 'dark' : 'light'];

  // The message as pen strokes: "x y x y ..." with "|" where the pen lifts and
  // the baseline at y = 0. Traced from EMS Allure by Sheldon B. Michaels, a
  // single-line version of Rob Leuschke's Allura (SIL Open Font License).
  const HAPPY = {
    width: 1376,
    strokes: '210 -270 237 -281 262 -296 282 -318 300 -341 293 -314 283 -287 274 -259 264 -231 254 -203 244 -175 234 -148 223 -121 210 -94 195 -68 180 -43 164 -19 147 5 128 28 105 46 78 59 49 64 21 56 0 36|85 -99 81 -129 86 -157 109 -176 138 -182 168 -185 198 -184 227 -180 257 -176 286 -172 315 -165 345 -159 374 -153 403 -148 433 -146 463 -148 490 -160|534 -340 506 -329 484 -309 469 -283 457 -255 445 -227 433 -200 422 -172 411 -144 400 -116 390 -87 383 -58 385 -28 404 -6 433 -8 458 -25 480 -45 500 -68 518 -92|690 -172 662 -179 632 -176 604 -166 578 -153 554 -136 532 -117 512 -95 498 -69 496 -40 512 -15 540 -16 566 -30 589 -48 611 -68 633 -88 653 -109 673 -129 665 -100 656 -72 651 -43 661 -16 689 -15 715 -28 738 -47 758 -69 776 -92|804 -180 795 -151 786 -123 777 -94 768 -66 758 -38 748 -10 736 18 724 46 712 73 701 101 692 129 684 158 671 185 670 169 680 141 690 113 701 85 712 57 723 29 735 2 753 -21 780 -10 808 -20 835 -33 862 -46 887 -62 906 -85 919 -112 924 -141 910 -166 881 -168 854 -156 830 -139 811 -116 793 -92 775 -68 760 -42 745 -16|982 -180 973 -151 964 -123 955 -94 946 -66 936 -38 926 -10 914 18 902 46 890 73 879 101 870 129 862 158 849 185 848 169 858 141 868 113 879 85 890 57 901 29 913 2 931 -21 958 -10 986 -20 1013 -33 1040 -46 1065 -62 1084 -85 1097 -112 1102 -141 1088 -166 1059 -168 1032 -156 1008 -139 989 -116 971 -92 953 -68 938 -42 923 -16|1191 -156 1169 -135 1148 -114 1131 -89 1122 -60 1127 -31 1153 -18 1182 -26 1205 -45 1226 -67 1246 -89 1266 -112 1285 -136 1306 -158 1328 -161 1316 -134 1302 -107 1289 -80 1277 -52 1266 -24 1255 5 1245 33 1232 61 1217 87 1201 113 1185 138 1168 163 1148 186 1121 199 1091 198 1068 181 1072 151 1088 126 1110 105 1134 87 1158 69 1183 51 1208 34 1234 19 1261 6 1287 -10 1311 -29 1334 -48 1356 -69 1376 -92'
  };
  const HOLIDAYS = {
    width: 1817,
    strokes: '0 -92 22 -113 44 -134 67 -153 91 -172 115 -189 140 -206 165 -224 189 -243 210 -264 229 -287 244 -314 248 -343 225 -358 197 -348 175 -328 154 -306 136 -282 121 -255 106 -229 91 -203 76 -176 64 -149 54 -120 44 -92 34 -63 26 -34 41 -34 59 -58 77 -82 95 -106 116 -129 140 -146 167 -161 188 -148 179 -120 163 -94 152 -66 148 -36 162 -11 191 -11 217 -27 239 -47 261 -69 280 -92|394 -168 366 -178 339 -166 317 -145 298 -122 283 -96 272 -68 271 -38 289 -14 318 -8 345 -20 370 -37 390 -60 404 -86 413 -115 406 -142|380 -79 389 -52 413 -38 438 -50 458 -70 476 -92|479 -88 504 -105 528 -124 550 -145 571 -167 591 -190 610 -213 628 -238 645 -263 662 -288 678 -314 685 -342 662 -358 632 -351 609 -332 592 -307 575 -282 560 -255 545 -229 530 -203 515 -176 501 -149 488 -122 477 -94 469 -64 470 -34 489 -12 519 -12 547 -24 570 -44 589 -67 607 -92|606 -92 631 -110 647 -135 645 -149 633 -121 621 -93 610 -64 603 -35 618 -10 648 -5 674 -21 695 -43 715 -66 731 -92|684 -238 670 -219|911 -156 892 -179 862 -180 833 -171 806 -158 781 -141 758 -121 737 -99 721 -73 715 -44 729 -18 758 -13 783 -29 806 -49 829 -69 850 -90 871 -112 893 -133 918 -151 942 -169 966 -188 989 -207 1012 -227 1034 -248 1056 -269 1076 -291 1090 -318 1090 -348 1064 -358 1036 -346 1012 -328 994 -304 977 -278 961 -252 947 -226 934 -198 921 -171 908 -143 896 -116 886 -87 877 -58 869 -29 864 1 867 31 887 52 917 50|1099 -172 1071 -179 1041 -176 1013 -166 987 -153 963 -136 941 -116 921 -94 907 -69 906 -40 921 -15 950 -16 975 -31 998 -49 1021 -68 1042 -88 1063 -109 1082 -128 1074 -100 1065 -72 1060 -43 1070 -16 1098 -15 1124 -29 1148 -47 1167 -68 1185 -92|1244 -156 1222 -135 1201 -114 1184 -89 1176 -60 1180 -30 1207 -18 1235 -26 1258 -45 1279 -67 1300 -89 1319 -113 1338 -136 1359 -158 1381 -161 1369 -133 1355 -107 1342 -79 1330 -52 1319 -23 1309 5 1298 34 1286 61 1271 88 1255 113 1238 139 1221 164 1201 186 1174 199 1144 198 1121 181 1125 151 1141 126 1163 105 1187 87 1212 69 1236 51 1261 34 1287 19 1314 6 1340 -10 1364 -29 1387 -48 1409 -69 1429 -92|1428 -92 1449 -111 1464 -135 1476 -161 1492 -185 1514 -202 1541 -214 1568 -223 1596 -225 1616 -209 1608 -182|1471 -137 1489 -112 1516 -96 1538 -74 1539 -44 1520 -19 1494 -2 1465 11 1435 11 1436 -17|1817 -332 1802 -305 1788 -277 1775 -249 1761 -221 1748 -193 1736 -164 1723 -136 1711 -107|1697 -32 1686 -20'
  };
  const ASCENT = 360, DESCENT = 201, WORD_GAP = 150, LINE_HEIGHT = 580;

  const TAU = Math.PI * 2;
  const rand = (min, max) => min + Math.random() * (max - min);
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const smoothstep = (n) => n * n * (3 - 2 * n);

  // A snowflake 100 units across: six arms with two pairs of branches each.
  let crystal = '';
  for (let arm = 0; arm < 6; arm++) {
    const cos = Math.cos(arm * TAU / 6), sin = Math.sin(arm * TAU / 6);
    const at = (along, aside) =>
      (along * cos - aside * sin).toFixed(1) + ' ' + (along * sin + aside * cos).toFixed(1);
    crystal += `M0 0L${at(46, 0)}M${at(27, 13)}L${at(19, 0)}L${at(27, -13)}M${at(41, 10)}L${at(34, 0)}L${at(41, -10)}`;
  }

  /* Page elements ------------------------------------------------------ */
  // The layer covers the page but ignores the mouse, except for .snow-big: an
  // invisible target that follows the big flake around to catch the click.
  const style = document.createElement('style');
  style.textContent = `
    .snow { position: fixed; inset: 0; z-index: 10; overflow: hidden; pointer-events: none; }
    .snow > canvas { position: absolute; width: 100%; height: 100%; }
    .snow-big {
      position: absolute; left: -34px; top: -34px; width: 68px; height: 68px;
      border-radius: 50%; cursor: pointer; pointer-events: auto;
      -webkit-tap-highlight-color: transparent;
    }
    @media print { .snow { display: none; } }`;
  document.head.appendChild(style);

  const layer = document.createElement('div');
  layer.className = 'snow';
  layer.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  layer.appendChild(canvas);
  document.body.appendChild(layer);
  const ctx = canvas.getContext('2d');

  /* Snowfall ----------------------------------------------------------- */
  let width, height, dpr;
  let clock = 0;
  let glints = [];     // specks shaken off the clicked flake
  let message = null;
  const flakes = [];

  // Everything is drawn on the canvas from these small pictures. CSS opacity,
  // blurs, shadows and gradients could do some of it, but the first time a
  // graphics card meets one of those the page can freeze for 0.2s or more.
  function sprite(size, draw) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    g.translate(size / 2, size / 2);
    draw(g);
    return c;
  }

  const blob = (colour) => sprite(48, (g) => {
    const soft = g.createRadialGradient(0, 0, 0, 0, 0, 24);
    soft.addColorStop(0.35, colour);
    soft.addColorStop(1, colour + '00');
    g.fillStyle = soft;
    g.fillRect(-24, -24, 48, 48);
  });

  const snowflake = (colour, size, line) => sprite(size, (g) => {
    g.scale(size / 100, size / 100);
    g.strokeStyle = colour;
    g.lineWidth = line;
    g.lineCap = 'round';
    g.stroke(new Path2D(crystal));
  });

  for (const theme of Object.values(THEMES)) {
    theme.speck = blob(theme.snow);
    theme.halo = blob(theme.glow);
    theme.haze = blob(theme.mist);
    theme.small = snowflake(theme.snow, 48, 8);
    theme.big = snowflake(theme.ink, 96, 5);
  }

  function newFlake(y, big) {
    const near = Math.random();     // 0 is far away, 1 is close up
    const flake = {
      x: big ? rand(50, width - 50) : rand(0, width),
      y: y,
      size: 4 + near * near * 11,
      alpha: 0.4 + near * 0.5,
      fall: big ? 50 : 24 + near * 46,
      sway: rand(8, 28),
      pace: rand(0.4, 0.9),
      phase: rand(0, TAU),
      spin: rand(-0.6, 0.6)
    };
    if (big) {
      flake.grow = 1;
      flake.el = document.createElement('div');
      flake.el.className = 'snow-big';
      flake.el.addEventListener('click', () => celebrate(flake), { once: true });
      layer.appendChild(flake.el);
    }
    return flake;
  }

  // A cookie without an expiry date lasts until the browser closes and, unlike
  // sessionStorage, is shared between tabs. The variable covers blocked cookies.
  let bigFlakeSeen = false;
  function rollBigFlake() {
    if (bigFlakeSeen || Math.random() >= BIG_CHANCE) return false;
    bigFlakeSeen = true;
    if (document.cookie.includes('bigflake=')) return false;
    document.cookie = 'bigflake=seen; path=/; SameSite=Lax';
    return true;
  }

  const fromTop = () => newFlake(-40, rollBigFlake());

  function resize() {
    const oldWidth = width, oldHeight = height;
    width = layer.clientWidth;
    height = layer.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const count = Math.round(Math.max(36, Math.min(200, width * height / 9000)));
    // The big flake gets one chance, so a resize must not lose it: spread the
    // snow over the new shape, and only ever thin out ordinary flakes.
    if (width !== oldWidth) {
      flakes.forEach((flake) => { flake.x *= width / oldWidth; flake.y *= height / oldHeight; });
    }
    while (flakes.length < count) flakes.push(newFlake(rand(0, height), false));
    while (flakes.length > count) flakes.splice(flakes.findIndex((flake) => !flake.el), 1);
  }

  function stamp(image, x, y, size, angle, alpha) {
    const cos = Math.cos(angle) * dpr, sin = Math.sin(angle) * dpr;
    ctx.setTransform(cos, sin, -sin, cos, x * dpr, y * dpr);
    ctx.globalAlpha = alpha;
    ctx.drawImage(image, -size / 2, -size / 2, size, size);
  }

  function stampBig(theme, x, y, angle, scale, alpha) {
    stamp(theme.halo, x, y, 84 * scale, 0, 0.6 * alpha);
    stamp(theme.big, x, y, 52 * scale, angle, alpha);
  }

  /* The message -------------------------------------------------------- */
  // Catmull-Rom spline through a stroke's points.
  function curve(stroke) {
    const n = stroke.split(' ').map(Number);
    const pts = [];
    for (let i = 0; i < n.length; i += 2) pts.push([n[i], n[i + 1]]);
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], d = pts[i + 2] || c;
      for (let t = 0; t < 1; t += 0.25) {
        out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  // Lay the strokes out on screen as one path for the pen to follow. "at" is
  // the distance travelled so far, so the pen can move at an even speed.
  function penPath(lines, scale, left, top, nib) {
    const path = [];
    let at = 0, thickness = nib;
    for (const line of lines) {
      for (const stroke of line.strokes.split('|')) {
        const pts = curve(stroke);
        const dot = pts.length < 10;
        pts.forEach((pt, i) => {
          const x = left + (line.x + pt[0]) * scale, y = top + (line.y + pt[1]) * scale;
          const prev = path[path.length - 1];
          const dx = prev ? x - prev.x : 0, dy = prev ? y - prev.y : 0;
          const length = Math.hypot(dx, dy) || 1e-6;
          at += i ? length : length * 0.4;                    // hurry between strokes
          const press = dot ? 1.35 : 0.75 + 0.55 * Math.max(0, dy / length);
          thickness += (nib * press - thickness) * (i ? 0.35 : 1);   // heavier going down
          path.push({ x, y, at, thickness, down: i > 0 });
        });
      }
    }
    return path;
  }

  function celebrate(flake) {
    const theme = currentTheme();
    flakes[flakes.indexOf(flake)] = fromTop();
    flake.el.remove();

    const narrow = width < 700;
    const lines = narrow
      ? [{ ...HAPPY, x: (HOLIDAYS.width - HAPPY.width) / 2, y: 0 }, { ...HOLIDAYS, x: 0, y: LINE_HEIGHT }]
      : [{ ...HAPPY, x: 0, y: 0 }, { ...HOLIDAYS, x: HAPPY.width + WORD_GAP, y: 0 }];
    const units = narrow ? HOLIDAYS.width : HAPPY.width + WORD_GAP + HOLIDAYS.width;
    const scale = Math.min(width * 0.86 / units, 0.27);
    const pad = 24;
    const w = Math.ceil(units * scale) + pad * 2;
    const h = Math.ceil((ASCENT + DESCENT + (narrow ? LINE_HEIGHT : 0)) * scale) + pad * 2;
    const left = Math.round((width - w) / 2), top = Math.round((height - h) / 2);

    const ink = document.createElement('canvas');
    ink.width = Math.round(w * dpr);
    ink.height = Math.round(h * dpr);
    const g = ink.getContext('2d');
    g.scale(dpr, dpr);
    g.translate(-left, -top);
    g.strokeStyle = theme.ink;
    g.lineCap = 'round';

    // A row of overlapping blobs quietens the page behind the writing. It is
    // soft enough to draw at quarter size.
    const r = h * 0.75;
    const haze = document.createElement('canvas');
    haze.width = Math.round((w + r * 0.8) / 4);
    haze.height = Math.round(r * 2 / 4);
    const hg = haze.getContext('2d');
    hg.scale(0.25, 0.25);
    for (let x = 0; x <= w - r * 1.2; x += r / 4) hg.drawImage(theme.haze, x, 0, r * 2, r * 2);

    const nib = Math.max(4, 30 * scale);
    message = {
      flake, theme, nib, g,
      ink: [ink, left, top, w, h],
      haze: [haze, left - r * 0.4, top + h / 2 - r, w + r * 0.8, r * 2],
      path: penPath(lines, scale, left + pad, top + pad + ASCENT * scale, nib),
      next: 1, age: 0, shed: 0,
      from: { x: flake.shownX, y: flake.y }, x: flake.shownX, y: flake.y, angle: flake.angle
    };
  }

  function animateMessage(m, dt) {
    m.age += dt;
    const { path, flake } = m;
    const first = path[0], last = path[path.length - 1];
    let x, y, scale = 0.6, alpha = 1;

    if (m.age < SWIRL) {
      // Loop out and back in again on the way to the first stroke.
      const t = m.age / SWIRL, eased = smoothstep(t);
      const reach = Math.sin(Math.PI * t) * Math.min(130, width * 0.2);
      const turn = flake.phase + t * TAU * 2.5;
      x = m.from.x + (first.x - m.from.x) * eased + Math.cos(turn) * reach;
      y = m.from.y + (first.y - m.from.y) * eased + Math.sin(turn) * reach;
      scale = flake.grow + (scale - flake.grow) * eased;
    } else {
      const reached = clamp((m.age - SWIRL) / WRITE) * last.at;
      while (m.next < path.length && path[m.next].at <= reached) {
        const a = path[m.next - 1], b = path[m.next++], g = m.g;
        if (!b.down) continue;
        g.lineWidth = b.thickness;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
        if (m.next % 2) {                                     // glow, tucked in behind the ink
          const r = m.nib * 2;
          g.globalCompositeOperation = 'destination-over';
          g.globalAlpha = 0.13;
          g.drawImage(m.theme.halo, b.x - r, b.y - r, r * 2, r * 2);
          g.globalCompositeOperation = 'source-over';
          g.globalAlpha = 1;
        }
      }
      const a = path[m.next - 1], b = path[m.next] || a;
      const part = b === a ? 0 : (reached - a.at) / (b.at - a.at);
      x = a.x + (b.x - a.x) * part;
      y = a.y + (b.y - a.y) * part;

      // Once the last stroke is down, let go and drift away.
      const after = Math.max(0, m.age - SWIRL - WRITE);
      x += Math.sin(after * 2) * 14;
      y += after * 50;
      alpha = 1 - after / 1.5;
    }

    m.opacity = clamp(Math.min(m.age / SWIRL, (SWIRL + WRITE + HOLD + FADE - m.age) / FADE));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = m.opacity * 0.94;
    ctx.drawImage(...m.haze);
    ctx.globalAlpha = m.opacity;
    ctx.drawImage(...m.ink);

    alpha = clamp(alpha);
    m.angle += dt * (m.age < SWIRL ? 9 : 3);
    stampBig(m.theme, x, y, m.angle, scale, alpha);

    // Shed specks by distance, so a faster flake leaves a longer trail.
    if (alpha > 0) m.shed += Math.hypot(x - m.x, y - m.y) * 0.1;
    m.x = x;
    m.y = y;
    for (; m.shed > 1; m.shed--) {
      glints.push({
        x: x + rand(-8, 8), y: y + rand(-8, 8), dx: rand(-22, 22), dy: rand(-10, 50),
        size: rand(3, 9), age: 0, life: rand(0.5, 1.3)
      });
    }

    if (m.age > SWIRL && m.opacity === 0) message = null;
  }

  /* Loop --------------------------------------------------------------- */
  let previous = performance.now();

  function frame(now) {
    const dt = Math.min((now - previous) / 1000, 0.1);     // no jump after a hidden tab
    previous = now;
    clock += dt;
    const theme = currentTheme();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (message) animateMessage(message, dt);     // first, so snow falls in front

    flakes.forEach((flake, i) => {
      if (flake.y > height + 40) {
        if (flake.el) flake.el.remove();
        flake = flakes[i] = fromTop();
      }
      const hovered = flake.el && flake.el.matches(':hover');
      flake.y += flake.fall * dt * (hovered ? 0.3 : 1);      // easier to catch
      flake.shownX = flake.x + Math.sin(clock * flake.pace + flake.phase) * flake.sway;
      flake.angle = flake.phase + clock * flake.spin;
      if (flake.el) {
        flake.el.style.transform = `translate(${flake.shownX}px, ${flake.y}px)`;
        flake.grow += ((hovered ? 1.2 : 1) - flake.grow) * Math.min(1, dt * 12);
        stampBig(theme, flake.shownX, flake.y, flake.angle, flake.grow, 1);
      } else {
        stamp(flake.size > 8 ? theme.small : theme.speck, flake.shownX, flake.y, flake.size, flake.angle, flake.alpha);
      }
    });

    glints = glints.filter((glint) => (glint.age += dt) < glint.life);
    glints.forEach((glint) => {
      glint.x += glint.dx * dt;
      glint.y += glint.dy * dt;
      stamp(theme.speck, glint.x, glint.y, glint.size, 0, 1 - glint.age / glint.life);
    });

    requestAnimationFrame(frame);
  }

  resize();
  addEventListener('resize', resize);
  requestAnimationFrame(frame);
})();
