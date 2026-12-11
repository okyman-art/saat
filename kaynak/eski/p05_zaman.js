    /* ---------- Yerleşim ---------- */


    /* ---------- Yerleşim (görsel koordinatları: 512 x 397) ---------- */
    function X(v) { return ox + v; }
    function Y(v) { return oy + v; }
    function rand01(seed) { var x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
    function layout() {
      var W = window.innerWidth, H = window.innerHeight;
      dpr = window.devicePixelRatio || 1;
      k = Math.max(2, Math.floor(Math.min(W * dpr / DW, H * dpr / 340)));
      P = k / dpr;
      LW = Math.ceil(W * dpr / k); LH = Math.ceil(H * dpr / k);
      cv.width = LW * k; cv.height = LH * k;
      cv.style.width = (LW * P) + 'px'; cv.style.height = (LH * P) + 'px';
      ox = Math.floor((LW - IW) / 2); oy = LH - IH;
      lastW = W; lastH = H;
      cache = {}; iconCv = {}; moonCv = null;
      stars = [];
      for (var i = 0; i < 70; i++) stars.push([Math.floor(rand01(i + 1) * LW), Math.floor(rand01(i + 101) * Math.max(40, Y(135))), rand01(i + 201) > 0.8 ? 2 : 1]);
    }
    function hourF() { var d = now(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; }
    function sunTimes() {
      var d = now(), start = new Date(d.getFullYear(), 0, 0);
      var doy = Math.floor((d - start) / 86400000), c = Math.cos(2 * Math.PI * (doy - 172) / 365);
      return [6.95 - 1.45 * c, 18.65 + 2.0 * c];
    }
    function skyPeriod() {
      var h = hourF(), st = sunTimes();
      if (h < st[0] - 0.6 || h > st[1] + 0.7) return 'night';
      if (h < st[0] + 0.6 || h > st[1] - 0.5) return 'dusk';
      return 'day';
    }
    function wcat() {
      var c = wcode;
      if (c < 0) return 'clear';
      if (c >= 71 && c <= 77 || c === 85 || c === 86) return 'snow';
      if (c >= 51 && c <= 67 || c >= 80 && c <= 82 || c >= 95) return 'rain';
      if (c >= 3) return 'cloud';
      return 'clear';
    }
    function weekend() { var d = now().getDay(); return d === 0 || d === 6; }
    function dayKey() { var d = now(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
    function dayRand(tag) { var h = 0; for (var i = 0; i < tag.length; i++) h = (h * 31 + tag.charCodeAt(i)) % 100000; return rand01(dayKey() * 0.001 + h); }
    /* Ay evresi: 0 = yeni ay, 0.5 = dolunay (referans yeni ay: 6 Ocak 2000 18:14 UTC) */
    function moonPhase() {
      var days = (now().getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000;
      var p = (days / 29.530588853) % 1;
      return p < 0 ? p + 1 : p;
    }
    function phaseName(p) {
      if (p < 0.03 || p > 0.97) return 'yeni ay';
      if (p < 0.22) return 'hilal';
      if (p < 0.28) return 'ilk dördün';
      if (p < 0.47) return 'şişkin ay';
      if (p < 0.53) return 'dolunay';
      if (p < 0.72) return 'şişkin ay';
      if (p < 0.78) return 'son dördün';
      return 'hilal';
    }
    function arcPos(frac) {
      return [Math.round(14 + frac * (LW - 28)), Math.round(16 + 80 * (1 - Math.sin(Math.max(0, Math.min(1, frac)) * Math.PI)))];
    }
    function moonInfo() {
      var p = moonPhase(), h = hourF(), T = 12 + p * 24;
      var dh = ((h - T) % 24 + 36) % 24 - 12;
      if (Math.abs(dh) > 6.3 || p < 0.03 || p > 0.97) return null;
      var pos = arcPos((dh + 6.3) / 12.6);
      return { p: p, x: pos[0], y: pos[1] };
    }
    var moonCv = null, moonKey = '';
    function moonCanvas(p) {
      var key = Math.round(p * 100) + '|' + k;
      if (moonCv && moonKey === key) return moonCv;
      var r = 7, G = new Grid(2 * r + 1, 2 * r + 1), wax = p < 0.5;
      for (var y = -r; y <= r; y++) {
        var w = Math.sqrt(r * r - y * y), xt = w * Math.cos(2 * Math.PI * p);
        for (var x = -r; x <= r; x++) {
          if (x * x + y * y > r * r + 0.5) continue;
          var lit = wax ? x >= xt : x <= -xt;
          G.put(x + r, y + r, lit ? '#f4f0d6' : '#2c3763');
        }
      }
      var cr = [[-2, -3], [2, 1], [-3, 2], [1, -4], [3, -1]];
      for (var i = 0; i < cr.length; i++) { var cx = cr[i][0] + r, cy = cr[i][1] + r; if (G.get(cx, cy) === '#f4f0d6') G.put(cx, cy, '#d8d1ad'); }
      moonCv = { c: G.toCanvas(false), r: r }; moonKey = key;
      return moonCv;
    }
    function sunInfo() {
      var h = hourF(), st = sunTimes();
      if (h < st[0] - 0.3 || h > st[1] + 0.3) return null;
      var pos = arcPos((h - st[0] + 0.3) / (st[1] - st[0] + 0.6));
      return { x: pos[0], y: pos[1] };
    }


    var G2 = null;
    function fr(x, y, w, h, col) { G2.fillStyle = col; G2.fillRect(x * k, y * k, w * k, h * k); }
    function box(x, y, w, h, col) {
      fr(x, y, w, h, darken(col));
      fr(x + 1, y + 1, w - 2, h - 2, col);
      fr(x + 1, y + 1, w - 2, 1, mix(col, '#ffffff', 0.28));
      fr(x + 1, y + h - 2, w - 2, 1, mix(col, '#000000', 0.18));
      fr(x + w - 2, y + 2, 1, h - 4, mix(col, '#000000', 0.10));
    }
    function seg(x0, y0, x1, y1) { G2.beginPath(); G2.moveTo((x0 + 0.5) * k, (y0 + 0.5) * k); G2.lineTo((x1 + 0.5) * k, (y1 + 0.5) * k); G2.stroke(); }
    function disc(cx, cy, r, col) {
      for (var y = -r; y <= r; y++) { var w = Math.floor(Math.sqrt(r * r - y * y) + 0.3); fr(cx - w, cy + y, 2 * w + 1, 1, col); }
    }
    function skyColors(sky, wc) {
      if (sky === 'night') return ['#0a1030', '#22305e'];
      if (sky === 'dusk') return ['#4d4588', '#ff9e66'];
      if (wc === 'rain' || wc === 'snow') return ['#6c7c94', '#aab4c2'];
      if (wc === 'cloud') return ['#78aedc', '#c6def0'];
      return ['#58aef0', '#c4e8ff'];
    }
    function skyFill(x, y, w, h, sky, wc) {
      var c = skyColors(sky, wc), n = 32;
      for (var i = 0; i < n; i++) fr(x, y + Math.floor(h * i / n), w, Math.ceil(h / n) + 1, mix(c[0], c[1], i / (n - 1)));
    }


    /* ---------- Görseller ---------- */
    var A = { ready: false, loading: false, bg: null, atlas: null, atlasF: null, AW: 0, a2: null, a2F: null, A2W: 0, filler: null };
    function loadAssets() {
      if (A.loading) return;
      A.loading = true;
      var names = ['bg', 'mask', 'atlas', 'atlas2', 'filler'], im = {}, left = names.length;
      function done() {
        if (--left > 0) return;
        var c = document.createElement('canvas'); c.width = im.bg.width; c.height = im.bg.height;
        var g = c.getContext('2d'); g.drawImage(im.bg, 0, 0);
        g.globalCompositeOperation = 'destination-in'; g.drawImage(im.mask, 0, 0);
        A.bg = c; A.atlas = im.atlas; A.AW = im.atlas.width;
        var f = document.createElement('canvas'); f.width = im.atlas.width; f.height = im.atlas.height;
        var fg = f.getContext('2d'); fg.translate(f.width, 0); fg.scale(-1, 1); fg.drawImage(im.atlas, 0, 0);
        A.atlasF = f;
        A.a2 = im.atlas2; A.A2W = im.atlas2.width;
        var f2 = document.createElement('canvas'); f2.width = im.atlas2.width; f2.height = im.atlas2.height;
        var g2 = f2.getContext('2d'); g2.translate(f2.width, 0); g2.scale(-1, 1); g2.drawImage(im.atlas2, 0, 0);
        A.a2F = f2; A.filler = im.filler; A.ready = true;
      }
      for (var i = 0; i < names.length; i++) {
        var img = new Image(); img.onload = done; img.src = ASSETS[names[i]]; im[names[i]] = img;
      }
    }
    function spr(name, x, y, flip) {
      var a = ATLAS[name];
      if (!a || !A.ready) return;
      var sx = flip ? A.AW - a[0] - a[2] : a[0];
      ctx.drawImage(flip ? A.atlasF : A.atlas, sx, a[1], a[2], a[3], Math.round(x * 2) * k / 2, Math.round(y * 2) * k / 2, a[2] * k / 2, a[3] * k / 2);
    }
    /* atlas2: n = ad, i = kare, x = ayak ortası (görsel koord.), base = zemin */
    function spr2(n, i, x, base, flip) {
      var m = ATLAS2[n]; if (!m || !A.ready) return;
      var a = m.f[i % m.f.length], w = a[2], h = a[3], ax = a[4];
      var dx = flip ? (w - ax) : ax;
      var sx = flip ? A.A2W - a[0] - w : a[0];
      ctx.drawImage(flip ? A.a2F : A.a2, sx, a[1], w, h, Math.round(X(x) * 2 - dx) * k / 2, Math.round(Y(base) * 2 - h + 2) * k / 2, w * k / 2, h * k / 2);
    }
    function s2W(n) { return ATLAS2[n].f[0][2] / 2; }
    function sW(n) { return ATLAS[n][2] / 2; }
    function sH(n) { return ATLAS[n][3] / 2; }
    function patch(name) { var a = ATLAS[name]; spr(name, X(a[4] / 2), Y(a[5] / 2), false); }
    function bgPart(x, y, w, h, dx, dy) {
      ctx.drawImage(A.bg, x * 2, y * 2, w * 2, h * 2, X(dx) * k, Y(dy) * k, w * k, h * k);
    }

    /* ---------- Hava ---------- */
    var MONTHT = [6, 7, 10, 14, 19, 24, 27, 27, 23, 18, 13, 8];
    function curT() { return TEMP === null ? MONTHT[now().getMonth()] : TEMP; }
    function rainy() { var w = wcat(); return w === 'rain' || w === 'snow'; }
    function darkness() {
      var h = hourF(), st = sunTimes(), d;
      if (h < st[0] - 0.7 || h > st[1] + 0.8) return 1;
      if (h < st[0] + 0.5) d = (st[0] + 0.5 - h) / 1.2;
      else if (h > st[1] - 0.4) d = (h - (st[1] - 0.4)) / 1.2;
      else d = 0;
      return Math.max(0, Math.min(1, d));
    }
    function outfitOf(c) {
      var t = curT(), outside = c.f === 3 || c.f === 4 || c.biking || c.inCar;
      if (outside && t < 15) return 'coat';
      return t >= 21 ? 'tee' : 'sweater';
    }
    function pedOutfit() { var t = curT(); return t < 15 ? 'coat' : t >= 21 ? 'tee' : 'sweater'; }
