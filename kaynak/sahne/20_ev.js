    /* =================== DÜNYA: orman, ev, bahçe, yol (koddan) ===================
       Sahne koordinatları 512 x 397. Önemli çizgiler:
         zemin kat zemini 306, üst kat 232, çatı katı 160, balkon 232, bahçe yürüyüşü 347,
         kaldırım yürüyüşü 357, yol 366–397 (uzak şerit 378, yakın şerit 395).
       Ev x 120–404, garaj x 404–508, sera x 2–70, balkon x 74–120 (altında hamak). */
    var FLOOR = { g: 306, u: 232, a: 160, yard: 347, walk: 357 };
    var HOUSE = { x0: 120, x1: 404 };
    var ROOF = { px: 262, py: 50, ex0: 104, ex1: 420 };
    var GAR = { x0: 404, x1: 508, y0: 250, base: 322, dx0: 412, dx1: 500, dy0: 260 };
    var POOL = { x0: 276, x1: 372, y0: 320, y1: 345 };
    var STOP = { x: 150, bx0: 158, bx1: 182 };
    /* Çatının üst yüzeyi (x'e göre y) */
    function roofY(x) { var s = (130 - ROOF.py) / (ROOF.px - ROOF.ex0); return ROOF.py + Math.abs(x - ROOF.px) * s; }
    function ceilY(x) { return roofY(x) + 8; }

    /* ---------- Yardımcı çizimler ---------- */
    function hline(x0, x1, y, col) { R(x0, y, x1 - x0, 1, col); }
    function frameBox(x, y, w, h, col, lineC) { R(x, y, w, h, lineC || PAL.ink); R(x + 1, y + 1, w - 2, h - 2, col); }
    /* Basit doku: seyrek koyu/açık noktalar */
    /* ince (0.25) benekler */
    function speckle(x, y, w, h, col, dens, seed) {
      D.fillStyle = col;
      for (var j = 0; j < h * 4; j++) for (var i = 0; i < w * 4; i++) if (rand01(seed + (x * 4 + i) * 7.13 + (y * 4 + j) * 3.71) < dens) D.fillRect(ox + x + i / 4, oy + y + j / 4, 0.25, 0.25);
    }
    /* kalın çizgi (0.25 adımlı) */
    function lineR(x0, y0, x1, y1, th, col) {
      D.fillStyle = col;
      var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 4));
      for (var i = 0; i <= n; i++) { var t = i / n; D.fillRect(ox + Math.round((x0 + (x1 - x0) * t - th / 2) * 4) / 4, oy + Math.round((y0 + (y1 - y0) * t - th / 2) * 4) / 4, th, th); }
    }

    /* ---------- Ağaçlar ---------- */
    function leafCols(far) {
      var s = season(), L;
      if (s === 'guz') L = [['#6a3a16', '#a8562a', '#d88a3a', '#f2c460'], ['#4a4a1e', '#7a7a2a', '#a8a042', '#d8d070'], [PAL.leafD, PAL.leaf, PAL.leafL, PAL.leafLL]];
      else if (s === 'kis') L = [['#4a4038', '#5e5248', '#6e6258', '#80746a']];
      else if (s === 'ilk') L = [[PAL.leafD, '#4e9440', '#78bc4e', '#a8dc6a'], ['#3a6a34', '#5aa046', '#86c45a', '#f2b8c8']];
      else L = [[PAL.leafD, PAL.leaf, PAL.leafL, PAL.leafLL], ['#2a5226', '#457c32', '#6aa042', '#94c456']];
      if (far) for (var i = 0; i < L.length; i++) L[i] = [mix(L[i][0], PAL.haze, 0.55), mix(L[i][1], PAL.haze, 0.55), mix(L[i][2], PAL.haze, 0.5), mix(L[i][3], PAL.hazeL, 0.5)];
      return L;
    }
    function pine(x, base, h, far, seed) {
      var cD = far ? mix(PAL.pineD, PAL.haze, 0.55) : PAL.pineD, c = far ? mix(PAL.pine, PAL.haze, 0.55) : PAL.pine, cL = far ? mix(PAL.pineL, PAL.hazeL, 0.5) : PAL.pineL;
      var cDD = mix(cD, '#000000', far ? 0.1 : 0.3), cLL = mix(cL, '#e8f0c0', far ? 0.1 : 0.25);
      var top = base - h, tr = far ? mix('#4a3020', PAL.haze, 0.5) : '#4a3020', tw = Math.max(1.5, h / 22);
      R(x - tw / 2, base - h * 0.2, tw, h * 0.2, tr); R(x + tw / 4, base - h * 0.2, tw / 4, h * 0.2, mix(tr, '#000000', 0.35));
      var tiers = Math.max(3, Math.round(h / 10)), y, snow = season() === 'kis' && wcat() === 'snow' && !far;
      for (y = top; y < base - h * 0.12; y += 0.25) {
        var t = (y - top) / (h * 0.88), tier = Math.floor(t * tiers), tt = t * tiers - tier;
        var w = (h * 0.33) * (0.22 + 0.78 * t) * (0.55 + 0.45 * tt) + 0.6;
        var jl = (rand01(seed * 13.1 + y * 7.3) - 0.5) * 1.6 * tt, jr = (rand01(seed * 5.7 + y * 9.1) - 0.5) * 1.6 * tt;
        var xl = x - w + jl, xr = x + w + jr, ww = xr - xl;
        R(xl, y, ww * 0.3, 0.25, cL); R(xl + ww * 0.3, y, ww * 0.32, 0.25, c); R(xl + ww * 0.62, y, ww * 0.38, 0.25, cD);
        if (tt > 0.82) R(xl + 0.5, y, ww - 1, 0.25, tt > 0.93 ? cDD : cD);
        if (tt < 0.25 && tier > 0) R(x - w * 0.5, y, w * 0.6, 0.25, cDD);
        if (!far && rand01(seed + y * 3.3) < 0.5) R(xl + 0.4 + rand01(seed + y * 5.1) * ww * 0.35, y, 0.5, 0.25, cLL);
        if (snow && tt < 0.12 && tier > 0) R(xl + 0.5, y, ww * 0.7, 0.25, '#f4f8ff');
      }
      R(x - 0.25, top - 1, 0.5, 1.25, c);
    }
    /* çıplak ağaç dalları (kış) */
    function branchR(x, y, ang, len, th, depth, seed, col) {
      var x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len;
      lineR(x, y, x1, y1, th, col);
      if (depth <= 0 || th < 0.3) { return; }
      var n = 2 + (rand01(seed) < 0.4 ? 1 : 0);
      for (var i = 0; i < n; i++) {
        var a2 = ang + (i - (n - 1) / 2) * (0.45 + rand01(seed + i) * 0.35) + (rand01(seed * 3 + i) - 0.5) * 0.3;
        branchR(x1, y1, a2, len * (0.62 + rand01(seed + i * 7) * 0.18), th * 0.66, depth - 1, seed * 1.7 + i + 1, col);
      }
    }
    function roundTree(x, base, r, far, seed) {
      var Ls = leafCols(far), L = Ls[Math.floor(rand01(seed) * Ls.length)], trunk = far ? mix('#5a3a22', PAL.haze, 0.5) : '#5a3a22';
      var th = r * 1.1, tW = Math.max(1.5, r / 4.5);
      R(x - tW / 2, base - th, tW, th, trunk); R(x - tW / 2, base - th, tW * 0.35, th, mix(trunk, '#ffffff', 0.12)); R(x + tW * 0.2, base - th, tW * 0.3, th, mix(trunk, '#000000', 0.3));
      for (var bk = 0; bk < th; bk += 1.5) R(x - tW / 2 + rand01(seed + bk) * tW * 0.8, base - th + bk, 0.25, 1, mix(trunk, '#000000', 0.35));
      var cy = base - th - r + 2, bare = season() === 'kis';
      if (bare) {
        var bc = far ? trunk : '#4a3626';
        for (var b = 0; b < 4; b++) branchR(x, base - th * 0.6, -Math.PI / 2 + (b - 1.5) * 0.42, r * 0.75, tW * 0.7, far ? 2 : 4, seed * 3.1 + b, bc);
        return;
      }
      var N = Math.round(r * r * 0.9), i, pts = [];
      for (i = 0; i < N; i++) { var a = rand01(seed + i * 1.37) * Math.PI * 2, d = Math.sqrt(rand01(seed + i * 2.71)), px = x + Math.cos(a) * d * r * 1.15, py = cy + Math.sin(a) * d * r * 0.9; pts.push([px, py, 0.9 + rand01(seed + i * 4.1) * 1.3]); }
      for (i = 0; i < N; i++) discS(pts[i][0] + 0.5, pts[i][1] + 0.6, pts[i][2], L[0]);
      for (i = 0; i < N; i++) discS(pts[i][0], pts[i][1], pts[i][2] * 0.85, L[1]);
      for (i = 0; i < N; i++) { var lt = (-(pts[i][0] - x) - (pts[i][1] - cy)) / r; if (lt > -0.1) discS(pts[i][0] - 0.3, pts[i][1] - 0.35, pts[i][2] * 0.55, L[2]); if (lt > 0.55) discS(pts[i][0] - 0.5, pts[i][1] - 0.5, pts[i][2] * 0.28, L[3]); }
      if (season() === 'ilk' && L[3] === '#f2b8c8') speckle(Math.round(x - r), Math.round(cy - r), Math.round(r * 2), Math.round(r * 1.6), '#ffffff', 0.02, seed + 3);
    }
    /* Doldurulmuş disk (0.25 adımlı) */
    function discS(cx, cy, r, col) {
      D.fillStyle = col;
      for (var y = -r; y <= r; y += 0.25) { var w = Math.sqrt(Math.max(0, r * r - y * y)); D.fillRect(ox + Math.round((cx - w) * 4) / 4, oy + Math.round((cy + y) * 4) / 4, Math.round(w * 8) / 4 + 0.25, 0.25); }
    }
    function bush(x, base, r, seed, flowers) {
      var L = leafCols(false)[0], i;
      if (season() === 'kis') L = ['#2c4a30', '#3a5e3a', '#4e7448', '#62885a'];
      R(x - r - 0.5, base - 0.75, r * 2 + 1.5, 0.75, 'rgba(0,0,0,0.2)');
      var N = Math.round(r * r * 1.2), pts = [];
      for (i = 0; i < N; i++) { var a = Math.PI + rand01(seed + i * 1.3) * Math.PI, d = Math.sqrt(rand01(seed + i * 2.9)); pts.push([x + Math.cos(a) * d * r, base - 1 + Math.sin(a) * d * r * 1.05, 0.8 + rand01(seed + i * 5.3) * 0.9]); }
      for (i = 0; i < N; i++) discS(pts[i][0] + 0.4, pts[i][1] + 0.4, pts[i][2], L[0]);
      for (i = 0; i < N; i++) discS(pts[i][0], pts[i][1], pts[i][2] * 0.8, L[1]);
      for (i = 0; i < N; i++) { var lt = (-(pts[i][0] - x) - (pts[i][1] - base + r)) / r; if (lt > 0) discS(pts[i][0] - 0.3, pts[i][1] - 0.3, pts[i][2] * 0.5, L[2]); if (lt > 0.7) discS(pts[i][0] - 0.4, pts[i][1] - 0.4, pts[i][2] * 0.25, L[3]); }
      if (flowers && season() !== 'kis') {
        for (i = 0; i < r * 1.5; i++) { var fx = x - r + 1 + rand01(seed + i) * (2 * r - 2), fy = base - r * 1.6 + rand01(seed + i * 3) * r; discS(fx, fy, 0.6, flowers); R(fx - 0.125, fy - 0.125, 0.25, 0.25, PAL.yelL); }
      }
    }

    /* ---------- Gökyüzü (dönem + hava ile önbellekli) ---------- */
    var SKYC = {};
    function skyColors(sky, wc) {
      if (sky === 'night') return ['#050920', '#101a46', '#25336a'];
      if (sky === 'dusk') return ['#33397e', '#a8608e', '#ffaa62'];
      if (wc === 'rain' || wc === 'snow') return ['#5a687e', '#8693a6', '#b4bec9'];
      if (wc === 'cloud') return ['#6299d0', '#98c2e6', '#d6e9f5'];
      return ['#3a8fe2', '#78bdf3', '#d2eeff'];
    }
    var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    /* Gökyüzü: ince çözünürlükte, düzenli (Bayer) titreşimli bant geçişi; gece Samanyolu + yıldız tarlası */
    function skyCanvas(sky, wc) {
      var key = sky + wc;
      if (SKYC[key]) return SKYC[key];
      var W2 = LW * FS, H2 = LH * FS, c = mkCanvas(W2, H2), x2 = c.getContext('2d'), col = skyColors(sky, wc);
      var hz = Math.max(2, Y(300) * FS), N = 20, bands = [], i, x, y;
      for (i = 0; i < N; i++) { var t = i / (N - 1), cc = t < 0.55 ? mix(col[0], col[1], t / 0.55) : mix(col[1], col[2], (t - 0.55) / 0.45); bands.push(rgbOf(cc)); }
      var im = x2.createImageData(W2, H2), d = im.data, o = 0;
      var night = sky === 'night';
      for (y = 0; y < H2; y++) {
        var v = Math.min(1, y / hz) * (N - 1), b0 = Math.floor(v), fr = v - b0;
        for (x = 0; x < W2; x++) {
          var bi = fr * 16 > BAYER[(x & 3) + (y & 3) * 4] + 0.5 ? Math.min(N - 1, b0 + 1) : b0, cb = bands[bi];
          var r = cb[0], gg = cb[1], bb = cb[2];
          if (night) {
            /* Samanyolu: köşegen, yumuşak, düzensiz bulutsu bant */
            var u = (x / W2 - 0.34) - (y / hz) * 0.42 + Math.sin(y / hz * 5) * 0.03, dist = Math.abs(u) / 0.12;
            if (dist < 1 && y < hz) {
              var n = rand01(Math.floor(x / 3) * 7.1 + Math.floor(y / 3) * 13.7), f2 = (1 - dist) * (1 - dist) * (0.5 + 0.7 * n) * (1 - y / hz);
              if (f2 * 16 > BAYER[(x & 3) + (y & 3) * 4] * 0.9) { r += 20; gg += 23; bb += 34; }
              if (rand01(x * 1.37 + y * 7.91) > 0.992 - (1 - dist) * 0.012) { r = 225; gg = 228; bb = 250; }
            }
          }
          d[o] = r; d[o + 1] = gg; d[o + 2] = bb; d[o + 3] = 255; o += 4;
        }
      }
      if (night) {
        var STC = [[255, 255, 255], [200, 214, 255], [255, 236, 200], [180, 196, 250]];
        for (i = 0; i < 520; i++) {
          var sx = Math.floor(rand01(i * 3.1 + 5) * W2), sy = Math.floor(Math.pow(rand01(i * 7.7 + 9), 1.4) * hz * 0.95);
          var sc = STC[i % 4], br = 0.35 + 0.65 * rand01(i + 77), q = (sy * W2 + sx) * 4;
          d[q] = Math.round(d[q] + (sc[0] - d[q]) * br); d[q + 1] = Math.round(d[q + 1] + (sc[1] - d[q + 1]) * br); d[q + 2] = Math.round(d[q + 2] + (sc[2] - d[q + 2]) * br);
        }
      }
      x2.putImageData(im, 0, 0);
      c.hr = FS;
      SKYC[key] = c;
      return c;
    }
    /* Bulut: gölgeli, ışık sol üstten; ince çözünürlükte */
    function cloudCanvas(i, col) {
      return cached('cl' + i + col, function () {
        var w = 34 + Math.floor(rand01(i + 3) * 26), h = 18, G = new Grid(w + 4, h), base = h - 3;
        var hi = mix(col, '#ffffff', 0.45), sh = mix(col, '#6a7898', 0.28), sh2 = mix(col, '#5a6888', 0.42), puffs = [], k, n = 4 + (i % 3);
        for (k = 0; k < n; k++) { var px = 6 + (w - 10) * k / (n - 1), pr = 4 + rand01(i * 9 + k) * 4 + (k > 0 && k < n - 1 ? 2.5 : 0); puffs.push([px, base - pr * 0.6, pr]); }
        for (k = 0; k < n; k++) G.ell(puffs[k][0] + 0.8, puffs[k][1] + 1.2, puffs[k][2], puffs[k][2] * 0.9, sh2, base + 0.5);
        for (k = 0; k < n; k++) G.ell(puffs[k][0] + 0.4, puffs[k][1] + 0.6, puffs[k][2], puffs[k][2] * 0.9, sh, base);
        for (k = 0; k < n; k++) G.ell(puffs[k][0], puffs[k][1], puffs[k][2] - 0.4, puffs[k][2] * 0.9 - 0.4, col, base - 1);
        for (k = 0; k < n; k++) G.ell(puffs[k][0] - 1, puffs[k][1] - 1.2, puffs[k][2] * 0.55, puffs[k][2] * 0.45, hi);
        return G.toCanvas(false);
      });
    }

    /* ---------- Sabit dünya katmanı ---------- */
    var STATIC = null, staticKey = '';
    function worldKey() { return season() + (wcat() === 'snow' ? 'S' : '') + LW + 'x' + LH; }
    function buildStatic() {
      var c = mkHi(LW, LH), save = D;
      WINDOWS.length = 0;
      D = c.getContext('2d');
      drawForest();
      drawGround();
      drawHouse();
      drawGarage();
      drawGreenhouse();
      drawBalcony();
      drawPool();
      drawYardDetails();
      drawStopStatic();
      D = save;
      STATIC = c; staticKey = worldKey();
    }

    function drawForest() {
      var L0 = -ox - 4, L1 = LW - ox + 4, i, x;
      /* uzak tepeler */
      for (x = L0; x < L1; x += 0.25) {
        var hy = 214 + Math.sin(x * 0.021) * 10 + Math.sin(x * 0.057 + 1) * 5 + Math.sin(x * 0.4) * 0.6;
        hy = Math.round(hy * 4) / 4;
        for (var hq = 0; hq < 6; hq++) R(x, hy + hq * 0.25, 0.25, 0.25, mix(PAL.hazeL, '#ffffff', 0.25 * (1 - hq / 6)));
        R(x, hy + 1.5, 0.25, 330 - hy, PAL.hazeL);
        if (rand01(x * 3.7) < 0.35) R(x, hy - 0.5 - rand01(x * 9.1) * 1.5, 0.25, 2, mix(PAL.hazeL, PAL.haze, 0.5));
        var hy2 = Math.round((236 + Math.sin(x * 0.03 + 2) * 8 + Math.sin(x * 0.09) * 3 + Math.sin(x * 0.5) * 0.5) * 4) / 4;
        R(x, hy2, 0.25, 330 - hy2, PAL.haze);
        if (rand01(x * 5.3) < 0.5) R(x, hy2 - 0.5 - rand01(x * 2.9) * 2, 0.25, 3, mix(PAL.haze, PAL.hazeD, 0.4));
      }
      /* uzak ağaç sırası */
      for (i = 0, x = L0; x < L1; i++) {
        var s = rand01(i * 1.7 + 5);
        if (s < 0.55) pine(x, 262 + Math.round(rand01(i + 9) * 8), 30 + Math.round(rand01(i + 3) * 16), true, i);
        else roundTree(x, 266 + Math.round(rand01(i + 9) * 6), 9 + Math.round(rand01(i + 4) * 4), true, i);
        x += 9 + Math.round(rand01(i + 2) * 8);
      }
      R(L0, 266, L1 - L0, 64, PAL.hazeD);
      /* orta sıra: evin arkasında ve iki yanda */
      for (i = 0, x = L0; x < L1; i++) {
        var behind = x > HOUSE.x0 + 10 && x < HOUSE.x1 - 10;
        var s2 = rand01(i * 2.3 + 11);
        if (!behind || s2 < 0.5) {
          if (s2 < 0.5) pine(x, 302 + Math.round(rand01(i + 1) * 6), 52 + Math.round(rand01(i + 7) * 30), false, i + 50);
          else roundTree(x, 304, 14 + Math.round(rand01(i + 8) * 6), false, i + 50);
        }
        x += 14 + Math.round(rand01(i + 6) * 12);
      }
      /* geniş ekran: iki yanda sık, yakın orman */
      if (ox > 0) {
        for (i = 0; i < 60; i++) {
          var sx = L0 + rand01(i * 5.1) * (ox + 6), sx2 = IW - 6 + rand01(i * 6.3) * (LW - ox - IW + 10);
          var big = 70 + Math.round(rand01(i + 13) * 40);
          if (sx < -6) { if (rand01(i + 2) < 0.6) pine(Math.round(sx), 340 + Math.round(rand01(i) * 8), big, false, i + 90); else roundTree(Math.round(sx), 344, 18 + Math.round(rand01(i) * 8), false, i + 90); }
          if (sx2 > IW + 6) { if (rand01(i + 3) < 0.6) pine(Math.round(sx2), 340 + Math.round(rand01(i + 1) * 8), big, false, i + 190); else roundTree(Math.round(sx2), 344, 18 + Math.round(rand01(i + 4) * 8), false, i + 190); }
        }
      }
    }

    function drawGround() {
      var L0 = -ox - 4, L1 = LW - ox + 4, x, y, snow = wcat() === 'snow';
      var gC = snow ? '#e8eef4' : season() === 'guz' ? '#7a9440' : season() === 'kis' ? '#6a8a48' : PAL.grass;
      var gD = snow ? '#c8d4e0' : season() === 'guz' ? '#5e7430' : PAL.grassD, gL = snow ? '#ffffff' : season() === 'guz' ? '#98ac54' : PAL.grassL;
      /* çimen */
      R(L0, 308, L1 - L0, 46, gC);
      for (y = 0; y < 46; y += 0.5) { var gt = y / 46; R(L0, 308 + y, L1 - L0, 0.5, mix(mix(gD, gC, 0.35), gC, Math.min(1, gt * 1.6))); }
      if (!snow) for (x = L0 - (L0 % 16) - 16; x < L1; x += 16) R(x, 312, 8, 40, 'rgba(255,255,230,0.05)');
      R(L0, 308, L1 - L0, 2, gL);
      speckle(L0, 310, L1 - L0, 42, gD, 0.06, 1);
      speckle(L0, 310, L1 - L0, 42, gL, 0.05, 2);
      /* çimen kenarında küçük tutamlar */
      for (x = L0; x < L1; x += 3) if (rand01(x * 1.3) < 0.5) R(x, 350 - Math.round(rand01(x) * 2), 1, 2, gD);
      /* kaldırım */
      R(L0, 352, L1 - L0, 11, PAL.walk);
      R(L0, 352, L1 - L0, 1, PAL.walkL);
      for (x = L0 - (L0 % 12) - 12; x < L1; x += 12) { R(x, 352, 1, 11, PAL.walkD); R(x + 6, 357, 1, 6, PAL.walkD); }
      R(L0, 357, L1 - L0, 1, PAL.walkD);
      speckle(L0, 353, L1 - L0, 9, PAL.walkD, 0.03, 3);
      /* kaldırımın arkasında çimene düşen hafif gölge yok; önde bordür: üst yüz + dik yüz + yola gölge */
      R(L0, 362.5, L1 - L0, 0.5, '#efe8da');
      R(L0, 363, L1 - L0, 1, PAL.curb); R(L0, 363, L1 - L0, 0.5, '#d8d2c6');
      R(L0, 364, L1 - L0, 2, '#a7a297'); R(L0, 365.5, L1 - L0, 0.5, PAL.curbD);
      for (x = L0 - (L0 % 18) - 18; x < L1; x += 18) R(x, 363, 0.5, 3, PAL.curbD);
      /* asfalt */
      R(L0, 366, L1 - L0, 31 + Math.max(0, LH - Y(397)), PAL.asph);
      for (y = 0; y < 31; y += 0.5) R(L0, 366 + y, L1 - L0, 0.5, mix('#41414b', PAL.asph, Math.min(1, y / 10)));
      R(L0, 366, L1 - L0, 1, 'rgba(10,10,20,0.45)'); R(L0, 367, L1 - L0, 1.5, 'rgba(10,10,20,0.18)');
      R(L0, 368.5, L1 - L0, 0.5, 'rgba(240,240,240,0.55)');
      R(L0, 373, L1 - L0, 3, 'rgba(255,255,255,0.03)'); R(L0, 380, L1 - L0, 3, 'rgba(255,255,255,0.03)'); R(L0, 389, L1 - L0, 3, 'rgba(255,255,255,0.03)'); R(L0, 392, L1 - L0, 3, 'rgba(255,255,255,0.03)');
      speckle(L0, 368, L1 - L0, 29, PAL.asphL, 0.05, 4);
      speckle(L0, 368, L1 - L0, 29, PAL.asphD, 0.05, 5);
      for (x = L0 - (L0 % 24) - 24; x < L1; x += 24) { R(x, 385, 12, 1, PAL.dash); R(x, 385.5, 12, 0.5, '#c8b880'); }
      for (x = L0; x < L1; x += 37) if (rand01(x * 3.3) < 0.35) { var cx3 = x + rand01(x) * 20, cy3 = 370 + rand01(x * 1.7) * 22; for (var cq = 0; cq < 6; cq++) R(cx3 + cq * 0.5 + (cq % 2) * 0.5, cy3 + cq * 0.5, 0.5, 0.5, '#2e2e36'); }
      /* rögar kapakları */
      var mh = [92, 330];
      for (var i = 0; i < mh.length; i++) { R(mh[i] - 6, 374, 13, 3, PAL.asphD); R(mh[i] - 5, 374, 11, 1, '#5e5e68'); R(mh[i] - 3, 375, 2, 1, '#2e2e36'); R(mh[i] + 1, 375, 2, 1, '#2e2e36'); }
      if (snow) { R(L0, 352, L1 - L0, 2, '#ffffff'); speckle(L0, 366, L1 - L0, 4, '#ffffff', 0.4, 7); }
    }

    /* ---------- EV ---------- */
    function wallpaper(x0, y0, x1, y1, c1, c2, kind) {
      R(x0, y0, x1 - x0, y1 - y0, c1);
      var x, y;
      if (kind === 'stripe') for (x = x0 + 2; x < x1; x += 6) R(x, y0, 2, y1 - y0, c2);
      if (kind === 'dots') for (y = y0 + 3; y < y1; y += 6) for (x = x0 + ((y / 6) % 2 ? 2 : 5); x < x1; x += 6) R(x, y, 1, 1, c2);
      if (kind === 'plank') for (x = x0 + 5; x < x1; x += 7) R(x, y0, 1, y1 - y0, c2);
      if (kind === 'tile') { for (y = y0 + 4; y < y1; y += 5) R(x0, y, x1 - x0, 1, c2); for (y = y0; y < y1; y += 5) for (x = x0 + ((y - y0) / 5 % 2 ? 3 : 0); x < x1; x += 6) R(x, y, 1, 5, c2); }
      R(x0, y0, x1 - x0, 2, mix(c1, '#000000', 0.12));
    }
    function woodFloor(x0, x1, y, h) {
      R(x0, y, x1 - x0, h, PAL.woodM); R(x0, y, x1 - x0, 1, PAL.woodLL); R(x0, y + 1, x1 - x0, 1, PAL.woodL);
      for (var x = x0 + 3; x < x1; x += 11) R(x, y + 1, 1, 1, PAL.wood);
      R(x0, y + h - 1, x1 - x0, 1, PAL.woodD);
    }
    /* Derinlik yardımcıları (ışık sol üstten) */
    function shadeBand(x0, y0, w, h, a0, a1, vert) {
      var n = Math.max(1, Math.round((vert ? w : h) * 2));
      for (var i = 0; i < n; i++) { var t = i / Math.max(1, n - 1), al = a0 + (a1 - a0) * t;
        D.fillStyle = 'rgba(20,14,30,' + al.toFixed(3) + ')';
        if (vert) D.fillRect(ox + x0 + i / 2, oy + y0, 0.5, h); else D.fillRect(ox + x0, oy + y0 + i / 2, w, 0.5); }
    }
    /* oda köşe gölgesi: tavan altı + iki yan köşe */
    function roomAO(x0, y0, x1, y1) {
      shadeBand(x0, y0, x1 - x0, 5, 0.22, 0, false);
      shadeBand(x0, y0, 4, y1 - y0, 0.14, 0, true);
      shadeBand(x1 - 6, y0, 6, y1 - y0, 0, 0.2, true);
    }
    /* zemin üst yüzü: arkadan öne açılan, ufuk noktasına koşan tahtalar */
    function floorTop(x0, x1, y, h, c0, c1, seam) {
      var vx = (HOUSE.x0 + HOUSE.x1) / 2, i, j;
      for (j = 0; j < h * 2; j++) R(x0, y - h + j / 2, x1 - x0, 0.5, mix(c0, c1, j / (h * 2 - 1)));
      for (i = x0 - 40; i < x1 + 40; i += 9) for (j = 0; j < h * 2; j++) {
        var t = (j + 0.5) / (h * 2), xx = vx + (i - vx) * (0.86 + 0.14 * t);
        if (xx >= x0 && xx < x1 - 0.5) R(xx, y - h + j / 2, 0.5, 0.5, seam);
      }
    }
    function skirting(x0, x1, y) { R(x0, y - 3, x1 - x0, 3, PAL.cream); R(x0, y - 3, x1 - x0, 1, '#ffffff'); R(x0, y - 1, x1 - x0, 1, '#d8ccb0'); }
    /* Pencere: dışarısı (gök + ağaç) görünür; gece ayrıca karartılır */
    var WINDOWS = [];
    function windowView(x, y, w, h, opt) {
      opt = opt || {};
      WINDOWS.push([x, y, w, h]);
      var fr = opt.frame || PAL.cream, frS = mix(fr, '#000000', 0.18), frL = mix(fr, '#ffffff', 0.5), j, i;
      R(x - 2.5, y - 2.5, w + 5, h + 5, 'rgba(40,20,10,0.12)');
      R(x - 2, y - 2, w + 4, h + 4, fr); R(x - 2, y - 2, w + 4, 0.5, frL); R(x - 2, y - 2, 0.5, h + 4, frL); R(x + w + 1.5, y - 2, 0.5, h + 4, frS); R(x - 2, y + h + 1.5, w + 4, 0.5, frS);
      R(x - 0.5, y - 0.5, w + 1, h + 1, frS);
      /* manzara: gök, uzak tepe, ağaç kümeleri */
      for (j = 0; j < h; j += 0.25) R(x, y + j, w, 0.25, mix('#6ab4ec', '#d4eefc', j / h));
      for (i = 0; i < w; i += 0.25) { var hh = 4 + Math.sin((x + i) * 0.25) * 1.5 + Math.sin((x + i) * 0.7) * 0.6; R(x + i, y + h - hh, 0.25, hh, '#8ab8a0'); }
      for (i = -1; i < w; i += 2.2) { var tr = 1.6 + rand01(x * 3 + i) * 1.4, ty = y + h - 3 - rand01(x + i * 2) * 2.5; discS(x + i + 1, ty, tr, '#3a7a4e'); discS(x + i + 0.6, ty - 0.5, tr * 0.6, '#5a9a5e'); }
      R(x, y + h - 2, w, 2, '#3a6e44'); R(x, y + h - 2, w, 0.25, '#5a8e5a');
      /* yansıma */
      for (j = 0; j < h; j += 0.25) { var rx = (j * 0.8) % (w + 6); R(x + rx, y + j, 1.5, 0.25, 'rgba(255,255,255,0.22)'); R(x + rx + 3, y + j, 0.5, 0.25, 'rgba(255,255,255,0.18)'); }
      /* kayıtlar */
      R(x + Math.floor(w / 2) - 0.5, y, 1.25, h, fr); R(x + Math.floor(w / 2) + 0.5, y, 0.25, h, frS);
      if (h > 14) { R(x, y + Math.floor(h / 2) - 0.5, w, 1.25, fr); R(x, y + Math.floor(h / 2) + 0.5, w, 0.25, frS); }
      /* denizlik */
      R(x - 3, y + h + 2, w + 6, 1.5, opt.sill || PAL.woodL); R(x - 3, y + h + 2, w + 6, 0.4, mix(opt.sill || PAL.woodL, '#ffffff', 0.35)); R(x - 3, y + h + 3.5, w + 6, 0.5, PAL.wood); R(x - 2, y + h + 4, w + 4, 1, 'rgba(40,20,10,0.15)');
      if (opt.curtain) {
        var cc = opt.curtain, cS = shadeHex(cc, -0.3), cL = shadeHex(cc, 0.2);
        for (var side = 0; side < 2; side++) {
          var cx0 = side ? x + w + 1 : x - 6;
          for (var q = 0; q < 5; q += 0.25) { var f = Math.sin(q / 5 * Math.PI * 2.5 + side); R(cx0 + q, y - 4, 0.25, h + 9 - (q > 3.5 && !side ? (q - 3.5) : 0), f > 0.4 ? cL : f < -0.4 ? cS : cc); }
          R(cx0, y + h + 4.5, 5, 0.5, cS);
        }
        R(x - 8, y - 5.5, w + 16, 1, PAL.woodD); R(x - 8, y - 5.5, w + 16, 0.25, PAL.woodL); discS(x - 8.5, y - 5, 0.9, PAL.woodD); discS(x + w + 8.5, y - 5, 0.9, PAL.woodD);
      }
    }
    /* tuğla duvar: 3x1.5 tuğlalar, harç, renk çeşitliliği, sol üst ışık */
    function bricks(x0, y0, w, h) {
      R(x0, y0, w, h, '#c8b8a8');
      for (var y = y0, r = 0; y < y0 + h; y += 1.5, r++) for (var x = x0 - (r % 2) * 1.5; x < x0 + w; x += 3) {
        var bx = Math.max(x0, x + 0.25), bw = Math.min(x0 + w, x + 3) - bx, v = rand01(x * 3.7 + y * 11.3), bc = v < 0.33 ? PAL.brickD : v < 0.8 ? PAL.brick : PAL.brickL;
        if (bw <= 0) continue;
        R(bx, y + 0.25, bw, 1.25, bc); R(bx, y + 0.25, bw, 0.25, mix(bc, '#ffffff', 0.2)); R(bx, y + 1.25, bw, 0.25, mix(bc, '#000000', 0.2));
      }
    }
    function stones(x0, y0, w, h) {
      R(x0, y0, w, h, mix(PAL.stoneD, '#000000', 0.15));
      for (var y = y0, r = 0; y < y0 + h; y += 2.5, r++) for (var x = x0 - (r % 2) * 2.5; x < x0 + w; x += 4 + (r % 3) * 0.5) {
        var bx = Math.max(x0, x + 0.25), bw = Math.min(x0 + w, x + 4) - bx - 0.25, v = rand01(x * 2.1 + y * 5.9), bc = mix(PAL.stone, v < 0.5 ? PAL.stoneD : PAL.stoneL, Math.abs(v - 0.5));
        if (bw <= 0) continue;
        R(bx, y + 0.25, bw, 2.25, bc); R(bx, y + 0.25, bw, 0.5, mix(bc, '#ffffff', 0.25)); R(bx + bw - 0.5, y + 0.25, 0.5, 2.25, mix(bc, '#000000', 0.2)); R(bx, y + 2, bw, 0.5, mix(bc, '#000000', 0.15));
      }
    }
    function stairs(xa, ya, xb, yb, n) {
      /* xa,ya: alt uç; xb,yb: üst uç. Basamaklar (burunlu, gölgeli) + yan kiriş + korkuluk */
      var dir = xb > xa ? 1 : -1, i;
      for (i = 0; i <= 80; i++) { var t0 = i / 80; lineR(xa + (xb - xa) * t0 - dir * 1.5, ya + (yb - ya) * t0 + 0.5, xa + (xb - xa) * t0 - dir * 1.5, ya + (yb - ya) * t0 + 2.5, 1, PAL.woodD); }
      for (i = 0; i < n; i++) {
        var t = i / n, sx = xa + (xb - xa) * t, sy = ya + (yb - ya) * t;
        var stepW = Math.max(4, Math.abs(xb - xa) / n + 3), lx = dir > 0 ? sx - 1 : sx - stepW + 2;
        R(lx, sy - 3, stepW, 3, PAL.woodM); R(lx, sy - 3, stepW, 0.75, PAL.woodLL); R(lx, sy - 2.25, stepW, 0.25, PAL.woodL);
        R(lx, sy - 0.75, stepW, 0.75, PAL.wood); R(lx + (dir > 0 ? 0 : stepW - 0.5), sy - 3, 0.5, 3, PAL.woodD);
        R(lx, sy, stepW, 0.5, 'rgba(30,15,5,0.25)');
      }
      for (i = 0; i <= 6; i++) { var t2 = i / 6, x2 = xa + (xb - xa) * t2, y2 = ya + (yb - ya) * t2; R(x2 + dir * 2, y2 - 21.5, 0.75, 19.5, PAL.wood); R(x2 + dir * 2, y2 - 21.5, 0.25, 19.5, PAL.woodL); }
      lineR(xa + dir * 2.3, ya - 22, xb + dir * 2.3, yb - 22, 1.1, PAL.woodD); lineR(xa + dir * 2.3, ya - 22.3, xb + dir * 2.3, yb - 22.3, 0.4, PAL.woodL);
    }
    function drawHouse() {
      var x0 = HOUSE.x0, x1 = HOUSE.x1, x, y, i;
      /* --- çatı katı iç duvarı (eğik tavan altında ahşap) --- */
      for (x = x0 + 6; x < x1 - 6; x += 0.25) {
        var cy = Math.floor(ceilY(x) * 4) / 4 - 0.5, pk = (x - x0) % 9;
        R(x, cy, 0.25, FLOOR.a - cy, pk < 0.3 ? '#a87444' : pk < 0.55 ? '#b88654' : pk > 8.5 ? '#dcae7a' : '#cf9e6a');
        if (rand01(x * 7.3) < 0.08) R(x, cy + 2 + rand01(x) * 20, 0.25, 6 + rand01(x * 3) * 8, '#c49260');
      }
      /* kirişler */
      for (x = 150; x < x1 - 20; x += 46) { var by = Math.ceil(ceilY(x)); R(x, by, 4, FLOOR.a - by, '#a8743e'); R(x, by, 1, FLOOR.a - by, '#c08a52'); }
      R(x0 + 6, 118, x1 - x0 - 12, 3, '#9a6a3a');
      for (x = x0 + 6; x < x1 - 6; x += 0.5) { var cy2 = ceilY(x); for (var k2 = 0; k2 < 8; k2++) { D.fillStyle = 'rgba(40,20,10,' + (0.2 * (1 - k2 / 8)).toFixed(3) + ')'; D.fillRect(ox + x, oy + cy2 + k2 / 2, 0.5, 0.5); } }
      shadeBand(x0 + 6, 121, 4, FLOOR.a - 121, 0.16, 0, true); shadeBand(x1 - 12, 121, 6, FLOOR.a - 121, 0, 0.22, true);
      floorTop(x0 + 6, x1 - 6, FLOOR.a, 3, '#8e5e36', '#b88250', 'rgba(60,34,16,0.35)');
      /* --- üst kat odaları (y 165..232) --- */
      wallpaper(x0 + 6, 165, 200, FLOOR.u, '#cfd8dc', '#bcc8ce', 'plank');
      wallpaper(200, 165, 262, FLOOR.u, '#a9c49a', '#98b689', 'dots');
      wallpaper(262, 165, x1 - 6, FLOOR.u, '#f0cf98', '#e4bf84', 'stripe');
      R(199, 165, 2, FLOOR.u - 165, '#8a9a8a'); R(261, 165, 2, FLOOR.u - 165, '#c8a070');
      windowView(146, 178, 22, 20, {});
      windowView(210, 176, 42, 24, { curtain: '#c85a3a' });
      roomAO(x0 + 6, 165, 200, FLOOR.u); roomAO(201, 165, 262, FLOOR.u); roomAO(263, 165, x1 - 6, FLOOR.u);
      skirting(x0 + 6, x1 - 6, FLOOR.u - 3);
      floorTop(x0 + 6, x1 - 6, FLOOR.u, 3, '#9a6a40', '#c08a56', 'rgba(70,40,20,0.35)');
      /* --- zemin kat (y 238..306) --- */
      wallpaper(x0 + 6, 239, 262, FLOOR.g, '#f3d9a4', '#ead0a0', 'stripe');
      wallpaper(262, 239, 318, FLOOR.g, '#f4e6c8', '#e8d8b4', 'dots');
      wallpaper(318, 239, x1 - 6, FLOOR.g, '#eef0e8', '#d8dcd0', 'tile');
      R(261, 239, 2, FLOOR.g - 239, '#d8b880'); R(317, 239, 2, FLOOR.g - 239, '#c8c0a8');
      windowView(176, 252, 50, 22, { curtain: '#5a8a5a' });
      windowView(272, 252, 30, 18, {});
      roomAO(x0 + 6, 239, 262, FLOOR.g); roomAO(263, 239, 318, FLOOR.g); roomAO(319, 239, x1 - 6, FLOOR.g);
      skirting(x0 + 6, x1 - 6, FLOOR.g - 3);
      floorTop(x0 + 6, 318, FLOOR.g, 3, '#9a6a40', '#c08a56', 'rgba(70,40,20,0.35)');
      floorTop(318, x1 - 6, FLOOR.g, 3, '#c8c4b8', '#e6e2d6', 'rgba(90,90,90,0.3)');
      /* mutfak tezgâhı ve üst dolaplar (sabit) */
      R(336, 290, 58, 16, '#e2dccc'); R(336, 288, 58, 3, '#6a5a4a'); R(336, 288, 58, 0.75, '#a89a8a'); R(336, 290.5, 58, 0.5, '#4a3e34');
      for (x = 338; x < 392; x += 13) { R(x, 292, 12, 12.5, '#cfc8b8'); R(x + 0.5, 292.5, 11, 11.5, '#f6f1e6'); R(x + 1.5, 293.5, 9, 9.5, '#ece6d8'); R(x + 1.5, 293.5, 9, 0.25, '#ffffff'); R(x + 1.5, 293.5, 0.25, 9.5, '#ffffff'); R(x + 10.25, 293.5, 0.25, 9.5, '#c8c0b0'); R(x + 9, 296.5, 0.75, 3, '#8a9098'); R(x + 9, 296.5, 0.25, 3, '#d8dce2'); }
      R(336, 304.5, 58, 1.5, '#2a2a30');
      R(342, 284.5, 12, 3.5, '#c8ccd2'); R(343, 285.5, 10, 2, '#7a8088'); R(342, 284.5, 12, 0.5, '#f0f2f4');
      lineR(347.5, 284.5, 347.5, 279.5, 0.6, '#9aa0a8'); lineR(347.5, 279.5, 350.5, 279.5, 0.6, '#9aa0a8'); R(350.2, 280, 0.5, 1, '#9aa0a8'); R(346.8, 279.3, 0.5, 0.3, '#ffffff');
      R(336, 248, 20, 14, '#f4efe4'); R(336, 248, 20, 1, '#ffffff'); R(336, 261, 20, 1, '#c8c0b0'); R(345, 248, 1, 14, '#c8c0b0'); R(343, 254, 1, 2, PAL.metalD); R(348, 254, 1, 2, PAL.metalD);
      /* --- döşemeler --- */
      woodFloor(x0 + 6, x1 - 6, FLOOR.g, 3);
      /* üst kat döşemesi: merdiven boşluğu x 354..390 */
      woodFloor(x0, 354, FLOOR.u, 3); woodFloor(390, x1, FLOOR.u, 3);
      R(x0, FLOOR.u + 3, x1 - x0, 4, '#e8dcc0'); R(x0, FLOOR.u + 6, x1 - x0, 1, '#c8b898');
      R(354, FLOOR.u + 3, 36, 4, '#d8c8a8');
      /* çatı katı döşemesi: merdiven boşluğu x 142..188 */
      woodFloor(x0, 142, FLOOR.a, 3); woodFloor(188, x1, FLOOR.a, 3);
      R(x0, FLOOR.a + 3, x1 - x0, 2, '#b8946a');
      R(142, FLOOR.a + 3, 46, 2, '#a88458');
      /* merdiven boşluklarının arkası duvar */
      R(142, FLOOR.a, 46, 5, '#cfd8dc'); R(354, FLOOR.u, 36, 7, '#eef0e8');
      /* merdivenler */
      stairs(388, FLOOR.g, 354, FLOOR.u, 12);
      stairs(140, FLOOR.u, 190, FLOOR.a, 12);
      /* --- dış duvarlar (kesit kenarları) --- */
      for (y = 121; y < FLOOR.g; y++) {
        R(x0, y, 6, 1, (y % 6 === 0) ? PAL.sideD : PAL.side); R(x0, y, 1, 1, PAL.sideL);
        R(x1 - 6, y, 6, 1, (y % 6 === 0) ? PAL.sideD : PAL.side); R(x1 - 1, y, 1, 1, PAL.sideD);
      }
      /* balkon kapısı (sol duvarda) */
      R(x0, 192, 6, 40, '#6a4428'); R(x0 + 1, 194, 4, 36, '#8a5a34'); R(x0 + 2, 196, 2, 12, PAL.glass); R(x0 + 4, 212, 1, 2, PAL.yel);
      /* temel */
      R(x0 - 2, FLOOR.g + 3, x1 - x0 + 4, 8, PAL.stone); R(x0 - 2, FLOOR.g + 3, x1 - x0 + 4, 1, PAL.stoneL);
      for (x = x0; x < x1; x += 9) R(x, FLOOR.g + 4, 1, 7, PAL.stoneD);
      R(x0 - 2, FLOOR.g + 7, x1 - x0 + 4, 1, PAL.stoneD); R(x0 - 2, FLOOR.g + 10, x1 - x0 + 4, 1, PAL.stoneD);
      shadeBand(x0 - 2, FLOOR.g + 11, x1 - x0 + 4, 4, 0.28, 0, false);
      /* ön kapı basamakları (kapı x 204..228) */
      R(202, FLOOR.g + 3, 28, 4, PAL.stoneL); R(198, FLOOR.g + 7, 36, 4, PAL.stone); R(198, FLOOR.g + 7, 36, 1, PAL.stoneL);
      /* --- şömine ve baca (çatı katı) --- */
      bricks(294, 72, 14, 56);
      R(282, 124, 38, 5, PAL.woodM); R(282, 124, 38, 1, PAL.woodLL); R(282, 128, 38, 1, PAL.woodD);
      stones(284, 129, 34, FLOOR.a - 129);
      R(290.5, 137.5, 21, 22.5, PAL.stoneD); for (y = 138; y < FLOOR.a; y += 0.25) R(291.5, y, 19, 0.25, mix('#120a06', '#3a2418', (y - 138) / 22)); for (x = 292; x < 310; x += 2) R(x, 138.5, 0.5, 8, 'rgba(0,0,0,0.25)');
      R(290, FLOOR.a - 2, 22, 2, '#4a4a50');
      /* --- çatı --- */
      for (x = ROOF.ex0; x <= ROOF.ex1; x += 0.25) {
        var ry = roofY(x), ph = ((x - ROOF.px) % 4 + 4) % 4, bump = Math.sin(ph / 4 * Math.PI) * 0.9;
        R(x, ry - bump, 0.25, 0.75, mix(PAL.roofL, '#ffffff', 0.15 * (1 - ph / 4)));
        R(x, ry - bump + 0.75, 0.25, 3.2 + bump, mix(PAL.roof, PAL.roofD, ph / 4 * 0.6));
        if (ph < 0.3) R(x, ry - bump, 0.25, 4, PAL.roofD);
        R(x, ry + 3.6, 0.25, 0.5, mix(PAL.roofD, '#000000', 0.3));
        R(x, ry + 4.1, 0.25, 2.4, ((x * 4) % 24 < 2) ? '#6a4024' : '#8a5a34');
        R(x, ry + 6.5, 0.25, 1.5, mix('#a87048', '#6a4024', 0.5)); R(x, ry + 7.75, 0.25, 0.25, '#4a2a16');
      }
      R(ROOF.px - 2, ROOF.py - 2, 5, 3, PAL.roofD);
      /* çatı penceresi (sol eğimde, teleskobun üstü): çatı kesitinde cam */
      for (i = 0; i < 28; i++) {
        var fx = 124 + i, fy = Math.round(roofY(fx)), edge = i < 2 || i > 25;
        R(fx, fy - 1, 1, 10, edge ? PAL.woodD : PAL.cream);
        if (!edge) { R(fx, fy + 1, 1, 6, mix('#4a6ab8', '#9ad4f4', i / 28)); if (i % 9 === 4) R(fx, fy + 2, 1, 3, '#d8f0ff'); }
      }
      /* baca dışı */
      var chT = 44;
      bricks(296, chT, 14, Math.round(roofY(300)) + 4 - chT); R(308.5, chT, 1.5, Math.round(roofY(300)) + 4 - chT, 'rgba(0,0,0,0.18)');
      R(294, chT - 3, 18, 3, PAL.stone); R(294, chT - 3, 18, 0.75, PAL.stoneL); R(294, chT - 0.75, 18, 0.75, PAL.stoneD); R(298, chT - 5, 3, 2, '#5a5a60'); R(305, chT - 5, 3, 2, '#5a5a60'); R(298, chT - 5, 3, 0.5, '#8a8a90'); R(305, chT - 5, 3, 0.5, '#8a8a90');
      /* saçak altı (eave) */
      R(ROOF.ex0, Math.round(roofY(ROOF.ex0)) + 8, 18, 2, PAL.roofD); R(ROOF.ex1 - 17, Math.round(roofY(ROOF.ex1)) + 8, 18, 2, PAL.roofD);
      if (wcat() === 'snow') for (x = ROOF.ex0; x <= ROOF.ex1; x++) { var sy = Math.round(roofY(x)); R(x, sy - 2, 1, 3, '#f4f8ff'); }
    }

    /* ---------- GARAJ ---------- */
    /* bindirme dış cephe tahtası */
    function siding(x0, y0, w, h, c, cL, cD) {
      for (var y = y0; y < y0 + h; y += 0.25) { var ph = ((y - y0) % 2.5) / 2.5; R(x0, y, w, 0.25, ph < 0.12 ? cL : ph > 0.85 ? cD : mix(c, cD, ph * 0.25)); }
      for (var x = x0 + 3; x < x0 + w; x += 9) for (var yy = y0 + 1; yy < y0 + h; yy += 5) R(x + ((yy * 3) % 4), yy, 0.25, 0.25, cD);
    }
    function gableRoof(mid, top, y1, hw1, col, colL, colD) {
      for (var y = top; y < y1; y += 0.25) { var hw = (y - top) * hw1 / (y1 - top);
        R(mid - hw, y, 5.5, 0.25, col); R(mid + hw - 5.5, y, 5.5, 0.25, col);
        var ph = ((y - top) % 2) / 2; if (ph < 0.25) { R(mid - hw, y, 5.5, 0.25, colL); R(mid + hw - 5.5, y, 5.5, 0.25, colL); } else if (ph > 0.8) { R(mid - hw, y, 5.5, 0.25, colD); R(mid + hw - 5.5, y, 5.5, 0.25, colD); }
        R(mid - hw + 4.5, y, 1, 0.25, mix(colD, '#000000', 0.3)); R(mid + hw - 5.5, y, 0.5, 0.25, colD);
      }
    }
    function drawGarage() {
      var g0 = GAR.x0, g1 = GAR.x1, x, y, mid = (g0 + g1) / 2, top = 220;
      siding(g0, GAR.y0, g1 - g0, GAR.base - GAR.y0, PAL.side, mix(PAL.side, '#ffffff', 0.35), PAL.sideD);
      R(g0, GAR.y0, 2, GAR.base - GAR.y0, PAL.sideL); R(g0, GAR.y0, 0.5, GAR.base - GAR.y0, '#ffffff'); R(g1 - 2, GAR.y0, 2, GAR.base - GAR.y0, PAL.sideD);
      for (y = top; y < GAR.y0; y += 0.25) { var hw = (y - top) * (g1 - g0 + 12) / 2 / (GAR.y0 - top), ph = ((y - top) % 2.5) / 2.5; if (2 * hw - 12 > 0) R(mid - hw + 6, y, 2 * hw - 12, 0.25, ph < 0.12 ? mix(PAL.side, '#ffffff', 0.35) : ph > 0.85 ? PAL.sideD : PAL.side); }
      R(g0 - 2, GAR.y0, g1 - g0 + 4, 1.2, 'rgba(40,20,10,0.25)');
      gableRoof(mid, top - 4, GAR.y0 + 4, (g1 - g0 + 16) / 2, PAL.roof, PAL.roofL, PAL.roofD);
      R(mid - 1, top - 5, 2, 1.5, PAL.roofD);
      if (wcat() === 'snow') for (y = top - 4; y < GAR.y0 + 4; y += 0.5) { var hw3 = (y - top + 4) * (g1 - g0 + 16) / 2 / (GAR.y0 - top + 4); R(mid - hw3 - 0.5, y - 1, 3, 0.5, '#f4f8ff'); R(mid + hw3 - 2.5, y - 1, 3, 0.5, '#f4f8ff'); }
      /* alın penceresi */
      R(mid - 6.5, 231.5, 13, 11, mix(PAL.cream, '#000000', 0.15)); R(mid - 6, 232, 12, 10, PAL.cream);
      for (y = 233; y < 241; y += 0.25) R(mid - 5, y, 10, 0.25, mix('#7ab8e8', '#d4eefc', (y - 233) / 8));
      R(mid - 0.5, 233, 1, 8, PAL.cream); R(mid - 5, 236.5, 10, 1, PAL.cream); R(mid - 4, 234, 1.5, 0.5, '#ffffff');
      WINDOWS.push([mid - 5, 233, 10, 8]);
      /* kapı açıklığı: içerisi */
      R(GAR.dx0 - 2.5, GAR.dy0 - 2.5, GAR.dx1 - GAR.dx0 + 5, GAR.base - GAR.dy0 + 2.5, '#d8ccb0'); R(GAR.dx0 - 2, GAR.dy0 - 2, GAR.dx1 - GAR.dx0 + 4, GAR.base - GAR.dy0 + 2, '#f4ead2');
      for (y = GAR.dy0; y < GAR.base; y += 0.25) R(GAR.dx0, y, GAR.dx1 - GAR.dx0, 0.25, mix('#4a443c', '#6e665a', (y - GAR.dy0) / (GAR.base - GAR.dy0)));
      for (x = GAR.dx0 + 4; x < GAR.dx1; x += 8) R(x, GAR.dy0, 0.5, GAR.base - GAR.dy0, 'rgba(0,0,0,0.12)');
      /* delikli pano + aletler */
      R(GAR.dx0 + 28, 266, 30, 16, '#a08a6a'); for (y = 267; y < 281; y += 2) for (x = GAR.dx0 + 29; x < GAR.dx0 + 57; x += 2) R(x, y, 0.5, 0.5, '#6a5a44');
      lineR(GAR.dx0 + 33, 268, GAR.dx0 + 33, 278, 0.6, '#8a8e96'); R(GAR.dx0 + 31.5, 267, 3, 2, '#3a3a40');
      lineR(GAR.dx0 + 40, 268, GAR.dx0 + 40, 279, 0.5, '#c8a040'); R(GAR.dx0 + 38.5, 276, 3, 3, '#c0392b');
      discS(GAR.dx0 + 50, 273, 3.5, '#2a6ab8'); discS(GAR.dx0 + 50, 273, 2, '#a08a6a');
      for (y = GAR.base - 6; y < GAR.base; y += 0.25) R(GAR.dx0, y, GAR.dx1 - GAR.dx0, 0.25, mix('#9a9488', '#7a7468', (y - GAR.base + 6) / 6));
      R(GAR.dx0, GAR.base - 6, GAR.dx1 - GAR.dx0, 0.5, '#b0aa9e'); discS(GAR.dx0 + 60, GAR.base - 3, 3, 'rgba(30,30,30,0.18)');
      /* raf */
      R(GAR.dx1 - 10, 276, 9, 1, PAL.woodM); R(GAR.dx1 - 10, 276, 9, 0.25, PAL.woodL); R(GAR.dx1 - 10, 290, 9, 1, PAL.woodM); R(GAR.dx1 - 10, 290, 9, 0.25, PAL.woodL);
      R(GAR.dx1 - 8.5, 271, 3, 5, PAL.red); R(GAR.dx1 - 8.5, 271, 3, 0.5, PAL.redL); R(GAR.dx1 - 4.5, 272, 3, 4, PAL.blue); R(GAR.dx1 - 4.5, 272, 3, 0.5, PAL.blueL);
      R(GAR.dx1 - 8.5, 285, 6, 5, '#c8a040'); R(GAR.dx1 - 8.5, 285, 6, 0.5, '#e8c870'); R(GAR.dx1 - 6.5, 286.5, 2, 1, '#8a6a20');
      /* sarılmış garaj kapısı */
      for (y = 0; y < 4.5; y += 0.25) R(GAR.dx0 - 1, GAR.dy0 + y, GAR.dx1 - GAR.dx0 + 2, 0.25, (y % 1.5) < 0.25 ? '#a8a08c' : mix('#e8e0cc', '#c8c0ac', y / 4.5));
      R(GAR.dx0 - 1, GAR.dy0 + 4.5, GAR.dx1 - GAR.dx0 + 2, 0.75, 'rgba(0,0,0,0.25)');
      /* lambalar */
      [g0 + 3, g1 - 6].forEach(function (lx) { R(lx - 0.5, 269.5, 4, 6, '#26262c'); R(lx, 270.5, 3, 4, '#f2d48a'); R(lx, 270.5, 1, 4, '#fff4c8'); R(lx - 0.5, 268.5, 4, 1, '#3a3a40'); });
      /* garaj yolu: beton plakalar, derz, lekeler */
      for (y = GAR.base; y < 352; y += 0.25) { var e = (y - GAR.base) * 0.35, k2 = (y - GAR.base) % 8; R(GAR.dx0 - 2 - e, y, GAR.dx1 - GAR.dx0 + 4 + 2 * e, 0.25, k2 < 0.25 ? '#8a867c' : mix('#c4c0b6', '#aaa69c', (y - GAR.base) / 30)); }
      R(GAR.dx0 - 2, GAR.base, GAR.dx1 - GAR.dx0 + 4, 0.75, '#7a766c'); R(GAR_MIDX(), GAR.base, 0.25, 352 - GAR.base, '#9a968c');
      speckle(GAR.dx0 + 4, GAR.base + 2, GAR.dx1 - GAR.dx0 - 8, 26, '#9e9a90', 0.04, 61);
    }
    function GAR_MIDX() { return (GAR.dx0 + GAR.dx1) / 2; }

    /* ---------- SERA ---------- */
    function drawGreenhouse() {
      var x0 = 4, x1 = 70, base = 348, top = 300, peak = 282, mid = 37, x, y, i;
      R(x0 + 2, base - 1, x1 - x0 + 4, 2, 'rgba(0,0,0,0.18)');
      for (y = peak; y < base; y += 0.25) {
        var hw = y < top ? (y - peak) * (x1 - x0) / 2 / (top - peak) : (x1 - x0) / 2;
        R(mid - hw, y, hw * 2, 0.25, mix('#b4dcd0', '#e4f4ee', (y - peak) / (base - peak)));
      }
      /* toprak yatak + raflar */
      for (y = 336; y < 348; y += 0.25) R(x0, y, x1 - x0, 0.25, mix('#7a5638', '#4e341e', (y - 336) / 12));
      R(x0, 336, x1 - x0, 0.5, '#9a7450'); speckle(x0, 337, x1 - x0, 10, '#3a2614', 0.05, 71);
      R(x0 + 2, 322, 24, 1.5, PAL.woodM); R(x0 + 2, 322, 24, 0.4, PAL.woodL); R(x1 - 26, 322, 24, 1.5, PAL.woodM); R(x1 - 26, 322, 24, 0.4, PAL.woodL);
      R(x0 + 3, 323.5, 0.75, 12.5, PAL.wood); R(x0 + 24, 323.5, 0.75, 12.5, PAL.wood); R(x1 - 25, 323.5, 0.75, 12.5, PAL.wood); R(x1 - 4, 323.5, 0.75, 12.5, PAL.wood);
      for (x = x0 + 4; x < x1 - 2; x += 8) {
        if (season() === 'kis' && x % 16 === 4) continue;
        var ph = 8 + rand01(x) * 6;
        lineR(x + 1, 336, x + 1, 336 - ph, 0.5, '#3a7a3a'); lineR(x + 1, 330, x + 4, 333, 0.25, '#3a7a3a');
        for (i = 0; i < 4; i++) { var ly = 336 - ph + i * 2.6, lx = x + 1 + (i % 2 ? 1.6 : -1.6); discS(lx, ly, 1.1, PAL.leaf); discS(lx - 0.3, ly - 0.3, 0.5, PAL.leafL); }
        if (season() !== 'kis') { discS(x + 2.8, 336 - ph + 6.5, 1.1, PAL.red); R(x + 2.4, 336 - ph + 6, 0.5, 0.4, '#ff9a8a'); discS(x - 0.8, 336 - ph + 9, 1, x % 3 ? PAL.redL : PAL.orange); }
      }
      for (x = x0 + 6; x < x1 - 4; x += 10) { for (y = 317; y < 322; y += 0.25) R(x + (y - 317) * 0.15, y, 5 - (y - 317) * 0.3, 0.25, mix('#d0703e', '#9a4a2a', (y - 317) / 5)); discS(x + 2.5, 315, 2, PAL.leaf); discS(x + 2, 314.4, 1, PAL.leafL); }
      /* çerçeve (beyaz alüminyum) */
      var fc = '#f4f6f2', fs = '#a8b0ac';
      function bar(xa, ya, xb, yb) { lineR(xa + 0.25, ya + 0.25, xb + 0.25, yb + 0.25, 0.9, fs); lineR(xa, ya, xb, yb, 0.75, fc); }
      bar(x0, top, x0, base); bar(x1 - 1, top, x1 - 1, base);
      for (x = x0 + 11; x < x1 - 2; x += 11) bar(x, top, x, base);
      bar(x0, top, x1 - 1, top); bar(x0, 320, x1 - 1, 320);
      bar(x0, top, mid, peak); bar(mid, peak, x1 - 1, top); bar(mid, peak, mid, top);
      for (x = x0 + 11; x < x1 - 2; x += 11) { var py2 = x < mid ? top - (x - x0) * (top - peak) / (mid - x0) : top - (x1 - x) * (top - peak) / (x1 - mid); bar(x, top, x, py2); }
      /* cam yansımaları */
      for (i = 0; i < 4; i++) { lineR(x0 + 3 + i * 16, 305, x0 + 8 + i * 16, 312, 0.5, 'rgba(255,255,255,0.7)'); lineR(x0 + 4 + i * 16, 324, x0 + 7 + i * 16, 328, 0.4, 'rgba(255,255,255,0.5)'); }
      /* kapı */
      R(mid - 5, 324, 10, 24, fs); R(mid - 4.5, 324.5, 9, 23.5, 'rgba(200,230,225,0.6)'); R(mid - 4.5, 324.5, 9, 0.5, fc); R(mid + 2.8, 335, 0.75, 2.5, '#c8a040');
      R(x0 - 1, base - 1, x1 - x0 + 2, 2, PAL.stone); R(x0 - 1, base - 1, x1 - x0 + 2, 0.5, PAL.stoneL);
    }

    /* ---------- BALKON (direkler aynı zamanda hamak direği) ---------- */
    var BAL = { x0: 74, x1: 120, p0: 77, p1: 116 };
    function drawBalcony() {
      var y = FLOOR.u, x;
      [BAL.p0, BAL.p1].forEach(function (px) {
        R(px - 1, y + 4, 4, FLOOR.yard - y - 3, PAL.woodM); R(px - 1, y + 4, 1, FLOOR.yard - y - 3, PAL.woodL); R(px - 1, y + 4, 0.25, FLOOR.yard - y - 3, PAL.woodLL); R(px + 2, y + 4, 1, FLOOR.yard - y - 3, PAL.woodD);
        R(px - 3, FLOOR.yard - 1.5, 8, 2.5, PAL.stone); R(px - 3, FLOOR.yard - 1.5, 8, 0.5, PAL.stoneL); R(px + 3, y + 4, 2, FLOOR.yard - y - 3, 'rgba(0,0,0,0.1)');
      });
      lineR(BAL.p0 + 2, y + 6, BAL.p0 + 9, y + 1, 1, PAL.wood); lineR(BAL.p1 - 1, y + 6, BAL.p1 - 8, y + 1, 1, PAL.wood);
      R(BAL.x0, y, BAL.x1 - BAL.x0, 5, PAL.woodM); R(BAL.x0, y, BAL.x1 - BAL.x0, 0.75, PAL.woodLL); R(BAL.x0, y + 0.75, BAL.x1 - BAL.x0, 0.25, PAL.woodL); R(BAL.x0, y + 4, BAL.x1 - BAL.x0, 1, PAL.woodD);
      for (x = BAL.x0; x < BAL.x1; x += 6) R(x, y + 1, 0.25, 3, PAL.wood);
      R(BAL.x0, y + 5, BAL.x1 - BAL.x0, 1.5, 'rgba(0,0,0,0.15)');
      /* korkuluk */
      R(BAL.x0, y - 18.5, BAL.x1 - BAL.x0, 2.5, PAL.wood); R(BAL.x0, y - 18.5, BAL.x1 - BAL.x0, 0.75, PAL.woodL); R(BAL.x0, y - 16.25, BAL.x1 - BAL.x0, 0.25, PAL.woodD);
      for (x = BAL.x0 + 1; x < BAL.x1; x += 4) { R(x, y - 16, 1.75, 16, PAL.woodM); R(x, y - 16, 0.5, 16, PAL.woodL); R(x + 1.5, y - 16, 0.25, 16, PAL.woodD); }
      R(BAL.x0, y - 3, BAL.x1 - BAL.x0, 1, PAL.wood);
      /* tente: kumaş şeritler, sarkma, gölge */
      for (x = BAL.x0 - 2; x < BAL.x1; x += 0.25) { var st = Math.floor((x - BAL.x0 + 2) / 4) % 2, sag = Math.sin(((x - BAL.x0 + 2) % 4) / 4 * Math.PI) * 0.6;
        for (var yy = 190; yy < 196 + sag; yy += 0.25) R(x, yy, 0.25, 0.25, mix(st ? '#ffffff' : '#d23a32', '#000000', (yy - 190) / 6 * 0.15));
        R(x, 196 + sag, 0.25, 1.5, st ? '#e8e8e8' : '#a82a24'); }
      R(BAL.x0 - 2.5, 189, BAL.x1 - BAL.x0 + 2.5, 1, '#7a2a20'); R(BAL.x0 - 2, 198.5, BAL.x1 - BAL.x0 + 2, 2, 'rgba(0,0,0,0.12)');
    }

    /* ---------- HAVUZ ---------- */
    function drawPool() {
      var p = POOL, x, y, w = p.x1 - p.x0;
      /* kenar taşı: üst yüz + ön dik yüz + çimene gölge */
      R(p.x0 - 4, p.y0 - 4, w + 8, p.y1 - p.y0 + 8, PAL.stoneL);
      R(p.x0 - 4, p.y0 - 4, w + 8, 0.5, '#f4f0e8'); R(p.x0 - 4, p.y0 - 4, 0.5, p.y1 - p.y0 + 8, '#f0ece4');
      for (x = p.x0 - 4; x < p.x1 + 4; x += 8) { R(x, p.y0 - 4, 0.5, 4, PAL.stone); R(x, p.y1, 0.5, 3, PAL.stone); }
      R(p.x0 - 4, p.y1 + 3, w + 8, 1.5, PAL.stoneD); R(p.x0 - 4, p.y1 + 4.5, w + 8, 1, 'rgba(0,0,0,0.18)');
      R(p.x1 + 4, p.y0 - 3, 1, p.y1 - p.y0 + 8, 'rgba(0,0,0,0.15)');
      /* iç duvarlar: arka (karoyla, görünür), sol (aydınlık), sağ (gölgede) */
      for (y = 0; y < 5; y++) R(p.x0, p.y0 + y, w, 1, mix('#6cc4e8', '#3a98c8', y / 4));
      for (x = p.x0; x < p.x1; x += 4) R(x, p.y0, 0.5, 5, 'rgba(255,255,255,0.35)');
      R(p.x0, p.y0 + 2.5, w, 0.5, 'rgba(255,255,255,0.3)');
      R(p.x0, p.y0, w, 0.5, '#2a6a90');
      /* su: derinlik geçişi */
      for (y = p.y0 + 5; y < p.y1; y += 0.5) R(p.x0, y, w, 0.5, mix('#3a9ed0', '#62c2ea', (y - p.y0 - 5) / (p.y1 - p.y0 - 5)));
      for (y = p.y0 + 1; y < p.y1; y += 0.5) { var t = (y - p.y0) / (p.y1 - p.y0); R(p.x0, y, 3 - t * 1.5, 0.5, 'rgba(255,255,255,0.18)'); R(p.x1 - 3 + t * 1.5, y, 3 - t * 1.5, 0.5, 'rgba(0,30,60,0.18)'); }
      /* kostik ışık desenleri + dalga ışıkları */
      for (y = p.y0 + 7; y < p.y1 - 1; y += 3) for (x = p.x0 + 3 + ((y * 7) % 5); x < p.x1 - 4; x += 7 + ((x + y) % 3)) { R(x, y, 2.5, 0.5, PAL.waterL); R(x + 2.5, y - 0.5, 1.5, 0.5, PAL.waterLL); }
      R(p.x0, p.y0 + 5, w, 0.5, 'rgba(0,40,70,0.25)');
      /* merdiven */
      R(p.x1 - 12, p.y0 - 11, 1, 16, PAL.metalL); R(p.x1 - 6, p.y0 - 11, 1, 16, PAL.metalL);
      R(p.x1 - 11.5, p.y0 - 11, 0.5, 16, PAL.metalD); R(p.x1 - 5.5, p.y0 - 11, 0.5, 16, PAL.metalD);
      R(p.x1 - 13, p.y0 - 12, 3, 1, PAL.metalL); R(p.x1 - 7, p.y0 - 12, 3, 1, PAL.metalL);
      R(p.x1 - 12, p.y0 + 2, 7, 1, PAL.metal); R(p.x1 - 12, p.y0 + 6, 7, 1, 'rgba(200,220,230,0.6)');
    }

    /* ---------- BAHÇE ---------- */
    function drawYardDetails() {
      var x, i, y;
      /* ön yol: kapıdan kaldırıma taş plakalar */
      for (y = 318; y < 352; y += 5) { var sx = 202 + ((y / 5) % 2 ? 2 : 0);
        [sx, sx + 14].forEach(function (px) { R(px + 0.5, y + 0.5, 12, 4, 'rgba(0,0,0,0.2)'); R(px, y, 12, 4, PAL.stoneL); R(px, y, 12, 0.5, '#f0ece4'); R(px, y + 3.25, 12, 0.75, PAL.stone); R(px + 11.5, y, 0.5, 4, PAL.stone); speckle(px, y + 0.5, 12, 3, PAL.stone, 0.03, px + y); }); }
      /* çiçek tarhı: kenar taşı, toprak, çiçekler */
      for (y = 316; y < 324; y += 0.25) R(126, y, 72, 0.25, mix('#7a5638', '#4e341e', (y - 316) / 8));
      speckle(126, 317, 72, 7, '#3a2614', 0.05, 31);
      for (x = 126; x < 198; x += 3) { R(x, 323, 2.75, 1.5, PAL.stoneL); R(x, 323, 2.75, 0.4, '#f0ece4'); R(x + 2.5, 323, 0.25, 1.5, PAL.stoneD); }
      for (x = 130; x < 196; x += 7) {
        if (season() === 'kis') { lineR(x + 2, 316, x + 2, 312, 0.4, '#5a4a3a'); lineR(x + 2, 313, x + 3.5, 311.5, 0.25, '#5a4a3a'); continue; }
        lineR(x + 2, 316, x + 2, 307, 0.5, PAL.grassD); discS(x + 0.8, 311, 1.1, PAL.leaf); discS(x + 3.2, 309.5, 1, PAL.leaf);
        var fc = ['#e85a7a', PAL.yelL, '#f2f2f2', '#b87ae8', PAL.orange][Math.floor(rand01(x) * 5)];
        if (season() !== 'guz') { for (var pt = 0; pt < 5; pt++) { var pa = pt / 5 * Math.PI * 2; discS(x + 2 + Math.cos(pa) * 1.1, 305.5 + Math.sin(pa) * 1.1, 0.8, fc); } discS(x + 2, 305.5, 0.6, PAL.yel); }
      }
      bush(244, 318, 7, 41, '#e85a7a'); bush(262, 320, 6, 42, PAL.yelL); bush(392, 320, 7, 43, null); bush(10, 352, 5, 44, null);
      bush(130, 348, 6, 45, '#f2f2f2'); bush(194, 350, 4, 46, '#b87ae8');
      /* çit */
      for (x = -ox - 4; x < 2; x += 5) { R(x + 0.5, 331, 2, 17, 'rgba(0,0,0,0.15)'); R(x, 330, 2, 18, '#ece4d0'); R(x, 330, 0.5, 18, '#ffffff'); R(x + 1.5, 330, 0.5, 18, '#c8c0ac'); R(x, 329, 2, 1, '#ece4d0'); R(x + 0.5, 328.5, 1, 0.5, '#ece4d0'); }
      R(-ox - 4, 334, ox + 6, 1, '#d8d0bc'); R(-ox - 4, 342, ox + 6, 1, '#d8d0bc');
      /* posta kutusu */
      R(236, 336, 2, 12, PAL.woodD); R(236, 336, 0.5, 12, PAL.woodL);
      R(231, 331, 12, 6, PAL.blue); discS(237, 331, 6, PAL.blue); R(231, 331, 12, 6, PAL.blue); R(231, 336.5, 12, 0.5, PAL.blueD);
      for (y = 325; y < 331; y += 0.25) { var hw = Math.sqrt(Math.max(0, 36 - (331 - y) * (331 - y))); R(237 - hw, y, hw * 2, 0.25, y < 327 ? PAL.blueL : PAL.blue); }
      R(243, 328, 0.75, 6, '#3a3a40'); R(243.75, 328, 2.5, 2, PAL.red); R(232, 333, 4, 0.5, PAL.blueD);
      /* sokak lambası (sağ) */
      R(506, 300, 2, 52, '#3a3a40'); R(506, 300, 0.5, 52, '#6a6a72'); R(505, 349, 4, 3, '#2a2a30');
      lineR(507, 300, 502, 298.5, 1, '#3a3a40'); R(499, 297.5, 9, 2.5, '#2e2e34'); R(499.5, 300, 6, 1.5, '#f2e2a0'); R(500, 300, 2, 1, '#ffffff');
      /* çimende küçük çiçek/çakıl */
      for (i = 0; i < 60; i++) { var fx2 = 72 + rand01(i * 9.1) * 330, fy2 = 326 + rand01(i * 4.7) * 20; if (fx2 > POOL.x0 - 6 && fx2 < POOL.x1 + 6 && fy2 < POOL.y1 + 6) continue; if (fx2 > 198 && fx2 < 232) continue; if (fx2 > GAR.dx0 - 14) continue;
        if (season() !== 'kis') { discS(fx2, fy2, 0.45, ['#f2f2f2', PAL.yelL, '#e85a7a'][i % 3]); R(fx2 - 0.125, fy2 - 0.125, 0.25, 0.25, PAL.yel); } else R(fx2, fy2, 0.5, 0.25, '#8a8070'); }
      /* çim tutamları */
      for (x = -ox; x < LW - ox; x += 0.75) if (rand01(x * 3.9) < 0.35) { var gy = 312 + rand01(x * 7.1) * 38; if (gy > 316 && x > 124 && x < 200 && gy < 325) continue; if (x > POOL.x0 - 5 && x < POOL.x1 + 5 && gy > POOL.y0 - 5 && gy < POOL.y1 + 6) continue; if (x > GAR.dx0 - 14 && x < GAR.dx1 + 14) continue; if (x > 198 && x < 232) continue; if (x > 2 && x < 72 && gy > 282) continue;
        R(x, gy - 1, 0.25, 1, PAL.grassD); R(x + 0.25, gy - 1.5, 0.25, 1, season() === 'kis' ? '#6a8a50' : PAL.grassL); }
    }

    /* ---------- OTOBÜS DURAĞI (tabela + bank) ---------- */
    function drawStopStatic() {
      var x = STOP.x, b0 = STOP.bx0, b1 = STOP.bx1, q;
      /* bank */
      R(b0 + 1, 352.5, b1 - b0, 1, 'rgba(0,0,0,0.2)');
      R(b0, 343.5, b1 - b0, 2.5, PAL.woodM); R(b0, 343.5, b1 - b0, 0.75, PAL.woodLL); R(b0, 345.5, b1 - b0, 0.5, PAL.woodD);
      for (q = 0; q < 2; q++) { R(b0, 337 + q * 2.6, b1 - b0, 2, PAL.woodM); R(b0, 337 + q * 2.6, b1 - b0, 0.5, PAL.woodL); R(b0, 338.75 + q * 2.6, b1 - b0, 0.25, PAL.woodD); }
      [b0 + 1, b1 - 3].forEach(function (lx) { R(lx, 346, 2, 7, '#3a3a40'); R(lx, 346, 0.5, 7, '#6a6a72'); R(lx + 0.5, 337, 1, 9, '#3a3a40'); });
      /* tabela direği */
      R(x, 316, 2, 40, '#4a4a52'); R(x, 316, 0.6, 40, '#8a8a94'); R(x + 1.5, 316, 0.5, 40, '#2a2a30'); R(x - 2, 355, 6, 2, '#3a3a40'); R(x - 2, 355, 6, 0.5, '#5a5a62');
      /* yuvarlak tabela + otobüs simgesi */
      discS(x + 1, 311, 6.2, '#c8ccd2'); discS(x + 1, 311, 5.6, '#ffffff'); discS(x + 1, 311, 4.8, '#2a6ab8'); discS(x, 310, 3, '#3a7ac8');
      R(x - 2, 308, 6, 4.5, '#ffffff'); R(x - 1.25, 308.75, 4.5, 1.75, '#2a6ab8'); R(x - 1.25, 311, 1, 0.75, '#f2c040'); R(x + 2.25, 311, 1, 0.75, '#f2c040');
      discS(x - 0.75, 313, 0.7, '#ffffff'); discS(x + 2.75, 313, 0.7, '#ffffff');
      /* sefer tablosu */
      R(x + 3, 322, 8.5, 10.5, '#5a5a62'); R(x + 3.5, 322.5, 7.5, 9.5, '#f4f0e0'); R(x + 3.5, 322.5, 7.5, 1.5, PAL.yel);
      for (q = 0; q < 5; q++) { R(x + 4.25, 325 + q * 1.4, 2, 0.5, '#5a5a5a'); R(x + 7, 325 + q * 1.4, 3, 0.5, '#9a9a9a'); }
    }
