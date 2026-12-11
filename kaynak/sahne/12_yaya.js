    /* =================== YOLDAN GEÇENLER: parametrik insan üreticisi ===================
       Hepsi Okan/Filiz ile aynı ölçek ve stilde, yandan (sağa bakan) çizilir; sola giderken aynalanır.
       spec: { age: 'a'|'c'|'o', fem, skin:[c,cS], hair:{st, c:[h,hL,hD]}, hat, top:{t,c}, bot:{t,c}, shoe, boot,
               scarf, bag, extra: null|'stroller'|'dog'|'cane'|'umbrella'|'run'|'phone' }  */
    var SKINS = [['#f4d2b8', '#dcb498'], ['#f0be98', '#d29a74'], ['#e0a47c', '#c08660'], ['#c98a60', '#a86e48'], ['#a06a46', '#83532f'], ['#7a4a2c', '#5e3820']];
    var HAIRS = [['#2a1a10', '#4a3020', '#1a0f08'], ['#4a2c18', '#6e4428', '#33200f'], ['#6b3e22', '#93603a', '#4a2814'], ['#a8783c', '#c99a58', '#7e5628'],
      ['#d8b060', '#f0d088', '#b08838'], ['#8a3a1a', '#b8582a', '#5a2410'], ['#151518', '#33333a', '#08080a']];
    var GRAYH = [['#9a9a9e', '#c4c4c8', '#6e6e74'], ['#d8d8da', '#f2f2f2', '#a8a8ae']];
    var C_TEE = ['#e8e4d8', '#c93a32', '#3a7bd5', '#f2c040', '#3e9a5a', '#e07a98', '#8a5ab8', '#2f9e94', '#f08a3a', '#9ad06a', '#5ac8e8'];
    var C_SWEAT = ['#3f72b9', '#b85c6e', '#2f6a46', '#7a5a3a', '#5a5a66', '#a8443a', '#d8b048', '#4a3a6a', '#c87a3a', '#6a8a4a'];
    var C_JACKET = ['#2f4a3a', '#3a3a44', '#6a4a30', '#2a3a5a', '#7a2a2a', '#4a5a2a', '#5a6a7a', '#8a6a3a'];
    var C_TRENCH = ['#c8a878', '#b89a6a', '#8a7058', '#5a5a62', '#3a4a5a', '#7a4a3a'];
    var C_PUFF = ['#2a3a6a', '#2f5a3a', '#1e1e24', '#7a2a2a', '#3a6ab8', '#5a2a5a', '#c8a040', '#3a4a4a'];
    var C_PANTS = [['#3b4a6b', '#2c3852'], ['#5a8cbf', '#44709d'], ['#4a4a50', '#36363c'], ['#6b5a40', '#544630'], ['#2f2f36', '#202026'], ['#7a8a5a', '#5e6c44'], ['#8a6a4a', '#6c5238']];
    var C_SKIRT = ['#c93a32', '#3a6fb8', '#e07a98', '#2f2f36', '#8a5ab8', '#d8a040', '#4a8a5a'];
    var C_SHOE = ['#2a2a2e', '#5a3a22', '#e8e8e8', '#8a2a2a', '#3a4a6a', '#c8a070'];
    var C_HAT = ['#c93a32', '#2a4a8a', '#2f6a46', '#e8e0d0', '#5a3a6a', '#d8a040', '#1e1e24'];
    var C_BAG = ['#6a4028', '#2a2a30', '#8a2a3a', '#3a5a8a', '#c88a4a', '#4a6a3a'];

    /* İskelet ölçüleri: yetişkin / çocuk / yaşlı */
    function skel(age) {
      if (age === 'c') return { hx: 20, hy: 26, rx: 4.5, ry: 5.7, sy: 32, hip: 42, gy: 51, L1: 4.6, L2: 4.6, S: 3.5, lift: 2, tx: 17, tw: 6, shX: 19, shY: 34, eY: 38, hY: 41, armD: 3 };
      if (age === 'o') return { hx: 22, hy: 15, rx: 5, ry: 6.5, sy: 22, hip: 38, gy: 51, L1: 7, L2: 7, S: 3.4, lift: 2, tx: 16, tw: 8, shX: 20, shY: 24, eY: 30, hY: 34, armD: 2.5, stoop: 1 };
      return { hx: 20, hy: 13, rx: 5.1, ry: 6.6, sy: 21, hip: 38, gy: 51, L1: 7, L2: 7, S: 5, lift: 3, tx: 16, tw: 8, shX: 19, shY: 23, eY: 29, hY: 33, armD: 4.5 };
    }
    function pedPal(sp) {
      return { skin: sp.skin[0], skinS: sp.skin[1], eye: '#2a1a14', mouth: mix(sp.skin[1], '#a03030', 0.45), blush: mix(sp.skin[0], '#ff8080', 0.28),
        hair: sp.hair.c[0], hairL: sp.hair.c[1], hairD: sp.hair.c[2], fem: sp.fem, old: sp.age === 'o' };
    }
    /* Baş (yandan) */
    function pedHead(G, p, sk, eyes) {
      var hx = sk.hx, hy = sk.hy, rx = sk.rx, ry = sk.ry;
      G.rect(hx - 1.8, hy + ry * 0.55, 3.6, 4, p.skinS); G.rect(hx - 1.8, hy + ry * 0.55, 3.6, 1, mix(p.skinS, '#000000', 0.12));
      G.ell(hx, hy, rx, ry, p.skinS);
      G.ell(hx + 0.3, hy - 0.4, rx - 0.45, ry - 0.45, p.skin);
      G.ell(hx + 1.8, hy - 2, 1.6, 1.2, mix(p.skin, '#ffffff', 0.18));
      G.ell(hx + rx - 0.1, hy + 0.9, 0.95, 0.85, p.skin); G.rect(hx + rx - 0.4, hy + 0.4, 0.5, 0.5, mix(p.skin, '#ffffff', 0.3)); G.rect(hx + rx - 0.6, hy + 1.6, 0.75, 0.25, p.skinS);
      G.line(hx + rx - 0.6, hy + 2.3, hx + 1.5, hy + ry - 0.6, 0.25, mix(p.skin, p.skinS, 0.5));
      G.ell(hx - 1.3, hy + 0.6, 1.1, 1.5, p.skinS); G.ell(hx - 1.15, hy + 0.6, 0.55, 0.9, mix(p.skinS, '#000000', 0.15));
      G.ell(hx + 1.4, hy + 1.8, 1, 0.6, p.blush);
      if (eyes === 'down') G.line(hx + 2.1, hy + 0.3, hx + 3.3, hy + 0.4, 0.3, p.eye);
      else { G.ell(hx + 2.7, hy, 0.75, 0.62, '#fbf6f0'); G.ell(hx + 3, hy + 0.05, 0.4, 0.55, p.eye); G.rect(hx + 2.85, hy - 0.35, 0.25, 0.25, '#ffffff');
        G.line(hx + 2, hy - 0.6, hx + 3.5, hy - 0.65, 0.3, mix(p.eye, p.skinS, 0.3)); if (p.fem) G.line(hx + 3.4, hy - 0.6, hx + 3.8, hy - 0.95, 0.2, p.eye); }
      G.line(hx + 1.7, hy - 1.7, hx + 3.6, hy - 1.75, 0.45, p.hairD);
      if (p.old) { G.line(hx + 3.5, hy + 0.5, hx + 3.9, hy + 0.9, 0.2, p.skinS); G.line(hx + 1.5, hy + 2.6, hx + 2.3, hy + 3.1, 0.2, p.skinS); }
      G.line(hx + 2.6, hy + 2.95, hx + rx - 0.4, hy + 2.8, 0.35, p.mouth); G.rect(hx + 2.9, hy + 3.3, 0.75, 0.25, mix(p.mouth, p.skin, 0.5));
    }
    /* Saç: arka kısım (vücudun arkasında kalan uzun saç) */
    function pedHairBack(G, p, sk, st, f) {
      var hx = sk.hx, hy = sk.hy, y;
      if (st === 'long') for (y = hy - 3; y <= hy + 15; y++) G.rect(hx - 7 + Math.round(Math.sin(y * 0.6) * 0.7), y, 5 - (y > hy + 12 ? 1 : 0), 1, p.hairD);
      if (st === 'pony') { var sw = (f % 4 < 2) ? 0 : -1; G.rect(hx - 8 + sw, hy - 4, 3, 3, p.hair); G.rect(hx - 9 + sw, hy - 1, 3, 7, p.hair); G.put(hx - 8 + sw, hy + 1, p.hairL); }
    }
    /* Saç: ön kısım */
    function pedHair(G, p, sk, st) {
      var hx = sk.hx, hy = sk.hy, rx = sk.rx, ry = sk.ry, c = p.hair, L = p.hairL;
      if (st === 'bald') { G.rect(hx - Math.round(rx), hy - 2, 3, 5, c); G.put(hx - Math.round(rx) + 1, hy - 3, c); return; }
      var big = st === 'curly' ? 1.6 : 1.1;
      G.ell(hx - 0.5, hy - 3, rx + big, ry * 0.75 + (st === 'curly' ? 1 : 0), c, hy - 3);
      var back = st === 'short' || st === 'messy' ? 2 : st === 'bun' || st === 'pony' ? 3 : st === 'curly' ? 4 : 6;
      G.rect(hx - Math.round(rx) - 1, hy - 3, Math.round(rx), back + 3, c);
      if (st === 'bob' || st === 'long') { G.rect(hx - Math.round(rx) - 1, hy - 3, Math.round(rx) + 1, 10, c); G.rect(hx + 1, hy - 3, 3, 1, c); G.put(hx + 3, hy - 2, c); }
      if (st === 'messy') { G.put(hx - 3, hy - Math.round(ry) - 2, c); G.put(hx, hy - Math.round(ry) - 2, c); G.put(hx + 3, hy - Math.round(ry) - 1, c); G.put(hx + 4, hy - 3, c); G.put(hx + 5, hy - 3, c); }
      if (st === 'curly') for (var i = -5; i <= 4; i += 2) G.put(hx + i, hy - Math.round(ry) - 1, (i % 4 === 0) ? L : c);
      if (st === 'bun') { G.ell(hx - 4, hy - Math.round(ry) - 1, 2.6, 2.4, c); G.put(hx - 5, hy - Math.round(ry) - 2, L); }
      G.rect(hx - 3, hy - Math.round(ry * 0.75) - 2, 3, 1, L); G.put(hx - Math.round(rx), hy - 2, L);
      G.rect(hx - 2, hy, 2, 2, p.skinS);
    }
    function pedHat(G, sk, hat, col) {
      var hx = sk.hx, hy = sk.hy, rx = sk.rx, ry = sk.ry, top = hy - Math.round(ry) - 1;
      if (hat === 'cap') { G.ell(hx - 0.5, hy - 3, rx + 1.2, ry * 0.75, col, hy - 4); G.rect(hx + 1, hy - 4, 7, 1, shadeHex(col, -0.25)); G.put(hx - 1, top + 1, shadeHex(col, 0.3)); }
      if (hat === 'sun') { G.ell(hx - 0.5, hy - 4, rx + 0.6, ry * 0.7, '#e2c27a', hy - 4); G.rect(hx - 10, hy - 4, 20, 1, '#cfa95c'); G.rect(hx - 8, hy - 3, 16, 1, '#b8924a'); G.rect(hx - 5, hy - 5, 10, 1, col); }
      if (hat === 'beanie') {
        G.ell(hx - 0.5, hy - 3, rx + 1.5, ry * 0.8, col, hy - 2);
        G.rect(hx - Math.round(rx) - 2, hy - 3, Math.round(rx) * 2 + 3, 2, shadeHex(col, 0.22));
        for (var i = hx - 5; i <= hx + 4; i += 2) G.put(i, top + 2, shadeHex(col, -0.2));
        G.ell(hx - 1, top - 1, 2, 1.8, '#f2f2f2');
      }
    }
    /* Bacak: [kalçaX, kalçaY, dizX, dizY, ayakX, ayakY] */
    function pedLeg(G, sp, p, a, back, sk) {
      var bt = sp.bot.t, pc = back ? sp.bot.c[1] : sp.bot.c[0], skin = back ? p.skinS : p.skin, th = sp.age === 'c' ? 3 : 4;
      if (bt === 'shorts') { limb(G, [a[0], a[1], a[2], a[3], a[4], a[5]], th - 1, skin); limb(G, [a[0], a[1], (a[0] + a[2]) / 2, (a[1] + a[3]) / 2, a[2], a[3]], th, pc); }
      else if (bt === 'skirt' || sp.top.t === 'dress') limb(G, a, th - 1, sp.tights ? (back ? shadeHex(sp.tights, -0.25) : sp.tights) : skin);
      else limb(G, a, th, pc);
      var sc = back ? shadeHex(sp.shoe, -0.3) : sp.shoe, fx = a[4], fy = a[5];
      if (sp.boot) { G.rect(fx - 1, fy - 2, 4, 2, sc); G.rect(fx - 1, fy, 5, 2, sc); G.rect(fx - 1, fy + 1, 5, 1, shadeHex(sc, -0.25)); }
      else { G.rect(fx - 1, fy, 5, 2, sc); G.rect(fx - 1, fy + 1, 5, 1, shadeHex(sc, -0.3)); if (sp.shoe === '#e8e8e8') G.put(fx + 3, fy, '#c8c8c8'); }
    }
    function pedArm(G, sp, p, a, back) {
      var t = sp.top.t, c = back ? shadeHex(sp.top.c, -0.22) : sp.top.c, skin = back ? p.skinS : p.skin, th = sp.age === 'c' ? 2 : 3;
      if (t === 'tank') limb(G, a, th, skin);
      else if (t === 'tee' || t === 'dress' && sp.top.short) { limb(G, a, th, skin); limb(G, [a[0], a[1], (a[0] + a[2]) / 2, (a[1] + a[3]) / 2, a[2], a[3]], th, c); }
      else limb(G, a, th + (t === 'puffer' ? 1 : 0), c);
      if (t === 'trench' || t === 'puffer' || t === 'jacket') { G.put(a[4], a[5] - 1, shadeHex(c, -0.3)); }
      G.rect(a[4] - 1, a[5] - 1, 3, 3, skin); G.put(a[4] + 1, a[5] + 1, p.skinS);
    }
    function pedTorso(G, sp, p, sk, dy, f) {
      var t = sp.top.t, c = sp.top.c, cS = shadeHex(c, -0.22), cL = shadeHex(c, 0.2), x0 = sk.tx, w = sk.tw, sy = sk.sy + dy, hip = sk.hip + dy, y;
      if (sk.stoop) x0 += 1;
      if (t === 'puffer') {
        G.rect(x0 - 1, sy - 1, w + 2, hip - sy + 4, c); G.rect(x0 - 1, sy - 1, 2, hip - sy + 4, cS);
        for (y = sy + 2; y < hip + 3; y += 3) G.rect(x0, y, w, 1, cS);
        G.rect(x0 + w - 1, sy, 1, hip - sy + 2, cL);
        if (sp.fur) { G.rect(x0 - 2, sy - 3, 5, 4, '#e8e2d6'); G.put(x0 - 2, sy - 3, '#c8c0b0'); }
        return;
      }
      G.rect(x0, sy, w, hip - sy + 2, c); G.rect(x0, sy, 2, hip - sy + 2, cS);
      if (t === 'tank') { G.rect(x0 + 2, sy, w - 3, 2, p.skin); }
      if (t === 'shirt') { G.put(x0 + w - 2, sy, '#ffffff'); G.put(x0 + w - 1, sy + 1, '#ffffff'); for (y = sy + 3; y < hip; y += 3) G.put(x0 + w - 1, y, cS); }
      if (t === 'hoodie') { G.rect(x0 - 2, sy - 2, 4, 5, cS); G.rect(x0 + w - 2, sy + 1, 1, 6, shadeHex(c, 0.35)); }
      if (t === 'jacket') { G.rect(x0 + w - 2, sy + 1, 2, hip - sy + 2, sp.inner || '#e8e4d8'); G.rect(x0 + w - 3, sy + 1, 1, hip - sy + 3, cS); G.rect(x0, hip + 1, w, 2, c); }
      if (t === 'trench') {
        for (y = hip - 1; y <= hip + 9; y++) { var ww = w + 1 + Math.floor((y - hip) / 4); G.rect(x0 - 1, y, ww, 1, c); G.put(x0 - 1, y, cS); }
        G.rect(x0 - 1, hip - 4, w + 1, 1, shadeHex(c, -0.35));
        G.rect(x0 + w - 2, sy, 2, 5, cL); G.put(x0 + w - 1, sy + 6, '#3a2a20'); G.put(x0 + w - 1, sy + 9, '#3a2a20');
      }
      if (t === 'dress') {
        var wy = sy + Math.round((hip - sy) * 0.6);
        for (y = wy; y <= hip + 7; y++) { var w2 = w + Math.floor((y - wy) / 2.5); G.rect(x0 - Math.floor((w2 - w) / 2), y, w2, 1, c); }
        if (sp.dots) for (y = sy + 2; y <= hip + 6; y += 3) for (var xx = x0 - 1; xx < x0 + w + 2; xx += 3) if (G.get(xx + (y % 2), y) === c) G.put(xx + (y % 2), y, '#ffffff');
      }
      if (sp.bot.t === 'skirt' && t !== 'trench' && t !== 'dress') {
        var sc2 = sp.bot.c[0];
        for (y = hip; y <= hip + 6; y++) { var w3 = w + Math.floor((y - hip) / 2); G.rect(x0 - Math.floor((w3 - w) / 2), y, w3, 1, y === hip ? shadeHex(sc2, -0.25) : sc2); }
      }
    }
    function pedScarf(G, sk, col, dy) {
      var x0 = sk.tx + (sk.stoop ? 1 : 0), sy = sk.sy + dy;
      G.rect(x0, sy - 1, sk.tw + 1, 3, col); G.rect(x0 + sk.tw - 2, sy + 2, 2, 5, col); G.put(x0 + sk.tw - 2, sy + 6, shadeHex(col, -0.3));
      G.put(x0 + 2, sy, shadeHex(col, 0.25));
    }

    /* Bir kare çiz: i = döngü karesi (0..7) */
    function pedFigure(G, sp, i) {
      var sk = skel(sp.age), p = pedPal(sp), run = sp.extra === 'run', stand = i === 8;
      var S = run ? 7 : sk.S, lift = run ? 5 : sk.lift, ph = i / 8, stance = run ? 0.36 : 0.5;
      var dy = stand ? 0 : run ? ((i % 4 === 1 || i % 4 === 2) ? -2 : 0) : ((i % 4 === 2) ? -1 : 0);
      var hipX = sk.tx + Math.floor(sk.tw / 2) + (sk.stoop ? 1 : 0) + (run ? 1 : 0), hipY = sk.hip + dy;
      function foot(p2) {
        if (stand) return [hipX + (p2 > 0.4 ? -1 : 1), sk.gy];
        p2 = p2 - Math.floor(p2);
        if (p2 < stance) return [hipX + S - 2 * S * p2 / stance, sk.gy];
        var q = (p2 - stance) / (1 - stance);
        return [hipX - S + 2 * S * q, sk.gy - lift * Math.sin(Math.PI * q)];
      }
      function leg(p2, dx) { var f = foot(p2), kn = ikKnee(hipX + dx, hipY, f[0], f[1], sk.L1, sk.L2); return [hipX + dx, hipY, kn[0], kn[1], Math.round(f[0]), Math.round(f[1])]; }
      var sw = stand ? 0 : Math.cos(2 * Math.PI * ph), shX = sk.shX + (sk.stoop ? 1 : 0) + (run ? 1 : 0), shY = sk.shY + dy;
      var arm = function (sgn) {
        if (run) { var ex = Math.round(shX - 5 * sw * sgn); return [shX, shY, ex, shY + 5, ex + 4, sw * sgn > 0 ? shY + 8 : shY + 1]; }
        return [shX, shY, Math.round(shX - sk.armD * 0.45 * sw * sgn), sk.eY + dy, Math.round(shX - sk.armD * sw * sgn), sk.hY + dy];
      };
      var aF = arm(1), aB = arm(-1);
      if (sp.extra === 'stroller') { aF = [shX, shY, shX + 4, shY + 6, shX + 9, shY + 8]; aB = [shX, shY, shX + 3, shY + 7, shX + 8, shY + 9]; }
      if (sp.extra === 'dog') aF = [shX, shY, shX + 2, sk.eY + dy, shX + 6, sk.hY + dy - 1];
      if (sp.extra === 'cane') aF = [shX, shY, shX + 3, sk.eY + dy, shX + 6, sk.hY + dy];
      if (sp.extra === 'umbrella') aF = [shX, shY, shX + 3, shY + 4, shX + 4, shY - 2];
      if (sp.extra === 'phone') aF = [shX, shY, shX + 2, shY + 7, shX + 5, shY + 3];
      /* arka plan öğeleri */
      pedHairBack(G, p, sk, sp.hair.st, i);
      if (sp.bag === 'back') { var by = sk.sy + dy + 1, bx = sk.tx - 4 + (sk.stoop ? 1 : 0); G.rect(bx, by, 5, sp.age === 'c' ? 8 : 11, sp.bagC); G.rect(bx, by, 1, sp.age === 'c' ? 8 : 11, shadeHex(sp.bagC, -0.3)); G.rect(bx + 1, by + 6, 3, 1, shadeHex(sp.bagC, 0.25)); }
      pedArm(G, sp, p, aB, true);
      if (sp.bag === 'hand') { G.rect(aB[4] - 3, aB[5] + 1, 6, 6, sp.bagC); G.rect(aB[4] - 1, aB[5] - 1, 2, 2, shadeHex(sp.bagC, -0.3)); }
      pedLeg(G, sp, p, leg(ph + 0.5, -1), true, sk);
      pedLeg(G, sp, p, leg(ph, 1), false, sk);
      pedTorso(G, sp, p, sk, dy, i);
      if (sp.scarf) pedScarf(G, sk, sp.scarf, dy);
      var hs = { hx: sk.hx + (run ? 1 : 0), hy: sk.hy + dy, rx: sk.rx, ry: sk.ry };
      pedHead(G, p, hs, sp.extra === 'phone' ? 'down' : 'o');
      if (sp.hat !== 'beanie') pedHair(G, p, hs, sp.hat === 'cap' && (sp.hair.st === 'long' || sp.hair.st === 'bob') ? 'short' : sp.hair.st);
      if (sp.hat) pedHat(G, hs, sp.hat, sp.hatC);
      if (sp.hat === 'beanie' && (sp.hair.st === 'long' || sp.hair.st === 'bob')) G.rect(hs.hx - 6, hs.hy - 1, 3, 7, p.hair);
      if (sp.bag === 'shoulder') { G.line(sk.tx + sk.tw - 1, sk.sy + dy, sk.tx, sk.hip + dy - 2, 1, shadeHex(sp.bagC, -0.35)); G.rect(sk.tx - 3, sk.hip + dy - 3, 5, 6, sp.bagC); G.put(sk.tx - 3, sk.hip + dy - 3, shadeHex(sp.bagC, 0.3)); }
      pedArm(G, sp, p, aF, false);
      if (sp.extra === 'cane') {
        var cx = aF[4] + 1, gx = cx + (ph < 0.5 ? 2 - Math.round(4 * ph) : Math.round(4 * (ph - 0.5)) - 2);
        G.line(cx, aF[5], gx + 1, sk.gy + 1, 1, '#6a4428'); G.rect(cx - 2, aF[5] - 1, 3, 1, '#6a4428');
      }
      if (sp.extra === 'umbrella') G.line(aF[4], aF[5], aF[4], 0, 1, '#2a2a2a');
      if (sp.extra === 'phone') { G.rect(aF[4], aF[5] - 3, 2, 4, '#1c1c22'); G.put(aF[4], aF[5] - 3, '#7ab8e8'); }
      return { hand: [aF[4], aF[5]] };
    }
    /* Sprite önbelleği: her yaya kendi kimliğiyle 8 kare */
    /* Zombi: sağa bakan, kolları önde, topallayarak yürür */
    var ZSHIRT = [['#6a7a5a', '#4e5c42'], ['#7a5656', '#5a3e3e'], ['#56687a', '#3e4e5c'], ['#8a7a5a', '#665a40']];
    var ZSKIN = [['#9ab48c', '#76926c'], ['#a8b49a', '#84907a'], ['#8aa896', '#688676']];
    function zombieFigure(G, sp, i) {
      var sh = ZSHIRT[sp.v % ZSHIRT.length], sk = ZSKIN[sp.v % ZSKIN.length], pa = ['#4a4038', '#36302a'];
      var a = i / 8 * Math.PI * 2, bob = Math.abs(Math.sin(a)) * 1, hipX = 20, hipY = 38 + bob * 0.5;
      var f1x = hipX + 4.5 * Math.sin(a), f1y = 51 - Math.max(0, Math.cos(a)) * 2.5;
      var f2x = hipX - 4 * Math.sin(a), f2y = 51;                    /* sürüklenen bacak: yerden kalkmaz */
      var k2 = ikKnee(hipX, hipY, f2x, f2y, 7, 7), k1 = ikKnee(hipX, hipY, f1x, f1y, 7, 7);
      /* arka kol + arka bacak */
      limb(G, [22, 24 + bob, 28, 25 + bob, 34, 24.5 + bob], 2.5, sh[1]); G.rect(33.5, 23.5 + bob, 2.5, 2.5, sk[1]);
      limb(G, [hipX, hipY, k2[0], k2[1], f2x, f2y - 1], 3, pa[1]); G.rect(f2x - 1, f2y - 1.5, 4, 2, sk[1]);
      /* gövde (öne eğik) + yırtık etek */
      limb(G, [hipX, hipY - 1, hipX + 1.5, hipY - 8, 23, 23 + bob], 7, sh[0]);
      for (var q = 0; q < 4; q++) G.rect(hipX - 3 + q * 2, hipY + 1, 1, (q % 2) + 1, sh[0]);
      G.px(hipX + 1, hipY - 6, '#5a2a24'); G.px(hipX + 1.5, hipY - 5.5, '#7a3a30'); G.rect(hipX - 2, hipY - 10, 1.5, 1, sh[1]);
      /* ön bacak (yırtık paça) */
      limb(G, [hipX, hipY, k1[0], k1[1], f1x, f1y - 1], 3, pa[0]); G.rect(f1x - 1, f1y - 1.5, 4.5, 2, '#2a2420');
      G.px(k1[0], k1[1] + 1, sk[0]);
      /* baş: öne düşük, çökük göz, açık ağız, seyrek saç */
      var hx = 26, hy = 15 + bob;
      G.rect(hx - 3, hy + 4, 4, 4, sk[1]);
      G.ell(hx, hy, 5, 6.2, sk[1]); G.ell(hx + 0.3, hy - 0.4, 4.6, 5.8, sk[0]);
      G.rect(hx + 1.5, hy - 1, 2.5, 2, '#2a2626'); G.px(hx + 2.5, hy - 0.5, '#e8402a');
      G.rect(hx + 4.5, hy + 0.5, 1, 1.5, sk[0]);
      G.rect(hx + 2, hy + 2.5, 3, 2, '#2a1a1a'); G.px(hx + 2.5, hy + 2.5, '#e8e0c8'); G.px(hx + 4, hy + 4, '#e8e0c8');
      G.rect(hx - 4.5, hy - 5, 3, 1.5, '#3a3a30'); G.rect(hx - 1, hy - 6.2, 2, 1, '#3a3a30'); G.px(hx + 2, hy - 6, '#3a3a30'); G.rect(hx - 5, hy - 3, 1, 3, '#3a3a30');
      G.px(hx - 2, hy + 1, '#7a2a2a'); G.px(hx - 1.5, hy + 1.5, '#7a2a2a');
      /* ön kol */
      limb(G, [23, 24 + bob, 29, 25.5 + bob, 35.5, 25.5 + bob], 2.5, sh[0]); G.rect(35, 24.5 + bob, 3, 2.5, sk[0]);
      G.rect(28, 26 + bob, 1, 1, sh[1]);
      return { hand: [36, 25] };
    }
    function nz(X, Y) { var n = Math.sin(X * 12.9898 + Y * 78.233) * 43758.5453; return n - Math.floor(n); }
    function pedTex(G, sp) {
      var h = sp.hair.c, tc = sp.top.c, pc = sp.bot.c;
      G.tex(h[0], function (X, Y) { var n = nz(X >> 1, Y); return n < 0.25 ? h[2] : n > 0.8 ? h[1] : null; });
      var t = sp.top.t;
      if (t === 'puffer') G.tex(tc, function (X, Y) { var n = nz(X, Y); return n < 0.06 ? mix(tc, '#ffffff', 0.2) : null; });
      else if (t === 'trench' || t === 'jacket') G.tex(tc, function (X, Y) { return (X + Y) % 4 === 0 ? mix(tc, '#000000', 0.08) : nz(X, Y) > 0.93 ? mix(tc, '#ffffff', 0.12) : null; });
      else G.tex(tc, function (X, Y) { var n = nz(X, Y); return (Y % 3 === 0 && n < 0.4) ? mix(tc, '#000000', 0.07) : n > 0.95 ? mix(tc, '#ffffff', 0.15) : null; });
      if (pc) [pc[0], pc[1]].forEach(function (c) { G.tex(c, function (X, Y) { return (X + Y * 2) % 5 === 0 ? mix(c, '#000000', 0.1) : nz(X, Y) > 0.92 ? mix(c, '#ffffff', 0.15) : null; }); });
    }
    function pedSprite(sp, i) {
      var key = 'ped' + sp.id + '|' + i;
      if (cache[key]) return cache[key];
      var G = new Grid(44, 56), r;
      if (sp.zombie) { r = zombieFigure(G, sp, i); G.shadeEdges(false); G.outline(); }
      else { var pa = pedArtFig(sp, i); pa.A.toGrid(G); r = pa; }
      cache[key] = { c: G.toCanvas(false), f: G.toCanvas(true), hand: r.hand };
      return cache[key];
    }
    function forgetPed(sp) { for (var i = 0; i < 8; i++) delete cache['ped' + sp.id + '|' + i]; }

    /* ----- Rastgele ama mevsime uygun yaya üret ----- */
    var PEDID = 0;
    function randPed(opt) {
      opt = opt || {};
      var t = curT(), rain = wcat() === 'rain', snow = wcat() === 'snow', r = Math.random();
      var age = opt.age || (r < 0.13 ? 'c' : r < 0.3 ? 'o' : 'a'), fem = Math.random() < 0.5;
      var sp = { id: ++PEDID, age: age, fem: fem, skin: pick(SKINS), extra: null, bag: null };
      var hs = fem ? pick(['long', 'long', 'bob', 'pony', 'bun', 'curly']) : pick(['short', 'short', 'messy', 'curly', 'short']);
      if (age === 'o') { sp.hair = { st: fem ? pick(['bob', 'bun', 'short']) : pick(['bald', 'short', 'bald']), c: pick(GRAYH) }; }
      else sp.hair = { st: age === 'c' && fem ? pick(['pony', 'bob', 'long']) : hs, c: pick(HAIRS) };
      /* sıcaklığa göre kıyafet */
      var tt, bt;
      if (t >= 24) { tt = fem ? pick(['tee', 'tank', 'dress', 'dress', 'tee']) : pick(['tee', 'tee', 'tank', 'shirt']); bt = fem ? pick(['shorts', 'skirt', 'jeans']) : pick(['shorts', 'shorts', 'pants']); }
      else if (t >= 18) { tt = fem ? pick(['tee', 'shirt', 'dress', 'sweater']) : pick(['tee', 'shirt', 'sweater', 'hoodie']); bt = fem ? pick(['jeans', 'skirt', 'pants']) : pick(['jeans', 'pants']); }
      else if (t >= 12) { tt = pick(['jacket', 'hoodie', 'sweater', 'trench', 'jacket']); bt = fem ? pick(['jeans', 'skirt', 'pants']) : pick(['jeans', 'pants']); }
      else if (t >= 6) { tt = pick(['trench', 'jacket', 'puffer', 'trench']); bt = pick(['jeans', 'pants']); }
      else { tt = 'puffer'; bt = pick(['jeans', 'pants']); }
      if (age === 'o' && t >= 12 && tt !== 'tee') tt = pick(['sweater', 'jacket', 'shirt']);
      if (rain && t < 18) tt = pick(['trench', 'jacket', 'puffer']);
      var tc = tt === 'trench' ? pick(C_TRENCH) : tt === 'puffer' ? pick(C_PUFF) : tt === 'jacket' ? pick(C_JACKET) : (tt === 'sweater' || tt === 'hoodie') ? pick(C_SWEAT) : pick(C_TEE);
      sp.top = { t: tt, c: tc, short: tt === 'dress' && t >= 20 };
      if (tt === 'dress') sp.dots = Math.random() < 0.5;
      if (tt === 'dress' && t < 18) sp.tights = '#3a3038';
      if (bt === 'skirt') { var sk2 = pick(C_SKIRT); sp.bot = { t: 'skirt', c: [sk2, shadeHex(sk2, -0.25)] }; if (t < 16) sp.tights = '#3a3038'; }
      else if (bt === 'shorts') { var sc = pick(C_PANTS); sp.bot = { t: 'shorts', c: sc }; }
      else sp.bot = { t: bt, c: pick(C_PANTS) };
      if (tt === 'jacket') sp.inner = pick(C_TEE);
      sp.shoe = t >= 22 ? pick(['#e8e8e8', '#c8a070', '#8a2a2a', '#3a4a6a']) : pick(C_SHOE);
      sp.boot = t < 8 && Math.random() < 0.7;
      if (sp.boot) sp.shoe = pick(['#5a3a22', '#2a2a2e', '#8a6a4a']);
      /* aksesuar */
      sp.hat = null;
      if (t >= 24 && Math.random() < 0.35) sp.hat = Math.random() < 0.5 ? 'sun' : 'cap';
      else if (t < 7 && Math.random() < 0.7) sp.hat = 'beanie';
      else if (t < 12 && Math.random() < 0.2) sp.hat = 'beanie';
      else if (!fem && Math.random() < 0.12) sp.hat = 'cap';
      if (age === 'o' && t >= 20 && Math.random() < 0.6) sp.hat = 'sun';
      sp.hatC = pick(C_HAT);
      sp.scarf = (t < 10 && Math.random() < 0.6) || (tt === 'trench' && Math.random() < 0.5) ? pick(['#c93a32', '#3a6fb8', '#d8a040', '#2f6a46', '#8a2a5a', '#e8e0d0']) : null;
      sp.fur = tt === 'puffer' && Math.random() < 0.4;
      r = Math.random();
      if (age === 'c') sp.bag = r < 0.6 ? 'back' : null;
      else sp.bag = r < 0.25 ? 'back' : r < 0.55 ? 'shoulder' : r < 0.65 ? 'hand' : null;
      sp.bagC = pick(C_BAG);
      /* özel durumlar */
      if (opt.extra !== undefined) sp.extra = opt.extra;
      else if (rain) sp.extra = Math.random() < 0.85 ? 'umbrella' : null;
      else if (age === 'o') sp.extra = Math.random() < 0.55 ? 'cane' : null;
      else if (age === 'a') { r = Math.random(); sp.extra = r < 0.14 ? 'stroller' : r < 0.3 ? 'dog' : r < 0.4 && t > 4 && !snow ? 'run' : r < 0.48 ? 'phone' : null; }
      if (sp.extra === 'run') { sp.top = { t: pick(['tank', 'tee']), c: pick(C_TEE) }; sp.bot = { t: t > 12 ? 'shorts' : 'pants', c: pick(C_PANTS) }; sp.shoe = pick(['#e8e8e8', '#3a6fb8', '#e85a48']); sp.bag = null; sp.hat = t < 8 ? 'beanie' : null; sp.scarf = null; sp.boot = false; if (sp.hair.st === 'long') sp.hair.st = 'pony'; }
      if (sp.extra === 'stroller' || sp.extra === 'umbrella') { if (sp.bag === 'hand') sp.bag = null; }
      if (sp.extra === 'stroller') sp.strollerC = pick(['#7a8aa0', '#5a6a8a', '#8a6a7a', '#6a7a6a', '#3a4a6a']);
      if (sp.extra === 'dog') sp.dog = randDog();
      if (sp.extra === 'umbrella') sp.umbC = pick(['#d9404a', '#3a7bd5', '#f2b632', '#2f9e6a', '#8e5bd1', '#222222', '#e07a98']);
      sp.speed = sp.extra === 'run' ? 2.6 : age === 'o' ? 0.75 : age === 'c' ? 1.0 : 1.15 + Math.random() * 0.25;
      return sp;
    }

    /* ----- Bebek arabası (tekerlekleri döner) ----- */
    function strollerSprite(col, wf) {
      return cached('str' + col + wf, function () {
        var G = new Grid(24, 26), cS = shadeHex(col, -0.25), cL = shadeHex(col, 0.25), mt = '#8a8e96';
        G.line(1, 3, 8, 14, 1, mt); G.rect(0, 2, 3, 1, '#2a2a2e');
        G.line(8, 14, 6, 22, 1, mt); G.line(8, 14, 18, 21, 1, mt); G.line(10, 15, 19, 15, 1, mt);
        for (var y = 8; y <= 15; y++) { var x0 = 7 + Math.max(0, y - 13), x1 = 21 - Math.max(0, y - 13); G.rect(x0, y, x1 - x0, 1, y < 10 ? cL : col); }
        G.rect(7, 15, 14, 1, cS);
        for (var a = 0; a <= 6; a++) { var ang = Math.PI * (1 - a / 12), rr = 7; G.line(15, 9, Math.round(15 + rr * Math.cos(ang)), Math.round(9 - rr * Math.sin(ang)), 1, a % 2 ? col : cS); }
        G.ell(17, 3.5, 5, 4.5, col, 9); for (var q = 13; q <= 21; q += 3) G.put(q, 4, cS);
        G.ell(10, 8, 2.2, 2, '#f0c8a8'); G.put(11, 8, '#2a1a14');
        wheel(G, 6, 22, 3, wf); wheel(G, 18, 22, 3, wf);
        G.outline();
        return G.toCanvas(false);
      });
    }
    /* Döner tekerlek: wf = 0..3 dönüş karesi */
    function wheel(G, cx, cy, r, wf, tire, rim, hub) {
      tire = tire || '#26262c'; rim = rim || '#9aa0a8'; hub = hub || '#d8dce2';
      G.ell(cx + 0.5, cy + 0.5, r + 0.5, r + 0.5, tire);
      if (r >= 3) G.ell(cx + 0.5, cy + 0.5, r - 0.6, r - 0.6, rim);
      var n = r >= 5 ? 3 : 2;
      for (var s = 0; s < n; s++) {
        var a = (wf / 4 + s / n) * Math.PI;
        var dx = Math.cos(a) * (r - 1), dy = Math.sin(a) * (r - 1);
        G.line(cx - dx, cy - dy, cx + dx, cy + dy, 1, r >= 3 ? shadeHex(rim, -0.35) : rim);
      }
      G.put(cx, cy, hub);
    }

    /* ----- Köpekler: koddan, 4 karelik yürüyüş ----- */
    var DOGS = [
      { n: 'korgi', len: 15, h: 6, leg: 3, head: 4, c: '#d98a3a', cS: '#b06a28', w: '#fff3e0', ear: 'up', tail: 'stub' },
      { n: 'golden', len: 18, h: 7, leg: 6, head: 5, c: '#d9a650', cS: '#b07f30', w: '#f0d8a0', ear: 'flop', tail: 'long' },
      { n: 'siyah', len: 14, h: 6, leg: 5, head: 4, c: '#2e2e33', cS: '#1a1a1e', w: '#5a5a62', ear: 'up', tail: 'up' },
      { n: 'benekli', len: 16, h: 7, leg: 6, head: 4, c: '#f2f0ea', cS: '#c8c4ba', w: '#ffffff', ear: 'flop', tail: 'long', spots: '#3a3a40' },
      { n: 'kahve', len: 13, h: 6, leg: 4, head: 4, c: '#8a5a32', cS: '#6a4222', w: '#c89a68', ear: 'flop', tail: 'up' },
      { n: 'kurt', len: 18, h: 8, leg: 6, head: 5, c: '#8a8070', cS: '#5e564a', w: '#d8d0c0', ear: 'up', tail: 'long' }
    ];
    function randDog() { return Math.floor(Math.random() * DOGS.length); }
    /* f: 0..3 kare; st: 'walk' | 'sit' | 'eat' */
    function dogSprite(di, f, st) {
      return cached('dog' + di + st + f, function () {
        var d = DOGS[di], W = d.len + 12, H = d.h + d.leg + d.head + 6, G = new Grid(W, H);
        var by = H - 1 - d.leg - d.h, bx = 3, i, L = mix(d.c, '#ffffff', 0.2);
        var legs = [bx + 1.5, bx + 3.5, bx + d.len - 3.5, bx + d.len - 1.5], sw = [0, 0, 0, 0];
        if (st === 'walk') sw = [[2, -1, -2, 1], [1, 0, -1, 0], [-2, 1, 2, -1], [-1, 0, 1, 0]][f % 4];
        var sit = st === 'sit', tilt = sit ? -3 : 0;
        for (i = 0; i < 4; i++) { var back = i === 1 || i === 3; if (!back) continue; if (sit && i < 2) continue;
          G.line(legs[i], by + d.h - 1.5, legs[i] + sw[i] * 0.8, H - 2.2, 1.5, d.cS); G.ell(legs[i] + sw[i] * 0.8 + 0.5, H - 1.8, 1.1, 0.6, d.cS); }
        /* kuyruk */
        var wag = f % 2 ? 0.8 : -0.4;
        if (d.tail === 'stub') G.ell(bx - 0.5, by + 1, 1.4, 1.1, d.c);
        else if (d.tail === 'up') { G.line(bx + 0.5, by + 1.5, bx - 2, by - 1 + wag, 1.4, d.c); G.line(bx - 2, by - 1 + wag, bx - 2.6, by - 3 + wag, 1.1, d.c); }
        else { G.line(bx + 0.5, by + 1.5, bx - 3, by + 1.5 + wag, 1.6, d.c); G.line(bx - 3, by + 1.5 + wag, bx - 5, by + 3 + wag, 1.2, d.c); G.ell(bx - 5, by + 3 + wag, 0.6, 0.6, d.w); }
        if (sit) { G.ell(bx + 4, H - 4.5, 4.2, 3.4, d.c); G.ell(bx + 3.5, H - 1.8, 3, 0.8, d.cS); for (i = 0; i <= d.len; i += 0.25) { var yy = by + (d.len - i) * 0.28; G.rect(bx + i, yy + 0.5, 0.25, d.h - (d.len - i) * 0.1, d.c); } }
        else { G.ell(bx + d.len / 2, by + d.h / 2, d.len / 2 + 0.3, d.h / 2, d.c); G.ell(bx + d.len - 2, by + d.h / 2 - 0.3, 3, d.h / 2 + 0.3, d.c); G.ell(bx + d.len / 2, by + 1.2, d.len / 2 - 1.5, 0.9, L); G.ell(bx + d.len / 2 + 1, by + d.h - 1, d.len / 2 - 3, 0.9, d.w); }
        if (d.spots) { G.ell(bx + 5, by + 2, 1.8, 1.3, d.spots); G.ell(bx + 10.5, by + 3, 1.3, 1.1, d.spots); G.ell(bx + 2.5, by + 4, 0.8, 0.7, d.spots); }
        for (i = 0; i < 4; i++) { if (i === 1 || i === 3) continue; if (sit && i < 2) continue;
          G.line(legs[i], by + d.h - 2, legs[i] + sw[i] * 0.8, H - 2.2, 1.7, d.c); G.ell(legs[i] + sw[i] * 0.8 + 0.6, H - 1.8, 1.2, 0.65, d.w); }
        /* baş */
        var hx = bx + d.len + 1, hy = by - d.head + 2 + tilt + (st === 'eat' ? d.head + 2 : 0);
        G.line(hx - 2.5, hy + 4, bx + d.len - 2, by + 2, 3, d.c);
        G.ell(hx, hy + 2.3, d.head * 0.72 + 0.8, d.head * 0.68, d.c); G.ell(hx - 0.4, hy + 1.2, d.head * 0.45, d.head * 0.3, L);
        G.ell(hx + 2.8, hy + 3.6, 2.4, 1.45, d.w); G.ell(hx + 4.9, hy + 3, 0.75, 0.65, '#1a1a1a'); G.rect(hx + 4.6, hy + 2.6, 0.25, 0.25, '#8a8a8a');
        G.line(hx + 3, hy + 4.7, hx + 4.6, hy + 4.4, 0.25, '#3a2a20');
        G.ell(hx + 1.5, hy + 1.6, 0.6, 0.65, '#1a1a1a'); G.rect(hx + 1.5, hy + 1.2, 0.25, 0.25, '#ffffff');
        if (d.ear === 'up') { for (var e = 0; e < 3; e += 0.25) G.rect(hx - 2.2 + e * 0.25, hy - 2.5 + e, 2.2 - e * 0.5, 0.25, d.cS); G.line(hx - 1.4, hy - 1.6, hx - 1.2, hy, 0.5, mix(d.cS, '#f0a0a0', 0.4)); }
        else { G.ell(hx - 1.6, hy + 2.6, 1.3, 2.6, d.cS); G.ell(hx - 1.9, hy + 1.6, 0.5, 1.2, mix(d.cS, '#ffffff', 0.12)); }
        if (st === 'walk') G.ell(hx + 3.6, hy + 5.4, 0.6, 0.9, '#e06a6a');
        if (st !== 'eat') G.rect(hx - 2.8, hy + 5, 3, 0.8, ['#c03a3a', '#2a6ab8', '#e8b040'][di % 3]);
        G.tex(d.c, function (X, Y) { var n = nz(X, Y); return n < 0.1 ? d.cS : n > 0.92 ? L : null; });
        G.shadeEdges(true); G.outline();
        return { c: G.toCanvas(false), f: G.toCanvas(true), w: W, h: H, neck: [hx - 2, hy + 3] };
      });
    }
