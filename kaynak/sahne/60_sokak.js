    /* =================== SOKAK: yayalar, araçlar, otobüs durağı, sokak hayvanları ===================
       Şeritler: uzak şerit (LANE_F) sola gider, yakın şerit (LANE_N) sağa gider. Kaldırım WALK_Y.
       Az araç: yolda aynı anda en fazla 2 taşıt, aynı tipten ikincisi yok. Yaya en fazla 4. */
    var STREET = [], STRAY = null, zombAt = 400, strayAt = 900, vehAt = 120, pedAt = 40, busAt = 500, waitAt = 300;
    var BUS = null; /* durakta duran otobüs */
    var VTYPES = [['hatch', 3], ['sedan', 2], ['micro', 1.5], ['suv', 2], ['classic', 1.5], ['pickup', 1.5], ['van', 1.2], ['truck', 0.8], ['minibus', 0.8], ['bike', 2.2], ['moto', 1.2], ['scooter', 1.2], ['escoot', 1]];
    function choose(list) {
      var tot = 0, i;
      for (i = 0; i < list.length; i++) tot += list[i][1];
      var r = Math.random() * tot;
      for (i = 0; i < list.length; i++) { r -= list[i][1]; if (r <= 0) return list[i][0]; }
      return list.length ? list[0][0] : null;
    }
    function countKind(f) { var c = 0; for (var i = 0; i < STREET.length; i++) if (f(STREET[i])) c++; return c; }
    function vehLen(s) { return s.kind === 'veh' ? vehSprite(s.type, s.col).L : s.kind === 'moto' ? 60 : 40; }
    function laneFree(lane, x0) {
      if (CAR.state === 'road' && Math.abs(CAR.y - (lane ? LANE_N : LANE_F)) < 4 && Math.abs(CAR.x - x0) < 200) return false;
      for (var bk in BIKES) { var BB = BIKES[bk]; if (BB.state === 'road' && Math.abs(BB.y - (lane ? LANE_N : LANE_F)) < 4 && Math.abs(BB.x - x0) < 120) return false; }
      for (var i = 0; i < STREET.length; i++) { var s = STREET[i]; if (s.lane === lane && Math.abs(s.x - x0) < 220) return false; }
      return true;
    }
    function newVeh(type, lane) {
      var dir = lane === 0 ? -1 : 1, L = -ox - 110, R = LW - ox + 110, s;
      var base = lane === 0 ? LANE_F : LANE_N;
      if (type === 'bike') { var sp = randPed({ age: 'a', extra: null }); sp.helmet = Math.random() < 0.6 ? pick(['#2a2a30', '#e8e8e8', '#3a6fb8', '#c93a32', '#f2c040']) : null; s = { kind: 'bike', sp: sp, col: pick(['#3a6fb8', '#c93a32', '#2f7a4a', '#2a2a30', '#e8e8e8', '#d8506a']), bk: pick(['road', 'basket', 'city']), spd: 1.6 + Math.random() * 0.4 }; }
      else if (type === 'moto') { var sp2 = randPed({ age: 'a', extra: null }); sp2.helmet = pick(['#2a2a30', '#c93a32', '#e8e8e8', '#3a6fb8']); s = { kind: 'moto', mk: Math.random() < 0.5 ? 'sport' : 'cruiser', sp: sp2, col: pick(['#2a2a30', '#c93a32', '#3a6fb8', '#5a5a64']), spd: 2.6 }; }
      else if (type === 'scooter') { var sp3 = randPed({ age: 'a', extra: null }); sp3.helmet = pick(['#e8e8e8', '#f2c040', '#c93a32', '#7ab8e8']); s = { kind: 'moto', mk: 'scooter', sp: sp3, col: pick(['#e8e0c8', '#7ab8e8', '#c93a32', '#9ad06a', '#f2c040']), spd: 2.0 }; }
      else if (type === 'escoot') { var sp4 = randPed({ age: 'a', extra: null }); s = { kind: 'escoot', sp: sp4, spd: 1.8 }; }
      else s = { kind: 'veh', type: type, col: type === 'bus' ? pick(['#e8b030', '#e8e8ec', '#3a8ad8']) : type === 'truck' ? pick(['#2a6ab8', '#c93a32', '#e8e8ec']) : pick(CARCOL), spd: type === 'truck' ? 1.8 : type === 'bus' ? 1.9 : 2.2 + Math.random() * 0.5 };
      s.type = type; s.lane = lane; s.dir = dir; s.base = base; s.x = dir > 0 ? L : R; s.dist = 0; s.t = 0; s.v = s.spd;
      return s;
    }
    function streetSpawn() {
      var h = hourF(), quiet = h < 6 || h >= 23 ? 0.2 : h < 7.5 || h > 21.5 ? 0.55 : 1, i, n, rain = rainy(), night = skyPeriod() === 'night';
      /* taşıtlar */
      if (frame > vehAt) {
        vehAt = frame + Math.round(rnd(140, 380) / quiet);
        var nv = countKind(function (s) { return s.lane < 2; });
        if (nv < 2) {
          var opts = [];
          for (i = 0; i < VTYPES.length; i++) {
            n = VTYPES[i][0];
            if (countKind(function (s) { return s.type === n; }) > 0) continue;
            if ((n === 'bike' || n === 'moto' || n === 'scooter' || n === 'escoot') && (rain || wcat() === 'snow')) continue;
            if ((n === 'bike' || n === 'escoot') && (night || curT() < 3)) continue;
            opts.push(VTYPES[i]);
          }
          n = choose(opts);
          var lane = Math.random() < 0.5 ? 0 : 1, x0 = lane === 0 ? LW - ox + 110 : -ox - 110;
          if (n && laneFree(lane, x0)) STREET.push(newVeh(n, lane));
        }
      }
      /* otobüs: gündüz düzenli, uzak şeritte, durakta durur */
      if (frame > busAt && h > 6.3 && h < 23.3) {
        busAt = frame + rnd(700, 1300);
        if (!countKind(function (s) { return s.type === 'bus'; }) && laneFree(0, LW - ox + 110)) { var b = newVeh('bus', 0); b.stopAt = STOP_BUSX; STREET.push(b); }
      }
      /* yayalar */
      if (frame > pedAt) {
        pedAt = frame + Math.round(rnd(90, 260) / quiet);
        if (countKind(function (s) { return s.kind === 'ped' && s.state !== 'wait'; }) < 3 && !(night && Math.random() < 0.6)) {
          var sp = randPed();
          if (rain && (sp.extra === 'stroller' || sp.extra === 'dog' || sp.extra === 'run')) sp.extra = 'umbrella';
          var d = Math.random() < 0.5 ? 1 : -1, x = d > 0 ? -ox - 30 : LW - ox + 30, ok = true;
          for (i = 0; i < STREET.length; i++) if (STREET[i].kind === 'ped' && STREET[i].dir === d && Math.abs(STREET[i].x - x) < 70) ok = false;
          if (ok) STREET.push({ kind: 'ped', sp: sp, lane: 2, dir: d, x: x, base: WALK_Y, dist: rnd(0, 20), state: 'walk', t: 0, bus: !sp.extra && Math.random() < 0.3 });
        }
      }
      /* gece yarısı: arada bir zombi sokaktan topallayarak geçer */
      if (frame > zombAt) {
        zombAt = frame + rnd(1400, 3200);
        var hz = hourF();
        if ((hz >= 22 || hz < 5) && darkness() > 0.6 && !countKind(function (s) { return s.sp && s.sp.zombie; }) && Math.random() < 0.7) spawnZombie();
      }
      /* durakta bekleyen biri belirir (kenardan yürüyerek gelir) */
      if (frame > waitAt && h > 6.3 && h < 23) {
        waitAt = frame + rnd(500, 1100);
        if (countKind(function (s) { return s.state === 'wait'; }) < 2) {
          var sp5 = randPed({ extra: rain ? 'umbrella' : null }), d5 = Math.random() < 0.5 ? 1 : -1;
          STREET.push({ kind: 'ped', sp: sp5, lane: 2, dir: d5, x: d5 > 0 ? -ox - 30 : LW - ox + 30, base: WALK_Y, dist: 0, state: 'walk', t: 0, bus: true });
        }
      }
      if (!STRAY && frame > strayAt && !night && !rainy()) {
        strayAt = frame + rnd(1400, 3200);
        if (Math.random() < 0.7) {
          var sd = Math.random() < 0.5 ? 1 : -1, r2 = Math.random();
          STRAY = { kind: r2 < 0.5 ? 'dog' : 'cat', dog: randDog(), pal: rnd(0, 2), dir: sd, x: sd > 0 ? -ox - 60 : LW - ox + 60, state: 'walk', t: 0, stopAt: rnd(150, 330), say: null, dist: 0 };
        }
      }
    }
    var STOP_BUSX = 224; /* otobüsün durakta durduğu orta nokta (ön kapı tabelanın yanına gelir) */
    function busDoorX(s) { var v = vehSprite('bus', s.col), left = s.x - v.L / 2; return Math.round(s.dir < 0 ? left + 24 : left + v.L - 24); }
    function streetStep() {
      streetSpawn();
      var L = -ox - 140, R = LW - ox + 140, i, j;
      for (i = STREET.length - 1; i >= 0; i--) {
        var s = STREET[i]; s.t++;
        if (s.held) continue;
        if (s.kind === 'ped') { pedStep(s, i); if (s.x < L || s.x > R || s.gone) { forgetPed(s.sp); STREET.splice(i, 1); } continue; }
        var target = s.spd;
        /* önündeki taşıtı takip et (çarpışma yok) */
        var myL = vehLen(s);
        for (j = 0; j < STREET.length; j++) {
          var o = STREET[j];
          if (o === s || o.lane !== s.lane || o.kind === 'ped') continue;
          var gap = (o.x - s.x) * s.dir - (myL + vehLen(o)) / 2;
          if (gap > -10 && gap < 70) target = Math.min(target, gap < 12 ? 0 : o.v);
        }
        if (CAR.state === 'road' && Math.abs(CAR.y - s.base) < 4) { var g2 = (CAR.x - s.x) * s.dir - (myL + 62) / 2; if (g2 > -10 && g2 < 70) target = Math.min(target, g2 < 12 ? 0 : 2); }
        for (var bk2 in BIKES) { var B3 = BIKES[bk2]; if (B3.state === 'road' && Math.abs(B3.y - s.base) < 4) { var g3 = (B3.x - s.x) * s.dir - (myL + 40) / 2; if (g3 > -10 && g3 < 60) target = Math.min(target, g3 < 10 ? 0 : 1.6); } }
        if ((CAR.state === 'out' || CAR.state === 'in') && s.lane === 0) { var g4 = (CAR.x - s.x) * s.dir - (myL + 62) / 2; if (g4 > -10 && g4 < 60) target = 0; }
        /* otobüs durağı */
        if (s.type === 'bus' && s.stopAt !== undefined) {
          var dd = (s.x - s.stopAt) * -s.dir;
          if (s.stopT === undefined && dd > 0 && dd < 70) target = Math.min(target, Math.max(0.25, dd / 30));
          if (s.stopT === undefined && dd <= 0.8 && dd > -4) { s.x = s.stopAt; s.stopT = 0; BUS = s; busArrive(s); }
          if (s.stopT !== undefined && s.stopT < 150) { s.stopT++; target = 0; if (s.stopT === 150) { BUS = null; s.stopAt = undefined; } }
        }
        s.v += Math.max(-0.4, Math.min(0.12, target - s.v));
        if (s.v < 0) s.v = 0;
        s.x += s.dir * s.v; s.dist += s.v;
        if (s.x < L || s.x > R) { if (s.sp) forgetPed(s.sp); STREET.splice(i, 1); }
      }
      strayStep(L, R);
    }
    /* Otobüs durdu: inenler ve binenler */
    function busArrive(s) {
      var door = busDoorX(s), n = rnd(0, 2);
      for (var q = 0; q < n; q++) {
        var sp = randPed({ extra: rainy() ? 'umbrella' : null });
        STREET.push({ kind: 'ped', sp: sp, lane: 2, dir: Math.random() < 0.5 ? 1 : -1, x: door, base: WALK_Y, dist: 0, state: 'alight', t: -q * 26, doorX: door });
      }
      for (var i = 0; i < STREET.length; i++) if (STREET[i].state === 'wait') { STREET[i].state = 'board'; STREET[i].doorX = door; }
      s.say = { kind: 'text', text: pick(['Durak: Orman Sokağı', 'Ormanevler durağı', 'Son durak sahil!']), ttl: 50 };
    }
    var ZSAY = ['Beyiiin…', 'Ghhhh…', 'Uuuhh…', 'Grrr… acıktım…', 'Hıırrr…'];
    function spawnZombie(dir, x) {
      var d = dir || (Math.random() < 0.5 ? 1 : -1);
      var z = { kind: 'ped', sp: { id: ++PEDID, zombie: true, v: rnd(0, 11), age: 'a', speed: 0.32, extra: null }, lane: 2, dir: d, x: x === undefined ? (d > 0 ? -ox - 30 : LW - ox + 30) : x, base: WALK_Y, dist: 0, state: 'walk', t: 0 };
      STREET.push(z);
      for (var i = 0; i < chars.length; i++) { var c = chars[i]; if (!c.inBed && !c.held && !c.inCar && !c.biking && Math.random() < 0.6) { say(c, 'text', pick(c.id === 'okan' ? ['Filiz, sokakta bir zombi var!', 'Kapıyı kilitleyeyim!', 'Zombi mi o?!'] : ['Okan! Zombi geçiyor!', 'Aman, perdeleri kapatalım!', 'Bebeğimizi koruyacağız!']), 56); break; } }
      return z;
    }
    function pedStep(s) {
      if (s.sp.zombie) { if (s.t % 260 === 130 && Math.random() < 0.6) s.say = { kind: 'text', text: pick(ZSAY), ttl: 40 }; }
      var sp = s.sp, v = sp.speed;
      if (s.state === 'alight') { if (s.t >= 0) s.state = 'walk'; return; }
      if (s.state === 'wait') {
        if (s.say && --s.say.ttl <= 0) s.say = null;
        if (s.t % 400 === 200 && Math.random() < 0.4) s.say = { kind: 'text', text: pick(['Otobüs gecikti…', 'Hâlâ gelmedi mi?', 'Bugün hava ' + (rainy() ? 'yağmurlu.' : 'güzel.')]), ttl: 40 };
        if (s.t > 2400) { s.state = 'walk'; s.bus = false; }
        return;
      }
      if (s.state === 'board') {
        if (!BUS) { s.state = 'wait'; return; }
        s.dir = s.doorX > s.x ? 1 : -1;
        if (Math.abs(s.x - s.doorX) <= v) { s.gone = true; return; }
        s.x += s.dir * v; s.dist += v; return;
      }
      /* durağa gelince bekle */
      if (s.bus && s.state === 'walk') {
        var spot = STOP.bx0 + 6 + countKind(function (o) { return o.state === 'wait'; }) * 12;
        if (Math.abs(s.x - spot) < v + 0.1) { s.x = spot; s.state = BUS ? 'board' : 'wait'; s.doorX = BUS ? busDoorX(BUS) : 0; s.t = 0; s.dir = 1; return; }
      }
      s.x += s.dir * v; s.dist += v;
    }
    function strayStep(L, R) {
      if (!STRAY) return;
      var a = STRAY; a.t++;
      if (a.say && --a.say.ttl <= 0) a.say = null;
      if (a.held) return;
      if (a.state === 'walk') {
        a.x += a.dir * 0.8; a.dist += 0.8;
        if (Math.abs(a.x - a.stopAt) < 1 && !a.done && skyPeriod() !== 'night') { a.state = 'wait'; a.t = 0; a.say = { kind: 'text', text: a.kind === 'dog' ? 'Hav hav!' : 'Miyav!', ttl: 40 }; }
        if (a.x < L || a.x > R) STRAY = null;
      } else if (a.state === 'wait' || a.state === 'wait2') {
        if (a.t % 120 === 60) a.say = { kind: 'text', text: a.kind === 'dog' ? 'Hav!' : 'Miyav…', ttl: 30 };
        if (a.t > (a.state === 'wait2' ? 900 : 400)) { a.state = 'walk'; a.done = true; if (a.feeder && a.feeder.task && a.feeder.task.act === 'feed') a.feeder.task = null; }
      } else if (a.state === 'eat') {
        if (a.t === 1) a.say = { kind: 'heart', text: a.kind === 'dog' ? 'Hav! Teşekkürler!' : 'Mırr… teşekkürler!', ttl: 40 };
        if (a.t > 220) { a.state = 'leave'; a.done = true; a.t = 0; a.say = { kind: 'heart', text: '', ttl: 30 }; }
      } else if (a.state === 'leave') {
        if (a.t > 20) a.state = 'walk';
      }
    }

    /* ----- Bizim araba ve bisikletler ----- */
    var BIKECOL = { okan: '#3a6fb8', filiz: '#d8506a' };
    function carStep() {
      var off = 120;
      if (CAR.state === 'out') { CAR.y += 1.4; CAR.dir = -1; if (CAR.y >= LANE_F) { CAR.y = LANE_F; CAR.state = 'road'; } }
      else if (CAR.state === 'road') {
        CAR.x += CAR.dir * 2.1; CAR.dist += 2.1;
        if (CAR.ret && CAR.dir < 0 && Math.abs(CAR.y - LANE_F) < 1 && Math.abs(CAR.x - GAR_MID) < 1.2) { CAR.x = GAR_MID; CAR.state = 'in'; }
        else if (CAR.x < -ox - off || CAR.x > LW - ox + off) { CAR.state = 'away'; CAR.awayT = rnd(30, 140); }
      } else if (CAR.state === 'away') {
        if (--CAR.awayT <= 0 || CAR.ret) {
          /* soldan çıktıysa yakın şeritte soldan döner; dönüşte uzak şeritten gelip garaja girer */
          if (CAR.ret || CAR.dir > 0) { CAR.dir = -1; CAR.y = LANE_F; CAR.x = LW - ox + off - 10; }
          else { CAR.dir = 1; CAR.y = LANE_N; CAR.x = -ox - off + 10; }
          CAR.state = 'road';
        }
      } else if (CAR.state === 'in') {
        CAR.y -= 1.4; if (CAR.y <= GAR.base) { CAR.y = GAR.base; CAR.state = 'home'; CAR.ret = false; }
      }
      bikeStep(BIKES.okan); bikeStep(BIKES.filiz);
    }
    function bikeStep(B) {
      if (B.state === 'home') return;
      var rc = null; for (var bi = 0; bi < chars.length; bi++) if (chars[bi].id === B.id && chars[bi].biking) rc = chars[bi];
      if (!rc) { B.state = 'home'; B.ret = false; return; }
      if (B.state === 'out') { B.y += 1.2; B.dir = -1; if (B.y >= LANE_F) { B.y = LANE_F; B.state = 'road'; } }
      else if (B.state === 'road') {
        var sp = B.id === 'filiz' ? 1.55 : 1.75;
        B.x += B.dir * sp; B.dist += sp;
        if (B.ret && B.dir < 0 && Math.abs(B.y - LANE_F) < 1 && Math.abs(B.x - B.hx) < 1) { B.x = B.hx; B.state = 'in'; }
        else if (B.x < -ox - 60 || B.x > LW - ox + 60) { B.state = 'away'; B.awayT = rnd(30, 150); }
      } else if (B.state === 'away') {
        if (--B.awayT <= 0 || B.ret) {
          if (B.ret || B.dir > 0) { B.dir = -1; B.y = LANE_F; B.x = LW - ox + 50; }
          else { B.dir = 1; B.y = LANE_N; B.x = -ox - 50; }
          B.state = 'road';
        }
      } else if (B.state === 'in') { B.y -= 1.2; if (B.y <= GAR.base) { B.state = 'home'; B.ret = false; } }
    }

    /* ----- Sokak öğelerini çiz ----- */
    function shadow(cx, base, w) { D.fillStyle = 'rgba(0,0,0,0.22)'; D.fillRect(Math.round(X(cx - w / 2)), Math.round(Y(base - 1)), Math.round(w), 2); }
    function umbrella(cx, top, col) {
      var w = [4, 8, 11, 13, 14, 15];
      for (var r = 0; r < w.length; r++) A(cx - w[r], top + r, w[r] * 2 + 1, 1, r < 2 ? mix(col, '#ffffff', 0.25) : col);
      for (var q = -15; q <= 15; q += 5) A(cx + q, top + 6, 2, 1, mix(col, '#000000', 0.35));
      A(cx, top - 2, 1, 2, '#333333');
    }
    var LIGHTS = [];
    function streetItems() {
      var list = [], i;
      for (i = 0; i < STREET.length; i++) if (!STREET[i].held) list.push(STREET[i]);
      if (STRAY && !STRAY.held) list.push({ kind: 'stray', base: WALK_Y - 0.5 });
      if (CAR.state === 'road' || CAR.state === 'out' || CAR.state === 'in') list.push({ kind: 'mycar', base: CAR.y });
      for (var bk3 in BIKES) { var B4 = BIKES[bk3]; if (B4.state === 'road' || B4.state === 'out' || B4.state === 'in') list.push({ kind: 'mybike', id: bk3, base: B4.y + 0.5 }); }
      list.sort(function (a, b) { return a.base - b.base; });
      return list;
    }
    function pedFrame(s) {
      if (s.state === 'wait' || s.held) return 8;
      var S = s.sp.extra === 'run' ? 7 : s.sp.zombie ? 2.2 : skel(s.sp.age).S;
      return Math.floor(s.dist / (4 * S) * 8) % 8;
    }
    function drawPed(s, x, base) {
      var sp = s.sp, fi = pedFrame(s), spr = pedSprite(sp, fi), fl = s.dir < 0, bx = Math.round(X(x)) - 20, by = Math.round(Y(base)) - FEET;
      if (sp.extra === 'dog') {
        var dg = dogSprite(sp.dog, s.state === 'wait' ? 0 : Math.floor(s.dist / 3) % 4, s.state === 'wait' ? 'sit' : 'walk'), dx = fl ? -dg.w - 6 : 26;
        var dX = Math.round(X(x)) + dx, dY = Math.round(Y(base)) - dg.h + 1;
        blit(fl ? dg.f : dg.c, dX, dY);
        var hx = bx + (fl ? 44 - 1 - spr.hand[0] : spr.hand[0]), hy = by + spr.hand[1] + 1, nx = fl ? dX + dg.w - 1 - dg.neck[0] : dX + dg.neck[0], ny = dY + dg.neck[1];
        D.fillStyle = '#2a2a2a';
        for (var q = 0; q <= 10; q++) { var t = q / 10; D.fillRect(Math.round(hx + (nx - hx) * t), Math.round(hy + (ny - hy) * t + Math.sin(t * Math.PI) * 3), 1, 1); }
      }
      shadow(x, base, 12);
      blit(fl ? spr.f : spr.c, fl ? bx - 4 : bx, by);
      if (sp.extra === 'stroller') { var st = strollerSprite(sp.strollerC, Math.floor(s.dist / 3) % 4); if (fl) blitFlip(st, bx - 4 + 44 - spr.hand[0] + 1 - 24, by + spr.hand[1] - 3); else blit(st, bx + spr.hand[0] - 1, by + spr.hand[1] - 3); }
      if (sp.extra === 'umbrella') umbrella(fl ? bx - 4 + 44 - spr.hand[0] - 1 : bx + spr.hand[0], by - 6, sp.umbC);
    }
    function drawStreetItem(s, dk) {
      var i;
      if (s.kind === 'ped') { drawPed(s, s.x, s.base); return; }
      if (s.kind === 'stray') {
        var a = STRAY, fl = a.dir < 0, walking = a.state === 'walk' || a.state === 'leave';
        if (a.state === 'eat') { A(Math.round(X(a.x + a.dir * 12)) - 3, Math.round(Y(WALK_Y)) - 2, 7, 2, '#c0392b'); A(Math.round(X(a.x + a.dir * 12)) - 2, Math.round(Y(WALK_Y)) - 3, 5, 1, '#e8b04a'); }
        if (a.kind === 'dog') { var dg = dogSprite(a.dog, Math.floor(a.dist / 3) % 4, walking ? 'walk' : a.state === 'eat' ? 'eat' : 'sit'); blit(fl ? dg.f : dg.c, Math.round(X(a.x)) - Math.floor(dg.w / 2), Math.round(Y(WALK_Y)) - dg.h + 1); return; }
        var nm = walking ? (Math.floor(a.dist / 4) % 2 ? 'walk1' : 'walk0') : a.state === 'eat' ? 'eat' : 'sit', pal = CAT_PALS[a.pal];
        var sp = cached('stcat' + a.pal + nm + (fl ? 'L' : 'R'), function () { return pixSprite(CAT_ROWS[nm], pal, true, fl); });
        blit(sp.c, Math.round(X(a.x)) - Math.floor(sp.w / 2), Math.round(Y(WALK_Y)) - sp.h + 1);
        return;
      }
      if (s.kind === 'mycar') {
        shadow(CAR.x, CAR.y, 56);
        drawVehicle('mini', '', CAR.x, CAR.y, CAR.dir, CAR.dist);
        var occ = []; for (i = 0; i < chars.length; i++) if (chars[i].inCar) occ.push(chars[i]);
        if (occ.length > 1 && occ[0].id !== 'okan') occ.reverse();
        var cx0 = Math.round(X(CAR.x) - 31), cy0 = Math.round(Y(CAR.y) - 29);
        for (i = 0; i < occ.length && i < 2; i++) {
          var wx0 = CAR.dir > 0 ? (i === 0 ? 25.5 : 11) : (i === 0 ? 24 : 38.5), ww = 12.5;
          D.save(); D.beginPath(); D.rect(cx0 + wx0, cy0 + 5.5, ww, 9); D.clip();
          blit(sprite(occ[i].id, 'sideHead', 0, CAR.dir < 0, outfitOf(occ[i])), cx0 + wx0 + ww / 2 - 20 + (CAR.dir > 0 ? -1 : 1), cy0 + 10 - 13 + 1);
          D.fillStyle = 'rgba(120,170,210,0.22)'; D.fillRect(cx0 + wx0, cy0 + 5.5, ww, 9);
          D.restore();
        }
        if (dk > 0.4) LIGHTS.push([CAR.x + CAR.dir * 31, CAR.y - 12, CAR.dir]);
        return;
      }
      if (s.kind === 'mybike') {
        var rider = null, BK = BIKES[s.id];
        for (i = 0; i < chars.length; i++) if (chars[i].biking && chars[i].id === s.id) rider = chars[i];
        if (!rider) return;
        var bfl = BK.dir < 0, bx = Math.round(X(BK.x)) - 20, by = Math.round(Y(BK.y));
        drawBike(BK.x, BK.y, BK.dir, BIKECOL[rider.id], rider.id === 'filiz' ? 'basket' : 'road', BK.dist);
        blit(sprite(rider.id, 'ride', Math.floor(BK.dist / 3) % 8, bfl, outfitOf(rider)), bfl ? bx + 3 : bx - 3, by - 54);
        return;
      }
      if (s.kind === 'veh') {
        var v = vehSprite(s.type, s.col);
        shadow(s.x, s.base, v.L * 0.9);
        drawVehicle(s.type, s.col, s.x, s.base, s.dir, s.dist);
        if (dk > 0.4) LIGHTS.push([s.x + s.dir * v.L / 2, s.base - 12, s.dir]);
        return;
      }
      if (s.kind === 'bike') {
        shadow(s.x, s.base, 36);
        drawBike(s.x, s.base, s.dir, s.col, s.bk, s.dist);
        var rs = pedRideSprite(s.sp, Math.floor(s.dist / 3) % 8), rbx = Math.round(X(s.x)) - 20;
        blit(s.dir > 0 ? rs.c : rs.f, s.dir > 0 ? rbx - 3 : rbx + 3, Math.round(Y(s.base)) - 54);
        return;
      }
      if (s.kind === 'moto') { shadow(s.x, s.base, 50); drawMoto(s.mk, s.col, s.sp, s.x, s.base, s.dir, s.dist); if (dk > 0.4) LIGHTS.push([s.x + s.dir * 26, s.base - 14, s.dir]); return; }
      if (s.kind === 'escoot') {
        var e = escootSprite(), ps = pedSprite(s.sp, 8), ex = Math.round(X(s.x));
        shadow(s.x, s.base, 24);
        blit(s.dir > 0 ? ps.c : ps.f, ex - (s.dir > 0 ? 24 : 20), Math.round(Y(s.base)) - FEET - 3);
        blit(s.dir > 0 ? e.c : e.f, ex - 15, Math.round(Y(s.base)) - 33);
      }
    }
