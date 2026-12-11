    /* =================== ARAÇLAR (koddan) ===================
       Doğal yön: SAĞA (ön taraf sağda). Sola giderken aynalanır → ön her zaman gidiş yönüne bakar.
       Gövde ve tekerlek ayrı çizilir; tekerlek kat edilen yola göre döner (4 dönüş karesi). */
    var CARCOL = ['#c93a32', '#3a6fb8', '#e8e8ec', '#2a2a30', '#9aa0a8', '#2f7a4a', '#e8b030', '#7a2a3a', '#4a8ac8', '#d86a2a', '#6a4a8a', '#b8b0a0'];
    var GLASS = '#34495e', GLASSL = '#6a8aa8';
    /* Tekerlek: gerçek daire, ince çözünürlükte. Araba: 5 kollu alaşım jant (8 kare = 72°). Bisiklet: 18 tel + reflektör (16 kare = tam tur) */
    var WHEEL_N = { car: 8, spoke: 16 };
    function wheelSprite(r, wf, style) {
      return cached('wh' + r + '|' + wf + (style || ''), function () {
        var S = 2 * r + 3, G = new Grid(S, S), c = S / 2, X, Y, bike = style === 'spoke', TAU = Math.PI * 2;
        var rot = bike ? wf / 16 * TAU : wf / 8 * TAU / 5, white = style === 'white';
        for (Y = 0; Y < S * HR; Y++) for (X = 0; X < S * HR; X++) {
          var x = (X + 0.5) / HR - c, y = (Y + 0.5) / HR - c, d = Math.sqrt(x * x + y * y), col = null, lt = (-x - y) / (d + 0.001);
          if (bike) {
            if (d <= r && d > r - 0.9) col = mix('#1c1c20', '#3a3a42', Math.max(0, lt) * 0.6 * (d > r - 0.45 ? 0.5 : 1));
            else if (d <= r - 0.9 && d > r - 1.5) col = mix('#9aa0a8', '#eef2f6', Math.max(0, lt));
            else if (d <= 1) col = d < 0.5 ? '#e8ecf0' : '#8a9098';
          } else {
            if (d <= r) {
              col = d > r - 0.35 ? '#141417' : mix('#1e1e23', '#34343c', Math.max(0, lt) * 0.8);       /* lastik + yanak */
              if (d > r * 0.78 && d < r * 0.83) col = '#2a2a30';
              var rr = r * 0.66;
              if (d <= rr) {
                var base = white ? '#e8e8ea' : '#b4bac4';
                col = mix(base, '#f4f8fc', Math.max(0, lt) * 0.7);
                if (d > rr - 0.35) col = mix(base, '#6a7078', 0.5);
                var ang = Math.atan2(y, x) - rot, sp = ((ang % (TAU / 5)) + TAU / 5) % (TAU / 5), dev = Math.abs(sp - TAU / 10);
                var halfW = 0.16 + 0.35 / Math.max(0.6, d);
                if (d > rr * 0.32 && d < rr - 0.45 && dev < TAU / 10 - halfW) col = mix('#2a2d33', '#4a4e56', Math.max(0, -lt) * 0.5);
                if (d <= rr * 0.3) col = mix('#d8dce2', '#ffffff', Math.max(0, lt) * 0.6);
                for (var n = 0; n < 5; n++) { var la = rot + n * TAU / 5 + TAU / 10, lx = Math.cos(la) * rr * 0.2, ly = Math.sin(la) * rr * 0.2; if ((x - lx) * (x - lx) + (y - ly) * (y - ly) < 0.06) col = '#5a5e66'; }
                if (d < 0.3) col = '#3a3d44';
              }
            }
          }
          if (col) G.P(X, Y, col);
        }
        if (bike) {
          for (var k2 = 0; k2 < 18; k2++) {
            var a1 = rot + k2 * TAU / 18, side = k2 % 2 ? 0.6 : -0.6, ha = a1 + side * 0.5;
            G.line(c - 0.125 + Math.cos(ha) * 0.7, c - 0.125 + Math.sin(ha) * 0.7, c - 0.125 + Math.cos(a1) * (r - 1.4), c - 0.125 + Math.sin(a1) * (r - 1.4), 0.25, k2 % 2 ? '#c4cad2' : '#9aa0aa');
          }
          var rf = rot + 0.4; G.ell(c + Math.cos(rf) * (r * 0.55), c + Math.sin(rf) * (r * 0.55), 0.7, 0.7, '#f08a20');
          var va = rot + 2.2; G.rect(c + Math.cos(va) * (r - 1.3) - 0.25, c + Math.sin(va) * (r - 1.3) - 0.25, 0.5, 0.5, '#d8dce0');
          G.ell(c, c, 0.9, 0.9, '#c8ccd2'); G.ell(c - 0.2, c - 0.2, 0.4, 0.4, '#ffffff');
        }
        return { c: G.toCanvas(false), r: r };
      });
    }
    function wheelFrame(dist, r, dir, n) {
      var step = n === 16 ? (Math.PI * 2 / 16) * r : (Math.PI * 2 / 5 / 8) * r, f = Math.floor((dist || 0) / step) % n;
      return dir < 0 ? (n - f) % n : f;
    }
    /* Genel araba gövdesi (ince çözünürlükte hesaplanır):
       o = { L, H, r, wb, wf, top (gövde üstü), cab: [x0 alt-arka, x1 üst-arka, x2 üst-ön, x3 alt-ön], roof (tavan y), col, roofCol, nose, tail, pillar, pillar2, noDoor } */
    function carBody(o) {
      var G = new Grid(o.L, o.H), c = o.col, cS = shadeHex(c, -0.2), cD = shadeHex(c, -0.42), cL = shadeHex(c, 0.3), cLL = shadeHex(c, 0.5);
      var bot = o.H - 1 - Math.round(o.r * 0.6), top = o.top, cab = o.cab, X, Y, x, y, i;
      var wcy = o.H - o.r - 0.5, ws = [o.wb, o.wf], classic = !!o.tail, L = o.L;
      var pil = cab ? (o.pillar || Math.round((cab[1] + cab[2]) / 2)) : 0;
      function inBody(x, y) {
        if (y < top || y > bot + 1 || x < 0 || x > L) return false;
        var nz = o.nose ? o.nose * Math.max(0, 1 - (y - top) / o.nose) : 0, tl = o.tail ? o.tail * Math.max(0, 1 - (y - top) / o.tail) : 0;
        if (x > L - nz || x < tl) return false;
        var rc = 2.2, cx2, cy2;
        if (y < top + rc && (x < rc + tl || x > L - nz - rc)) { cx2 = x < L / 2 ? rc + tl : L - nz - rc; cy2 = top + rc; if ((x - cx2) * (x - cx2) + (y - cy2) * (y - cy2) > rc * rc) return false; }
        if (y > bot + 1 - 1.4 && (x < 1.4 || x > L - 1.4)) { cx2 = x < L / 2 ? 1.4 : L - 1.4; cy2 = bot + 1 - 1.4; if ((x - cx2) * (x - cx2) + (y - cy2) * (y - cy2) > 1.96) return false; }
        return true;
      }
      function cabX(y) { var t = (y - o.roof) / Math.max(1, top - o.roof); return [cab[1] + (cab[0] - cab[1]) * t, cab[2] + (cab[3] - cab[2]) * t]; }
      for (Y = 0; Y < o.H * HR; Y++) for (X = 0; X < L * HR; X++) {
        x = (X + 0.5) / HR; y = (Y + 0.5) / HR;
        var col = null, sx = x / L;
        /* kabin */
        if (cab && y >= o.roof && y < top + 0.5) {
          var cx = cabX(y), rr = 1.6;
          var inC = x >= cx[0] && x <= cx[1];
          if (inC && y < o.roof + rr) { var ccx = x < (cx[0] + cx[1]) / 2 ? cab[1] + rr : cab[2] - rr; if (Math.abs(x - ccx) > 0 && ((x < ccx && x < cab[1] + rr) || (x > ccx && x > cab[2] - rr))) { var ddx = x - ccx, ddy = y - (o.roof + rr); if (ddx * ddx + ddy * ddy > rr * rr) inC = false; } }
          if (inC) {
            col = o.roofCol && y < o.roof + 1.5 ? mix(o.roofCol, '#ffffff', 0.2 * (1 - (y - o.roof) / 1.5)) : mix(cL, c, Math.min(1, (y - o.roof) / 2));
            /* camlar */
            var g0 = cabX(y);
            if (y > o.roof + 1.25 && y < top - 0.6 && x > g0[0] + 1.1 && x < g0[1] - 1.1) {
              var gt = (y - o.roof - 1.25) / Math.max(1, top - o.roof - 1.85);
              col = mix('#8cb4d4', '#2a3a4e', Math.min(1, gt * 1.2 + 0.1));
              var refl = ((x + y * 1.1) % 11 + 11) % 11; if (refl < 1.6) col = mix(col, '#e8f4ff', 0.45); else if (refl < 2.2) col = mix(col, '#e8f4ff', 0.2);
              if (x > pil - 0.2 && x < pil + 1.6) col = classic ? mix(c, '#000000', 0.1) : '#1c1f24';
              if (o.pillar2 && x > o.pillar2 - 0.2 && x < o.pillar2 + 1.6) col = '#1c1f24';
              if (y > top - 1.0) col = classic ? '#d8dce2' : '#26292e';
            }
          }
        }
        /* gövde */
        if (inBody(x, y)) {
          var t = (y - top) / Math.max(1, bot + 1 - top);
          col = t < 0.1 ? mix(cLL, cL, t / 0.1) : t < 0.38 ? mix(cL, c, (t - 0.1) / 0.28) : t < 0.42 ? cLL : t < 0.46 ? cS : t < 0.8 ? mix(c, cS, (t - 0.46) / 0.34) : mix(cS, cD, (t - 0.8) / 0.2);
          col = mix(col, '#000000', sx * 0.07);
          /* tampon şeritleri */
          if (y > bot - 1.6 && (x < 3.2 || x > L - 3.2)) col = classic ? mix('#c8ccd2', '#ffffff', t < 0.9 ? 0.3 : 0) : mix(col, '#1a1c20', 0.55);
          if (y > bot + 0.5) col = '#24262a';
        }
        /* tekerlek yuvası */
        for (i = 0; i < 2; i++) { var wx = ws[i] + 0.5, dx2 = x - wx, dy2 = y - wcy, dd = Math.sqrt(dx2 * dx2 + dy2 * dy2);
          if (col && dd < o.r + 1.5) col = dd < o.r + 1.05 ? '#101013' : mix(c, '#000000', 0.5); }
        if (col) G.P(X, Y, col);
      }
      /* kapı çizgileri, kollar, ayna, farlar, stop lambası, yakıt kapağı */
      if (cab && !o.noDoor) {
        var d0 = cab[0] + 1.5, d2 = Math.min(L - 8, cab[3] + 0.5);
        G.rect(pil + 0.75, top + 0.25, 0.25, bot - top - 1.5, cD);
        G.rect(d2, top + 0.25, 0.25, bot - top - 1.5, cD);
        if (o.pillar2 || pil - d0 > 8) G.rect(d0, top + 0.25, 0.25, bot - top - 1.75, cD);
        G.rect(pil + 3, top + 2.25, 2.5, 0.75, cD); G.rect(pil + 3, top + 2.25, 2.5, 0.25, cLL);
        if (pil - d0 > 8) { G.rect(d0 + 3, top + 2.25, 2.5, 0.75, cD); G.rect(d0 + 3, top + 2.25, 2.5, 0.25, cLL); }
        G.ell(cab[3] - 0.6, top - 0.9, 1.4, 1, cD); G.ell(cab[3] - 0.8, top - 1.1, 1.1, 0.7, c);
        G.ell(o.wb + o.r + 3.5, top + 2.5, 0.8, 0.8, cS);
      }
      G.ell(L - 1.6, top + 2.1, 1.7, 1.15, '#8a8e94'); G.ell(L - 1.5, top + 2.0, 1.4, 0.9, '#fff4c0'); G.ell(L - 1.2, top + 1.7, 0.6, 0.4, '#ffffff');
      G.rect(L - 1.5, top + 3.6, 1.2, 0.6, '#f0a030');
      G.rect(0, top + 1, 1.8, 2.2, '#8a1a14'); G.rect(0.1, top + 1.1, 1.5, 1.3, '#e8342a'); G.rect(0.2, top + 1.2, 0.8, 0.4, '#ff9a8a');
      return { G: G, ws: ws, r: o.r, L: o.L, H: o.H };
    }
    var VEH = {
      hatch: function (col) { return carBody({ L: 64, H: 30, r: 5, wb: 13, wf: 51, top: 14, roof: 3, cab: [5, 10, 36, 47], pillar: 26, col: col, nose: 2 }); },
      sedan: function (col) { return carBody({ L: 76, H: 28, r: 5, wb: 15, wf: 61, top: 14, roof: 4, cab: [14, 21, 44, 54], pillar: 32, col: col, nose: 1 }); },
      micro: function (col) { return carBody({ L: 44, H: 30, r: 5, wb: 10, wf: 34, top: 14, roof: 3, cab: [2, 4, 25, 33], pillar: 18, col: col, roofCol: '#2a2a30' }); },
      suv: function (col) { return carBody({ L: 72, H: 34, r: 6, wb: 15, wf: 57, top: 16, roof: 3, cab: [3, 5, 46, 54], pillar: 22, pillar2: 37, col: col, nose: 1 }); },
      classic: function (col) { return carBody({ L: 52, H: 30, r: 5, wb: 12, wf: 40, top: 15, roof: 4, cab: [7, 13, 31, 39], pillar: 22, col: col, nose: 3, tail: 3, roofCol: '#f4f0e6' }); },
      mini: function () { return carBody({ L: 62, H: 30, r: 5, wb: 13, wf: 49, top: 15, roof: 4, cab: [7, 10, 38, 46], pillar: 24, col: '#c8302a', roofCol: '#f4f0e6', nose: 2 }); },
      pickup: function (col) {
        var b = carBody({ L: 78, H: 34, r: 6, wb: 16, wf: 62, top: 17, roof: 4, cab: [44, 45, 58, 66], pillar: 52, col: col, nose: 2 });
        var G = b.G, y;
        for (y = 11.5; y < 17; y += 0.25) G.rect(2, y, 40.5, 0.25, mix(shadeHex(col, 0.3), shadeHex(col, -0.25), (y - 11.5) / 5.5));
        G.rect(2, 11.5, 40.5, 0.5, shadeHex(col, 0.45)); G.rect(2, 16.75, 40.5, 0.25, shadeHex(col, -0.4)); G.rect(42.5, 10, 1.75, 7, shadeHex(col, -0.3)); G.rect(1.5, 11.5, 1, 5.5, shadeHex(col, -0.15));
        rr(G, 7.5, 5.5, 10.5, 6.5, 0.3, '#e0b878', '#a87a3a', true); G.rect(12, 5.5, 1.5, 6.5, 'rgba(230,220,190,0.6)'); rr(G, 19.5, 7.5, 9.5, 4.5, 0.3, '#c89a5a', '#8a6030', true);
        G.line(8, 5.6, 29, 7.6, 0.25, '#3a3a40'); G.line(18, 5.6, 29.5, 11.8, 0.25, '#3a3a40');
        return b;
      },
      van: function (col) {
        var b = carBody({ L: 76, H: 38, r: 6, wb: 15, wf: 60, top: 18, roof: 2, cab: [56, 56, 64, 72], pillar: 58, col: col, noDoor: true });
        var G = b.G, y;
        for (y = 1.5; y < 19; y += 0.25) G.rect(1.5, y, 57, 0.25, mix(shadeHex(col, 0.22), col, (y - 1.5) / 17.5));
        G.rect(3, 1.5, 54, 0.5, shadeHex(col, 0.45)); G.rect(1, 3, 0.75, 15, shadeHex(col, -0.25));
        G.rect(45.75, 5, 0.25, 24, shadeHex(col, -0.35)); G.rect(46, 5, 0.25, 24, shadeHex(col, 0.3)); G.rect(4, 3, 0.25, 26, shadeHex(col, -0.3)); G.rect(43, 15, 2, 0.75, '#3a3a40');
        G.rect(46.5, 3.5, 8, 1, '#3a3a40');
        rr(G, 9, 7, 32, 8, 1.5, '#ffffff', '#e0e4e8', true); G.ell(15, 11, 2.6, 2.6, PAL.red); G.ell(15, 11, 1.4, 1.4, '#ffffff'); G.rect(19.5, 9.25, 18, 1.5, PAL.red); G.rect(19.5, 11.75, 13, 1, '#5a5a62');
        for (y = 4; y < 9; y += 0.25) G.rect(1.75, y, 3, 0.25, mix('#5a7a98', '#2a3a4a', (y - 4) / 5));
        return b;
      },
      truck: function (col) {
        var b = carBody({ L: 108, H: 52, r: 7, wb: 18, wf: 90, top: 30, roof: 12, cab: [80, 80, 96, 104], pillar: 84, col: col, noDoor: true });
        var G = b.G, x, y;
        for (x = 1; x < 77; x += 0.25) { var ph = (x - 1) % 4 / 4, cc = mix('#f4f0e6', '#c8c4b8', 0.5 - 0.5 * Math.cos(ph * 6.283)); G.rect(x, 2, 0.25, 33, cc); }
        G.rect(1, 1.5, 76, 1, '#ffffff'); G.rect(1, 2.5, 76, 0.5, '#d8d4c8'); G.rect(1, 34, 76, 1, '#a8a49a'); G.rect(0.5, 2, 1, 33, '#a8a49a'); G.rect(76, 2, 1, 33, '#b8b4aa');
        G.rect(1, 35, 76, 2, '#3a3a40'); G.rect(1, 35, 76, 0.5, '#6a6a72');
        rr(G, 10, 13, 56, 11, 2, '#3f9a5e', '#256238', true); G.ell(18, 18.5, 3.2, 3.2, '#ffffff'); G.ell(18.6, 17.8, 2, 2, '#3f9a5e'); G.line(16.5, 20, 19.5, 16.5, 0.5, '#ffffff');
        G.rect(24, 16, 36, 2, '#ffffff'); G.rect(24, 19.5, 24, 1, '#c8f0d8');
        for (x = 12; x < 74; x += 12) { G.rect(x, 38, 6, 3, '#26262c'); G.rect(x, 38, 6, 0.5, '#4a4a52'); }
        G.rect(30, 44, 8, 1, '#3a3a40'); G.rect(1, 37, 1.5, 4, '#e8342a');
        b.ws = [18, 34, 90];
        return b;
      },
      bus: function (col) {
        var L = 156, H = 66, r = 8, G = new Grid(L, H), c = col, cS = shadeHex(c, -0.2), cD = shadeHex(c, -0.38), cL = shadeHex(c, 0.25), x, y, i;
        rr(G, 0.5, 1.5, L - 1, H - 6.5, 3, cL, cS, true);
        for (y = 3; y < 38; y += 0.25) G.rect(1, y, L - 2, 0.25, mix(cL, c, Math.min(1, (y - 3) / 10)));
        for (y = 41; y < H - 7; y += 0.25) G.rect(1, y, L - 2, 0.25, mix(c, cS, (y - 41) / (H - 48)));
        rr(G, 1, H - 7.5, L - 2, 3, 1, '#4a4a52', '#1e1e24', true);
        /* klima kutuları */
        [[10, 30], [90, 26]].forEach(function (u) { rr(G, u[0], -0.25, u[1], 2.5, 0.8, '#e4e8ec', '#a8b0b8', true); for (var q = u[0] + 2; q < u[0] + u[1] - 2; q += 1.5) G.rect(q, 0.5, 0.5, 1.25, '#8a929a'); });
        /* kemer çizgisi + şerit */
        G.rect(1, 36.5, L - 2, 0.5, '#ffffff'); G.rect(1, 37.5, L - 2, 1.5, PAL.red); G.rect(1, 39, L - 2, 0.25, cD);
        G.rect(1, 39.5, L - 2, 1, '#c8ccd2'); G.rect(1, 39.5, L - 2, 0.25, '#ffffff');
        /* yan pencereler */
        for (x = 6; x < L - 16; x += 15) {
          if (x + 13 > 70 && x < 82) continue; if (x + 13 > L - 30 && x < L - 18) continue;
          rr(G, x - 0.5, 8.5, 14, 25, 1, '#1a1e24', '#0e1014', false);
          for (y = 9; y < 33; y += 0.25) G.rect(x, y, 13, 0.25, mix('#6a90b4', '#1e3448', (y - 9) / 24));
          G.line(x + 2, 32, x + 9, 10, 1.2, 'rgba(255,255,255,0.22)'); G.line(x + 6, 32, x + 12, 14, 0.5, 'rgba(255,255,255,0.15)');
          G.rect(x, 14, 13, 0.5, '#1a1e24'); G.rect(x, 9, 13, 0.5, 'rgba(255,255,255,0.35)');
          G.rect(x + 13.5, 34, 0.25, 4, cD);
        }
        /* ön cam + ayna + silecek */
        rr(G, L - 15, 6.5, 13.5, 29, 1.5, '#1a1e24', '#0e1014', false);
        for (y = 7; y < 35; y += 0.25) G.rect(L - 14.5, y, 12.5, 0.25, mix('#7aa0c4', '#26405a', (y - 7) / 28));
        G.line(L - 12, 34, L - 5, 9, 1.5, 'rgba(255,255,255,0.25)'); G.line(L - 9, 34, L - 3.5, 15, 0.5, 'rgba(255,255,255,0.2)');
        G.line(L - 13, 34.5, L - 6, 29, 0.4, '#1a1a1e');
        G.rect(L - 1, 9, 1, 3, '#2a2a30'); G.rect(L - 12.5, 0.75, 10.5, 4.5, '#1c1c22');
        /* kapılar */
        var doors = [[L - 30, 'f'], [70, 'm']];
        for (i = 0; i < doors.length; i++) { var dx = doors[i][0];
          rr(G, dx - 0.5, 7.5, 13, H - 14, 0.8, '#3a4a5a', '#1c2a38', false);
          [dx + 0.75, dx + 6.75].forEach(function (gx) { for (y = 9.5; y < 50; y += 0.25) G.rect(gx, y, 4.5, 0.25, mix('#6a90b4', '#1e3448', (y - 9.5) / 40.5)); G.line(gx + 0.5, 48, gx + 4, 12, 0.6, 'rgba(255,255,255,0.2)'); G.rect(gx, 29, 4.5, 0.5, '#2a3a4a'); });
          G.rect(dx + 5.75, 7.5, 0.5, H - 14, '#0e1014'); G.rect(dx + 5, 30, 0.5, 4, '#c8ccd2'); G.rect(dx + 6.5, 30, 0.5, 4, '#c8ccd2');
          G.rect(dx - 1, H - 7.5, 14, 0.5, '#ffd040'); }
        /* lambalar */
        rr(G, L - 4, 44.5, 3.5, 4, 0.8, '#fffbe0', '#d8c890', true); G.rect(L - 3.5, 45, 1, 1, '#ffffff'); rr(G, L - 4, 49, 3.5, 1.5, 0.4, '#ffb040', '#d07010', false);
        rr(G, 0.5, 43.5, 2.5, 6, 0.6, '#ff5a4a', '#a81e18', true); rr(G, 0.5, 50, 2.5, 1.5, 0.4, '#ffb040', '#d07010', false);
        G.rect(4, 49, 5, 2.5, '#1e1e24'); for (x = 4.5; x < 9; x += 1) G.rect(x, 49.5, 0.5, 1.5, '#4a4a52');
        /* teker yuvaları */
        var ws = [28, L - 44];
        for (i = 0; i < 2; i++) for (y = H - 16; y < H - 4; y += 0.25) for (x = ws[i] - r - 3; x <= ws[i] + r + 3; x += 0.25) { var ddx = x - ws[i], ddy = y - (H - 1 - r), dd = Math.sqrt(ddx * ddx + ddy * ddy);
          if (dd <= r + 1.6) G.rect(x, y, 0.25, 0.25, mix('#0a0a0c', '#2a2a30', Math.max(0, (H - 1 - r - y) / r))); else if (dd <= r + 2.4 && y < H - 6) G.rect(x, y, 0.25, 0.25, mix(cD, '#000000', 0.2)); }
        return { G: G, ws: ws, r: r, L: L, H: H, doors: doors };
      },
      minibus: function (col) {
        var b = carBody({ L: 92, H: 42, r: 6, wb: 18, wf: 74, top: 22, roof: 3, cab: [2, 3, 80, 88], pillar: 66, col: col, nose: 2 });
        var G = b.G; for (var x = 8; x < 64; x += 14) G.rect(x, 5, 2, 16, col);
        return b;
      }
    };
    /* Gövde önbelleği: { c (sağa), f (sola), ws, r, L, H } */
    function vehSprite(type, col) {
      return cached('veh' + type + col, function () {
        var b = VEH[type](col);
        b.G.outline();
        return { c: b.G.toCanvas(false), f: b.G.toCanvas(true), ws: b.ws, r: b.r, L: b.L, H: b.H, doors: b.doors };
      });
    }
    /* Aracı çiz: cx = orta, base = yer çizgisi, dir = yön, dist = kat edilen yol (tekerlek dönüşü) */
    /* LED hat tabelası "133P" (yansımadan, her yönde okunur) */
    var LED5 = { '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'], '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
      'P': ['11110', '10001', '10001', '11110', '10000', '10000', '10000'] };
    var LED3 = { '1': ['010', '110', '010', '010', '111'], '3': ['110', '001', '010', '001', '110'], 'P': ['110', '101', '110', '100', '100'] };
    function ledSign(txt, big, wL, hL) {
      return cached('led' + txt + big + wL, function () {
        var G = new Grid(wL, hL), F = big ? LED5 : LED3, gw = big ? 5 : 3, gh = big ? 7 : 5, i, X0, Y0, r, q;
        G.rect(0, 0, wL, hL, '#141418'); G.rect(0, 0, wL, 0.5, '#2c2c34');
        var dt = 0.5, tw = (txt.length * (gw + 1) - 1) * dt; X0 = Math.round((wL - tw) / 2 * 4) / 4; Y0 = Math.round((hL - gh * dt) / 2 * 4) / 4;
        for (i = 0; i < txt.length; i++) { var g = F[txt.charAt(i)]; if (!g) continue;
          for (r = 0; r < gh; r++) for (q = 0; q < gw; q++) if (g[r].charAt(q) === '1') { G.rect(X0 + (i * (gw + 1) + q) * dt, Y0 + r * dt, dt, dt, '#c07010'); G.rect(X0 + (i * (gw + 1) + q) * dt, Y0 + r * dt, dt * 0.75, dt * 0.75, '#ffb020'); } }
        return G.toCanvas(false);
      });
    }
    function drawVehicle(type, col, cx, base, dir, dist) {
      var s = vehSprite(type, col), x0 = Math.round(X(cx) - s.L / 2), y0 = Math.round(Y(base) - s.H + 1);
      blit(dir > 0 ? s.c : s.f, x0, y0);
      if (type === 'bus') {
        var side = ledSign('133P', true, 15, 5), front = ledSign('133P', false, 9, 3.5);
        blit(side, dir > 0 ? x0 + s.L - 50 : x0 + 35, y0 + 2.5);
        blit(front, dir > 0 ? x0 + s.L - 11.5 : x0 + 2.5, y0 + 1);
      }
      var w = wheelSprite(s.r, wheelFrame(dist, s.r, dir, 8), null);
      for (var i = 0; i < s.ws.length; i++) {
        var wx = dir > 0 ? s.ws[i] : s.L - 1 - s.ws[i];
        blit(w.c, x0 + wx - s.r - 1, y0 + s.H - 2 * s.r - 3 + 1);
      }
      return s;
    }

    /* ----- İki tekerlekliler ----- */
    /* Bisiklet iskeleti (40x28, yer y=27); tekerlekler ayrı çizilir */
    function bikeFrame(col, kind) {
      return cached('bf' + col + kind, function () {
        var G = new Grid(40, 28), m = col, mL = shadeHex(col, 0.35), mD = shadeHex(col, -0.3), d = '#1e1e22', ch = '#9aa0a8';
        var RW = [5.5, 19.5], FW = [33.5, 19.5], BB = [18.5, 17.5], ST = [14.5, 6.5], HT0 = [29, 5.5], HT1 = [30.6, 10.5];
        function tube(a, b, th) { G.line(a[0] - th / 2, a[1] - th / 2, b[0] - th / 2, b[1] - th / 2, th, mD); G.line(a[0] - th / 2, a[1] - th / 2 - 0.15, b[0] - th / 2, b[1] - th / 2 - 0.15, th * 0.7, m); G.line(a[0] - th / 2 + 0.1, a[1] - th / 2 - 0.25, b[0] - th / 2 + 0.1, b[1] - th / 2 - 0.25, 0.25, mL); }
        /* çamurluklar (şehir/sepetli) */
        if (kind === 'basket' || kind === 'city') {
          for (var q = 0; q < 26; q++) { var aa = Math.PI * (1.05 + q / 25 * 0.8); G.rect(RW[0] + Math.cos(aa) * 9.3 - 0.25, RW[1] + Math.sin(aa) * 9.3 - 0.25, 0.75, 0.75, mD); G.rect(FW[0] + Math.cos(aa + 0.5) * 9.3 - 0.25, FW[1] + Math.sin(aa + 0.5) * 9.3 - 0.25, 0.75, 0.75, mD); }
          tube([RW[0], RW[1] - 0.5], [12.5, 9.5], 0.5); G.rect(1.5, 9.5, 11, 0.75, '#3a3a40'); G.rect(1.5, 9.5, 11, 0.25, '#6a6a72');
        }
        /* zincir ve dişli */
        G.line(RW[0] - 0.25, RW[1] - 1.8, BB[0], BB[1] - 2.3, 0.4, '#4a4a52'); G.line(RW[0] - 0.25, RW[1] + 1.4, BB[0], BB[1] + 2.3, 0.4, '#4a4a52');
        G.ell(BB[0], BB[1], 2.6, 2.6, '#5a5e66'); G.ell(BB[0], BB[1], 2.1, 2.1, '#a8aeb6'); G.ell(BB[0], BB[1], 1.2, 1.2, '#5a5e66');
        for (var t2 = 0; t2 < 16; t2++) { var ta = t2 / 16 * Math.PI * 2; G.rect(BB[0] + Math.cos(ta) * 2.7 - 0.125, BB[1] + Math.sin(ta) * 2.7 - 0.125, 0.25, 0.25, '#3a3d44'); }
        G.ell(RW[0], RW[1], 1.4, 1.4, '#6a6e76');
        /* iskelet */
        tube(RW, BB, 0.9); tube(RW, ST, 0.8); tube(BB, ST, 1.2);
        tube([ST[0] + 0.3, ST[1] + 0.6], HT0, 1.1); tube(BB, HT1, 1.3);
        tube([HT0[0], HT0[1] - 1.5], HT1, 1.4);
        G.line(HT1[0] - 0.4, HT1[1], FW[0] - 0.4, FW[1] - 0.3, 0.9, '#2c2e33'); G.line(HT1[0] - 0.2, HT1[1], FW[0] - 0.2, FW[1] - 0.3, 0.3, '#6a6e76');
        /* sele, sele borusu, gidon */
        G.line(ST[0], ST[1], 13.5, 3.8, 0.7, ch);
        G.ell(13.6, 3.1, 3.6, 1.1, '#1c1c20'); G.ell(12.8, 2.7, 2.6, 0.5, '#4a4a52');
        G.line(HT0[0] + 0.1, HT0[1] - 1.5, 29.2, 2.2, 0.7, ch);
        G.line(27.5, 2.0, 31.8, 1.6, 0.7, '#2a2a30'); G.ell(27.2, 2.1, 1.1, 0.6, '#1a1a1e'); G.ell(32, 1.7, 0.9, 0.55, '#1a1a1e');
        /* krank + pedal */
        G.line(BB[0], BB[1], BB[0] + 2.2, BB[1] + 3.4, 0.6, '#3a3d44'); G.rect(BB[0] + 1.3, BB[1] + 3.2, 2.2, 0.8, '#26262a');
        G.ell(BB[0], BB[1], 0.6, 0.6, '#d8dce2');
        if (kind === 'basket') {
          G.rect(31, 3.5, 8, 5.5, '#8a5a2a'); G.rect(31.3, 3.8, 7.4, 4.9, '#c08a4a');
          for (var bx = 31.5; bx < 39; bx += 1.25) G.rect(bx, 3.8, 0.25, 4.9, '#8a5a2a');
          for (var by = 4.6; by < 8.6; by += 1.2) G.rect(31.3, by, 7.4, 0.25, '#a8743a');
          G.rect(31, 3.3, 8, 0.6, '#d8a868'); G.ell(33.5, 3.2, 1.2, 1, '#e2483a'); G.ell(36.2, 3.4, 1.1, 0.9, '#7ccc5a');
        }
        G.ell(31.8, 6.2, 0.7, 0.6, '#f4f4e8'); G.rect(1.6, 12.2, 0.6, 0.9, '#e83a2a');
        return G.toCanvas(false);
      });
    }
    function drawBike(cx, base, dir, col, kind, dist) {
      var x0 = Math.round(X(cx) - 20), y0 = Math.round(Y(base) - 27), fr2 = bikeFrame(col, kind);
      var w = wheelSprite(8, wheelFrame(dist, 8, dir, 16), 'spoke');
      blit(w.c, x0 + (dir > 0 ? 5 : 34) - 9, y0 + 19 - 9); blit(w.c, x0 + (dir > 0 ? 33 : 6) - 9, y0 + 19 - 9);
      if (dir > 0) blit(fr2, x0, y0);
      else blitFlip(fr2, x0, y0);
    }
    /* Pedal çeviren yaya (bisiklet sürücüsü), Okan/Filiz'in rideFigure'ı ile aynı geometri */
    function pedRideSprite(sp, f) {
      var key = 'pride' + sp.id + '|' + f;
      if (cache[key]) return cache[key];
      var G = new Grid(40, 56), p = pedPal(sp), th = f * Math.PI / 4, cx = 21, cy = 44, r = 4, hip = [15, 30], hs = { hx: 27, hy: 14, rx: 5, ry: 6.6 };
      var tc = sp.top.c, pc = sp.bot.c[0], pcS = sp.bot.c[1];
      pedHairBack(G, p, hs, sp.hair.st, f);
      limb(G, [22, 22, 26, 25, 31, 28], 3, shadeHex(tc, -0.22)); G.rect(30, 27, 3, 3, p.skinS);
      function leg(i) {
        var a = th + (i === 0 ? Math.PI : 0), fx = Math.round(cx + r * Math.cos(a)), fy = Math.round(cy + r * Math.sin(a)), kn = ikKnee(hip[0], hip[1], fx, fy, 9, 10);
        var col = sp.bot.t === 'shorts' || sp.bot.t === 'skirt' ? (i === 0 ? p.skinS : p.skin) : (i === 0 ? pcS : pc);
        limb(G, [hip[0], hip[1], kn[0], kn[1], fx, fy - 1], 3, col);
        if (sp.bot.t === 'shorts') limb(G, [hip[0], hip[1], (hip[0] + kn[0]) / 2, (hip[1] + kn[1]) / 2, kn[0], kn[1]], 3, i === 0 ? pcS : pc);
        G.rect(fx - 1, fy - 1, 4, 2, i === 0 ? shadeHex(sp.shoe, -0.3) : sp.shoe);
      }
      leg(0);
      G.line(17, 29, 22, 22, 6, tc); if (sp.top.t === 'puffer') G.line(17, 30, 22, 22, 7, tc);
      if (sp.scarf) G.rect(21, 20, 4, 3, sp.scarf);
      if (sp.bag === 'back') G.rect(13, 21, 5, 8, sp.bagC);
      pedHead(G, p, hs, 'o');
      if (sp.hat !== 'beanie') pedHair(G, p, hs, sp.hair.st);
      if (sp.helmet) { G.ell(hs.hx - 0.5, hs.hy - 3, 6.2, 5, sp.helmet, hs.hy - 2); G.rect(hs.hx - 6, hs.hy - 3, 12, 1, shadeHex(sp.helmet, -0.3)); G.put(hs.hx - 2, hs.hy - 7, '#ffffff'); }
      else if (sp.hat) pedHat(G, hs, sp.hat, sp.hatC);
      leg(1);
      var ta = sp.top.t === 'tank' ? p.skin : tc;
      limb(G, [22, 23, 27, 26, 31, 28], 3, ta); if (sp.top.t === 'tee') limb(G, [22, 23, 24, 24, 25, 25], 3, tc);
      G.rect(30, 27, 3, 3, p.skin);
      G.outline();
      cache[key] = { c: G.toCanvas(false), f: G.toCanvas(true) };
      return cache[key];
    }
    /* Motosiklet / scooter sürücüsü (oturan, kask takan) */
    function motoRiderSprite(sp, kind) {
      var key = 'mrider' + sp.id + kind;
      if (cache[key]) return cache[key];
      var G = new Grid(44, 56), p = pedPal(sp), tc = sp.top.c, pc = sp.bot.c[0], hs = { hx: 22, hy: 14, rx: 5, ry: 6.6 };
      var hip = kind === 'scooter' ? [17, 37] : [18, 35], kneeX = kind === 'scooter' ? 26 : 27, footX = kind === 'scooter' ? 27 : 24;
      limb(G, [hip[0], hip[1], kneeX, hip[1] - 1, footX, kind === 'scooter' ? 47 : 46], 4, sp.bot.c[1]);
      G.rect(footX - 1, kind === 'scooter' ? 47 : 46, 5, 2, shadeHex(sp.shoe, -0.3));
      limb(G, [21, 24, 27, 30, 33, 29], 3, shadeHex(tc, -0.22));
      var lean = kind === 'sport' ? 3 : kind === 'scooter' ? 0 : 1;
      G.line(hip[0], hip[1] - 2, 20 + lean, 22, 7, tc);
      if (sp.scarf) G.rect(19 + lean, 20, 5, 3, sp.scarf);
      limb(G, [hip[0] + 1, hip[1], kneeX + 1, hip[1] - 1, footX + 1, kind === 'scooter' ? 47 : 46], 4, pc);
      G.rect(footX, kind === 'scooter' ? 47 : 46, 5, 2, sp.shoe);
      hs.hx += lean;
      pedHead(G, p, hs, 'o');
      var hc = sp.helmet || '#c93a32';
      G.ell(hs.hx - 0.3, hs.hy - 1.5, 6.4, 6.4, hc, kind === 'scooter' ? hs.hy - 1 : hs.hy + 4);
      G.rect(hs.hx - 6, hs.hy - 3, 2, 3, shadeHex(hc, 0.3));
      if (kind !== 'scooter') { G.rect(hs.hx + 1, hs.hy - 2, 5, 4, '#2a3440'); G.rect(hs.hx + 2, hs.hy - 2, 3, 1, '#6a8aa8'); }
      limb(G, [21 + lean, 24, 27 + lean, 29, 33, 28], 3, tc);
      G.rect(32, 27, 3, 3, '#2a2a30');
      G.outline();
      cache[key] = { c: G.toCanvas(false), f: G.toCanvas(true) };
      return cache[key];
    }
    var MOTO = {
      sport: function (col) {
        var G = new Grid(60, 34), c = col, cS = shadeHex(c, -0.3), cL = shadeHex(c, 0.25);
        G.line(10, 25, 30, 25, 2, '#3a3a40'); G.line(46, 25, 40, 10, 2, '#8a8e96');
        G.rect(20, 16, 22, 10, c); G.rect(36, 10, 12, 12, c); G.line(36, 10, 46, 8, 2, c); G.rect(14, 14, 10, 3, '#1e1e22'); G.rect(8, 13, 10, 3, c);
        G.rect(22, 18, 12, 6, '#4a4a52'); G.rect(24, 20, 8, 3, '#8a8e96'); G.rect(36, 12, 8, 1, cL); G.rect(20, 16, 22, 1, cL); G.rect(38, 18, 6, 2, cS);
        G.rect(43, 7, 4, 3, GLASSL); G.rect(46, 12, 2, 2, '#fff2b0'); G.rect(6, 14, 2, 2, '#e8342a'); G.line(12, 24, 6, 23, 1, '#8a8e96');
        return { G: G, ws: [11, 47], r: 7 };
      },
      cruiser: function (col) {
        var G = new Grid(60, 34), c = col;
        G.line(10, 26, 44, 26, 2, '#3a3a40'); G.line(48, 26, 40, 6, 2, '#c8ccd2');
        G.ell(32, 15, 7, 4, c); G.rect(28, 12, 6, 1, shadeHex(c, 0.3)); G.rect(14, 15, 14, 4, '#1e1e22'); G.rect(10, 13, 6, 2, '#1e1e22');
        G.rect(24, 19, 12, 7, '#8a8e96'); G.rect(26, 20, 3, 5, '#c8ccd2'); G.rect(31, 20, 3, 5, '#c8ccd2'); G.line(14, 27, 40, 27, 2, '#c8ccd2');
        G.rect(38, 4, 6, 2, '#c8ccd2'); G.ell(46, 13, 2, 2, '#fff2b0'); G.rect(6, 16, 3, 2, '#e8342a'); G.ell(10, 20, 6, 3, c);
        return { G: G, ws: [11, 49], r: 7 };
      },
      scooter: function (col) {
        var G = new Grid(54, 34), c = col, cS = shadeHex(c, -0.22), cL = shadeHex(c, 0.25);
        G.ell(13, 21, 10, 7, c); G.rect(4, 17, 16, 1, cL); G.rect(14, 13, 14, 4, '#3a2a22'); G.rect(14, 13, 14, 1, '#5a4a3a');
        G.rect(22, 25, 18, 3, c); G.rect(22, 25, 18, 1, cL); G.line(40, 28, 44, 8, 3, c); G.rect(38, 8, 10, 2, '#c8ccd2'); G.ell(46, 21, 6, 5, c); G.rect(42, 17, 6, 1, cL);
        G.rect(44, 9, 4, 3, '#fff2b0'); G.rect(3, 19, 2, 2, '#e8342a'); G.rect(6, 22, 10, 1, cS); G.rect(7, 24, 10, 1, cS);
        return { G: G, ws: [12, 46], r: 5 };
      }
    };
    function motoSprite(kind, col) {
      return cached('moto' + kind + col, function () { var b = MOTO[kind](col); b.G.outline(); return { c: b.G.toCanvas(false), f: b.G.toCanvas(true), ws: b.ws, r: b.r, L: b.G.w, H: b.G.h }; });
    }
    function drawMoto(kind, col, sp, cx, base, dir, dist) {
      var s = motoSprite(kind, col), x0 = Math.round(X(cx) - s.L / 2), y0 = Math.round(Y(base) - s.H + 1);
      var rd = motoRiderSprite(sp, kind), rx = dir > 0 ? x0 + (kind === 'scooter' ? 2 : 6) : x0 + s.L - 44 - (kind === 'scooter' ? 2 : 6);
      blit(dir > 0 ? rd.c : rd.f, rx, y0 + s.H - 56 - (kind === 'scooter' ? 2 : 4));
      blit(dir > 0 ? s.c : s.f, x0, y0);
      var w = wheelSprite(s.r, wheelFrame(dist, s.r, dir, 8), null);
      for (var i = 0; i < s.ws.length; i++) { var wx = dir > 0 ? s.ws[i] : s.L - 1 - s.ws[i]; blit(w.c, x0 + wx - s.r - 1, y0 + s.H - 2 * s.r - 3 + 1); }
    }
    /* Elektrikli scooter: ayakta duran sürücü */
    function escootSprite() {
      return cached('escoot', function () {
        var G = new Grid(30, 34); G.rect(4, 28, 20, 2, '#2a2a30'); G.line(23, 29, 25, 3, 2, '#3a3a40'); G.rect(22, 2, 6, 2, '#2a2a30'); G.rect(5, 28, 3, 1, '#4a8ac8');
        G.outline(); return { c: G.toCanvas(false), f: G.toCanvas(true) };
      });
    }
