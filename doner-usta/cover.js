/* ------------------------------------------------------------------
   Döner usta: the picture on the home page.

   The humanoid shaves a turning döner made of dots, tips the slices onto
   a flatbread, and the bread rolls itself up, seen from the same side as
   in the game. The home page calls the function below for every frame.
   Everything in the picture follows from the time, and only the two
   colours handed over are used.

   Lengths are metres, z is up, the robot faces -y. Its outline points are
   the outermost points of the real parts, in millimetres.
   ------------------------------------------------------------------ */
(function () {
  var SHAPE = {
    pelvis: [-83,-6,50, -126,-6,18, -134,-6,5, -139,-6,-16, -139,-6,-37, -123,-6,-70, -93,-6,-92, -44,-6,-101, 106,-6,-85, 114,-6,-79, 140,-6,-28, 135,-6,3, 114,-6,31, 71,-6,55, -126,38,-67, -40,83,55, -77,65,51, -119,78,16, -137,67,-12, -122,85,-30, -130,74,-48, -93,76,-86, -39,87,-86, 41,68,-100, 109,74,-77, 121,82,-48, 133,59,-52, 134,76,-18, 111,79,23, 100,63,41, 67,91,32],
    chest: [108,-144,290, 104,-158,290, 106,-173,255, 94,-167,290, 97,-178,270, 80,-189,240, 43,-178,287, -89,-185,257, -99,-178,221, -93,-168,290, -104,-164,283, -107,-170,250, -108,-146,290, 101,-160,180, 71,-109,43, -32,-133,56, -107,33,290, -101,42,290, -77,53,290, 100,43,290, 107,32,290, 86,-38,0, -86,-38,0, -88,-14,0, 80,24,0, 68,46,0, -80,26,0, 31,71,0, -28,72,0, -6,75,0, -52,60,0, -103,53,171, -92,67,247, 71,68,267, 94,68,225, 106,46,275, 106,11,97],
    cap: [53,69,135, -64,59,135, -86,-17,135, 9,-87,135, 79,-59,142, -48,-93,148, 48,-98,152, -34,97,145, 102,37,151, 108,-24,155, -14,-111,159, 80,-80,162, 36,-107,165, 32,104,153, 82,76,158, -64,90,155, -6,112,159, 112,12,163, 56,98,166, 105,-42,169, -36,-106,173, 57,-93,180, 107,-11,182, -43,104,169, 100,49,174, 16,109,178, 2,-99,194, 78,-49,201, 72,68,194, -20,86,205, -36,-71,211, 62,17,219, 16,-34,228, -102,33,150, -96,-55,155, -112,1,160, -72,-87,162, -91,66,163, -108,-31,169, -107,31,174, -81,-72,181, -72,75,188, -95,-18,197, -51,22,223],
    head: [64,-13,36, 68,-17,-18, 62,-43,-10, 45,-38,52, 49,-60,-16, 13,-20,72, 40,-67,20, 23,-74,-15, 3,-70,35, -13,-76,-15, -24,-75,14, -27,-45,58, -47,-61,-16, -52,-51,29, -60,-45,-17, -64,-39,-10, -55,-6,52, -68,3,-19, -31,7,69, -66,23,18, -55,45,-21, -46,46,38, -36,61,-22, -33,67,2, -13,49,54, -5,69,-22, 13,70,18, 24,66,-22, 39,62,-13, 39,47,45, 50,51,-22, 62,39,10, 66,20,-20, 39,8,65],
    top: [-55,-54,38, -55,-38,54, -45,-91,-163, 61,-89,-162, -45,58,-163, 78,-81,-162, 83,-72,-162, 76,57,-163, 84,46,-163, 71,-73,-3, 45,-70,21, 72,-47,37, 53,-28,51, 76,-19,42, 70,1,49, 70,42,28, 77,49,-17, -96,84,-15, -97,84,8, -87,84,32, -70,84,46, -57,84,51, 3,84,40, -86,24,38],
    thigh: [-55,-54,-154, -45,-80,-2, 35,-81,-2, 67,-77,-2, -45,69,-2, 72,69,-2, 79,-68,-2, 84,-59,-2, 82,62,-2, -45,1,-195, -45,-15,-193, -45,44,-181, -45,64,-162, -45,70,-141, -45,-54,-174, -45,-68,-156, 69,68,-141, 71,43,-174, 78,22,-174, 45,18,-192, 68,-9,-189, 72,-50,-167, 61,-73,-137, 79,-63,-118],
    shank: [-62,6,34, -62,24,25, -46,-28,19, -46,-15,31, -46,-5,34, -46,5,34, -46,26,23, 46,24,-325, 46,-62,-275, 46,65,-144, 46,-12,-91, 43,63,-280, 44,40,-319, 34,17,-332, 43,-10,-331, 45,-46,-313, 41,-63,-284, 43,-65,-139, 38,66,-133, -21,36,-324, -21,3,-334, -21,-17,-332, -21,-45,-318, -21,-55,-308, -21,55,-307, -21,74,-212, -21,-74,-193, -66,-20,27, -68,-7,30, -68,28,16, -68,-28,15, -68,-34,-68],
    foot: [-24,-7,27, -24,4,28, -24,23,15, -29,-136,-196, 50,-142,-191, -40,-144,-185, 50,-153,-181, 44,-158,-176, -34,-159,-170, 50,-158,-163, -38,-155,-158, 31,-158,-153, 50,-144,-143, 50,-130,-137, 45,74,-162, -36,72,-171, 49,70,-177, -17,67,-185, -38,60,-187, 48,46,-196, -44,-2,-196, -51,-22,21, -52,22,17],
    shoulder: [0,-24,-16, 0,-23,18, 0,-12,26, 15,-19,-22, 15,-29,0, 15,-9,28, 1,45,36, 13,56,36, 6,52,-36, 93,36,10, 93,36,-10, 88,56,19, 95,56,3, 72,56,-28],
    upper: [44,46,38, -50,7,-150, -31,-70,-149, -46,66,-149, -46,-66,-149, 54,-68,-149, 68,-60,-149, 72,-47,-149, -26,71,-149, 67,59,-149, 72,46,-149, 51,69,-149, 60,65,-149, 62,-61,12, 52,-56,32, 68,-43,15, 46,26,42, 72,43,-37, -41,-67,-53, -44,-59,14, 10,-64,41, -17,-59,41, 3,-53,48, -37,-46,33, -18,24,46, -46,34,9, -36,34,29, -11,34,46],
    elbow: [-45,47,-130, 7,-49,9, -34,-70,-1, 32,-70,-1, 64,-64,-1, 73,-44,-1, -34,70,-1, 68,57,-1, 47,69,-1, 55,60,-111, 56,37,-148, 62,16,-151, 40,17,-162, 56,-5,-160, 56,-44,-141, 46,-62,-117, 66,-54,-77, -34,69,-61, -34,57,-132, -34,35,-154, -34,-1,-165, -34,-12,-164, -34,-45,-147, -34,-57,-132],
    fore: [-48,-27,9, -48,25,13, -48,-17,22, -48,-2,28, -36,-25,13, -36,-17,22, -36,-7,27, -36,5,28, -60,-19,-129, -63,1,-129, 10,62,-96, 42,45,-94, 62,-5,-96, 33,-54,-98, -50,38,-129, -24,58,-129, -2,63,-129, 29,56,-129, 47,42,-129, 55,31,-129, 62,8,-129, 58,-24,-129, 46,-43,-129, 18,-60,-129, -2,-63,-129, -19,-60,-129, -39,-49,-129, -62,14,-99],
    palm: [63,40,-68, -76,43,-37, 76,-43,-54, -4,-48,7, 76,-43,-37, -76,43,-54, 76,25,-11, 76,12,-4, -76,-12,-4, -76,-25,-11, -56,-19,-92, 56,-37,-78, -56,-47,-60, 56,4,-95, -56,14,-93, -56,23,-90, 56,39,-77, 56,49,-43, -56,40,-17],
    finger: [77,6,-116, 70,-17,13, 70,6,21, 70,19,10, 77,20,-103, 77,28,-62, 77,-8,20, 77,-21,-2, -30,1,-116, -30,1,-52, -30,26,-90]
  };
  /* Light lines on the shells: loops in one plane, as [across, along] pairs. */
  var LIGHT = {
    top: [0.017, [-0.066, 0.022, -0.082, -0.041, -0.089, -0.147]],
    thigh: [0.017, [-0.078, -0.009, -0.078, -0.08, -0.07, -0.144, -0.05, -0.174]],
    shank: [0.017, [-0.056, -0.118, -0.072, -0.197, -0.067, -0.257, -0.052, -0.303]],
    upper: [0.013, [-0.05, 0.043, -0.066, 0.005, -0.068, -0.147]],
    elbow: [0.013, [-0.068, -0.018, -0.064, -0.102, -0.052, -0.134]]
  };
  var CHEST_LIGHT = [-0.106, -0.142, -0.08, -0.176, -0.02, -0.185, 0.05, -0.183, 0.092, -0.171, 0.106, -0.138, 0.106, -0.05];

  var TAU = Math.PI * 2, DEG = Math.PI / 180;
  var SPIT = [-0.495, -0.535], LOW = 0.6, HIGH = 1.115;             /* the meat, from bottom to top  */
  var FACE = 18.9 * DEG;                                           /* the side that is being cut    */
  var ACROSS = [Math.sin(FACE), -Math.cos(FACE), 0], OUT = [Math.cos(FACE), Math.sin(FACE), 0];
  var CUT = 5.2, CYCLE = 9.4;                                      /* seconds: one cut, one round   */
  var BEGIN = 2.95;                                                /* the first moment, mid-cut     */
  var BREAD = [-0.13, -0.71, 0.516], TRAY = [0.085, -0.545, 0.5];
  var ROWS = 29, ROUND = 46;                                       /* dots on the meat              */

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * v * (v * (v * 6 - 15) + 10); }
  function mix(a, b, u) { return a + (b - a) * u; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(a, b, k) { return [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function noise(i, j) { var v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); }

  /* A frame is an origin and three axes: [o, x, y, z]. */
  function at(f, x, y, z) { return add(add(add(f[0], f[1], x), f[2], y), f[3], z); }
  function turnX(f, o, angle) {
    var c = Math.cos(angle), s = Math.sin(angle), n = [0, 0, 0];
    return [o, f[1], add(add(n, f[2], c), f[3], s), add(add(n, f[3], c), f[2], -s)];
  }
  function turnZ(f, o, angle) {
    var c = Math.cos(angle), s = Math.sin(angle), n = [0, 0, 0];
    return [o, add(add(n, f[1], c), f[2], s), add(add(n, f[2], c), f[1], -s), f[3]];
  }
  function moved(f, o) { return [o, f[1], f[2], f[3]]; }

  /* How far the meat stands out, by height. */
  function belly(z) {
    var u = (z - LOW) / (HIGH - LOW);
    return (0.107 + 0.029 * ease(u / 0.74)) * (1 - 0.16 * ease((u - 0.86) / 0.14));
  }

  /* What happens in one round, by its own clock: the knife goes down, pulls
     back and rises while the pan is emptied, then comes in again. */
  function moment(t) {
    var p = ((t % CYCLE) + CYCLE) % CYCLE, m = { p: p };
    var on = ease(p / 0.5) * (1 - ease((p - CUT + 0.45) / 0.45)), x = clamp(p / 0.5);
    var sawn = p < 0.5 ? 0.5 * Math.pow(x, 4) * (x * x - 3 * x + 2.5) : p - 0.25;
    m.down = p < CUT ? p / CUT : 1 - ease((p - CUT - 0.35) / 1.7);
    m.off = 0.055 * (p < CUT ? 0 : ease((p - CUT) / 0.35) * (1 - ease((p - CYCLE + 0.45) / 0.45)));
    m.slide = mix(0.13, 0.25 + 0.125 * Math.sin(TAU * 0.95 * sawn - Math.PI / 2), on);
    m.away = ease((p - 5.9) / 1.15) * (1 - ease((p - 7.9) / 1.05));  /* the pan, on its way to the bread */
    m.tip = ease((p - 6.95) / 0.5) * (1 - ease((p - 7.85) / 0.5));
    m.glance = ease((p - 7.75) / 0.4) * (1 - ease((p - 8.9) / 0.45)); /* a look at us                     */
    m.height = mix(1.05, 0.71, m.down);
    return m;
  }

  /* When, in a round, each slice comes off the blade. */
  var TORN = [1.45, 3.05, 4.6];

  window.minigameCover = function (ctx, W, H, seconds, ink, paper) {
    var t = seconds + BEGIN, m = moment(t);
    var tall = Math.max(1.17, 1.48 * H / W);                          /* metres from top to bottom */
    var side = (60 + 5 * Math.sin(0.21 * seconds)) * DEG, lift = 0.15, far = 4.1;
    var middle = [-0.3, -0.36, 1.485 - tall / 2];
    var right = [Math.cos(side), Math.sin(side), 0];
    var toUs = [Math.sin(side) * Math.cos(lift), -Math.cos(side) * Math.cos(lift), Math.sin(lift)];
    var up = cross(toUs, right), unitSize = H / tall;
    var halo = Math.max(2, 0.011 * unitSize), gap = Math.max(0.8, 0.0045 * unitSize);

    /* A point on the screen, and the size of one metre there. */
    function see(p) {
      var d = add(p, middle, -1), k = unitSize * far / (far - dot(d, toUs));
      return [W * 0.5 + dot(d, right) * k, H * 0.5 - dot(d, up) * k, k];
    }
    function path(points, closed) {
      ctx.beginPath();
      points.forEach(function (p, i) { var q = see(p); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
      if (closed) ctx.closePath();
    }
    function line(points, width, colour) { path(points); ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke(); }
    function area(points, colour, grow) {
      path(points, true); ctx.fillStyle = colour; ctx.fill();
      if (grow) { ctx.strokeStyle = colour; ctx.lineWidth = 2 * grow; ctx.stroke(); }
    }
    function disc(p, radius, colour) {
      var q = see(p); ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(0.1, radius * q[2]), 0, TAU); ctx.fillStyle = colour; ctx.fill();
    }
    function circle(centre, a, b, radius, from, to) {                /* a circle spanned by two directions */
      var list = [], i, w;
      for (i = 0; i <= 30; i++) { w = mix(from || 0, to === undefined ? TAU : to, i / 30); list.push(add(add(centre, a, radius * Math.cos(w)), b, radius * Math.sin(w))); }
      return list;
    }
    function level(x, y, z, radius) { return circle([x, y, z], [1, 0, 0], [0, 1, 0], radius); }

    /* The outline of a part: the outermost of its points as we see them. */
    function outline(name, f, mirror, flip) {
      var a = SHAPE[name], q = [], i, k, low = [], high = [];
      function left(h, p) { var o = h[h.length - 2], n = h[h.length - 1]; return (n[0] - o[0]) * (p[1] - o[1]) - (n[1] - o[1]) * (p[0] - o[0]) > 0; }
      for (i = 0; i < a.length; i += 3) q.push(see(at(f, mirror * a[i] / 1000, (flip ? -1 : 1) * a[i + 1] / 1000, a[i + 2] / 1000)));
      q.sort(function (b, c) { return b[0] - c[0] || b[1] - c[1]; });
      for (k = 0; k < q.length; k++) { while (low.length > 1 && !left(low, q[k])) low.pop(); low.push(q[k]); }
      for (k = q.length - 1; k >= 0; k--) { while (high.length > 1 && !left(high, q[k])) high.pop(); high.push(q[k]); }
      return low.slice(0, -1).concat(high.slice(0, -1));
    }
    function trace(points) { ctx.beginPath(); points.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath(); }

    /* Parts that belong together: first one outline in the background colour
       round all of them, then each part with a thin gap to the next. */
    function parts(list) {
      list = list.map(function (l) { return outline(l[0], l[1], l[2] || 1, l[3]); });
      ctx.strokeStyle = paper; ctx.lineWidth = 2 * halo + 0.012 * unitSize;
      list.forEach(function (l) { trace(l); ctx.stroke(); });
      list.forEach(function (l) {
        trace(l);
        ctx.strokeStyle = paper; ctx.lineWidth = 2 * gap + 0.012 * unitSize; ctx.stroke();
        ctx.strokeStyle = ctx.fillStyle = ink; ctx.lineWidth = 0.012 * unitSize; ctx.stroke(); ctx.fill();
      });
    }
    function light(name, f, mirror) {
      var l = LIGHT[name], list = [], i;
      for (i = 0; i < l[1].length; i += 2) list.push(at(f, mirror * l[0], l[1][i], l[1][i + 1]));
      line(list, 1.7 * gap, paper);
    }
    function joint(p, radius) { disc(p, radius, ink); disc(p, radius * 0.62, paper); disc(p, radius * 0.4, ink); }

    /* ------------------------------------------------ body and legs -- */
    var down = m.down, lean = mix(1.2, 21.8, down) * DEG, hipY = 0.017 + 0.02 * down, hipZ = mix(0.655, 0.526, down);
    var world = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]], base = turnX(world, [0, 0, 0], lean);
    base = moved(base, add([0, hipY, hipZ], base[3], -0.676));
    var pelvis = moved(base, at(base, 0, 0.086, 0.7)), chest = moved(base, at(pelvis, 0, 0, 0.057));

    function leg(s) {
      var A = Math.sqrt(0.011 * 0.011 + 0.28 * 0.28), D = Math.atan2(0.011, 0.28), B = 0.2;
      var dy = -0.011 - hipY, dz = 0.196 - hipZ, r = Math.min(Math.sqrt(dy * dy + dz * dz), A + B - 1e-5), g = Math.atan2(dy, -dz);
      var thigh = g - Math.acos((A * A + r * r - B * B) / (2 * A * r)) + D, shin = g + Math.acos((B * B + r * r - A * A) / (2 * B * r));
      var top = turnX(world, at(pelvis, s * 0.072, -0.086, -0.024), thigh), low = moved(top, at(top, 0, -0.011, -0.164));
      var shank = turnX(world, at(low, 0, 0, -0.116), shin), foot = moved(world, at(shank, 0, 0, -0.2)), axle = at(shank, s * 0.1, 0, -0.286);
      parts([["foot", foot, s], ["shank", shank, s], ["thigh", low, s], ["top", top, s]]);
      if (s > 0) { light("shank", shank, s); light("thigh", low, s); light("top", top, s); }
      area(circle(axle, world[2], world[3], 0.1), paper, halo);
      area(circle(axle, world[2], world[3], 0.1), ink); line(circle(axle, world[2], world[3], 0.076), 2 * gap, paper);
    }

    /* ---------------------------------------------------------- arms -- */
    /* From the thing in the hand back to the shoulder: the forearm stands
       square to the bar that the fingers hold, which leaves two elbows. */
    function arm(s, bar, x, z) {
      var root = at(chest, s * 0.176, -0.086, 0.239), knuckle = add(bar, z, 0.084), v = add(knuckle, root, -1);
      var a = unit(cross(x, [0.3, 0.4, 0.87])), b = cross(x, a), p = dot(v, a), q = dot(v, b), UP = 0.25, LOWER = 0.176;
      var w = Math.atan2(q, p) + s * -1 * Math.acos(Math.max(-1, Math.min(1, (UP * UP - dot(v, v) - LOWER * LOWER) / (2 * LOWER * Math.sqrt(p * p + q * q)))));
      var elbow = add(add(knuckle, a, LOWER * Math.cos(w)), b, LOWER * Math.sin(w));
      var zu = unit(add(root, elbow, -1)), zf = unit(add(elbow, knuckle, -1)), hinge = unit(cross(zf, zu)), yt = unit(cross(zu, chest[1]));
      var top = [root, cross(yt, zu), yt, zu], low = [at(top, 0, 0, -0.151), hinge, cross(zu, hinge), zu];
      var fore = [elbow, hinge, cross(zf, hinge), zf], palm = [at(fore, 0, 0, -0.13), x, cross(zf, x), zf], finger = [knuckle, x, cross(z, x), z];
      return { top: top, low: low, fore: fore, palm: palm, finger: finger, shoulder: moved(chest, at(chest, s * 0.11, -0.086, 0.239)) };
    }
    function drawArm(a, s) {
      parts([["shoulder", a.shoulder, s], ["upper", a.top, s], ["elbow", a.low, s], ["fore", a.fore, s], ["palm", a.palm, s]]);
      light("upper", a.top, s); light("elbow", a.low, s);
      joint(at(a.low, s * -0.06, -0.033, -0.099), 0.03);
    }

    /* ----------------------------------------------- knife and pan -- */
    var blade = m.height, reach = belly(blade) + m.off - 0.002;
    var edge = [SPIT[0] + OUT[0] * reach, SPIT[1] + OUT[1] * reach, blade];
    var grip = add(add(edge, ACROSS, -(0.095 + m.slide)), world[3], 0.024);
    var hold = arm(-1, grip, ACROSS, add([0, 0, -0.927], OUT, 0.375));

    var low = Math.max(0.605, blade - 0.14), room = 0.268 - 0.026 * down;
    var dish = [mix(SPIT[0] + OUT[0] * room, -0.005, m.away), mix(SPIT[1] + OUT[1] * room, -0.56, m.away), mix(low, 0.715, m.away) + 0.05 * Math.sin(Math.PI * m.away)];
    var yaw = mix(-152.8, -121, m.away) * DEG, ahead = [Math.cos(yaw), Math.sin(yaw), 0], tilt = 62 * DEG * m.tip;
    var panX = cross(ahead, world[3]), panZ = add(add([0, 0, 0], world[3], Math.cos(tilt)), ahead, Math.sin(tilt)), panY = cross(panZ, panX);
    var bar = add(add(dish, panY, -0.27), panZ, -0.02);
    var carry = arm(1, bar, panX, add(add([0, 0, 0], panZ, -0.122), panY, -0.9925));

    function knife() {
      var a = add(edge, ACROSS, -m.slide), list = [], back = add(a, world[3], 0.045), i, w;
      list.push(a, add(a, ACROSS, 0.497));
      for (i = 0; i <= 8; i++) { w = Math.PI * i / 8; list.push(add(add(add(a, ACROSS, 0.4975 + 0.0225 * Math.sin(w)), world[3], 0.0225), world[3], -0.0225 * Math.cos(w))); }
      list.push(add(back, ACROSS, 0.497), back);
      area(list, paper, 1.5 * halo); area(list, ink, 0.55 * halo); area(list, paper);
      line([add(add(a, ACROSS, 0.03), world[3], 0.0095), add(add(a, ACROSS, 0.5), world[3], 0.0095)], 0.8 * gap, ink);   /* the ground edge */
      line([add(grip, ACROSS, -0.1), add(grip, ACROSS, 0.085)], 0.03 * unitSize + 2 * gap, paper);
      line([add(grip, ACROSS, -0.1), add(grip, ACROSS, 0.085)], 0.03 * unitSize, ink);
    }
    function pan() {
      var rim = circle(add(dish, panZ, 0.0124), panX, panY, 0.124), foot = circle(add(dish, panZ, -0.0066), panX, panY, 0.088);
      line([add(add(dish, panY, -0.09), panZ, -0.006), bar], 0.013 * unitSize + 2 * halo, paper);
      line([add(add(dish, panY, -0.09), panZ, -0.006), bar], 0.013 * unitSize, ink);
      area(foot, ink, 0.5 * halo); area(rim, paper, 1.6 * halo); area(rim, ink, 0.6 * halo); area(rim, paper);
      line(foot, 1.2 * gap, ink);
    }

    /* ---------------------------------------------------- the meat -- */
    /* A dot is small where the blade has just been, and grows again as that
       spot browns. The spit turns slowly all the time. */
    function meat() {
      var turn = 0.075, half = 0.5 * (HIGH - LOW), list = [], i, j, z, r, w, n, face, q, fresh, k, when, a, size;
      for (i = 0; i <= 14; i++) { z = mix(LOW, HIGH, i / 14); list.push(add(add([SPIT[0], SPIT[1], z], right, belly(z)), up, 0)); }
      for (i = 14; i >= 0; i--) { z = mix(LOW, HIGH, i / 14); list.push(add([SPIT[0], SPIT[1], z], right, -belly(z))); }
      area(list, paper, halo);
      ctx.fillStyle = ink; ctx.beginPath();
      for (j = 0; j < ROWS; j++) {
        z = mix(LOW + 0.008, HIGH - 0.008, j / (ROWS - 1)); r = belly(z);
        for (i = 0; i < ROUND; i++) {
          w = (i + (j % 2) / 2) / ROUND * TAU; a = w + turn * t;
          n = [Math.cos(a), Math.sin(a)]; face = n[0] * toUs[0] + n[1] * toUs[1];
          if (face < 0.05) continue;
          fresh = 0;
          for (k = 0; k < 5; k++) {                                  /* the last few cuts */
            when = (Math.floor(t / CYCLE) - k) * CYCLE + (1.05 - z) / 0.34 * CUT;
            if (when > t || z > 1.09 || z < 0.7) continue;
            q = w + turn * when - FACE; q = Math.atan2(Math.sin(q), Math.cos(q));
            fresh = Math.max(fresh, clamp(1.5 - Math.abs(q) * 3.2) * Math.exp(-(t - when) / 16));
          }
          size = 0.0092 * (0.72 + 0.4 * noise(i, j)) * (1 - 0.62 * fresh) * Math.pow(face, 0.35);
          q = see([SPIT[0] + n[0] * r, SPIT[1] + n[1] * r, z + 0.0035 * Math.sin(3 * w + 1.7 * j)]);
          ctx.moveTo(q[0] + size * q[2], q[1]); ctx.arc(q[0], q[1], size * q[2], 0, TAU);
        }
      }
      ctx.fill();
      /* fat, tomato and peppers on top */
      var top = [SPIT[0], SPIT[1], HIGH + 0.012];
      line([[SPIT[0], SPIT[1], 1.19], [SPIT[0], SPIT[1], 1.262]], 0.011 * unitSize, ink);
      area(level(top[0], top[1], top[2], 0.098), paper, halo); area(level(top[0], top[1], top[2], 0.098), ink);
      disc([SPIT[0], SPIT[1], 1.163], 0.036 + halo / unitSize, paper); disc([SPIT[0], SPIT[1], 1.163], 0.036, ink);
      disc(add([SPIT[0], SPIT[1], 1.176], right, -0.013), 0.007, paper);
      [-1, 1].forEach(function (s) { line([[SPIT[0], SPIT[1], 1.2], add([SPIT[0], SPIT[1], 1.208], right, s * 0.03), add([SPIT[0], SPIT[1], 1.2], right, s * 0.062), add([SPIT[0], SPIT[1], 1.182], right, s * 0.09)], 0.013 * unitSize, ink); });
    }

    /* The burner behind the meat: four panels of glowing dots. */
    function burner() {
      var back = [-OUT[0], -OUT[1], 0], beside = [-back[1], back[0], 0];
      function spot(x, y, z) { return add(add([SPIT[0], SPIT[1], z], back, x), beside, y); }
      var front = [spot(0.225, -0.18, 0.555), spot(0.225, 0.18, 0.555), spot(0.225, 0.18, 1.215), spot(0.225, -0.18, 1.215)];
      var flank = [spot(0.225, 0.18, 0.555), spot(0.275, 0.18, 0.555), spot(0.275, 0.18, 1.215), spot(0.225, 0.18, 1.215)];
      var i, x, y, z, q, k;
      area(flank, paper, halo); area(front, paper, halo); area(flank, ink); area(front, ink);
      line([spot(0.2, 0, 1.262), [SPIT[0], SPIT[1], 1.262]], 0.016 * unitSize, ink); line([spot(0.25, 0, 1.2), spot(0.25, 0, 1.27)], 0.026 * unitSize, ink);
      for (i = 0; i < 4; i++) {
        z = 0.655 + 0.153 * i;
        area([spot(0.223, -0.136, z - 0.058), spot(0.223, 0.136, z - 0.058), spot(0.223, 0.136, z + 0.058), spot(0.223, -0.136, z + 0.058)], paper);
        ctx.fillStyle = ink; ctx.beginPath();
        for (x = 0; x < 9; x++) for (y = 0; y < 4; y++) {
          q = see(spot(0.223, -0.12 + 0.03 * x, z - 0.042 + 0.028 * y));
          k = q[2] * 0.0085 * (0.75 + 0.35 * Math.sin(3.1 * t + 1.9 * x + 2.7 * i) * Math.sin(2.3 * t + 2.2 * y + i));
          ctx.moveTo(q[0] + k, q[1]); ctx.arc(q[0], q[1], k, 0, TAU);
        }
        ctx.fill();
      }
    }

    /* ------------------------------------------------- the counter -- */
    function counter() {
      var x0 = -0.855, x1 = 0.205, y0 = -0.98, y1 = -0.42, z = 0.5, i, x;
      area([[x1, y0, z - 0.03], [x1, y1, z - 0.03], [x1, y1, 0], [x1, y0, 0]], paper, halo); area([[x0, y0, z - 0.03], [x1, y0, z - 0.03], [x1, y0, 0], [x0, y0, 0]], paper, halo);
      area([[x1 - 0.04, y0 + 0.04, z - 0.026], [x1 - 0.04, y1 - 0.04, z - 0.026], [x1 - 0.04, y1 - 0.04, 0.05], [x1 - 0.04, y0 + 0.04, 0.05]], ink);
      area([[x0 + 0.04, y0 + 0.04, z - 0.026], [x1 - 0.04, y0 + 0.04, z - 0.026], [x1 - 0.04, y0 + 0.04, 0.05], [x0 + 0.04, y0 + 0.04, 0.05]], ink);
      for (i = 0; i <= 9; i++) { x = y0 + 0.04 + 0.48 * i / 9; line([[x1 - 0.04, x, z - 0.05], [x1 - 0.04, x, 0.05]], 1.6 * gap, paper); }
      for (i = 0; i < 19; i++) { x = x0 + 0.04 + 0.98 * i / 19; line([[x, y0 + 0.04, z - 0.05], [x, y0 + 0.04, 0.05]], 1.6 * gap, paper); }
      area([[x0, y0, z - 0.026], [x1, y0, z - 0.026], [x1, y1, z - 0.026], [x0, y1, z - 0.026]], ink, halo * 0.6);
      area([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], ink, halo * 0.6); area([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], paper);
      /* the foot of the grill, and its drip tray */
      var back = [-OUT[0], -OUT[1], 0], beside = [-back[1], back[0], 0];
      function spot(a, b, h) { return add(add([SPIT[0], SPIT[1], h], back, a), beside, b); }
      area([spot(-0.155, -0.15, 0.5), spot(-0.155, 0.15, 0.5), spot(-0.155, 0.15, 0.561), spot(-0.155, -0.15, 0.561)], ink);
      area([spot(-0.155, 0.15, 0.5), spot(0.155, 0.15, 0.5), spot(0.155, 0.15, 0.561), spot(-0.155, 0.15, 0.561)], ink);
      area([spot(-0.155, -0.15, 0.561), spot(-0.155, 0.15, 0.561), spot(0.155, 0.15, 0.561), spot(0.155, -0.15, 0.561)], ink);
      area(level(SPIT[0], SPIT[1], 0.584, 0.198), paper, halo); area(level(SPIT[0], SPIT[1], 0.584, 0.198), ink); area(level(SPIT[0], SPIT[1], 0.584, 0.184), paper);
    }

    /* ----------------------------------------- bread, wraps, slices -- */
    var SX = right, SY = unit(cross(world[3], right));               /* along the wrap, and away from us */
    function wrap(c, size) {
      var a = add(c, SX, -0.074 * size), b = add(c, SX, 0.074 * size), wide = 0.045 * size * unitSize, end = add(c, SX, 0.079 * size);
      if (size < 0.05) return;
      line([a, b], wide + 1.6 * halo, paper); line([a, b], wide, ink); line([a, b], wide - 3 * gap, paper);
      line([add(add(c, SX, -0.018 * size), up, -0.0155 * size), add(add(c, SX, -0.018 * size), up, 0.0155 * size)], 0.3 * wide, ink);   /* the band round the paper */
      [[0.012, 0.008], [0.03, -0.007], [0.047, 0.006], [0.06, -0.006]].forEach(function (d) { disc(add(add(c, SX, d[0] * size), up, d[1] * size), 0.0032 * size, ink); });
      area(circle(end, SX, up, 1).map(function (q) { var d = add(q, end, -1); return add(add(end, SX, 0.009 * size * dot(d, SX)), up, 0.0165 * size * dot(d, up)); }), ink);   /* the open end */
    }
    function strip(list, wide, seed) {                               /* a limp strip of meat along some points */
      var a = [], b = [], i, p, q, r, l, w;
      for (i = 0; i < list.length; i++) {
        q = see(list[i]); p = see(list[Math.max(0, i - 1)]); r = see(list[Math.min(list.length - 1, i + 1)]);
        l = Math.sqrt((r[0] - p[0]) * (r[0] - p[0]) + (r[1] - p[1]) * (r[1] - p[1])) || 1;
        w = 0.5 * wide * q[2] * (0.7 + 0.6 * noise(i, seed)) * (i && i < list.length - 1 ? 1 : 0.6);
        a.push([q[0] - (r[1] - p[1]) / l * w, q[1] + (r[0] - p[0]) / l * w]); b.unshift([q[0] + (r[1] - p[1]) / l * w, q[1] - (r[0] - p[0]) / l * w]);
      }
      a = a.concat(b); trace(a); ctx.strokeStyle = paper; ctx.lineWidth = 2.6 * gap; ctx.stroke(); ctx.fillStyle = ink; ctx.fill();
    }
    function slice(c, turn, size, bend, seed) {                       /* a loose one, about 7 cm long */
      var u = add(add([0, 0, 0], right, Math.cos(turn)), up, Math.sin(turn)), v = add(add([0, 0, 0], right, -Math.sin(turn)), up, Math.cos(turn)), l = 0.036 * size;
      strip([-1, -0.5, 0, 0.5, 1].map(function (k) { return add(add(c, u, k * l), v, bend * (0.6 - 1.7 * k * k + 0.5 * k)); }), 0.026 * size, seed);
    }
    var REST = [[-0.03, -0.012, 0.3], [0.022, 0.014, -0.35], [-0.002, -0.004, 1.2], [0.04, -0.02, 0.9], [-0.045, 0.02, -0.7], [0.012, -0.03, 0.1]];
    function heap(centre, x, y, z, count, from) {
      for (var i = from || 0; i < count; i++) slice(add(add(add(centre, x, REST[i][0]), y, REST[i][1]), z, 0.012 + 0.006 * i), REST[i][2] + 0.4, 0.95, 0.009, i);
    }
    /* what is in the pan, in the air and on the blade: two pieces for every tear */
    function hanging() {
      TORN.forEach(function (when, i) {
        var since = m.p - when, start = i ? TORN[i - 1] + 0.12 : 0.15, long, a;
        if (m.p > start && since < 0) {                              /* still on the edge, getting longer */
          long = clamp((m.p - start) / (when - start)) * 0.075;
          a = add(edge, OUT, 0.006);
          strip([0, 0.25, 0.5, 0.75, 1].map(function (k) { return add(add(a, world[3], 0.004 - k * long), OUT, k * k * 0.014 * Math.sin(5 * t)); }), 0.034, 2 * i);
        }
      });
    }
    function inPan() {
      var n = 0;
      TORN.forEach(function (when, i) {
        var since = m.p - when, fall = 0.14;
        if (since >= fall) n = 2 * i + 2;
        else if (since > 0) slice(add(add(edge, OUT, 0.012), world[3], -0.05 - 4.9 * since * since), 1.3 - 6 * since, 1, 0.009, 2 * i);
      });
      if (m.p < 7.2) heap(dish, panX, panY, panZ, n);
    }
    /* places on the tray: three behind one another, two on top */
    var SLOT = [[0.046, 0.012], [0, 0.006], [-0.046, 0], [0.023, 0.046], [-0.023, 0.04]];
    function slot(n, gone) { return add(add([TRAY[0], TRAY[1], 0.528 + SLOT[n][1] + 0.1 * gone], SY, SLOT[n][0]), right, 0.35 * gone); }
    function table() {
      var p = m.p, roll = ease((p - 0.5) / 1.1), hop = clamp((p - 1.65) / 0.8), next = ease((p - 2.2) / 0.6), i, c, a, b, k;
      /* the board */
      area(level(BREAD[0], BREAD[1], 0.514, 0.142), ink, halo * 0.8); area(level(BREAD[0], BREAD[1], 0.514, 0.142), paper); area(level(BREAD[0], BREAD[1], 0.514, 0.133), ink);
      /* bread: lies flat, then rolls up toward us; a fresh one follows */
      k = p < 1.65 ? 1 : next;
      if (k > 0.02) {
        c = add(BREAD, SY, -0.05 * (p < 1.65 ? roll : 0)); a = 0.112 * (p < 1.65 ? mix(1, 0.7, roll) : k); b = 0.112 * (p < 1.65 ? 1 - 0.82 * roll : k);
        area(circle(c, SX, SY, 1).map(function (q) { var d = add(q, c, -1); return add(add(c, SX, a * dot(d, SX)), SY, b * dot(d, SY)); }), paper);
      }
      if (p >= 7.2) {                                                /* the slices slide off the pan */
        a = ease((p - 7.2) / 0.32);
        heap([mix(dish[0], BREAD[0], a), mix(dish[1], BREAD[1], a), mix(dish[2], BREAD[2], a)], SX, SY, world[3], 6);
      } else if (p < 0.9) heap(BREAD, SX, SY, world[3], 6);
      /* the tray fills up over five rounds, then the full load goes out */
      area(level(TRAY[0], TRAY[1], 0.512, 0.1), paper, halo); area(level(TRAY[0], TRAY[1], 0.512, 0.1), ink); area(level(TRAY[0], TRAY[1], 0.512, 0.092), paper);
      i = (Math.floor(t / CYCLE) + 3) % 5; k = i + (p >= 2.45 ? 1 : 0); a = k === 5 ? ease((p - 3.4) / 0.7) : 0;
      for (c = 0; c < k; c++) wrap(slot(c, a), 1 - a);
      if (p >= 0.9 && p < 1.65) wrap(add(BREAD, SY, -0.06), ease((p - 0.9) / 0.5));
      else if (hop > 0 && hop < 1) { b = ease(hop); c = slot(i, 0); wrap([mix(BREAD[0], c[0], b), mix(BREAD[1], c[1], b), mix(0.526, c[2], b) + 0.12 * Math.sin(Math.PI * b)], 1); }
    }

    /* ---------------------------------------------------- the room -- */
    /* the row of painted tiles along the wall */
    function tiles() {
      var z = 1.40, i, k, c, q, w;
      for (i = -14; i <= 14; i++) {
        c = add(add([-0.6, 0.55, z], right, 0.19 * i), right, 0); q = see(c); w = q[2];
        ctx.fillStyle = ink; ctx.beginPath();
        for (k = 0; k < 8; k++) { ctx.moveTo(q[0], q[1]); ctx.ellipse(q[0] + 0.03 * w * Math.cos(k * TAU / 8), q[1] + 0.03 * w * Math.sin(k * TAU / 8), 0.017 * w, 0.0085 * w, k * TAU / 8, 0, TAU); }
        ctx.fill(); disc(c, 0.009, ink);
        c = add(c, right, 0.095); q = see(c);
        ctx.beginPath(); ctx.arc(q[0], q[1], 0.012 * w, 0, TAU); [[0, 1], [0, -1]].forEach(function (d) { ctx.moveTo(q[0], q[1] + d[1] * 0.052 * w); ctx.quadraticCurveTo(q[0] + 0.03 * w, q[1] + d[1] * 0.034 * w, q[0], q[1] + d[1] * 0.018 * w); ctx.quadraticCurveTo(q[0] - 0.03 * w, q[1] + d[1] * 0.034 * w, q[0], q[1] + d[1] * 0.052 * w); });
        ctx.fill();
      }
      [z - 0.075, z + 0.075].forEach(function (h) { line([add([-0.6, 0.55, h], right, -4), add([-0.6, 0.55, h], right, 4)], 0.008 * unitSize, ink); });
    }
    /* ---------------------------------------------------- the head -- */
    function head() {
      var neck = at(chest, 0, -0.078, 0.298), cage = moved(chest, at(chest, 0, -0.078, 0.291));
      var nod = mix(mix(1.6 + 4 * down, 31, m.away), 2, m.glance) * DEG, look = mix(mix(-35 - 7 * down, -1, m.away), side / DEG, m.glance) * DEG;
      var f = turnZ(chest, neck, look); f = turnX(f, at(f, 0, 0, 0.058), nod);
      var i, w, list = [], eye;
      function post(a) { return [at(cage, 0.09 * Math.cos(a), 0.09 * Math.sin(a), 0.0), at(cage, 0.112 * Math.cos(a), 0.112 * Math.sin(a), 0.05), at(cage, 0.107 * Math.cos(a), 0.107 * Math.sin(a), 0.14)]; }
      parts([["cap", cage]]);
      for (i = 0; i < 6; i++) { w = i * TAU / 6; if (Math.cos(w) * toUs[0] + Math.sin(w) * toUs[1] < 0.1) line(post(w), 0.02 * unitSize, ink); }
      parts([["head", f]]);
      eye = [[-0.04, 0.012], [0.04, 0.012], [0.04, -0.012], [-0.04, -0.012]].map(function (q) { return at(f, q[0], -0.074 + 6 * q[0] * q[0], q[1]); });
      if (dot(f[2], toUs) < 0.35) { area(eye, paper, 1.6 * gap); area([at(f, -0.012, -0.076, 0.008), at(f, 0.012, -0.076, 0.008), at(f, 0.012, -0.076, -0.008), at(f, -0.012, -0.076, -0.008)], ink); }
      for (i = 0; i < 6; i++) { w = i * TAU / 6; if (Math.cos(w) * toUs[0] + Math.sin(w) * toUs[1] >= 0.1) { line(post(w), 0.022 * unitSize + 2 * gap, paper); line(post(w), 0.022 * unitSize, ink); } }
      parts([["cap", cage]]);
      for (i = 0; i <= 16; i++) { w = side - Math.PI / 2 - 1.35 + 2.7 * i / 16; list.push(at(cage, 0.107 * Math.cos(w), 0.107 * Math.sin(w), 0.132)); }
      line(list, 1.7 * gap, paper);
    }

    /* ------------------------------------------- from back to front -- */
    ctx.save();
    ctx.lineCap = ctx.lineJoin = "round";
    tiles();
    burner();
    counter(); meat();
    table();
    hanging();
    leg(-1);
    drawArm(hold, -1); parts([["finger", hold.finger, 1, true], ["finger", hold.finger, 1]]);
    knife();
    parts([["finger", hold.finger, 1]]);
    parts([["pelvis", pelvis], ["chest", chest]]);
    (function () { var l = [], i; for (i = 0; i < CHEST_LIGHT.length; i += 2) l.push(at(chest, CHEST_LIGHT[i], CHEST_LIGHT[i + 1], 0.204)); line(l, 1.7 * gap, paper); })();
    head();
    leg(1);
    drawArm(carry, 1);
    pan(); inPan();
    parts([["finger", carry.finger, 1, true], ["finger", carry.finger, 1]]);
    ctx.restore();
  };
})();
