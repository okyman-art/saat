    function pixSprite(rows, pal, outline, flip) {
      var rw = 0; for (var ri = 0; ri < rows.length; ri++) rw = Math.max(rw, rows[ri].length);
      var G = new Grid(rw + (outline ? 2 : 0), rows.length + (outline ? 2 : 0)), o = outline ? 1 : 0;
      for (var y = 0; y < rows.length; y++) for (var x = 0; x < rows[y].length; x++) { var ch = rows[y].charAt(x); if (ch !== '.') G.put(x + o, y + o, pal[ch]); }
      if (outline) G.outline();
      return { c: G.toCanvas(flip), w: G.w, h: G.h };
    }
    var iconCv = {};
    function cached(name, fn) { var key = name + '|' + k; if (!iconCv[key]) iconCv[key] = fn(); return iconCv[key]; }
    function blit(cvs, x, y) { ctx.drawImage(cvs, Math.round(x) * k, Math.round(y) * k); }
    function frm(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x * k, y * k, w * k, h * k); }
    var ICONS = {
      heart: { pal: { a: '#ff4d6d', b: '#ffffff' }, rows: ['.aa.aa.', 'abaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'] },
      z: { pal: { a: '#7d8ff0' }, rows: ['aaaa', '..a.', '.a..', 'aaaa'] },
      note: { pal: { a: '#2b1b14' }, rows: ['..aaa', '..a.a', '..a..', '..a..', 'aaa..', 'aaa..'] }
    };
    function icon(n) { return cached('icon' + n, function () { return pixSprite(ICONS[n].rows, ICONS[n].pal, false, false); }); }
    function wrapText(text, maxW) {
      var words = text.split(' '), lines = [], cur = '';
      for (var i = 0; i < words.length; i++) {
        var t = cur ? cur + ' ' + words[i] : words[i];
        if (cur && ctx.measureText(t).width / k > maxW) { lines.push(cur); cur = words[i]; } else cur = t;
      }
      if (cur) lines.push(cur);
      return lines;
    }
    function drawBubble(cx, bottom, b) {
      if (b.kind === 'z') {
        var a = 48 - b.ttl, z = icon('z');
        blit(z.c, cx + 6 + Math.floor(a / 8), bottom - 4 - Math.floor(a / 3));
        if (a > 14) blit(z.c, cx + 11 + Math.floor(a / 10), bottom - 11 - Math.floor(a / 4));
        return;
      }
      var ic = b.kind !== 'text' ? icon(b.kind) : null, fs = 5, lh = 7, lines = [], tw = 0, i;
      ctx.font = (fs * k) + 'px PS2P, "Courier New", monospace';
      if (b.text) { lines = wrapText(b.text, 104); for (i = 0; i < lines.length; i++) tw = Math.max(tw, Math.ceil(ctx.measureText(lines[i]).width / k)); }
      var iw = ic ? ic.w : 0, ih = ic ? ic.h : 0;
      var th = lines.length ? lines.length * lh - 2 : 0;
      var w = tw + iw + (tw && iw ? 3 : 0) + 8, h = Math.max(th, ih) + 8;
      var x = Math.round(cx - w / 2), y = Math.round(bottom - h - 3);
      if (x < 1) x = 1; if (x + w > LW - 1) x = LW - 1 - w;
      for (var q = 0; q < placed.length; q++) {
        var pr = placed[q];
        if (x < pr[0] + pr[2] + 1 && x + w + 1 > pr[0] && y < pr[1] + pr[3] + 2 && y + h + 2 > pr[1]) y = pr[1] - h - 3;
      }
      if (y < 2) y = 2;
      placed.push([x, y, w, h]);
      frm(x + 1, y, w - 2, h, '#2b1b14'); frm(x, y + 1, w, h - 2, '#2b1b14');
      frm(x + 1, y + 1, w - 2, h - 2, '#ffffff'); frm(x + 1, y + h - 2, w - 2, 1, '#e6e0d6');
      var tx = Math.min(Math.max(Math.round(cx) - 1, x + 2), x + w - 4);
      frm(tx, y + h, 3, 1, '#2b1b14'); frm(tx + 1, y + h - 1, 1, 1, '#ffffff'); frm(tx + 1, y + h + 1, 1, 1, '#2b1b14');
      var px = x + 4;
      if (ic) { blit(ic.c, px, y + Math.round((h - ih) / 2)); px += iw + 3; }
      ctx.fillStyle = '#2b1b14'; ctx.textBaseline = 'top';
      for (i = 0; i < lines.length; i++) ctx.fillText(lines[i], px * k, (y + 4 + i * lh) * k);
    }
    function glow(x, y, r, col) {
      var g = ctx.createRadialGradient(x * k, y * k, 1, x * k, y * k, r * k);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect((x - r) * k, (y - r) * k, 2 * r * k, 2 * r * k);
    }
