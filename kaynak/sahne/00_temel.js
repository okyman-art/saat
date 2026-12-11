  /* =====================================================================
     SAHNE 1 — Ormanda bahçeli, çatı katlı ev. Okan ve Filiz burada yaşıyor.
     HER ŞEY koddan çizilir. Tek piksel ölçeği: sahne önce mantıksal
     çözünürlükte (512 x ~384) küçük bir tuvale (fb) çizilir, sonra tek
     drawImage ile ekrana k kat büyütülür. Konuşma balonları tam çözünürlükte.
     Sabit katmanlar (gökyüzü, orman, ev kabuğu, yol) önbellekte tutulur.
     ES5 ZORUNLU (iOS 12): let/const/ok fonksiyonu/şablon metni YOK.
     ===================================================================== */
  var Scene = (function () {
    var cv = $('scene'), ctx = cv.getContext('2d');
    var fb = document.createElement('canvas'), g = fb.getContext('2d');
    var P = 2, dpr = 1, k = 4, LW = 512, LH = 384, ox = 0, oy = 0;
    var IW = 512, IH = 397;
    var running = false, timer = null, frame = 0;
    var wcode = -1, TEMP = null, who = 'ikisi', chars = [], cache = {}, placed = [], stars = [];
    var FEET = 53, lastW = 0, lastH = 0;
    var D = g; /* etkin çizim bağlamı (fb ya da bir önbellek tuvali) */

    /* ---------- Renk yardımcıları ---------- */
    function rgbOf(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
    function hexOf(r, g2, b) {
      function t(v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }
      return '#' + t(r) + t(g2) + t(b);
    }
    var mixMemo = {};
    function mix(a, b, f) {
      var key = a + b + f;
      if (mixMemo[key]) return mixMemo[key];
      var A = rgbOf(a), B = rgbOf(b);
      return (mixMemo[key] = hexOf(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f));
    }
    function darken(c) { return mix(c, '#140c12', 0.66); }
    function shadeHex(c, f) { return mix(c, f < 0 ? '#000000' : '#ffffff', Math.abs(f)); }
    function rgba(h, a) { var c = rgbOf(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

    /* ---------- Ortak palet (tüm sahne bu renklerle çizilir) ---------- */
    var PAL = {
      ink: '#2b1b14', inkS: '#3d2a20',
      woodD: '#5a3520', wood: '#7e4b2b', woodM: '#9c6236', woodL: '#bd8048', woodLL: '#dba566',
      roofD: '#5e2419', roof: '#83331f', roofM: '#a2452a', roofL: '#c25c38',
      sideD: '#b9a37c', side: '#dccaa2', sideL: '#efe3c4',
      stoneD: '#6e6a66', stone: '#93908a', stoneL: '#b9b5ad',
      brickD: '#7a3524', brick: '#9e4a32', brickL: '#c06848',
      grassD: '#3d6e32', grass: '#5a9440', grassL: '#7cb452', grassLL: '#9ccc62',
      leafD: '#2c5530', leaf: '#43803c', leafL: '#6aaa48', leafLL: '#94c95a',
      pineD: '#173a30', pine: '#24573f', pineL: '#3a7a52',
      haze: '#7fa894', hazeL: '#9dbfa8', hazeD: '#668f7e',
      asph: '#4b4b55', asphL: '#575762', asphD: '#3d3d46', dash: '#e9d9a0',
      curb: '#bdb8ac', curbD: '#8f8a80', walk: '#cfc5b2', walkD: '#b2a894', walkL: '#e0d8c6',
      water: '#4fb3dd', waterL: '#7ed0f0', waterD: '#3590c0', waterLL: '#c4ecff',
      glass: '#a9d8ef', glassL: '#d9f1ff', glassD: '#7fb6d6',
      white: '#ffffff', cream: '#f6eedb', black: '#1c1c22',
      metal: '#9aa0a8', metalL: '#c8ccd2', metalD: '#5e636c',
      red: '#c93a32', redL: '#e85a48', redD: '#922a24',
      yel: '#f2c040', yelL: '#ffe07a', orange: '#e8823a',
      blue: '#3a6fb8', blueL: '#5e95d8', blueD: '#2a4f86',
      pink: '#e07a98', purple: '#8a5ab8', teal: '#2f9e94'
    };

    /* ---------- Piksel ızgarası (her hücre = 1 mantıksal piksel) ---------- */
    function Grid(w, h) { this.w = w; this.h = h; this.c = new Array(w * h); }
    Grid.prototype.put = function (x, y, col) {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      this.c[y * this.w + x] = col;
    };
    Grid.prototype.get = function (x, y) {
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null;
      return this.c[y * this.w + x] || null;
    };
    Grid.prototype.rect = function (x, y, w, h, col) {
      for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.put(x + i, y + j, col);
    };
    Grid.prototype.ell = function (cx, cy, rx, ry, col, ymax) {
      for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        if (ymax !== undefined && y > ymax) continue;
        for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          var dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
          if (dx * dx + dy * dy <= 1) this.put(x, y, col);
        }
      }
    };
    Grid.prototype.line = function (x0, y0, x1, y1, th, col) {
      var d = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), n = Math.max(1, Math.ceil(d * 2));
      var h0 = Math.floor((th - 1) / 2);
      for (var i = 0; i <= n; i++) {
        var t = i / n, bx = Math.round(x0 + (x1 - x0) * t) - h0, by = Math.round(y0 + (y1 - y0) * t) - h0;
        for (var j = 0; j < th; j++) for (var q = 0; q < th; q++) this.put(bx + q, by + j, col);
      }
    };
    /* Halka (tekerlek lastiği vb.) */
    Grid.prototype.ring = function (cx, cy, r0, r1, col) {
      for (var y = Math.floor(cy - r1 - 1); y <= Math.ceil(cy + r1 + 1); y++) for (var x = Math.floor(cx - r1 - 1); x <= Math.ceil(cx + r1 + 1); x++) {
        var dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
        if (d <= r1 && d >= r0) this.put(x, y, col);
      }
    };
    /* Koyu dış çizgi: boş hücrelerden komşusu dolu olanlar komşunun koyusu olur */
    Grid.prototype.outline = function (fixed) {
      var add = [];
      for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) {
        if (this.c[y * this.w + x]) continue;
        var n = this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1);
        if (n) add.push([x, y, fixed || darken(n)]);
      }
      for (var i = 0; i < add.length; i++) this.put(add[i][0], add[i][1], add[i][2]);
    };
    /* Tek yönlü (sol üstten) ışık: sağ ve alt kenarı hafif koyulaştırır */
    Grid.prototype.shadeEdges = function () {
      var w = this.w, set = [];
      for (var y = 0; y < this.h; y++) for (var x = 0; x < w; x++) {
        var c = this.c[y * w + x];
        if (!c) continue;
        if (!this.get(x + 1, y) || !this.get(x, y + 1)) set.push([x, y, mix(c, '#000000', 0.18)]);
      }
      for (var i = 0; i < set.length; i++) this.put(set[i][0], set[i][1], set[i][2]);
    };
    var rgbMemo = {};
    Grid.prototype.toCanvas = function (flip) {
      var c = document.createElement('canvas');
      c.width = this.w; c.height = this.h;
      var cx2 = c.getContext('2d'), im = cx2.createImageData(this.w, this.h), d = im.data;
      for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) {
        var col = this.c[y * this.w + x];
        if (!col) continue;
        var v = rgbMemo[col] || (rgbMemo[col] = rgbOf(col));
        var o = (y * this.w + (flip ? this.w - 1 - x : x)) * 4;
        d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
      }
      cx2.putImageData(im, 0, 0);
      return c;
    };

    /* ---------- Çizim yardımcıları (sahne koordinatı: 512 x 397) ---------- */
    function X(v) { return ox + v; }
    function Y(v) { return oy + v; }
    /* R: sahne koordinatında dikdörtgen */
    function R(x, y, w, h, col) { D.fillStyle = col; D.fillRect(Math.round(ox + x), Math.round(oy + y), w, h); }
    /* A: ekran (mantıksal) koordinatında dikdörtgen */
    function A(x, y, w, h, col) { D.fillStyle = col; D.fillRect(Math.round(x), Math.round(y), w, h); }
    function blit(cvs, x, y) { D.drawImage(cvs, Math.round(x), Math.round(y)); }
    function rand01(seed) { var x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
    function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function mkCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    /* Önbellekli küçük çizimler */
    var iconCv = {};
    function cached(name, fn) { if (!iconCv[name]) iconCv[name] = fn(); return iconCv[name]; }
    /* Satır dizisinden piksel sprite'ı ('.' = boş) */
    function pixSprite(rows, pal, outline, flip) {
      var rw = 0; for (var ri = 0; ri < rows.length; ri++) rw = Math.max(rw, rows[ri].length);
      var G = new Grid(rw + (outline ? 2 : 0), rows.length + (outline ? 2 : 0)), o = outline ? 1 : 0;
      for (var y = 0; y < rows.length; y++) for (var x = 0; x < rows[y].length; x++) { var ch = rows[y].charAt(x); if (ch !== '.') G.put(x + o, y + o, pal[ch]); }
      if (outline) G.outline();
      return { c: G.toCanvas(flip), w: G.w, h: G.h };
    }

    /* ---------- Yerleşim ---------- */
    function layout() {
      var W = window.innerWidth, H = window.innerHeight;
      dpr = window.devicePixelRatio || 1;
      k = Math.max(1, Math.floor(Math.min(W * dpr / IW, H * dpr / 340)));
      P = k / dpr;
      LW = Math.ceil(W * dpr / k); LH = Math.ceil(H * dpr / k);
      cv.width = LW * k; cv.height = LH * k;
      cv.style.width = (LW * P) + 'px'; cv.style.height = (LH * P) + 'px';
      fb.width = LW; fb.height = LH;
      ox = Math.floor((LW - IW) / 2); oy = LH - IH;
      lastW = W; lastH = H;
      STATIC = null; SKYC = {}; moonCv = null;
      stars = [];
      for (var i = 0; i < 70; i++) stars.push([Math.floor(rand01(i + 1) * LW), Math.floor(rand01(i + 101) * Math.max(40, Y(120))), rand01(i + 201) > 0.8 ? 2 : 1]);
    }

    /* ---------- Zaman, gökyüzü, hava ---------- */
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
      var key = Math.round(p * 100);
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
    /* Mevsim: ağaç renkleri ve yaya kıyafetleri için */
    function season() {
      var m = now().getMonth();
      return m === 11 || m <= 1 ? 'kis' : m <= 4 ? 'ilk' : m <= 7 ? 'yaz' : 'guz';
    }
    /* Okan/Filiz kıyafeti: içeride ≥21° tişört, altı kazak; dışarıda <15° palto */
    function outfitOf(c) {
      var t = curT(), outside = c.f === 3 || c.f === 4 || c.biking || c.inCar;
      if (outside && t < 15) return 'coat';
      return t >= 21 ? 'tee' : 'sweater';
    }
