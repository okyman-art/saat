    /* ---------- Karakterler ---------- */
    var BASEPAL = {
      okan: { skin: '#f0be98', skinS: '#d29a74', hair: '#3a2417', hairL: '#5d3b25', hairD: '#26160d',
        pants: '#5a8cbf', pantsS: '#44709d', pantsL: '#7aa6d3', shoe: '#28447a', shoeS: '#1a2c4f', eye: '#2a1a14', iris: '#5a3a22', mouth: '#a9473a', lip: '#b8645a', blush: '#f0a88a', beard: '#3a2417', beardL: '#5d3b25', beardD: '#26160d' },
      filiz: { skin: '#f4c8a6', skinS: '#d9a27f', hair: '#6b3e22', hairL: '#93603a', hairD: '#4a2814',
        pants: '#94b6db', pantsS: '#7195bf', pantsL: '#bad2ec', shoe: '#222228', shoeS: '#131316', eye: '#2a1a14', iris: '#6a4a26', mouth: '#b04a48', lip: '#d06a6e', blush: '#f4a2a0', fem: 1 }
    };
    var OUTFIT = {
      okan: { sweater: { top: '#3f72b9', topS: '#2d5590', topL: '#6497db' },
        tee: { top: '#ece6d6', topS: '#c4bca8', topL: '#ffffff', short: 1 },
        coat: { top: '#6b4a33', topS: '#4e3423', topL: '#8a6448', coat: 1, scarf: '#b03a2e' } },
      filiz: { sweater: { top: '#b85c6e', topS: '#8f4253', topL: '#d67b8d', shirt: '#c76a7c', shirtS: '#a5566a' },
        tee: { top: '#6fbf9f', topS: '#4f9a7d', topL: '#93d8bc', shirt: '#7dcaab', shirtS: '#5aa88a', short: 1 },
        coat: { top: '#2f3a56', topS: '#212a40', topL: '#46557a', shirt: '#c0392b', shirtS: '#962d22', coat: 1 } }
    };
    var FEM = { okan: false, filiz: true };
    var palCache = {}, CURPAL = null;
    function getPal(id, out) {
      var key = id + '|' + out;
      if (palCache[key]) return palCache[key];
      var p = {}, n, o;
      for (n in BASEPAL[id]) p[n] = BASEPAL[id][n];
      o = OUTFIT[id][out] || OUTFIT[id].sweater;
      for (n in o) p[n] = o[n];
      palCache[key] = p;
      return p;
    }
    function palOf() { return CURPAL; }
    var NAME = { okan: 'Okan', filiz: 'Filiz' };

    function limb(G, a, th, col) {
      var oc = darken(col);
      G.line(a[0], a[1], a[2], a[3], th + 1, oc); G.line(a[2], a[3], a[4], a[5], th + 1, oc);
      G.line(a[0], a[1], a[2], a[3], th, col); G.line(a[2], a[3], a[4], a[5], th, col);
    }
    function hand(G, p, x, y) { G.ell(x + 0.5, y + 0.6, 1.45, 1.55, p.skinS); G.ell(x + 0.35, y + 0.4, 1.2, 1.3, p.skin); G.ell(x - 0.4, y - 0.2, 0.45, 0.4, mix(p.skin, '#ffffff', 0.2)); G.rect(x - 0.3, y + 1.5, 0.25, 0.6, p.skinS); G.rect(x + 0.6, y + 1.6, 0.25, 0.6, p.skinS); }

    /* Hamilelik: son adet tarihi 17 Ağustos 2026, tahmini doğum 24 Mayıs 2027 */
    var LMP = Date.UTC(2026, 7, 17), EDD = Date.UTC(2027, 4, 24);
    function pregDays() { var d = now(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - LMP) / 86400000); }
    function pregWeek() { return Math.floor(pregDays() / 7); }
    function pregLeft() { var d = now(); return Math.round((EDD - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000); }
    function pregnant() { var w = pregWeek(); return w >= 4 && pregLeft() > -3; }
    /* karın büyüklüğü 0..1 (görünür olsun diye erken haftalarda da hafif) */
    function bellySize() { if (!pregnant()) return 0; var w = pregWeek(); return Math.max(0.35, Math.min(1, 0.35 + (w - 12) * 0.65 / 26)); }
    /* elips bandı: yalnız ymin altındaki ince satırlar */
    function ellBand(G, cx, cy, rx, ry, col, ymin, xmin) {
      for (var Y = Math.floor((cy - ry) * HR); Y <= Math.ceil((cy + ry) * HR); Y++) {
        if ((Y + 0.5) / HR < ymin) continue;
        for (var X = Math.floor((cx - rx) * HR); X <= Math.ceil((cx + rx) * HR); X++) {
          if (xmin !== undefined && (X + 0.5) / HR < xmin) continue;
          var dx = ((X + 0.5) / HR - cx) / rx, dy = ((Y + 0.5) / HR - cy) / ry;
          if (dx * dx + dy * dy <= 1) G.P(X, Y, col);
        }
      }
    }
    /* Göz (önden): beyaz, iris, göz bebeği, parıltı, üst kapak; kadın: kirpik */
    function eyeF(G, p, cx, cy, e, sh, fem, outer) {
      var lid = mix(p.eye, p.skinS, 0.25);
      if (e === 'c') {
        G.line(cx - 1.25, cy + 0.1, cx, cy + 0.55, 0.45, lid); G.line(cx, cy + 0.55, cx + 1.1, cy + 0.1, 0.45, lid);
        if (fem) G.line(cx + outer * 1.1, cy + 0.1, cx + outer * 1.6, cy - 0.3, 0.3, p.eye);
        return;
      }
      var up = e === 'u' ? -0.35 : 0, ix = cx + sh * 0.35, iy = cy + 0.1 + up;
      G.ell(cx, cy, 1.2, 0.98, '#f8f4ee'); G.ell(cx, cy + 0.45, 1.0, 0.45, '#e8e0d8');
      G.ell(ix, iy, 0.72, 0.82, p.iris || '#5b3a24'); G.ell(ix, iy + 0.25, 0.55, 0.45, mix(p.iris || '#5b3a24', '#c89060', 0.35));
      G.ell(ix, iy, 0.36, 0.42, '#120a06');
      G.rect(ix - 0.5, iy - 0.6, 0.35, 0.35, '#ffffff'); G.rect(ix + 0.25, iy + 0.25, 0.25, 0.25, '#dfe6ee');
      G.line(cx - 1.3, cy - 0.55, cx, cy - 1.05, 0.45, lid); G.line(cx, cy - 1.05, cx + 1.3, cy - 0.55, 0.45, lid);
      G.rect(cx - 0.9, cy + 0.95, 1.8, 0.25, p.skinS);
      if (fem) { G.line(cx + outer * 1.2, cy - 0.7, cx + outer * 1.8, cy - 1.25, 0.3, p.eye); G.line(cx + outer * 0.6, cy - 0.95, cx + outer * 0.9, cy - 1.55, 0.25, p.eye); }
    }
    function brow(G, col, cx, cy, outer, th) {
      G.line(cx - outer * 1.5, cy + 0.35, cx - outer * 0.2, cy - 0.15, th, col); G.line(cx - outer * 0.2, cy - 0.15, cx + outer * 1.3, cy + 0.2, th * 0.8, col);
    }
    function mouthF(G, p, hx, y, kind) {
      var lip = p.lip || p.mouth;
      if (kind === 'o') { G.ell(hx, y + 0.3, 0.9, 0.8, darken(p.mouth)); G.ell(hx, y + 0.65, 0.55, 0.35, '#d87a7a'); G.rect(hx - 0.5, y - 0.4, 1, 0.25, lip); return; }
      G.line(hx - 1.4, y - 0.2, hx, y + 0.25, 0.4, p.mouth); G.line(hx, y + 0.25, hx + 1.4, y - 0.2, 0.4, p.mouth);
      G.ell(hx, y + 0.75, 0.8, 0.32, mix(lip, p.skin, 0.35));
      G.px(hx - 1.5, y - 0.5, p.skinS); G.px(hx + 1.25, y - 0.5, p.skinS);
    }
    /* Baş — önden */
    function headF(G, p, hx, hy, s) {
      G.rect(hx - 2, hy + 5, 4, 4, p.skinS); G.rect(hx - 2, hy + 5, 4, 1, mix(p.skinS, '#000000', 0.12));
      G.ell(hx - 5.6, hy + 1, 1.15, 1.65, p.skinS); G.ell(hx + 5.6, hy + 1, 1.15, 1.65, p.skinS);
      G.ell(hx - 5.6, hy + 1.1, 0.5, 0.9, darken(p.skinS)); G.ell(hx + 5.6, hy + 1.1, 0.5, 0.9, darken(p.skinS));
      G.ell(hx, hy, 5.7, 6.7, p.skinS);
      G.ell(hx - 0.35, hy - 0.4, 5.3, 6.3, p.skin);
      G.ell(hx - 2.2, hy - 2.6, 2.4, 1.7, mix(p.skin, '#ffffff', 0.14));
      G.ell(hx + 3.8, hy + 1.5, 1.2, 3, mix(p.skin, p.skinS, 0.45));
      var e = s.eyes || 'o', sh = e === 'r' ? 1 : e === 'l' ? -1 : 0, fem = !!p.fem;
      eyeF(G, p, hx - 2.8, hy + 0.3, e, sh, fem, -1); eyeF(G, p, hx + 2.8, hy + 0.3, e, sh, fem, 1);
      brow(G, p.hairD, hx - 2.8, hy - 1.9, 1, fem ? 0.4 : 0.6); brow(G, p.hairD, hx + 2.8, hy - 1.9, -1, fem ? 0.4 : 0.6);
      /* burun */
      G.rect(hx - 0.25, hy + 0.2, 0.3, 1.4, mix(p.skin, '#ffffff', 0.2));
      G.ell(hx + 0.1, hy + 2.05, 0.95, 0.45, p.skinS); G.px(hx - 0.75, hy + 2.0, darken(p.skinS)); G.px(hx + 0.5, hy + 2.0, darken(p.skinS));
      G.ell(hx - 3.7, hy + 2.4, 1.1, 0.6, p.blush); G.ell(hx + 3.7, hy + 2.4, 1.1, 0.6, p.blush);
      if (p.beard) {
        ellBand(G, hx, hy + 2.6, 5.5, 4.6, p.beard, hy + 1.2);
        G.rect(hx - 5.6, hy - 1.2, 1.1, 3.5, p.beard); G.rect(hx + 4.5, hy - 1.2, 1.1, 3.5, p.beard);
        G.ell(hx, hy + 2.85, 2.7, 0.85, p.beardD); G.ell(hx, hy + 2.7, 2.5, 0.6, p.beard);
        G.ell(hx, hy + 4.0, 1.5, 0.55, mix(p.skinS, p.beard, 0.45));
      }
      mouthF(G, p, hx, hy + 3.6, s.mouth);
      if (p.beard) G.ell(hx, hy + 5.0, 0.6, 0.5, p.beardD);
    }
    /* Baş — yandan (sağa bakıyor) */
    function headS(G, p, hx, hy, s) {
      G.rect(hx - 2, hy + 5, 4, 4, p.skinS);
      G.ell(hx, hy, 5.2, 6.7, p.skinS);
      G.ell(hx + 0.3, hy - 0.4, 4.8, 6.3, p.skin);
      G.ell(hx + 1.5, hy - 2.8, 2.2, 1.5, mix(p.skin, '#ffffff', 0.14));
      G.ell(hx + 5.0, hy + 1.2, 0.95, 1.2, p.skin); G.ell(hx + 5.2, hy + 1.9, 0.5, 0.3, p.skinS); G.px(hx + 4.6, hy + 1.9, darken(p.skinS));
      G.ell(hx - 1.6, hy + 1, 1.15, 1.65, p.skinS); G.ell(hx - 1.5, hy + 1.1, 0.55, 0.95, darken(p.skinS));
      var ey = hy + 0.3;
      if (s.eyes === 'c') { G.line(hx + 2.2, ey + 0.1, hx + 3.6, ey + 0.4, 0.45, p.eye); }
      else {
        G.ell(hx + 3.1, ey, 0.8, 0.98, '#f8f4ee'); G.ell(hx + 3.35, ey + 0.1, 0.5, 0.8, p.iris || '#5b3a24'); G.ell(hx + 3.45, ey + 0.1, 0.25, 0.42, '#120a06');
        G.rect(hx + 3.0, ey - 0.5, 0.3, 0.3, '#ffffff');
        G.line(hx + 2.2, ey - 0.75, hx + 3.9, ey - 0.6, 0.45, mix(p.eye, p.skinS, 0.25));
        if (p.fem) G.line(hx + 3.8, ey - 0.7, hx + 4.4, ey - 1.2, 0.3, p.eye);
      }
      G.line(hx + 1.8, hy - 1.7, hx + 4.2, hy - 1.9, p.fem ? 0.4 : 0.6, p.hairD);
      G.ell(hx + 2.4, hy + 2.5, 1.1, 0.6, p.blush);
      if (p.beard) {
        ellBand(G, hx + 0.8, hy + 2.6, 4.8, 4.5, p.beard, hy + 1.2, hx - 2.5);
        G.rect(hx - 2.6, hy - 1.2, 1.6, 3.4, p.beard);
        G.ell(hx + 3.2, hy + 2.95, 1.2, 0.65, p.beardD); G.ell(hx + 3.1, hy + 2.8, 1.0, 0.45, p.beard);
      }
      if (s.mouth === 'o') G.ell(hx + 3.5, hy + 3.8, 0.55, 0.65, darken(p.mouth)); else { G.line(hx + 2.7, hy + 3.75, hx + 3.8, hy + 3.55, 0.4, p.mouth); G.ell(hx + 3.3, hy + 4.2, 0.5, 0.28, mix(p.lip || p.mouth, p.skin, 0.35)); }
    }
    /* Kıyafet ve saç dokuları (çizimden sonra) */
    function textureFig(G, id, p, out) {
      var wavy = !!p.fem;
      function hairTex(base) {
        return function (X, Y, x, y) {
          var v = wavy ? Math.sin(x * 2.4 + Math.sin(y * 0.7) * 1.6) : Math.sin(x * 2.8 + y * 1.3) * Math.cos(y * 1.9 - x * 0.8);
          if (v > 0.6) return mix(base, p.hairL, 0.65); if (v < -0.65) return mix(base, '#000000', 0.25); return null;
        };
      }
      G.tex(p.hair, hairTex(p.hair)); G.tex(p.hairD, hairTex(p.hairD));
      if (p.beard) { G.tex(p.beard, function (X, Y) { var r = rand01(X * 12.9 + Y * 78.2); return r < 0.2 ? mix(p.beard, p.beardL, 0.8) : r > 0.82 ? p.beardD : null; }); }
      if (out === 'sweater') G.tex(p.top, function (X, Y) { return X % 3 === 0 ? mix(p.top, '#000000', 0.08) : (Y % 4 === 0 && X % 3 === 1) ? mix(p.top, '#ffffff', 0.06) : null; });
      if (out === 'coat') G.tex(p.top, function (X, Y) { var r = rand01(X * 3.1 + Y * 17.3); return r < 0.15 ? mix(p.top, '#ffffff', 0.08) : r > 0.88 ? mix(p.top, '#000000', 0.1) : null; });
      function denim(base) { return function (X, Y) { return (X + Y) % 4 === 0 ? mix(base, '#000000', 0.09) : rand01(X * 7.7 + Y * 3.3) < 0.05 ? mix(base, '#ffffff', 0.18) : null; }; }
      G.tex(p.pants, denim(p.pants)); G.tex(p.pantsS, denim(p.pantsS));
    }
    /* Hamile karın: önden (iki yana dolgun) */
    function bellyF(G, p, hip, col, colS) {
      var b = bellySize(); if (!b) return;
      var cy = hip - 4, rx = 6 + 1.2 * b, ry = 3 + 2.2 * b;
      G.ell(20, cy, rx, ry, colS); G.ell(19.6, cy - 0.3, rx - 0.6, ry - 0.5, col);
      G.ell(18, cy - 1.5, 2.2 + b, 1.4 + b * 0.6, mix(col, '#ffffff', 0.09));
    }
    /* Hamile karın: yandan (öne çıkıntı) */
    function bellyS(G, p, hip, col, colS) {
      var b = bellySize(); if (!b) return;
      var cy = hip - 4, rx = 2 + 3.2 * b, ry = 3 + 2.4 * b, cx = 22.5;
      G.ell(cx, cy, rx, ry, colS); G.ell(cx - 0.3, cy - 0.3, rx - 0.5, ry - 0.5, col);
      G.ell(cx + rx * 0.35, cy - ry * 0.4, 1 + b * 0.8, 1 + b * 0.6, mix(col, '#ffffff', 0.2));
    }

    /* Saçlar */
    function hairBack(G, id, p, hx, hy, view, maxY) {
      if (!FEM[id]) return;
      var bottom = Math.min(hy + 22, maxY || 99);
      for (var y = hy - 5; y <= bottom; y++) {
        var w = 7.6 + Math.sin((y - hy) * 0.7) * 0.8 - (y > hy + 17 ? (y - hy - 17) * 1.1 : 0);
        if (view === 'F') G.rect(Math.round(hx - w), y, Math.round(2 * w), 1, p.hairD);
        else G.rect(Math.round(hx - 7 - Math.sin((y - hy) * 0.7) * 0.8), y, Math.round(w), 1, p.hairD);
      }
    }
    function hairFront(G, id, p, hx, hy, view) {
      var y;
      if (!FEM[id]) {
        if (view === 'F') {
          G.ell(hx, hy - 3, 6.9, 4.9, p.hair, hy - 3);
          var fr = [-6, -5, -3, -2, 0, 1, 3, 4, 5];
          for (var i = 0; i < fr.length; i++) G.put(hx + fr[i], hy - 2, p.hair);
          G.rect(hx - 6, hy - 3, 1, 4, p.hair); G.rect(hx + 5, hy - 3, 1, 4, p.hair);
          G.put(hx - 4, hy - 9, p.hair); G.put(hx - 1, hy - 9, p.hair); G.put(hx + 2, hy - 9, p.hair); G.put(hx - 2, hy - 10, p.hair); G.put(hx + 3, hy - 10, p.hair);
          G.put(hx - 7, hy - 5, p.hair); G.put(hx + 6, hy - 6, p.hair);
          G.rect(hx - 3, hy - 7, 3, 1, p.hairL); G.put(hx + 1, hy - 6, p.hairL); G.put(hx - 5, hy - 5, p.hairL); G.put(hx + 3, hy - 8, p.hairL);
        } else {
          G.ell(hx - 0.5, hy - 3, 6.4, 5, p.hair, hy - 3);
          G.rect(hx - 6, hy - 3, 4, 5, p.hair); G.rect(hx - 5, hy + 2, 2, 1, p.hair);
          G.put(hx + 3, hy - 2, p.hair); G.put(hx + 4, hy - 2, p.hair); G.put(hx + 5, hy - 3, p.hair); G.put(hx + 1, hy - 2, p.hair);
          G.put(hx - 3, hy - 9, p.hair); G.put(hx, hy - 9, p.hair); G.put(hx + 3, hy - 8, p.hair); G.put(hx - 1, hy - 10, p.hair);
          G.put(hx - 7, hy - 4, p.hair); G.put(hx - 7, hy - 1, p.hair);
          G.rect(hx - 3, hy - 7, 3, 1, p.hairL); G.put(hx + 1, hy - 6, p.hairL); G.put(hx - 5, hy - 4, p.hairL);
          G.rect(hx - 2, hy, 2, 2, p.skinS);
        }
      } else {
        if (view === 'F') {
          G.ell(hx, hy - 3, 7.1, 4.9, p.hair, hy - 3);
          G.rect(hx - 5, hy - 2, 3, 1, p.hair); G.rect(hx + 2, hy - 2, 3, 1, p.hair);
          G.put(hx - 5, hy - 1, p.hair); G.put(hx + 4, hy - 1, p.hair);
          for (y = hy - 3; y <= hy + 15; y++) {
            var s = Math.round(Math.sin(y * 0.6) * 0.7);
            G.rect(hx - 8 + s, y, 3, 1, p.hair); G.rect(hx + 5 - s, y, 3, 1, p.hair);
            if ((y - hy) % 4 === 0) { G.put(hx - 7 + s, y, p.hairL); G.put(hx + 6 - s, y, p.hairL); }
          }
          G.put(hx - 1, hy - 7, p.hairD); G.put(hx - 1, hy - 6, p.hairD);
          G.rect(hx - 4, hy - 6, 2, 1, p.hairL); G.rect(hx + 2, hy - 6, 2, 1, p.hairL);
        } else {
          G.ell(hx - 0.5, hy - 3, 6.6, 5, p.hair, hy - 3);
          G.rect(hx - 6, hy - 3, 5, 9, p.hair);
          G.rect(hx + 2, hy - 2, 3, 1, p.hair); G.put(hx + 4, hy - 1, p.hair);
          for (y = hy + 3; y <= hy + 14; y++) G.rect(hx - 4 + Math.round(Math.sin(y * 0.6) * 0.7), y, 3, 1, p.hair);
          G.rect(hx - 3, hy - 7, 3, 1, p.hairL); G.put(hx - 4, hy - 1, p.hairL); G.put(hx - 3, hy + 6, p.hairL);
        }
      }
    }

    /* Gövde */
    function torsoF(G, id, p, sy, hip) {
      G.rect(14, sy, 12, 1, p.top);
      G.rect(13, sy + 1, 14, hip - sy, p.top);
      G.rect(24, sy + 2, 2, hip - sy - 1, p.topS);
      G.rect(14, sy + 2, 1, hip - sy - 4, p.topL);
      if (!FEM[id]) {
        G.rect(18, sy, 4, 1, p.skinS);
        G.rect(17, sy + 1, 6, 1, p.topS);
        G.rect(13, hip - 1, 14, 2, p.topS);
      } else {
        G.rect(17, sy, 6, hip - sy + 1, p.shirt);
        G.rect(21, sy + 1, 2, hip - sy, p.shirtS);
        G.rect(18, sy, 4, 1, p.skinS);
        G.rect(16, sy + 1, 1, hip - sy - 1, p.topS); G.rect(23, sy + 1, 1, hip - sy - 1, p.topS);
        G.rect(13, hip + 1, 4, 1, p.top); G.rect(23, hip + 1, 4, 1, p.top);
      }
      if (FEM[id]) bellyF(G, p, hip, p.coat ? p.top : p.shirt, p.coat ? p.topS : p.shirtS);
      if (p.coat) {
        G.rect(13, hip, 14, 6, p.top); G.rect(24, hip, 2, 6, p.topS); G.rect(13, hip + 5, 14, 1, p.topS);
        G.rect(19, sy + 3, 2, hip - sy + 2, p.topS); G.put(17, sy + 6, '#d9c08a'); G.put(17, sy + 11, '#d9c08a');
        if (p.scarf) { G.rect(15, sy, 10, 2, p.scarf); G.rect(21, sy + 2, 2, 4, p.scarf); }
      }
    }
    function torsoS(G, id, p, sy, hip, lean) {
      if (lean) {
        G.line(lean[0], lean[1], lean[2], lean[3], 6, p.top);
        if (FEM[id]) G.line(lean[0] + 3, lean[1] - 1, lean[2] + 3, lean[3], 2, p.shirt);
        return;
      }
      G.rect(16, sy, 8, hip - sy + 2, p.top);
      G.rect(16, sy, 2, hip - sy + 2, p.topS);
      if (FEM[id]) { G.rect(22, sy, 2, hip - sy - 1, p.shirt); G.rect(15, hip, 9, 2, p.top); bellyS(G, p, hip, p.coat ? p.top : p.shirt, p.coat ? p.topS : p.shirtS); }
      else G.rect(16, hip, 8, 2, p.topS);
      if (p.coat) { G.rect(15, hip, 10, 6, p.top); G.rect(15, hip, 2, 6, p.topS); G.rect(15, hip + 5, 10, 1, p.topS); if (p.scarf) G.rect(17, sy, 8, 2, p.scarf); }
    }
    function legF(G, id, p, a) {
      limb(G, a, 5, p.pants);
      var fx = a[4], fy = a[5];
      if (FEM[id]) { G.rect(fx - 3, fy - 4, 7, 4, p.pants); G.rect(fx - 3, fy - 1, 7, 1, p.pantsL); G.put(fx + 2, fy - 4, p.pantsS); }
      else G.rect(fx - 1, a[3] - 1, 2, 2, p.pantsL);
      G.rect(fx - 2, fy, 5, 2, p.shoe); G.rect(fx - 2, fy + 1, 5, 1, p.shoeS);
    }
    function legS(G, id, p, a, back) {
      var col = back ? p.pantsS : p.pants;
      limb(G, a, 4, col);
      var fx = a[4], fy = a[5];
      if (FEM[id] && a[5] - a[3] > 4) { G.rect(fx - 2, fy - 3, 6, 3, col); G.rect(fx - 2, fy - 1, 6, 1, back ? p.pants : p.pantsL); }
      G.rect(fx - 1, fy, 5, 2, back ? p.shoeS : p.shoe); G.rect(fx - 1, fy + 1, 5, 1, p.shoeS);
    }
    function armF(G, p, a) {
      if (p.short) { limb(G, a, 3, p.skin); limb(G, [a[0], a[1], a[2], a[3], a[2], a[3]], 3, p.top); }
      else limb(G, a, 3, p.top);
      hand(G, p, a[4], a[5]);
    }
    function armS(G, p, a, back) {
      if (p.short) { limb(G, a, 3, back ? p.skinS : p.skin); limb(G, [a[0], a[1], (a[0] + a[2]) / 2, (a[1] + a[3]) / 2, a[2], a[3]], 3, back ? p.topS : p.top); }
      else limb(G, a, 3, back ? p.topS : p.top);
      hand(G, p, a[4], a[5]);
    }

    /* Eşyalar */
    function mug(G, x, y, steam) {
      G.rect(x, y, 3, 3, '#f4f4f4'); G.rect(x, y + 2, 3, 1, '#d4d4d4'); G.put(x + 3, y + 1, '#d4d4d4');
      if (steam === 1) { G.put(x + 1, y - 2, '#eeeeee'); G.put(x, y - 4, '#eeeeee'); }
      if (steam === 2) { G.put(x + 2, y - 2, '#eeeeee'); G.put(x + 1, y - 4, '#eeeeee'); }
    }
    function book(G, x, y, turn) {
      G.rect(x, y, 10, 6, '#a8432f');
      G.rect(x + 1, y, 4, 5, '#f6efdc'); G.rect(x + 5, y, 4, 5, '#ece2c8');
      G.rect(x + 2, y + 1, 2, 1, '#b9ae95'); G.rect(x + 2, y + 3, 2, 1, '#b9ae95'); G.rect(x + 6, y + 2, 2, 1, '#b9ae95');
      if (turn) G.rect(x + 4, y - 2, 3, 4, '#fbf6e9');
    }
    function phones(G, hx, hy) {
      G.rect(hx - 6, hy - 8, 12, 1, '#2a2a2a'); G.put(hx - 7, hy - 7, '#2a2a2a'); G.put(hx + 6, hy - 7, '#2a2a2a');
      G.rect(hx - 8, hy - 6, 1, 5, '#2a2a2a'); G.rect(hx + 7, hy - 6, 1, 5, '#2a2a2a');
      G.rect(hx - 9, hy - 1, 3, 4, '#d9484f'); G.rect(hx + 6, hy - 1, 3, 4, '#d9484f');
    }
    function can(G, x, y, tilt, f) {
      G.rect(x, y, 6, 5, '#4fa37a'); G.rect(x, y + 4, 6, 1, '#3b7d5c');
      G.rect(x + 1, y - 2, 4, 1, '#2f6b4c'); G.put(x + 1, y - 1, '#2f6b4c'); G.put(x + 4, y - 1, '#2f6b4c');
      if (tilt) {
        G.line(x + 6, y + 2, x + 9, y + 5, 1, '#3b7d5c');
        var d = [[10, 7], [11, 10], [10, 13], [11, 16]];
        for (var i = 0; i < d.length; i++) if ((i + f) % 2 === 0) G.put(x + d[i][0], y + d[i][1], '#7ec8ff');
      } else G.line(x + 6, y + 2, x + 9, y - 1, 1, '#3b7d5c');
    }

    /* ---------- Duruşlar ---------- */
    function cp(o) { var r = {}; for (var n in o) r[n] = o[n]; return r; }
    var FST = { view: 'F', hx: 20, hy: 13, sy: 21, hip: 37,
      armL: [13, 23, 12, 29, 12, 34], armR: [26, 23, 27, 29, 27, 34],
      legL: [17, 38, 17, 45, 17, 51], legR: [22, 38, 22, 45, 22, 51] };
    var FSIT = { view: 'F', hx: 20, hy: 20, sy: 28, hip: 44, sit: true,
      armL: [13, 30, 13, 36, 16, 42], armR: [26, 30, 26, 36, 23, 42],
      legL: [17, 44, 17, 47, 17, 51], legR: [22, 44, 22, 47, 22, 51] };
    var SST = { view: 'S', hx: 20, hy: 13, sy: 21, hip: 37,
      armB: [19, 23, 19, 29, 20, 34], armF: [19, 23, 19, 29, 20, 34],
      legB: [18, 38, 18, 45, 18, 51], legF: [20, 38, 20, 45, 20, 51] };
    var SSIT = { view: 'S', hx: 20, hy: 19, sy: 27, hip: 43, sit: true,
      armB: [19, 29, 21, 35, 25, 37], armF: [19, 29, 21, 35, 25, 37],
      legB: [18, 43, 25, 43, 25, 51], legF: [20, 43, 27, 43, 27, 51] };
    function with_(base, o) { var r = cp(base); for (var n in o) r[n] = o[n]; return r; }

    var POSES = {
      stand: function () { return FST; },
      blink: function () { return with_(FST, { eyes: 'c' }); },
      wave1: function () { return with_(FST, { armR: [26, 23, 29, 18, 29, 12], mouth: 'o' }); },
      wave2: function () { return with_(FST, { armR: [26, 23, 30, 18, 31, 13], mouth: 'o' }); },
      up: function () { return with_(FST, { armL: [13, 23, 12, 16, 14, 10], armR: [26, 23, 27, 16, 25, 10], eyes: 'c' }); },
      yawn: function () { return with_(FST, { armL: [13, 23, 12, 16, 14, 10], armR: [26, 23, 27, 16, 25, 10], eyes: 'c', mouth: 'o' }); },
      jackA: function () { return with_(FST, { armL: [13, 23, 9, 18, 8, 12], armR: [26, 23, 30, 18, 31, 12], legL: [17, 38, 15, 45, 13, 51], legR: [22, 38, 24, 45, 26, 51], dy: -2 }); },
      tree: function () { return with_(FST, { armL: [13, 23, 15, 16, 18, 10], armR: [26, 23, 24, 16, 21, 10], legR: [22, 38, 27, 42, 21, 45], eyes: 'c' }); },
      mug: function (f) { return with_(FST, { armR: [26, 23, 27, 29, 23, 30], prop: ['mug', 22, 28, f % 3], eyes: 'o' }); },
      mugL: function (f) { return with_(FST, { armR: [26, 23, 27, 29, 23, 30], prop: ['mug', 22, 28, f % 3], eyes: 'l' }); },
      sip: function () { return with_(FST, { armR: [26, 23, 27, 25, 22, 18], prop: ['mug', 21, 16, 0], eyes: 'c' }); },
      sstand: function () { return SST; },
      water0: function () { return with_(SST, { armF: [19, 23, 22, 28, 25, 30], prop: ['can', 25, 29, 0, 0] }); },
      water1: function (f) { return with_(SST, { armF: [19, 23, 22, 28, 25, 31], prop: ['can', 25, 30, 1, f] }); },
      sitRest: function () { return FSIT; },
      sitBlink: function () { return with_(FSIT, { eyes: 'c' }); },
      read0: function () { return with_(FSIT, { armL: [13, 30, 14, 37, 16, 37], armR: [26, 30, 25, 37, 23, 37], prop: ['book', 15, 33, 0], eyes: 'c' }); },
      read1: function () { return with_(FSIT, { armL: [13, 30, 14, 37, 16, 37], armR: [26, 30, 25, 37, 23, 37], prop: ['book', 15, 33, 1], eyes: 'c' }); },
      tv: function () { return with_(FSIT, { eyes: 'r' }); },
      tvLaugh: function () { return with_(FSIT, { eyes: 'c', mouth: 'o', dy: -1 }); },
      sitMug: function (f) { return with_(FSIT, { armR: [26, 30, 26, 36, 23, 37], prop: ['mug', 22, 35, f % 3], eyes: 'r' }); },
      sitSip: function () { return with_(FSIT, { armR: [26, 30, 26, 32, 22, 25], prop: ['mug', 21, 23, 0], eyes: 'c' }); },
      music0: function () { return with_(FSIT, { eyes: 'c', phones: true }); },
      music1: function () { return with_(FSIT, { eyes: 'c', phones: true, dy: 1, mouth: 'o' }); },
      ssit: function () { return SSIT; },
      sread0: function () { return with_(SSIT, { armB: [19, 29, 22, 34, 26, 33], armF: [19, 29, 23, 35, 27, 33], prop: ['book', 24, 28, 0], eyes: 'c' }); },
      sread1: function () { return with_(SSIT, { armB: [19, 29, 22, 34, 26, 33], armF: [19, 29, 23, 35, 27, 32], prop: ['book', 24, 28, 1] }); },
      type0: function () { return with_(SSIT, { armB: [19, 29, 22, 35, 27, 35], armF: [19, 29, 23, 35, 28, 33] }); },
      type1: function () { return with_(SSIT, { armB: [19, 29, 22, 35, 27, 33], armF: [19, 29, 23, 35, 28, 35] }); },
      eat0: function () { return with_(SSIT, { armB: [19, 29, 22, 35, 27, 35], armF: [19, 29, 23, 35, 28, 35] }); },
      eat1: function () { return with_(SSIT, { armB: [19, 29, 22, 35, 27, 35], armF: [19, 29, 24, 32, 23, 23], mouth: 'o' }); },
      crouch0: function () { return { view: 'S', hx: 22, hy: 23, sy: 0, hip: 41, lean: [19, 41, 21, 30], sit: true, armB: [21, 31, 23, 38, 25, 45], armF: [21, 31, 25, 38, 27, 46], legB: [18, 42, 22, 50, 15, 51], legF: [20, 42, 26, 44, 25, 51] }; },
      crouch1: function () { return { view: 'S', hx: 22, hy: 23, sy: 0, hip: 41, lean: [19, 41, 21, 30], sit: true, armB: [21, 31, 23, 38, 25, 45], armF: [21, 31, 25, 39, 28, 48], legB: [18, 42, 22, 50, 15, 51], legF: [20, 42, 26, 44, 25, 51] }; },
      dig0: function () { return with_(SST, { armF: [19, 23, 23, 28, 26, 31], armB: [19, 23, 22, 29, 24, 33], prop: ['shovel', 25, 27, 32, 51] }); },
      dig1: function () { return with_(SST, { dy: 1, armF: [19, 24, 24, 30, 27, 35], armB: [19, 24, 22, 31, 25, 37], prop: ['shovel', 26, 30, 34, 52] }); },
      curl0: function () { return with_(FST, { armL: [13, 23, 12, 29, 13, 34], armR: [26, 23, 29, 27, 26, 21], prop: ['db', 13, 34, 26, 21], mouth: 'o' }); },
      curl1: function () { return with_(FST, { armL: [13, 23, 10, 27, 14, 21], armR: [26, 23, 27, 29, 27, 34], prop: ['db', 14, 21, 27, 34] }); },
      hug: function () { return with_(SST, { armF: [19, 23, 24, 26, 29, 24], armB: [19, 23, 23, 27, 28, 26], eyes: 'c', mouth: 'o' }); },
      lookUp: function () { return with_(FST, { eyes: 'u' }); },
      point: function () { return with_(FST, { eyes: 'u', armR: [26, 23, 29, 17, 31, 10], mouth: 'o' }); },
      paint0: function () { return with_(SST, { armB: [19, 23, 21, 29, 24, 30], armF: [19, 23, 24, 23, 28, 19], prop: ['paint', 28, 19] }); },
      paint1: function () { return with_(SST, { armB: [19, 23, 21, 29, 24, 30], armF: [19, 23, 24, 25, 28, 24], prop: ['paint', 28, 24] }); },
      stir0: function () { return with_(FST, { armR: [26, 23, 26, 29, 22, 31], eyes: 'o' }); },
      stir1: function () { return with_(FST, { armR: [26, 23, 27, 29, 25, 32], eyes: 'o' }); },
      scope: function () { return with_(SST, { armF: [19, 23, 23, 27, 27, 25], armB: [19, 23, 22, 28, 26, 27], eyes: 'c' }); },
      recline: function () { return { view: 'S', hx: 12, hy: 27, sy: 0, hip: 0, lean: [19, 43, 14, 34], sit: true,
        armB: [15, 35, 18, 40, 22, 43], armF: [15, 35, 18, 41, 23, 43],
        legB: [19, 44, 27, 45, 35, 45], legF: [20, 44, 28, 44, 36, 43], eyes: 'c' }; },
      reclineOpen: function () { return { view: 'S', hx: 12, hy: 27, sy: 0, hip: 0, lean: [19, 43, 14, 34], sit: true,
        armB: [15, 35, 18, 40, 22, 43], armF: [15, 35, 18, 41, 23, 43],
        legB: [19, 44, 27, 45, 35, 45], legF: [20, 44, 28, 44, 36, 43], eyes: 'o' }; }
    };

    /* ---------- Gerçek adım döngüsü (8 kare) ----------
       Her bacak: yerde geriye kayan basma evresi + havada öne salınan adım evresi.
       Diz, kalça ile ayak arasında ters kinematikle (ikKnee) öne bükülür.
       Kollar aynı taraftaki bacağın tersine sallanır; gövde geçiş anında 1 px yükselir. */
    var STRIDE = 5, LIFT = 3;
    function footAt(ph, hipX, S, lift, gy) {
      ph = ph - Math.floor(ph);
      if (ph < 0.5) return [hipX + S - 4 * S * ph, gy];
      var q = (ph - 0.5) / 0.5;
      return [hipX - S + 2 * S * q, gy - lift * Math.sin(Math.PI * q)];
    }
    function walkPose(i) {
      var ph = i / 8, dy = (i % 4 === 2) ? -1 : 0, hipY = 38 + dy;
      function leg(hx, p2) {
        var f = footAt(p2, hx, STRIDE, LIFT, 51), kn = ikKnee(hx, hipY, f[0], f[1], 7, 7);
        return [hx, hipY, kn[0], kn[1], Math.round(f[0]), Math.round(f[1])];
      }
      var sw = Math.cos(2 * Math.PI * ph);
      return with_(SST, { dy: dy, legsAbs: true,
        legF: leg(20, ph), legB: leg(18, ph + 0.5),
        armF: [19, 23, Math.round(19 - 2 * sw), 29, Math.round(19 - 4.5 * sw), 33],
        armB: [19, 23, Math.round(19 + 2 * sw), 29, Math.round(19 + 4.5 * sw), 33] });
    }
    for (var wi = 0; wi < 8; wi++) POSES['walk' + wi] = (function (i) { return function () { return walkPose(i); }; })(wi);

    function drawFigure(G, id, s) {
      var p = palOf(id), dy = s.dy || 0;
      var hy = s.hy + dy, sy = s.sy + dy, hip = s.hip + dy;
      function sh(a) { return [a[0], a[1] + dy, a[2], a[3] + dy, a[4], a[5] + (s.sit ? 0 : dy)]; }
      function shL(a) { return s.legsAbs ? a : sh(a); }
      var hx = s.hx;
      if (s.view === 'F') {
        hairBack(G, id, p, hx, hy, 'F', hip - 2);
        G.rect(15, hip - 1, 10, 3, p.pants);
        legF(G, id, p, sh(s.legL)); legF(G, id, p, sh(s.legR));
        torsoF(G, id, p, sy, hip);
        armF(G, p, sh(s.armL)); armF(G, p, sh(s.armR));
        headF(G, p, hx, hy, s);
        hairFront(G, id, p, hx, hy, 'F');
        if (s.phones) phones(G, hx, hy);
      } else {
        hairBack(G, id, p, hx, hy, 'S', hip - 2);
        armS(G, p, sh(s.armB), true);
        legS(G, id, p, shL(s.legB), true);
        legS(G, id, p, shL(s.legF), false);
        torsoS(G, id, p, sy, hip, s.lean);
        headS(G, p, hx, hy, s);
        hairFront(G, id, p, hx, hy, 'S');
        if (s.armF) armS(G, p, sh(s.armF), false);
      }
      if (s.prop) {
        var q = s.prop;
        if (q[0] === 'mug') mug(G, q[1], q[2] + dy, q[3]);
        if (q[0] === 'book') book(G, q[1], q[2] + dy, q[3]);
        if (q[0] === 'can') can(G, q[1], q[2] + dy, q[3], q[4]);
        if (q[0] === 'db') {
          var hs = [[q[1], q[2]], [q[3], q[4]]];
          for (var di = 0; di < 2; di++) { var dx = hs[di][0], dyy = hs[di][1]; G.rect(dx - 3, dyy - 1, 7, 2, '#55555c'); G.rect(dx - 4, dyy - 2, 2, 4, '#26262b'); G.rect(dx + 3, dyy - 2, 2, 4, '#26262b'); }
        }
        if (q[0] === 'shovel') { G.line(q[1], q[2], q[3], q[4] - 2, 1, '#8a6a3a'); G.rect(q[3] - 1, q[4] - 3, 3, 4, '#9aa0a6'); G.put(q[3], q[4] - 3, '#c9cdd2'); }
        if (q[0] === 'paint') {
          G.ell(23, 31, 3.2, 2.2, '#e9d7b0'); G.put(22, 30, '#e2483a'); G.put(24, 30, '#3d6fb8'); G.put(23, 32, '#f0c05a'); G.put(25, 31, '#5aa05a');
          G.line(q[1], q[2], q[1] + 2, q[2] - 4, 1, '#8a5530'); G.put(q[1] + 2, q[2] - 5, '#e2483a');
        }
      }
    }

    /* Bisiklet sürüş duruşu — pedal açısına göre bacaklar */
    function ikKnee(hx, hy, fx, fy, L1, L2) {
      var dx = fx - hx, dy = fy - hy, d = Math.sqrt(dx * dx + dy * dy);
      if (d > L1 + L2 - 0.1) d = L1 + L2 - 0.1;
      var a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
      var bx = hx + a * dx / d, by = hy + a * dy / d, px = -dy / d, py = dx / d;
      if (px < 0) { px = -px; py = -py; }
      return [Math.round(bx + h * px), Math.round(by + h * py)];
    }
    function rideFigure(G, id, f) {
      var p = palOf(id), th = f * Math.PI / 4, cx = 21, cy = 44, r = 4, hip = [15, 30];
      var hx = 27, hy = 14;
      hairBack(G, id, p, hx, hy, 'S', 31);
      armS(G, p, [22, 22, 26, 25, 31, 28], true);
      function leg(i) {
        var a = th + (i === 0 ? Math.PI : 0);
        var fx = Math.round(cx + r * Math.cos(a)), fy = Math.round(cy + r * Math.sin(a)), kn = ikKnee(hip[0], hip[1], fx, fy, 9, 10);
        var back = i === 0, col = back ? p.pantsS : p.pants;
        limb(G, [hip[0], hip[1], kn[0], kn[1], fx, fy - 1], 3, col);
        G.rect(fx - 1, fy - 1, 4, 2, back ? p.shoeS : p.shoe);
      }
      leg(0);
      torsoS(G, id, p, 0, 0, [17, 29, 22, 23]);
      if (FEM[id] && bellySize()) { var bb = bellySize(), bc = p.coat ? p.top : p.shirt, bcS = p.coat ? p.topS : p.shirtS;
        G.ell(21 + bb, 27.5, 2 + 2 * bb, 2 + 1.2 * bb, bcS); G.ell(20.8 + bb, 27.2, 1.6 + 2 * bb, 1.6 + 1.2 * bb, bc); }
      headS(G, p, hx, hy, { eyes: 'o' });
      hairFront(G, id, p, hx, hy, 'S');
      leg(1);
      armS(G, p, [22, 23, 27, 26, 31, 28], false);
    }
    function lieFigure(G, id, withBook) {
      var p = palOf(id);
      limb(G, [24, 46, 31, 46, 38, 45], 4, p.pantsS);
      limb(G, [24, 44, 31, 44, 38, 43], 4, p.pants);
      G.rect(38, 38, 2, 6, p.shoe); G.rect(39, 38, 1, 6, p.shoeS);
      G.rect(11, 40, 15, 7, p.top); G.rect(11, 46, 15, 1, p.topS);
      if (FEM[id]) G.rect(11, 40, 15, 2, p.shirt);
      if (FEM[id]) { G.rect(0, 35, 6, 12, p.hairD); }
      headF(G, p, 6, 41, { eyes: 'c' });
      hairFront(G, id, p, 6, 41, 'F');
      if (withBook) { limb(G, [14, 41, 15, 37, 17, 35], 3, p.top); hand(G, p, 17, 35); book(G, 13, 31, 0); }
      else { limb(G, [14, 41, 18, 43, 22, 42], 3, p.top); hand(G, p, 22, 42); }
    }
    function sprite(id, key, f, flip, out) {
      out = out || 'sweater';
      var ck = id + '|' + key + '|' + (f || 0) + '|' + (flip ? 1 : 0) + '|' + out + (id === 'filiz' ? '|' + Math.round(bellySize() * 20) : '');
      if (cache[ck]) return cache[ck];
      CURPAL = getPal(id, out);
      var G;
      if (key === 'ride') { G = new Grid(40, 56); rideFigure(G, id, f); }
      else if (key === 'lie' || key === 'lieRead') { G = new Grid(42, 56); lieFigure(G, id, key === 'lieRead'); }
      else if (key === 'sideHead') {
        G = new Grid(40, 30); var ps = palOf(id);
        hairBack(G, id, ps, 20, 13, 'S', 26); headS(G, ps, 20, 13, { eyes: 'o' }); hairFront(G, id, ps, 20, 13, 'S');
      }
      else if (key === 'sleepHead' || key === 'swimHead') {
        G = new Grid(40, 30);
        var p = palOf(id);
        hairBack(G, id, p, 20, 13, 'F', 24);
        headF(G, p, 20, 13, { eyes: key === 'swimHead' ? 'o' : 'c', mouth: key === 'swimHead' ? 'o' : '' });
        hairFront(G, id, p, 20, 13, 'F');
      } else { G = new Grid(40, 56); drawFigure(G, id, POSES[key](f || 0)); }
      textureFig(G, id, CURPAL, out);
      G.shadeEdges(true);
      G.outline();
      var c = G.toCanvas(flip);
      cache[ck] = c;
      return c;
    }
