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

    /* ---------- Piksel ızgarası ----------
       API mantıksal piksel cinsinden (eski çizimler aynen çalışır), içeride HR=2 kat ince ızgara tutulur.
       put = 2x2 blok, px = tek ince piksel (0.5 adımlı koordinat). Dış çizgi 1 ince piksel. */
    var HR = 4, FS = /[?&]q=2/.test(location.search) ? 2 : 4; /* HR: ızgara inceliği, FS: çizim tamponu ölçeği (iPad'de 1 ince piksel = 1 ekran noktası) */
    function Grid(w, h) { this.w = w; this.h = h; this.W = w * HR; this.H = h * HR; this.c = new Array(this.W * this.H); }
    Grid.prototype.P = function (X, Y, col) {
      if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) return;
      this.c[Y * this.W + X] = col;
    };
    Grid.prototype.G = function (X, Y) {
      if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) return null;
      return this.c[Y * this.W + X] || null;
    };
    Grid.prototype.put = function (x, y, col) {
      x = Math.round(x) * HR; y = Math.round(y) * HR;
      for (var j = 0; j < HR; j++) for (var i = 0; i < HR; i++) this.P(x + i, y + j, col);
    };
    /* tek ince piksel: x,y mantıksal (0.5 adımlı) */
    Grid.prototype.px = function (x, y, col) { this.P(Math.floor(x * HR + 1e-6), Math.floor(y * HR + 1e-6), col); };
    /* ince piksel dikdörtgeni (0.5 adımlı konum/boyut) */
    Grid.prototype.get = function (x, y) { return this.G(Math.round(x) * HR, Math.round(y) * HR); };
    Grid.prototype.rect = function (x, y, w, h, col) {
      var X0 = Math.round(x * HR), X1 = Math.round((x + w) * HR), Y0 = Math.round(y * HR), Y1 = Math.round((y + h) * HR);
      for (var Y = Y0; Y < Y1; Y++) for (var X = X0; X < X1; X++) this.P(X, Y, col);
    };
    Grid.prototype.ell = function (cx, cy, rx, ry, col, ymax) {
      var Y0 = Math.floor((cy - ry) * HR) - 1, Y1 = Math.ceil((cy + ry) * HR) + 1, X0 = Math.floor((cx - rx) * HR) - 1, X1 = Math.ceil((cx + rx) * HR) + 1;
      for (var Y = Y0; Y <= Y1; Y++) {
        if (ymax !== undefined && Math.floor(Y / HR) > ymax) continue;
        for (var X = X0; X <= X1; X++) {
          var dx = ((X + 0.5) / HR - cx) / rx, dy = ((Y + 0.5) / HR - cy) / ry;
          if (dx * dx + dy * dy <= 1) this.P(X, Y, col);
        }
      }
    };
    /* kalın çizgi: yuvarlak fırça (çap = th mantıksal piksel) */
    Grid.prototype.line = function (x0, y0, x1, y1, th, col) {
      var h0 = Math.floor((th - 1) / 2), off = 0.5 + th / 2 - h0 - 0.5;
      var ax = x0 + off, ay = y0 + off, bx = x1 + off, by = y1 + off;
      var d = Math.max(Math.abs(bx - ax), Math.abs(by - ay)), n = Math.max(1, Math.ceil(d * HR * 2)), r = th * HR / 2, r2 = r * r;
      for (var i = 0; i <= n; i++) {
        var t = i / n, cx = (ax + (bx - ax) * t) * HR, cy = (ay + (by - ay) * t) * HR;
        for (var Y = Math.floor(cy - r); Y <= Math.ceil(cy + r); Y++) for (var X = Math.floor(cx - r); X <= Math.ceil(cx + r); X++) {
          var ex = X + 0.5 - cx, ey = Y + 0.5 - cy;
          if (ex * ex + ey * ey <= r2 + 0.3) this.P(X, Y, col);
        }
      }
    };
    /* Halka (tekerlek lastiği vb.) */
    Grid.prototype.ring = function (cx, cy, r0, r1, col) {
      for (var Y = Math.floor((cy - r1 - 1) * HR); Y <= Math.ceil((cy + r1 + 1) * HR); Y++) for (var X = Math.floor((cx - r1 - 1) * HR); X <= Math.ceil((cx + r1 + 1) * HR); X++) {
        var dx = (X + 0.5) / HR - cx, dy = (Y + 0.5) / HR - cy, d = Math.sqrt(dx * dx + dy * dy);
        if (d <= r1 && d >= r0) this.P(X, Y, col);
      }
    };
    /* Koyu dış çizgi (1 ince piksel): boş hücrelerden komşusu dolu olanlar komşunun koyusu olur */
    Grid.prototype.outline = function (fixed, wid) {
      var add = [], W = this.W, w = wid || 2;
      for (var Y = 0; Y < this.H; Y++) for (var X = 0; X < W; X++) {
        if (this.c[Y * W + X]) continue;
        var n = null;
        for (var r = 1; r <= w && !n; r++) n = this.G(X - r, Y) || this.G(X + r, Y) || this.G(X, Y - r) || this.G(X, Y + r) || (r < w ? (this.G(X - r, Y - r) || this.G(X + r, Y + r) || this.G(X + r, Y - r) || this.G(X - r, Y + r)) : null);
        if (n) add.push(X, Y, fixed || darken(n));
      }
      for (var i = 0; i < add.length; i += 3) this.P(add[i], add[i + 1], add[i + 2]);
    };
    /* Tek yönlü (sol üstten) ışık: sağ ve alt kenar koyu, sol ve üst kenar açık (1 ince piksel) */
    /* Doku: belirli bir renge sahip hücreleri fn(X,Y,x,y) ile yeniden renklendir (null = dokunma) */
    Grid.prototype.tex = function (col, fn) {
      if (!col) return;
      for (var Y = 0; Y < this.H; Y++) for (var X = 0; X < this.W; X++) {
        if (this.c[Y * this.W + X] !== col) continue;
        var r = fn(X, Y, (X + 0.5) / HR, (Y + 0.5) / HR);
        if (r) this.c[Y * this.W + X] = r;
      }
    };
    Grid.prototype.shadeEdges = function (rim) {
      var W = this.W, set = [];
      for (var Y = 0; Y < this.H; Y++) for (var X = 0; X < W; X++) {
        var c = this.c[Y * W + X];
        if (!c) continue;
        /* sağ/alt kenara uzaklık (en çok 3) → yumuşak koyulaşma; sol/üst kenar → ince parlaklık */
        var dr = 0; while (dr < 3 && this.G(X + dr + 1, Y) && this.G(X, Y + dr + 1)) dr++;
        if (dr < 3) { set.push(X, Y, mix(c, '#000000', [0.24, 0.14, 0.07][dr])); continue; }
        if (rim) { var dl = 0; while (dl < 2 && this.G(X - dl - 1, Y) && this.G(X, Y - dl - 1)) dl++; if (dl < 2) set.push(X, Y, mix(c, '#ffffff', [0.22, 0.1][dl])); }
      }
      for (var i = 0; i < set.length; i += 3) this.P(set[i], set[i + 1], set[i + 2]);
    };
    var rgbMemo = {};
    Grid.prototype.toCanvas = function (flip) {
      var c = document.createElement('canvas'), W = this.W, H = this.H;
      c.width = W; c.height = H; c.hr = HR;
      var cx2 = c.getContext('2d'), im = cx2.createImageData(W, H), d = im.data;
      for (var Y = 0; Y < H; Y++) for (var X = 0; X < W; X++) {
        var col = this.c[Y * W + X];
        if (!col) continue;
        var v = rgbMemo[col] || (rgbMemo[col] = rgbOf(col));
        var o = (Y * W + (flip ? W - 1 - X : X)) * 4;
        d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = v.length > 3 ? v[3] : 255;
      }
      cx2.putImageData(im, 0, 0);
      return c;
    };

    /* ---------- Çizim yardımcıları (sahne koordinatı: 512 x 397) ---------- */
    function X(v) { return ox + v; }
    function Y(v) { return oy + v; }
    /* R: sahne koordinatında dikdörtgen */
    function R(x, y, w, h, col) { var x0 = Math.round((ox + x) * FS), y0 = Math.round((oy + y) * FS), x1 = Math.round((ox + x + w) * FS), y1 = Math.round((oy + y + h) * FS); if (x1 > x0 && y1 > y0) { D.fillStyle = col; D.fillRect(x0 / FS, y0 / FS, (x1 - x0) / FS, (y1 - y0) / FS); } }
    /* A: ekran (mantıksal) koordinatında dikdörtgen */
    function A(x, y, w, h, col) { var x0 = Math.round(x * FS), y0 = Math.round(y * FS), x1 = Math.max(x0 + 1, Math.round((x + w) * FS)), y1 = Math.max(y0 + 1, Math.round((y + h) * FS)); D.fillStyle = col; D.fillRect(x0 / FS, y0 / FS, (x1 - x0) / FS, (y1 - y0) / FS); }
    function blit(cvs, x, y) {
      if (cvs.hr) D.drawImage(cvs, Math.round(x * FS) / FS, Math.round(y * FS) / FS, cvs.width / cvs.hr, cvs.height / cvs.hr);
      else D.drawImage(cvs, Math.round(x), Math.round(y));
    }
    /* yatay aynalı çiz (x = sol kenar) */
    function blitFlip(cvs, x, y) {
      var w = cvs.hr ? cvs.width / cvs.hr : cvs.width, h = cvs.hr ? cvs.height / cvs.hr : cvs.height;
      D.save(); D.translate(Math.round(x * FS) / FS + w, Math.round(y * FS) / FS); D.scale(-1, 1); D.drawImage(cvs, 0, 0, w, h); D.restore();
    }
    /* ince çözünürlüklü tuval (mantıksal w x h) + ölçekli bağlam */
    function mkHi(w, h) { var c = mkCanvas(w * FS, h * FS); c.hr = FS; var x = c.getContext('2d'); x.setTransform(FS, 0, 0, FS, 0, 0); x.imageSmoothingEnabled = false; x.webkitImageSmoothingEnabled = false; return c; }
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
      k = 2 * Math.max(1, Math.floor(Math.min(W * dpr / (IW * 2), H * dpr / 680)));
      P = k / dpr;
      LW = Math.ceil(W * dpr / k); LH = Math.ceil(H * dpr / k);
      cv.width = LW * k; cv.height = LH * k;
      cv.style.width = (LW * P) + 'px'; cv.style.height = (LH * P) + 'px';
      fb.width = LW * FS; fb.height = LH * FS;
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
    /* Ay: büyük (r 13), ince çözünürlükte; denizler, kraterler, kenar kararması, yumuşak gölge sınırı */
    var MARIA = [[-4, -4, 4.2, 3.2], [3, -2, 3.4, 3.8], [-1, 4, 3.8, 2.6], [5, 5, 2.2, 1.8]];
    var CRAT = [[-6, 2, 1.6], [2, -8, 1.3], [6, -6, 1], [-2, 8, 1.8], [8, 1, 1.2], [-8, -6, 1], [1, 1, 0.9], [4, 9, 1]];
    function moonCanvas(p) {
      var key = Math.round(p * 100);
      if (moonCv && moonKey === key) return moonCv;
      var r = 13, S = 2 * r + 2, G = new Grid(S, S), wax = p < 0.5, X0, Y0, i, cs = Math.cos(2 * Math.PI * p);
      for (Y0 = 0; Y0 < S * HR; Y0++) for (X0 = 0; X0 < S * HR; X0++) {
        var x = (X0 + 0.5) / HR - r - 1, y = (Y0 + 0.5) / HR - r - 1, d2 = x * x + y * y;
        if (d2 > r * r) continue;
        var w = Math.sqrt(r * r - y * y), xt = w * cs, e = wax ? x - xt : -xt - x; /* e>0 aydınlık */
        var col = '#ece6c8', dd = Math.sqrt(d2) / r;
        for (i = 0; i < MARIA.length; i++) { var mx = (x - MARIA[i][0]) / MARIA[i][2], my = (y - MARIA[i][1]) / MARIA[i][3]; if (mx * mx + my * my < 1) col = '#c9c2a4'; }
        for (i = 0; i < CRAT.length; i++) { var cx = x - CRAT[i][0], cy = y - CRAT[i][1], cd = Math.sqrt(cx * cx + cy * cy);
          if (cd < CRAT[i][2]) col = cx + cy > 0 ? '#f6f2de' : '#b4ad90'; else if (cd < CRAT[i][2] + 0.5 && cx + cy > 0) col = '#faf6e6'; }
        col = mix(col, '#a69e82', Math.pow(dd, 3) * 0.55);
        if (x + y < -r * 0.6) col = mix(col, '#ffffff', 0.18);
        if (e < -0.8) col = mix('#1e2850', '#2e3a66', (1 - dd) * 0.6);
        else if (e < 0.8) col = mix(mix('#1e2850', '#2e3a66', 0.3), col, (e + 0.8) / 1.6 * 0.8);
        G.P(X0, Y0, col);
      }
      moonCv = { c: G.toCanvas(false), r: r + 1 }; moonKey = key;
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
