    /* =================== DOKUNMA =================== */
    function charBox(c) {
      if (c.inCar || c.held) return null;
      if (c.inBed) { var hp = sleepHeadPos(c); return [X(hp[0]), Y(hp[1]) - 8, Y(hp[1]) + 10]; }
      if (c.biking) { var BB = bikeOf(c); if (BB.state !== 'road') return null; return [X(BB.x), Y(BB.y) - 52, Y(BB.y)]; }
      var fo = frameOf(c);
      if (fo.lie && c.state === 'do') return [X(HAMMOCK.x0 + 18), Y(HAMMOCK.y) - 8, Y(HAMMOCK.y) + 12];
      if (fo.swim && c.state === 'do') return [X(c.swimX), Y(POOL.y0) - 4, Y(POOL.y0) + 16];
      var wy = Y(walkY(c));
      return [X(c.x), wy - 52, wy + 2];
    }
    function charAt(lx, ly) {
      for (var i = chars.length - 1; i >= 0; i--) {
        var b = charBox(chars[i]);
        if (b && Math.abs(lx - b[0]) < 12 && ly > b[1] && ly < b[2]) return i;
      }
      return -1;
    }
    function catHit(lx, ly) { var cyy = Y(catY()); return Math.abs(lx - X(catX())) < 13 && ly > cyy - 18 && ly < cyy + 3; }
    function strayHit(lx, ly) { return STRAY && !STRAY.held && Math.abs(lx - X(STRAY.x)) < 14 && ly > Y(WALK_Y) - 20 && ly < Y(WALK_Y) + 3; }
    function pedHit(lx, ly) {
      for (var i = STREET.length - 1; i >= 0; i--) {
        var s = STREET[i];
        if (s.kind === 'ped' && !s.held && Math.abs(lx - X(s.x)) < 9 && ly > Y(s.base) - (skel(s.sp.age).S < 5 ? 40 : 52) && ly < Y(s.base) + 2) return s;
      }
      return null;
    }
    function propAt(lx, ly) {
      var best = null, ba = 1e9;
      for (var i = 0; i < PROPS.length; i++) {
        var p = PROPS[i], b = propBox(p);
        if (lx >= X(b.x) - 1 && lx < X(b.x + b.w) + 1 && ly >= Y(b.y) - 1 && ly < Y(b.y + b.h) + 1 && b.w * b.h < ba) { best = p; ba = b.w * b.h; }
      }
      return best;
    }
    var PEDSAY = ['Merhaba!', 'İyi günler!', 'Ne güzel bir ev!', 'Bahçeniz çok güzel.', 'Otobüs geldi mi?', 'Hava bugün ' + 'çok güzel.', 'Selam komşu!', 'Acelem var!'];
    function hit(px, py) {
      if (!running) return false;
      var lx = px / P, ly = py / P, i;
      var ci = charAt(lx, ly);
      if (ci >= 0) { talk(chars[ci]); return true; }
      if (catHit(lx, ly)) { CAT.say = { kind: 'heart', text: pick(['Miyav! Ben Tarçın.', 'Mırr mırr…', 'Mama vakti mi?']), ttl: 40 }; return true; }
      if (strayHit(lx, ly)) { STRAY.say = { kind: 'heart', text: STRAY.kind === 'dog' ? 'Hav hav! Karnım aç.' : 'Miyav! Karnım aç.', ttl: 40 }; return true; }
      var s = pedHit(lx, ly);
      if (s && s.sp.zombie) { s.say = { kind: 'text', text: pick(ZSAY), ttl: 40 }; return true; }
      if (s) { s.say = { kind: 'text', text: s.sp.extra === 'dog' ? 'Köpeğimle yürüyüşteyiz!' : s.state === 'wait' ? 'Otobüsü bekliyorum.' : s.sp.age === 'c' ? 'Okula gidiyorum!' : pick(PEDSAY), ttl: 40 }; return true; }
      for (i = 0; i < BIRDS.length; i++) {
        var b = BIRDS[i];
        if ((b.state === 'sit' || b.state === 'peck') && Math.abs(lx - X(b.x)) < 8 && Math.abs(ly - Y(b.y) + 3) < 8) { birdLeave(b); return true; }
      }
      var p = propAt(lx, ly);
      if (p) { WSAY = { kind: 'text', text: p.name + ' (taşımak için basılı tut)', ttl: 40, x: p.x, y: propBox(p).y - 2 }; return true; }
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
    var held = null; /* { t: 'char'|'prop'|'cat'|'ped'|'stray', o: nesne } */
    var OKLINE = {
      tv: 'Tamam, biraz dizi izleyeyim.', read: 'Kitap okuma vakti!', hammock: 'Ohh, hamak!', snack: 'Bir şeyler atıştırayım.',
      cook: 'Yemek yapayım o zaman.', coffeeK: 'Kahve iyi gider!', drive: 'Arabayla bir tur atayım.', bikeOut: 'Bisiklete binme zamanı!',
      coffeeBal: 'Balkonda kahve içeyim.', sleep: 'Biraz kestireyim…', pc: 'Bilgisayara bakayım.', work: 'Biraz çalışayım.', paint: 'Resim yapayım!',
      beanRead: 'Minderde kitap okuyayım.', yoga: 'Biraz yoga yapayım.', weights: 'Biraz dambıl çalışayım!', scope: 'Teleskopla bakayım!',
      gaze: 'Burası güzelmiş.', spin: 'Biraz pedal çevireyim!', gDig: 'Tarhı çapalayayım.', gPlant: 'Fide dikeyim.', gHarvest: 'Seradan domates toplayayım.',
      gWater: 'Seradaki fideleri sulayayım.', gFlower: 'Çiçekleri sulayayım.', swim: 'Havuza atlıyorum!', trash: 'Çöpü atayım.',
      fireLight: 'Şömineyi yakayım.', fireSit: 'Şöminenin başında oturayım.', skygaze: 'Gökyüzüne bakayım.'
    };
    function sceneXY(px, py) { return [px / P - ox, py / P - oy]; }
    function grab(px, py) {
      if (!running) return false;
      var lx = px / P, ly = py / P, q = sceneXY(px, py), i = charAt(lx, ly), s, p;
      if (i >= 0) {
        var c = chars[i];
        if (c.biking) { c.biking = false; bikeOf(c).state = 'home'; bikeOf(c).ret = false; }
        c.inBed = false; c.held = true; c.path = []; c.state = 'do'; c.task = null;
        c.act = 'held'; c.key = 'held';
        c.hx = q[0]; c.hy = q[1];
        say(c, 'text', pick(['Hop!', 'Nereye gidiyoruz?', 'Uçuyorum!', 'Beni nereye götürüyorsun?']), 40);
        held = { t: 'char', o: c };
        return true;
      }
      if (catHit(lx, ly)) { CAT.held = true; CAT.hx = q[0]; CAT.hy = q[1]; CAT.path = []; CAT.say = { kind: 'text', text: 'Miyaaav!', ttl: 30 }; held = { t: 'cat', o: CAT }; return true; }
      if (strayHit(lx, ly)) { STRAY.held = true; STRAY.hx = q[0]; STRAY.hy = q[1]; held = { t: 'stray', o: STRAY }; return true; }
      s = pedHit(lx, ly);
      if (s) { s.held = true; s.hx = q[0]; s.hy = q[1]; s.say = { kind: 'text', text: pick(['Aaa! Bırak beni!', 'Vay, uçuyorum!', 'Hop!']), ttl: 30 }; held = { t: 'ped', o: s }; return true; }
      p = propAt(lx, ly);
      if (p) { p.held = true; p.hx = q[0]; p.hy = q[1]; held = { t: 'prop', o: p }; return true; }
      return false;
    }
    function dragTo(px, py) {
      if (!held) return;
      var q = sceneXY(px, py);
      held.o.hx = q[0]; held.o.hy = q[1];
    }
    /* Bırakılan yerin katı: 0 zemin, 1 üst, 2 çatı katı, 3 bahçe, 4 balkon */
    function floorAt(d, y) {
      var x0 = HOUSE.x0, x1 = HOUSE.x1;
      if (d >= x0 && d <= x1 && y <= FLOOR.a + 3 && y >= roofY(d) - 6) return 2;
      if (d >= x0 && d <= x1 && y > FLOOR.a + 3 && y <= FLOOR.u + 3) return 1;
      if (d >= BAL.x0 - 4 && d < x0 && y > 186 && y <= FLOOR.u + 4) return 4;
      if (d >= x0 && d <= x1 && y > FLOOR.u + 3 && y <= FLOOR.g + 4) return 0;
      return 3;
    }
    function zoneAt(lx, ly) {
      var d = lx - ox, y = ly - oy, f = floorAt(d, y), act = 'gaze', i, Z;
      if (d > GAR.x0 && d < GAR.x1 && y > 218 && y < GAR.base + 2) return { f: 3, x: GAR_MID, act: y < 286 ? 'bikeOut' : (CAR.state !== 'home' ? 'carOut' : 'drive') };
      if (f === 3) {
        if (d >= BAL.p0 && d <= BAL.p1 && y > 290 && y < 345) act = 'hammock';
        else if (d < 72 && y > 270 && y < 352) act = 'gWater';
        else if (d >= 124 && d < 200 && y > 300 && y < 330) act = 'gPlant';
        else if (d >= POOL.x0 && d < POOL.x1 && y > POOL.y0 - 4 && y < POOL.y1 + 3) act = 'swim';
        else if (PROPI.bin.f === 3 && Math.abs(d - PROPI.bin.x) < 12 && y > 320 && y < 352) act = 'trash';
        else if (PROPI.pots.f === 3 && Math.abs(d - PROPI.pots.x) < 14 && y > 320 && y < 352) act = 'gFlower';
        else if (y < 260 && d > 120 && d < 420) act = 'skygaze';
      } else if (f === 4) act = 'coffeeBal';
      else {
        /* eşyalara göre: en yakın eşyanın işi */
        var MAP = { armchair: 'read', lamp: 'read', sofa: 'tv', tvset: 'tv', table: 'snack', fridge: 'snack', coffee: 'coffeeK', stove: 'cook',
          mat: 'weights', bed: 'sleep', nstand1: 'sleep', nstand2: 'sleep', desk: 'work', books: 'read', easel: 'paint', scope: 'scope',
          cushions: FIRE.lit ? 'fireSit' : 'beanRead', logs: FIRE.lit ? 'fireSit' : 'fireLight', spinbike: 'spin' };
        var best = 30;
        for (i = 0; i < PROPS.length; i++) {
          var p = PROPS[i];
          if (p.f !== f || !MAP[p.id] || p.held) continue;
          var dd = Math.abs(p.x - d);
          if (dd < best) { best = dd; act = MAP[p.id]; }
        }
        if (f === 2 && d > 284 && d < 318 && act === 'gaze') act = FIRE.lit ? 'fireSit' : 'fireLight';
        if (act === 'work' && chars.length && ((held && held.o.id === 'filiz'))) act = 'pc';
      }
      var lim = LIM[f];
      return { f: f, x: Math.max(lim[0], Math.min(lim[1], Math.round(d))), act: act };
    }
    function hugAt(c, o) {
      if (o.inBed) {
        var hp = sleepHeadPos(o), bf = PROPI.bed.f;
        c.f = bf; c.x = hp[0] + (o.id === 'okan' ? 18 : -18); c.state = 'do';
        giveTask(c, 'hug', 9000, { f: bf, x: c.x, dir: o.id === 'okan' ? -1 : 1 });
        setAct(c, desired(c), false);
        say(c, 'heart', pick(['Uyurken bile çok tatlısın.', 'İyi uykular aşkım.']), 56);
        o.pending = { at: frame + 22, kind: 'heart', text: 'Zzz… ben de seni seviyorum…' };
        for (var q = 0; q < 5; q++) HEARTS.push({ x: hp[0] + rnd(-6, 6), y: hp[1] - 4, t: -q * 6, p: Math.random() * 6 });
        return;
      }
      if (o.state === 'walk') o.path = [];
      var fl = o.f, x = Math.round(o.x);
      if (o.act === 'swim' || frameOf(o).lie || frameOf(o).spin) { fl = 3; x = o.act === 'swim' ? POOL.x0 - 14 : 140; if (o.act === 'spin') { fl = 2; x = 330; } }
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
      var h = held; held = null;
      var lx = px / P, ly = py / P, q = sceneXY(px, py), o2 = h.o;
      if (h.t === 'prop') {
        var f = floorAt(q[0], q[1] + 6);
        o2.held = false; o2.f = f;
        o2.x = Math.max(LIM[f][0], Math.min(LIM[f][1], Math.round(q[0])));
        if (o2.lift && f >= 3) o2.lift = 0;
        saveProps();
        return;
      }
      if (h.t === 'cat') {
        CAT.held = false;
        var cf = floorAt(q[0], q[1] + 4);
        if (cf === 4) cf = 1;
        CAT.f = cf; CAT.x = Math.max(LIM[cf][0], Math.min(LIM[cf][1], Math.round(q[0]))); CAT.path = [];
        CAT.state = 'sit'; CAT.t = 0; CAT.until = 200; CAT.spot = null;
        CAT.say = { kind: 'heart', text: 'Mırr…', ttl: 30 };
        return;
      }
      if (h.t === 'stray') { STRAY.held = false; STRAY.x = q[0]; return; }
      if (h.t === 'ped') {
        o2.held = false; o2.x = q[0];
        if (o2.x > STOP.bx0 - 10 && o2.x < STOP.bx1 + 10 && !o2.sp.extra) { o2.state = 'wait'; o2.bus = true; o2.t = 0; o2.dir = 1; }
        else { if (o2.state === 'wait') o2.state = 'walk'; o2.bus = false; }
        return;
      }
      var c = o2; c.held = false;
      var o = otherChar(c);
      if (o && !o.inCar && !o.biking) {
        var b = charBox(o);
        if (b && Math.abs(lx - b[0]) < 16 && ly > b[1] - 18 && ly < b[2] + 10) { hugAt(c, o); return; }
      }
      held = h; var z = zoneAt(lx, ly); held = null;
      var msg = null;
      if ((z.act === 'hammock' || z.act === 'swim') && rainy()) { msg = 'Yağmur yağıyor, ıslanmayayım!'; z.act = 'gaze'; }
      else if (z.act === 'swim' && curT() < 20) { msg = 'Brr! Su çok soğuk, girmeyeyim.'; z.act = 'gaze'; }
      if (o && RES[z.act] && o.act !== 'held' && RES[o.act] === RES[z.act]) { msg = 'Burası dolu, ' + (o.id === 'okan' ? 'Okan' : 'Filiz') + ' kullanıyor.'; z.act = 'gaze'; }
      if (z.act === 'fireLight' && FIRE.lit) z.act = 'fireSit';
      if (z.act === 'carOut') { msg = 'Araba şu an dışarıda.'; z.act = 'gaze'; }
      if (z.act === 'bikeOut' && (rainy() || bikeOf(c).state !== 'home')) { msg = rainy() ? 'Yağmurda bisiklete binmeyeyim.' : 'Bisiklet şu an dışarıda.'; z.act = 'gaze'; }
      c.f = z.f; c.x = z.x; c.state = 'do';
      var mins = z.act === 'drive' ? 20 : z.act === 'sleep' ? 10 : 15;
      c.manual = { act: z.act, until: new Date().getTime() + mins * 60000 };
      if (z.act === 'gaze') { c.manual.f = z.f; c.manual.x = z.x; }
      setAct(c, desired(c), false);
      say(c, 'text', msg || OKLINE[z.act] || 'Tamam!', 48);
      c.talkAt = frame + 500;
    }
    /* tutulan şeyler en üstte çizilir */
    function drawHeldThings() {
      if (!held) return;
      var o = held.o;
      if (held.t === 'char') drawChar(o);
      else if (held.t === 'prop') drawProp(o);
      else if (held.t === 'cat') catDraw();
      else if (held.t === 'ped') { var spr = pedSprite(o.sp, Math.floor(frame / 2) % 2 ? 8 : 2); blit(o.dir < 0 ? spr.f : spr.c, Math.round(X(o.hx)) - 20, Math.round(Y(o.hy)) - 14); }
      else if (held.t === 'stray') {
        if (o.kind === 'dog') { var dg = dogSprite(o.dog, Math.floor(frame / 2) % 4, 'walk'); blit(o.dir < 0 ? dg.f : dg.c, Math.round(X(o.hx)) - Math.floor(dg.w / 2), Math.round(Y(o.hy)) - 6); }
        else { var fl = o.dir < 0, pal = CAT_PALS[o.pal], cs = cached('stcatwalk0' + o.pal + (fl ? 'L' : 'R'), function () { return pixSprite(CAT_ROWS.walk0, pal, true, fl); }); blit(cs.c, Math.round(X(o.hx)) - 11, Math.round(Y(o.hy)) - 6); }
      }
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
      else if (O.act === 'work' && O.state === 'do') L = pick([[['F', 'text', 'Okan, çok çalışma, biraz mola ver.'], ['O', 'heart', 'Senin için hemen geliyorum!']], [['F', 'text', 'Toplantın ne zaman bitiyor?'], ['O', 'text', 'Yarım saate biter.'], ['F', 'heart', 'Sana kahve getiririm!']]]);
      else if (Math.random() < 0.45) L = babyDialog();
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
        [['F', 'text', 'Sokaktaki kediye mama verdim.'], ['O', 'heart', 'Senin kalbin çok güzel.']],
        [['O', 'text', 'Otobüs durağında yine kalabalık var.'], ['F', 'text', 'Biz bisikletle gideriz!'], ['O', 'heart', 'Seninle her yere!']]]);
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
      resetProps: function () { resetProps(); },
      setWeather: function (c, t) { wcode = c; if (typeof t === 'number') TEMP = t; },
      setWho: function (w) { if (w !== who) { who = w; if (running) setupChars(); } },
      debug: function () {
        return { startDialog: function () { dlgAt = 0; }, DLG: DLG, zoneAt: zoneAt, chars: chars, setAct: setAct, sprite: sprite, k: function () { return k; },
          CAT: CAT, catPlan: catPlan, BIRDS: BIRDS, CAR: CAR, BIKES: BIKES, moon: moonInfo, moonCanvas: moonCanvas, phase: moonPhase, FIRE: FIRE, STREET: STREET, PROPS: PROPS,
          stray: function () { return STRAY; },
          spawnZombie: spawnZombie, spawnStray: function (kind) { STRAY = { kind: kind || 'cat', dog: randDog(), pal: 0, dir: 1, x: 150, state: 'walk', t: 0, stopAt: 170, say: null, dist: 0 }; },
          setTemp: function (t) { TEMP = t; STATIC = null; }, setCode: function (c) { wcode = c; STATIC = null; }, plane: function () { planeAt = 0; }, hug: hugAt, giveTask: giveTask,
          spawnVeh: function (n, lane, x) { var s = newVeh(n, lane); if (x !== undefined) s.x = x; if (n === 'bus') s.stopAt = STOP_BUSX; STREET.push(s); return s; },
          spawnPed: function (opt, dir, x) { var s = { kind: 'ped', sp: randPed(opt || {}), lane: 2, dir: dir || 1, x: x === undefined ? 100 : x, base: WALK_Y, dist: 0, state: 'walk', t: 0 }; STREET.push(s); return s; },
          freeze: function () { vehAt = pedAt = busAt = waitAt = strayAt = 1e9; }, draw: draw, frame: function () { return frame; },
          step: function (n) { for (var i = 0; i < (n || 1); i++) loop(); } };
      }
    };
  })();
