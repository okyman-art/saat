    /* =================== ARAÇLAR (koddan) ===================
       Doğal yön: SAĞA (ön taraf sağda). Sola giderken aynalanır → ön her zaman gidiş yönüne bakar.
       Gövde ve tekerlek ayrı çizilir; tekerlek kat edilen yola göre döner (4 dönüş karesi). */
    var CARCOL = ['#c93a32', '#3a6fb8', '#e8e8ec', '#2a2a30', '#9aa0a8', '#2f7a4a', '#e8b030', '#7a2a3a', '#4a8ac8', '#d86a2a', '#6a4a8a', '#b8b0a0'];
    var GLASS = '#34495e', GLASSL = '#6a8aa8';
    function wheelSprite(r, wf, style) {
      return cached('wh' + r + wf + (style || ''), function () {
        var G = new Grid(2 * r + 3, 2 * r + 3), c = r + 1;
        if (style === 'spoke') {
          G.ring(c + 0.5, c + 0.5, r - 1.2, r + 0.5, '#26262c');
          for (var s = 0; s < 4; s++) { var a = (wf / 16 + s / 4) * Math.PI; G.line(c - Math.cos(a) * (r - 1), c - Math.sin(a) * (r - 1), c + Math.cos(a) * (r - 1), c + Math.sin(a) * (r - 1), 0.5, '#9a9ea6'); }
          G.put(c, c, '#c8ccd2');
        } else wheel(G, c, c, r, wf, '#26262c', style === 'white' ? '#e8e8e8' : '#a8aeb6', '#e8ecf0');
        return { c: G.toCanvas(false), r: r };
      });
    }
    /* Genel araba gövdesi:
       o = { L, H, r, wb, wf, top (gövde üstü), cab: [x0 alt-arka, x1 üst-arka, x2 üst-ön, x3 alt-ön], roof (tavan y), col, roofCol, type } */
    function carBody(o) {
      var G = new Grid(o.L, o.H), c = o.col, cS = shadeHex(c, -0.22), cD = shadeHex(c, -0.4), cL = shadeHex(c, 0.25);
      var gy = o.H - 1, bot = gy - Math.round(o.r * 0.6), top = o.top, x, y, cab = o.cab;
      /* kabin */
      if (cab) {
        for (y = o.roof; y < top; y++) {
          var t = (y - o.roof) / Math.max(1, top - o.roof), xa = Math.round(cab[1] + (cab[0] - cab[1]) * t), xb = Math.round(cab[2] + (cab[3] - cab[2]) * t);
          G.rect(xa, y, xb - xa + 1, 1, o.roofCol && y < o.roof + 2 ? o.roofCol : c);
        }
        /* camlar */
        for (y = o.roof + 2; y < top - 1; y++) {
          var t2 = (y - o.roof) / Math.max(1, top - o.roof), wa = Math.round(cab[1] + (cab[0] - cab[1]) * t2) + 2, wb2 = Math.round(cab[2] + (cab[3] - cab[2]) * t2) - 2;
          if (wb2 > wa) G.rect(wa, y, wb2 - wa + 1, 1, y < o.roof + 4 ? GLASSL : GLASS);
        }
        var pil = o.pillar || Math.round((cab[1] + cab[2]) / 2);
        G.rect(pil, o.roof + 1, 2, top - o.roof, c);
        if (o.pillar2) G.rect(o.pillar2, o.roof + 1, 2, top - o.roof, c);
        if (o.roofCol) G.rect(cab[1], o.roof, cab[2] - cab[1] + 1, 2, o.roofCol);
      }
      /* gövde (yuvarlatılmış uçlar) */
      for (y = top; y <= bot; y++) {
        var inset = y === top ? 2 : y === top + 1 ? 1 : y === bot ? 1 : 0, nose = o.nose && y < top + o.nose ? o.nose - (y - top) : 0;
        G.rect(inset + (o.tail && y < top + o.tail ? o.tail - (y - top) : 0), y, o.L - 2 * inset - nose - (o.tail && y < top + o.tail ? o.tail - (y - top) : 0), 1, c);
      }
      G.rect(2, top, o.L - 4, 1, cL);
      G.rect(1, Math.round((top + bot) / 2), o.L - 2, 1, cS);
      G.rect(1, bot - 1, o.L - 2, 2, cD);
      /* tekerlek yuvaları */
      var ws = [o.wb, o.wf];
      for (var i = 0; i < ws.length; i++) for (y = bot - o.r - 1; y <= bot + 1; y++) for (x = ws[i] - o.r - 2; x <= ws[i] + o.r + 2; x++) {
        var dx = x - ws[i], dy = y - (gy - o.r);
        if (dx * dx + dy * dy <= (o.r + 1.6) * (o.r + 1.6)) G.put(x, y, '#1a1a1e');
      }
      /* ışıklar, kapı kolu, tampon */
      G.rect(o.L - 2, top + 1, 2, 2, '#fff2b0'); G.rect(0, top + 1, 2, 2, '#e8342a');
      G.rect(o.L - 3, bot - 2, 3, 2, '#c8ccd2'); G.rect(0, bot - 2, 3, 2, '#c8ccd2');
      if (cab && !o.noDoor) { var dxh = (o.pillar || Math.round((cab[1] + cab[2]) / 2)); G.rect(dxh + 4, top + 2, 3, 1, cD); G.rect(dxh, top, 1, bot - top - 2, cS); }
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
        var G = b.G, cS = shadeHex(col, -0.25);
        G.rect(2, 12, 40, 5, col); G.rect(2, 12, 40, 1, shadeHex(col, 0.25)); G.rect(2, 16, 40, 1, cS); G.rect(42, 10, 2, 7, cS);
        G.rect(8, 6, 10, 6, '#c89a5a'); G.rect(8, 6, 10, 1, '#e0b878'); G.rect(20, 8, 9, 4, '#a87a3a'); G.rect(20, 8, 9, 1, '#c89a5a');
        return b;
      },
      van: function (col) {
        var b = carBody({ L: 76, H: 38, r: 6, wb: 15, wf: 60, top: 18, roof: 2, cab: [56, 56, 64, 72], pillar: 58, col: col, noDoor: true });
        var G = b.G; G.rect(2, 2, 56, 17, col); G.rect(2, 2, 56, 1, shadeHex(col, 0.3)); G.rect(1, 3, 1, 15, shadeHex(col, -0.2));
        G.rect(10, 8, 30, 6, '#f4f4f4'); G.rect(12, 10, 26, 2, PAL.red); G.rect(46, 6, 1, 22, shadeHex(col, -0.25));
        return b;
      },
      truck: function (col) {
        var b = carBody({ L: 108, H: 52, r: 7, wb: 18, wf: 90, top: 30, roof: 12, cab: [80, 80, 96, 104], pillar: 84, col: col, noDoor: true });
        var G = b.G, box = '#e8e4d8', boxS = '#c8c4b8';
        G.rect(1, 2, 76, 34, box); G.rect(1, 2, 76, 1, '#ffffff'); for (var x = 6; x < 76; x += 8) G.rect(x, 3, 1, 33, boxS);
        G.rect(1, 35, 76, 2, '#5a5a60'); G.rect(10, 14, 56, 10, '#2f7a4a'); G.rect(12, 16, 52, 6, '#3f9a5e'); G.rect(16, 18, 44, 2, '#ffffff');
        G.rect(30, 44, 8, 1, '#3a3a40');
        b.ws = [18, 34, 90];
        return b;
      },
      bus: function (col) {
        var L = 156, H = 66, r = 8, G = new Grid(L, H), c = col, cS = shadeHex(c, -0.2), cD = shadeHex(c, -0.38), cL = shadeHex(c, 0.25), x, y;
        for (y = 2; y < H - 5; y++) { var ins = y === 2 ? 3 : y === 3 ? 1 : 0; G.rect(ins, y, L - 2 * ins, 1, c); }
        G.rect(3, 2, L - 6, 1, cL); G.rect(10, 0, 30, 2, '#c8ccd2'); G.rect(90, 0, 26, 2, '#c8ccd2');
        G.rect(1, 38, L - 2, 3, cS); G.rect(1, 38, L - 2, 1, cL); G.rect(1, H - 7, L - 2, 2, cD);
        for (x = 6; x < L - 16; x += 15) { G.rect(x, 9, 13, 24, GLASS); G.rect(x, 9, 13, 4, GLASSL); }
        G.rect(L - 14, 7, 12, 28, GLASS); G.rect(L - 14, 7, 12, 4, GLASSL); G.rect(L - 12, 1, 10, 4, '#1c1c22'); G.rect(L - 11, 2, 8, 2, '#f2c040');
        var doors = [[L - 30, 'f'], [70, 'm']];
        for (var i = 0; i < doors.length; i++) { var dx = doors[i][0]; G.rect(dx, 8, 12, H - 15, '#2a3a4a'); G.rect(dx + 1, 10, 4, 34, GLASS); G.rect(dx + 7, 10, 4, 34, GLASS); G.rect(dx + 6, 8, 1, H - 15, '#1c1c22'); }
        G.rect(L - 2, 46, 2, 3, '#fff2b0'); G.rect(0, 46, 2, 3, '#e8342a');
        var ws = [28, L - 44];
        for (i = 0; i < 2; i++) for (y = H - 12; y < H - 4; y++) for (x = ws[i] - r - 2; x <= ws[i] + r + 2; x++) { var ddx = x - ws[i], ddy = y - (H - 1 - r); if (ddx * ddx + ddy * ddy <= (r + 1.6) * (r + 1.6)) G.put(x, y, '#1a1a1e'); }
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
        var tw = txt.length * (gw + 1) - 1; X0 = Math.floor((wL * HR - tw) / 2); Y0 = Math.floor((hL * HR - gh) / 2);
        for (i = 0; i < txt.length; i++) { var g = F[txt.charAt(i)]; if (!g) continue;
          for (r = 0; r < gh; r++) for (q = 0; q < gw; q++) if (g[r].charAt(q) === '1') G.P(X0 + i * (gw + 1) + q, Y0 + r, '#ffb020'); }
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
      var wf = Math.floor((dist || 0) / s.r * 1.3) % 4, w = wheelSprite(s.r, wf, null);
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
        var G = new Grid(40, 28), m = col, d = '#1e1e22';
        G.line(5, 19, 18, 17, 1, m); G.line(18, 17, 14, 6, 1, m); G.line(14, 7, 5, 19, 1, m);
        G.line(14, 6, 29, 5, 1, m); G.line(18, 17, 29, 6, 1, m); G.line(29, 4, 33, 19, 1, m);
        G.rect(10, 3, 7, 2, d); G.rect(29, 1, 1, 3, d); G.rect(28, 1, 5, 1, d);
        if (kind === 'basket') { G.rect(31, 4, 8, 5, '#b8864a'); G.rect(31, 4, 8, 1, '#d8a868'); G.put(33, 6, '#8a5a2a'); G.put(36, 6, '#8a5a2a'); }
        if (kind === 'basket' || kind === 'city') { G.line(2, 13, 10, 12, 1, '#3a3a40'); }
        G.ell(18, 17, 2, 2, '#3a3a40');
        return G.toCanvas(false);
      });
    }
    function drawBike(cx, base, dir, col, kind, dist) {
      var x0 = Math.round(X(cx) - 20), y0 = Math.round(Y(base) - 27), fr2 = bikeFrame(col, kind);
      var wf = Math.floor((dist || 0) / 1.6) % 4, w = wheelSprite(8, wf, 'spoke');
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
      var wf = Math.floor((dist || 0) / s.r * 1.3) % 4, w = wheelSprite(s.r, wf, null);
      for (var i = 0; i < s.ws.length; i++) { var wx = dir > 0 ? s.ws[i] : s.L - 1 - s.ws[i]; blit(w.c, x0 + wx - s.r - 1, y0 + s.H - 2 * s.r - 3 + 1); }
    }
    /* Elektrikli scooter: ayakta duran sürücü */
    function escootSprite() {
      return cached('escoot', function () {
        var G = new Grid(30, 34); G.rect(4, 28, 20, 2, '#2a2a30'); G.line(23, 29, 25, 3, 2, '#3a3a40'); G.rect(22, 2, 6, 2, '#2a2a30'); G.rect(5, 28, 3, 1, '#4a8ac8');
        G.outline(); return { c: G.toCanvas(false), f: G.toCanvas(true) };
      });
    }
