    /* =================== OKAN & FİLİZ: elle tasarlanmış piksel sanatı ===================
       Sanat ızgarası 80x112 (1 sanat pikseli = 0.5 mantıksal piksel = 2x2 ince hücre).
       Ayakta: baş merkezi ~(41,26), omuz 42, kalça 63, ayak tabanı 101. Görünüş: 'F' yarı önden (sağa dönük), 'S' tam yandan.
       Eski duruş verileri (POSES, mantıksal 40x56) poseMap ile bu iskelete taşınır. */
    function Art(w, h) { this.w = w; this.h = h; this.c = []; this.tx = 0; this.ty = 0; }
    Art.prototype.px = function (x, y, c) { x = Math.round(x + this.tx); y = Math.round(y + this.ty); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = c; };
    Art.prototype.get = function (x, y) { return (x >= 0 && y >= 0 && x < this.w && y < this.h) ? this.c[y * this.w + x] : undefined; };
    Art.prototype.rect = function (x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.px(x + i, y + j, c); };
    Art.prototype.poly = function (P, c) {
      var minY = 1e9, maxY = -1e9, i, tx = this.tx, ty = this.ty;
      for (i = 0; i < P.length; i++) { minY = Math.min(minY, P[i][1]); maxY = Math.max(maxY, P[i][1]); }
      this.tx = 0; this.ty = 0;
      for (var y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
        var yc = y + 0.5, xs = [];
        for (i = 0; i < P.length; i++) { var a = P[i], b = P[(i + 1) % P.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); }
        xs.sort(function (p, q) { return p - q; });
        for (i = 0; i + 1 < xs.length; i += 2) for (var x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) this.px(x + tx, y + ty, c);
      }
      this.tx = tx; this.ty = ty;
    };
    Art.prototype.ell = function (cx, cy, rx, ry, c) { for (var y = Math.floor(cy - ry); y <= cy + ry; y++) for (var x = Math.floor(cx - rx); x <= cx + rx; x++) { var dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) this.px(x, y, c); } };
    Art.prototype.line = function (x0, y0, x1, y1, c) {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy, n = 0;
      for (;;) { this.px(x0, y0, c); if ((x0 === x1 && y0 === y1) || ++n > 400) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    };
    Art.prototype.thick = function (pts, w, c) {
      for (var i = 0; i + 1 < pts.length; i++) { var a = pts[i], b = pts[i + 1], L = Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1])), n = Math.max(1, Math.ceil(L * 2));
        for (var s = 0; s <= n; s++) { var t = s / n; this.ell(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, w / 2, w / 2, c); } }
    };
    Art.prototype.outline = function (col) { var add = [], x, y; for (y = 0; y < this.h; y++) for (x = 0; x < this.w; x++) { if (this.get(x, y)) continue; if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) add.push(x, y); } for (var i = 0; i < add.length; i += 2) this.c[add[i + 1] * this.w + add[i]] = col; };
    Art.prototype.seam = function (from, to, col) { var s = [], x, y; for (y = 0; y < this.h; y++) for (x = 0; x < this.w; x++) { if (this.get(x, y) !== from) continue; if (this.get(x + 1, y) === to || this.get(x - 1, y) === to || this.get(x, y + 1) === to || this.get(x, y - 1) === to) s.push(x, y); } for (var i = 0; i < s.length; i += 2) this.c[s[i + 1] * this.w + s[i]] = col; };
    /* Sanat ızgarasını ince ızgaraya (Grid, HR=4) aktar: 1 sanat pikseli = 2x2 hücre */
    Art.prototype.toGrid = function (G) { for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) { var c = this.c[y * this.w + x]; if (c) { var X0 = x * 2, Y0 = y * 2; G.P(X0, Y0, c); G.P(X0 + 1, Y0, c); G.P(X0, Y0 + 1, c); G.P(X0 + 1, Y0 + 1, c); } } };

    var INK = '#1e1410';
    var artPalC = {};
    function artPal(id, out) {
      var k = id + '|' + out; if (artPalC[k]) return artPalC[k];
      var b = getPal(id, out), fem = id === 'filiz', p = {};
      p.fem = fem; p.out = out; p.coat = !!b.coat; p.short = !!b.short; p.scarf = b.scarf;
      p.sk = b.skin; p.skS = b.skinS; p.skD = mix(b.skinS, '#5a2a18', 0.35); p.skL = mix(b.skin, '#ffffff', 0.35);
      p.hr = b.hair; p.hrD = b.hairD; p.hrL = b.hairL; p.hrLL = mix(b.hairL, '#f0c890', 0.35);
      p.bd = b.beard || b.hair; p.bdD = b.beardD || b.hairD; p.bdL = b.beardL || b.hairL;
      p.tp = b.top; p.tpS = b.topS; p.tpD = mix(b.topS, '#000000', 0.3); p.tpL = b.topL;
      p.sh2 = b.shirt || b.top; p.sh2S = b.shirtS || b.topS;
      p.pn = b.pants; p.pnS = b.pantsS; p.pnD = mix(b.pantsS, '#000000', 0.28); p.pnL = b.pantsL;
      p.shoe = b.shoe; p.shoeS = b.shoeS; p.shoeL = mix(b.shoe, '#ffffff', 0.25); p.sole = '#e8e2d6';
      p.eyeW = '#fbf6ee'; p.iris = b.iris || '#5a3a22'; p.lip = fem ? '#d0606a' : '#c27064'; p.lipD = fem ? '#b84a58' : '#8a3a30';
      p.blush = fem ? '#f6a0a0' : '#f2a888';
      artPalC[k] = p; return p;
    }

    /* ---------- Eski duruşu yeni iskelete taşı ---------- */
    function vmap(y) { // ayakta dikey eşleme (mantıksal -> sanat)
      var K = [[0, 2], [13, 26], [23, 42], [38, 64], [51, 100]];
      if (y <= K[0][0]) return K[0][1] + (y - K[0][0]) * 2;
      for (var i = 1; i < K.length; i++) if (y <= K[i][0]) return K[i - 1][1] + (y - K[i - 1][0]) * (K[i][1] - K[i - 1][1]) / (K[i][0] - K[i - 1][0]);
      return 100 + (y - 51) * 2;
    }
    function poseMap(s) {
      var sit = !!s.sit, dy = s.dy || 0, n = { view: s.view, sit: sit, eyes: s.eyes || 'o', mouth: s.mouth || '', phones: s.phones };
      var cx = s.view === 'F' ? 41 : 40, sx = s.view === 'F' ? 1.7 : 2.2;
      function hx(x) { return cx + (x - 19.5) * sx; }
      function by(y) { return sit ? vmap(y - 7) + 24 : vmap(y); } /* gövde/kol noktaları */
      function ly(y) { return sit ? (y >= 44 ? 88 + (y - 44) * 12 / 7 : by(y)) : vmap(y); } /* bacak noktaları */
      function P(x, y) { return [hx(x), by(y + dy)]; }
      function arm(a) { return a ? [P(a[0], a[1]), P(a[2], a[3]), P(a[4], a[5])] : null; }
      function leg(a, abs) { if (!a) return null; var d2 = abs ? 0 : dy; return [[hx(a[0]), ly(a[1] + d2)], [hx(a[2]), ly(a[3] + d2)], [hx(a[4]), ly(a[5] + (sit ? 0 : d2))]]; }
      n.head = [hx(s.hx) - cx + (s.view === 'F' ? 0 : 0), by(s.hy + dy) - 26];
      if (s.view === 'F') {
        n.bodyDy = sit ? 24 + dy * 2 : dy * 2;
        n.armF = arm(s.armL); n.armN = arm(s.armR);
        n.legDefault = !sit && s.legL === FST.legL && s.legR === FST.legR;
        n.legF = leg(s.legL); n.legN = leg(s.legR);
        if (sit) { n.legF = [[35, 87], [40, 94], [39, 101]]; n.legN = [[47, 87], [54, 93], [53, 101]]; }
      } else {
        if (s.lean) { n.hip = [hx(s.lean[0]), by(s.lean[1])]; n.sho = [hx(s.lean[2]), by(s.lean[3])]; }
        else { n.hip = [40, by(s.hip + dy) + (sit ? 0 : 0)]; n.sho = [40, by(s.sy + dy) + 2]; if (!sit) { n.hip[1] = 64 + dy * 2; n.sho[1] = 41 + dy * 2; } }
        n.head = [n.sho[0] - 40, n.sho[1] - 41];
        n.armB = arm(s.armB); n.armF = arm(s.armF);
        n.legDefault = !sit && s.legB === SST.legB && s.legF === SST.legF;
        n.legB = leg(s.legB, s.legsAbs); n.legF = leg(s.legF, s.legsAbs);
      }
      if (s.prop) { var q = s.prop; n.prop = { k: q[0], a: P(q[1], q[2]), b: q.length > 4 ? P(q[3], q[4]) : null, f: q[3] || 0, g: q[4] || 0 }; }
      return n;
    }

    /* ---------- Baş: yarı önden ---------- */
    function eyesF(A, p, e) {
      var fem = p.fem;
      if (e === 'c') { A.line(37, 25, 39, 25, INK); A.line(42, 25, 45, 25, INK); A.px(36, 24, fem ? INK : p.skS); A.px(46, 24, fem ? INK : p.skS); return; }
      var oy = e === 'u' ? -1 : 0, ix = e === 'l' ? -1 : 0;
      if (fem) {
        A.rect(37, 23, 3, 4, p.eyeW); A.rect(38 + ix, 23 + oy, 2, 3, p.iris); A.rect(39 + ix, 24 + oy, 1, 2, INK); A.px(38 + ix, 23 + oy, '#ffffff'); A.rect(36, 22, 4, 1, INK); A.px(35, 21, INK);
        A.rect(42, 23, 4, 4, p.eyeW); A.rect(43 + ix, 23 + oy, 3, 3, p.iris); A.rect(44 + ix, 24 + oy, 2, 2, INK); A.px(43 + ix, 23 + oy, '#ffffff'); A.rect(42, 22, 5, 1, INK); A.px(47, 21, INK); A.px(47, 22, INK); A.px(48, 21, INK);
      } else {
        A.rect(37, 24, 3, 3, p.eyeW); A.px(39 + ix, 24 + oy, p.iris); A.px(39 + ix, 25 + oy, INK); A.px(39 + ix, 26 + oy, p.iris); A.rect(37, 23, 3, 1, INK);
        A.rect(42, 24, 4, 3, p.eyeW); A.rect(44 + ix, 24 + oy, 2, 3, p.iris); A.px(44 + ix, 25 + oy, INK); A.px(45 + ix, 25 + oy, INK); A.px(44 + ix, 24 + oy, '#ffffff'); A.rect(42, 23, 4, 1, INK);
      }
    }
    function hairBackF(A, p) {
      if (!p.fem) return;
      A.poly([[31, 18], [36, 12], [46, 12], [51, 18], [53, 30], [54, 44], [52, 56], [48, 58], [44, 52], [38, 52], [34, 58], [30, 56], [28, 44], [29, 30]], p.hr);
      A.poly([[28, 44], [30, 56], [34, 58], [33, 48]], p.hrD); A.poly([[52, 40], [54, 46], [52, 56], [50, 50]], p.hrD);
    }
    function headFront(A, p, P) {
      var fem = p.fem;
      A.rect(37, 33, 7, 6, p.skS); A.rect(37, 33, 3, 6, p.sk);
      if (fem) {
        A.poly([[34, 19], [38, 15], [45, 15], [49, 18], [50, 24], [49.5, 30], [47, 34], [42, 36.5], [38, 35], [35, 31], [33.5, 26]], p.sk);
        A.poly([[33.5, 24], [36, 24], [36, 32], [35, 31]], p.skS);
        A.ell(46.5, 29.5, 2, 1.3, p.blush); A.ell(37.5, 29.5, 1.3, 1, p.blush);
        A.line(46.5, 25, 47, 28, p.skS); A.px(47, 28, p.skD); A.px(48, 27, p.skL);
        if (P.mouth === 'o') { A.rect(42, 31, 3, 2, p.lipD); A.px(43, 32, '#7a2a30'); }
        else { A.rect(42, 31, 4, 1, p.lipD); A.rect(42, 32, 3, 1, p.lip); A.px(43, 32, '#f0a0a8'); }
        eyesF(A, p, P.eyes);
        A.line(36, 19, 39, 19, p.hrD); A.line(42, 19, 46, 19, p.hrD); A.px(47, 20, p.hrD);
        A.poly([[32, 26], [31, 18], [35, 12], [41, 10], [48, 11], [52, 16], [52, 23], [50, 19], [47, 17], [43, 17], [39, 18.5], [36, 21], [34.5, 27]], p.hr);
        A.poly([[48, 17], [51, 18], [52, 25], [50.5, 22]], p.hr);
        A.thick([[32, 25], [30.5, 31], [31.5, 37], [30.5, 43], [31.5, 49]], 3.5, p.hr);
        A.thick([[51.5, 24], [53, 30], [52, 36], [53, 42], [52, 49]], 3.2, p.hr);
        A.line(31, 29, 32, 33, p.hrL); A.line(31, 39, 32, 44, p.hrL); A.line(52, 28, 53, 32, p.hrL); A.line(52, 39, 53, 43, p.hrL);
        A.line(33, 17, 38, 13, p.hrL); A.line(40, 12, 46, 12, p.hrLL); A.line(41, 14, 45, 13, p.hrL); A.px(49, 14, p.hrL);
        A.line(30, 33, 31, 36, p.hrD); A.line(53, 35, 52, 38, p.hrD); A.line(38, 15, 36, 19, p.hrD); A.line(44, 15, 42, 17, p.hrD);
      } else {
        A.poly([[33, 18], [37, 14], [45, 14], [49, 17], [51, 23], [50, 30], [47, 35], [42, 37], [37, 36], [34, 32], [32, 26]], p.sk);
        A.poly([[32, 24], [35, 24], [35, 33], [33, 31]], p.skS);
        A.ell(46.5, 29.5, 2, 1.3, p.blush);
        A.ell(31.5, 27, 2.2, 3.3, p.sk); A.px(31, 26, p.skS); A.px(31, 27, p.skD); A.px(31, 28, p.skS);
        A.poly([[34, 28], [36, 31], [40, 32], [45, 31], [49, 29], [50, 30], [48, 35], [43, 38], [38, 37], [34, 33]], p.bd);
        A.poly([[35, 30], [37, 32], [37, 35], [35, 33]], p.bdD);
        A.px(40, 36, p.bdL); A.px(44, 35, p.bdL); A.px(46, 33, p.bdL); A.px(38, 34, p.bdL);
        A.poly([[41, 30], [44, 29], [48, 30], [47, 31], [42, 31]], p.bd);
        if (P.mouth === 'o') { A.rect(43, 32, 3, 2, '#5a1e18'); } else { A.rect(43, 32, 3, 1, p.lip); A.px(44, 33, p.lipD); }
        A.poly([[46, 23], [48, 28], [49, 29], [46, 29]], p.sk); A.px(46, 29, p.skS); A.px(47, 29, p.skD); A.line(45, 24, 46, 28, p.skS); A.px(48, 26, p.skL);
        eyesF(A, p, P.eyes);
        A.rect(36, 21, 4, 1, p.hrD); A.rect(43, 21, 4, 1, p.hrD); A.px(46, 20, p.hrD);
        A.rect(40, 17, 4, 1, p.skL); A.rect(39, 18, 2, 1, p.skL);
        A.poly([[31, 26], [30, 18], [33, 12], [38, 8], [45, 8], [50, 10], [53, 15], [52, 21], [50, 18], [48, 20], [46, 17], [43, 19], [40, 17], [37, 20], [35, 19], [34, 25]], p.hr);
        A.ell(36, 10, 3.5, 3, p.hr); A.ell(42, 8, 4, 3, p.hr); A.ell(48, 10, 3.5, 3, p.hr); A.ell(32, 15, 2.5, 3.5, p.hr);
        A.poly([[47, 8], [51, 6], [50, 10]], p.hr); A.poly([[39, 7], [40, 4], [43, 6]], p.hr);
        A.line(35, 10, 38, 9, p.hrL); A.line(41, 7, 44, 7, p.hrL); A.line(47, 9, 49, 10, p.hrL); A.px(33, 14, p.hrL); A.px(36, 13, p.hrL); A.px(45, 12, p.hrL); A.px(50, 14, p.hrL);
        A.line(32, 19, 33, 24, p.hrD); A.line(44, 14, 45, 17, p.hrD); A.line(39, 13, 40, 16, p.hrD); A.line(48, 13, 49, 16, p.hrD); A.line(36, 14, 36, 17, p.hrD);
      }
      if (P.phones) { A.thick([[31, 22], [33, 10], [41, 6], [50, 10], [53, 22]], 1.6, '#2a2a30'); A.ell(31.5, 26, 2.6, 3.4, '#3a3a40'); A.ell(53, 25, 2.4, 3.2, '#c0392b'); A.px(52, 24, '#e86a5a'); }
    }
    /* ---------- Baş: yandan (sağa) ---------- */
    function hairBackS(A, p) {
      if (!p.fem) return;
      A.poly([[32, 18], [38, 12], [46, 13], [46, 22], [42, 28], [40, 40], [36, 52], [31, 50], [29, 40], [30, 28]], p.hr);
      A.poly([[29, 40], [31, 50], [36, 52], [33, 44]], p.hrD);
    }
    function headSide(A, p, P, noNeck) {
      var fem = p.fem;
      if (!noNeck) { A.rect(38, 33, 6, 7, p.skS); A.rect(41, 33, 3, 7, p.sk); }
      A.poly([[34, 20], [38, 15], [45, 15], [49, 18], [50, 22], [50, 24], [52, 28], [50, 29], [50, 31], [49, 34], [44, 37], [39, 36], [36, 33], [34, 27]], p.sk);
      A.px(51, 28, p.skS); A.px(50, 28, p.skD);
      A.ell(39, 27, 2, 3, p.sk); A.px(39, 26, p.skS); A.px(39, 27, p.skD); A.px(38, 28, p.skS);
      A.ell(46, 30, 1.6, 1.1, p.blush);
      var e = P.eyes, up = e === 'u' ? -1 : 0;
      if (e === 'c') { A.line(45, 25, 48, 25, INK); if (fem) A.px(48, 24, INK); }
      else if (fem) { A.rect(46, 23, 2, 3, p.eyeW); A.rect(47, 23 + up, 1, 3, p.iris); A.px(47, 24 + up, INK); A.rect(45, 22, 3, 1, INK); A.px(48, 21, INK); }
      else { A.rect(46, 24, 2, 2, p.eyeW); A.px(47, 24 + up, p.iris); A.px(47, 25 + up, INK); A.rect(45, 23, 3, 1, INK); }
      A.line(44, fem ? 19 : 21, 48, fem ? 19 : 21, p.hrD);
      if (fem) { if (P.mouth === 'o') A.rect(48, 31, 2, 2, p.lipD); else { A.rect(48, 32, 2, 1, p.lip); A.px(48, 31, p.lipD); } }
      else {
        A.poly([[38, 29], [41, 31], [46, 32], [50, 31], [50, 33], [48, 36], [43, 38], [39, 37], [37, 33]], p.bd);
        A.poly([[46, 30], [50, 29.5], [50, 31], [46, 31]], p.bd);
        if (P.mouth === 'o') A.rect(48, 32, 2, 2, '#5a1e18'); else { A.px(48, 32, p.lip); A.px(49, 32, p.lip); }
        A.px(42, 35, p.bdL); A.px(45, 34, p.bdL); A.px(40, 33, p.bdL); A.line(38, 30, 39, 34, p.bdD);
      }
      if (fem) {
        A.poly([[33, 26], [32, 18], [36, 12], [43, 10], [49, 13], [51, 19], [48, 18], [45, 16], [42, 18], [41, 22], [37, 22], [36, 27]], p.hr);
        A.thick([[34, 26], [32, 34], [33.5, 42], [32, 50]], 4.5, p.hr);
        A.line(35, 14, 42, 11, p.hrLL); A.line(36, 16, 41, 14, p.hrL); A.line(33, 30, 33, 36, p.hrL); A.line(32, 42, 33, 47, p.hrL); A.line(38, 18, 40, 21, p.hrD);
      } else {
        A.poly([[34, 27], [32, 19], [35, 12], [41, 8], [48, 9], [52, 14], [51, 19], [48, 17], [45, 19], [43, 17], [40, 21], [38, 24], [37, 28]], p.hr);
        A.ell(36, 12, 3, 3, p.hr); A.ell(42, 9, 4, 3, p.hr); A.ell(48, 11, 3.5, 3, p.hr); A.poly([[33, 13], [30, 12], [33, 17]], p.hr);
        A.line(36, 11, 39, 10, p.hrL); A.line(42, 8, 45, 8, p.hrL); A.px(48, 10, p.hrL); A.px(34, 16, p.hrL);
        A.line(36, 16, 37, 20, p.hrD); A.line(44, 13, 45, 16, p.hrD); A.line(40, 14, 40, 17, p.hrD);
      }
      if (P.phones) { A.thick([[38, 23], [37, 12], [42, 8], [47, 10]], 1.6, '#2a2a30'); A.ell(39, 27, 3, 3.6, '#c0392b'); A.px(38, 26, '#e86a5a'); }
    }

    /* ---------- Uzuvlar ---------- */
    function armArt(A, p, pts, back) {
      if (!pts) return;
      var fem = p.fem, w = p.kid ? 4 : fem ? 5 : 6, c = back ? p.tpS : p.tp, sk = back ? p.skS : p.sk, s = pts[0], e = pts[1], h = pts[2];
      A.thick(pts, w + 1.5, back ? p.tpD : p.tpD);
      if (p.bare) { A.thick(pts, w - 0.5, sk); }
      else if (p.short) { // tişört: kısa kol, ön kol çıplak
        var m = [s[0] + (e[0] - s[0]) * 0.55, s[1] + (e[1] - s[1]) * 0.55];
        A.thick([m, e, h], w - 0.5, sk); A.thick([s, m], w + 0.5, c); A.thick([[m[0] - 0.5, m[1]], [m[0] + 0.5, m[1] + 0.5]], w + 0.5, back ? p.tpD : p.tpS);
      } else {
        A.thick(pts, w, c);
        if (!back) A.line(s[0] - 1, s[1] + 1, e[0] - 1, e[1], p.tpL);
        var dx = h[0] - e[0], dy = h[1] - e[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
        A.thick([[h[0] - dx / L * 2.5, h[1] - dy / L * 2.5], [h[0] - dx / L * 1.2, h[1] - dy / L * 1.2]], w + 0.6, back ? p.tpD : p.tpS);
      }
      var dx2 = h[0] - e[0], dy2 = h[1] - e[1], L2 = Math.sqrt(dx2 * dx2 + dy2 * dy2) || 1, hx = h[0] + dx2 / L2 * 1.5, hy = h[1] + dy2 / L2 * 1.5;
      A.ell(hx, hy, p.kid ? 2 : fem ? 2.5 : 2.9, p.kid ? 2.3 : fem ? 2.8 : 3.2, sk);
      if (!back) { A.px(hx - 1, hy - 1, p.skL); A.px(hx + 1, hy + 1.5, p.skS); }
    }
    function legArt(A, p, pts, back, side) {
      if (!pts) return;
      var fem = p.fem, c = back ? p.pnS : p.pn;
      A.thick(pts, fem ? 7 : 8, back ? p.pnD : p.pnS);
      A.thick([[pts[0][0] - 0.5, pts[0][1]], [pts[1][0] - 0.5, pts[1][1]], [pts[2][0] - 0.5, pts[2][1]]], fem ? 5.5 : 6.5, c);
      if (!back) A.line(pts[0][0] + 1, pts[0][1] + 2, pts[1][0] + 1, pts[1][1], p.pnL);
      var fx = Math.round(pts[2][0]), fy = Math.round(pts[2][1]);
      if (side) { A.poly([[fx - 4, fy - 2], [fx + 2, fy - 2], [fx + 7, fy + 1], [fx + 7, fy + 3], [fx - 4, fy + 3]], back ? p.shoeS : p.shoe); A.rect(fx - 4, fy + 2, 11, 1, back ? '#a8a296' : p.sole); A.rect(fx - 2, fy - 2, 4, 1, back ? p.shoe : p.shoeL); }
      else { A.poly([[fx - 4, fy - 2], [fx + 3, fy - 2], [fx + 5, fy + 1], [fx + 5, fy + 3], [fx - 5, fy + 3]], back ? p.shoeS : p.shoe); A.rect(fx - 5, fy + 2, 10, 1, back ? '#a8a296' : p.sole); A.rect(fx - 2, fy - 2, 4, 1, p.shoeL); }
    }

    /* ---------- Gövde ---------- */
    function torsoFront(A, p, bodyDy, belly) {
      var fem = p.fem, ty = A.ty; A.ty = ty + bodyDy;
      if (fem) {
        var bot = p.coat ? 78 : 64;
        A.poly([[33, 39], [37, 37], [45, 37], [49, 39], [50, 46], [49, 54], [p.coat ? 51 : 50, bot], [p.coat ? 31 : 32, bot], [33, 54], [32, 46]], p.tp);
        A.poly([[45, 39], [49, 39], [50, 46], [49, 54], [p.coat ? 51 : 50, bot], [47, bot], [46, 50]], p.tpS);
        A.poly([[34, 41], [37, 39], [37, 49], [34, 50]], p.tpL);
        A.line(33, 43, 33, bot - 4, p.tpD);
        A.rect(32, bot - 2, 19, 2, p.tpS);
        if (p.coat) { A.line(41, 43, 41, bot - 1, p.tpD); A.px(43, 48, '#c8a040'); A.px(43, 56, '#c8a040'); A.px(43, 64, '#c8a040'); A.poly([[38, 37], [44, 37], [41, 46]], p.sh2); A.line(37, 37, 41, 46, p.tpD); A.line(45, 37, 41, 46, p.tpD); }
        else { A.poly([[38, 37], [44, 37], [41, 43]], p.sk); A.line(38, 37, 41, 43, p.tpD); A.line(44, 37, 41, 43, p.tpD); }
      } else {
        var bot2 = p.coat ? 78 : 64;
        A.poly([[30, 39], [36, 36], [45, 36], [51, 39], [53, 45], [53, bot2], [30, bot2], [29, 45]], p.tp);
        A.poly([[46, 39], [51, 39], [53, 45], [53, bot2], [48, bot2], [48, 48]], p.tpS);
        A.poly([[31, 41], [35, 39], [36, 51], [32, 53]], p.tpL);
        A.line(30, 43, 31, 58, p.tpD);
        if (p.coat) {
          A.line(42, 40, 42, bot2 - 1, p.tpD); A.px(44, 46, '#2a1a10'); A.px(44, 54, '#2a1a10'); A.px(44, 62, '#2a1a10'); A.px(44, 70, '#2a1a10');
          A.rect(30, bot2 - 2, 24, 2, p.tpS); A.line(31, 62, 40, 62, p.tpS); A.line(31, 63, 40, 63, p.tpD);
          if (p.scarf) { var sc = p.scarf, scD = mix(sc, '#000000', 0.3); A.poly([[34, 35], [47, 35], [48, 41], [33, 41]], sc); A.line(34, 38, 47, 38, scD); A.poly([[42, 40], [47, 40], [46, 54], [42, 54]], sc); A.line(44, 41, 44, 53, scD); for (var fx = 42; fx < 47; fx += 2) A.px(fx, 55, sc); }
          else A.poly([[36, 36], [45, 36], [43, 40], [38, 40]], p.tpD);
        } else if (p.short) {
          A.poly([[36, 36], [45, 36], [43, 39], [38, 39]], p.sk); A.line(36, 36, 38, 39, p.tpS); A.line(45, 36, 43, 39, p.tpS); A.line(38, 39, 43, 39, p.tpS);
          A.rect(30, 62, 24, 2, p.tpS); A.line(41, 44, 40, 58, p.tpS);
        } else {
          A.rect(30, 60, 24, 4, p.tpS); A.rect(30, 60, 24, 1, p.tpD);
          for (var x = 31; x < 53; x += 2) A.line(x, 61, x, 63, p.tpD);
          A.poly([[36, 36], [45, 36], [43, 40], [38, 40]], p.tpD);
          A.line(41, 43, 40, 55, p.tpS); A.line(44, 48, 46, 56, p.tpS);
        }
      }
      A.ty = ty;
    }
    function bellyFront(A, p, bodyDy, b) {
      if (!p.fem || !b) return;
      var bx = 46 + b * 4, br = 4 + b * 4, y = 58 + bodyDy;
      A.ell(bx, y, br + 0.8, br + 1.3, p.tpD); A.ell(bx, y, br, br + 0.5, p.tp); A.ell(bx + br * 0.45, y + 1, br * 0.55, br * 0.85, p.tpS); A.ell(bx - br * 0.3, y - 3, br * 0.35, br * 0.3, p.tpL);
    }
    function legsFrontDefault(A, p) {
      var fem = p.fem;
      if (fem) {
        A.poly([[33, 64], [41, 64], [40, 72], [39.5, 96], [33.5, 96], [33, 72]], p.pnS);
        A.poly([[41, 64], [50, 64], [50, 72], [49, 96], [42, 96], [41, 72]], p.pn);
        A.poly([[46, 67], [50, 67], [49, 95], [47, 95]], p.pnS); A.poly([[42, 68], [43.5, 68], [43.5, 94], [42.5, 94]], p.pnL);
        A.line(40, 72, 40, 96, INK); A.line(41, 72, 41, 96, p.pnD);
        A.rect(33, 93, 7, 1, p.pnD); A.rect(42, 93, 7, 1, p.pnS);
        A.poly([[33, 96], [40, 96], [40, 101], [31, 101], [31, 99]], p.shoe); A.rect(31, 100, 9, 1, p.sole);
        A.poly([[42, 96], [49, 96], [52, 99], [52, 101], [42, 101]], p.shoe); A.rect(42, 100, 10, 1, p.sole); A.rect(44, 96, 4, 1, p.shoeL);
      } else {
        A.poly([[31, 62], [41, 62], [40, 72], [39, 96], [32, 96], [31, 72]], p.pnS);
        A.poly([[41, 62], [52, 62], [52, 72], [51, 96], [42, 96], [41, 72]], p.pn);
        A.poly([[48, 66], [52, 66], [51, 95], [49, 95]], p.pnS);
        A.poly([[42, 68], [44, 68], [44, 94], [43, 94]], p.pnL); A.poly([[32, 66], [34, 66], [34, 90], [33, 90]], p.pn);
        A.line(40, 72, 40, 96, INK); A.line(41, 72, 41, 96, p.pnD); A.px(40, 71, p.pnD);
        A.rect(31, 61, 22, 2, p.pnD); A.rect(39, 61, 3, 2, '#c8a040');
        A.line(44, 70, 48, 73, p.pnS); A.line(35, 70, 38, 72, p.pnD);
        A.rect(32, 93, 7, 1, p.pnD); A.rect(42, 93, 9, 1, p.pnS);
        A.poly([[31, 96], [39, 96], [39, 101], [28, 101], [28, 99]], p.shoe); A.rect(28, 100, 11, 1, p.sole);
        A.poly([[42, 96], [51, 96], [55, 99], [55, 101], [42, 101]], p.shoe); A.rect(42, 100, 13, 1, p.sole);
        A.rect(44, 96, 5, 1, p.shoeL); A.rect(32, 96, 4, 1, p.shoeL); A.px(52, 98, p.shoeL);
      }
    }
    function torsoSide(A, p, hip, sho, belly) {
      var fem = p.fem, ux = sho[0] - hip[0], uy = sho[1] - hip[1], L = Math.sqrt(ux * ux + uy * uy) || 1; ux /= L; uy /= L;
      var nx = -uy, ny = ux; /* ileri yön (dikken +x) */
      function Q(b, f, t) { var bx = hip[0] + (sho[0] - hip[0]) * t, by = hip[1] + (sho[1] - hip[1]) * t; return [bx + nx * f, by + ny * f]; }
      var ext = p.coat ? -0.55 : 0; /* palto kalçanın altına iner */
      var back = fem ? -5.5 : -6.5, front = fem ? 5.5 : 6.5;
      A.poly([Q(0, back, ext), Q(0, front, ext), Q(0, front, 0.45), Q(0, front + 1.5, 0.75), Q(0, front - 1, 1), Q(0, back + 1, 1), Q(0, back, 0.75)], p.tp);
      A.poly([Q(0, back, ext), Q(0, back + 3, ext), Q(0, back + 3, 0.9), Q(0, back, 0.8)], p.tpS);
      var a = Q(0, front - 1.5, 0.85), b2 = Q(0, front - 0.5, 0.35); A.line(a[0], a[1], b2[0], b2[1], p.tpL);
      if (!fem && !p.coat && !p.short) { var r0 = Q(0, back, 0.12), r1 = Q(0, front, 0.12); A.line(r0[0], r0[1], r1[0], r1[1], p.tpD); }
      if (p.coat) { var c0 = Q(0, front - 2, 0.9), c1 = Q(0, front - 2, ext + 0.05); A.line(c0[0], c0[1], c1[0], c1[1], p.tpD); }
      if (p.coat && p.scarf) { var s0 = Q(0, back + 2, 1.02), s1 = Q(0, front + 1, 1.02); A.thick([s0, s1], 4, p.scarf); var s2 = Q(0, front - 0.5, 0.95), s3 = Q(0, front - 0.5, 0.6); A.thick([s2, s3], 3, p.scarf); }
      if (fem && belly) { var br = 2.5 + belly * 4, bc = Q(0, front - 2 + belly * 1.5, 0.3); A.ell(bc[0], bc[1], br, br * 1.25, p.coat ? p.tp : p.tp); A.ell(bc[0] + br * 0.55, bc[1] + 2, br * 0.35, br * 0.6, p.tpS); A.line(bc[0] - 1, bc[1] - 4, bc[0] + 1, bc[1] - 5, p.tpL); }
    }

    /* ---------- Eşyalar ---------- */
    function propArt(A, n, p) {
      var q = n.prop; if (!q) return;
      var x = q.a[0], y = q.a[1], i;
      if (q.k === 'mug') { A.rect(x - 3, y - 4, 6, 7, '#f4f0e8'); A.rect(x - 3, y - 4, 6, 1, '#c8c0b0'); A.rect(x + 1, y - 3, 2, 6, '#d8d0c4'); A.rect(x - 3, y - 1, 6, 2, '#c0392b'); A.rect(x + 3, y - 2, 2, 3, '#e4ded2'); A.px(x + 3, y - 1, INK);
        if (q.f !== undefined && n.eyes !== 'c') for (i = 0; i < 3; i++) A.px(x - 1 + ((i + q.f) % 2), y - 6 - i * 2, '#eef2f4'); }
      if (q.k === 'book') { A.poly([[x - 9, y - 1], [x, y + 1], [x, y + 8], [x - 9, y + 6]], q.f ? '#f8f4ea' : '#f4efe2'); A.poly([[x, y + 1], [x + 9, y - 1], [x + 9, y + 6], [x, y + 8]], '#e8e2d2');
        for (i = 0; i < 3; i++) { A.line(x - 7, y + 1 + i * 2, x - 2, y + 2 + i * 2, '#9a9a9a'); A.line(x + 2, y + 2 + i * 2, x + 7, y + 1 + i * 2, '#9a9a9a'); }
        A.poly([[x - 10, y + 6], [x, y + 9], [x + 10, y + 6], [x + 10, y + 7], [x, y + 10], [x - 10, y + 7]], '#3a6ab8'); }
      if (q.k === 'can') { A.poly([[x - 3, y - 4], [x + 5, y - 4], [x + 6, y + 4], [x - 4, y + 4]], '#3b8a5c'); A.rect(x - 3, y - 4, 8, 1, '#5aaa7a'); A.line(x + 5, y - 2, x + 11, y - 6 + q.f * 2, '#2f6e48'); A.line(x + 5, y - 1, x + 11, y - 5 + q.f * 2, '#2f6e48'); A.thick([[x - 3, y - 4], [x, y - 8], [x + 4, y - 4]], 1.2, '#2f6e48');
        if (q.f) for (i = 0; i < 4; i++) if ((i + (q.g || 0)) % 2 === 0) A.px(x + 12 + i, y - 3 + i * 3, '#7ec8ff'); }
      if (q.k === 'db') { var hs = [q.a, q.b]; for (i = 0; i < 2; i++) { var hx = hs[i][0], hy = hs[i][1]; A.rect(hx - 5, hy - 1, 10, 2, '#8a8a94'); A.rect(hx - 7, hy - 3, 3, 6, '#26262b'); A.rect(hx + 4, hy - 3, 3, 6, '#26262b'); A.px(hx - 6, hy - 2, '#5a5a62'); } }
      if (q.k === 'shovel') { var b = q.b; A.thick([q.a, [b[0], b[1] - 4]], 1.6, '#8a6a3a'); A.poly([[b[0] - 3, b[1] - 5], [b[0] + 3, b[1] - 5], [b[0] + 2, b[1] + 1], [b[0] - 2, b[1] + 1]], '#9aa0a6'); A.line(b[0] - 2, b[1] - 4, b[0] - 2, b[1], '#d0d4d8'); }
      if (q.k === 'paint') { var pc = [n.sho ? n.sho[0] + 3 : 47, n.sho ? n.sho[1] + 19 : 60]; A.ell(pc[0], pc[1], 6, 4, '#e9d7b0'); A.ell(pc[0] - 4, pc[1] + 1, 1.2, 1, '#cfbc94'); A.px(pc[0] - 2, pc[1] - 2, '#e2483a'); A.px(pc[0] + 1, pc[1] - 2, '#3d6fb8'); A.px(pc[0] + 3, pc[1], '#f0c05a'); A.px(pc[0], pc[1] + 1, '#5aa05a');
        A.thick([[x, y], [x + 4, y - 8]], 1.2, '#8a5530'); A.px(x + 4, y - 9, '#e2483a'); A.px(x + 5, y - 10, '#e2483a'); }
    }

    /* ---------- Tüm figür ---------- */
    function frontArt(A, p, n, belly) {
      var hd = n.head, bd = n.bodyDy;
      A.tx = hd[0]; A.ty = hd[1]; hairBackF(A, p); A.tx = 0; A.ty = 0;
      armArt(A, p, n.armF, true);
      if (n.legDefault) legsFrontDefault(A, p);
      else { if (n.sit) { A.ty = 0; A.poly([[31, 62 + bd], [52, 62 + bd], [52, 70 + bd], [31, 70 + bd]], p.pnS); } legArt(A, p, n.legF, true, false); legArt(A, p, n.legN, false, false); }
      torsoFront(A, p, bd, belly);
      A.tx = hd[0]; A.ty = hd[1]; headFront(A, p, n); A.tx = 0; A.ty = 0;
      armArt(A, p, n.armN, false);
      bellyFront(A, p, bd, belly);
      propArt(A, n, p);
    }
    function sideArt(A, p, n, belly) {
      var hd = n.head;
      A.tx = hd[0]; A.ty = hd[1]; hairBackS(A, p); A.tx = 0; A.ty = 0;
      armArt(A, p, n.armB, true);
      if (n.legDefault) { legArt(A, p, [[39, 64 + hd[1]], [38.5, 81], [38, 97]], true, true); legArt(A, p, [[41, 64 + hd[1]], [41.5, 81], [42, 97]], false, true); }
      else { legArt(A, p, n.legB, true, true); legArt(A, p, n.legF, false, true); }
      torsoSide(A, p, n.hip, n.sho, belly);
      A.tx = hd[0]; A.ty = hd[1]; headSide(A, p, n); A.tx = 0; A.ty = 0;
      armArt(A, p, n.armF, false);
      propArt(A, n, p);
    }
    /* Yürüyüş: 8 kare, ters kinematik */
    function ikA(hx, hy, fx, fy, L1, L2, sgn) { var dx = fx - hx, dy = fy - hy, d = Math.min(Math.sqrt(dx * dx + dy * dy), L1 + L2 - 0.01), a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)); var ux = dx / d, uy = dy / d, bx = hx + a * ux, by = hy + a * uy; return [bx + sgn * h * uy, by - sgn * h * ux]; }
    function walkArt(f) {
      var ph = f / 8, bob = (f % 4 === 1 || f % 4 === 2) ? -1 : 0, hipY = 64 + bob, S = 8.5;
      function foot(q) { q -= Math.floor(q); if (q < 0.5) return [40 + S - 4 * S * q, 98]; var t = (q - 0.5) / 0.5; return [40 - S + 2 * S * t, 98 - 5 * Math.sin(Math.PI * t)]; }
      function leg(q) { var ft = foot(q), kn = ikA(40, hipY, ft[0], ft[1], 16.5, 16.5, 1); return [[40, hipY], kn, [ft[0], ft[1] - 1]]; }
      function arm(q) { var s2 = Math.cos(2 * Math.PI * q), sx = 40, sy = 42 + bob, hx = sx - 9 * s2, hy = sy + 21 - Math.abs(s2) * 2.5; return [[sx, sy], ikA(sx, sy, hx, hy, 12, 12, -1), [hx, hy]]; }
      return { view: 'S', eyes: 'o', mouth: '', head: [0, bob], hip: [40, hipY], sho: [40, 41 + bob], legB: leg(ph + 0.5), legF: leg(ph), armB: arm(ph + 0.5), armF: arm(ph) };
    }
    /* Bisiklet / egzersiz bisikleti (eski mantıksal geometri x2) */
    function rideArt(A, p, f, belly, spin) {
      var th = f * Math.PI / 4, cx = 42, cy = 88, r = 8, hip = [30, 60], sho = [43, 40];
      var n = { eyes: 'o', mouth: '', head: [sho[0] - 40 + 2, sho[1] - 41 - 1] };
      A.tx = n.head[0]; A.ty = n.head[1]; hairBackS(A, p); A.tx = 0; A.ty = 0;
      var hB = spin ? [49, 52] : [61, 55], hF = spin ? [50, 53] : [62, 56];
      armArt(A, p, [[sho[0], sho[1] + 1], ikA(sho[0], sho[1] + 1, hB[0], hB[1], 12, 12, -1), hB], true);
      function leg(i) { var a = th + (i === 0 ? Math.PI : 0), fx = cx + r * Math.cos(a), fy = cy + r * Math.sin(a), kn = ikA(hip[0], hip[1], fx, fy, 19, 19, 1); legArt(A, p, [hip, kn, [fx, fy - 1]], i === 0, true); }
      leg(0);
      torsoSide(A, p, hip, sho, belly);
      A.tx = n.head[0]; A.ty = n.head[1]; headSide(A, p, n); A.tx = 0; A.ty = 0;
      leg(1);
      armArt(A, p, [[sho[0], sho[1] + 1], ikA(sho[0], sho[1] + 1, hF[0], hF[1], 12, 12, -1), hF], false);
    }
    /* Hamakta uzanma (eski 42x56 düzeni x2) */
    function lieArt(A, p, withBook, belly) {
      A.thick([[48, 90], [62, 90], [76, 88]], 8, p.pnD); A.thick([[48, 89], [62, 89], [76, 87]], 6.5, p.pnS);
      A.thick([[48, 86], [62, 86], [76, 84]], 8, p.pnS); A.thick([[48, 85], [62, 85], [76, 83]], 6.5, p.pn); A.line(50, 83, 74, 81, p.pnL);
      A.poly([[75, 74], [80, 74], [80, 87], [76, 87]], p.shoe); A.rect(79, 74, 1, 13, p.sole); A.poly([[75, 79], [80, 79], [80, 91], [76, 91]], p.shoeS);
      A.poly([[20, 78], [50, 79], [50, 94], [20, 94]], p.tp); A.rect(20, 91, 30, 3, p.tpS); A.line(22, 81, 46, 81, p.tpL);
      if (p.fem && belly) { A.ell(38, 78, 6 + belly * 3, 3 + belly * 3, p.tp); A.ell(38, 76.5, 3, 1.2, p.tpL); }
      if (p.fem) A.poly([[2, 70], [14, 70], [18, 94], [0, 94]], p.hr);
      A.tx = -29; A.ty = 56; headFront(A, p, { eyes: 'c', mouth: '' }); A.tx = 0; A.ty = 0;
      if (withBook) { armArt(A, p, [[30, 82], [31, 74], [34, 68]], false); propArt(A, { prop: { k: 'book', a: [27, 62], f: 0 } }, p); }
      else armArt(A, p, [[28, 82], [36, 86], [44, 84]], false);
    }

    function artSprite(id, key, f, out) {
      var p = artPal(id, out), A = new Art(84, 112), belly = id === 'filiz' ? bellySize() : 0, n;
      if (key === 'ride' || key === 'spin') rideArt(A, p, f || 0, belly, key === 'spin');
      else if (key === 'lie' || key === 'lieRead') lieArt(A, p, key === 'lieRead', belly);
      else if (key === 'sideHead') { A.h = 60; hairBackS(A, p); headSide(A, p, { eyes: 'o' }); }
      else if (key === 'sleepHead' || key === 'swimHead') { A.h = 60; hairBackF(A, p); headFront(A, p, { eyes: key === 'swimHead' ? 'o' : 'c', mouth: key === 'swimHead' ? 'o' : '' }); }
      else if (/^walk\d$/.test(key)) { n = walkArt(+key.charAt(4)); sideArt(A, p, n, belly); }
      else { n = poseMap(POSES[key](f || 0)); if (n.view === 'F') frontArt(A, p, n, belly); else sideArt(A, p, n, belly); }
      if (key === 'swimHead') for (var cy = 39; cy < A.h; cy++) for (var cx2 = 0; cx2 < A.w; cx2++) A.c[cy * A.w + cx2] = undefined;
      A.seam(p.sk, p.hr, p.skS);
      A.outline(INK);
      return A;
    }

    /* =================== YAYALAR: aynı tarzda, parametrik =================== */
    function pedPalArt(sp) {
      var t = sp.top.c, b = sp.bot.c, h = sp.hair.c, p = {};
      p.fem = sp.fem; p.ped = true; p.kid = sp.age === 'c'; p.old = sp.age === 'o';
      p.sk = sp.skin[0]; p.skS = sp.skin[1]; p.skD = mix(sp.skin[1], '#3a1a10', 0.35); p.skL = mix(sp.skin[0], '#ffffff', 0.3);
      p.hr = h[0]; p.hrL = h[1]; p.hrD = h[2]; p.hrLL = mix(h[1], '#ffffff', 0.2);
      p.tp = t; p.tpS = shadeHex(t, -0.22); p.tpD = shadeHex(t, -0.42); p.tpL = shadeHex(t, 0.22);
      p.pn = b[0]; p.pnS = b[1]; p.pnD = shadeHex(b[1], -0.3); p.pnL = shadeHex(b[0], 0.2);
      p.shoe = sp.shoe; p.shoeS = shadeHex(sp.shoe, -0.3); p.shoeL = shadeHex(sp.shoe, 0.25); p.sole = sp.shoe === '#e8e8e8' ? '#c8c8c8' : '#e8e2d6';
      p.eyeW = '#fbf6ee'; p.iris = '#3a2a1a'; p.lip = mix(sp.skin[1], '#c03040', 0.45); p.lipD = mix(sp.skin[1], '#702020', 0.5); p.blush = mix(sp.skin[0], '#ff8080', 0.3);
      var tt = sp.top.t; p.tt = tt;
      p.short = tt === 'tee' || (tt === 'dress' && sp.top.short); p.bare = tt === 'tank';
      p.coat = tt === 'trench'; p.puffer = tt === 'puffer'; p.scarf = sp.scarf; p.bt = sp.bot.t;
      p.legSkin = sp.tights || p.sk; p.legSkinS = sp.tights ? shadeHex(sp.tights, -0.25) : p.skS;
      p.boot = sp.boot; p.hst = sp.hair.st; p.hat = sp.hat; p.hatC = sp.hatC; p.inner = sp.inner;
      return p;
    }
    function pedHairS(A, p, st, f) {
      var c = p.hr, L = p.hrL, D = p.hrD;
      if (st === 'bald') { A.poly([[34, 21], [38, 21], [39, 30], [35, 30], [34, 26]], c); A.line(35, 23, 36, 28, L); A.rect(40, 16, 4, 1, p.skL); return; }
      if (st === 'long') { A.poly([[32, 18], [38, 12], [46, 13], [46, 21], [41, 25], [40, 40], [36, 50], [31, 48], [30, 36], [31, 26]], c); A.line(33, 30, 33, 44, L); A.line(35, 40, 34, 47, D); }
      if (st === 'bob') { A.poly([[32, 18], [38, 12], [46, 13], [47, 18], [41, 21], [39, 30], [40, 35], [32, 36], [31, 28]], c); A.line(33, 26, 33, 33, L); A.line(37, 30, 36, 35, D); }
      if (st === 'bun') A.ell(33, 15, 3.8, 3.5, c);
      if (st === 'pony') { var sw = f % 4 < 2 ? 0 : -1; A.thick([[34, 17], [31 + sw, 22], [30 + sw, 30], [31 + sw, 35]], 3.5, c); A.line(31 + sw, 24, 31 + sw, 32, L); A.rect(33, 16, 2, 2, '#c0392b'); }
      A.poly([[34, 27], [32, 19], [35, 13], [41, 10], [48, 11], [51, 16], [51, 19], [47, 17], [43, 18], [40, 21], [38, 22], [37, 28]], c);
      if (st === 'messy') { A.ell(37, 11, 3, 2.5, c); A.ell(43, 9.5, 3.5, 2.5, c); A.ell(48.5, 12, 3, 2.5, c); A.poly([[45, 9], [49, 7], [48, 11]], c); }
      if (st === 'curly') { for (var a = 0; a < 9; a++) { var an = Math.PI * (0.95 + a * 0.13), r = 9; A.ell(41 + Math.cos(an) * r, 21 + Math.sin(an) * r, 2.8, 2.8, c); A.px(41 + Math.cos(an) * r - 1, 21 + Math.sin(an) * r - 1, L); } A.ell(35, 25, 2.6, 2.6, c); }
      if (st === 'long' || st === 'bob') A.poly([[41, 12], [49, 13], [51, 18], [46, 16], [42, 17]], c);
      A.line(36, 13, 42, 11, L); A.line(37, 15, 41, 14, st === 'short' || st === 'messy' ? L : p.hrLL); A.line(38, 18, 39, 21, D); A.line(44, 13, 45, 16, D);
    }
    function pedHatS(A, p) {
      var h = p.hat, c = p.hatC, cD = shadeHex(c, -0.3), cL = shadeHex(c, 0.25);
      if (h === 'cap') { A.poly([[33, 19], [35, 12], [41, 9], [47, 10], [50, 15], [50, 18]], c); A.line(36, 13, 42, 10, cL); A.poly([[47, 16], [56, 17], [56, 19], [47, 19]], cD); A.px(41, 9, cD); }
      if (h === 'sun') { A.poly([[35, 16], [37, 10], [44, 8], [48, 10], [49, 16]], '#e2c27a'); A.rect(36, 13, 13, 2, c); A.poly([[27, 16], [57, 16], [56, 19], [28, 19]], '#cfa95c'); A.line(29, 18, 55, 18, '#b8924a'); A.line(38, 10, 44, 9, '#f0d898'); }
      if (h === 'beanie') { A.poly([[33, 22], [33, 15], [37, 10], [44, 9], [49, 12], [50, 18], [50, 22]], c); A.rect(33, 19, 18, 4, cL); for (var x = 34; x < 50; x += 2) A.line(x, 19, x, 22, c); for (x = 36; x < 49; x += 3) A.line(x, 11, x, 17, cD); A.ell(41, 7.5, 2.8, 2.5, '#f2f2f2'); A.px(40, 6, '#ffffff'); }
    }
    function pedHeadS(A, p, P, f) {
      if (p.hst === 'long' || p.hst === 'bob') { /* arka saç kütlesi önce */ }
      A.rect(38, 33, 6, 7, p.skS); A.rect(41, 33, 3, 7, p.sk);
      A.poly([[34, 20], [38, 15], [45, 15], [49, 18], [50, 22], [50, 24], [52, 28], [50, 29], [50, 31], [49, 34], [44, 37], [39, 36], [36, 33], [34, 27]], p.sk);
      A.px(51, 28, p.skS); A.px(50, 28, p.skD);
      A.ell(39, 27, 2, 3, p.sk); A.px(39, 26, p.skS); A.px(39, 27, p.skD); A.px(38, 28, p.skS);
      A.ell(46, 30, 1.5, 1, p.blush);
      if (P.eyes === 'down') A.line(45, 25, 48, 26, INK);
      else if (p.fem) { A.rect(46, 23, 2, 3, p.eyeW); A.rect(47, 23, 1, 3, p.iris); A.px(47, 24, INK); A.rect(45, 22, 3, 1, INK); A.px(48, 21, INK); }
      else { A.rect(46, 24, 2, 2, p.eyeW); A.px(47, 24, p.iris); A.px(47, 25, INK); A.rect(45, 23, 3, 1, INK); }
      A.line(44, p.fem ? 20 : 21, 48, p.fem ? 20 : 21, p.old ? p.hrL : p.hrD);
      if (p.old) { A.line(44, 27, 45, 28, p.skS); A.line(44, 31, 46, 33, p.skS); }
      A.rect(48, 32, 2, 1, p.fem ? p.lip : p.lipD);
      if (p.hat === 'beanie') { if (p.hst === 'long' || p.hst === 'bob') A.poly([[32, 20], [38, 20], [38, 34], [32, 36]], p.hr); pedHatS(A, p); return; }
      pedHairS(A, p, p.hat === 'cap' && (p.hst === 'long' || p.hst === 'bob') ? 'pony' : p.hst, f);
      if (p.hat) pedHatS(A, p);
    }
    /* Yaya karesi: i 0..7 yürüyüş, 8 duruş. Dönen el konumu mantıksal (44x56 ızgarada). */
    function pedArtFig(sp, i) {
      var p = pedPalArt(sp), A = new Art(88, 112), kid = p.kid, old = p.old, run = sp.extra === 'run', stand = i === 8;
      var ph = i / 8, bob = stand ? 0 : run ? ((i % 4 === 1 || i % 4 === 2) ? -2 : 0) : ((i % 4 === 1 || i % 4 === 2) ? -1 : 0);
      var hipY = (kid ? 80 : 64) + bob, L = kid ? 10.8 : 16.5, S = run ? 12 : kid ? 5.5 : old ? 6 : 8.5, lift = run ? 9 : kid ? 3 : old ? 3 : 5, gy = 98, hx0 = 40;
      var lean = old ? 3 : run ? 2 : 0, sho = [40 + lean, (kid ? 62 : 41) + bob], hd = [lean + (old ? 1 : 0), (kid ? 21 : 0) + bob + (old ? 2 : 0)];
      var stance = run ? 0.36 : 0.5;
      function foot(q) { if (stand) return [hx0 + (q > 0.4 ? -2 : 2), gy]; q -= Math.floor(q); if (q < stance) return [hx0 + S - 2 * S * q / stance, gy]; var t = (q - stance) / (1 - stance); return [hx0 - S + 2 * S * t, gy - lift * Math.sin(Math.PI * t)]; }
      function leg(q) { var ft = foot(q), kn = ikA(hx0, hipY, ft[0], ft[1], L, L, 1); return [[hx0, hipY], kn, [ft[0], ft[1] - 1]]; }
      var al = kid ? 8 : 12, sw = stand ? 0 : Math.cos(2 * Math.PI * ph);
      function arm(sgn) {
        var sx = sho[0], sy = sho[1] + 1;
        if (run) { var ex = sx - 6 * sw * sgn; return [[sx, sy], [ex, sy + 10], [ex + 8, sw * sgn > 0 ? sy + 16 : sy + 4]]; }
        var hx = sx - (kid ? 5 : 9) * sw * sgn, hy = sy + al * 1.8 - Math.abs(sw) * 2; return [[sx, sy], ikA(sx, sy, hx, hy, al, al, -1), [hx, hy]];
      }
      var aF = arm(1), aB = arm(-1), sx2 = sho[0], sy2 = sho[1] + 1;
      if (sp.extra === 'stroller') { aF = [[sx2, sy2], [sx2 + 8, sy2 + 12], [sx2 + 18, sy2 + 16]]; aB = [[sx2, sy2], [sx2 + 7, sy2 + 13], [sx2 + 16, sy2 + 18]]; }
      if (sp.extra === 'dog') aF = [[sx2, sy2], [sx2 + 4, sy2 + 12], [sx2 + 12, sy2 + 19]];
      if (sp.extra === 'cane') aF = [[sx2, sy2], [sx2 + 6, sy2 + 12], [sx2 + 12, sy2 + 20]];
      if (sp.extra === 'umbrella') aF = [[sx2, sy2], [sx2 + 7, sy2 + 9], [sx2 + 8, sy2 - 3]];
      if (sp.extra === 'phone') aF = [[sx2, sy2], [sx2 + 4, sy2 + 13], [sx2 + 10, sy2 + 6]];
      /* arka katman */
      A.tx = hd[0]; A.ty = hd[1]; if (p.hst === 'long' && p.hat !== 'beanie') A.poly([[31, 26], [38, 26], [40, 40], [36, 52], [31, 50], [29, 40]], p.hr); A.tx = 0; A.ty = 0;
      if (sp.bag === 'back') { var bw = kid ? 7 : 9, bh = kid ? 13 : 18; A.poly([[sho[0] - 7 - bw + 2, sho[1] + 2], [sho[0] - 6, sho[1] + 1], [sho[0] - 6, sho[1] + bh], [sho[0] - 7 - bw + 2, sho[1] + bh]], sp.bagC); A.line(sho[0] - 6 - bw + 2, sho[1] + bh * 0.5, sho[0] - 7, sho[1] + bh * 0.5, shadeHex(sp.bagC, 0.25)); A.line(sho[0] - 6 - bw + 2, sho[1] + 3, sho[0] - 6 - bw + 2, sho[1] + bh - 1, shadeHex(sp.bagC, -0.3)); }
      armArt(A, p, aB, true);
      if (sp.bag === 'hand') { var hb = aB[2]; A.poly([[hb[0] - 5, hb[1] + 3], [hb[0] + 5, hb[1] + 3], [hb[0] + 6, hb[1] + 14], [hb[0] - 6, hb[1] + 14]], sp.bagC); A.thick([[hb[0] - 3, hb[1] + 3], [hb[0], hb[1]], [hb[0] + 3, hb[1] + 3]], 1, shadeHex(sp.bagC, -0.35)); }
      pedLegArt(A, p, leg(ph + 0.5), true); pedLegArt(A, p, leg(ph), false);
      pedTorsoArt(A, p, [hx0, hipY], sho, i, sp);
      A.tx = hd[0]; A.ty = hd[1]; pedHeadS(A, p, { eyes: sp.extra === 'phone' ? 'down' : 'o' }, i); A.tx = 0; A.ty = 0;
      if (sp.bag === 'shoulder') { var bt0 = [sho[0] + 4, sho[1] + 1], bb = [sho[0] - 6, hipY - 2]; A.line(bt0[0], bt0[1], bb[0] + 2, bb[1], shadeHex(sp.bagC, -0.35)); A.poly([[bb[0] - 4, bb[1] - 2], [bb[0] + 5, bb[1] - 2], [bb[0] + 5, bb[1] + 8], [bb[0] - 4, bb[1] + 8]], sp.bagC); A.line(bb[0] - 4, bb[1] + 1, bb[0] + 5, bb[1] + 1, shadeHex(sp.bagC, -0.25)); }
      armArt(A, p, aF, false);
      var hF = aF[2];
      if (sp.extra === 'cane') { var gx = hF[0] + (ph < 0.5 ? 4 - 8 * ph : 8 * (ph - 0.5) - 4) + 2; A.thick([[hF[0] + 1, hF[1]], [gx, gy + 2]], 1.4, '#6a4428'); A.thick([[hF[0] - 3, hF[1] - 1], [hF[0] + 1, hF[1] - 1]], 1.4, '#6a4428'); }
      if (sp.extra === 'umbrella') A.thick([[hF[0], hF[1] + 2], [hF[0], 0]], 1.2, '#2a2a2a');
      if (sp.extra === 'phone') { A.rect(hF[0] - 1, hF[1] - 6, 3, 6, '#1c1c22'); A.rect(hF[0] - 1, hF[1] - 6, 3, 1, '#7ab8e8'); }
      A.seam(p.sk, p.hr, p.skS);
      A.outline(INK);
      return { A: A, hand: [Math.round(hF[0] / 2), Math.round(hF[1] / 2)] };
    }
    function pedLegArt(A, p, pts, back) {
      var bt = p.bt, fx = Math.round(pts[2][0]), fy = Math.round(pts[2][1]), kid = p.kid, w = kid ? 5.5 : p.fem ? 6.5 : 7.5;
      var skin = back ? p.legSkinS : p.legSkin, c = back ? p.pnS : p.pn;
      if (bt === 'shorts') { var m = [pts[0][0] + (pts[1][0] - pts[0][0]) * 1.1, pts[0][1] + (pts[1][1] - pts[0][1]) * 1.1]; A.thick(pts, w - 1, skin); A.thick([pts[0], m], w + 1, back ? p.pnD : p.pnS); A.thick([pts[0], m], w - 0.5, c); }
      else if (bt === 'skirt' || p.tt === 'dress') A.thick(pts, w - 1.5, skin);
      else { A.thick(pts, w + 1, back ? p.pnD : p.pnS); A.thick(pts, w - 0.5, c); if (!back) A.line(pts[0][0] + 1, pts[0][1] + 2, pts[1][0] + 1, pts[1][1], p.pnL); }
      var sc = back ? p.shoeS : p.shoe;
      if (p.boot) A.poly([[fx - 4, fy - 7], [fx + 2, fy - 7], [fx + 2, fy - 2], [fx + 7, fy + 1], [fx + 7, fy + 3], [fx - 4, fy + 3]], sc);
      else A.poly([[fx - 4, fy - 2], [fx + 2, fy - 2], [fx + 7, fy + 1], [fx + 7, fy + 3], [fx - 4, fy + 3]], sc);
      A.rect(fx - 4, fy + 2, 11, 1, back ? shadeHex(p.sole, -0.25) : p.sole); if (!back) A.rect(fx - 2, fy - 2, 3, 1, p.shoeL);
    }
    function pedTorsoArt(A, p, hip, sho, f, sp) {
      var t = p.tt, ux = sho[0] - hip[0], uy = sho[1] - hip[1], L = Math.sqrt(ux * ux + uy * uy) || 1; ux /= L; uy /= L;
      var nx = -uy, ny = ux, kid = p.kid;
      function Q(fw, tt) { var bx = hip[0] + (sho[0] - hip[0]) * tt, by = hip[1] + (sho[1] - hip[1]) * tt; return [bx + nx * fw, by + ny * tt * 0 + ny * fw]; }
      var bk = kid ? -4.5 : p.fem ? -5.5 : -6.5, fr = kid ? 4.5 : p.fem ? 5.5 : 6.5;
      if (p.puffer) { bk -= 1.5; fr += 1.5; }
      var ext = t === 'trench' ? -0.6 : t === 'dress' ? -0.55 : p.puffer ? -0.15 : 0;
      if (t === 'dress' || p.bt === 'skirt') { var sc = t === 'dress' ? p.tp : p.pn, scS = t === 'dress' ? p.tpS : p.pnS, e2 = t === 'dress' ? -0.55 : -0.45; A.poly([Q(bk, 0.1), Q(fr, 0.1), Q(fr + 4, e2), Q(bk - 4, e2)], sc); A.line(Q(bk - 3, e2 + 0.05)[0], Q(0, e2 + 0.05)[1], Q(fr + 3, e2 + 0.05)[0], Q(0, e2 + 0.05)[1], scS); A.poly([Q(bk, 0.1), Q(bk + 3, 0.1), Q(bk - 1, e2), Q(bk - 4, e2)], scS); }
      A.poly([Q(bk, ext), Q(fr, ext), Q(fr, 0.45), Q(fr + 1.2, 0.75), Q(fr - 1, 1), Q(bk + 1, 1), Q(bk, 0.75)], p.tp);
      A.poly([Q(bk, ext), Q(bk + 3, ext), Q(bk + 3, 0.9), Q(bk, 0.8)], p.tpS);
      var a = Q(fr - 1.5, 0.85), b = Q(fr - 0.5, 0.35); A.line(a[0], a[1], b[0], b[1], p.tpL);
      if (t === 'tank') { var n0 = Q(fr - 4, 1), n1 = Q(fr - 0.5, 0.82); A.poly([n0, Q(fr - 1, 1), n1], p.sk); }
      if (t === 'shirt') { var c0 = Q(fr - 4, 1.02), c1 = Q(fr, 0.9); A.thick([c0, c1], 1.6, '#ffffff'); for (var q = 0.25; q < 0.8; q += 0.2) { var bq = Q(fr - 0.5, q); A.px(bq[0], bq[1], p.tpD); } }
      if (t === 'hoodie') { var h0 = Q(bk - 1, 1.08), h1 = Q(bk + 4, 1.0); A.thick([h0, Q(bk - 1, 0.85), h1], 4, p.tpS); var d0 = Q(fr - 1, 0.95); A.line(d0[0], d0[1], d0[0], d0[1] + 6, '#f2f2f2'); var pk = Q(fr - 4, 0.3); A.line(pk[0] - 2, pk[1], pk[0] + 4, pk[1], p.tpS); }
      if (t === 'jacket') { var j0 = Q(fr - 2.5, 0.98), j1 = Q(fr - 2.5, ext); A.poly([Q(fr - 2.5, 0.98), Q(fr, 0.98), Q(fr, ext), Q(fr - 2.5, ext)], p.inner || '#e8e4d8'); A.line(j0[0], j0[1], j1[0], j1[1], p.tpD); }
      if (t === 'trench') { var b0 = Q(bk, 0.15), b1 = Q(fr, 0.15); A.line(b0[0], b0[1], b1[0], b1[1], p.tpD); A.line(b0[0], b0[1] + 1, b1[0], b1[1] + 1, p.tpS); var tl = Q(fr - 2, 0.9), tl2 = Q(fr - 2, ext + 0.05); A.line(tl[0], tl[1], tl2[0], tl2[1], p.tpD); A.px(Q(fr - 3.5, 0.55)[0], Q(fr - 3.5, 0.55)[1], '#3a2a20'); A.px(Q(fr - 3.5, 0.35)[0], Q(fr - 3.5, 0.35)[1], '#3a2a20'); }
      if (p.puffer) { for (var k = 0; k < 5; k++) { var tq = ext + 0.08 + k * 0.22, l0 = Q(bk + 0.5, tq), l1 = Q(fr - 0.5, tq); A.line(l0[0], l0[1], l1[0], l1[1], p.tpS); } if (sp.fur) { var fq = Q(bk + 1, 1.05); A.ell(fq[0] + 3, fq[1], 5, 2.6, '#e8e2d6'); A.px(fq[0] + 1, fq[1] - 1, '#ffffff'); } }
      if (t === 'dress' && sp.dots) for (var dy2 = 0.15; dy2 < 0.9; dy2 += 0.25) { var dp = Q(-1, dy2); A.px(dp[0], dp[1], '#ffffff'); A.px(dp[0] + 3, dp[1] + 3, '#ffffff'); }
      if (t === 'sweater' && !kid) { var r0 = Q(bk, 0.08), r1 = Q(fr, 0.08); A.line(r0[0], r0[1], r1[0], r1[1], p.tpD); }
      if (p.scarf) { var s0 = Q(bk + 2, 1.03), s1 = Q(fr + 1, 1.03), sD = shadeHex(p.scarf, -0.3); A.thick([s0, s1], 4, p.scarf); A.line(s0[0], s0[1], s1[0], s1[1], sD); var s2 = Q(fr - 1, 0.95), s3 = Q(fr - 1.5, 0.55); A.thick([s2, s3], 3, p.scarf); A.line(s2[0] + 1, s2[1], s3[0] + 1, s3[1], sD); }
    }
    /* Yaya bisiklet sürücüsü (yan görünüş, pedal döngüsü f 0..7). 80x112 sanat = 40x56 mantıksal. */
    function helmetS(A, c, full) {
      var cD = shadeHex(c, -0.3), cL = shadeHex(c, 0.3);
      A.poly([[32, 22], [32, 15], [37, 9], [44, 7], [50, 10], [53, 16], [53, 19], [47, 18], [40, 19], [36, 23]], c);
      A.line(36, 11, 43, 8, cL); A.line(34, 15, 37, 12, cL); A.line(33, 20, 52, 18, cD);
      A.line(40, 9, 42, 14, cD); A.line(46, 9, 47, 14, cD);
      if (full) { A.poly([[32, 22], [36, 22], [37, 34], [44, 38], [52, 36], [52, 31], [36, 31]], c); A.poly([[42, 20], [53, 19], [53, 30], [42, 30]], '#2a3440'); A.line(44, 21, 51, 21, '#6a8aa8'); A.line(44, 22, 47, 22, '#6a8aa8'); A.line(33, 30, 36, 33, cD); }
    }
    function pedRideArt(sp, f) {
      var p = pedPalArt(sp), A = new Art(80, 112), th = f * Math.PI / 4, cx = 42, cy = 88, r = 8, hip = [30, 60], sho = [44, 42], hd = [8, 0];
      A.tx = hd[0]; A.ty = hd[1]; if (p.hst === 'long' && !sp.helmet && p.hat !== 'beanie') A.poly([[31, 26], [38, 26], [40, 40], [36, 50], [31, 48], [29, 40]], p.hr); A.tx = 0; A.ty = 0;
      if (sp.bag === 'back') { A.poly([[sho[0] - 14, sho[1] + 3], [sho[0] - 5, sho[1] + 1], [sho[0] - 7, sho[1] + 17], [sho[0] - 16, sho[1] + 17]], sp.bagC); A.line(sho[0] - 14, sho[1] + 9, sho[0] - 6, sho[1] + 9, shadeHex(sp.bagC, 0.25)); }
      armArt(A, p, [[sho[0], sho[1] + 1], [52, 51], [61, 55]], true);
      function leg(i) { var a = th + (i === 0 ? Math.PI : 0), fx = cx + r * Math.cos(a), fy = cy + r * Math.sin(a), kn = ikA(hip[0], hip[1], fx, fy, 19, 19, 1); pedLegArt(A, p, [hip, kn, [fx - 2, fy - 1]], i === 0); }
      leg(0);
      pedTorsoArt(A, p, hip, sho, f, sp);
      A.tx = hd[0]; A.ty = hd[1];
      if (sp.helmet) { var hs = p.hat; p.hat = null; pedHeadS(A, p, { eyes: 'o' }, f); p.hat = hs; helmetS(A, sp.helmet, false); }
      else pedHeadS(A, p, { eyes: 'o' }, f);
      A.tx = 0; A.ty = 0;
      leg(1);
      armArt(A, p, [[sho[0], sho[1] + 1], [53, 50], [62, 56]], false);
      A.seam(p.sk, p.hr, p.skS); A.outline(INK);
      return A;
    }
    /* Motosiklet / scooter sürücüsü (88x112 sanat = 44x56 mantıksal) */
    function motoRiderArt(sp, kind) {
      var p = pedPalArt(sp), A = new Art(88, 112), sc = kind === 'scooter', lean = kind === 'sport' ? 3 : sc ? 0 : 1;
      var hip = sc ? [34, 74] : [36, 70], kn = [sc ? 52 : 54, hip[1] - 2], ft = [sc ? 54 : 48, sc ? 94 : 92], sho = [40 + lean * 2, 44];
      armArt(A, p, [[sho[0], sho[1] + 1], [54, 58], [66, 57]], true);
      pedLegArt(A, p, [hip, kn, ft], true);
      pedTorsoArt(A, p, hip, sho, 0, sp);
      A.tx = lean * 2 + 2; A.ty = 2; var hs = p.hat, hst = p.hst; p.hat = null; if (!sc) p.hst = 'short'; pedHeadS(A, p, { eyes: 'o' }, 0); p.hat = hs; p.hst = hst;
      helmetS(A, sp.helmet || '#c93a32', !sc); A.tx = 0; A.ty = 0;
      pedLegArt(A, p, [[hip[0] + 2, hip[1]], [kn[0] + 2, kn[1]], [ft[0] + 2, ft[1]]], false);
      armArt(A, p, [[sho[0], sho[1] + 1], [55, 57], [67, 56]], false);
      A.rect(64, 53, 6, 6, '#2a2a30');
      A.seam(p.sk, p.hr, p.skS); A.outline(INK);
      return A;
    }
