  var Scene = (function () {
    var cv = $('scene'), ctx = cv.getContext('2d');
    var P = 2, dpr = 1, k = 4, LW = 512, LH = 384, ox = 0, oy = 0;
    var IW = 512, IH = 397, DW = 512;
    var running = false, timer = null, frame = 0;
    var wcode = -1, TEMP = null, who = 'ikisi', chars = [], cache = {}, placed = [], stars = [];
    var FEET = 53, lastW = 0, lastH = 0;
    /* ---------- Renk yardımcıları ---------- */
    function rgbOf(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
    function hexOf(r, g, b) {
      function t(v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }
      return '#' + t(r) + t(g) + t(b);
    }
    function mix(a, b, f) { var A = rgbOf(a), B = rgbOf(b); return hexOf(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f); }
    var darkMemo = {};
    function darken(c) { if (!darkMemo[c]) darkMemo[c] = mix(c, '#140c12', 0.66); return darkMemo[c]; }

    /* ---------- Piksel ızgarası ---------- */
    function Grid(w, h) { this.w = w; this.h = h; this.c = []; for (var i = 0; i < w * h; i++) this.c.push(null); }
    Grid.prototype.put = function (x, y, col) {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      this.c[y * this.w + x] = col;
    };
    Grid.prototype.get = function (x, y) {
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null;
      return this.c[y * this.w + x];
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
    Grid.prototype.outline = function () {
      var add = [];
      for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) {
        if (this.c[y * this.w + x]) continue;
        var n = this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1);
        if (n) add.push([x, y, darken(n)]);
      }
      for (var i = 0; i < add.length; i++) this.put(add[i][0], add[i][1], add[i][2]);
    };
    Grid.prototype.toCanvas = function (flip) {
      var c = document.createElement('canvas');
      c.width = this.w * k; c.height = this.h * k;
      var g = c.getContext('2d');
      for (var y = 0; y < this.h; y++) {
        var x = 0;
        while (x < this.w) {
          var col = this.c[y * this.w + x];
          if (!col) { x++; continue; }
          var x2 = x + 1;
          while (x2 < this.w && this.c[y * this.w + x2] === col) x2++;
          g.fillStyle = col;
          var dx = flip ? (this.w - x2) : x;
          g.fillRect(dx * k, y * k, (x2 - x) * k, k);
          x = x2;
        }
      }
      return c;
    };
