/* ------------------------------------------------------------------
   Flying squirrel island: the game's picture on the home page.

   The robot glides over dot hills and small seas, through one ring
   after another, seen from behind as in the game. The home page calls
   the function below for every frame. Everything in the picture follows
   from the time, and only the two colours handed over are used.
   ------------------------------------------------------------------ */
(function () {
  var TAU = Math.PI * 2;
  var STEP = 0.27, DOT = 0.078;        /* spacing and largest radius of the dots  */
  var Z_NEAR = 1.2, Z_FAR = 17;        /* depth range of the visible rows         */
  var SPEED = 1.9;                     /* flying speed, units/s                   */
  var AHEAD = 2.75;                    /* how far in front of us the robot flies  */
  var GAP = 9, RING = 1.02;            /* distance between rings, and their radius */
  var BEGIN = 3.4;                     /* the first moment: just inside a ring    */

  /* The right half of the robot, legs spread for a glide, with the measures of
     the game's robot: [forward, sideways, up]. The left half mirrors it. */
  var FRONT_LEG = [[0.3, 0.1, 0.04], [0.277, 0.37, 0.06], [0.24, 0.79, 0.09]];
  var REAR_LEG = [[-0.3, 0.1, 0.04], [-0.486, 0.3, 0.056], [-0.778, 0.607, 0.077]];
  var WING = [
    [0.45, 0, 0.02], [0.379, 0.186, 0.034], [0.317, 0.353, 0.05], [0.272, 0.528, 0.066], [0.24, 0.79, 0.09],
    [0.117, 0.745, 0.115], [-0.066, 0.686, 0.136], [-0.29, 0.635, 0.136], [-0.534, 0.606, 0.116], [-0.778, 0.607, 0.077],
    [-0.694, 0.521, 0.069], [-0.593, 0.406, 0.057], [-0.494, 0.275, 0.044], [-0.416, 0.149, 0.031], [-0.36, 0, 0.02]
  ];
  var SEAMS = [
    [[0.207, 0.05, 0.03], [0.14, 0.173, 0.074], [0.012, 0.469, 0.125], [-0.066, 0.686, 0.136]],
    [[0.029, 0.05, 0.03], [-0.035, 0.164, 0.076], [-0.178, 0.438, 0.127], [-0.29, 0.635, 0.136]],
    [[-0.166, 0.05, 0.03], [-0.226, 0.156, 0.061], [-0.386, 0.416, 0.103], [-0.534, 0.606, 0.116]]
  ];
  var TAIL = [
    [-0.42, 0.02, 0], [-0.45, 0.075, 0], [-0.52, 0.12, 0], [-0.62, 0.14, 0.01], [-0.72, 0.12, 0.015], [-0.785, 0.07, 0.02], [-0.8, 0.02, 0.02],
    [-0.8, -0.02, 0.02], [-0.785, -0.07, 0.02], [-0.72, -0.12, 0.015], [-0.62, -0.14, 0.01], [-0.52, -0.12, 0], [-0.45, -0.075, 0], [-0.42, -0.02, 0]
  ];
  var FIN = [[-0.52, 0, 0.01], [-0.66, 0, 0.17], [-0.8, 0, 0.21], [-0.8, 0, 0.02]];
  var BODY = [[-0.33, 0, 0.03], [0.4, 0, 0.03]];

  /* Height of the land above the sea. The hills never change shape. */
  function ground(x, z) {
    return Math.max(0,
      0.62 * Math.sin(0.46 * x + 1.3 * Math.sin(0.23 * z)) * Math.cos(0.31 * z + 0.5)
      + 0.34 * Math.sin(0.93 * x + 0.57 * z)
      + 0.13 * Math.sin(1.9 * x - 1.3 * z));
  }

  /* The way through the rings: how far to the side, and how high. */
  function wayX(z) { return Math.sin(0.33 * z) + 0.35 * Math.sin(0.71 * z + 1); }
  function wayY(z) { return 1.46 + 0.16 * Math.sin(0.47 * z + 2); }

  window.minigameCover = function (ctx, W, H, seconds, ink, paper) {
    var t = seconds + BEGIN;
    var here = SPEED * t, there = here + AHEAD;                    /* we, and the robot, along the way */
    var turn = (wayX(there + 0.6) - 2 * wayX(there) + wayX(there - 0.6)) / 0.36;
    var bank = Math.max(-0.6, Math.min(0.6, turn * 2.4));          /* it leans into the turn */
    var focal = H * 1.08, horizon = H * 0.15;
    var camX = wayX(there - 1.2), camY = 2.44 + 0.5 * (wayY(there - 0.8) - 1.46);
    var unit = focal / AHEAD;                                      /* size of one unit at the robot */
    var halo = Math.max(2, 0.032 * unit), gap = Math.max(0.9, 0.011 * unit);

    function sx(x, z) { return W / 2 + (x - camX) * focal / z; }
    function sy(y, z) { return horizon + (camY - y) * focal / z; }

    /* One row of dots. The land below its outline is painted over first, so
       a hill hides what lies behind it. */
    function dotRow(row) {
      var z = row * STEP - here, k = focal / z, span = W * 0.56 / k + STEP;
      var first = Math.floor((camX - span) / STEP), last = Math.ceil((camX + span) / STEP);
      var dots = [], i, x, h, r, px, py, below;

      ctx.beginPath();
      ctx.moveTo(sx((first - 1) * STEP, z), H * 1.3);
      for (i = first; i <= last; i++) {
        x = (i + (row % 2 ? 0.5 : 0)) * STEP;                      /* every other row is offset */
        h = ground(x, row * STEP);
        px = sx(x, z); py = sy(h, z);
        ctx.lineTo(px, py);
        r = h > 0 ? 0.42 + 0.58 * Math.min(1, h / 0.65)            /* bigger with height */
                  : 0.19 + 0.05 * Math.sin(1.7 * x + 1.1 * row * STEP + 1.6 * t);   /* small waves */
        r *= DOT * k * Math.min(1, (Z_FAR - z) / 4);
        below = sy(ground(x, (row - 1) * STEP), z - STEP) - py;    /* room before the next row */
        r = Math.min(r, Math.max(0.09 * r + 0.4, 0.62 * below));
        if (r >= 0.3 && py < H * 1.1 + r) dots.push(px, py, r);
      }
      ctx.lineTo(sx((last + 1) * STEP, z), H * 1.3);
      ctx.fillStyle = paper; ctx.fill();

      ctx.beginPath();
      for (i = 0; i < dots.length; i += 3) {
        ctx.moveTo(dots[i] + dots[i + 2], dots[i + 1]);
        ctx.arc(dots[i], dots[i + 1], dots[i + 2], 0, TAU);
      }
      ctx.fillStyle = ink; ctx.fill();
    }

    function ring(n) {
      var z = n * GAP - here, k = focal / z;
      var width = 0.105 * k * Math.min(1, (Z_FAR - z) / 2, 0.35 + z / 3);
      if (width < 0.4) return;
      ctx.beginPath();
      ctx.arc(sx(wayX(n * GAP), z), sy(wayY(n * GAP), z), RING * k, 0, TAU);
      ctx.strokeStyle = paper; ctx.lineWidth = width + 2 * halo * Math.min(1, AHEAD / z + 0.25); ctx.stroke();
      ctx.strokeStyle = ink; ctx.lineWidth = width; ctx.stroke();
    }

    /* A point of the robot on the screen, and the size of one unit there.
       `side` is 1 for the right half and -1 for the left. */
    var yaw = Math.atan((wayX(there + 0.3) - wayX(there - 0.3)) / 0.6);
    var pitch = 0.22 + Math.atan((wayY(there + 0.3) - wayY(there - 0.3)) / 0.6);
    var cosB = Math.cos(bank), sinB = Math.sin(bank), cosP = Math.cos(pitch), sinP = Math.sin(pitch), cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    var beat = 0.08 * Math.sin(2.1 * t);                           /* the wing tips rise and fall a little */
    function point(p, side) {
      var f = p[0] + 0.12, s = p[1] * side, u = p[2] + beat * p[1] * p[1];
      var s1 = s * cosB + u * sinB, u1 = u * cosB - s * sinB;
      var f1 = f * cosP - u1 * sinP, u2 = f * sinP + u1 * cosP;
      var z = AHEAD + f1 * cosY - s1 * sinY;
      return [sx(wayX(there) + f1 * sinY + s1 * cosY, z), sy(wayY(there) + u2, z), focal / z];
    }
    function trace(list, side) {
      var i, p;
      ctx.beginPath();
      for (i = 0; i < list.length; i++) { p = point(list[i], side); ctx.lineTo(p[0], p[1]); }
    }
    function area(list, side, extra, colour) {
      trace(list, side); ctx.closePath();
      ctx.fillStyle = colour; ctx.fill();
      if (extra) { ctx.strokeStyle = colour; ctx.lineWidth = 2 * extra; ctx.stroke(); }
    }
    function line(list, side, width, colour) {
      trace(list, side);
      ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke();
    }
    function disc(p, side, radius, colour) {
      var q = point(p, side);
      ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(q[0], q[1], radius * q[2], 0, TAU); ctx.fill();
    }

    function robot() {
      var sides = [-1, 1], legs = [FRONT_LEG, REAR_LEG], limb = 0.045 * unit, trunk = 0.13 * unit, round = 0.05 * unit;

      /* the outline in the background colour, so it stands clear of the dots */
      sides.forEach(function (s) {
        area(WING, s, halo, paper);
        legs.forEach(function (l) { line(l, s, limb + 2 * halo, paper); });
      });
      area(TAIL, 1, round + halo, paper);
      area(FIN, 1, halo, paper);
      line(BODY, 1, trunk + 2 * halo, paper);

      /* wings, tail, seams, legs, body, joints, fin */
      sides.forEach(function (s) { area(WING, s, 0, ink); });
      area(TAIL, 1, round + gap, paper);
      area(TAIL, 1, round, ink);
      sides.forEach(function (s) {
        SEAMS.forEach(function (l) { line(l, s, 1.2 * gap, paper); });
        legs.forEach(function (l) { line(l, s, limb + 2 * gap, paper); line(l, s, limb, ink); });
      });
      line(BODY, 1, trunk + 2 * gap, paper);
      line(BODY, 1, trunk, ink);
      sides.forEach(function (s) {
        legs.forEach(function (l) {
          disc(l[0], s, 0.05, ink); disc(l[0], s, 0.018, paper);   /* hip */
          disc(l[1], s, 0.042, ink); disc(l[1], s, 0.015, paper);  /* knee */
        });
      });
      area(FIN, 1, gap, paper);
      area(FIN, 1, 0, ink);
      disc([0.41, 0, 0.08], 1, 0.02, paper);                       /* sensor */
    }

    ctx.save();
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.translate(W / 2, H / 2); ctx.rotate(bank * 0.1); ctx.translate(-W / 2, -H / 2);   /* we lean a little too */

    var row = Math.floor((here + Z_FAR) / STEP), nearest = Math.ceil((here + Z_NEAR) / STEP);
    var n = Math.floor((here + Z_FAR) / GAP), next = Math.ceil(there / GAP);
    for (; row >= nearest; row--) dotRow(row);
    for (; n >= next; n--) ring(n);                                /* rings still to come */
    robot();
    for (; n * GAP - here > 0.35; n--) ring(n);                    /* the one just passed */
    ctx.restore();
  };
})();
