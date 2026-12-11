    /* =================== SOKAK: yayalar, araçlar, hayvanlar =================== */
    var STREET = [], STRAY = null, strayAt = 900, vehAt = 120, pedAt = 60;
    var UMB = ['#d9404a', '#3a7bd5', '#f2b632', '#2f9e6a', '#8e5bd1', '#222222'];
    function seasonOK(sea) {
      var t = curT();
      if (sea === 'any') return true;
      if (sea === 'rain') return wcat() === 'rain';
      if (sea === 'summer') return t >= 22;
      if (sea === 'warm') return t >= 18;
      if (sea === 'spring') return t >= 14 && t < 24;
      if (sea === 'mild') return t >= 12 && t < 24;
      if (sea === 'autumn') return t >= 6 && t < 16;
      if (sea === 'cool') return t >= 2 && t < 16;
      if (sea === 'cold') return t < 10;
      if (sea === 'winter') return t < 8;
      return false;
    }
    function onStreet(n) { for (var i = 0; i < STREET.length; i++) if (STREET[i].n === n) return true; return false; }
    function countKind(f) { var c = 0; for (var i = 0; i < STREET.length; i++) if (f(STREET[i])) c++; return c; }
    function laneFree(lane, x0) {
      if (CAR.state === 'road' && Math.abs(CAR.y - (lane ? LANE_N : LANE_F)) < 4 && Math.abs(CAR.x - x0) < 220) return false;
      if (BIKE.state === 'road' && lane === 1 && Math.abs(BIKE.x - x0) < 120) return false;
      for (var i = 0; i < STREET.length; i++) { var s = STREET[i]; if (s.lane === lane && Math.abs(s.x - x0) < 230) return false; }
      return true;
    }
    function choose(list) {
      var tot = 0, i;
      for (i = 0; i < list.length; i++) tot += list[i][1];
      var r = Math.random() * tot;
      for (i = 0; i < list.length; i++) { r -= list[i][1]; if (r <= 0) return list[i][0]; }
      return list.length ? list[0][0] : null;
    }
    function streetSpawn() {
      var h = hourF(), quiet = h < 6 || h >= 23 ? 0.2 : h < 7.5 || h > 21.5 ? 0.55 : 1, i, n, m;
      var L = -ox - 120, R = LW - ox + 120, rain = rainy();
      /* araçlar: seyrek, aynı anda en fazla 2, aynı araçtan ikincisi yok */
      if (frame > vehAt) {
        vehAt = frame + Math.round(rnd(160, 420) / quiet);
        var nv = countKind(function (s) { return s.lane < 2; });
        if (nv < 2) {
          var bus = countKind(function (s) { return s.kind === 'bus'; }) > 0, opts = [];
          for (n in ATLAS2) {
            m = ATLAS2[n];
            if (m.kind === 'ped' || m.kind === 'dog' || onStreet(n)) continue;
            if (m.kind === 'bus' && (bus || h < 6.5 || h > 23)) continue;
            if ((m.kind === 'cyc' || m.kind === 'moto') && (rain || wcat() === 'snow')) continue;
            if (m.kind === 'cyc' && (skyPeriod() === 'night' || curT() < 3)) continue;
            opts.push([n, m.kind === 'car' ? 4 : m.kind === 'bus' ? 1.2 : m.kind === 'truck' || m.kind === 'van' ? 1.5 : 2]);
          }
          n = choose(opts);
          if (n) {
            var lane = Math.random() < 0.5 ? 0 : 1, dir = lane === 0 ? -1 : 1, x0 = dir > 0 ? L : R;
            if (laneFree(lane, x0)) { m = ATLAS2[n]; STREET.push({ kind: m.kind, n: n, face: m.face, lane: lane, dir: dir, x: x0, sp: m.sp * (0.85 + Math.random() * 0.3), base: lane === 0 ? LANE_F : LANE_N, t: 0 }); }
          }
        }
      }
      /* yayalar: mevsime uygun kıyafet, aynı anda en fazla 3, aynı kişiden ikincisi yok */
      if (frame > pedAt) {
        pedAt = frame + Math.round(rnd(110, 300) / quiet);
        if (countKind(function (s) { return s.lane === 2; }) < 3) {
          var popts = [];
          for (n in ATLAS2) {
            m = ATLAS2[n];
            if (m.kind !== 'ped' || onStreet(n)) continue;
            if (!seasonOK(m.season)) continue;
            if (rain && (n.indexOf('stroller') >= 0 || n.indexOf('dog') >= 0 || n.indexOf('corgi') >= 0)) continue;
            popts.push([n, m.season === 'rain' ? 3 : 1]);
          }
          n = choose(popts);
          if (n) {
            m = ATLAS2[n];
            var d2 = Math.random() < 0.5 ? 1 : -1, x2 = d2 > 0 ? L + 40 : R - 40, ok = true;
            for (i = 0; i < STREET.length; i++) if (STREET[i].lane === 2 && STREET[i].dir === d2 && Math.abs(STREET[i].x - x2) < 60) ok = false;
            if (ok) STREET.push({ kind: 'ped', n: n, face: m.face, lane: 2, dir: d2, x: x2, base: WALK_Y, sp: m.sp * (0.9 + Math.random() * 0.2), t: rnd(0, 20), umb: rain && m.season !== 'rain' ? UMB[rnd(0, UMB.length - 1)] : null, cyc: !!m.cyc });
          }
        }
      }
      if (!STRAY && frame > strayAt && skyPeriod() !== 'night' && !rainy()) {
        strayAt = frame + rnd(1400, 3200);
        if (Math.random() < 0.7) {
          var sd = Math.random() < 0.5 ? 1 : -1, r2 = Math.random();
          STRAY = { kind: r2 < 0.5 ? 'dog' : 'cat', dn: r2 < 0.25 ? 'dog_corgi' : 'dog_golden', pal: rnd(0, 2), dir: sd, x: sd > 0 ? L + 60 : R - 60, state: 'walk', t: 0, stopAt: rnd(170, 330), say: null };
        }
      }
    }
    function streetStep() {
      streetSpawn();
      var L = -ox - 140, R = LW - ox + 140;
      for (var i = STREET.length - 1; i >= 0; i--) {
        var s = STREET[i]; s.t = (s.t || 0) + 1;
        var sp = s.sp;
        if (s.lane < 2) {
          for (var j = 0; j < STREET.length; j++) { var o = STREET[j]; if (o !== s && o.lane === s.lane && (o.x - s.x) * s.dir > 0 && Math.abs(o.x - s.x) < 230) sp = Math.min(sp, o.sp); }
          if (CAR.state === 'road' && Math.abs(CAR.y - s.base) < 4 && (CAR.x - s.x) * s.dir > 0 && Math.abs(CAR.x - s.x) < 140) sp = Math.min(sp, 1.2);
          if (BIKE.state === 'road' && s.lane === 1 && (BIKE.x - s.x) * s.dir > 0 && Math.abs(BIKE.x - s.x) < 110) sp = Math.min(sp, 1.5);
        }
        s.x += s.dir * sp;
        if (s.x < L || s.x > R) STREET.splice(i, 1);
      }
      if (STRAY) {
        var a = STRAY; a.t++;
        if (a.say && --a.say.ttl <= 0) a.say = null;
        if (a.state === 'walk') {
          a.x += a.dir * 0.8;
          if (Math.abs(a.x - a.stopAt) < 1 && !a.done && skyPeriod() !== 'night') { a.state = 'wait'; a.t = 0; a.say = { kind: 'text', text: a.kind === 'dog' ? 'Hav hav!' : 'Miyav!', ttl: 40 }; }
          if (a.x < L || a.x > R) STRAY = null;
        } else if (a.state === 'wait' || a.state === 'wait2') {
          if (a.t % 120 === 60) a.say = { kind: 'text', text: a.kind === 'dog' ? 'Hav!' : 'Miyav…', ttl: 30 };
          if (a.t > (a.state === 'wait2' ? 900 : 400)) { a.state = 'walk'; a.done = true; if (a.feeder && a.feeder.task && a.feeder.task.act === 'feed') a.feeder.task = null; }
        } else if (a.state === 'eat') {
          if (a.t === 1) a.say = { kind: 'heart', text: a.kind === 'dog' ? 'Hav! Teşekkürler!' : 'Mırr… teşekkürler!', ttl: 40 };
          if (a.t > 220) { a.state = 'leave'; a.done = true; a.t = 0; a.say = { kind: 'heart', text: '', ttl: 30 }; }
        } else if (a.state === 'leave') {
          if (a.t > 20) { a.state = 'walk'; }
        }
      }
    }
    function umbrella(cx, top, col) {
      G2 = ctx;
      var w = [4, 8, 11, 13, 14, 15];
      for (var r = 0; r < w.length; r++) frm(cx - w[r], top + r, w[r] * 2 + 1, 1, r < 2 ? mix(col, '#ffffff', 0.25) : col);
      for (var q = -15; q <= 15; q += 5) frm(cx + q, top + 6, 2, 1, mix(col, '#000000', 0.35));
      frm(cx, top - 2, 1, 2, '#333333');
      frm(cx, top + 6, 1, 16, '#2a2a2a');
    }
    function shadow(cx, base, w) { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(X(cx - w / 2) * k, Y(base - 1) * k, w * k, 2 * k); }
    var LIGHTS = [];
    function streetItems() {
      var list = [], i;
      for (i = 0; i < STREET.length; i++) list.push(STREET[i]);
      if (STRAY) list.push({ kind: 'stray', base: WALK_Y - 0.5 });
      if (CAR.state === 'road' || CAR.state === 'out' || CAR.state === 'in') list.push({ kind: 'mycar', base: CAR.y });
      if (BIKE.state === 'road') list.push({ kind: 'mybike', base: LANE_N + 0.5 });
      list.sort(function (a, b) { return a.base - b.base; });
      return list;
    }
    function drawStreetItem(s, dk) {
      var w, fl;
      if (s.kind === 'ped') {
        var m = ATLAS2[s.n], nf = m.f.length, fi = m.cyc ? Math.floor(s.t / 3) % nf : Math.floor(s.t / 4) % nf;
        fl = s.dir !== s.face;
        shadow(s.x, s.base, 12);
        spr2(s.n, fi, s.x, s.base, fl);
        if (s.umb) umbrella(Math.round(X(s.x)) + (s.dir > 0 ? 2 : -2), Math.round(Y(s.base)) - 70, s.umb);
      } else if (s.kind === 'stray') {
        var a = STRAY, nm, rows, pal;
        fl = a.dir < 0;
        var walking = a.state === 'walk' || a.state === 'leave';
        if (a.state === 'eat') { G2 = ctx; frm(Math.round(X(a.x + a.dir * 12)) - 3, Math.round(Y(WALK_Y)) - 2, 7, 2, '#c0392b'); frm(Math.round(X(a.x + a.dir * 12)) - 2, Math.round(Y(WALK_Y)) - 3, 5, 1, '#e8b04a'); }
        if (a.kind === 'dog') { spr2(a.dn, walking ? Math.floor(a.t / 3) : 0, a.x, WALK_Y, fl); return; }
        rows = CAT_ROWS; pal = CAT_PALS[a.pal]; nm = walking ? (Math.floor(a.t / 3) % 2 ? 'walk1' : 'walk0') : a.state === 'eat' ? 'eat' : 'sit';
        var key = 'stcat' + a.pal + nm + (fl ? 'L' : 'R');
        var sp = cached(key, function () { return pixSprite(rows[nm], pal, true, fl); });
        blit(sp.c, Math.round(X(a.x)) - Math.floor(sp.w / 2), Math.round(Y(WALK_Y)) - sp.h + 1);
      } else if (s.kind === 'mycar') {
        w = sW('car_mini'); var h = sH('car_mini');
        shadow(CAR.x, CAR.y, w * 0.9);
        spr('car_mini', X(CAR.x - w / 2), Y(CAR.y - h + 2), CAR.dir > 0);
        if (dk > 0.4) LIGHTS.push([CAR.x + CAR.dir * w / 2, CAR.y - 10, CAR.dir]);
      } else if (s.kind === 'mybike') {
        var rider = null;
        for (var i = 0; i < chars.length; i++) if (chars[i].biking) rider = chars[i];
        if (!rider) return;
        var bfl2 = BIKE.dir < 0, bx2 = Math.round(X(BIKE.x)) - 18;
        bikeAt(bx2, Y(LANE_N), bfl2, '#c0392b');
        blit(sprite(rider.id, 'ride', frame % 8, bfl2, outfitOf(rider)), bfl2 ? bx2 + 2 : bx2 - 3, Y(LANE_N) - 54);
      } else {
        w = s2W(s.n); fl = s.dir !== s.face;
        shadow(s.x, s.base, w * 0.85);
        var bob = (s.kind === 'cyc' && Math.floor(s.t / 4) % 2) ? 1 : 0;
        spr2(s.n, 0, s.x, s.base - bob, fl);
        if (dk > 0.4 && s.kind !== 'cyc') LIGHTS.push([s.x + s.dir * w / 2, s.base - 10, s.dir]);
      }
    }

    /* =================== ARABA VE BİSİKLET =================== */
    function carStep() {
      var EDGE = 58;
      if (CAR.state === 'out') { CAR.y += 1.6; CAR.dir = -1; if (CAR.y >= LANE_F) { CAR.y = LANE_F; CAR.state = 'road'; CAR.dir = -1; } }
      else if (CAR.state === 'road') {
        CAR.x += CAR.dir * 2.1;
        if (CAR.dest === 'office' && !CAR.ret) { if (CAR.x > LW - ox + 80) CAR.state = 'away'; }
        else {
          if (CAR.ret && CAR.dir < 0 && Math.abs(CAR.x - 446) < 1.2) { CAR.x = 446; CAR.state = 'in'; }
          else if (CAR.dir > 0 && CAR.x > IW - EDGE) { CAR.dir = -1; CAR.y = LANE_F; }
          else if (CAR.dir < 0 && CAR.x < EDGE) { CAR.dir = 1; CAR.y = LANE_N; }
        }
      } else if (CAR.state === 'away') {
        if (CAR.ret) { CAR.state = 'road'; CAR.x = LW - ox + 70; CAR.dir = -1; CAR.y = LANE_F; }
      } else if (CAR.state === 'in') {
        CAR.y -= 1.6; if (CAR.y <= 322) { CAR.y = 322; CAR.state = 'home'; CAR.ret = false; }
      }
      if (BIKE.state === 'road') {
        var rid = false; for (var bi = 0; bi < chars.length; bi++) if (chars[bi].biking) rid = true;
        if (!rid) { BIKE.state = 'home'; BIKE.rider = null; BIKE.ret = false; }
        BIKE.x += BIKE.dir * 1.7;
        if (BIKE.ret && Math.abs(BIKE.x - 430) < 1) { BIKE.state = 'home'; BIKE.rider = null; BIKE.ret = false; }
        else if (BIKE.x > IW - 24) BIKE.dir = -1;
        else if (BIKE.x < 24) BIKE.dir = 1;
      }
    }
    function bikeAt(bx, yb, fl, col) {
      G2 = ctx;
      function m(dx) { return fl ? bx + 38 - dx : bx + dx; }
      G2.strokeStyle = '#2b2b30'; G2.lineWidth = k;
      ringC(m(5), yb - 8, 8); ringC(m(33), yb - 8, 8);
      G2.strokeStyle = col || '#c0392b'; G2.lineWidth = k * 1.3;
      seg(m(5), yb - 8, m(18), yb - 10); seg(m(18), yb - 10, m(14), yb - 21); seg(m(14), yb - 20, m(5), yb - 8);
      seg(m(14), yb - 21, m(29), yb - 22); seg(m(18), yb - 10, m(29), yb - 20); seg(m(29), yb - 23, m(33), yb - 8);
      fr(Math.min(m(10), m(16)), yb - 23, 6, 2, '#1e1e22'); fr(m(29), yb - 25, 1, 3, '#1e1e22'); fr(Math.min(m(28), m(33)), yb - 26, 5, 1, '#1e1e22');
    }
    function ringC(cx, cy, r) { G2.beginPath(); G2.arc((cx + 0.5) * k, (cy + 0.5) * k, r * k, 0, 2 * Math.PI); G2.stroke(); }
