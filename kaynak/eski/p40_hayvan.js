    /* =================== EV KEDİSİ: TARÇIN =================== */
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
    var DOG_ROWS = {
      walk0: ['...................aa...', '..................aaab..', '.................aaaaaa.', '.................aeaaaan', '..a..............aaaaaa.', '..aa.............aaww...', '...aa...aaaaaaaaaaaw....', '....aaaaaaaaaaaaaaww....', '....aaaaaaaaaaaaaaa.....', '.....aaaaaaaaaaaaaa.....', '.....aa.aa.....aa.aa....', '.....aa..aa...aa...aa...', '.....kk...kk..kk....kk..'],
      walk1: ['...................aa...', '..................aaab..', '.................aaaaaa.', '.................aeaaaan', '..a..............aaaaaa.', '.aa..............aaww...', '.aa.....aaaaaaaaaaaw....', '..aaaaaaaaaaaaaaaaww....', '....aaaaaaaaaaaaaaa.....', '.....aaaaaaaaaaaaaa.....', '......aa.aa...aa.aa.....', '......aa.aa...aa.aa.....', '......kk.kk...kk.kk.....'],
      sit: ['...................aa...', '..................aaab..', '.................aaaaaa.', '.................aeaaaan', '.................aaaaaa.', '...........aaaaaaaww....', '..........aaaaaaaaaa....', '..........aaaaaaaaaa....', '..a.......aaaaaaaaa.....', '..aa.....aaaaaaaaaa.....', '...aaaaaaaaaaaa.aa......', '....aaaaaaaaaaa.aa......', '..........kkkkk.kk......'],
      eat: ['........................', '........................', '........................', '...............aa.......', '..a...........aaab......', '..aa....aaaaaaaaaaa.....', '...aa..aaaaaaaaaaaaa....', '....aaaaaaaaaaaaaaaaa...', '....aaaaaaaaaaaaaaaaaa..', '.....aaaaaaaaaaaaaaaean.', '.....aa.aa.....aa.aaaa..', '.....aa.aa.....aa.aa....', '.....kk.kk.....kk.kk....']
    };
    var DOG_PALS = [
      { a: '#9a6a3a', b: '#6b4422', w: '#f0e0c8', e: '#1a1a1a', n: '#1a1a1a', k: '#5a3a20' },
      { a: '#2e2e33', b: '#1a1a1e', w: '#f2f2f2', e: '#f0f0f0', n: '#0e0e10', k: '#101012' },
      { a: '#d9a650', b: '#b07f30', w: '#fff0d0', e: '#1a1a1a', n: '#1a1a1a', k: '#8a6020' }
    ];
    var CAT = { f: 3, x: 200, dir: 1, path: [], state: 'sit', t: 0, until: 200, spot: null, say: null };
    function catTargets() {
      var night = hourF() >= 22.5 || hourF() < 7, outside = !rainy() && !night && curT() > 3;
      if (night) return [{ f: 0, x: 147, st: 'chair', dur: 2400 }, { f: 0, x: 202, st: 'sofa', dur: 2400 }];
      var list = [{ f: 0, x: 202, st: 'sofa', dur: 900 }, { f: 0, x: 168, st: 'groom', dur: 300 }, { f: 0, x: 240, st: 'sit', dur: 300 }, { f: 0, x: 320, st: 'sit', dur: 200 }];
      if (FIRE.lit) list.push({ f: 0, x: 147, st: 'chair', dur: 600 });
      if (outside) list = list.concat([{ f: 3, x: rnd(60, 110), st: 'sit', dur: 400 }, { f: 3, x: rnd(140, 250), st: 'groom', dur: 300 }, { f: 3, x: rnd(260, 380), st: 'sit', dur: 300 }, { f: 3, x: rnd(20, 100), st: 'sleep', dur: 500 }, { f: 3, x: rnd(390, 420), st: 'sit', dur: 200 }]);
      var c = chars[Math.floor(Math.random() * chars.length)];
      if (c && home(c) && c.act !== 'swim' && (c.f === 0 || c.f === 3) && !frameOf(c).lie) list.push({ f: c.f, x: Math.max(LIM[c.f][0], Math.min(LIM[c.f][1], Math.round(c.x) + (Math.random() < 0.5 ? -16 : 16))), st: 'sit', dur: 300, near: c });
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
    function catY() { return CAT.state === 'sofa' ? 297 : CAT.state === 'chair' ? 294 : walkY(CAT); }
    function catDraw() {
      var name = CAT.state === 'walk' ? (Math.floor(frame / 3) % 2 ? 'walk1' : 'walk0') : (CAT.state === 'sofa' || CAT.state === 'chair') ? 'sleep' : CAT.state;
      if (CAT.state === 'groom' && frame % 40 < 20) name = 'sit';
      var fl = CAT.dir < 0;
      var sp = cached('cat' + name + (fl ? 'L' : 'R'), function () { return pixSprite(CAT_ROWS[name], CAT_PAL, true, fl); });
      var y = catY();
      blit(sp.c, Math.round(X(CAT.x)) - 11, Math.round(Y(y)) - sp.h + 1);
      if ((CAT.state === 'sleep' || CAT.state === 'sofa' || CAT.state === 'chair') && frame % 60 < 40) blit(icon('z').c, Math.round(X(CAT.x)) + 8, Math.round(Y(y)) - sp.h - 4 - Math.floor((frame % 60) / 10));
    }

    /* =================== KUŞLAR (sadece dışarıda) =================== */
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
    var BIRDS = [], WSAY = null;
    function roofY(x) { return x < 262 ? 133.5 - 0.39 * (x - 120) : 80.5 + 0.39 * (x - 262); }
    function perches() {
      var L = [];
      var rx = [150, 175, 200, 228, 250, 275, 300, 355, 375];
      for (var i = 0; i < rx.length; i++) L.push({ x: rx[i], y: Math.round(roofY(rx[i])) - 1, t: 'sit', top: true });
      L.push({ x: 330, y: 92, t: 'sit', top: true }); L.push({ x: 334, y: 92, t: 'sit', top: true });
      L.push({ x: 450, y: 224, t: 'sit', top: true }); L.push({ x: 425, y: 241, t: 'sit', top: true }); L.push({ x: 478, y: 243, t: 'sit', top: true });
      L.push({ x: 40, y: 235, t: 'sit', top: true }); L.push({ x: 70, y: 235, t: 'sit', top: true }); L.push({ x: 92, y: 236, t: 'sit', top: true });
      L.push({ x: 98, y: 196, t: 'sit', top: true }); L.push({ x: 112, y: 196, t: 'sit', top: true }); L.push({ x: 104, y: 225, t: 'sit', top: true });
      L.push({ x: rnd(20, 100), y: 345, t: 'peck', ground: 'yard' }); L.push({ x: rnd(30, 100), y: 344, t: 'peck', ground: 'yard' });
      L.push({ x: rnd(140, 380), y: 356, t: 'peck', ground: 'walk' }); L.push({ x: rnd(10, 500), y: 356, t: 'peck', ground: 'walk' });
      return L;
    }
    function inHouseX(x) { return x > 116 && x < 508; }
    function birdApproach(b, p) {
      var pts = [];
      if (p.top || !inHouseX(p.x)) { pts.push([p.x, Math.min(p.y - 26, 58)]); pts.push([p.x, p.y]); }
      else { var sx = p.x < 300 ? 108 : 510; b.side = sx; pts.push([sx, 40]); pts.push([sx, p.y - 4]); pts.push([p.x, p.y]); }
      return pts;
    }
    function birdLeave(b) {
      if (b.state === 'leave' || b.state === 'fly') return;
      var exitX = b.x < 256 ? -ox - 12 : LW - ox + 12, pts = [];
      if (b.perch && !b.perch.top && inHouseX(b.x)) { var sx = b.x < 300 ? 108 : 510; pts.push([sx, b.y - 4]); pts.push([sx, 30]); }
      else pts.push([b.x + (exitX < b.x ? -20 : 20), b.y - 30]);
      pts.push([exitX, 18 + Math.random() * 30]);
      b.pts = pts; b.state = 'leave'; b.t = 0;
    }
    function birdStep() {
      var sky = skyPeriod(), night = sky === 'night', w = wcat();
      if (BIRDS.length < 6 && !night && w !== 'snow' && Math.random() < (w === 'rain' ? 1 / 900 : 1 / 150)) {
        var left = Math.random() < 0.5, pr = perches(), p = pr[Math.floor(Math.random() * pr.length)];
        var b = { x: left ? -ox - 10 : LW - ox + 10, y: 20 + Math.random() * 40, state: 'fly', t: 0, ph: Math.random() * 6, pal: Math.floor(Math.random() * BIRD_PALS.length), vx: left ? 1 : -1 };
        for (var q = 0; q < BIRDS.length; q++) if (BIRDS[q].perch && Math.abs(BIRDS[q].perch.x - p.x) < 6 && Math.abs(BIRDS[q].perch.y - p.y) < 6) p = null;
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
        var sp = cached('bird' + nm + pi + (fl ? 'L' : 'R'), function () { return pixSprite(BIRD_ROWS[nm], BIRD_PALS[pi], nm === 'sit' || nm === 'peck', fl); });
        blit(sp.c, Math.round(X(b.x)) - 5, Math.round(Y(b.y)) - sp.h + 1);
      }
    }
