    /* =================== GÖKYÜZÜ: uçak, duman =================== */
    var PLANE = null, planeAt = 600, SMOKE = [];
    var PLANE_ROWS = ['.b..................', '.bb.................', '.bbwwwwwwwwwwwwwww..', 'bwwwcwcwcwcwcwcwwwww', '.gwwwwwwwbbwwwwwwww.', '..gggggggbbbbgggg...', '........bb..........'];
    function planeStep() {
      if (!PLANE && frame > planeAt) {
        planeAt = frame + rnd(1600, 4200);
        var d = Math.random() < 0.5 ? 1 : -1;
        PLANE = { x: d > 0 ? -30 : LW + 30, y: 14 + rnd(0, 36), dir: d };
      }
      if (PLANE) { PLANE.x += PLANE.dir * 0.8; if (PLANE.x < -40 || PLANE.x > LW + 40) PLANE = null; }
    }
    function planeDraw(dk) {
      if (!PLANE) return;
      var fl = PLANE.dir < 0;
      var sp = cached('plane' + (fl ? 'L' : 'R'), function () { return pixSprite(PLANE_ROWS, { b: '#3a6fb8', w: '#eef2f6', c: '#5a7a9a', g: '#b8c2cc' }, true, fl); });
      var x = Math.round(PLANE.x), y = PLANE.y;
      if (dk > 0.6) {
        if (frame % 8 < 3) frm(x + (fl ? -2 : 20), y + 4, 2, 2, '#ff4040');
        if (frame % 12 < 2) frm(x + 9, y + 6, 2, 2, '#ffffff');
        return;
      }
      blit(sp.c, x, y);
      if (!rainy()) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; var tl = 70, tx = fl ? x + 22 : x - tl; ctx.fillRect(tx * k, (y + 3) * k, tl * k, k); }
    }
    function smokeStep() {
      if (FIRE.lit && frame % 2 === 0) SMOKE.push({ x: 331 + Math.random() * 3, y: 92, a: 0, r: Math.random() });
      for (var i = SMOKE.length - 1; i >= 0; i--) { var s = SMOKE[i]; s.a++; s.y -= 0.55; s.x += 0.3 + s.r * 0.3 + Math.sin(s.a * 0.15 + s.r * 6) * 0.25; if (s.a > 90) SMOKE.splice(i, 1); }
    }
    function smokeDraw(dk) {
      for (var i = 0; i < SMOKE.length; i++) {
        var s = SMOKE[i], sz = 3 + Math.floor(s.a / 14), al = 0.7 * (1 - s.a / 90);
        ctx.fillStyle = dk > 0.5 ? 'rgba(150,150,165,' + al + ')' : 'rgba(215,215,220,' + al + ')';
        ctx.fillRect(Math.round(X(s.x) - sz / 2) * k, Math.round(Y(s.y) - sz / 2) * k, sz * k, sz * k);
      }
    }

    /* =================== İÇ MEKÂN DETAYLARI =================== */
    function anyDo(list) {
      for (var i = 0; i < chars.length; i++) if (chars[i].state === 'do' && list.indexOf(chars[i].act) >= 0) return chars[i];
      return null;
    }
    function drawEasel() {
      G2 = ctx;
      var ex = X(199), ey = Y(124);
      fr(ex + 1, ey + 14, 1, 27, '#7a5232'); fr(ex + 12, ey + 14, 1, 27, '#7a5232'); fr(ex + 6, ey - 3, 2, 30, '#8a5e3a');
      fr(ex - 1, ey + 14, 16, 2, '#8a5e3a');
      fr(ex, ey, 14, 14, '#f7f0e0'); fr(ex, ey + 13, 14, 1, '#d8ccb0');
      var painter = anyDo(['paint']);
      var prog = painter ? Math.min(1, painter.t / 2400) : 1, cw = Math.round(12 * prog);
      if (cw > 0) {
        fr(ex + 1, ey + 1, cw, 6, '#8fc8ea'); fr(ex + 1, ey + 7, cw, 3, '#4f9a5f'); fr(ex + 1, ey + 10, cw, 3, '#6fbf6a');
        if (cw > 9) fr(ex + 10, ey + 2, 2, 2, '#ffd23f');
        if (cw > 4) { fr(ex + 3, ey + 5, 2, 3, '#2f6b4c'); fr(ex + 7, ey + 9, 3, 2, '#c0623a'); fr(ex + 7, ey + 8, 3, 1, '#8a3a2a'); }
      }
    }
    function drawCushions() {
      G2 = ctx;
      fr(X(248), Y(162), 32, 3, '#9a3f3f'); fr(X(248), Y(162), 32, 1, '#b85252');
      fr(X(251), Y(159), 11, 4, '#d9a441'); fr(X(251), Y(159), 11, 1, '#efc365');
      fr(X(263), Y(159), 11, 4, '#4f86c6'); fr(X(263), Y(159), 11, 1, '#6fa4e0');
    }
    function drawFire() {
      G2 = ctx;
      if (!FIRE.lit) return;
      fr(X(284), Y(154), 13, 3, '#5a2e1a'); fr(X(286), Y(153), 9, 1, '#7a4024');
      for (var i = 0; i < 7; i++) {
        var hh = 4 + ((frame * 3 + i * 5) % 4) + (i > 1 && i < 5 ? 4 : 0);
        var xx = X(284 + i * 2);
        fr(xx, Y(154 - hh), 2, hh, '#e8541e');
        if (hh > 3) fr(xx, Y(154 - hh + 2), 2, hh - 2, '#ff9a2a');
        if (hh > 6) fr(xx, Y(154 - hh + 4), 2, hh - 5, '#ffe07a');
      }
      if (frame % 6 < 2) fr(X(288 + (frame % 5)), Y(141 + (frame % 3)), 1, 1, '#ffcf5a');
    }
    function drawBin() {
      G2 = ctx;
      var x = X(386), y = Y(332);
      box(x, y + 3, 12, 13, '#2f7a4a');
      fr(x + 2, y + 6, 1, 8, '#256238'); fr(x + 5, y + 6, 1, 8, '#256238'); fr(x + 8, y + 6, 1, 8, '#256238');
      fr(x + 1, y + 16, 2, 1, '#222'); fr(x + 9, y + 16, 2, 1, '#222');
      if (TRASH.open > 0) { TRASH.open--; fr(x - 1, y - 6, 2, 9, '#245c38'); fr(x + 1, y + 1, 11, 2, '#1d2a22'); }
      else fr(x - 1, y + 1, 14, 3, '#245c38');
    }
    function drawScreens() {
      G2 = ctx;
      if (anyDo(['tv'])) {
        var cols = ['#5fb3f0', '#f0c05a', '#ff7b6b', '#7ed37e', '#c38cff'];
        for (var i = 0; i < 4; i++) frm(X(234) + i * 5, Y(276), 5, 13, cols[(Math.floor(frame / 10) + i) % cols.length]);
        frm(X(241), Y(280), 5, 5, '#ffffff');
      }
      if (anyDo(['work', 'pc'])) {
        frm(X(316), Y(219), 14, 11, '#9fd0ff');
        for (i = 0; i < 3; i++) frm(X(318), Y(221) + i * 3, 4 + ((Math.floor(frame / 4) + i) % 6), 1, '#3d6fb8');
      }
      var meal = anyDo(['breakfast', 'lunch', 'dinner', 'snack']);
      if (meal) {
        var mm = meal.act;
        frm(X(270), Y(289), 7, 1, '#ffffff'); frm(X(294), Y(289), 7, 1, '#ffffff');
        frm(X(271), Y(287), 5, 2, mm === 'breakfast' ? '#e2483a' : mm === 'dinner' ? '#c0623a' : '#e8b04a');
        frm(X(295), Y(287), 5, 2, mm === 'breakfast' ? '#fff59d' : mm === 'dinner' ? '#c0623a' : '#e8b04a');
      }
      if (anyDo(['cook'])) {
        frm(X(352), Y(282), 9, 4, '#5a5a62'); frm(X(352), Y(282), 9, 1, '#8a8a92');
        if (frame % 12 < 6) { frm(X(354), Y(278), 1, 2, '#ffffff'); frm(X(357), Y(276), 1, 2, '#ffffff'); }
        else { frm(X(355), Y(277), 1, 2, '#ffffff'); frm(X(358), Y(278), 1, 2, '#ffffff'); }
      }
    }
    var HEARTS = [];
    function heartsDraw() {
      for (var i = HEARTS.length - 1; i >= 0; i--) {
        var h = HEARTS[i]; h.t++; h.y -= 0.6; h.x += Math.sin(h.t * 0.2 + h.p) * 0.4;
        if (h.t > 60) { HEARTS.splice(i, 1); continue; }
        blit(icon('heart').c, Math.round(X(h.x)) - 3, Math.round(Y(h.y)) - 3);
      }
    }

    /* =================== KARAKTER ÇİZİMİ =================== */
    function sitting(c) { return c.state === 'do' && /Sofa|tv|music|read|beanRead|fireSit|breakfast|lunch|dinner|snack|work|pc/.test(c.act); }
    function charTop(c) { return sitting(c) ? 46 : 54; }
    function drawChar(c) {
      if (c.inBed || c.inCar || c.biking) return;
      var out = outfitOf(c);
      if (c.held) { blit(sprite(c.id, Math.floor(frame / 3) % 2 ? 'up' : 'wave1', 0, false, out), Math.round(X(c.hx)) - 20, Math.round(Y(c.hy)) - 14); return; }
      var fo = frameOf(c), wy = walkY(c);
      if (fo.lie && c.state === 'do') {
        blit(sprite(c.id, fo.key, 0, false, out), X(16), Y(280));
        bgPart(14, 323, 52, 9, 14, 323);
        return;
      }
      if (fo.swim && c.state === 'do') {
        var hx = Math.round(X(c.swimX)), hy = Math.round(Y(331));
        blit(sprite(c.id, 'swimHead', 0, c.swimDir < 0, out), hx - 20, hy - 15);
        G2 = ctx;
        frm(hx - 8, hy - 1, 16, 2, '#7cc8ec');
        var ph = Math.floor(frame / 3) % 2;
        frm(hx + (c.swimDir > 0 ? 7 : -10) + ph, hy - 3, 3, 2, '#f0be98');
        frm(hx - 11 + ph * 2, hy, 3, 1, '#d8f2ff'); frm(hx + 9 - ph * 2, hy, 3, 1, '#d8f2ff');
        return;
      }
      if (fo.spin && c.state === 'do') { blit(sprite(c.id, 'ride', fo.f, false, out), X(290), Y(116)); return; }
      if (fo.basket && c.state === 'do') { G2 = ctx; var bkx = X(c.x) + (c.dir > 0 ? 6 : -15); frm(bkx, Y(wy) - 6, 9, 5, '#a86b3c'); frm(bkx, Y(wy) - 6, 9, 1, '#c98a52'); frm(bkx + 1, Y(wy) - 8, 3, 2, '#e2483a'); frm(bkx + 4, Y(wy) - 8, 3, 2, '#7ccc5a'); frm(bkx + 6, Y(wy) - 7, 2, 1, '#f08a2a'); }
      var cvs = sprite(c.id, fo.key, fo.f || 0, !!fo.flip, out);
      blit(cvs, Math.round(X(c.x)) - 20, Math.round(Y(wy)) - FEET);
      if (c.act === 'trash' && c.state === 'walk') { G2 = ctx; frm(Math.round(X(c.x)) + (c.dir > 0 ? 3 : -8), Math.round(Y(wy)) - 22, 5, 7, '#25282e'); frm(Math.round(X(c.x)) + (c.dir > 0 ? 4 : -7), Math.round(Y(wy)) - 23, 3, 1, '#3a3e46'); }
      if (c.act === 'feed' && c.state === 'walk') { G2 = ctx; frm(Math.round(X(c.x)) + (c.dir > 0 ? 3 : -8), Math.round(Y(wy)) - 19, 6, 2, '#c0392b'); }
    }
    function drawSleepers() {
      var inBed = [];
      for (var i = 0; i < chars.length; i++) if (chars[i].inBed) inBed.push(chars[i]);
      if (!inBed.length) return;
      for (i = 0; i < inBed.length; i++) blit(sprite(inBed[i].id, 'sleepHead', 0, false, 'sweater'), X(inBed[i].id === 'okan' ? 207 : 233) - 20, Y(219));
      bgPart(193, 240, 56, 9, 193, 236);
    }
    function drawCats() { catDraw(); }

    /* =================== IŞIK / GECE =================== */
    var INT = {
      A: [[127, 168], [127, 133], [261, 84], [397, 135], [397, 168]],
      U: [[127, 168], [392, 168], [392, 252], [127, 252]],
      G: [[127, 252], [397, 252], [397, 309], [127, 309]],
      R: [[409, 272], [494, 272], [494, 319], [409, 319]]
    };
    var GLASS = [[198, 182, 48, 30], [177, 256, 64, 17]];
    function poly(pts, rev) {
      var n = pts.length, i;
      if (!rev) { ctx.moveTo(X(pts[0][0]) * k, Y(pts[0][1]) * k); for (i = 1; i < n; i++) ctx.lineTo(X(pts[i][0]) * k, Y(pts[i][1]) * k); }
      else { ctx.moveTo(X(pts[n - 1][0]) * k, Y(pts[n - 1][1]) * k); for (i = n - 2; i >= 0; i--) ctx.lineTo(X(pts[i][0]) * k, Y(pts[i][1]) * k); }
      ctx.closePath();
    }
    function floorLit(f) {
      var awake = false, on = false;
      for (var i = 0; i < chars.length; i++) {
        var c = chars[i];
        if (!c.inBed && !c.inCar && !c.biking) awake = true;
        if (!c.inBed && c.f === f) on = true;
      }
      if (f === 2) return on || FIRE.lit;
      if (f === 9) return CAR.state === 'out' || CAR.state === 'in';
      return awake && (on || f === 0 || f === 1);
    }
    function shade(dk) {
      var w = wcat(), ext = dk * 0.6 + (w === 'rain' || w === 'snow' ? 0.18 : w === 'cloud' ? 0.06 : 0) * (1 - dk);
      if (ext < 0.01) return;
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(12,16,46,' + ext.toFixed(3) + ')';
      ctx.beginPath(); ctx.rect(0, 0, cv.width, cv.height);
      poly(INT.A, true); poly(INT.U, true); poly(INT.G, true); poly(INT.R, true);
      ctx.fill();
      if (dk > 0.02) {
        var rooms = [['A', 2], ['U', 1], ['G', 0], ['R', 9]];
        for (var i = 0; i < rooms.length; i++) {
          var lit = floorLit(rooms[i][1]);
          ctx.fillStyle = lit ? 'rgba(70,40,10,' + (dk * 0.14).toFixed(3) + ')' : 'rgba(10,12,38,' + (dk * 0.62).toFixed(3) + ')';
          ctx.beginPath(); poly(INT[rooms[i][0]], false); ctx.fill();
        }
        ctx.fillStyle = 'rgba(12,16,46,' + (dk * 0.7).toFixed(3) + ')';
        for (i = 0; i < GLASS.length; i++) ctx.fillRect(X(GLASS[i][0]) * k, Y(GLASS[i][1]) * k, GLASS[i][2] * k, GLASS[i][3] * k);
      }
      ctx.restore();
    }
    function lightsDraw(dk) {
      if (dk < 0.2) return;
      var a = dk;
      if (floorLit(0)) { glow(X(166), Y(268), 34, 'rgba(255,210,120,' + (0.32 * a) + ')'); glow(X(330), Y(270), 34, 'rgba(255,214,140,' + (0.22 * a) + ')'); }
      if (floorLit(1)) { glow(X(183), Y(232), 18, 'rgba(255,205,120,' + (0.3 * a) + ')'); glow(X(257), Y(232), 18, 'rgba(255,205,120,' + (0.3 * a) + ')'); glow(X(300), Y(205), 40, 'rgba(255,214,140,' + (0.18 * a) + ')'); }
      if (floorLit(2) && !FIRE.lit) glow(X(250), Y(140), 40, 'rgba(255,205,140,' + (0.2 * a) + ')');
      if (anyDo(['work', 'pc'])) glow(X(323), Y(225), 22, 'rgba(150,200,255,' + (0.35 * a) + ')');
      if (anyDo(['tv'])) glow(X(243), Y(283), 28, 'rgba(140,190,255,' + (0.35 * a) + ')');
      for (var i = 0; i < LIGHTS.length; i++) { var L = LIGHTS[i]; glow(X(L[0] + L[2] * 10), Y(L[1]), 16, 'rgba(255,240,170,' + (0.45 * a) + ')'); }
      if (CAR.state === 'away' && CAR.dest === 'office') glow(X(476), Y(198), 26, 'rgba(255,220,140,' + (0.25 * a) + ')');
    }

    /* =================== ÇİZİM =================== */
    var clouds = [[40, 26, 1], [200, 14, 0.7], [380, 36, 1.2], [560, 22, 0.9]];
    function sideFill() {
      if (ox <= 0 || !A.ready || !A.filler) return;
      var fw = A.filler.width / 2, n = Math.ceil(ox / fw), i;
      for (i = 0; i < n; i++) {
        ctx.save();
        if (i % 2 === 0) { ctx.translate(X(-i * fw) * k, 0); ctx.scale(-1, 1); ctx.drawImage(A.filler, 0, Y(0) * k, fw * k, IH * k); }
        else ctx.drawImage(A.filler, X(-(i + 1) * fw) * k, Y(0) * k, fw * k, IH * k);
        ctx.restore();
        ctx.save();
        if (i % 2 === 0) ctx.drawImage(A.filler, X(IW + i * fw) * k, Y(0) * k, fw * k, IH * k);
        else { ctx.translate(X(IW + (i + 1) * fw) * k, 0); ctx.scale(-1, 1); ctx.drawImage(A.filler, 0, Y(0) * k, fw * k, IH * k); }
        ctx.restore();
      }
    }
    function skyBehind(dk) {
      var sky = skyPeriod(), wc = wcat(), night = sky === 'night', i;
      ctx.globalCompositeOperation = 'destination-over';
      G2 = ctx;
      planeDraw(dk);
      if (wc !== 'clear') {
        var ccol = night ? '#38436e' : sky === 'dusk' ? '#e6b6a6' : (wc === 'rain' ? '#d0d5dc' : '#ffffff');
        for (i = 0; i < clouds.length; i++) {
          var cl = clouds[i], cxp = Math.round((cl[0] + frame * 0.04 * cl[2]) % (LW + 80)) - 40;
          disc(cxp, cl[1], 6, ccol); disc(cxp + 9, cl[1] - 3, 8, ccol); disc(cxp + 19, cl[1], 6, ccol); frm(cxp, cl[1], 20, 6, ccol);
        }
      }
      var sun = sunInfo(), moon = moonInfo();
      if (moon && dk > 0.55) { var mc = moonCanvas(moon.p); glow(moon.x, moon.y, 22, 'rgba(240,240,210,0.16)'); blit(mc.c, moon.x - mc.r, moon.y - mc.r); }
      if (sun && wc !== 'rain' && wc !== 'snow' && !night) { var sc = sky === 'dusk' ? '#ffc070' : '#fff3a8'; disc(sun.x, sun.y, 6, sc); disc(sun.x, sun.y, 8, mix(sc, '#ffffff', 0.2)); }
      if (night) {
        for (i = 0; i < stars.length; i++) frm(stars[i][0], stars[i][1], 1, 1, stars[i][2] > 1 ? '#ffffff' : '#aab8ee');
        if (frame % 8 < 4) { var s = stars[Math.floor(frame / 8) % stars.length]; frm(s[0] - 1, s[1], 3, 1, '#ffffff'); frm(s[0], s[1] - 1, 1, 3, '#ffffff'); }
      }
      skyFill(0, 0, LW, LH, sky, wc);
      ctx.globalCompositeOperation = 'source-over';
    }
    function draw() {
      var dk = darkness(), wc = wcat(), i, c;
      ctx.imageSmoothingEnabled = false; ctx.webkitImageSmoothingEnabled = false;
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (!A.ready) { skyBehind(dk); return; }
      ctx.drawImage(A.bg, X(0) * k, Y(0) * k, IW * k, IH * k);
      sideFill();
      if (CAR.state !== 'home') patch('garage');
      if (BIKE.state !== 'home') patch('gable');
      drawWorkplace(dk);
      smokeDraw(dk);
      drawEasel(); drawCushions(); drawFire(); drawScreens(); drawBin();
      drawSleepers();
      birdDraw();
      var front = [], back = [];
      for (i = 0; i < chars.length; i++) { c = chars[i]; if (c.f === 3 && !c.held) front.push(c); else back.push(c); }
      for (i = 0; i < back.length; i++) drawChar(back[i]);
      if (CAT.f !== 3 || CAT.state === 'sofa' || CAT.state === 'chair') catDraw();
      if (CAT.f === 3 && CAT.state !== 'sofa' && CAT.state !== 'chair') catDraw();
      for (i = 0; i < front.length; i++) drawChar(front[i]);
      LIGHTS = [];
      var items = streetItems();
      for (i = 0; i < items.length; i++) drawStreetItem(items[i], dk);
      for (i = 0; i < chars.length; i++) if (chars[i].held) drawChar(chars[i]);
      heartsDraw();

      if (wc === 'rain' || wc === 'snow') {
        for (i = 0; i < 80; i++) {
          var rx = (i * 37 + (wc === 'snow' ? frame * 0.3 : frame * 0.6)) % LW, ry = (i * 23 + frame * (wc === 'rain' ? 4 : 0.8)) % LH;
          var ix = rx - ox, iy = ry - oy;
          if (ix > 122 && ix < 400 && iy > roofY(ix) - 2 && iy < 312) continue;
          if (ix > 396 && ix < 506 && iy > 222 && iy < 322) continue;
          frm(Math.floor(rx), Math.floor(ry), 1, wc === 'rain' ? 3 : 1, wc === 'rain' ? 'rgba(200,220,255,0.8)' : '#ffffff');
        }
      }
      shade(dk);
      lightsDraw(dk);
      if (FIRE.lit) glow(X(291), Y(150), 30 + (frame % 4), 'rgba(255,150,60,' + (0.22 + dk * 0.25) + ')');
      skyBehind(dk);

      /* Balonlar */
      placed = [];
      for (i = 0; i < chars.length; i++) {
        c = chars[i];
        if (!c.bubble) continue;
        if (c.inCar) { if (CAR.state === 'road' || CAR.state === 'out' || CAR.state === 'in') drawBubble(X(CAR.x), Y(CAR.y) - 44, c.bubble); continue; }
        if (c.held) { drawBubble(Math.round(X(c.hx)), Math.round(Y(c.hy)) - 16, c.bubble); continue; }
        if (c.biking) { if (BIKE.state === 'road') drawBubble(Math.round(X(BIKE.x)), Y(LANE_N) - 56, c.bubble); continue; }
        if (c.inBed) { drawBubble(X(c.id === 'okan' ? 207 : 233), Y(222), c.bubble); continue; }
        var fo2 = frameOf(c);
        if (fo2.lie && c.state === 'do') { drawBubble(X(30), Y(314), c.bubble); continue; }
        if (fo2.swim && c.state === 'do') { drawBubble(X(c.swimX), Y(322), c.bubble); continue; }
        if (fo2.spin && c.state === 'do') { drawBubble(X(306), Y(116), c.bubble); continue; }
        drawBubble(X(c.x), Y(walkY(c)) - charTop(c), c.bubble);
      }
      if (CAT.say) drawBubble(Math.round(X(CAT.x)), Math.round(Y(catY())) - 16, CAT.say);
      if (STRAY && STRAY.say) drawBubble(Math.round(X(STRAY.x)), Math.round(Y(WALK_Y)) - 16, STRAY.say);
      if (WSAY && WSAY.ttl-- > 0) drawBubble(X(477), Y(WORK.y0) - 2, WSAY);
    }

    /* =================== DÖNGÜ =================== */
