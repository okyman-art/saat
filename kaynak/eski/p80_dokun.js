    /* =================== DÖNGÜ =================== */
    function loop() {
      frame++;
      if (frame % 8 === 0 && (window.innerWidth !== lastW || window.innerHeight !== lastH)) layout();
      if (bikeDay !== dayKey()) { bikeDay = dayKey(); bikeDone = false; TRASH.n = 0; }
      for (var i = 0; i < chars.length; i++) stepChar(chars[i]);
      if (frame % 4 === 0) tasksStep();
      carStep(); catStep(); birdStep(); streetStep(); planeStep(); smokeStep(); dialogStep();
      draw();
    }
    function setupChars() {
      var ids = who === 'ikisi' ? ['okan', 'filiz'] : [who === 'kadin' ? 'filiz' : 'okan'];
      chars = []; CAR.state = 'home'; CAR.x = 446; CAR.y = 322; CAR.dest = ''; CAR.ret = false; BIKE.state = 'home'; BIKE.rider = null; BIKE.ret = false;
      FIRE.task = null;
      if (curT() < 12 && hourF() >= 8 && hourF() < 23) FIRE.lit = true;
      for (var i = 0; i < ids.length; i++) chars.push(newChar(ids[i]));
      for (i = 0; i < chars.length; i++) setAct(chars[i], desired(chars[i]), true);
    }
    function startScene() {
      if (running) return;
      running = true;
      cv.style.display = 'block';
      loadAssets();
      layout();
      setupChars();
      loop();
      timer = setInterval(loop, 125);
    }
    function stopScene() {
      if (!running) return;
      running = false;
      clearInterval(timer); timer = null;
      cv.style.display = 'none';
    }

    /* Dokunma */
    function charBox(c) {
      if (c.inCar || c.held) return null;
      if (c.inBed) return [X(c.id === 'okan' ? 207 : 233), Y(220), Y(242)];
      if (c.biking) { if (BIKE.state !== 'road') return null; return [X(BIKE.x), Y(LANE_N) - 52, Y(LANE_N)]; }
      var fo = frameOf(c);
      if (fo.lie && c.state === 'do') return [X(32), Y(306), Y(330)];
      if (fo.swim && c.state === 'do') return [X(c.swimX), Y(318), Y(336)];
      if (fo.spin && c.state === 'do') return [X(306), Y(118), Y(165)];
      var wy = Y(walkY(c));
      return [X(c.x), wy - 52, wy + 2];
    }
    function charAt(px, py) {
      if (!running) return -1;
      var lx = px / P, ly = py / P;
      for (var i = chars.length - 1; i >= 0; i--) {
        var b = charBox(chars[i]);
        if (b && Math.abs(lx - b[0]) < 12 && ly > b[1] && ly < b[2]) return i;
      }
      return -1;
    }
    function hit(px, py) {
      if (!running) return false;
      var lx = px / P, ly = py / P, i;
      var ci = charAt(px, py);
      if (ci >= 0) { talk(chars[ci]); return true; }
      var cyy = Y(catY());
      if (Math.abs(lx - X(CAT.x)) < 13 && ly > cyy - 18 && ly < cyy + 3) { CAT.say = { kind: 'heart', text: pick(['Miyav! Ben Tarçın.', 'Mırr mırr…', 'Mama vakti mi?']), ttl: 40 }; return true; }
      if (STRAY && Math.abs(lx - X(STRAY.x)) < 14 && ly > Y(WALK_Y) - 18 && ly < Y(WALK_Y) + 3) { STRAY.say = { kind: 'heart', text: STRAY.kind === 'dog' ? 'Hav hav! Karnım aç.' : 'Miyav! Karnım aç.', ttl: 40 }; return true; }
      if (lx > X(WORK.x0) - 2 && lx < X(WORK.x1) + 2 && ly > Y(WORK.y0) && ly < Y(WORK.y1)) {
        WSAY = { kind: 'text', text: CAR.state === 'away' && CAR.dest === 'office' ? 'İşyeri: Okan şu an burada çalışıyor.' : 'İşyeri: Okan\'ın çalıştığı yer.', ttl: 56 }; return true;
      }
      for (i = 0; i < BIRDS.length; i++) {
        var b = BIRDS[i];
        if ((b.state === 'sit' || b.state === 'peck') && Math.abs(lx - X(b.x)) < 8 && Math.abs(ly - Y(b.y) + 3) < 8) { birdLeave(b); return true; }
      }
      return false;
    }
    function talk(c) {
      if (c.inBed) { say(c, 'text', pick(['Şşş… uyuyorum', 'Zzz… beş dakika daha…', 'Rüyamda ormandaydım…']), 40); return; }
      var L = talkLines(c), idx = c.talkIdx % L.length;
      c.talkIdx++;
      var line = L[idx];
      say(c, idx === 2 ? 'heart' : 'text', line, 64);
      c.talkAt = frame + 600;
      if (c.state === 'do' && !sitting(c) && !c.biking && !c.inCar && ['hammock', 'paint', 'scope', 'swim', 'spin', 'hug'].indexOf(c.act) < 0) c.waveT = 20;
      var o = otherChar(c);
      if (idx === 2 && o && !o.inBed && !o.inCar && !o.biking) o.pending = { at: frame + 20, kind: 'heart', text: pick(REPLY[o.id]) };
    }

    /* =================== SÜRÜKLE-BIRAK =================== */
    var held = null;
    var OKLINE = {
      tv: 'Tamam, biraz dizi izleyeyim.', read: 'Kitap okuma vakti!', hammock: 'Ohh, hamak!', snack: 'Bir şeyler atıştırayım.',
      cook: 'Yemek yapayım o zaman.', coffeeK: 'Kahve iyi gider!', drive: 'Arabayla bir tur atayım.', bikeOut: 'Bisiklete binme zamanı!',
      coffeeBal: 'Balkonda kahve içeyim.', sleep: 'Biraz kestireyim…', pc: 'Bilgisayara bakayım.', paint: 'Resim yapayım!',
      beanRead: 'Minderde kitap okuyayım.', yoga: 'Biraz yoga yapayım.', weights: 'Biraz dambıl çalışayım!', scope: 'Teleskopla bakayım!',
      gaze: 'Burası güzelmiş.', spin: 'Biraz pedal çevireyim!', gDig: 'Tarhı çapalayayım.', gPlant: 'Fide dikeyim.', gHarvest: 'Seradan domates toplayayım.',
      gWater: 'Seradaki fideleri sulayayım.', gFlower: 'Çiçekleri sulayayım.', swim: 'Havuza atlıyorum!', trash: 'Çöpü atayım.',
      fireLight: 'Şömineyi yakayım.', fireSit: 'Şöminenin başında oturayım.'
    };
    function grab(px, py) {
      var i = charAt(px, py);
      if (i < 0) return false;
      var c = chars[i];
      if (c.biking) { c.biking = false; BIKE.state = 'home'; BIKE.rider = null; BIKE.ret = false; }
      c.inBed = false; c.held = true; c.path = []; c.state = 'do'; c.task = null;
      c.act = 'held'; c.key = 'held';
      c.hx = px / P - ox; c.hy = py / P - oy;
      say(c, 'text', pick(['Hop!', 'Nereye gidiyoruz?', 'Uçuyorum!', 'Beni nereye götürüyorsun?']), 40);
      held = c;
      return true;
    }
    function dragTo(px, py) { if (held) { held.hx = px / P - ox; held.hy = py / P - oy; } }
    function zoneAt(lx, ly) {
      var d = lx - ox, y = ly - oy, f, act = 'gaze', Z, i;
      if (d > 396 && d < 506 && y > 222 && y < 322) return { f: 3, x: 440, act: CAR.state !== 'home' ? 'gaze' : (y < 272 ? 'bikeOut' : 'drive') };
      if (d >= 127 && d <= 397 && y <= 168 && y >= roofY(d) - 6) f = 2;
      else if (d >= 127 && d <= 392 && y > 168 && y <= 253) f = 1;
      else if (d >= 84 && d < 127 && y > 190 && y <= 248) f = 4;
      else if (d >= 127 && d <= 397 && y > 253 && y <= 312) f = 0;
      else f = 3;
      if (f === 3) {
        if (d < 68 && y > 296 && y < 342) act = 'hammock';
        else if (d < 112 && y > 230 && y < 342) act = 'gWater';
        else if (d >= 112 && d < 196 && y > 312 && y < 352) act = 'gPlant';
        else if (d >= 262 && d < 386 && y > 314 && y < 348) act = 'swim';
        else if (d >= 380 && d < 400 && y > 320 && y < 352) act = 'trash';
        else if (d >= 196 && d < 262 && y > 312 && y < 352) act = 'gFlower';
      } else {
        Z = {
          0: [[0, 165, 'read'], [165, 262, 'tv'], [262, 325, 'snack'], [325, 346, 'coffeeK'], [346, 372, 'cook'], [372, 999, 'gaze']],
          1: [[0, 188, 'weights'], [188, 262, 'sleep'], [262, 288, 'gaze'], [288, 350, 'pc'], [350, 999, 'gaze']],
          2: [[0, 196, 'gaze'], [196, 232, 'paint'], [232, 276, FIRE.lit ? 'fireSit' : 'beanRead'], [276, 300, FIRE.lit ? 'fireSit' : 'fireLight'], [300, 999, 'spin']],
          4: [[0, 999, 'coffeeBal']]
        }[f];
        for (i = 0; i < Z.length; i++) if (d >= Z[i][0] && d < Z[i][1]) act = Z[i][2];
      }
      var lim = LIM[f];
      return { f: f, x: Math.max(lim[0], Math.min(lim[1], Math.round(d))), act: act };
    }
    function hugAt(c, o) {
      var t = new Date().getTime();
      var base = o.inBed ? null : o;
      if (!base) {
        c.f = 1; c.x = o.id === 'okan' ? 222 : 218; c.state = 'do';
        giveTask(c, 'hug', 9000, { f: 1, x: c.x, dir: 1 });
        setAct(c, desired(c), false);
        say(c, 'heart', pick(['Uyurken bile çok tatlısın.', 'İyi uykular aşkım.']), 56);
        o.pending = { at: frame + 22, kind: 'heart', text: 'Zzz… ben de seni seviyorum…' };
        for (var q = 0; q < 5; q++) HEARTS.push({ x: 220 + rnd(-6, 6), y: 222, t: -q * 6, p: Math.random() * 6 });
        return;
      }
      if (o.state === 'walk') o.path = [];
      var fl = o.f, x = Math.round(o.x);
      if (o.act === 'swim' || frameOf(o).lie || frameOf(o).spin) { fl = o.act === 'swim' ? 3 : o.act === 'spin' ? 2 : 3; x = o.act === 'swim' ? 300 : o.act === 'spin' ? 300 : 60; }
      x = Math.max(LIM[fl][0] + 8, Math.min(LIM[fl][1] - 8, x));
      o.f = fl; o.x = x + 5; o.state = 'do'; o.t = 0;
      c.f = fl; c.x = x - 5;
      giveTask(o, 'hug', 12000, { f: fl, x: x + 5, dir: -1 });
      giveTask(c, 'hug', 12000, { f: fl, x: x - 5, dir: 1 });
      setAct(o, desired(o), true); setAct(c, desired(c), true);
      o.dir = -1; c.dir = 1; o.bubble = null;
      say(c, 'heart', pick(HUGSAY[c.id]), 60);
      o.pending = { at: frame + 26, kind: 'heart', text: pick(REPLY[o.id]) };
      for (var h = 0; h < 7; h++) HEARTS.push({ x: x + rnd(-8, 8), y: walkY(c) - 50 + rnd(-4, 4), t: -h * 5, p: Math.random() * 6 });
      DLG.lines = null; dlgAt = frame + 900;
      c.talkAt = frame + 500; o.talkAt = frame + 500;
    }
    function drop(px, py) {
      if (!held) return;
      var c = held; held = null; c.held = false;
      var o = otherChar(c);
      if (o && !o.inCar && !o.biking) {
        var b = charBox(o), lx = px / P, ly = py / P;
        if (b && Math.abs(lx - b[0]) < 16 && ly > b[1] - 18 && ly < b[2] + 10) { hugAt(c, o); return; }
      }
      var z = zoneAt(px / P, py / P), msg = null;
      if ((z.act === 'hammock' || z.act === 'swim') && rainy()) { msg = 'Yağmur yağıyor, ıslanmayayım!'; z.act = 'gaze'; }
      else if (z.act === 'swim' && curT() < 22) { msg = 'Brr! Su çok soğuk, girmeyeyim.'; z.act = 'gaze'; }
      if (o && RES[z.act] && o.act !== 'held' && RES[o.act] === RES[z.act]) { msg = 'Burası dolu, ' + (o.id === 'okan' ? 'Okan' : 'Filiz') + ' kullanıyor.'; z.act = 'gaze'; }
      if (z.act === 'fireLight' && FIRE.lit) z.act = 'fireSit';
      c.f = z.f; c.x = z.x; c.state = 'do';
      var mins = z.act === 'drive' ? 20 : z.act === 'sleep' ? 10 : 15;
      c.manual = { act: z.act, until: new Date().getTime() + mins * 60000 };
      if (z.act === 'gaze') { c.manual.f = z.f; c.manual.x = z.x; }
      setAct(c, desired(c), false);
      say(c, 'text', msg || OKLINE[z.act] || 'Tamam!', 48);
      c.talkAt = frame + 500;
    }

    /* =================== BİRBİRLERİYLE SOHBET =================== */
    var DLG = { lines: null, i: 0, next: 0 }, dlgAt = 600;
    function free(c) { return c && !c.inBed && !c.inCar && !c.held && !c.biking; }
    function both(a) { var o = chars[0], f = chars[1]; return o.state === 'do' && f.state === 'do' && o.act === a && f.act === a; }
    function pickDialog() {
      var O = chars[0], F = chars[1], m = moonInfo(), L;
      if (both('breakfast') || both('lunch') || both('dinner')) L = pick([
        [['O', 'text', 'Ellerine sağlık, çok güzel olmuş.'], ['F', 'heart', 'Afiyet olsun aşkım!']],
        [['F', 'text', 'Bugün nasıl geçti?'], ['O', 'text', 'Seninle olunca hep güzel.'], ['F', 'heart', 'Canım benim!']]]);
      else if (both('tv')) L = pick([[['F', 'text', 'Bu bölüm çok güzel!'], ['O', 'heart', 'Seninle izleyince daha güzel.']], [['O', 'text', 'Patlamış mısır yapalım mı?'], ['F', 'heart', 'Sen ne güzel düşünüyorsun!']]]);
      else if (both('fireSit')) L = [['F', 'text', 'Şömine ne güzel ısıtıyor.'], ['O', 'heart', 'En sıcak yer senin yanın.']];
      else if (both('coffeeSofa')) L = [['O', 'text', 'Kahven nasıl olmuş?'], ['F', 'heart', 'Tam benim sevdiğim gibi!']];
      else if (both('skygaze')) L = [['O', 'text', m ? 'Bak, bu gece ' + phaseName(m.p) + ' var.' : 'Bak, yıldızlar ne güzel.'], ['F', 'heart', 'Seninle bakınca daha da güzel.']];
      else if (F.act === 'paint' && F.state === 'do') L = [['O', 'text', 'Filiz, ne çiziyorsun?'], ['F', 'text', 'Ormanı ve evimizi!'], ['O', 'heart', 'Sen harika bir ressamsın.']];
      else if (O.act === 'weights' && O.state === 'do') L = [['F', 'text', 'Okan, kasların büyümüş!'], ['O', 'heart', 'Seni kucaklamak için çalışıyorum!']];
      else if ((O.act === 'swim' || F.act === 'swim')) L = [['F', 'text', 'Su nasıl?'], ['O', 'heart', 'Harika, sen de gel!']];
      else if (O.act === 'pc' && O.state === 'do') L = [['F', 'text', 'Okan, çok çalışma, biraz mola ver.'], ['O', 'heart', 'Senin için hemen geliyorum!']];
      else L = pick([
        [['O', 'heart', 'Filiz, seni çok seviyorum.'], ['F', 'heart', 'Ben de seni Okan, hem de çok!']],
        [['F', 'text', 'İyi ki varsın Okan.'], ['O', 'heart', 'Asıl sen iyi ki varsın.']],
        [['O', 'text', 'Hafta sonu ormanda yürüyüşe çıkalım mı?'], ['F', 'text', 'Olur, piknik de yaparız!'], ['O', 'heart', 'Anlaştık!']],
        [['F', 'text', 'Okan, kahve ister misin?'], ['O', 'heart', 'Senin yaptığın kahveye hayır denmez!']],
        [['O', 'text', 'Ne yapıyorsun canım?'], ['F', 'text', NOW[F.act] || 'Biraz dinleniyorum.'], ['O', 'heart', 'Kolay gelsin aşkım.']],
        [['F', 'text', 'Ne yapıyorsun?'], ['O', 'text', NOW[O.act] || 'Biraz dinleniyorum.'], ['F', 'heart', 'Sana kolay gelsin.']],
        [['F', 'text', 'Bugün seni çok özledim.'], ['O', 'heart', 'Ben de seni, gel sarılalım!']],
        [['F', 'text', 'Tarçın nerede?'], ['O', 'text', 'Bahçede kuş kovalıyor!'], ['F', 'heart', 'Ah o yaramaz kedi!']],
        [['O', 'text', 'Seradaki domatesler kızardı.'], ['F', 'heart', 'Akşama salata yaparız!']],
        [['F', 'text', 'Sokaktaki kediye mama verdim.'], ['O', 'heart', 'Senin kalbin çok güzel.']]]);
      return L;
    }
    function dialogStep() {
      if (chars.length < 2) return;
      var O = chars[0], F = chars[1];
      if (DLG.lines) {
        if (frame < DLG.next) return;
        if (DLG.i >= DLG.lines.length || !free(O) || !free(F)) { DLG.lines = null; dlgAt = frame + rnd(900, 2000); return; }
        var ln = DLG.lines[DLG.i], c = ln[0] === 'O' ? O : F;
        say(c, ln[1], ln[2], 46);
        O.talkAt = Math.max(O.talkAt, frame + 400); F.talkAt = Math.max(F.talkAt, frame + 400);
        DLG.i++; DLG.next = frame + 44;
        return;
      }
      if (frame >= dlgAt && free(O) && free(F)) { DLG.lines = pickDialog(); DLG.i = 0; DLG.next = frame; }
    }
    window.addEventListener('resize', function () { if (running) layout(); });

    return {
      start: startScene,
      stop: stopScene,
      hit: hit,
      grab: grab, dragTo: dragTo, drop: drop, isOn: function () { return running; },
      setWeather: function (c, t) { wcode = c; if (typeof t === 'number') TEMP = t; },
      setWho: function (w) { if (w !== who) { who = w; if (running) setupChars(); } },
      debug: function () {
        return { startDialog: function () { dlgAt = 0; }, DLG: DLG, zoneAt: zoneAt, chars: chars, setAct: setAct, sprite: sprite, k: function () { return k; },
          CAT: CAT, catPlan: catPlan, BIRDS: BIRDS, CAR: CAR, BIKE: BIKE, moon: moonInfo, phase: moonPhase, FIRE: FIRE, STREET: STREET,
          stray: function () { return STRAY; }, spawnStray: function (kind) { STRAY = { kind: kind || 'cat', dn: 'dog_golden', pal: 0, dir: 1, x: 150, state: 'walk', t: 0, stopAt: 170, say: null }; },
          setTemp: function (t) { TEMP = t; }, setCode: function (c) { wcode = c; }, plane: function () { planeAt = 0; }, hug: hugAt, A: A, giveTask: giveTask,
          spawnVeh: function (n, lane, x) { var m = ATLAS2[n]; STREET.push({ kind: m.kind, n: n, face: m.face, lane: lane, dir: lane ? 1 : -1, x: x, sp: 0, base: lane ? LANE_N : LANE_F, t: 0 }); },
          spawnPed: function (n, dir, x, umb) { var m = ATLAS2[n]; STREET.push({ kind: 'ped', n: n, face: 1, lane: 2, dir: dir, x: x, base: WALK_Y, sp: 0, t: 0, umb: umb || null, cyc: !!m.cyc }); }, A2: ATLAS2, freeze: function () { vehAt = pedAt = 1e9; } };
      }
    };
  })();
