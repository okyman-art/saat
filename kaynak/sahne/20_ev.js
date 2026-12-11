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
    function speckle(x, y, w, h, col, dens, seed) {
      for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) if (rand01(seed + (x + i) * 7.13 + (y + j) * 3.71) < dens) R(x + i, y + j, 1, 1, col);
    }

    /* ---------- Ağaçlar ---------- */
    function leafCols(far) {
      var s = season(), L;
      if (s === 'guz') L = [['#7a4a1e', '#b8642a', '#e09a3a', '#f2c460'], ['#5a5a22', '#8a8a2e', '#b8b048', '#d8d070'], [PAL.leafD, PAL.leaf, PAL.leafL, PAL.leafLL]];
      else if (s === 'kis') L = [['#4a4038', '#5e5248', '#6e6258', '#80746a']];
      else if (s === 'ilk') L = [[PAL.leafD, '#4e9440', '#78bc4e', '#a8dc6a'], ['#3a6a34', '#5aa046', '#86c45a', '#f2b8c8']];
      else L = [[PAL.leafD, PAL.leaf, PAL.leafL, PAL.leafLL], ['#2e5a2a', '#4a8236', '#6ea444', '#96c458']];
      if (far) for (var i = 0; i < L.length; i++) L[i] = [mix(L[i][0], PAL.haze, 0.55), mix(L[i][1], PAL.haze, 0.55), mix(L[i][2], PAL.haze, 0.5), mix(L[i][3], PAL.hazeL, 0.5)];
      return L;
    }
    function pine(x, base, h, far, seed) {
      var cD = far ? mix(PAL.pineD, PAL.haze, 0.55) : PAL.pineD, c = far ? mix(PAL.pine, PAL.haze, 0.55) : PAL.pine, cL = far ? mix(PAL.pineL, PAL.hazeL, 0.5) : PAL.pineL;
      var top = base - h, tw = Math.max(2, Math.round(h / 9));
      R(x - 1, base - Math.round(h * 0.18), Math.max(2, tw - 1), Math.round(h * 0.18), far ? mix('#4a3020', PAL.haze, 0.5) : '#4a3020');
      var tiers = Math.max(3, Math.round(h / 11));
      for (var y = top; y < base - Math.round(h * 0.12); y++) {
        var t = (y - top) / (h * 0.88), tier = Math.floor(t * tiers), tt = t * tiers - tier;
        var w = Math.round((h * 0.32) * (0.25 + 0.75 * t) * (0.6 + 0.4 * tt)) + 1;
        R(x - w, y, w * 2 + 1, 1, c);
        R(x - w, y, Math.max(1, Math.round(w * 0.5)), 1, cL);
        R(x + Math.round(w * 0.45), y, w - Math.round(w * 0.45) + 1, 1, cD);
        if (tt > 0.85) R(x - w + 1, y, w * 2 - 1, 1, cD);
      }
      R(x, top - 1, 1, 2, c);
      if (season() === 'kis' && wcat() === 'snow' && !far) for (var q = 1; q < tiers; q++) { var yy = top + Math.round(q * h * 0.88 / tiers) - 1, ww = Math.round(h * 0.32 * (0.25 + 0.75 * q / tiers) * 0.6); R(x - ww, yy, ww + 2, 1, '#f4f8ff'); }
    }
    function roundTree(x, base, r, far, seed) {
      var Ls = leafCols(far), L = Ls[Math.floor(rand01(seed) * Ls.length)], trunk = far ? mix('#5a3a22', PAL.haze, 0.5) : '#5a3a22';
      var th = Math.round(r * 1.1);
      R(x - 1, base - th, 3, th, trunk); R(x - 1, base - th, 1, th, mix(trunk, '#000000', 0.25));
      var cy = base - th - r + 2, bare = season() === 'kis';
      if (bare) {
        for (var b = 0; b < 5; b++) { var a = -Math.PI / 2 + (b - 2) * 0.45; for (var s = 0; s < r; s++) R(Math.round(x + Math.cos(a) * s), Math.round(cy + r - 2 + Math.sin(a) * s), 1, 1, trunk); }
        return;
      }
      var blobs = [[0, 0, r], [-r * 0.6, r * 0.3, r * 0.7], [r * 0.6, r * 0.35, r * 0.7], [0, -r * 0.45, r * 0.65]];
      for (var i = 0; i < blobs.length; i++) discS(x + blobs[i][0], cy + blobs[i][1], blobs[i][2], L[1]);
      for (i = 0; i < blobs.length; i++) discS(x + blobs[i][0] - 1, cy + blobs[i][1] - 1, blobs[i][2] * 0.7, L[2]);
      discS(x - r * 0.3, cy - r * 0.4, r * 0.35, L[3]);
      for (var yy = Math.round(cy - r); yy < cy + r * 1.2; yy++) for (var xx = Math.round(x - r * 1.4); xx < x + r * 1.4; xx++) {
        var dx = xx - x - r * 0.3, dy = yy - cy - r * 0.35;
        if (dx * dx + dy * dy < r * r * 0.5 && rand01(seed + xx * 3.1 + yy * 7.7) < 0.5) {
          R(xx, yy, 1, 1, L[0]);
        }
      }
      speckle(Math.round(x - r), Math.round(cy - r), Math.round(r * 2), Math.round(r * 2), L[3], 0.04, seed);
      if (season() === 'ilk' && L[3] === '#f2b8c8') speckle(Math.round(x - r), Math.round(cy - r), Math.round(r * 2), Math.round(r * 1.6), '#ffffff', 0.05, seed + 3);
    }
    /* Doldurulmuş disk (yalnız zaten çizilmiş alanları değil, her yeri boyar) */
    function discS(cx, cy, r, col) {
      for (var y = Math.floor(-r); y <= r; y++) { var w = Math.floor(Math.sqrt(Math.max(0, r * r - y * y))); R(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1, col); }
    }
    function bush(x, base, r, seed, flowers) {
      var L = leafCols(false)[0];
      if (season() === 'kis') L = ['#2c4a30', '#3a5e3a', '#4e7448', '#62885a'];
      discS(x, base - r, r, L[0]); discS(x - 1, base - r - 1, r - 1, L[1]); discS(x - 2, base - r - 2, Math.max(1, r - 3), L[2]);
      R(x - r, base - 1, r * 2 + 1, 1, L[0]);
      speckle(x - r, base - 2 * r, r * 2, r * 2 - 1, L[3], 0.08, seed);
      if (flowers && season() !== 'kis') {
        for (var i = 0; i < r; i++) { var fx = Math.round(x - r + 1 + rand01(seed + i) * (2 * r - 2)), fy = Math.round(base - r * 1.6 + rand01(seed + i * 3) * r); R(fx, fy, 1, 1, flowers); R(fx + 1, fy + 1, 1, 1, PAL.yelL); }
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
      var W2 = LW * 2, H2 = LH * 2, c = mkCanvas(W2, H2), x2 = c.getContext('2d'), col = skyColors(sky, wc);
      var hz = Math.max(2, Y(300) * 2), N = 20, bands = [], i, x, y;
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
      c.hr = true;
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
      for (x = L0; x < L1; x++) {
        var hy = 214 + Math.round(Math.sin(x * 0.021) * 10 + Math.sin(x * 0.057 + 1) * 5);
        R(x, hy, 1, 330 - hy, PAL.hazeL);
        var hy2 = 236 + Math.round(Math.sin(x * 0.03 + 2) * 8 + Math.sin(x * 0.09) * 3);
        R(x, hy2, 1, 330 - hy2, PAL.haze);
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
      R(x - 2, y - 2, w + 4, h + 4, opt.frame || PAL.cream); R(x - 2, y + h + 1, w + 4, 1, '#c8bca0');
      R(x - 3, y + h + 2, w + 6, 2, opt.sill || PAL.woodL); R(x - 3, y + h + 3, w + 6, 1, PAL.wood);
      for (var j = 0; j < h; j++) R(x, y + j, w, 1, mix('#7ec4f0', '#d8f0ff', j / h));
      for (var i = 0; i < w; i += 4) { var th = 3 + Math.round(rand01(x + i) * 5); R(x + i, y + h - th, 4, th, rand01(x + i * 2) < 0.5 ? '#4a8a5a' : '#3a7a4e'); R(x + i + 1, y + h - th - 1, 2, 1, '#4a8a5a'); }
      R(x, y + h - 2, w, 2, '#3a6e44');
      R(x + Math.floor(w / 2), y, 1, h, opt.frame || PAL.cream);
      if (h > 14) R(x, y + Math.floor(h / 2), w, 1, opt.frame || PAL.cream);
      R(x + 1, y + 1, 2, 1, '#ffffff'); R(x + 1, y + 2, 1, 1, '#ffffff');
      if (opt.curtain) {
        var cc = opt.curtain, cS = shadeHex(cc, -0.25);
        R(x - 6, y - 4, 5, h + 9, cc); R(x - 6, y - 4, 1, h + 9, cS); R(x - 3, y - 4, 1, h + 9, cS);
        R(x + w + 1, y - 4, 5, h + 9, cc); R(x + w + 5, y - 4, 1, h + 9, cS); R(x + w + 2, y - 4, 1, h + 9, cS);
        R(x - 8, y - 5, w + 16, 1, PAL.woodD);
      }
    }
    function stairs(xa, ya, xb, yb, n) {
      /* xa,ya: alt uç; xb,yb: üst uç. Basamaklar + yan kiriş + korkuluk */
      var dir = xb > xa ? 1 : -1, i;
      for (i = 0; i < n; i++) {
        var t0 = i / n, sx = Math.round(xa + (xb - xa) * t0), sy = Math.round(ya + (yb - ya) * t0);
        var stepW = Math.max(4, Math.round(Math.abs(xb - xa) / n) + 3);
        var lx = dir > 0 ? sx - 1 : sx - stepW + 2;
        R(lx, sy - 3, stepW, 3, PAL.woodL); R(lx, sy - 3, stepW, 1, PAL.woodLL); R(lx, sy - 1, stepW, 1, PAL.wood);
      }
      for (i = 0; i <= 40; i++) { var t = i / 40, x = Math.round(xa + (xb - xa) * t), y = Math.round(ya + (yb - ya) * t); R(x - (dir > 0 ? 3 : -1), y - 1, 3, 3, PAL.woodD); R(x + dir * 2, y - 22, 1, 1, PAL.woodD); }
      for (i = 0; i <= 6; i++) { var t2 = i / 6, x2 = Math.round(xa + (xb - xa) * t2), y2 = Math.round(ya + (yb - ya) * t2); R(x2 + dir * 2, y2 - 22, 1, 20, PAL.wood); }
    }
    function drawHouse() {
      var x0 = HOUSE.x0, x1 = HOUSE.x1, x, y, i;
      /* --- çatı katı iç duvarı (eğik tavan altında ahşap) --- */
      for (x = x0 + 6; x < x1 - 6; x++) {
        var cy = Math.ceil(ceilY(x));
        R(x, cy, 1, FLOOR.a - cy, '#cf9e6a');
        if ((x - x0) % 9 === 0) R(x, cy, 1, FLOOR.a - cy, '#b88654');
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
      R(336, 290, 58, 16, '#e8e2d4'); R(336, 288, 58, 3, '#7a6a5a'); R(336, 288, 58, 1, '#9a8a7a');
      for (x = 340; x < 392; x += 13) { R(x, 293, 11, 11, '#f4efe4'); R(x + 1, 293, 1, 11, '#ffffff'); R(x + 9, 297, 1, 3, PAL.metalD); }
      R(342, 284, 12, 4, PAL.metal); R(343, 285, 10, 2, PAL.metalD); R(347, 279, 1, 5, PAL.metalD); R(347, 279, 4, 1, PAL.metalD);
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
      for (y = 72; y < 128; y++) for (x = 294; x < 308; x++) R(x, y, 1, 1, ((y % 4 === 0) || ((x + (Math.floor(y / 4) % 2) * 3) % 6 === 0)) ? PAL.brickD : (y % 4 === 1 ? PAL.brickL : PAL.brick));
      R(282, 124, 38, 5, PAL.woodM); R(282, 124, 38, 1, PAL.woodLL); R(282, 128, 38, 1, PAL.woodD);
      for (y = 129; y < FLOOR.a; y++) for (x = 284; x < 318; x++) R(x, y, 1, 1, ((y % 5 === 0) || ((x + (Math.floor(y / 5) % 2) * 4) % 8 === 0)) ? PAL.stoneD : (y % 5 === 1 ? PAL.stoneL : PAL.stone));
      R(291, 138, 20, 22, '#2a1a14'); R(292, 139, 18, 21, '#3a2418'); R(291, 138, 20, 1, PAL.stoneD);
      R(290, FLOOR.a - 2, 22, 2, '#4a4a50');
      /* --- çatı --- */
      for (x = ROOF.ex0; x <= ROOF.ex1; x++) {
        var ry = Math.round(roofY(x));
        R(x, ry, 1, 8, PAL.roof);
        R(x, ry, 1, 1, PAL.roofL); R(x, ry + 7, 1, 1, PAL.roofD);
        if ((x + (Math.floor(ry / 3) % 2) * 3) % 6 === 0) R(x, ry + 2, 1, 5, PAL.roofD);
        if (Math.floor(ry) % 3 === 0) R(x, ry + 1, 1, 1, PAL.roofM);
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
      for (y = chT; y < Math.round(roofY(300)) + 4; y++) for (x = 296; x < 310; x++) R(x, y, 1, 1, ((y % 4 === 0) || ((x + (Math.floor(y / 4) % 2) * 3) % 6 === 0)) ? PAL.brickD : (y % 4 === 1 ? PAL.brickL : PAL.brick));
      R(294, chT - 3, 18, 3, PAL.stoneD); R(294, chT - 3, 18, 1, PAL.stoneL);
      /* saçak altı (eave) */
      R(ROOF.ex0, Math.round(roofY(ROOF.ex0)) + 8, 18, 2, PAL.roofD); R(ROOF.ex1 - 17, Math.round(roofY(ROOF.ex1)) + 8, 18, 2, PAL.roofD);
      if (wcat() === 'snow') for (x = ROOF.ex0; x <= ROOF.ex1; x++) { var sy = Math.round(roofY(x)); R(x, sy - 2, 1, 3, '#f4f8ff'); }
    }

    /* ---------- GARAJ ---------- */
    function drawGarage() {
      var g0 = GAR.x0, g1 = GAR.x1, x, y, mid = (g0 + g1) / 2;
      /* duvar (siding) */
      for (y = GAR.y0; y < GAR.base; y++) { R(g0, y, g1 - g0, 1, (y - GAR.y0) % 5 === 0 ? PAL.sideD : PAL.side); }
      R(g0, GAR.y0, 2, GAR.base - GAR.y0, PAL.sideL); R(g1 - 2, GAR.y0, 2, GAR.base - GAR.y0, PAL.sideD);
      /* üçgen alın */
      var top = 220;
      for (y = top; y < GAR.y0; y++) { var hw = Math.round((y - top) * (g1 - g0 + 12) / 2 / (GAR.y0 - top)); R(mid - hw + 6, y, 2 * hw - 12 > 0 ? 2 * hw - 12 : 1, 1, (y - top) % 5 === 0 ? PAL.sideD : PAL.side); }
      for (y = top - 4; y < GAR.y0 + 4; y++) {
        var hw2 = Math.round((y - top + 4) * (g1 - g0 + 16) / 2 / (GAR.y0 - top + 4));
        R(mid - hw2, y, 5, 1, PAL.roof); R(mid + hw2 - 5, y, 5, 1, PAL.roof);
        R(mid - hw2, y, 1, 1, PAL.roofL); R(mid + hw2 - 1, y, 1, 1, PAL.roofD);
      }
      if (wcat() === 'snow') for (y = top - 4; y < GAR.y0 + 4; y++) { var hw3 = Math.round((y - top + 4) * (g1 - g0 + 16) / 2 / (GAR.y0 - top + 4)); R(mid - hw3 - 1, y - 1, 3, 1, '#f4f8ff'); R(mid + hw3 - 2, y - 1, 3, 1, '#f4f8ff'); }
      /* alın penceresi */
      R(mid - 6, 232, 12, 10, PAL.cream); R(mid - 5, 233, 10, 8, PAL.glass); R(mid, 233, 1, 8, PAL.cream); R(mid - 5, 237, 10, 1, PAL.cream);
      WINDOWS.push([mid - 5, 233, 10, 8]);
      /* kapı açıklığı: içerisi (arka duvar, raflar) */
      R(GAR.dx0 - 2, GAR.dy0 - 2, GAR.dx1 - GAR.dx0 + 4, GAR.base - GAR.dy0 + 2, '#f4ead2');
      R(GAR.dx0, GAR.dy0, GAR.dx1 - GAR.dx0, GAR.base - GAR.dy0, '#6a6258');
      for (x = GAR.dx0 + 4; x < GAR.dx1; x += 8) R(x, GAR.dy0, 1, GAR.base - GAR.dy0, '#625a50');
      R(GAR.dx0, GAR.base - 6, GAR.dx1 - GAR.dx0, 6, '#8a8478'); R(GAR.dx0, GAR.base - 6, GAR.dx1 - GAR.dx0, 1, '#a09a8e');
      /* yan raf ve aletler */
      R(GAR.dx1 - 9, 276, 8, 1, PAL.woodD); R(GAR.dx1 - 9, 290, 8, 1, PAL.woodD);
      R(GAR.dx1 - 8, 271, 3, 5, PAL.red); R(GAR.dx1 - 4, 272, 3, 4, PAL.blue); R(GAR.dx1 - 8, 285, 6, 5, '#c8a040');
      /* sarılmış garaj kapısı */
      R(GAR.dx0 - 1, GAR.dy0, GAR.dx1 - GAR.dx0 + 2, 4, '#d8d0bc'); R(GAR.dx0 - 1, GAR.dy0 + 3, GAR.dx1 - GAR.dx0 + 2, 1, '#a8a08c');
      /* lambalar */
      R(g0 + 3, 270, 3, 5, PAL.ink); R(g0 + 3, 271, 3, 3, '#f2d48a'); R(g1 - 6, 270, 3, 5, PAL.ink); R(g1 - 6, 271, 3, 3, '#f2d48a');
      /* garaj yolu */
      for (y = GAR.base; y < 352; y++) { var e = Math.round((y - GAR.base) * 0.35); R(GAR.dx0 - 2 - e, y, GAR.dx1 - GAR.dx0 + 4 + 2 * e, 1, (y - GAR.base) % 7 === 6 ? '#9a968c' : '#b4b0a6'); }
      R(GAR.dx0 - 2, GAR.base, GAR.dx1 - GAR.dx0 + 4, 1, '#8a867c');
    }

    /* ---------- SERA ---------- */
    function drawGreenhouse() {
      var x0 = 4, x1 = 70, base = 348, top = 300, peak = 282, mid = 37, x, y;
      /* içi: toprak, raflar, bitkiler */
      for (y = peak; y < base; y++) {
        var hw = y < top ? Math.round((y - peak) * (x1 - x0) / 2 / (top - peak)) : (x1 - x0) / 2;
        R(mid - hw, y, hw * 2, 1, mix('#bfe2d8', '#e8f6f0', (y - peak) / (base - peak)));
      }
      R(x0, 336, x1 - x0, 12, '#6a4a30'); R(x0, 336, x1 - x0, 1, '#8a6440');
      R(x0 + 2, 322, 24, 2, PAL.woodM); R(x1 - 26, 322, 24, 2, PAL.woodM);
      for (x = x0 + 4; x < x1 - 2; x += 8) {
        if (season() === 'kis' && x % 16 === 4) continue;
        var ph = 8 + Math.round(rand01(x) * 6);
        R(x + 1, 336 - ph, 1, ph, '#3a7a3a'); R(x - 1, 336 - ph + 2, 2, 2, PAL.leafL); R(x + 2, 336 - ph + 4, 2, 2, PAL.leaf); R(x, 336 - ph, 2, 2, PAL.leafL);
        if (season() !== 'kis') { R(x + 2, 336 - ph + 6, 2, 2, PAL.red); R(x - 1, 336 - ph + 8, 2, 2, x % 3 ? PAL.redL : PAL.orange); }
      }
      for (x = x0 + 6; x < x1 - 4; x += 10) { R(x, 317, 5, 5, '#c0623a'); R(x + 1, 313, 3, 4, PAL.leafL); }
      /* çerçeve (beyaz) */
      var fc = '#f0f2ee', fs = '#b8c0bc';
      R(x0, top, 1, base - top, fc); R(x1 - 1, top, 1, base - top, fc);
      for (x = x0 + 11; x < x1 - 2; x += 11) R(x, top, 1, base - top, fc);
      R(x0, top, x1 - x0, 1, fc); R(x0, 320, x1 - x0, 1, fc); R(x0, base - 1, x1 - x0, 1, fs);
      for (y = peak; y <= top; y++) { var hw2 = Math.round((y - peak) * (x1 - x0) / 2 / (top - peak)); R(mid - hw2, y, 1, 1, fc); R(mid + hw2 - 1, y, 1, 1, fc); }
      R(mid, peak, 1, top - peak, fc);
      /* camda parlama */
      for (var i = 0; i < 6; i++) { R(x0 + 3 + i, 306 + i, 1, 1, '#ffffff'); R(x0 + 25 + i, 324 + i, 1, 1, '#ffffff'); R(x1 - 14 + i, 304 + i, 1, 1, '#ffffff'); }
      /* kapı */
      R(mid - 5, 324, 10, 24, fs); R(mid - 4, 325, 8, 23, 'rgba(255,255,255,0)'); R(mid - 4, 325, 8, 1, fc); R(mid + 3, 336, 1, 2, '#c8a040');
      R(x0 - 1, base - 1, x1 - x0 + 2, 2, PAL.stone);
    }

    /* ---------- BALKON (direkler aynı zamanda hamak direği) ---------- */
    var BAL = { x0: 74, x1: 120, p0: 77, p1: 116 };
    function drawBalcony() {
      var y = FLOOR.u, x;
      /* direkler */
      R(BAL.p0 - 1, y + 4, 4, FLOOR.yard - y - 3, PAL.woodM); R(BAL.p0 - 1, y + 4, 1, FLOOR.yard - y - 3, PAL.woodL); R(BAL.p0 + 2, y + 4, 1, FLOOR.yard - y - 3, PAL.woodD);
      R(BAL.p1 - 1, y + 4, 4, FLOOR.yard - y - 3, PAL.woodM); R(BAL.p1 - 1, y + 4, 1, FLOOR.yard - y - 3, PAL.woodL); R(BAL.p1 + 2, y + 4, 1, FLOOR.yard - y - 3, PAL.woodD);
      R(BAL.p0 - 3, FLOOR.yard - 1, 8, 2, PAL.stone); R(BAL.p1 - 3, FLOOR.yard - 1, 8, 2, PAL.stone);
      /* zemin */
      R(BAL.x0, y, BAL.x1 - BAL.x0, 5, PAL.woodM); R(BAL.x0, y, BAL.x1 - BAL.x0, 1, PAL.woodLL); R(BAL.x0, y + 4, BAL.x1 - BAL.x0, 1, PAL.woodD);
      /* korkuluk */
      R(BAL.x0, y - 18, BAL.x1 - BAL.x0, 2, PAL.wood); R(BAL.x0, y - 18, BAL.x1 - BAL.x0, 1, PAL.woodL);
      for (x = BAL.x0; x < BAL.x1; x += 5) R(x, y - 16, 2, 16, PAL.woodM);
      R(BAL.x0, y - 16, 1, 16, PAL.woodD);
      /* tente */
      for (x = BAL.x0 - 2; x < BAL.x1; x++) { var st = Math.floor((x - BAL.x0 + 2) / 4) % 2; R(x, 190, 1, 6, st ? '#ffffff' : '#d23a32'); }
      for (x = BAL.x0 - 2; x < BAL.x1; x += 4) R(x, 196, 2, 2, Math.floor((x - BAL.x0 + 2) / 4) % 2 ? '#e8e8e8' : '#a82a24');
      R(BAL.x0 - 2, 189, BAL.x1 - BAL.x0 + 2, 1, '#7a2a20');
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
      var x, i;
      /* ön yol: kapıdan kaldırıma taşlar */
      for (var y = 318; y < 352; y += 5) { var sx = 202 + ((y / 5) % 2 ? 2 : 0); R(sx, y, 12, 4, PAL.stoneL); R(sx + 14, y, 12, 4, PAL.stoneL); R(sx, y + 3, 12, 1, PAL.stone); R(sx + 14, y + 3, 12, 1, PAL.stone); }
      /* çiçek tarhları (evin önü) */
      R(126, 316, 72, 8, '#6a4a30'); R(126, 316, 72, 1, '#8a6440'); speckle(126, 317, 72, 7, '#4e341e', 0.2, 31);
      for (x = 130; x < 196; x += 7) {
        if (season() === 'kis') { R(x + 2, 312, 1, 4, '#5a4a3a'); continue; }
        R(x + 2, 309, 1, 7, PAL.grassD); R(x + 1, 308, 3, 2, PAL.leaf);
        var fc = ['#e85a7a', PAL.yelL, '#f2f2f2', '#b87ae8', PAL.orange][Math.floor(rand01(x) * 5)];
        if (season() !== 'guz') { R(x + 1, 306, 3, 2, fc); R(x + 2, 305, 1, 1, fc); R(x + 2, 307, 1, 1, PAL.yel); }
      }
      /* çalılar */
      bush(244, 318, 7, 41, '#e85a7a'); bush(262, 320, 6, 42, PAL.yelL); bush(392, 320, 7, 43, null); bush(10, 352, 5, 44, null);
      bush(130, 348, 6, 45, '#f2f2f2'); bush(194, 350, 4, 46, '#b87ae8');
      /* çit: garajın sağ tarafı ve seranın arkası */
      for (x = -ox - 4; x < 2; x += 5) { R(x, 330, 2, 18, '#e8e0cc'); }
      /* posta kutusu */
      R(236, 336, 2, 12, PAL.woodD); R(231, 330, 12, 7, PAL.blue); R(231, 330, 12, 1, PAL.blueL); R(243, 331, 1, 4, PAL.red);
      /* sokak lambası (sağ) */
      R(506, 300, 2, 52, '#3a3a40'); R(500, 298, 10, 3, '#3a3a40'); R(500, 301, 6, 2, '#f2e2a0');
      /* çakıl ve çiçekler çimende */
      for (i = 0; i < 40; i++) { var fx2 = 72 + Math.round(rand01(i * 9.1) * 330), fy2 = 326 + Math.round(rand01(i * 4.7) * 20); if (fx2 > POOL.x0 - 6 && fx2 < POOL.x1 + 6 && fy2 < POOL.y1 + 4) continue; if (fx2 > 198 && fx2 < 232) continue; if (fx2 > GAR.dx0 - 14) continue; if (season() !== 'kis') R(fx2, fy2, 1, 1, ['#f2f2f2', PAL.yelL, '#e85a7a'][i % 3]); }
    }

    /* ---------- OTOBÜS DURAĞI (tabela + bank) ---------- */
    function drawStopStatic() {
      var x = STOP.x, b0 = STOP.bx0, b1 = STOP.bx1;
      /* bank */
      R(b0, 344, b1 - b0, 2, PAL.woodL); R(b0, 344, b1 - b0, 1, PAL.woodLL); R(b0, 338, b1 - b0, 2, PAL.woodM);
      R(b0 + 1, 346, 2, 7, '#3a3a40'); R(b1 - 3, 346, 2, 7, '#3a3a40'); R(b0 + 1, 338, 1, 8, '#3a3a40'); R(b1 - 2, 338, 1, 8, '#3a3a40');
      /* tabela direği */
      R(x, 316, 2, 40, '#4a4a52'); R(x, 316, 1, 40, '#6a6a72'); R(x - 2, 355, 6, 2, '#3a3a40');
      /* yuvarlak tabela + otobüs simgesi */
      discS(x + 1, 311, 6, '#ffffff'); discS(x + 1, 311, 5, '#2a6ab8');
      R(x - 2, 308, 7, 5, '#ffffff'); R(x - 1, 309, 5, 2, '#2a6ab8'); R(x - 1, 313, 1, 1, '#ffffff'); R(x + 3, 313, 1, 1, '#ffffff');
      /* sefer tablosu */
      R(x + 3, 322, 8, 10, '#f4f0e0'); R(x + 3, 322, 8, 1, PAL.yel); R(x + 4, 325, 6, 1, '#8a8a8a'); R(x + 4, 327, 5, 1, '#8a8a8a'); R(x + 4, 329, 6, 1, '#8a8a8a');
    }
