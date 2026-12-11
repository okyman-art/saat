    /* =================== EŞYALAR (hepsi taşınabilir) ===================
       Her eşya: kat (f), yatay merkez (x), zeminden yükseklik (lift, duvar eşyaları için),
       koddan çizilmiş sprite (dış çizgili). Konumlar localStorage 'saatEsya' içinde saklanır.
       Katlar: 0 zemin, 1 üst kat, 2 çatı katı, 3 bahçe, 4 balkon */
    var FY = [FLOOR.g, FLOOR.u, FLOOR.a, FLOOR.yard, FLOOR.u];
    var LIM = [[128, 396], [128, 396], [138, 392], [4, 500], [78, 118]];
    function pg(w, h) { return new Grid(w, h); }
    /* yuvarlatılmış, dikey geçişli dolgu (minder, gövde) */
    function rr(G, x, y, w, h, rad, c0, c1, hl) {
      for (var Y = Math.floor(y * HR); Y < Math.ceil((y + h) * HR); Y++) for (var X = Math.floor(x * HR); X < Math.ceil((x + w) * HR); X++) {
        var px = (X + 0.5) / HR, py = (Y + 0.5) / HR, dx = Math.max(x + rad - px, 0, px - (x + w - rad)), dy = Math.max(y + rad - py, 0, py - (y + h - rad));
        if (dx * dx + dy * dy > rad * rad) continue;
        var t = (py - y) / h, col = mix(c0, c1, t);
        if (hl && py - y < 0.5 + dy) col = mix(col, '#ffffff', 0.25);
        G.P(X, Y, col);
      }
    }
    function knob(G, x, y, col) { G.ell(x, y, 0.55, 0.55, mix(col, '#000000', 0.3)); G.ell(x - 0.1, y - 0.1, 0.35, 0.35, col); G.rect(x - 0.3, y - 0.3, 0.25, 0.25, '#ffffff'); }

    var ART = {
      lamp: function () {
        var G = pg(10, 36); G.rect(4.4, 8, 1.2, 25, '#2c2c32'); G.rect(4.4, 8, 0.4, 25, '#6a6a74');
        G.ell(5, 34, 3.4, 1.2, '#26262c'); G.ell(4.6, 33.6, 2.6, 0.6, '#55555e');
        for (var y = 1; y < 8; y += 0.25) { var t = (y - 1) / 7, w = 3 + t * 1.6; G.rect(5 - w, y, 2 * w, 0.25, mix('#fff4d4', '#e8d098', t)); G.rect(5 + w - 1, y, 1, 0.25, mix('#e8d4a0', '#c8a870', t)); }
        G.rect(1.3, 7.5, 7.4, 0.5, '#c8a870'); for (var q = 1.8; q < 8.5; q += 1.4) G.rect(q, 1.5, 0.25, 6, '#efdcae'); return G;
      },
      armchair: function () {
        var G = pg(24, 21), c = '#b04a32', cS = '#7e3020', cL = '#d06648';
        G.rect(1.5, 17, 1.6, 3, PAL.woodD); G.rect(20.9, 17, 1.6, 3, PAL.woodD); G.rect(1.5, 17, 0.5, 3, PAL.woodL); G.rect(20.9, 17, 0.5, 3, PAL.woodL);
        rr(G, 3, 0, 18, 12.5, 2.5, cL, c, true);
        rr(G, 5, 2.5, 14, 8.5, 1.5, mix(c, cS, 0.3), cS, false);
        G.rect(12, 1, 0.25, 10, cS);
        rr(G, 3.5, 10.5, 17, 6.8, 1.8, cL, c, true); G.rect(4, 16.3, 16, 0.6, cS);
        rr(G, 0, 5.5, 5.2, 12, 2, cL, cS, true); rr(G, 18.8, 5.5, 5.2, 12, 2, cL, cS, true);
        G.ell(2.5, 6.6, 1.8, 0.7, mix(cL, '#ffffff', 0.2)); G.ell(21.3, 6.6, 1.8, 0.7, mix(cL, '#ffffff', 0.15));
        rr(G, 8.5, 6.5, 7, 5, 1.3, PAL.yelL, PAL.yel, true); G.rect(11.9, 7, 0.25, 4, '#d8a830'); return G;
      },
      plant1: function () {
        var G = pg(18, 28), i;
        for (var y = 20; y < 28; y += 0.25) { var t = (y - 20) / 8, w = 4.4 - t * 1.0; G.rect(9 - w, y, 2 * w, 0.25, mix('#d0703e', '#9a4a2a', t)); G.rect(9 + w - 1.2, y, 1.2, 0.25, mix('#a8542e', '#7a3a20', t)); }
        G.rect(4.4, 20, 9.2, 1.2, '#e08a54'); G.rect(4.4, 20, 9.2, 0.3, '#f0a070'); G.rect(5, 21.2, 8, 0.5, '#5a3a22');
        G.line(9, 21, 9, 6, 0.6, '#4a6a2a'); G.line(9, 18, 4, 11, 0.5, '#4a6a2a'); G.line(9, 16, 14.5, 10.5, 0.5, '#4a6a2a'); G.line(9, 12, 6, 6, 0.4, '#4a6a2a');
        var L = [[9.5, 4.5, 2.8, 1.7, -0.3], [4, 9.5, 3, 1.6, 0.4], [14, 9.5, 3, 1.6, -0.4], [6, 14.5, 3.2, 1.7, 0.3], [12.5, 15.5, 3, 1.6, -0.3], [3.5, 16.5, 2.4, 1.3, 0.5], [7, 5.5, 2.4, 1.4, 0.6]];
        for (i = 0; i < L.length; i++) { G.ell(L[i][0], L[i][1], L[i][2], L[i][3], PAL.leafD); G.ell(L[i][0] - 0.2, L[i][1] - 0.25, L[i][2] - 0.4, L[i][3] - 0.4, PAL.leaf); G.ell(L[i][0] - 0.8, L[i][1] - 0.5, L[i][2] * 0.45, L[i][3] * 0.35, PAL.leafL); G.line(L[i][0] - L[i][2] * 0.8, L[i][1] + L[i][4], L[i][0] + L[i][2] * 0.8, L[i][1] - L[i][4], 0.25, PAL.leafD); }
        return G;
      },
      sofa: function () {
        var G = pg(50, 20), c = '#5e8a5a', cS = '#3e6a3c', cL = '#7aa874';
        G.rect(1.5, 17, 1.6, 3, PAL.woodD); G.rect(46.9, 17, 1.6, 3, PAL.woodD); G.rect(1.5, 17, 0.5, 3, PAL.woodL); G.rect(46.9, 17, 0.5, 3, PAL.woodL);
        rr(G, 3, 0, 44, 11, 2.5, cL, c, true);
        rr(G, 5, 1.5, 20, 9, 2, mix(cL, c, 0.4), mix(c, cS, 0.5), true); rr(G, 25, 1.5, 20, 9, 2, mix(cL, c, 0.4), mix(c, cS, 0.5), true);
        for (var b = 0; b < 4; b++) { G.ell(10 + b * 10, 5, 0.4, 0.4, cS); }
        rr(G, 4.5, 9.8, 20.5, 7, 1.8, cL, c, true); rr(G, 25, 9.8, 20.5, 7, 1.8, cL, c, true);
        G.rect(5, 16.2, 40, 0.8, cS);
        rr(G, 0, 4.5, 5.5, 13, 2.2, cL, cS, true); rr(G, 44.5, 4.5, 5.5, 13, 2.2, cL, cS, true);
        rr(G, 7, 3, 8, 7, 1.5, PAL.yelL, PAL.yel, true); G.rect(10.9, 3.5, 0.25, 6, '#d8a830');
        rr(G, 35, 3, 8, 7, 1.5, '#f4a8c0', '#d86a8a', true); for (var q = 0; q < 3; q++) G.rect(36 + q * 2.5, 6, 1, 0.25, '#f8d0dc'); return G;
      },
      tvset: function () {
        var G = pg(28, 30);
        rr(G, 1, 18, 26, 11, 0.8, PAL.woodL, PAL.woodM, true); G.rect(13.9, 19, 0.3, 10, PAL.woodD);
        G.rect(2, 19.5, 11.5, 8.5, mix(PAL.woodM, '#000000', 0.08)); G.rect(14.5, 19.5, 11.5, 8.5, mix(PAL.woodM, '#000000', 0.08));
        G.rect(6, 23.5, 3, 0.6, '#d8b060'); G.rect(19, 23.5, 3, 0.6, '#d8b060'); G.rect(2, 29, 1.2, 1, PAL.woodD); G.rect(24.8, 29, 1.2, 1, PAL.woodD);
        G.rect(10.5, 16, 7, 0.8, '#26262c'); G.rect(13, 14.8, 2, 1.5, '#1e1e24');
        rr(G, 1.5, 0.5, 25, 15, 0.6, '#2a2a32', '#16161a', false);
        for (var y = 1.5; y < 14; y += 0.25) G.rect(2.5, y, 23, 0.25, mix('#2e4258', '#141c26', (y - 1.5) / 12.5));
        for (y = 1.5; y < 14; y += 0.25) { var rx = 2.5 + (y - 1.5) * 0.9; if (rx < 25) G.rect(rx, y, 2.5, 0.25, '#3a536e'); }
        G.rect(22.5, 14.3, 0.5, 0.4, '#ff3a2a'); G.rect(4, 14.4, 4, 0.25, '#4a4a54'); return G;
      },
      table: function () {
        var G = pg(46, 22), w = PAL.woodM;
        /* sandalyeler */
        function chair(x0, flip) { var bx = flip ? x0 + 2.2 : x0; G.rect(bx, 0, 1.4, 22, PAL.wood); G.rect(bx, 0, 0.5, 22, PAL.woodL); G.ell(bx + 0.7, 0.2, 1, 0.5, PAL.woodL);
          for (var r = 2; r < 10; r += 2.5) G.rect(Math.min(x0, x0 + 1), r, 3.2, 0.6, PAL.woodM);
          rr(G, x0 - (flip ? 6 : 0), 10.5, 9, 2.4, 0.6, PAL.woodL, PAL.wood, true); rr(G, x0 - (flip ? 5.5 : -0.5), 9.6, 8, 1.3, 0.6, '#c8504a', '#a83a34', true);
          G.rect(x0 + (flip ? -5 : 1), 12.9, 1.2, 9, PAL.woodD); G.rect(x0 + (flip ? 1.5 : 6.5), 12.9, 1.2, 9, PAL.woodD); }
        chair(0, false); chair(42.4, true);
        rr(G, 9, 5.6, 28, 3, 0.5, PAL.woodLL, PAL.woodM, true); G.rect(9.5, 8.3, 27, 0.4, PAL.woodD);
        G.rect(11.5, 8.6, 1.8, 13.4, PAL.wood); G.rect(11.5, 8.6, 0.5, 13.4, PAL.woodL); G.rect(32.7, 8.6, 1.8, 13.4, PAL.wood); G.rect(32.7, 8.6, 0.5, 13.4, PAL.woodL);
        G.rect(13.3, 9, 19.4, 1, PAL.wood);
        G.rect(17, 5.2, 12, 0.5, '#f4f0e8');
        rr(G, 20.5, 2.5, 4, 3.2, 0.6, '#ffffff', '#d8d8d8', false); G.ell(22.5, 1.5, 1.6, 1.1, PAL.leaf); G.ell(22, 1.2, 0.7, 0.5, PAL.leafL); G.ell(21.3, 0.7, 0.5, 0.5, '#e85a7a'); G.ell(23.6, 0.9, 0.45, 0.45, PAL.yelL); return G;
      },
      fridge: function () {
        var G = pg(16, 42);
        rr(G, 0, 0, 16, 41.5, 1.2, '#f4f6f8', '#d0d6dc', true);
        G.rect(14.2, 1, 1.4, 40, '#b8c0c8'); G.rect(0.2, 14, 15.6, 0.5, '#9aa2aa'); G.rect(0.2, 14.5, 15.6, 0.25, '#ffffff');
        rr(G, 1.6, 3.5, 0.9, 8, 0.4, '#e8ecf0', '#8a9298', false); rr(G, 1.6, 17, 0.9, 11, 0.4, '#e8ecf0', '#8a9298', false);
        G.rect(0.5, 41, 15, 1, '#5a5e66');
        rr(G, 5.5, 19, 3, 3, 0.4, PAL.yelL, PAL.yel, false); rr(G, 9.5, 22, 3.5, 2.2, 0.3, '#ff6a5a', PAL.red, false); rr(G, 6, 5.5, 4.5, 3.2, 0.3, '#ffffff', '#d8dce0', false); G.rect(6.5, 6.3, 3.5, 0.25, '#7ab8e8'); G.rect(6.5, 7.1, 2.5, 0.25, '#9aa2aa');
        G.ell(11.5, 26.5, 0.6, 0.6, '#3a8ad8'); G.rect(3.5, 30, 6, 4, '#ffffff'); G.rect(3.8, 30.4, 5.4, 2.6, '#8ec8ea'); G.rect(3.8, 32, 5.4, 1, '#5a9a54'); return G;
      },
      coffee: function () {
        var G = pg(10, 11); rr(G, 1, 0, 8, 11, 0.8, '#5a5a64', '#2a2a32', true); rr(G, 2.5, 2.5, 5, 3.5, 0.5, '#141418', '#26262c', false);
        G.rect(4.4, 6, 1.2, 0.8, '#8a8e96'); rr(G, 3.5, 7, 3, 2.2, 0.4, '#ffffff', '#d4d4d4', false); G.rect(6.5, 7.6, 0.6, 1, '#d4d4d4'); G.rect(2, 9.6, 6, 0.6, '#8a8e96');
        G.ell(7.2, 1.2, 0.45, 0.45, '#ff5a4a'); G.ell(5.8, 1.2, 0.35, 0.35, '#5ad85a'); return G;
      },
      stove: function () {
        var G = pg(18, 19);
        rr(G, 0, 2, 18, 17, 0.6, '#f0f2f4', '#c8ccd2', true); rr(G, 0, 0, 18, 2.2, 0.4, '#3a3a42', '#1e1e24', true);
        for (var b = 0; b < 4; b++) { knob(G, 2.6 + b * 4.3, 3.6, '#4a4a52'); }
        rr(G, 2, 6.5, 14, 9.5, 0.6, '#2a2a30', '#1a1a1e', false); rr(G, 3, 7.5, 12, 7.5, 0.4, '#5a4436', '#2e221a', false);
        G.rect(3.3, 7.8, 11.4, 0.4, '#7a6454'); G.rect(4, 11.5, 10, 0.3, '#8a7060'); G.rect(4.5, 5.4, 9, 0.6, '#9aa2aa'); G.rect(4.5, 5.4, 9, 0.2, '#ffffff');
        G.rect(1, 17.5, 16, 1.2, '#2a2a30'); return G;
      },
      clock: function () { var G = pg(11, 11); G.ell(5.5, 5.5, 5.5, 5.5, PAL.woodD); G.ell(5.3, 5.3, 5.1, 5.1, PAL.woodM); G.ell(5.5, 5.5, 4.3, 4.3, '#f8f4e8'); G.ell(5.8, 5.8, 4.1, 4.1, '#ece6d6'); G.ell(5.4, 5.4, 3.9, 3.9, '#fbf8f0');
        for (var h = 0; h < 12; h++) { var a = h / 12 * Math.PI * 2; G.rect(5.5 + Math.cos(a) * 3.3 - 0.125, 5.5 + Math.sin(a) * 3.3 - 0.125, h % 3 ? 0.25 : 0.5, h % 3 ? 0.25 : 0.5, PAL.ink); }
        G.line(5.4, 5.4, 5.4, 2.6, 0.4, PAL.ink); G.line(5.4, 5.4, 7.6, 5.4, 0.5, PAL.ink); G.line(5.4, 5.4, 3.8, 7.4, 0.25, '#c0392b'); G.ell(5.5, 5.5, 0.45, 0.45, PAL.ink); return G; },
      picture: function () { var G = pg(26, 16), x; rr(G, 0, 0, 26, 16, 0.4, PAL.woodL, PAL.woodD, true); G.rect(1.2, 1.2, 23.6, 13.6, '#f4ecd8');
        for (var y = 2; y < 14; y += 0.25) G.rect(2, y, 22, 0.25, y < 9 ? mix('#7ab8e4', '#d8eef8', (y - 2) / 7) : mix('#6aaa5a', '#3a7a3a', (y - 9) / 5));
        G.ell(19, 4.5, 1.6, 1.6, '#fff0a0'); G.ell(8, 10.5, 7, 2.6, '#4a8a46'); G.ell(18, 10.8, 6, 2, '#5a9a50');
        for (x = 4; x < 22; x += 3.5) { G.rect(x + 0.6, 7.5, 0.5, 2.5, '#4a3020'); G.ell(x + 0.8, 7, 1.3, 2, PAL.pine); G.ell(x + 0.5, 6.5, 0.6, 1, PAL.pineL); } return G; },
mat: function () { var G = pg(30, 9), y; for (y = 6; y < 8; y += 0.25) G.rect(0.5, y, 23, 0.25, mix('#a87ad8', '#6a3a98', (y - 6) / 2)); G.ell(0.6, 7, 0.6, 1, '#7a4ab0'); for (var x = 2; x < 23; x += 2) G.rect(x, 6.25, 0.25, 1.5, 'rgba(60,20,90,0.25)');
        rr(G, 25, 3, 5, 5, 0.8, '#4a4a52', '#26262b', true); G.rect(26, 0, 0.75, 3, '#8a8a94'); G.rect(28, 0, 0.75, 3, '#8a8a94'); rr(G, 25, 0, 5, 1, 0.4, '#3a3a40', '#1a1a1e', true); G.rect(26.5, 4.5, 2, 1, '#6a6a72'); return G; },
      bed: function () {
        var G = pg(58, 26), x;
        rr(G, 1, 0, 56, 12.5, 1.5, PAL.woodL, PAL.wood, true);
        for (x = 4.5; x < 54; x += 6.2) rr(G, x, 2.6, 4.2, 8.6, 0.6, PAL.woodM, mix(PAL.woodM, '#000000', 0.15), false);
        rr(G, 3, 8.6, 24, 5.6, 2.2, '#ffffff', '#d8d0c4', true); rr(G, 31, 8.6, 24, 5.6, 2.2, '#ffffff', '#d8d0c4', true);
        G.rect(5, 11.2, 20, 0.25, '#e8e0d4'); G.rect(33, 11.2, 20, 0.25, '#e8e0d4');
        rr(G, 0.5, 13.8, 57, 9.4, 1.5, '#f48a7a', '#c84a3e', true);
        for (x = 3; x < 56; x += 5) { G.rect(x, 16, 2.5, 0.5, '#f8b0a4'); G.rect(x + 1, 19, 2.5, 0.5, '#d86050'); }
        G.rect(1, 14.6, 56, 1.2, '#f8f0e8'); G.rect(1, 15.6, 56, 0.25, '#d8d0c4');
        rr(G, 0, 11.5, 2.2, 14.5, 0.8, PAL.woodL, PAL.woodD, true); rr(G, 55.8, 11.5, 2.2, 14.5, 0.8, PAL.woodL, PAL.woodD, true);
        rr(G, 2, 22.8, 54, 3.2, 0.5, PAL.woodM, PAL.wood, true); return G;
      },
      bedFront: function () { var G = pg(58, 10), x; rr(G, 0.5, 0, 57, 9.2, 1.5, '#f48a7a', '#c84a3e', true); for (x = 3; x < 56; x += 5) { G.rect(x, 2.4, 2.5, 0.5, '#f8b0a4'); G.rect(x + 1, 5.4, 2.5, 0.5, '#d86050'); } G.rect(1, 0.8, 56, 1.2, '#f8f0e8'); G.rect(1, 1.8, 56, 0.25, '#d8d0c4'); rr(G, 0, 0, 2.2, 10, 0.8, PAL.woodL, PAL.woodD, true); rr(G, 55.8, 0, 2.2, 10, 0.8, PAL.woodL, PAL.woodD, true); return G; },
      nstand: function () { var G = pg(12, 20); rr(G, 0, 10, 12, 10, 0.6, PAL.woodL, PAL.woodM, true); G.rect(0.8, 14.2, 10.4, 0.4, PAL.wood); G.rect(4.8, 12, 2.4, 0.6, '#d8b060'); G.rect(4.8, 16.5, 2.4, 0.6, '#d8b060');
        G.ell(6, 9.6, 2.2, 0.7, '#a07830'); G.rect(5.5, 4.6, 1, 5, '#c8a040'); G.rect(5.5, 4.6, 0.3, 5, '#f0d070');
        for (var y = 0; y < 5; y += 0.25) { var w = 3 + y * 0.35; G.rect(6 - w, y, 2 * w, 0.25, mix('#fff4d4', '#e0c890', y / 5)); } return G; },
      books: function () {
        var G = pg(20, 54); rr(G, 0, 0, 20, 54, 0.6, PAL.woodL, PAL.wood, true); G.rect(1, 1, 18, 52, mix(PAL.woodD, '#000000', 0.15));
        var cols = [PAL.red, PAL.blue, PAL.yel, '#3e9a5a', PAL.purple, '#e8e4d8', PAL.orange, PAL.teal, '#8a3a4a', '#3a5a8a'];
        for (var s2 = 0; s2 < 4; s2++) { var y = 2 + s2 * 13; rr(G, 1, y + 10.8, 18, 1.6, 0.2, PAL.woodL, PAL.woodM, true);
          for (var b = 0, x = 1.6; x < 18; b++) { var bw = 1.4 + ((b * 7 + s2 * 3) % 4) * 0.35, bh = 7.5 + ((b * 5 + s2) % 4) * 0.7, cc = cols[(b * 3 + s2 * 5) % cols.length];
            if (x + bw > 18.4) break;
            if (b === 4 && s2 % 2) { rr(G, x, y + 10.8 - 1.6, 6, 1.6, 0.2, cols[(b + 2) % cols.length], mix(cols[(b + 2) % cols.length], '#000000', 0.3), true); x += 6.4; continue; }
            rr(G, x, y + 10.8 - bh, bw, bh, 0.25, mix(cc, '#ffffff', 0.15), mix(cc, '#000000', 0.25), false);
            G.rect(x + 0.2, y + 10.8 - bh + 1, bw - 0.4, 0.25, mix(cc, '#f8e8a0', 0.6)); G.rect(x + 0.2, y + 10.8 - 2, bw - 0.4, 0.25, mix(cc, '#f8e8a0', 0.6));
            x += bw + 0.15; } }
        return G;
      },
      desk: function () {
        var G = pg(42, 30);
        rr(G, 11.5, 11.8, 30.5, 2.8, 0.4, PAL.woodLL, PAL.woodL, true); G.rect(12.5, 14.6, 1.6, 15.4, PAL.wood); G.rect(12.5, 14.6, 0.5, 15.4, PAL.woodL);
        rr(G, 30, 14.6, 11.5, 15.4, 0.4, PAL.woodL, PAL.woodM, true); for (var d = 0; d < 3; d++) { G.rect(30.6, 19 + d * 4.8, 10.3, 0.3, PAL.wood); G.rect(34.5, 16.6 + d * 4.8, 3, 0.6, '#d8b060'); }
        rr(G, 21.5, 0, 17, 11, 0.6, '#2a2a32', '#16161a', false); for (var y = 1; y < 9.5; y += 0.25) G.rect(22.5, y, 15, 0.25, mix('#34506c', '#1a2634', (y - 1) / 8.5));
        G.rect(23.5, 2.2, 6, 0.4, '#7aa6d0'); G.rect(23.5, 3.2, 9, 0.3, '#5a86b0'); G.rect(23.5, 4.1, 7, 0.3, '#5a86b0'); G.rect(23.5, 5, 10, 0.3, '#5a86b0');
        G.rect(29, 11, 2.6, 0.8, '#3a3a40'); rr(G, 26.5, 11.3, 7.5, 0.6, 0.2, '#5a5a62', '#3a3a40', false);
        rr(G, 16, 10.6, 8.5, 1.3, 0.3, '#e8e8ec', '#a8a8b0', true); G.ell(18.8, 11.2, 0.6, 0.4, '#5a5a62');
        rr(G, 0, 3.5, 3.4, 12.5, 1.2, '#3a3a42', '#1e1e24', true); rr(G, 0, 14.8, 10.5, 3.2, 1, '#3a3a42', '#1e1e24', true);
        G.rect(4.4, 18, 1.4, 8.5, '#4a4a52'); G.rect(0.8, 26.5, 8.5, 1, '#3a3a40'); G.ell(1.4, 28.6, 0.9, 0.9, '#1a1a1e'); G.ell(8.6, 28.6, 0.9, 0.9, '#1a1a1e'); G.ell(5, 28.6, 0.9, 0.9, '#1a1a1e');
        return G;
      },
cork: function () { var G = pg(26, 18), i; rr(G, 0, 0, 26, 18, 0.6, PAL.woodL, PAL.woodD, true); G.rect(1.25, 1.25, 23.5, 15.5, '#c89a5a');
        G.tex('#c89a5a', function (X, Y) { var n = Math.sin(X * 12.9898 + Y * 78.233) * 43758.5453; n -= Math.floor(n); return n < 0.3 ? '#b08048' : n > 0.85 ? '#dcb070' : null; });
        var notes = [[3, 3, 6, 5, '#fff59d'], [11, 2, 6, 6, '#f4f4f4'], [19, 4, 5, 5, '#9ad0f0'], [4, 10, 7, 5, '#f8b8c8'], [14, 10, 8, 5, '#b8e0a0']];
        for (i = 0; i < notes.length; i++) { var n2 = notes[i]; G.rect(n2[0] + 0.25, n2[1] + 0.25, n2[2], n2[3], 'rgba(0,0,0,0.25)'); G.rect(n2[0], n2[1], n2[2], n2[3], n2[4]); G.rect(n2[0], n2[1] + n2[3] - 0.75, n2[2], 0.75, mix(n2[4], '#000000', 0.12));
          for (var l = 0; l < 3 && 1.5 + l * 1.1 < n2[3] - 0.8; l++) G.rect(n2[0] + 0.75, n2[1] + 1.5 + l * 1.1, n2[2] - 1.5 - (l % 2), 0.25, '#7a7a8a');
          G.ell(n2[0] + n2[2] / 2, n2[1] + 0.4, 0.45, 0.45, [PAL.red, PAL.blue, '#2a8a3a'][i % 3]); }
        return G; },
      plant2: function () { var G = pg(12, 20); for (var y = 13; y < 20; y += 0.25) { var w = 4 - (y - 13) * 0.15; G.rect(6 - w, y, 2 * w, 0.25, mix('#f4f0e6', '#c8c0b0', (y - 13) / 7)); } G.rect(2, 13, 8, 0.5, '#ffffff');
        for (var i = 0; i < 9; i++) { var tx = 1 + i * 1.25, ty = 1.5 + (i % 3) * 2.5; G.line(6, 13, tx, ty, 0.7, i % 2 ? PAL.leaf : PAL.leafD); G.line(6 - 0.1, 13, tx - 0.1, ty, 0.25, PAL.leafL); } return G; },
scope: function () {
        var G = pg(26, 36), m = '#eef2f6', mS = '#a8b0b8';
        G.line(13, 20, 6, 35, 0.9, '#2a2a30'); G.line(13, 20, 20, 35, 0.9, '#2a2a30'); G.line(13, 20, 13, 35, 0.9, '#3a3a40'); G.line(12.8, 20, 5.8, 35, 0.25, '#6a6a72');
        G.line(9.5, 28, 16.5, 28, 0.4, '#3a3a40'); G.rect(5, 35, 2, 1, '#1a1a1e'); G.rect(19, 35, 2, 1, '#1a1a1e');
        rr(G, 10.5, 17.5, 6, 3.5, 0.6, '#4a4a52', '#1e1e24', true); G.ell(13.5, 19, 0.7, 0.7, '#8a8a94');
        G.line(19, 24, 3, 4, 4, mS); G.line(19, 23.6, 3, 3.6, 3, m); G.line(18.6, 23, 2.6, 3, 0.6, '#ffffff');
        G.line(13, 16.6, 10.8, 13.8, 4.4, '#2a2a30'); G.line(9, 11.4, 9.6, 12.2, 4.6, '#2a2a30');
        rr(G, 0.5, 0.5, 5.5, 5.5, 1.2, '#3a3a40', '#1a1a1e', true); G.ell(3.2, 3.2, 1.9, 1.9, '#2a3a5a'); G.ell(2.7, 2.7, 0.8, 0.8, '#8ac0f0'); G.rect(2.2, 2.2, 0.5, 0.5, '#ffffff');
        rr(G, 16.5, 22, 5, 3.5, 0.8, '#3a3a40', '#1a1a1e', true); G.rect(21.2, 22.6, 1.6, 2.2, '#4a4a52');
        G.line(15, 15, 17.5, 12.5, 1.2, '#3a3a40'); G.ell(17.8, 12.2, 1, 1, '#2a2a30'); G.ell(17.6, 12, 0.4, 0.4, '#8ac0f0');
        return G;
      },
easel: function () {
        var G = pg(18, 40); G.line(9, 4, 2, 39, 1.5, PAL.wood); G.line(9, 4, 16, 39, 1.5, PAL.wood); G.line(8.8, 4, 1.8, 39, 0.4, PAL.woodL); G.line(9, 0, 9, 39, 1.6, PAL.woodM); G.line(8.6, 0, 8.6, 39, 0.4, PAL.woodL);
        rr(G, 0, 22, 18, 2, 0.4, PAL.woodL, PAL.woodD, true); G.rect(2, 21.4, 3, 0.6, PAL.blue); G.rect(5.5, 21.6, 2, 0.4, PAL.red);
        G.rect(0.75, 6.25, 16.5, 16, '#d8ccb0'); G.rect(1, 6, 16, 15.5, '#fbf6ea'); G.rect(1, 6, 16, 0.25, '#ffffff'); G.rect(16.5, 6, 0.5, 15.5, '#e0d4bc');
        G.rect(7, 3.5, 4, 2.5, PAL.woodM); G.rect(7, 3.5, 4, 0.5, PAL.woodL); return G;
      },
cushions: function () { var G = pg(34, 9); rr(G, 0, 5, 34, 4, 1, '#b85252', '#7a2e2e', true); for (var x = 1; x < 33; x += 1.5) G.rect(x, 8.75, 0.75, 0.25, '#e8c870');
        [[9, '#efc365', '#d9a441', '#a87420'], [25, '#7ab0ea', '#4f86c6', '#2e5a92']].forEach(function (c) { var cx = c[0]; for (var y = 0.5; y < 8; y += 0.25) { var t = (y - 4) / 4, w = 8 * Math.sqrt(Math.max(0, 1 - t * t)) * (1 - 0.08 * Math.sin((y) * 2)); G.rect(cx - w, y, 2 * w, 0.25, mix(c[1], c[3], (y - 0.5) / 7.5)); }
          G.ell(cx - 2, 2.6, 3.5, 1.2, mix(c[1], '#ffffff', 0.35)); G.ell(cx, 4.4, 0.6, 0.5, c[3]); G.line(cx - 6, 4.4, cx - 1, 4.4, 0.25, c[3]); G.line(cx + 1, 4.4, cx + 6, 4.4, 0.25, c[3]); });
        return G; },
logs: function () { var G = pg(16, 11); for (var r = 0; r < 3; r++) for (var i = 0; i < 3 - r; i++) { var cx = 3 + i * 5 + r * 2.5, cy = 8 - r * 3.5;
          G.ell(cx, cy, 2.6, 2.6, '#5a3a1e'); G.ell(cx - 0.1, cy - 0.1, 2.3, 2.3, '#8a5a32'); G.ell(cx, cy, 1.85, 1.85, '#e0b478'); G.ring(cx, cy, 1.1, 1.3, '#b88a50'); G.ring(cx, cy, 0.4, 0.55, '#a87a42'); G.line(cx, cy, cx + 1.6, cy - 0.9, 0.25, '#8a5a32'); } return G; },
spinbike: function () {
        var G = pg(28, 30); rr(G, 2, 27, 24, 2.5, 1, '#4a4a52', '#1e1e24', true); G.ell(4, 29.4, 1, 0.6, '#111'); G.ell(24, 29.4, 1, 0.6, '#111');
        G.line(8, 27, 12, 14, 2, '#2a2a30'); G.line(7.6, 27, 11.6, 14, 0.4, '#6a6a72'); G.line(20, 27, 18, 8, 2.2, '#2a2a30'); G.line(19.5, 27, 17.5, 8, 0.4, '#6a6a72'); G.line(12, 18, 18, 17, 1.5, '#2a2a30');
        G.ell(19, 20, 5, 5, '#8a2420'); G.ell(18.8, 19.8, 4.6, 4.6, '#c0392b'); G.ring(19, 20, 3, 3.4, '#9a2a22'); G.ell(19, 20, 1.6, 1.6, '#c8ccd2'); G.ell(18.7, 19.7, 0.6, 0.6, '#ffffff'); G.ell(17, 17.8, 1.4, 0.7, '#e86a5a');
        rr(G, 7.5, 10.5, 7.5, 2.4, 1, '#3a3a40', '#121214', true); G.rect(10.5, 12.9, 1.2, 1.5, '#5a5a62');
        G.line(16, 5, 23, 4.5, 1, '#26262b'); G.ell(16, 5.2, 0.8, 0.8, '#1a1a1e'); rr(G, 20.5, 0.8, 4.8, 3.2, 0.5, '#3a4a5a', '#1c2a38', true); G.rect(21.2, 1.4, 3.4, 1.8, '#5aa8e8'); G.rect(21.2, 1.4, 3.4, 0.4, '#a8d8ff'); G.rect(21.6, 2.4, 1.6, 0.3, '#ffffff');
        G.line(16, 24, 22, 24, 0.5, '#888'); return G;
      },
boxes: function () { var G = pg(20, 20);
        function box(x, y, w, h, c) { rr(G, x, y, w, h, 0.3, mix(c, '#ffffff', 0.15), mix(c, '#000000', 0.2), true); G.rect(x + w / 2 - 1, y, 2, h, 'rgba(230,220,190,0.55)'); G.rect(x + w / 2 - 1, y, 0.25, h, 'rgba(0,0,0,0.15)'); G.rect(x, y + 0.75, w, 0.25, mix(c, '#000000', 0.15)); }
        box(0, 8, 12, 12, '#c89a5a'); box(10, 12, 10, 8, '#b88a4a'); box(3, 0, 9, 8, '#d8aa6a');
        G.rect(1.5, 14, 4, 2.5, '#ffffff'); G.rect(2, 14.6, 3, 0.25, '#555'); G.rect(2, 15.3, 2, 0.25, '#555'); G.line(13, 15, 15, 17, 0.4, '#3a2a1a'); G.line(15, 15, 13, 17, 0.4, '#3a2a1a');
        G.rect(4.5, 4.5, 3, 0.5, '#3a2a1a'); G.rect(4.5, 5.5, 2, 0.5, '#3a2a1a'); return G; },
balplants: function () { var G = pg(22, 12); rr(G, 0, 6, 22, 6, 0.5, '#c87a4a', '#7a3a1e', true); G.rect(0, 6, 22, 0.75, '#d8885a'); G.rect(0, 6.75, 22, 0.5, '#4a2a18');
        for (var x = 2; x < 21; x += 4) { var fc = ['#e85a7a', PAL.yelL, '#f2f2f2', '#b87ae8', PAL.orange][x % 5];
          G.line(x + 1, 6.5, x + 1, 2, 0.4, PAL.leafD); G.ell(x - 0.2, 4.2, 1.1, 0.6, PAL.leaf); G.ell(x + 2.2, 3.6, 1.1, 0.6, PAL.leaf); G.ell(x + 2, 3.4, 0.5, 0.25, PAL.leafL);
          for (var q = 0; q < 5; q++) { var a = q / 5 * 6.283; G.ell(x + 1 + Math.cos(a) * 0.9, 1.4 + Math.sin(a) * 0.9, 0.65, 0.65, fc); } G.ell(x + 1, 1.4, 0.45, 0.45, PAL.yel); G.ell(x + 0.7, 0.9, 0.3, 0.3, mix(fc, '#ffffff', 0.5)); }
        return G; },
pots: function () { var G = pg(22, 14); for (var i = 0; i < 3; i++) { var x = i * 8, y, fc = ['#e85a7a', PAL.yelL, '#b87ae8'][i];
          for (y = 9; y < 14; y += 0.25) { var w = 3 - (y - 9) * 0.12; G.rect(x + 3 - w, y, 2 * w, 0.25, mix('#d8784a', '#9a4a2a', (y - 9) / 5)); }
          rr(G, x - 0.3, 8, 6.6, 1.4, 0.3, '#e08a5a', '#a8502e', true); G.rect(x + 0.5, 9.6, 0.5, 3.6, 'rgba(255,255,255,0.18)');
          G.ell(x + 1.5, 6, 1.8, 1.4, PAL.leafD); G.ell(x + 4.2, 5.6, 1.8, 1.4, PAL.leaf); G.ell(x + 3, 4.6, 1.6, 1.4, PAL.leaf); G.ell(x + 2.6, 4.1, 0.7, 0.4, PAL.leafL);
          for (var q = 0; q < 6; q++) { var a = q / 6 * 6.283; G.ell(x + 3 + Math.cos(a) * 1, 2.4 + Math.sin(a) * 1, 0.7, 0.7, fc); } G.ell(x + 3, 2.4, 0.5, 0.5, PAL.yel); }
        return G; },
bin: function () { var G = pg(14, 18), y; for (y = 3.5; y < 16.5; y += 0.25) { var w = 6 - (y - 3.5) * 0.06; G.rect(7 - w, y, 2 * w, 0.25, '#2f7a4a'); }
        G.tex('#2f7a4a', function (X, Y, x) { var t = (x - 1) / 12; return t < 0.15 ? '#4aa068' : t > 0.82 ? '#1e5432' : null; });
        for (var x = 3; x < 12; x += 3) { G.rect(x, 6, 0.75, 9, '#245c38'); G.rect(x + 0.75, 6, 0.25, 9, '#4a9a68'); }
        rr(G, 0, 1, 14, 3, 0.6, '#3a9a5e', '#1e5432', true); rr(G, 5, 0, 4, 1.2, 0.4, '#3a3a40', '#1a1a1e', true);
        G.ell(3.5, 16.5, 1.6, 1.6, '#1a1a1a'); G.ell(3.5, 16.5, 0.6, 0.6, '#6a6a72'); G.ell(10.5, 16.5, 1.6, 1.6, '#1a1a1a'); G.ell(10.5, 16.5, 0.6, 0.6, '#6a6a72');
        G.ell(7, 10, 1.6, 1.6, '#ffffff'); G.line(6.2, 10.6, 7, 9.2, 0.3, '#2f7a4a'); G.line(7, 9.2, 7.8, 10.6, 0.3, '#2f7a4a'); G.line(6.2, 10.6, 7.8, 10.6, 0.3, '#2f7a4a'); return G; },
gnome: function () { var G = pg(9, 14), y; for (y = 0; y < 5.5; y += 0.25) { var w = y * 0.62; G.rect(4.5 - w, y, 2 * w, 0.25, mix('#e84a3a', '#a8261e', y / 5.5)); } G.line(4.4, 0.3, 2.6, 4.6, 0.3, '#ff8a7a');
        G.ell(4.5, 6.8, 2.4, 1.8, '#f2caa8'); G.ell(3.4, 6.6, 0.6, 0.4, '#f8a898'); G.ell(5.6, 6.6, 0.6, 0.4, '#f8a898'); G.ell(4.5, 7.3, 0.7, 0.6, '#e89a80'); G.ell(3.6, 6.1, 0.3, 0.3, PAL.ink); G.ell(5.4, 6.1, 0.3, 0.3, PAL.ink);
        for (y = 7.6; y < 11; y += 0.25) { var w2 = 2.4 - (y - 7.6) * 0.55; G.rect(4.5 - w2, y, 2 * w2, 0.25, y > 10 ? '#d8d8d8' : '#f6f6f6'); }
        rr(G, 1, 9.5, 7, 4.5, 1.2, '#4a7ad8', '#24468a', true); G.rect(1, 11.5, 7, 0.6, '#5a3a1e'); G.rect(4, 11.4, 1, 0.8, '#e8c040'); G.ell(1.2, 10.8, 0.9, 0.9, '#f2caa8'); G.ell(7.8, 10.8, 0.9, 0.9, '#f2caa8'); return G; },
lounger: function () { var G = pg(34, 12), x; G.line(2, 2, 10, 8, 1.6, '#d8dce0'); G.line(10, 8, 33, 8, 1.6, '#d8dce0');
        for (var q = 0; q < 6; q++) { var t = q / 6; G.line(2.6 + t * 6.6, 1.6 + t * 4.9, 3.6 + (q + 1) / 6 * 6.6, 2 + (q + 1) / 6 * 4.9, 1.1, q % 2 ? '#ffffff' : '#5ab8e0'); }
        for (x = 10; x < 32; x += 1.5) G.rect(x, 6.4, 1.5, 1.2, Math.floor((x - 10) / 1.5) % 2 ? '#ffffff' : '#5ab8e0'); G.rect(10, 6.4, 22, 0.3, 'rgba(255,255,255,0.6)'); G.rect(10, 7.4, 22, 0.25, 'rgba(0,40,80,0.25)');
        G.line(11, 8.6, 9.5, 11.6, 0.6, '#a8b0b8'); G.line(30, 8.6, 31.5, 11.6, 0.6, '#a8b0b8'); G.line(11, 8.6, 13, 11.6, 0.6, '#c8ccd2'); G.ell(31.5, 11.4, 0.7, 0.6, '#3a3a40');
        rr(G, 1.5, 0, 6, 2.6, 1, '#ffffff', '#c8d8e8', true); return G; }
    };
    /* id, sanat, kat, x, lift, ad */
    var PROP_DEF = [
      ['lamp', 'lamp', 0, 132, 0, 'Lambader'], ['armchair', 'armchair', 0, 150, 0, 'Koltuk'], ['plant1', 'plant1', 0, 172, 0, 'Saksı'],
      ['sofa', 'sofa', 0, 206, 0, 'Kanepe'], ['tvset', 'tvset', 0, 248, 0, 'Televizyon'], ['picture', 'picture', 0, 206, 34, 'Tablo'], ['clock', 'clock', 0, 146, 46, 'Saat'],
      ['table', 'table', 0, 287, 0, 'Yemek masası'], ['fridge', 'fridge', 0, 326, 0, 'Buzdolabı'], ['coffee', 'coffee', 0, 362, 18, 'Kahve makinesi'], ['stove', 'stove', 0, 380, 0, 'Fırın'],
      ['mat', 'mat', 1, 164, 0, 'Yoga minderi'], ['nstand1', 'nstand', 1, 196, 0, 'Komodin'], ['bed', 'bed', 1, 230, 0, 'Yatak'], ['nstand2', 'nstand', 1, 266, 0, 'Komodin'],
      ['books', 'books', 1, 282, 0, 'Kitaplık'], ['desk', 'desk', 1, 318, 0, 'Çalışma masası'], ['cork', 'cork', 1, 366, 26, 'Pano'], ['plant2', 'plant2', 1, 388, 0, 'Saksı'],
      ['scope', 'scope', 2, 150, 0, 'Teleskop'], ['easel', 'easel', 2, 204, 0, 'Şövale'], ['cushions', 'cushions', 2, 258, 0, 'Minderler'], ['logs', 'logs', 2, 326, 0, 'Odunlar'],
      ['spinbike', 'spinbike', 2, 352, 0, 'Kondisyon bisikleti'], ['boxes', 'boxes', 2, 380, 0, 'Kutular'],
      ['balplants', 'balplants', 4, 92, 0, 'Balkon çiçekleri'],
      ['pots', 'pots', 3, 248, 0, 'Saksılar'], ['bin', 'bin', 3, 392, 0, 'Çöp kutusu'], ['gnome', 'gnome', 3, 128, 0, 'Bahçe cücesi'], ['lounger', 'lounger', 3, 262, 0, 'Şezlong']
    ];
    var PROPS = [], PROPI = {};
    /* malzeme dokusu: ahşap damarı, kumaşa hafif örgü */
    var WOODS = null;
    function propTex(G) {
      if (!WOODS) { WOODS = {}; [PAL.wood, PAL.woodM, PAL.woodL, PAL.woodLL, PAL.woodD].forEach(function (c) { WOODS[c] = 1; }); }
      for (var Y = 0; Y < G.H; Y++) for (var X = 0; X < G.W; X++) {
        var c = G.c[Y * G.W + X]; if (!c || c.charAt(0) !== '#') continue;
        if (WOODS[c]) { var v = Math.sin(Y * 0.9 + Math.sin(X * 0.07 + Y * 0.05) * 3); if (v > 0.82) G.c[Y * G.W + X] = mix(c, '#000000', 0.12); else if (v < -0.9) G.c[Y * G.W + X] = mix(c, '#ffffff', 0.08); }
        else { var r = rand01(X * 5.31 + Y * 9.77); if (r < 0.08) G.c[Y * G.W + X] = mix(c, '#000000', 0.06); else if (r > 0.94) G.c[Y * G.W + X] = mix(c, '#ffffff', 0.06); }
      }
    }
    function propSprite(art) {
      return cached('prop' + art, function () { var G = ART[art](); propTex(G); G.shadeEdges(true); G.outline(); return { c: G.toCanvas(false), w: G.w, h: G.h }; });
    }
    function loadProps() {
      var saved = {};
      try { saved = JSON.parse(localStorage.getItem('saatEsya') || '{}') || {}; } catch (e) { saved = {}; }
      PROPS = []; PROPI = {};
      for (var i = 0; i < PROP_DEF.length; i++) {
        var d = PROP_DEF[i], p = { id: d[0], art: d[1], f: d[2], x: d[3], lift: d[4], name: d[5], f0: d[2], x0: d[3] };
        if (saved[p.id] && saved[p.id].length === 2) { p.f = saved[p.id][0]; p.x = saved[p.id][1]; }
        PROPS.push(p); PROPI[p.id] = p;
      }
    }
    function saveProps() {
      var o = {};
      for (var i = 0; i < PROPS.length; i++) { var p = PROPS[i]; if (p.f !== p.f0 || p.x !== p.x0) o[p.id] = [p.f, p.x]; }
      try { localStorage.setItem('saatEsya', JSON.stringify(o)); } catch (e) {}
    }
    function resetProps() { try { localStorage.removeItem('saatEsya'); } catch (e) {} loadProps(); }
    /* Eşyanın sol-üst köşesi (sahne koordinatı) */
    function propBox(p) {
      var s = propSprite(p.art), fy = p.held ? p.hy + Math.round(s.h / 2) : FY[p.f] - p.lift;
      var x = p.held ? p.hx : p.x;
      return { x: Math.round(x - s.w / 2), y: fy - s.h, w: s.w, h: s.h };
    }
    function drawProp(p) {
      var s = propSprite(p.art), b = propBox(p);
      if (!p.held && p.lift < 24) { var fy = b.y + b.h; D.fillStyle = 'rgba(20,12,24,0.16)'; D.fillRect(X(b.x + 1.5), Y(fy - 1), b.w + 1, 1.5); D.fillStyle = 'rgba(20,12,24,0.14)'; D.fillRect(X(b.x + 3), Y(fy - 1.5), b.w - 2, 0.5); }
      blit(s.c, X(b.x), Y(b.y));
    }
    /* Bir aktivitenin yeri bir eşyaya bağlı: [kat, x, yön] */
    function atProp(id, dx, dir) { var p = PROPI[id]; return [p.f, Math.max(LIM[p.f][0], Math.min(LIM[p.f][1], p.x + dx)), dir]; }
