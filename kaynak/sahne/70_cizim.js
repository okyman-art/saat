    /* =================== GÖKYÜZÜ: uçak, baca dumanı =================== */
    var PLANE = null, planeAt = 600, SMOKE = [];
    var PLANE_ROWS = ['.b..................', '.bb.................', '.bbwwwwwwwwwwwwwww..', 'bwwwcwcwcwcwcwcwwwww', '.gwwwwwwwbbwwwwwwww.', '..gggggggbbbbgggg...', '........bb..........'];
    function planeSprite(fl) {
      var G = new Grid(22, 9), y, x;
      for (x = 1; x < 20.5; x += 0.25) { var t = x < 3 ? (x - 1) / 2 : x > 18 ? (20.5 - x) / 2.5 : 1, hh = 1.6 * Math.sqrt(Math.max(0, t)); for (y = 4.6 - hh; y < 4.6 + hh; y += 0.25) G.rect(x, y, 0.25, 0.25, mix('#ffffff', '#b8c2cc', (y - 4.6 + hh) / (2 * hh))); }
      for (y = 0.5; y < 3.4; y += 0.25) { var tx = 1.5 + (3.4 - y) * 0.6; G.rect(tx, y, 2.4, 0.25, mix('#4a80c8', '#2a5a98', y / 3.4)); }
      G.line(9, 5.4, 12.5, 7.8, 1.2, '#9aa4ae'); G.line(9.2, 5, 12.2, 7.2, 0.4, '#d8dee4'); G.ell(11.8, 7.2, 1.4, 0.7, '#6a7480');
      for (x = 5; x < 17; x += 1.1) G.rect(x, 3.8, 0.55, 0.6, '#3a5a7a');
      G.rect(18.6, 3.8, 1.2, 0.7, '#2a3a4a'); G.rect(3, 5.2, 16.5, 0.4, '#3a6fb8'); G.rect(3, 5.6, 16.5, 0.2, '#e85a3a');
      G.shadeEdges(true); G.outline(false, 1);
      return { c: G.toCanvas(fl), w: G.w, h: G.h };
    }
    function planeStep() {
      if (!PLANE && frame > planeAt) {
        planeAt = frame + rnd(1600, 4200);
        var d = Math.random() < 0.5 ? 1 : -1;
        PLANE = { x: d > 0 ? -30 : LW + 30, y: 10 + rnd(0, 30), dir: d };
      }
      if (PLANE) { PLANE.x += PLANE.dir * 0.8; if (PLANE.x < -40 || PLANE.x > LW + 40) PLANE = null; }
    }
    function planeDraw(dk) {
      if (!PLANE) return;
      var fl = PLANE.dir < 0;
      var sp = cached('plane' + (fl ? 'L' : 'R'), function () { return planeSprite(fl); });
      var x = Math.round(PLANE.x), y = PLANE.y;
      if (dk > 0.6) {
        if (frame % 8 < 3) A(x + (fl ? -2 : 20), y + 4, 2, 2, '#ff4040');
        if (frame % 12 < 2) A(x + 9, y + 6, 2, 2, '#ffffff');
        return;
      }
      blit(sp.c, x, y);
      if (!rainy()) { var tl = 70; A(fl ? x + 22 : x - tl, y + 4, tl, 1, 'rgba(255,255,255,0.55)'); }
    }
    var CHIM = { x: 303, y: 40 };
    function smokeStep() {
      if (FIRE.lit && frame % 2 === 0) SMOKE.push({ x: CHIM.x - 2 + Math.random() * 3, y: CHIM.y, a: 0, r: Math.random() });
      for (var i = SMOKE.length - 1; i >= 0; i--) { var s = SMOKE[i]; s.a++; s.y -= 0.55; s.x += 0.3 + s.r * 0.3 + Math.sin(s.a * 0.15 + s.r * 6) * 0.25; if (s.a > 70) SMOKE.splice(i, 1); }
    }
    function smokeDraw(dk) {
      for (var i = 0; i < SMOKE.length; i++) {
        var s = SMOKE[i], sz = 3 + Math.floor(s.a / 12), al = 0.7 * (1 - s.a / 70);
        R(Math.round(s.x - sz / 2), Math.round(s.y - sz / 2), sz, sz, dk > 0.5 ? 'rgba(150,150,165,' + al.toFixed(2) + ')' : 'rgba(225,225,230,' + al.toFixed(2) + ')');
      }
    }

    /* =================== EŞYA ÜSTÜ CANLI DETAYLAR =================== */
    function anyDo(list) {
      for (var i = 0; i < chars.length; i++) if (chars[i].state === 'do' && !chars[i].held && list.indexOf(chars[i].act) >= 0) return chars[i];
      return null;
    }
    function propOverlay(p) {
      var b = propBox(p), x = b.x, y = b.y, i;
      if (p.held) return;
      if (p.id === 'spinbike' && anyDo(['spin'])) {
        var an = frame * 0.35;
        for (var sk = 0; sk < 3; sk++) { var aa = an + sk * 2.094;
          for (var rr = 1; rr <= 4; rr += 0.5) R(x + 19 + Math.cos(aa) * rr - 0.25, y + 20 + Math.sin(aa) * rr - 0.25, 0.5, 0.5, '#f4d0c8'); }
      }
      if (p.id === 'tvset' && anyDo(['tv'])) {
        var cols = ['#5fb3f0', '#f0c05a', '#ff7b6b', '#7ed37e', '#c38cff'];
        for (i = 0; i < 4; i++) R(x + 3 + i * 5, y + 2, i === 3 ? 7 : 5, 12, cols[(Math.floor(frame / 10) + i) % cols.length]);
        R(x + 10, y + 5, 5, 5, '#ffffff');
      }
      if (p.id === 'desk' && anyDo(['work', 'pc'])) {
        R(x + 23, y + 1, 14, 8, '#9fd0ff');
        for (i = 0; i < 3; i++) R(x + 24, y + 2 + i * 2, 3 + ((Math.floor(frame / 3) + i) % 9), 1, '#3d6fb8');
      }
      if (p.id === 'easel') {
        var painter = anyDo(['paint']), prog = painter ? Math.min(1, painter.t / 2400) : 1, cw = Math.round(14 * prog);
        if (cw > 0) {
          R(x + 2, y + 7, cw, 6, '#8fc8ea'); R(x + 2, y + 13, cw, 4, '#4f9a5f'); R(x + 2, y + 17, cw, 3, '#6fbf6a');
          if (cw > 10) R(x + 12, y + 8, 3, 3, '#ffd23f');
          if (cw > 5) { R(x + 4, y + 11, 2, 4, '#2f6b4c'); R(x + 3, y + 10, 4, 2, '#3a8a5a'); R(x + 8, y + 15, 4, 3, '#c0623a'); R(x + 8, y + 14, 4, 1, '#8a3a2a'); }
        }
      }
      if (p.id === 'stove' && anyDo(['cook'])) {
        R(x + 3, y - 4, 9, 4, '#5a5a62'); R(x + 3, y - 4, 9, 1, '#8a8a92'); R(x + 12, y - 3, 3, 1, '#3a3a40');
        var ph = frame % 12 < 6 ? 0 : 1;
        R(x + 5 + ph, y - 8, 1, 2, '#ffffff'); R(x + 8 - ph, y - 10, 1, 2, '#ffffff');
        R(x + 3, y + 8, 12, 7, frame % 4 < 2 ? '#e8743a' : '#f09a4a');
      }
      if (p.id === 'bin' && TRASH.open > 0) { R(x - 2, y - 8, 3, 11, '#245c38'); R(x + 1, y + 1, 12, 2, '#1d2a22'); }
      if (p.id === 'table') {
        var meal = anyDo(['breakfast', 'lunch', 'dinner', 'snack']);
        if (meal) {
          var mm = meal.act;
          R(x + 11, y + 5, 7, 1, '#ffffff'); R(x + 28, y + 5, 7, 1, '#ffffff');
          R(x + 12, y + 3, 5, 2, mm === 'breakfast' ? '#e2483a' : mm === 'dinner' ? '#c0623a' : '#e8b04a');
          R(x + 29, y + 3, 5, 2, mm === 'breakfast' ? '#fff59d' : mm === 'dinner' ? '#c0623a' : '#e8b04a');
        }
      }
    }
    function drawFire() {
      if (!FIRE.lit) return;
      var x0 = 293, fl = FLOOR.a - 2;
      R(x0 + 1, fl - 3, 15, 3, '#5a2e1a'); R(x0 + 3, fl - 4, 11, 1, '#7a4024');
      for (var i = 0; i < 8; i++) {
        var hh = 4 + ((frame * 3 + i * 5) % 4) + (i > 1 && i < 6 ? 5 : 0), xx = x0 + i * 2;
        R(xx, fl - 3 - hh, 2, hh, '#e8541e');
        if (hh > 3) R(xx, fl - 3 - hh + 2, 2, hh - 2, '#ff9a2a');
        if (hh > 6) R(xx, fl - 3 - hh + 4, 2, hh - 5, '#ffe07a');
      }
      if (frame % 6 < 2) R(x0 + 4 + (frame % 7), fl - 18 - (frame % 3), 1, 1, '#ffcf5a');
    }
    /* Garaj: araba evdeyse içeride; iki bisiklet duvarda asılı (kim bindiyse onunki yok) */
    function drawGarageContents() {
      var hang = [['okan', GAR.dx0 + 22], ['filiz', GAR.dx1 - 22]];
      for (var i = 0; i < hang.length; i++) {
        if (BIKES[hang[i][0]].state !== 'home') continue;
        var bf = bikeFrame(BIKECOL[hang[i][0]], hang[i][0] === 'filiz' ? 'basket' : 'road');
        R(hang[i][1] - 1, GAR.dy0 + 4, 2, 3, '#3a3a40');
        var wsp = wheelSprite(8, 0, 'spoke'), bx = X(hang[i][1] - 20), by = Y(GAR.dy0 + 5);
        blit(wsp.c, bx + 5 - 9, by + 19 - 9); blit(wsp.c, bx + 33 - 9, by + 19 - 9);
        blit(bf, bx, by);
      }
      if (CAR.state === 'home') drawVehicle('mini', '', GAR_MID, GAR.base, 1, 0);
    }
    var HEARTS = [];
    function heartsDraw() {
      for (var i = HEARTS.length - 1; i >= 0; i--) {
        var h = HEARTS[i]; h.t++; h.y -= 0.6; h.x += Math.sin(h.t * 0.2 + h.p) * 0.4;
        if (h.t > 60) { HEARTS.splice(i, 1); continue; }
        if (h.t > 0) blit(icon('heart').c, Math.round(X(h.x)) - 3, Math.round(Y(h.y)) - 3);
      }
    }

    /* =================== KARAKTER ÇİZİMİ =================== */
    function sitting(c) { return c.state === 'do' && /Sofa|tv|music|read|beanRead|fireSit|breakfast|lunch|dinner|snack|work|pc/.test(c.act); }
    function charTop(c) { return sitting(c) ? 46 : 54; }
    var HAMMOCK = { x0: BAL.p0 + 2, x1: BAL.p1, y: 318 };
    function hammockDraw(front) {
      var bx = HAMMOCK.x0 - 3, by = HAMMOCK.y - 5, hc = cached('hammock' + (front ? 'F' : 'B') + FS, function () {
        var c = mkHi(HAMMOCK.x1 - HAMMOCK.x0 + 6, 20), x2 = c.getContext('2d'), save = D; x2.translate(-X(bx), -Y(by)); D = x2; hammockPaint(front); D = save; return c; });
      blit(hc, X(bx), Y(by));
    }
    function hammockPaint(front) {
      var h = HAMMOCK, x, n = h.x1 - h.x0;
      if (!front) { lineR(h.x0 - 1, h.y - 3, h.x0 + 1, h.y, 0.4, '#c8b088'); lineR(h.x1 + 1, h.y - 3, h.x1 - 1, h.y, 0.4, '#c8b088');
        R(h.x0 - 1.5, h.y - 3.5, 1.5, 1, '#5a5a62'); R(h.x1, h.y - 3.5, 1.5, 1, '#5a5a62');
        for (x = 0; x <= n; x += 0.25) { var t0 = x / n, y0 = h.y + Math.sin(t0 * Math.PI) * 9; R(h.x0 + x, y0 - 1, 0.25, 0.5, '#8a5a3a'); }
        return; }
      for (x = 0; x <= n; x += 0.25) {
        var t = x / n, sag = Math.sin(t * Math.PI) * 9, y = h.y + sag, band = Math.floor(x / 3) % 3, base = ['#d0603a', '#e8b04a', '#3a8ab8'][band];
        for (var yy = 0; yy < 3.25; yy += 0.25) { var c = mix(base, '#ffffff', yy < 0.5 ? 0.3 : 0); c = mix(c, '#000000', yy / 3.25 * 0.3); if ((Math.floor(x * 4) + Math.floor(yy * 4)) % 4 === 0) c = mix(c, '#000000', 0.12); R(h.x0 + x, y + yy, 0.25, 0.25, c); }
        if (Math.floor(x * 4) % 3 === 0) R(h.x0 + x, y + 3.25, 0.25, 0.75 + (Math.floor(x * 4) % 2) * 0.5, mix(base, '#ffffff', 0.4));
      }
      lineR(h.x0, h.y, h.x0 + 3, h.y + 1, 0.5, '#c8b088'); lineR(h.x1, h.y, h.x1 - 3, h.y + 1, 0.5, '#c8b088');
    }
    function drawChar(c) {
      if (c.inBed || c.inCar || c.biking) return;
      var out = outfitOf(c);
      if (c.held) { blit(sprite(c.id, Math.floor(frame / 3) % 2 ? 'up' : 'wave1', 0, false, out), Math.round(X(c.hx)) - 20, Math.round(Y(c.hy)) - 14); return; }
      var fo = frameOf(c), wy = walkY(c);
      if (fo.lie && c.state === 'do') {
        blit(sprite(c.id, fo.key, 0, false, out), X(HAMMOCK.x0 - 2), Y(HAMMOCK.y + 6) - 47);
        return;
      }
      if (fo.swim && c.state === 'do') {
        var hx = Math.round(X(c.swimX)), hy = Math.round(Y(POOL.y0 + 11));
        blit(sprite(c.id, 'swimHead', 0, c.swimDir < 0, out), hx - 20, hy - 15);
        A(hx - 8, hy - 1, 16, 2, '#7cc8ec');
        var ph = Math.floor(frame / 3) % 2;
        A(hx + (c.swimDir > 0 ? 7 : -10) + ph, hy - 3, 3, 2, '#f0be98');
        A(hx - 11 + ph * 2, hy, 3, 1, '#d8f2ff'); A(hx + 9 - ph * 2, hy, 3, 1, '#d8f2ff');
        return;
      }
      if (fo.spin && c.state === 'do') { var sb = propBox(PROPI.spinbike); blit(sprite(c.id, 'ride', fo.f, false, out), X(sb.x) - 8, Y(FY[PROPI.spinbike.f]) - 53); return; }
      if (fo.basket && c.state === 'do') { var bkx = X(c.x) + (c.dir > 0 ? 6 : -15); A(bkx, Y(wy) - 6, 9, 5, '#a86b3c'); A(bkx, Y(wy) - 6, 9, 1, '#c98a52'); A(bkx + 1, Y(wy) - 8, 3, 2, '#e2483a'); A(bkx + 4, Y(wy) - 8, 3, 2, '#7ccc5a'); A(bkx + 6, Y(wy) - 7, 2, 1, '#f08a2a'); }
      var cvs = sprite(c.id, fo.key, fo.f || 0, !!fo.flip, out);
      if (c.state === 'walk' || !fo.sit) { D.fillStyle = 'rgba(20,12,24,0.2)'; D.fillRect(Math.round(X(c.x)) - 5, Math.round(Y(wy)) - 1, 12, 1.5); D.fillRect(Math.round(X(c.x)) - 3, Math.round(Y(wy)) - 1.5, 8, 0.5); }
      blit(cvs, Math.round(X(c.x)) - 20, Math.round(Y(wy)) - FEET);
      if (c.act === 'trash' && c.state === 'walk') { A(Math.round(X(c.x)) + (c.dir > 0 ? 3 : -8), Math.round(Y(wy)) - 22, 5, 7, '#25282e'); A(Math.round(X(c.x)) + (c.dir > 0 ? 4 : -7), Math.round(Y(wy)) - 23, 3, 1, '#3a3e46'); }
      if (c.act === 'feed' && c.state === 'walk') A(Math.round(X(c.x)) + (c.dir > 0 ? 3 : -8), Math.round(Y(wy)) - 19, 6, 2, '#c0392b');
    }
    function bedBox() { return propBox(PROPI.bed); }
    function sleepHeadPos(c) { var b = bedBox(); return [b.x + (c.id === 'okan' ? 15 : 43), b.y + 8]; }
    function drawSleepers() {
      var any = false, i;
      for (i = 0; i < chars.length; i++) if (chars[i].inBed) {
        any = true;
        var hp = sleepHeadPos(chars[i]);
        blit(sprite(chars[i].id, 'sleepHead', 0, false, 'sweater'), X(hp[0]) - 20, Y(hp[1]) - 13);
      }
      if (any && !PROPI.bed.held) { var b = bedBox(), bf = propSprite('bedFront'); blit(bf.c, X(b.x), Y(b.y + 13)); }
    }

    /* =================== IŞIK / GECE =================== */
    function ceilPts() { var a = [], x; for (x = HOUSE.x0 + 6; x <= HOUSE.x1 - 6; x += 8) a.push([x, Math.ceil(ceilY(x))]); a.push([ROOF.px, Math.ceil(ceilY(ROOF.px))]); a.sort(function (p, q) { return p[0] - q[0]; }); return a; }
    var INTP = null;
    function intPolys() {
      if (INTP) return INTP;
      var x0 = HOUSE.x0 + 6, x1 = HOUSE.x1 - 6, att = [[x0, FLOOR.a + 3]].concat(ceilPts()).concat([[x1, FLOOR.a + 3]]);
      INTP = {
        A: att,
        U: [[x0, 163], [x1, 163], [x1, FLOOR.u + 3], [x0, FLOOR.u + 3]],
        G: [[x0, 237], [x1, 237], [x1, FLOOR.g + 2], [x0, FLOOR.g + 2]],
        R: [[GAR.dx0, GAR.dy0], [GAR.dx1, GAR.dy0], [GAR.dx1, GAR.base], [GAR.dx0, GAR.base]]
      };
      return INTP;
    }
    function poly(pts, rev) {
      var n = pts.length, i;
      if (!rev) { D.moveTo(X(pts[0][0]), Y(pts[0][1])); for (i = 1; i < n; i++) D.lineTo(X(pts[i][0]), Y(pts[i][1])); }
      else { D.moveTo(X(pts[n - 1][0]), Y(pts[n - 1][1])); for (i = n - 2; i >= 0; i--) D.lineTo(X(pts[i][0]), Y(pts[i][1])); }
      D.closePath();
    }
    function floorLit(f) {
      var awake = false, on = false;
      for (var i = 0; i < chars.length; i++) {
        var c = chars[i];
        if (!c.inBed && !c.inCar && !c.biking) awake = true;
        if (!c.inBed && c.f === f) on = true;
      }
      if (f === 2) return on || FIRE.lit;
      if (f === 9) return CAR.state === 'out' || CAR.state === 'in' || anyBike('out') || anyBike('in');
      return awake && (on || f === 0 || f === 1);
    }
    function shade(dk) {
      var w = wcat(), wc = w, i, ext = dk * 0.6 + (w === 'rain' || w === 'snow' ? 0.18 : w === 'cloud' ? 0.06 : 0) * (1 - dk), P2 = intPolys();
      if (ext < 0.01) return;
      D.save();
      D.globalCompositeOperation = 'source-atop';
      D.fillStyle = 'rgba(12,16,46,' + ext.toFixed(3) + ')';
      D.beginPath(); D.rect(0, 0, LW, LH);
      poly(P2.A, true); poly(P2.U, true); poly(P2.G, true); poly(P2.R, true);
      D.fill();
      if (dk > 0.02) {
        var rooms = [['A', 2], ['U', 1], ['G', 0], ['R', 9]];
        for (i = 0; i < rooms.length; i++) {
          var lit = floorLit(rooms[i][1]);
          D.fillStyle = lit ? 'rgba(70,40,10,' + (dk * 0.14).toFixed(3) + ')' : 'rgba(10,12,38,' + (dk * 0.62).toFixed(3) + ')';
          D.beginPath(); poly(P2[rooms[i][0]], false); D.fill();
        }
      }
      /* iç pencerelerden görünen dışarısı da kararır (gece, bulut, yağmur) */
      var wa = Math.max(dk * 0.72, ext);
      if (wc === 'rain' || wc === 'snow') { D.fillStyle = 'rgba(150,160,175,0.55)'; for (i = 0; i < WINDOWS.length; i++) { var w0 = WINDOWS[i]; D.fillRect(X(w0[0]), Y(w0[1]), w0[2], w0[3] - 3); } }
      D.fillStyle = 'rgba(12,16,46,' + wa.toFixed(3) + ')';
      for (i = 0; i < WINDOWS.length; i++) { var wn = WINDOWS[i]; D.fillRect(X(wn[0]), Y(wn[1]), wn[2], wn[3]); }
      D.restore();
    }
    function glow(x, y, r, col) {
      var gr = D.createRadialGradient(x, y, 1, x, y, r);
      gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
      D.fillStyle = gr; D.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    function propGlow(id, dx, dy, r, col) { var p = PROPI[id]; if (!p || p.held) return; var b = propBox(p); glow(X(b.x + dx), Y(b.y + dy), r, col); }
    function lightsDraw(dk) {
      if (dk < 0.2) return;
      var a = dk;
      for (var zi = 0; zi < STREET.length; zi++) { var z = STREET[zi]; if (!z.sp || !z.sp.zombie || z.held) continue;
        var zb = Math.abs(Math.sin(pedFrame(z) / 8 * Math.PI * 2)), ex = z.dir > 0 ? X(z.x) - 20 + 28.5 : X(z.x) - 24 + 44 - 29, ey = Y(z.base) - FEET + 14.5 + zb;
        glow(ex + 0.25, ey + 0.25, 5, 'rgba(255,60,40,' + (0.5 * a).toFixed(3) + ')'); A(ex, ey, 0.5, 0.5, '#ff5a3a'); }
      if (floorLit(0)) { propGlow('lamp', 5, 4, 34, 'rgba(255,210,120,' + (0.34 * a).toFixed(3) + ')'); glow(X(330), Y(262), 36, 'rgba(255,214,140,' + (0.22 * a).toFixed(3) + ')'); }
      if (floorLit(1)) { propGlow('nstand1', 6, 2, 18, 'rgba(255,205,120,' + (0.3 * a).toFixed(3) + ')'); propGlow('nstand2', 6, 2, 18, 'rgba(255,205,120,' + (0.3 * a).toFixed(3) + ')'); glow(X(330), Y(190), 40, 'rgba(255,214,140,' + (0.18 * a).toFixed(3) + ')'); }
      if (floorLit(2) && !FIRE.lit) glow(X(240), Y(128), 44, 'rgba(255,205,140,' + (0.2 * a).toFixed(3) + ')');
      if (anyDo(['work', 'pc'])) propGlow('desk', 30, 5, 22, 'rgba(150,200,255,' + (0.35 * a).toFixed(3) + ')');
      if (anyDo(['tv'])) propGlow('tvset', 14, 8, 28, 'rgba(140,190,255,' + (0.35 * a).toFixed(3) + ')');
      /* sokak lambası, garaj lambaları, durak */
      glow(X(503), Y(304), 26, 'rgba(255,230,150,' + (0.4 * a).toFixed(3) + ')');
      glow(X(GAR.x0 + 4), Y(273), 10, 'rgba(255,220,140,' + (0.5 * a).toFixed(3) + ')'); glow(X(GAR.x1 - 5), Y(273), 10, 'rgba(255,220,140,' + (0.5 * a).toFixed(3) + ')');
      for (var i = 0; i < LIGHTS.length; i++) { var L = LIGHTS[i]; glow(X(L[0] + L[2] * 10), Y(L[1]), 16, 'rgba(255,240,170,' + (0.45 * a).toFixed(3) + ')'); }
    }

    /* =================== GÖKYÜZÜ (arkaya) =================== */
    var clouds = [[40, 26, 1], [200, 14, 0.7], [380, 36, 1.2], [560, 22, 0.9]];
    function discA(cx, cy, r, col) { D.fillStyle = col; for (var y = -r; y <= r; y++) { var w = Math.round(Math.sqrt(r * r - y * y)); D.fillRect(cx - w, cy + y, 2 * w + 1, 1); } }
    function skyBehind(dk) {
      var sky = skyPeriod(), wc = wcat(), night = sky === 'night', i;
      D.globalCompositeOperation = 'destination-over';
      planeDraw(dk);
      if (wc !== 'clear') {
        var ccol = night ? '#3a4672' : sky === 'dusk' ? '#eab8a6' : (wc === 'rain' || wc === 'snow' ? '#c4cad4' : '#fbfcff');
        for (i = 0; i < clouds.length; i++) {
          var cl = clouds[i], cxp = Math.round(((cl[0] + frame * 0.04 * cl[2]) % (LW + 80)) * FS) / FS - 40;
          blit(cloudCanvas(i, ccol), cxp, cl[1] - 8);
        }
      }
      var sun = sunInfo(), moon = moonInfo();
      if (moon && dk > 0.55) { var mc = moonCanvas(moon.p); blit(mc.c, moon.x - mc.r, moon.y - mc.r); glow(moon.x, moon.y, 48, 'rgba(236,236,210,0.22)'); glow(moon.x, moon.y, 22, 'rgba(250,248,225,0.2)'); }
      if (sun && wc !== 'rain' && wc !== 'snow' && !night) {
        var dusk = sky === 'dusk', sc = dusk ? '#ffc070' : '#fff6c0';
        discA(sun.x, sun.y, 7, sc); discA(sun.x, sun.y, 9, mix(sc, '#ffffff', 0.3));
        glow(sun.x, sun.y, 44, dusk ? 'rgba(255,170,90,0.45)' : 'rgba(255,250,210,0.55)'); glow(sun.x, sun.y, 90, dusk ? 'rgba(255,150,80,0.25)' : 'rgba(255,255,230,0.22)');
      }
      if (night) {
        for (i = 0; i < 16; i++) { var s = stars[(i * 5) % stars.length], tw = Math.sin(frame * 0.07 + i * 1.7);
          if (tw > 0.2) { A(s[0], s[1], 0.5, 0.5, '#ffffff'); if (tw > 0.75) { A(s[0] - 1, s[1], 2.5, 0.5, 'rgba(255,255,255,0.7)'); A(s[0], s[1] - 1, 0.5, 2.5, 'rgba(255,255,255,0.7)'); } } }
        if (frame % 900 < 40) { var ft = frame % 900, mx0 = 80 + (Math.floor(frame / 900) * 137) % (LW - 160); for (var q = 0; q < 6; q++) A(mx0 + ft * 3 - q * 2, 20 + ft * 1.2 - q * 0.8, 0.5, 0.5, 'rgba(255,255,255,' + (1 - q / 6) + ')'); }
      }
      var skc = skyCanvas(sky, wc); D.drawImage(skc, 0, 0, LW, LH);
      D.globalCompositeOperation = 'source-over';
    }

    /* =================== ANA ÇİZİM =================== */
    function draw() {
      var dk = darkness(), wc = wcat(), i, c;
      if (!STATIC || staticKey !== worldKey()) buildStatic();
      /* ekran ölçeği = ince ölçek ise doğrudan ekran tuvaline çiz (bir tam kopya az) */
      var direct = k === FS && cv.width === fb.width && cv.height === fb.height, G2 = direct ? ctx : g;
      D = G2;
      G2.setTransform(FS, 0, 0, FS, 0, 0); G2.imageSmoothingEnabled = false; G2.webkitImageSmoothingEnabled = false;
      G2.globalCompositeOperation = 'copy';
      G2.drawImage(STATIC, 0, 0, LW, LH);
      G2.globalCompositeOperation = 'source-over';
      smokeDraw(dk);
      drawGarageContents();
      drawFire();
      var front = [];
      for (i = 0; i < PROPS.length; i++) { var p = PROPS[i]; if (p.held) continue; if (p.f === 3) { front.push(p); continue; } drawProp(p); propOverlay(p); }
      drawSleepers();
      hammockDraw(false);
      birdDraw();
      var yard = [];
      for (i = 0; i < chars.length; i++) { c = chars[i]; if (c.held) continue; if (c.f === 3 && !(frameOf(c).lie && c.state === 'do')) yard.push(c); else drawChar(c); }
      hammockDraw(true);
      if (CAT.f !== 3 && !CAT.held) catDraw();
      for (i = 0; i < front.length; i++) { drawProp(front[i]); propOverlay(front[i]); }
      if (CAT.f === 3 && !CAT.held) catDraw();
      for (i = 0; i < yard.length; i++) drawChar(yard[i]);
      LIGHTS = [];
      var items = streetItems();
      for (i = 0; i < items.length; i++) drawStreetItem(items[i], dk);
      drawHeldThings();
      heartsDraw();

      if (wc === 'rain' || wc === 'snow') {
        for (i = 0; i < 90; i++) {
          var rx = (i * 37 + (wc === 'snow' ? frame * 0.3 : frame * 0.6)) % LW, ry = (i * 23 + frame * (wc === 'rain' ? 4 : 0.8)) % LH;
          var ix = rx - ox, iy = ry - oy;
          if (ix > HOUSE.x0 && ix < HOUSE.x1 && iy > roofY(ix) - 2 && iy < FLOOR.g + 4) continue;
          if (ix > GAR.x0 && ix < GAR.x1 && iy > 218 && iy < GAR.base) continue;
          A(Math.floor(rx), Math.floor(ry), 1, wc === 'rain' ? 3 : 1, wc === 'rain' ? 'rgba(200,220,255,0.8)' : '#ffffff');
        }
      }
      shade(dk);
      lightsDraw(dk);
      if (FIRE.lit) glow(X(302), Y(150), 30 + (frame % 4), 'rgba(255,150,60,' + (0.22 + dk * 0.25).toFixed(3) + ')');
      skyBehind(dk);

      /* büyüt: mantıksal tuval -> ekran */
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = false; ctx.webkitImageSmoothingEnabled = false;
      if (!direct) ctx.drawImage(fb, 0, 0, LW * k, LH * k);
      bubbles();
    }

    /* =================== BALONLAR (tam çözünürlük) =================== */
    function bubbles() {
      var i, c;
      placed = [];
      for (i = 0; i < chars.length; i++) {
        c = chars[i];
        if (!c.bubble) continue;
        if (c.inCar) { if (CAR.state === 'road' || CAR.state === 'out' || CAR.state === 'in') drawBubble(X(CAR.x), Y(CAR.y) - 34, c.bubble); continue; }
        if (c.held) { drawBubble(Math.round(X(c.hx)), Math.round(Y(c.hy)) - 16, c.bubble); continue; }
        if (c.biking) { var BB = bikeOf(c); if (BB.state === 'road' || BB.state === 'out' || BB.state === 'in') drawBubble(Math.round(X(BB.x)), Y(BB.y) - 56, c.bubble); continue; }
        if (c.inBed) { var hp = sleepHeadPos(c); drawBubble(X(hp[0]), Y(hp[1]) - 8, c.bubble); continue; }
        var fo2 = frameOf(c);
        if (fo2.lie && c.state === 'do') { drawBubble(X(HAMMOCK.x0 + 8), Y(HAMMOCK.y) - 6, c.bubble); continue; }
        if (fo2.swim && c.state === 'do') { drawBubble(X(c.swimX), Y(POOL.y0) - 2, c.bubble); continue; }
        drawBubble(X(c.x), Y(walkY(c)) - charTop(c), c.bubble);
      }
      if (CAT.say) drawBubble(Math.round(X(catX())), Math.round(Y(catY())) - 16, CAT.say);
      if (STRAY && STRAY.say) drawBubble(Math.round(X(STRAY.x)), Math.round(Y(STRAY.held ? STRAY.hy : WALK_Y)) - 18, STRAY.say);
      for (i = 0; i < STREET.length; i++) { var s = STREET[i]; if (s.say) { if (--s.say.ttl <= 0) s.say = null; else drawBubble(Math.round(X(s.held ? s.hx : s.x)), Math.round(Y(s.held ? s.hy : s.base)) - (s.type === 'bus' ? 58 : 52), s.say); } }
      if (WSAY && WSAY.ttl-- > 0) drawBubble(X(WSAY.x), Y(WSAY.y), WSAY);
    }
    var ICONS = {
      heart: { pal: { a: '#ff4d6d', b: '#ffffff' }, rows: ['.aa.aa.', 'abaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'] },
      z: { pal: { a: '#7d8ff0' }, rows: ['aaaa', '..a.', '.a..', 'aaaa'] },
      note: { pal: { a: '#2b1b14' }, rows: ['..aaa', '..a.a', '..a..', '..a..', 'aaa..', 'aaa..'] }
    };
    function icon(n) { return cached('icon' + n, function () { return pixSprite(ICONS[n].rows, ICONS[n].pal, false, false); }); }
    /* ekran tuvali üzerinde mantıksal koordinatla çizim */
    function frm(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x * k, y * k, w * k, h * k); }
    function blitK(cvs, x, y) { var s2 = cvs.hr ? k / cvs.hr : k; ctx.drawImage(cvs, Math.round(x) * k, Math.round(y) * k, cvs.width * s2, cvs.height * s2); }
    function wrapText(text, maxW) {
      var words = text.split(' '), lines = [], cur = '';
      for (var i = 0; i < words.length; i++) {
        var t = cur ? cur + ' ' + words[i] : words[i];
        if (cur && ctx.measureText(t).width / k > maxW) { lines.push(cur); cur = words[i]; } else cur = t;
      }
      if (cur) lines.push(cur);
      return lines;
    }
    function drawBubble(cx, bottom, b) {
      if (b.kind === 'z') {
        var a = 48 - b.ttl, z = icon('z');
        blitK(z.c, cx + 6 + Math.floor(a / 8), bottom - 4 - Math.floor(a / 3));
        if (a > 14) blitK(z.c, cx + 11 + Math.floor(a / 10), bottom - 11 - Math.floor(a / 4));
        return;
      }
      var ic = b.kind !== 'text' ? icon(b.kind) : null, fs = 5, lh = 7, lines = [], tw = 0, i;
      ctx.font = (fs * k) + 'px PS2P, "Courier New", monospace';
      if (b.text) { lines = wrapText(b.text, 104); for (i = 0; i < lines.length; i++) tw = Math.max(tw, Math.ceil(ctx.measureText(lines[i]).width / k)); }
      var iw = ic ? ic.w : 0, ih = ic ? ic.h : 0;
      var th = lines.length ? lines.length * lh - 2 : 0;
      var w = tw + iw + (tw && iw ? 3 : 0) + 8, h = Math.max(th, ih) + 8;
      var x = Math.round(cx - w / 2), y = Math.round(bottom - h - 3);
      if (x < 1) x = 1; if (x + w > LW - 1) x = LW - 1 - w;
      for (var q = 0; q < placed.length; q++) {
        var pr = placed[q];
        if (x < pr[0] + pr[2] + 1 && x + w + 1 > pr[0] && y < pr[1] + pr[3] + 2 && y + h + 2 > pr[1]) y = pr[1] - h - 3;
      }
      if (y < 2) y = 2;
      placed.push([x, y, w, h]);
      frm(x + 1, y, w - 2, h, '#2b1b14'); frm(x, y + 1, w, h - 2, '#2b1b14');
      frm(x + 1, y + 1, w - 2, h - 2, '#ffffff'); frm(x + 1, y + h - 2, w - 2, 1, '#e6e0d6');
      var tx = Math.min(Math.max(Math.round(cx) - 1, x + 2), x + w - 4);
      frm(tx, y + h, 3, 1, '#2b1b14'); frm(tx + 1, y + h - 1, 1, 1, '#ffffff'); frm(tx + 1, y + h + 1, 1, 1, '#2b1b14');
      var px = x + 4;
      if (ic) { blitK(ic.c, px, y + Math.round((h - ih) / 2)); px += iw + 3; }
      ctx.fillStyle = '#2b1b14'; ctx.textBaseline = 'top';
      for (i = 0; i < lines.length; i++) ctx.fillText(lines[i], px * k, (y + 4 + i * lh) * k);
    }

    /* =================== DÖNGÜ =================== */
    /* Otomatik kalite: iPad yetişemezse (kare aralığı uzarsa) ince çizimi 2x'e düşür */
    var lastLoop = 0, lagSum = 0, lagN = 0, lagWin = 0;
    function perfWatch() {
      var t = Date.now(), dt = t - lastLoop; lastLoop = t;
      if (document.hidden || dt > 1500 || dt <= 0) { lagSum = lagN = 0; return; }
      lagSum += dt; lagN++;
      if (lagN >= 40) { lagWin++; if (lagWin > 2 && FS > 2 && lagSum / lagN > 200) { FS = 2; layout(); } lagSum = lagN = 0; }
    }
    function loop() {
      perfWatch();
      frame++;
      if (frame % 8 === 0 && (window.innerWidth !== lastW || window.innerHeight !== lastH)) layout();
      if (bikeDay !== dayKey()) { bikeDay = dayKey(); bikeDone = false; TRASH.n = 0; }
      for (var i = 0; i < chars.length; i++) stepChar(chars[i]);
      if (frame % 4 === 0) tasksStep();
      carStep(); catStep(); birdStep(); streetStep(); planeStep(); smokeStep(); dialogStep();
      draw();
    }
    function setupChars() {
      var ids = who === 'ikisi' ? ['okan', 'filiz'] : [who === 'kadin' ? 'filiz' : 'okan'];
      chars = []; CAR.state = 'home'; CAR.x = GAR_MID; CAR.y = GAR.base; CAR.dest = ''; CAR.ret = false;
      BIKES.okan.state = BIKES.filiz.state = 'home'; BIKES.okan.ret = BIKES.filiz.ret = false;
      FIRE.task = null;
      if (curT() < 12 && hourF() >= 8 && hourF() < 23) FIRE.lit = true;
      for (var i = 0; i < ids.length; i++) chars.push(newChar(ids[i]));
      for (i = 0; i < chars.length; i++) setAct(chars[i], desired(chars[i]), true);
    }
    function startScene() {
      if (running) return;
      running = true;
      cv.style.display = 'block';
      if (!PROPS.length) loadProps();
      layout();
      setupChars();
      loop();
      timer = setInterval(loop, 125);
    }
    function stopScene() {
      if (!running) return;
      running = false;
      clearInterval(timer); timer = null;
      cv.style.display = 'none';
    }
