    /* =================== EŞYALAR (hepsi taşınabilir) ===================
       Her eşya: kat (f), yatay merkez (x), zeminden yükseklik (lift, duvar eşyaları için),
       koddan çizilmiş sprite (dış çizgili). Konumlar localStorage 'saatEsya' içinde saklanır.
       Katlar: 0 zemin, 1 üst kat, 2 çatı katı, 3 bahçe, 4 balkon */
    var FY = [FLOOR.g, FLOOR.u, FLOOR.a, FLOOR.yard, FLOOR.u];
    var LIM = [[128, 396], [128, 396], [138, 392], [4, 500], [78, 118]];
    function pg(w, h) { return new Grid(w, h); }

    var ART = {
      lamp: function () { var G = pg(10, 36); G.rect(4, 8, 2, 26, '#3a3a40'); G.rect(2, 33, 6, 2, '#3a3a40'); G.rect(1, 1, 8, 7, '#f2e2b0'); G.rect(1, 1, 8, 1, '#fff4d0'); G.rect(1, 7, 8, 1, '#d8c48a'); G.rect(0, 3, 1, 4, '#e8d49a'); G.rect(9, 3, 1, 4, '#c8b47a'); return G; },
      armchair: function () {
        var G = pg(24, 21), c = '#a8442e', cS = '#863424', cL = '#c45a3e';
        G.rect(3, 0, 18, 12, c); G.rect(3, 0, 18, 2, cL); G.rect(5, 3, 14, 8, cS);
        G.rect(0, 6, 5, 11, c); G.rect(19, 6, 5, 11, c); G.rect(0, 6, 5, 1, cL); G.rect(19, 6, 5, 1, cL);
        G.rect(4, 11, 16, 6, cL); G.rect(4, 11, 16, 1, '#d87458'); G.rect(4, 16, 16, 1, cS);
        G.rect(1, 17, 2, 3, PAL.woodD); G.rect(21, 17, 2, 3, PAL.woodD);
        G.rect(9, 7, 6, 4, PAL.yel); G.rect(9, 7, 6, 1, PAL.yelL); return G;
      },
      plant1: function () {
        var G = pg(18, 28); G.rect(5, 20, 8, 8, '#c0623a'); G.rect(5, 20, 8, 2, '#d8784a'); G.rect(12, 22, 1, 6, '#9a4a2a');
        var L = [[8, 4, 5, 3], [3, 8, 5, 3], [11, 9, 6, 3], [5, 13, 6, 3], [10, 15, 5, 3], [2, 15, 4, 2]];
        for (var i = 0; i < L.length; i++) { G.ell(L[i][0] + L[i][2] / 2, L[i][1] + L[i][3] / 2, L[i][2] / 2 + 1, L[i][3] / 2 + 1, PAL.leaf); G.put(L[i][0] + 1, L[i][1] + 1, PAL.leafLL); }
        G.line(9, 20, 9, 5, 1, PAL.leafD); G.line(9, 18, 4, 10, 1, PAL.leafD); G.line(9, 18, 14, 11, 1, PAL.leafD); return G;
      },
      sofa: function () {
        var G = pg(50, 20), c = '#5e8a5a', cS = '#486e46', cL = '#76a470';
        G.rect(4, 0, 42, 10, c); G.rect(4, 0, 42, 2, cL); G.rect(25, 1, 1, 9, cS);
        G.rect(0, 5, 6, 12, c); G.rect(44, 5, 6, 12, c); G.rect(0, 5, 6, 1, cL); G.rect(44, 5, 6, 1, cL);
        G.rect(5, 10, 40, 7, cL); G.rect(5, 10, 40, 1, '#8ebc86'); G.rect(25, 10, 1, 7, cS); G.rect(5, 16, 40, 1, cS);
        G.rect(1, 17, 2, 3, PAL.woodD); G.rect(47, 17, 2, 3, PAL.woodD);
        G.rect(8, 4, 7, 6, PAL.yel); G.rect(8, 4, 7, 1, PAL.yelL); G.rect(35, 4, 7, 6, '#e07a98'); G.rect(35, 4, 7, 1, '#f09ab4'); return G;
      },
      tvset: function () {
        var G = pg(28, 30); G.rect(1, 18, 26, 12, PAL.woodM); G.rect(1, 18, 26, 1, PAL.woodLL); G.rect(13, 19, 1, 11, PAL.wood); G.rect(5, 23, 4, 1, PAL.woodD); G.rect(18, 23, 4, 1, PAL.woodD);
        G.rect(2, 1, 24, 15, '#1e1e24'); G.rect(3, 2, 22, 12, '#2c3e50'); G.rect(4, 3, 3, 1, '#4a6a8a'); G.rect(12, 16, 4, 2, '#1e1e24');
        G.rect(22, 15, 2, 1, PAL.red); return G;
      },
      table: function () {
        var G = pg(46, 22), w = PAL.woodM;
        G.rect(10, 6, 26, 3, w); G.rect(10, 6, 26, 1, PAL.woodLL); G.rect(12, 9, 2, 13, PAL.wood); G.rect(32, 9, 2, 13, PAL.wood);
        G.rect(0, 0, 3, 22, PAL.wood); G.rect(0, 11, 9, 3, w); G.rect(1, 14, 2, 8, PAL.woodD); G.rect(7, 14, 2, 8, PAL.woodD); G.rect(0, 0, 3, 1, PAL.woodL);
        G.rect(43, 0, 3, 22, PAL.wood); G.rect(37, 11, 9, 3, w); G.rect(43, 14, 2, 8, PAL.woodD); G.rect(37, 14, 2, 8, PAL.woodD); G.rect(43, 0, 3, 1, PAL.woodL);
        G.rect(20, 2, 5, 4, '#f4f4f4'); G.rect(21, 0, 3, 2, PAL.leafL); G.put(20, 1, '#e85a7a'); return G;
      },
      fridge: function () {
        var G = pg(16, 42); G.rect(0, 0, 16, 42, '#e4e8ec'); G.rect(0, 0, 16, 1, '#ffffff'); G.rect(0, 14, 16, 1, '#b8c0c8'); G.rect(14, 1, 1, 41, '#c8d0d8');
        G.rect(2, 4, 1, 8, PAL.metalD); G.rect(2, 17, 1, 10, PAL.metalD); G.rect(5, 19, 3, 3, PAL.yel); G.rect(9, 22, 3, 2, PAL.red); G.rect(6, 6, 4, 3, '#7ab8e8'); return G;
      },
      coffee: function () {
        var G = pg(10, 11); G.rect(1, 0, 8, 11, '#3a3a42'); G.rect(1, 0, 8, 1, '#5a5a64'); G.rect(3, 3, 4, 3, '#1c1c22'); G.rect(2, 9, 6, 1, '#5a5a64'); G.rect(4, 7, 2, 2, '#f4f4f4'); G.put(7, 1, PAL.redL); return G;
      },
      stove: function () {
        var G = pg(18, 19); G.rect(0, 2, 18, 17, '#d8dce0'); G.rect(0, 2, 18, 1, '#f4f6f8'); G.rect(0, 0, 18, 2, '#2a2a30');
        G.rect(2, 7, 14, 9, '#2a2a30'); G.rect(3, 8, 12, 7, '#4a3a30'); G.rect(3, 8, 12, 1, '#6a5a4a'); G.rect(4, 4, 10, 1, PAL.metalD);
        G.put(3, 3, '#2a2a30'); G.put(6, 3, '#2a2a30'); G.put(11, 3, '#2a2a30'); G.put(14, 3, '#2a2a30'); return G;
      },
      clock: function () { var G = pg(11, 11); G.ell(5.5, 5.5, 5.5, 5.5, PAL.woodM); G.ell(5.5, 5.5, 4.3, 4.3, '#f8f4e8'); G.rect(5, 2, 1, 4, PAL.ink); G.rect(5, 5, 3, 1, PAL.ink); return G; },
      picture: function () { var G = pg(26, 16); G.rect(0, 0, 26, 16, PAL.woodD); G.rect(1, 1, 24, 14, '#8ec8ea'); G.rect(1, 9, 24, 6, '#5a9a54'); G.ell(8, 10, 6, 3, '#4a8a46'); G.rect(17, 4, 3, 3, PAL.yelL); G.rect(13, 7, 2, 4, PAL.pineD); G.rect(12, 6, 4, 3, PAL.pine); return G; },
      mat: function () { var G = pg(30, 9); G.rect(0, 6, 24, 2, '#8a5ab8'); G.rect(0, 6, 24, 1, '#a87ad8'); G.rect(25, 3, 5, 5, '#3a3a40'); G.rect(26, 0, 1, 3, '#55555c'); G.rect(28, 0, 1, 3, '#55555c'); G.rect(25, 0, 5, 1, '#26262b'); return G; },
      bed: function () {
        var G = pg(58, 26), w = PAL.woodM;
        G.rect(1, 0, 56, 12, PAL.wood); G.rect(1, 0, 56, 2, PAL.woodL); for (var x = 5; x < 56; x += 6) G.rect(x, 3, 3, 8, w);
        G.rect(3, 9, 24, 5, '#f8f4ec'); G.rect(31, 9, 24, 5, '#f8f4ec'); G.rect(3, 13, 24, 1, '#d8d0c4'); G.rect(31, 13, 24, 1, '#d8d0c4');
        G.rect(1, 14, 56, 9, '#e86a5a'); G.rect(1, 14, 56, 1, '#f48a7a'); G.rect(1, 22, 56, 1, '#c04a3a');
        for (x = 4; x < 56; x += 8) G.rect(x, 17, 4, 1, '#f8a090');
        G.rect(0, 12, 2, 14, PAL.woodD); G.rect(56, 12, 2, 14, PAL.woodD); G.rect(2, 23, 54, 3, PAL.wood); return G;
      },
      bedFront: function () { var G = pg(58, 10); G.rect(1, 0, 56, 9, '#e86a5a'); G.rect(1, 0, 56, 1, '#f48a7a'); G.rect(1, 8, 56, 1, '#c04a3a'); for (var x = 4; x < 56; x += 8) G.rect(x, 3, 4, 1, '#f8a090'); G.rect(0, 0, 2, 10, PAL.woodD); G.rect(56, 0, 2, 10, PAL.woodD); return G; },
      nstand: function () { var G = pg(12, 20); G.rect(0, 10, 12, 10, PAL.woodM); G.rect(0, 10, 12, 1, PAL.woodLL); G.rect(1, 14, 10, 1, PAL.wood); G.rect(5, 12, 2, 1, PAL.yel); G.rect(5, 4, 2, 6, '#c8a040'); G.rect(2, 0, 8, 5, '#f2e2b0'); G.rect(2, 0, 8, 1, '#fff4d0'); return G; },
      books: function () {
        var G = pg(20, 54); G.rect(0, 0, 20, 54, PAL.wood); G.rect(1, 1, 18, 52, PAL.woodD); G.rect(0, 0, 20, 1, PAL.woodL);
        var cols = [PAL.red, PAL.blue, PAL.yel, '#3e9a5a', PAL.purple, '#e8e4d8', PAL.orange, PAL.teal];
        for (var s = 0; s < 4; s++) { var y = 2 + s * 13; G.rect(1, y + 11, 18, 2, PAL.woodM); for (var b = 0, x = 2; x < 18; b++) { var bw = 2 + (b + s) % 2, bh = 8 + (b * 3 + s) % 3; G.rect(x, y + 11 - bh, bw, bh, cols[(b * 3 + s * 5) % cols.length]); x += bw; if (b === 3 && s % 2) x += 2; } }
        return G;
      },
      desk: function () {
        var G = pg(42, 30);
        G.rect(12, 12, 30, 3, PAL.woodL); G.rect(12, 12, 30, 1, PAL.woodLL); G.rect(13, 15, 2, 15, PAL.wood); G.rect(30, 15, 11, 15, PAL.woodM); G.rect(31, 19, 9, 1, PAL.wood); G.rect(31, 24, 9, 1, PAL.wood); G.rect(35, 17, 2, 1, PAL.yel);
        G.rect(22, 0, 16, 11, '#1e1e24'); G.rect(23, 1, 14, 8, '#2c3e50'); G.rect(29, 11, 3, 1, '#3a3a40'); G.rect(17, 10, 8, 2, '#3a3a40');
        G.rect(0, 4, 3, 12, '#2a2a30'); G.rect(0, 15, 10, 3, '#2a2a30'); G.rect(4, 18, 2, 9, '#3a3a40'); G.rect(1, 27, 8, 2, '#3a3a40'); G.put(1, 29, '#1a1a1e'); G.put(8, 29, '#1a1a1e');
        return G;
      },
      cork: function () { var G = pg(26, 18); G.rect(0, 0, 26, 18, PAL.woodD); G.rect(1, 1, 24, 16, '#c89a5a'); G.rect(3, 3, 6, 5, '#fff59d'); G.rect(11, 2, 6, 6, '#f4f4f4'); G.rect(19, 4, 5, 5, '#9ad0f0'); G.rect(4, 10, 7, 5, '#f8b8c8'); G.rect(14, 10, 8, 5, '#b8e0a0'); G.put(5, 3, PAL.red); G.put(13, 2, PAL.blue); G.put(21, 4, PAL.red); return G; },
      plant2: function () { var G = pg(12, 20); G.rect(2, 13, 8, 7, '#e8e4d8'); G.rect(2, 13, 8, 1, '#ffffff'); for (var i = 0; i < 6; i++) G.line(6, 13, 1 + i * 2, 2 + (i % 2) * 4, 1, i % 2 ? PAL.leaf : PAL.leafL); return G; },
      scope: function () {
        var G = pg(26, 36), m = '#e8ecf0', mS = '#a8b0b8';
        G.line(13, 20, 6, 35, 1, '#3a3a40'); G.line(13, 20, 20, 35, 1, '#3a3a40'); G.line(13, 20, 13, 35, 1, '#3a3a40');
        G.rect(11, 18, 5, 3, '#3a3a40');
        G.line(19, 24, 3, 4, 4, m); G.line(19, 25, 3, 5, 1, mS); G.rect(1, 1, 5, 5, '#2a2a30'); G.put(2, 2, PAL.glassL);
        G.rect(17, 22, 4, 3, '#2a2a30'); G.line(12, 14, 9, 10, 2, '#3a3a40'); return G;
      },
      easel: function () {
        var G = pg(18, 40); G.line(9, 0, 9, 39, 2, PAL.woodM); G.line(9, 4, 2, 39, 2, PAL.wood); G.line(9, 4, 16, 39, 2, PAL.wood);
        G.rect(0, 22, 18, 2, PAL.woodM); G.rect(1, 6, 16, 16, '#f7f0e0'); G.rect(1, 21, 16, 1, '#d8ccb0'); return G;
      },
      cushions: function () { var G = pg(34, 9); G.rect(0, 5, 34, 4, '#9a3f3f'); G.rect(0, 5, 34, 1, '#b85252'); G.ell(9, 4, 8, 4, '#d9a441'); G.rect(3, 1, 8, 1, '#efc365'); G.ell(25, 4, 8, 4, '#4f86c6'); G.rect(20, 1, 8, 1, '#6fa4e0'); return G; },
      logs: function () { var G = pg(16, 11); for (var r = 0; r < 3; r++) for (var i = 0; i < 3 - r; i++) { var cx = 3 + i * 5 + r * 2.5, cy = 8 - r * 3.5; G.ell(cx, cy, 2.6, 2.6, '#8a5a32'); G.ell(cx, cy, 1.4, 1.4, '#d8a868'); } return G; },
      spinbike: function () {
        var G = pg(28, 30); G.rect(2, 27, 24, 3, '#3a3a40'); G.line(8, 27, 12, 14, 2, '#3a3a40'); G.line(20, 27, 18, 8, 2, '#3a3a40');
        G.ell(19, 20, 5, 5, '#c0392b'); G.ell(19, 20, 2, 2, '#5a2420'); G.rect(8, 11, 7, 2, '#26262b'); G.rect(16, 4, 7, 2, '#26262b'); G.rect(21, 1, 4, 3, '#2c3e50'); G.put(22, 2, '#7ab8e8'); return G;
      },
      boxes: function () { var G = pg(20, 20); G.rect(0, 8, 12, 12, '#c89a5a'); G.rect(0, 8, 12, 1, '#e0b878'); G.rect(5, 8, 2, 12, '#a87a3a'); G.rect(10, 12, 10, 8, '#b88a4a'); G.rect(10, 12, 10, 1, '#d8a868'); G.rect(3, 0, 9, 8, '#d8aa6a'); G.rect(3, 0, 9, 1, '#f0c888'); G.rect(6, 3, 3, 1, PAL.ink); return G; },
      balplants: function () { var G = pg(22, 12); G.rect(0, 6, 22, 6, '#a8603a'); G.rect(0, 6, 22, 1, '#c87a4a'); for (var x = 2; x < 21; x += 4) { G.rect(x, 2, 2, 4, PAL.leaf); G.rect(x - 1, 0, 3, 2, ['#e85a7a', PAL.yelL, '#f2f2f2', '#b87ae8', PAL.orange][x % 5]); } return G; },
      pots: function () { var G = pg(22, 14); for (var i = 0; i < 3; i++) { var x = i * 8; G.rect(x, 8, 6, 6, '#c0623a'); G.rect(x, 8, 6, 1, '#d8784a'); G.ell(x + 3, 5, 3, 3, PAL.leaf); G.rect(x + 2, 2, 2, 2, ['#e85a7a', PAL.yelL, '#b87ae8'][i]); } return G; },
      bin: function () { var G = pg(14, 18); G.rect(1, 3, 12, 15, '#2f7a4a'); G.rect(1, 3, 12, 1, '#3f9a5e'); G.rect(3, 6, 1, 9, '#256238'); G.rect(6, 6, 1, 9, '#256238'); G.rect(9, 6, 1, 9, '#256238'); G.rect(0, 1, 14, 3, '#245c38'); G.rect(0, 1, 14, 1, '#3a8a5a'); G.rect(2, 16, 3, 2, '#222222'); G.rect(9, 16, 3, 2, '#222222'); return G; },
      gnome: function () { var G = pg(9, 14); G.line(4, 0, 1, 5, 1, PAL.red); G.line(4, 0, 7, 5, 1, PAL.red); G.rect(1, 4, 7, 2, PAL.red); G.rect(2, 6, 5, 3, '#f0c8a8'); G.rect(2, 8, 5, 3, '#f4f4f4'); G.rect(1, 10, 7, 4, PAL.blue); G.put(3, 7, PAL.ink); G.put(5, 7, PAL.ink); return G; },
      lounger: function () { var G = pg(34, 12); G.line(2, 2, 10, 8, 2, '#f4f4f4'); G.rect(9, 7, 24, 2, '#f4f4f4'); G.rect(10, 6, 22, 1, '#5ab8e0'); G.line(3, 1, 9, 6, 1, '#5ab8e0'); G.rect(11, 9, 1, 3, PAL.metal); G.rect(30, 9, 1, 3, PAL.metal); return G; }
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
    function propSprite(art) {
      return cached('prop' + art, function () { var G = ART[art](); G.shadeEdges(true); G.outline(); return { c: G.toCanvas(false), w: G.w, h: G.h }; });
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
