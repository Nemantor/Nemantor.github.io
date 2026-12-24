/* ------------------------------------------------------------------
   Tuck and trot: the game's picture on the home page.

   The robot trots along a banked lane of dots, tucks in, rolls into ten
   pins, stands up again and trots on to the next ten. Its movements and
   the pins' are one lap recorded from the game's physics; the picture is
   drawn from that, lap after lap. The home page calls the function below
   for every frame. Everything in the picture follows from the time, and
   only the two colours handed over are used.
   ------------------------------------------------------------------ */
(function () {
  var TAU = Math.PI * 2, DEG = Math.PI / 180;
  var STEP = 0.2, DOT = 0.052;         /* spacing and largest radius of the dots, m */
  var Z_NEAR = 0.9, Z_FAR = 13;        /* depth range of the visible rows           */
  var AHEAD = 2.75;                    /* how far in front of us the robot goes     */
  var COURSE = 24 * DEG;               /* it goes to the right and away from us     */
  var BEGIN = 4.6;                     /* the first moment: rolling at the pins     */

  /* The recorded lap: 25 pictures a second. For each the robot's place on the
     lane (forward, left, up), its rotation and its twelve joints; and from the
     strike on, the place and the axis of each pin. */
  var FPS = 25, FRAMES = 212, LAP = 13.471, STRIKE = 121, FLIGHT = 51;
  var ROBOT = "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";
  var PINS = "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";

  /* The shell of the ball, panel by panel: corners as [around, up] in degrees. */
  var R = 0.35;
  var SIDE = [[-8.4, 41.5], [-16.8, 18], [-18.4, -5.5], [-9, -15.3], [0, -24], [9, -15.3], [18.4, -5.5], [16.8, 18], [8.4, 41.5]];
  var SLOT = [[-14.8, 10], [-12.5, 8], [12.5, 8], [14.8, 10], [14.8, 16], [12.5, 18], [-12.5, 18], [-14.8, 16]];
  var THIGH = [[-33.6, 40.5], [-26.3, 17.5], [-25.2, -4.6], [25.2, -4.6], [26.3, 17.5], [33.6, 40.5]];
  var SHANK = [[-24.9, -5], [-34.5, -15.3], [-44.7, -26.5], [-44, -78], [44, -78], [44.7, -26.5], [34.5, -15.3], [24.9, -5]];
  /* A leg in its own plane: [out, up] of its three joints. */
  var HIP = [0.11, 0.172], KNEE = [0.262, -0.058], FOOT = [0.058, -0.3137];
  /* A pin: [height, radius]. */
  var PIN = [[0.03, 0.05], [0.08, 0.059], [0.13, 0.062], [0.175, 0.056], [0.215, 0.043], [0.25, 0.03], [0.285, 0.027], [0.325, 0.033], [0.345, 0.03]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, u) { return a + (b - a) * u; }
  function smooth(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
  function unpack(text) {
    var s = atob(text), b = new Uint8Array(s.length), i;
    for (i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return new DataView(b.buffer);
  }
  var robotData = unpack(ROBOT), pinData = unpack(PINS);

  /* ---- The panels as small patches of a sphere, and their outlines. ---- */
  function onBall(around, up) {
    var a = around * DEG, e = up * DEG;
    return [R * Math.cos(e) * Math.cos(a), R * Math.cos(e) * Math.sin(a), R * Math.sin(e)];
  }
  function outline(corners) {                                     /* straight edges on the map become arcs */
    var list = [], i, k, a, b, n;
    for (i = 0; i < corners.length; i++) {
      a = corners[i]; b = corners[(i + 1) % corners.length];
      n = Math.ceil(Math.max(Math.abs(a[0] - b[0]) * Math.cos(a[1] * DEG), Math.abs(a[1] - b[1])) / 8) || 1;
      for (k = 0; k < n; k++) list.push(onBall(mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)));
    }
    return list;
  }
  function reach(corners, up) {                                   /* from where to where a panel goes at one height */
    var lo = 999, hi = -999, i, a, b, x;
    for (i = 0; i < corners.length; i++) {
      a = corners[i]; b = corners[(i + 1) % corners.length];
      if ((a[1] - up) * (b[1] - up) > 0) continue;
      if (a[1] === b[1]) { lo = Math.min(lo, a[0], b[0]); hi = Math.max(hi, a[0], b[0]); continue; }
      x = mix(a[0], b[0], (up - a[1]) / (b[1] - a[1])); lo = Math.min(lo, x); hi = Math.max(hi, x);
    }
    return [lo, hi];
  }
  function panel(corners) {
    var ups = corners.map(function (c) { return c[1]; }), top = Math.max.apply(0, ups), low = Math.min.apply(0, ups);
    var rows = Math.ceil((top - low) / 9), grid = [], i, k, w, up;
    for (i = 0; i <= rows; i++) {
      up = mix(top, low, i / rows); w = reach(corners, clamp(up, low + 0.01, top - 0.01)); grid.push([]);
      for (k = 0; k <= 7; k++) grid[i].push(onBall(mix(w[0], w[1], k / 7), up));
    }
    return { grid: grid, edge: outline(corners) };
  }
  function cap() {
    var grid = [], edge = [], i, k;
    for (i = 0; i <= 5; i++) { grid.push([]); for (k = 0; k <= 16; k++) grid[i].push(onBall(k * 22.5, 90 - i * 9.56)); }
    for (k = 0; k < 40; k++) edge.push(onBall(k * 9, 42.2));
    return { grid: grid, edge: edge };
  }
  var CAP = cap(), SIDES = panel(SIDE), THIGHS = panel(THIGH), SHANKS = panel(SHANK), SLOTS = outline(SLOT);

  /* ---- The lap at any moment. ---- */
  function frameAt(i) {
    var lap = Math.floor(i / FRAMES), o = (i - lap * FRAMES) * 26, v = [], k;
    for (k = 0; k < 7; k++) v.push(robotData.getInt16(o + 2 * k, true) / (k < 3 ? 1000 : 10000));
    for (k = 0; k < 12; k++) v.push(robotData.getInt8(o + 14 + k) / 1.5 * DEG);
    v[0] += lap * LAP;
    return v;
  }
  function pose(t) {
    var f = t * FPS, i = Math.floor(f), u = f - i, a = frameAt(i), b = frameAt(i + 1), k, l;
    var turned = a[3] * b[3] + a[4] * b[4] + a[5] * b[5] + a[6] * b[6] < 0 ? -1 : 1;
    for (k = 0; k < 19; k++) a[k] = mix(a[k], k > 2 && k < 7 ? b[k] * turned : b[k], u);
    l = Math.sqrt(a[3] * a[3] + a[4] * a[4] + a[5] * a[5] + a[6] * a[6]);
    for (k = 3; k < 7; k++) a[k] /= l;
    return a;
  }
  /* pin n of the rack in lap `lap`: [forward, left, up, axis x 3] */
  function pinAt(t, lap, n) {
    var f = clamp(t * FPS - lap * FRAMES - STRIKE, 0, FLIGHT - 1.001), i = Math.floor(f), u = f - i, v = [], k, o = (i * 10 + n) * 9, a, b;
    for (k = 0; k < 6; k++) {
      a = k < 3 ? pinData.getInt16(o + 2 * k, true) / 1000 : pinData.getInt8(o + 3 + k) / 120;
      b = k < 3 ? pinData.getInt16(o + 90 + 2 * k, true) / 1000 : pinData.getInt8(o + 93 + k) / 120;
      v.push(mix(a, b, u));
    }
    v[0] += lap * LAP;
    return v;
  }

  /* The lane is flat; its far side is banked, and the bank rises and falls a little. */
  function bank(s, e) {
    return e < 0.9 ? 0 : (0.95 + 0.22 * Math.sin(0.55 * s) + 0.13 * Math.sin(1.27 * s + 1)) * smooth((e - 0.9) / 3.1) * (1 - 0.55 * smooth((e - 4.2) / 4));
  }

  window.minigameCover = function (ctx, W, H, seconds, ink, paper) {
    var t = seconds + BEGIN, me = pose(t), cosC = Math.cos(COURSE), sinC = Math.sin(COURSE), k, i;
    var follow = 0;                                                /* the camera's place on the lane: the robot's, smoothed */
    for (k = -5; k <= 5; k++) follow += pose(Math.max(0, t + k * 0.12))[0] / 11;
    var focal = H * 1.5, horizon = H * 0.115, camY = 1.2, camX = follow * cosC + W / H * 0.17, camZ = follow * sinC - AHEAD;
    var unit = focal / AHEAD, halo = Math.max(2, 0.026 * unit), gap = Math.max(1, 0.0105 * unit);

    function view(p) {                                             /* lane (forward, left, up) -> screen, and size of 1 m there */
      var x = p[0] * cosC - p[1] * sinC - camX, z = p[0] * sinC + p[1] * cosC - camZ, s = focal / Math.max(0.05, z);
      return [W / 2 + x * s, horizon + (camY - p[2]) * s, s, z];
    }

    /* ---- The floor. ---- One row of dots. The land below its outline is painted over
       first, so the bank hides what lies behind it. */
    function dotRow(row) {
      var Z = row * STEP, z = Z - camZ, s = focal / z, span = W * 0.56 / s + STEP;
      var first = Math.floor((camX - span) / STEP), last = Math.ceil((camX + span) / STEP), dots = [], i, X, S, E, h, r, px, py, dx, dy, below;
      ctx.beginPath();
      ctx.moveTo(W / 2 + ((first - 1) * STEP - camX) * s, H * 1.3);
      for (i = first; i <= last; i++) {
        X = (i + (row % 2 ? 0.5 : 0)) * STEP;                      /* every other row is offset */
        S = X * cosC + Z * sinC; E = Z * cosC - X * sinC; h = bank(S, E);
        px = W / 2 + (X - camX) * s; py = horizon + (camY - h) * s;
        ctx.lineTo(px, py);
        r = h > 0 ? 0.2 + 0.8 * Math.min(1, h / 0.85) : 0.2;       /* bigger with height */
        dx = S - me[0] + 0.1; dy = E - me[1] + 0.16;               /* and in the robot's shadow */
        r = Math.max(r, 0.78 * smooth(1.3 - Math.sqrt(dx * dx + dy * dy * 1.3) / 0.52) * clamp(1.6 - me[2] * 1.6, 0, 1));
        r *= DOT * 1.75 * s * Math.min(1, (Z_FAR - z) / 4);
        below = horizon + (camY - bank(X * cosC + (Z - STEP) * sinC, (Z - STEP) * cosC - X * sinC)) * focal / Math.max(0.3, z - STEP) - py;
        r = Math.min(r, Math.max(0.09 * r + 0.4, 0.62 * below));   /* room before the next row */
        if (r >= 0.3 && py < H * 1.1 + r) dots.push(px, py, r);
      }
      ctx.lineTo(W / 2 + ((last + 1) * STEP - camX) * s, H * 1.3);
      ctx.fillStyle = paper; ctx.fill();
      ctx.beginPath();
      for (i = 0; i < dots.length; i += 3) { ctx.moveTo(dots[i] + dots[i + 2], dots[i + 1]); ctx.arc(dots[i], dots[i + 1], dots[i + 2], 0, TAU); }
      ctx.fillStyle = ink; ctx.fill();
    }

    /* ---- Pins. ---- */
    function pin(p) {
      var q = PIN.map(function (c) { var v = view([p[0] + p[3] * c[0], p[1] + p[4] * c[0], p[2] + p[5] * c[0]]); return [v[0], v[1], c[1] * v[2]]; });
      function body(more, from, to, colour) {
        var i, a, b, dx, dy, l;
        ctx.fillStyle = colour;
        for (i = from; i <= to; i++) {
          a = q[i]; ctx.beginPath(); ctx.arc(a[0], a[1], a[2] + more, 0, TAU); ctx.fill();
          if (i === to) break;
          b = q[i + 1]; dx = b[0] - a[0]; dy = b[1] - a[1]; l = Math.sqrt(dx * dx + dy * dy) || 1; dx /= l; dy /= l;
          ctx.beginPath(); ctx.moveTo(a[0] - dy * (a[2] + more), a[1] + dx * (a[2] + more)); ctx.lineTo(b[0] - dy * (b[2] + more), b[1] + dx * (b[2] + more));
          ctx.lineTo(b[0] + dy * (b[2] + more), b[1] - dx * (b[2] + more)); ctx.lineTo(a[0] + dy * (a[2] + more), a[1] - dx * (a[2] + more)); ctx.closePath(); ctx.fill();
        }
      }
      var s = view(p)[2], m = Math.max(1.5, 0.018 * s), a = q[5], b = q[6];
      if (s <= 0 || a[0] < -40 || a[0] > W + 40) return;
      body(m, 0, 8, paper); body(0, 0, 8, ink);
      ctx.beginPath(); ctx.moveTo(mix(a[0], b[0], 0.35), mix(a[1], b[1], 0.35)); ctx.lineTo(mix(a[0], b[0], 0.75), mix(a[1], b[1], 0.75));   /* the band round its neck */
      ctx.lineCap = "butt"; ctx.lineWidth = 2.3 * a[2]; ctx.strokeStyle = paper; ctx.stroke(); ctx.lineCap = "round";
    }

    /* ---- The robot. ---- */
    var w = me[3], x = me[4], y = me[5], z = me[6];
    var M = [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
    function place(p) { return [me[0] + M[0] * p[0] + M[1] * p[1] + M[2] * p[2], me[1] + M[3] * p[0] + M[4] * p[1] + M[5] * p[2], me[2] + M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
    /* a point of panel `around`; for a leg also swung by its joints: turn, raise, open */
    function turned(p, around) { var c = Math.cos(around), s = Math.sin(around); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; }
    function swing(o, u, a) { var c = Math.cos(a), s = Math.sin(a), r = o[0] - u[0], h = o[2] - u[1]; return [u[0] + r * c - h * s, o[1], u[1] + r * s + h * c]; }
    function legPoint(j, link) {                                   /* link 1: thigh, 2: shank */
      return function (p) {
        if (link === 2) p = swing(p, KNEE, j[2]);
        p = swing(p, HIP, j[1]);
        var c = Math.cos(j[0]), s = Math.sin(j[0]), r = p[0] - HIP[0]; return [HIP[0] + r * c - p[1] * s, r * s + p[1] * c, p[2]];
      };
    }
    var open = 0;
    for (k = 0; k < 4; k++) open = Math.max(open, me[8 + 3 * k] + me[9 + 3 * k]);
    open = smooth(open / (14 * DEG));
    var camera = [camX * cosC + camZ * sinC, camZ * cosC - camX * sinC, camY], pieces = [];
    function facing(p, around, move) {                             /* does the shell show its outer face here? */
      var a = place(turned(move ? move(p) : p, around)), b = place(turned(move ? move([0, 0, 0]) : [0, 0, 0], around));
      return (a[0] - b[0]) * (camera[0] - a[0]) + (a[1] - b[1]) * (camera[1] - a[1]) + (a[2] - b[2]) * (camera[2] - a[2]) > 0;
    }
    function patch(shape, around, move, slot, rim) {
      function put(p) { return view(place(turned(move ? move(p) : p, around))); }
      var middle = place(turned(move ? move([0, 0, 0]) : [0, 0, 0], around)), grid = shape.grid.map(function (row) { return row.map(put); }), depth = 0, count = 0;
      grid.forEach(function (row) { row.forEach(function (v) { depth += v[3]; count++; }); });
      function cells(inside) {                                     /* the cells that show their outer or their inner face */
        var i, k, a, b, c, d, area;
        ctx.beginPath();
        for (i = 0; i + 1 < grid.length; i++) for (k = 0; k + 1 < grid[i].length; k++) {
          a = grid[i][k]; b = grid[i + 1][k]; c = grid[i + 1][k + 1]; d = grid[i][k + 1];
          area = (c[0] - a[0]) * (d[1] - b[1]) - (d[0] - b[0]) * (c[1] - a[1]);
          if (inside !== undefined && (area < 0) === inside) continue;
          ctx.moveTo(a[0], a[1]);
          if (area < 0) { ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); } else { ctx.lineTo(d[0], d[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(b[0], b[1]); }
          ctx.closePath();
        }
      }
      function trace(list, width, colour) {                        /* the outline, where the outer face is towards us */
        var q = list.map(function (p) { return place(turned(move ? move(p) : p, around)); }), i, on = false, a, v, n = q.length;
        ctx.beginPath();
        for (i = 0; i <= n; i++) {
          a = q[i % n];
          if ((a[0] - middle[0]) * (camera[0] - a[0]) + (a[1] - middle[1]) * (camera[1] - a[1]) + (a[2] - middle[2]) * (camera[2] - a[2]) > 0.05 * R * AHEAD) { v = view(a); if (on) ctx.lineTo(v[0], v[1]); else ctx.moveTo(v[0], v[1]); on = true; } else on = false;
        }
        ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke();
      }
      pieces.push({
        z: depth / count,
        halo: function () { cells(); ctx.fillStyle = ctx.strokeStyle = paper; ctx.lineWidth = 2 * halo; ctx.fill(); ctx.stroke(); },
        draw: function () {
          if (rim > 0) { cells(); ctx.strokeStyle = paper; ctx.lineWidth = 2 * gap * rim; ctx.stroke(); }
          cells(true); ctx.fillStyle = paper; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.5 * gap; ctx.stroke(); ctx.fillStyle = paper; ctx.fill();   /* seen from inside: hollow */
          cells(false); ctx.fillStyle = ctx.strokeStyle = ink; ctx.lineWidth = 0.6; ctx.fill(); ctx.stroke();
          trace(shape.edge, gap, paper);
          if (slot) { trace(SLOTS, gap * 1.2, paper); var q = view(place(turned(onBall(0, 13), around))); if (facing(onBall(0, 13), around)) { ctx.beginPath(); ctx.arc(q[0], q[1], 0.017 * q[2], 0, TAU); ctx.fillStyle = paper; ctx.fill(); } }
        }
      });
    }
    function bones(list, around, move, width, shells) {
      var q = list.map(function (p, i) { return view(place(turned(move[i](p), around))); });
      function line(extra, colour) { var i; ctx.beginPath(); for (i = 0; i < q.length; i++) ctx.lineTo(q[i][0], q[i][1]); ctx.strokeStyle = colour; ctx.lineWidth = width * q[0][2] + 2 * extra; ctx.stroke(); }
      function dot(v, r, colour) { ctx.beginPath(); ctx.arc(v[0], v[1], r * v[2], 0, TAU); ctx.fillStyle = colour; ctx.fill(); }
      pieces.push({
        z: facing(onBall(0, 18), around, move[0]) ? Math.max(shells[0].z, shells[1].z) + 0.001 : Math.min(shells[0].z, shells[1].z) - 0.001,
        halo: function () { line(halo, paper); },
        draw: function () { line(gap, paper); line(0, ink); q.forEach(function (v, i) { dot(v, i === 2 ? 0.034 : 0.052, ink); if (i < 2) dot(v, 0.018, paper); }); }
      });
    }
    patch(CAP, 0, null, false, open);
    for (k = 0; k < 4; k++) patch(SIDES, k * TAU / 4, null, k % 2 === 1, open);
    /* the legs in the order of the record: front left and right, rear left and right */
    [-45, -135, 45, 135].forEach(function (a, n) {
      var j = me.slice(7 + 3 * n, 10 + 3 * n), thigh = legPoint(j, 1), shank = legPoint(j, 2);
      patch(THIGHS, a * DEG, thigh, false, open); patch(SHANKS, a * DEG, shank, false, open);
      if (j[1] + j[2] > 8 * DEG) bones([[HIP[0], 0, HIP[1]], [KNEE[0], 0, KNEE[1]], [FOOT[0], 0, FOOT[1]]], a * DEG, [thigh, thigh, shank], 0.045, pieces.slice(-2));
    });
    var core = view(place([0, 0, 0.1]));
    pieces.push({ z: core[3], halo: function () {}, draw: function () { ctx.beginPath(); ctx.arc(core[0], core[1], 0.15 * core[2], 0, TAU); ctx.fillStyle = ink; ctx.fill(); } });
    function robot() {
      pieces.sort(function (a, b) { return b.z - a.z; });
      pieces.forEach(function (p) { p.halo(); });
      pieces.forEach(function (p) { p.draw(); });
    }

    /* ---- All of it, from the back to the front. ---- */
    ctx.save();
    ctx.lineCap = ctx.lineJoin = "round";
    var row = Math.floor((camZ + Z_FAR) / STEP), nearest = Math.ceil((camZ + Z_NEAR) / STEP);
    for (; row >= nearest; row--) dotRow(row);
    var things = [{ z: view(me)[3], draw: robot }], lap = Math.floor(t * FPS / FRAMES);
    for (i = lap - 1; i <= lap + 1; i++) if (i >= 0) for (k = 0; k < 10; k++) (function (p) { var v = view(p); if (v[3] > 0.6) things.push({ z: v[3], draw: function () { pin(p); } }); })(pinAt(t, i, k));
    things.sort(function (a, b) { return b.z - a.z; });
    things.forEach(function (o) { o.draw(); });
    ctx.restore();
  };
})();
