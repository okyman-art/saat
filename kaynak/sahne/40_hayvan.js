    /* =================== HAYVANLAR: Tarçın, sokak hayvanları, kuşlar =================== */
    var CAT_ROWS = {
      walk0: ['................a...a.', '................aa.aa.', '...............aaaaaa.', '..a............aebaea.', '.aa............aaanaa.', '.ab............waaaaw.', '.ab.............wwww..', '..ab..aaaaaaaaaaaww...', '...abaabaabaabaaawww..', '....aaaaaaaaaaaaawwww.', '....aabaabaabaaaawww..', '.....aaaaaaaaaaaaww...', '.....aa.a......aa.a...', '.....aa.a......aa.a...', '.....ww.w......ww.w...'],
      walk1: ['................a...a.', '................aa.aa.', '...............aaaaaa.', '..a............aebaea.', '.aa............aaanaa.', '.ab............waaaaw.', '.ab.............wwww..', '..ab..aaaaaaaaaaaww...', '...abaabaabaabaaawww..', '....aaaaaaaaaaaaawwww.', '....aabaabaabaaaawww..', '.....aaaaaaaaaaaaww...', '......aa.a.....a.aa...', '......aa.a....a..aa...', '......ww.w....w..ww...'],
      sit: ['............a...a.....', '............aa.aa.....', '...........aaaaaa.....', '...........aebaea.....', '...........aaanaa.....', '...........waaaaw.....', '............wwww......', '..........aaawwa......', '.........aabawwaa.....', '........aaabawwaa.....', '........aaaaawwaa.....', '..a.....aabaaaaaa.....', '..aa....aaaaaaaaa.....', '...aaaaaaaaaww.ww.....', '....aaaaaaaaww.ww.....'],
      groom: ['......................', '......................', '............a...a.....', '............aa.aa.....', '...........aaaaaa.....', '...........akbaka.....', '...........aaanaa.....', '..........aaawwww.....', '.........aabawwaaww...', '........aaabawwaww....', '........aaaaawwaa.....', '..a.....aabaaaaaa.....', '..aa....aaaaaaaaa.....', '...aaaaaaaaaww.ww.....', '....aaaaaaaaww.ww.....'],
      sleep: ['......................', '......................', '......................', '......................', '......................', '......................', '......................', '......................', '........aaaaaaa.......', '......aaabaabaaaa.....', '.....aaaaaaaaaaaaa....', '....aaabaabaaaaaaaa...', '....aaaaaaaaaakaakaa..', '....aaaaaaaaaaaawwaa..', '.....wwaaaaaaaaawwww..'],
      eat: ['......................', '......................', '......................', '......................', '......................', '..........aaaaaaa.....', '.........aaaaaaaaa....', '..a.....aaaaaaaaaaa...', '..aa...aaaabaabaaaaa..', '...aaaaaaaaaaaaaaaaaa.', '....aaaaaaaaaaaaaaebae', '....aaaaaaaaaaaaaaaaan', '.....aa.a......aa.aww.', '.....aa.a......aa.a...', '.....ww.w......ww.w...']
    };
    var CAT_PAL = { a: '#e8913a', b: '#b8651f', w: '#fff3e0', e: '#2f8a3a', n: '#f08080', k: '#5a3218' };
    var CAT_PALS = [
      { a: '#8a8f99', b: '#5f646e', w: '#eeeeee', e: '#d9c43a', n: '#f08080', k: '#3a3a40' },
      { a: '#2e2e34', b: '#1c1c20', w: '#4a4a52', e: '#e8d040', n: '#d07070', k: '#101014' },
      { a: '#f2ede4', b: '#d27a30', w: '#ffffff', e: '#3a8a3a', n: '#f08080', k: '#5a3218' }
    ];
    var BIRD_ROWS = {
      up: ['a.......a.', '.a.....a..', '..a...a...', '...aaaaab.', '..aacccae.', '...aaa....'],
      down: ['..........', '..........', '...aaaaab.', '..aacccae.', '.aaaaa....', 'a..a......'],
      sit: ['....aa....', '...aaaab..', '...aaeaa..', '..aaccca..', '.aaaccca..', 'aa..aaa...', '....d.d...'],
      peck: ['..........', '..........', '...aaaa...', '..aacccaa.', '.aaaccaaab', 'aa..aa.e..', '....d.d...']
    };
    var BIRD_PALS = [
      { a: '#7a5638', b: '#f0a030', c: '#e8d4b0', d: '#3a2a20', e: '#1a1a1a' },
      { a: '#5a6a7a', b: '#f0a030', c: '#e8603a', d: '#3a2a20', e: '#1a1a1a' },
      { a: '#3f78c8', b: '#3a3a3a', c: '#ffd23f', d: '#3a2a20', e: '#1a1a1a' },
      { a: '#2f2f36', b: '#f0b030', c: '#5a5a66', d: '#3a2a20', e: '#ffffff' }
    ];
    /* kedi: ince çözünürlükte, tüy dokusu ve çizgili */
    function catSprite(name, P, fl) {
      var G = new Grid(24, 17), a = P.a, b = P.b, w = P.w, D = mix(a, '#000000', 0.25), L = mix(a, '#ffffff', 0.25);
      function head(hx, hy, closed) {
        G.line(hx - 2.4, hy - 1.4, hx - 1.8, hy - 4.2, 1.6, a); G.line(hx + 1.2, hy - 1.6, hx + 2, hy - 4.2, 1.6, a);
        G.line(hx - 2, hy - 2, hx - 1.8, hy - 3.4, 0.6, '#f0a8a0'); G.line(hx + 1.4, hy - 2, hx + 1.9, hy - 3.4, 0.6, '#f0a8a0');
        G.ell(hx, hy, 3.1, 2.7, a); G.ell(hx - 0.6, hy - 0.9, 1.8, 1, L);
        G.line(hx - 1.2, hy - 2.6, hx - 1, hy - 1.6, 0.35, b); G.line(hx, hy - 2.7, hx, hy - 1.6, 0.35, b); G.line(hx + 1, hy - 2.6, hx + 0.9, hy - 1.6, 0.35, b);
        G.ell(hx + 1.3, hy + 1.1, 1.7, 1.1, w); G.ell(hx - 1.6, hy + 1.2, 1, 0.8, w);
        if (closed) { G.line(hx - 0.2, hy - 0.1, hx + 1.4, hy + 0.1, 0.3, P.k); G.line(hx - 2.4, hy - 0.1, hx - 1.4, hy + 0.1, 0.3, P.k); }
        else { G.ell(hx + 0.8, hy - 0.3, 0.75, 0.85, P.e); G.ell(hx + 0.9, hy - 0.3, 0.25, 0.7, '#101010'); G.rect(hx + 0.5, hy - 0.8, 0.25, 0.25, '#ffffff');
          G.ell(hx - 1.6, hy - 0.3, 0.6, 0.8, P.e); G.ell(hx - 1.55, hy - 0.3, 0.2, 0.65, '#101010'); }
        G.ell(hx + 2.4, hy + 0.5, 0.45, 0.35, P.n); G.line(hx + 2.4, hy + 0.8, hx + 2.1, hy + 1.5, 0.25, P.k);
        G.line(hx + 2.6, hy + 1.1, hx + 4.4, hy + 0.7, 0.2, '#ffffff'); G.line(hx + 2.6, hy + 1.4, hx + 4.4, hy + 1.6, 0.2, '#ffffff');
      }
      function stripes(cx, cy, rx, ry, n) { for (var i = 0; i < n; i++) { var x = cx - rx * 0.6 + i * rx * 1.2 / (n - 1); G.line(x, cy - ry + 0.3, x - 0.6, cy - ry * 0.1, 0.55, b); } }
      function leg(x0, y0, x1, y1, front) { G.line(x0, y0, x1, y1, 1.4, front ? a : D); G.ell(x1 + 0.3, y1 - 0.2, 0.9, 0.55, w); }
      if (name === 'walk0' || name === 'walk1') {
        var s1 = name === 'walk0' ? 1 : -1;
        leg(7.5, 11, 7.5 - s1 * 1.3, 15.2, false); leg(16, 11, 16 + s1 * 1.3, 15.2, false);
        G.line(5, 10, 2.5, 6.5, 1.4, a); G.line(2.5, 6.5, 2.6, 3, 1.3, a); G.line(2.5, 3.8, 2.6, 2.6, 1.2, b); G.line(2.5, 5.5, 3, 4.6, 0.4, b);
        G.ell(11.5, 10, 6.5, 3.2, a); G.ell(14.5, 11.5, 3, 1.8, w); G.ell(11, 8, 5.5, 1.2, L); stripes(11.3, 10, 6, 3.2, 5);
        leg(8.5, 11.5, 8.5 + s1 * 1.3, 15.2, true); leg(15, 11.5, 15 - s1 * 1.3, 15.2, true);
        head(18.8, 6, false);
      } else if (name === 'eat') {
        leg(7.5, 11, 7, 15.2, false); leg(16, 11, 16.5, 15.2, false);
        G.line(5, 10, 2.5, 8, 1.4, a); G.line(2.5, 8, 2, 5, 1.3, a); G.line(2.1, 5.8, 2, 4.6, 1.2, b);
        G.ell(11.5, 10, 6.5, 3.2, a); G.ell(11, 8, 5.5, 1.2, L); stripes(11.3, 10, 6, 3.2, 5);
        leg(8.5, 11.5, 8.8, 15.2, true); leg(15.5, 11.5, 16, 15.2, true);
        head(19.2, 11.3, true);
      } else if (name === 'sleep') {
        G.ell(11.5, 12, 7.5, 3.6, a); G.ell(11, 10, 6, 1.3, L); stripes(11, 12, 7, 3.6, 6);
        G.line(4.5, 14, 10, 15.4, 1.3, a); G.line(10, 15.4, 15, 15.2, 1.3, a); G.line(13, 15.3, 15.2, 15.1, 1.2, b);
        G.ell(15.8, 14.2, 1.5, 0.8, w); head(17.8, 12, true);
      } else {
        var groom = name === 'groom';
        G.line(8.5, 14.6, 4, 14.8, 1.3, a); G.line(4, 14.8, 2.2, 12.5, 1.2, a); G.line(2.4, 13.2, 2.2, 12, 1.1, b);
        G.ell(10.5, 12.3, 4.4, 3, a); G.ell(12.6, 9.2, 3.2, 4.4, a); G.ell(14, 10.2, 1.6, 3, w); G.ell(11.5, 7.6, 1.8, 1.4, L);
        G.line(9.5, 10.5, 9.8, 12.5, 0.5, b); G.line(8, 11, 8.5, 13, 0.5, b); G.line(11, 9.6, 11.4, 11.6, 0.5, b);
        G.line(13.8, 11, 14, 15.2, 1.3, a); G.ell(14.4, 15, 0.9, 0.55, w); G.line(12.5, 11, 12.3, 15.2, 1.2, D); G.ell(12.6, 15, 0.8, 0.5, w);
        G.ell(7.8, 14.8, 1.5, 0.7, w);
        if (groom) { head(15, 6.2, true); G.line(13.8, 11, 16.3, 8, 1.3, a); G.ell(16.6, 7.7, 0.8, 0.8, w); G.ell(17.6, 7, 0.45, 0.35, P.n); }
        else head(14.6, 4.8, false);
      }
      G.tex(a, function (X, Y) { var n = Math.sin(X * 12.9898 + Y * 78.233) * 43758.5453; n -= Math.floor(n); return n < 0.12 ? D : n > 0.9 ? L : null; });
      G.shadeEdges(true); G.outline();
      return { c: G.toCanvas(fl), w: G.w, h: G.h };
    }
    function birdSprite(nm, P, fl) {
      var G = new Grid(12, 9), a = P.a, L = mix(a, '#ffffff', 0.25), D = mix(a, '#000000', 0.3);
      if (nm === 'up' || nm === 'down') {
        var up = nm === 'up';
        G.ell(6, 5, 3.2, 1.3, a); G.ell(6.2, 5.6, 2.2, 0.7, P.c); G.ell(9.2, 4.6, 1.3, 1.2, a); G.ell(9.5, 4.3, 0.3, 0.3, P.e === '#ffffff' ? '#ffffff' : '#101010');
        G.line(10.2, 4.8, 11.4, 5, 0.5, P.b); G.line(3, 5, 1, 4.2, 0.9, D); G.line(3, 5.4, 1, 5.6, 0.6, D);
        if (up) { G.line(5, 4.4, 3.2, 0.6, 1.2, a); G.line(6.5, 4.4, 5.8, 0.8, 1, L); G.line(3.4, 0.8, 2.6, 0.4, 0.5, D); }
        else { G.line(5, 5.6, 3.4, 8.4, 1.2, D); G.line(6.4, 5.6, 6, 8.2, 1, a); }
      } else {
        var pk = nm === 'peck', hx = pk ? 9.6 : 8.2, hy = pk ? 5.8 : 2.8;
        G.line(4.6, 4.8, 1.2, pk ? 3.2 : 6.6, 1, D);
        G.ell(5.8, 5, 3.2, 2.2, a); G.ell(6.6, 5.8, 2, 1.4, P.c); G.ell(4.9, 4.4, 2.2, 1.2, D); G.line(3.6, 4.2, 6, 4.6, 0.25, L);
        G.ell(hx, hy, 1.7, 1.6, a); G.ell(hx - 0.5, hy - 0.6, 0.8, 0.5, L); G.ell(hx + 0.5, hy - 0.2, 0.4, 0.4, P.e === '#ffffff' ? '#ffffff' : '#101010'); G.rect(hx + 0.4, hy - 0.4, 0.25, 0.25, '#ffffff');
        G.line(hx + 1.3, hy + 0.3, hx + 2.4, hy + 0.7, 0.55, P.b);
        G.line(5.6, 7, 5.4, 8.6, 0.3, P.d); G.line(7, 7, 7.2, 8.6, 0.3, P.d); G.line(4.8, 8.6, 6, 8.6, 0.25, P.d); G.line(6.8, 8.6, 8, 8.6, 0.25, P.d);
      }
      G.shadeEdges(true); G.outline(false, 1);
      return { c: G.toCanvas(fl), w: G.w, h: G.h };
    }
    var CAT = { f: 3, x: 200, dir: 1, path: [], state: 'sit', t: 0, until: 200, spot: null, say: null, dist: 0 };
    function catTargets() {
      var night = hourF() >= 22.5 || hourF() < 7, outside = !rainy() && !night && curT() > 3, so = PROPI.sofa, ac = PROPI.armchair;
      if (night) return [{ f: ac.f, x: ac.x, st: 'chair', dur: 2400 }, { f: so.f, x: so.x + 4, st: 'sofa', dur: 2400 }];
      var list = [{ f: so.f, x: so.x + 4, st: 'sofa', dur: 900 }, { f: 0, x: 176, st: 'groom', dur: 300 }, { f: 0, x: 236, st: 'sit', dur: 300 }, { f: 0, x: 320, st: 'sit', dur: 200 },
        { f: 1, x: 250, st: 'sleep', dur: 600 }, { f: 2, x: 262, st: 'sleep', dur: 600 }];
      if (FIRE.lit) list.push({ f: ac.f, x: ac.x, st: 'chair', dur: 600 }, { f: 2, x: 280, st: 'sleep', dur: 700 });
      if (outside) list = list.concat([{ f: 3, x: rnd(84, 110), st: 'sit', dur: 400 }, { f: 3, x: rnd(140, 196), st: 'groom', dur: 300 }, { f: 3, x: rnd(240, 270), st: 'sit', dur: 300 }, { f: 3, x: rnd(90, 110), st: 'sleep', dur: 500 }, { f: 3, x: rnd(380, 400), st: 'sit', dur: 200 }, { f: 4, x: 100, st: 'sit', dur: 300 }]);
      var c = chars[Math.floor(Math.random() * chars.length)];
      if (c && home(c) && c.act !== 'swim' && c.f !== 4 && !frameOf(c).lie) list.push({ f: c.f, x: Math.max(LIM[c.f][0], Math.min(LIM[c.f][1], Math.round(c.x) + (Math.random() < 0.5 ? -16 : 16))), st: 'sit', dur: 300, near: c });
      return list;
    }
    function catPlan() {
      var list = catTargets(), t = list[Math.floor(Math.random() * list.length)];
      for (var i = 0; i < BIRDS.length; i++) if (BIRDS[i].state === 'peck' && BIRDS[i].ground === 'yard' && Math.random() < 0.6) { t = { f: 3, x: Math.round(BIRDS[i].x), st: 'sit', dur: 200, chase: BIRDS[i] }; break; }
      CAT.spot = t;
      planPath(CAT, t.f, t.x);
      CAT.state = 'walk'; CAT.t = 0;
    }
    function catStep() {
      CAT.t++;
      if (CAT.say && --CAT.say.ttl <= 0) CAT.say = null;
      if (CAT.held) return;
      if (CAT.state === 'walk') {
        var st = CAT.path[0];
        if (!st) {
          var sp = CAT.spot || { st: 'sit', dur: 200 };
          CAT.state = sp.st; CAT.until = sp.dur + rnd(0, 200); CAT.t = 0;
          if (sp.near && !sp.near.inBed) { CAT.say = { kind: 'heart', text: 'Mırr…', ttl: 40 }; if (Math.random() < 0.6) sp.near.pending = { at: frame + 16, kind: 'heart', text: pick(['Tarçın! Gel buraya.', 'Pisi pisi, güzel kedim.', 'Seni de seviyoruz Tarçın.']) }; }
          return;
        }
        if (moveAlong(CAT, st, 0.8)) CAT.path.shift();
        if (CAT.spot && CAT.spot.chase && CAT.spot.chase.state === 'peck' && Math.abs(CAT.x - CAT.spot.chase.x) < 26) { birdLeave(CAT.spot.chase); CAT.say = { kind: 'text', text: 'Miyav!', ttl: 30 }; }
        return;
      }
      if (CAT.t > CAT.until) catPlan();
    }
    function catY() {
      if (CAT.held) return CAT.hy + 8;
      var p = CAT.state === 'sofa' ? PROPI.sofa : CAT.state === 'chair' ? PROPI.armchair : null;
      if (p) return FY[p.f] - (CAT.state === 'sofa' ? 9 : 8);
      return walkY(CAT);
    }
    function catX() { return CAT.held ? CAT.hx : CAT.x; }
    function catDraw() {
      var name = CAT.held ? 'walk' + (Math.floor(frame / 2) % 2) : CAT.state === 'walk' ? (Math.floor(CAT.dist / 4) % 2 ? 'walk1' : 'walk0') : (CAT.state === 'sofa' || CAT.state === 'chair') ? 'sleep' : CAT.state;
      if (CAT.state === 'groom' && frame % 40 < 20) name = 'sit';
      var fl = CAT.dir < 0;
      var sp = cached('cat' + name + (fl ? 'L' : 'R'), function () { return catSprite(name, CAT_PAL, fl); });
      var y = catY(), x = catX();
      blit(sp.c, Math.round(X(x)) - 11, Math.round(Y(y)) - sp.h + 1);
      if (!CAT.held && (CAT.state === 'sleep' || CAT.state === 'sofa' || CAT.state === 'chair') && frame % 60 < 40) blit(icon('z').c, Math.round(X(x)) + 8, Math.round(Y(y)) - sp.h - 4 - Math.floor((frame % 60) / 10));
    }

    /* =================== KUŞLAR (sadece dışarıda; evin içinden geçmez) =================== */
    var BIRDS = [], WSAY = null;
    function perches() {
      var L = [], i;
      var rx = [130, 160, 190, 220, 245, 280, 330, 360, 390];
      for (i = 0; i < rx.length; i++) L.push({ x: rx[i], y: Math.round(roofY(rx[i])) - 1, t: 'sit', top: true });
      L.push({ x: 300, y: 40, t: 'sit', top: true }); L.push({ x: 306, y: 40, t: 'sit', top: true });
      L.push({ x: 456, y: 216, t: 'sit', top: true }); L.push({ x: 430, y: 233, t: 'sit', top: true }); L.push({ x: 484, y: 235, t: 'sit', top: true });
      L.push({ x: 37, y: 281, t: 'sit', top: true }); L.push({ x: 20, y: 291, t: 'sit', top: true });
      L.push({ x: 84, y: 213, t: 'sit', top: true }); L.push({ x: 104, y: 213, t: 'sit', top: true }); L.push({ x: 92, y: 189, t: 'sit', top: true });
      L.push({ x: 504, y: 297, t: 'sit', top: true }); L.push({ x: STOP.x + 1, y: 304, t: 'sit', top: true });
      L.push({ x: rnd(110, 196), y: 346, t: 'peck', ground: 'yard' }); L.push({ x: rnd(236, 270), y: 347, t: 'peck', ground: 'yard' });
      L.push({ x: rnd(140, 380), y: 356, t: 'peck', ground: 'walk' }); L.push({ x: rnd(10, 500), y: 356, t: 'peck', ground: 'walk' });
      return L;
    }
    /* Ev ve garajın içinden uçmasın: bu x aralığında alçaktaysa yandan yaklaşır */
    function inHouseX(x) { return x > ROOF.ex0 - 4 && x < GAR.x1 + 2; }
    function birdApproach(b, p) {
      var pts = [];
      if (p.top || !inHouseX(p.x)) { pts.push([p.x, Math.min(p.y - 26, 40)]); pts.push([p.x, p.y]); }
      else { var sx = p.x < 300 ? ROOF.ex0 - 10 : 510; b.side = sx; pts.push([sx, 40]); pts.push([sx, p.y - 4]); pts.push([p.x, p.y]); }
      return pts;
    }
    function birdLeave(b) {
      if (b.state === 'leave' || b.state === 'fly') return;
      var exitX = b.x < 256 ? -ox - 12 : LW - ox + 12, pts = [];
      if (b.perch && !b.perch.top && inHouseX(b.x)) { var sx = b.x < 300 ? ROOF.ex0 - 10 : 510; pts.push([sx, b.y - 4]); pts.push([sx, 30]); }
      else pts.push([b.x + (exitX < b.x ? -20 : 20), b.y - 30]);
      pts.push([exitX, 18 + Math.random() * 30]);
      b.pts = pts; b.state = 'leave'; b.t = 0;
    }
    function birdStep() {
      var sky = skyPeriod(), night = sky === 'night', w = wcat();
      if (BIRDS.length < 6 && !night && w !== 'snow' && Math.random() < (w === 'rain' ? 1 / 900 : 1 / 150)) {
        var left = Math.random() < 0.5, pr = perches(), p = pr[Math.floor(Math.random() * pr.length)];
        var b = { x: left ? -ox - 10 : LW - ox + 10, y: 20 + Math.random() * 40, state: 'fly', t: 0, ph: Math.random() * 6, pal: Math.floor(Math.random() * BIRD_PALS.length), vx: left ? 1 : -1 };
        for (var q = 0; q < BIRDS.length; q++) if (p && BIRDS[q].perch && Math.abs(BIRDS[q].perch.x - p.x) < 6 && Math.abs(BIRDS[q].perch.y - p.y) < 6) p = null;
        if (p) { b.perch = p; b.ground = p.ground; b.pts = birdApproach(b, p); BIRDS.push(b); }
      }
      for (var i = BIRDS.length - 1; i >= 0; i--) {
        var bd = BIRDS[i]; bd.t++;
        if (bd.state === 'fly' || bd.state === 'leave') {
          var tg = bd.pts[0];
          if (!tg) { if (bd.state === 'leave') BIRDS.splice(i, 1); else { bd.state = bd.perch.t; bd.t = 0; bd.stay = rnd(300, 1100); } continue; }
          var dx = tg[0] - bd.x, dy = tg[1] - bd.y, d = Math.sqrt(dx * dx + dy * dy), sp = 1.7;
          if (Math.abs(dx) > 0.3) bd.vx = dx > 0 ? 1 : -1;
          if (d <= sp) { bd.x = tg[0]; bd.y = tg[1]; bd.pts.shift(); }
          else { bd.x += dx / d * sp; bd.y += dy / d * sp + (bd.state === 'fly' && bd.pts.length > 1 ? Math.sin(bd.t * 0.3 + bd.ph) * 0.3 : 0); }
          if (bd.state === 'leave' && (bd.x < -ox - 30 || bd.x > LW - ox + 30)) BIRDS.splice(i, 1);
        } else {
          if (bd.state === 'peck' && bd.t % 60 === 0) { bd.x += Math.random() < 0.5 ? -3 : 3; bd.vx = Math.random() < 0.5 ? -1 : 1; }
          if (bd.t > bd.stay || night) birdLeave(bd);
          if (bd.ground === 'walk') for (var s = 0; s < STREET.length; s++) if (STREET[s].kind === 'ped' && Math.abs(STREET[s].x - bd.x) < 24) birdLeave(bd);
          if (bd.ground === 'yard') for (var c2 = 0; c2 < chars.length; c2++) if (chars[c2].f === 3 && Math.abs(chars[c2].x - bd.x) < 20) birdLeave(bd);
        }
      }
    }
    function birdDraw() {
      for (var i = 0; i < BIRDS.length; i++) {
        var b = BIRDS[i], fl = b.vx < 0, nm;
        if (b.state === 'sit') nm = 'sit';
        else if (b.state === 'peck') nm = (frame + i * 7) % 30 < 10 ? 'peck' : 'sit';
        else nm = Math.floor((frame + i * 3) / 3) % 2 ? 'up' : 'down';
        var pi = b.pal;
        var sp = cached('bird' + nm + pi + (fl ? 'L' : 'R'), function () { return birdSprite(nm, BIRD_PALS[pi], fl); });
        blit(sp.c, Math.round(X(b.x)) - 5, Math.round(Y(b.y)) - sp.h + 1);
      }
    }
