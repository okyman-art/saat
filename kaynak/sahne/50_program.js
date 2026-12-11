    /* ---------- Katlar, merdivenler ---------- */
    function levelY(f, x) { return FY[f]; }
    /* Merdivenler / geçişler: zemin↔üst, üst↔çatı, zemin↔bahçe (ön kapı), üst↔balkon (yan kapı) */
    var ST = [{ a: 0, ax: 388, b: 1, bx: 354 }, { a: 1, ax: 140, b: 2, bx: 190 }, { a: 0, ax: 216, b: 3, bx: 216 }, { a: 1, ax: 130, b: 4, bx: 112 }];
    function route(f0, f1) {
      var prev = {}, q = [f0], i; prev[f0] = null;
      while (q.length) {
        var f = q.shift(); if (f === f1) break;
        for (i = 0; i < ST.length; i++) { var e = ST[i], n = e.a === f ? e.b : e.b === f ? e.a : -1; if (n >= 0 && !(n in prev)) { prev[n] = [i, f]; q.push(n); } }
      }
      var hops = [], cur = f1;
      while (prev[cur]) { hops.unshift(prev[cur]); cur = prev[cur][1]; }
      return hops;
    }
    function planPath(o, f, x) {
      o.path = [];
      var hops = route(o.f, f);
      for (var i = 0; i < hops.length; i++) { var e = ST[hops[i][0]], from = hops[i][1]; o.path.push({ x: from === e.a ? e.ax : e.bx }); o.path.push({ st: hops[i][0], from: from }); }
      o.path.push({ x: x }); o.sp = undefined;
    }
    function moveAlong(o, st, speed) {
      if (st.st !== undefined) {
        var e = ST[st.st], fa = st.from, fb = fa === e.a ? e.b : e.a, xa = fa === e.a ? e.ax : e.bx, xb = fa === e.a ? e.bx : e.ax;
        var dy = levelY(fb, xb) - levelY(fa, xa), len = Math.max(1, Math.sqrt((xb - xa) * (xb - xa) + dy * dy));
        if (o.sp === undefined) o.sp = 0;
        o.sp += speed / len; o.dir = xb > xa ? 1 : xb < xa ? -1 : o.dir;
        if (o.sp >= 1) { o.f = fb; o.x = xb; o.sp = undefined; return true; }
        o.x = xa + (xb - xa) * o.sp; o.dist = (o.dist || 0) + speed; return false;
      }
      if (Math.abs(o.x - st.x) <= speed) { o.x = st.x; return true; }
      o.dir = st.x > o.x ? 1 : -1; o.x += o.dir * speed; o.dist = (o.dist || 0) + speed; return false;
    }
    function walkY(o) {
      var st = o.path && o.path[0];
      if (o.state === 'walk' && st && st.st !== undefined && o.sp !== undefined) {
        var e = ST[st.st], fa = st.from, fb = fa === e.a ? e.b : e.a, xa = fa === e.a ? e.ax : e.bx, xb = fa === e.a ? e.bx : e.ax;
        return levelY(fa, xa) + (levelY(fb, xb) - levelY(fa, xa)) * o.sp;
      }
      return levelY(o.f, o.x);
    }

    /* =================== PROGRAM =================== */
    var SCHED = {
      okan: {
        wd: [[0, 'sleep'], [7, 'wake'], [7.25, 'coffeeBal'], [7.6, 'free'], [8, 'breakfast'], [8.75, 'work'], [10.5, 'coffeeK'], [10.75, 'work'], [12.5, 'lunch'], [13.2, 'work'], [15.4, 'coffeeSofa'], [15.8, 'work'], [17.5, 'free'], [18, 'garden'], [18.6, 'free'], [19.5, 'dinner'], [20.25, 'tv'], [21.4, 'evening'], [22.75, 'yawn'], [23, 'sleep']],
        we: [[0, 'sleep'], [8, 'wake'], [8.25, 'coffeeBal'], [8.6, 'free'], [9, 'breakfast'], [10.1, 'garden'], [10.75, 'outing'], [12.25, 'free'], [13, 'lunch'], [13.7, 'free'], [16, 'coffeeSofa'], [16.4, 'free'], [18.7, 'cook'], [19.5, 'dinner'], [20.25, 'tv'], [21.4, 'evening'], [23.25, 'yawn'], [23.5, 'sleep']]
      },
      filiz: {
        wd: [[0, 'sleep'], [7, 'wake'], [7.2, 'waterBal'], [7.45, 'coffeeK'], [8, 'breakfast'], [8.7, 'free'], [10.5, 'garden'], [11.2, 'free'], [12.5, 'lunch'], [13.2, 'free'], [15.4, 'coffeeSofa'], [15.8, 'free'], [18.7, 'cook'], [19.5, 'dinner'], [20.25, 'tv'], [21.4, 'evening'], [22.75, 'yawn'], [23, 'sleep']],
        we: [[0, 'sleep'], [8, 'wake'], [8.3, 'waterBal'], [8.6, 'free'], [9, 'breakfast'], [10.1, 'garden'], [10.75, 'outing'], [12.25, 'free'], [13, 'lunch'], [13.7, 'free'], [16, 'coffeeSofa'], [16.4, 'free'], [19.5, 'dinner'], [20.25, 'tv'], [21.4, 'evening'], [23.25, 'yawn'], [23.5, 'sleep']]
      }
    };
    var APOOL = {
      okan: [['read', 2], ['music', 1], ['pc', 1], ['gaze', 1], ['coffeeK', 1], ['hammock', 2, 'warm'], ['waterBal', 1, 'balc'], ['bikeOut', 2, 'bike'], ['scope', 1, 'night'], ['garden', 3, 'out'], ['spin', 2], ['weights', 3], ['trash', 1, 'trash'], ['fireSit', 3, 'fire'], ['swim', 5, 'hot'], ['skygaze', 1, 'night']],
      filiz: [['paint', 4], ['garden', 3, 'out'], ['spin', 1], ['read', 2], ['music', 1], ['pc', 1], ['yoga', 2], ['hammock', 2, 'warm'], ['waterBal', 1, 'balc'], ['coffeeK', 1], ['beanRead', 1], ['gaze', 1], ['scope', 1, 'night'], ['trash', 1, 'trash'], ['fireSit', 3, 'fire'], ['swim', 5, 'hot'], ['bikeOut', 1, 'bike']]
    };
    var RES = { gDig: 'bed1', gPlant: 'bed2', gWater: 'gh', gHarvest: 'gh2', gFlower: 'pots', spin: 'spin', work: 'desk', pc: 'desk', read: 'armchair', hammock: 'hammock', paint: 'easel', scope: 'scope', beanRead: 'cushion', music: 'cushion', yoga: 'gym', weights: 'gym', waterBal: 'balcony', coffeeBal: 'balcony', fireLight: 'fire', trash: 'bin' };
    var FIRE = { lit: false, task: null }, TRASH = { n: 0, day: 0, open: 0 };
    var bikeDone = false, bikeDay = 0;
    function okCond(c) {
      var sky = skyPeriod(), h = hourF(), t = curT(), r = rainy();
      if (c === 'out') return sky === 'day' && !r;
      if (c === 'warm') return sky === 'day' && !r && t >= 18;
      if (c === 'hot') return sky === 'day' && !r && t >= 23;
      if (c === 'night') return sky === 'night' && !r;
      if (c === 'bike') return sky === 'day' && !r && h > 9 && h < 18 && !bikeDone && t >= 5;
      if (c === 'fire') return FIRE.lit;
      if (c === 'trash') return h > 7 && h < 22 && TRASH.n < 2;
      if (c === 'balc') return !r && t >= 4;
      return true;
    }
    function blockOf(c, h) {
      var list = SCHED[c.id][weekend() ? 'we' : 'wd'], b = list[0], next = null;
      for (var i = 0; i < list.length; i++) { if (list[i][0] <= h) b = list[i]; else if (!next) next = list[i]; }
      return { b: b, next: next };
    }
    function otherChar(c) { for (var i = 0; i < chars.length; i++) if (chars[i] !== c) return chars[i]; return null; }
    function resBusy(c, act) { var r = RES[act], o = otherChar(c); return !!(r && o && RES[o.act] === r); }
    function pickFree(c) {
      var pool = APOOL[c.id], opts = [], tot = 0, i;
      for (i = 0; i < pool.length; i++) {
        var e = pool[i];
        if (e[0] === c.lastFree || resBusy(c, e[0])) continue;
        if (e[2] && !okCond(e[2])) continue;
        opts.push(e); tot += e[1];
      }
      if (!opts.length) return 'gaze';
      var r = Math.random() * tot, ch = opts[0][0];
      for (i = 0; i < opts.length; i++) { r -= opts[i][1]; if (r <= 0) { ch = opts[i][0]; break; } }
      return ch === 'garden' ? gardenJob(c) : ch;
    }
    function gardenJob(c) {
      var jobs = c.id === 'okan' ? ['gDig', 'gHarvest', 'gWater', 'gPlant', 'gFlower'] : ['gPlant', 'gHarvest', 'gFlower', 'gWater', 'gDig'];
      var s = rnd(0, jobs.length - 1);
      for (var i = 0; i < jobs.length; i++) { var j = jobs[(i + s) % jobs.length]; if (!resBusy(c, j)) return j; }
      return 'gaze';
    }
    function resolve(c, act, bkey, bstart) {
      if (act === 'garden') { if (!okCond('out')) return 'free'; if (c.gardenKey !== bkey) { c.gardenKey = bkey; c.gardenJob = gardenJob(c); } return c.gardenJob; }
      if (act === 'outing') return dayRand('outing') < 0.6 && wcat() !== 'snow' && hourF() < bstart + 0.6 ? 'drive' : 'free';
      if (act === 'coffeeBal') return okCond('balc') ? 'coffeeBal' : 'coffeeK';
      if (act === 'waterBal') return okCond('balc') ? 'waterBal' : 'coffeeK';
      if (act === 'evening') {
        var r = dayRand('evening' + bkey);
        if (FIRE.lit && r < 0.55) return 'fireSit';
        if (skyPeriod() === 'night' && !rainy() && curT() > 2 && r < 0.75) return 'skygaze';
        return r < 0.9 ? 'tv' : 'free';
      }
      return act;
    }
    function desired(c) {
      if (c.force) return c.force;
      var t = new Date().getTime();
      if (c.task) { if (t < c.task.until) return { act: c.task.act, key: 'T' + c.task.id }; c.task = null; }
      if (c.manual) { if (t < c.manual.until) return { act: c.manual.act, key: 'm' + c.manual.until }; c.manual = null; }
      var h = hourF(), bo = blockOf(c, h), b = bo.b, key = 'b' + b[0];
      var act = resolve(c, b[1], key, b[0]);
      if (act === 'free') {
        if (!c.freeAct || c.freeBlock !== key || t > c.freeEnd || (RES[c.freeAct] && resBusy(c, c.freeAct) && otherChar(c) && otherChar(c).key.indexOf(':') < 0) || (c.freeAct === 'fireSit' && !FIRE.lit)) {
          c.freeAct = pickFree(c); c.lastFree = c.freeAct; c.freeBlock = key;
          c.freeEnd = t + rnd(8, 20) * 60000;
          c.freeKey = key + ':' + c.freeAct + ':' + c.freeEnd;
        }
        return { act: c.freeAct, key: c.freeKey };
      }
      if (act === 'read' && resBusy(c, 'read')) act = 'beanRead';
      return { act: act, key: key + act };
    }
    function nextPlan(c) {
      var bo = blockOf(c, hourF()), n = bo.next;
      if (!n) return null;
      var hh = Math.floor(n[0]), mm = Math.round((n[0] - hh) * 60);
      return { act: n[1], time: (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm };
    }

    /* Aktivite yerleri: [kat, x, yön]. Mobilyaya bağlı olanlar eşya nereye taşınırsa oraya gider. */
    function spotFor(c, act) {
      var O = c.id === 'okan';
      if (c.task && c.task.act === act && c.task.x !== undefined) return [c.task.f, c.task.x, c.task.dir || 1];
      if (c.manual && c.manual.act === act && c.manual.x !== undefined) return [c.manual.f, c.manual.x, c.manual.dir || 1];
      switch (act) {
        case 'snack': case 'breakfast': case 'lunch': case 'dinner': return O ? atProp('table', -17, 1) : atProp('table', 17, -1);
        case 'cook': return atProp('stove', -2, 1);
        case 'coffeeK': return atProp('coffee', O ? -6 : -16, 1);
        case 'coffeeSofa': case 'tv': return atProp('sofa', O ? -12 : 12, 1);
        case 'read': return atProp('armchair', 0, 1);
        case 'sleep': case 'wake': case 'yawn': return atProp('bed', O ? -13 : 13, 1);
        case 'work': case 'pc': return atProp('desk', -14, 1);
        case 'weights': case 'yoga': return atProp('mat', -3, 1);
        case 'coffeeBal': return [4, O ? 112 : 102, -1];
        case 'waterBal': return atProp('balplants', 12, -1);
        case 'gaze': return O ? [1, 230, -1] : (okCond('out') ? [3, 262, 1] : [0, 236, 1]);
        case 'paint': return atProp('easel', 17, -1);
        case 'scope': return atProp('scope', 17, -1);
        case 'beanRead': case 'music': return atProp('cushions', 0, 1);
        case 'fireSit': return [2, O ? 256 : 270, 1];
        case 'fireLight': return [2, 282, 1];
        case 'spin': return atProp('spinbike', 0, 1);
        case 'hammock': return [3, 96, 1];
        case 'gWater': return [3, 50, -1];
        case 'gHarvest': return [3, 20, 1];
        case 'gDig': return [3, 146, 1];
        case 'gPlant': return [3, 170, 1];
        case 'gFlower': return atProp('pots', -14, 1);
        case 'skygaze': return [3, O ? 250 : 266, 1];
        case 'swim': return [3, 300, 1];
        case 'trash': return atProp('bin', -12, 1);
        case 'drive': return [3, GAR_MID, 1];
        case 'bikeOut': return [3, GAR_MID - 20, 1];
        case 'feed': return [3, 200, 1];
        case 'hug': return [c.f, c.x, c.dir];
      }
      return [0, 236, 1];
    }

    /* =================== KARAKTERLER =================== */
    var TASKID = 0;
    function newChar(id) { return { id: id, f: 0, x: 200, dir: 1, path: [], state: 'do', act: 'gaze', key: '', t: 0, bubble: null, talkAt: 0, talkIdx: 0 }; }
    function planTo(c, sp) { planPath(c, sp[0], sp[1]); c.state = 'walk'; c.t = 0; }
    function say(c, kind, text, ticks) { c.bubble = { kind: kind, text: text || '', ttl: ticks || 48 }; }
    function giveTask(c, act, ms, extra) {
      c.task = { act: act, id: ++TASKID, until: new Date().getTime() + ms };
      if (extra) for (var n in extra) c.task[n] = extra[n];
    }
    function home(c) { return !c.inCar && !c.biking && !c.inBed && !c.held; }

    var LANE_F = 378, LANE_N = 395, WALK_Y = 357, GAR_MID = Math.round((GAR.dx0 + GAR.dx1) / 2);
    var CAR = { state: 'home', x: GAR_MID, y: GAR.base, dir: 1, dest: '', ret: false, dist: 0 }, BIKES = {
      okan: { id: 'okan', hx: GAR.dx0 + 22, state: 'home', x: GAR.dx0 + 22, y: GAR.base, dir: 1, ret: false, dist: 0 },
      filiz: { id: 'filiz', hx: GAR.dx1 - 22, state: 'home', x: GAR.dx1 - 22, y: GAR.base, dir: 1, ret: false, dist: 0 } };
    function bikeOf(c) { return BIKES[c.id]; }
    function anyBike(st) { return BIKES.okan.state === st || BIKES.filiz.state === st; }
    function arrive(c) {
      c.state = 'do'; c.t = 0;
      var sp = spotFor(c, c.act);
      c.dir = sp[2];
      if (c.act === 'sleep') { c.inBed = true; say(c, 'text', 'İyi geceler', 36); return; }
      if (c.act === 'drive') { c.inCar = true; return; }
      if (c.act === 'bikeOut') { var B = bikeOf(c); B.state = 'out'; B.x = B.hx; B.y = GAR.base; B.dir = -1; B.ret = false; B.dist = 0; c.biking = true; bikeDone = true; say(c, 'text', 'Bisiklet turuna çıkıyorum!', 40); return; }
      if (c.act === 'swim') { c.swimX = c.id === 'filiz' ? 345 : 300; c.swimDir = c.id === 'filiz' ? -1 : 1; }
      if (c.act === 'fireLight') { say(c, 'text', 'Hava soğuk, şömineyi yakayım.', 48); return; }
      if (c.act === 'trash') { TRASH.open = 30; say(c, 'text', 'Çöpü attım!', 36); return; }
      if (c.act === 'feed' && STRAY) { STRAY.state = 'eat'; STRAY.t = 0; say(c, 'heart', STRAY.kind === 'dog' ? 'Afiyet olsun kuçu kuçu!' : 'Afiyet olsun pisicik!', 56); return; }
      if (c.act === 'hug') return;
      var l = ambient(c);
      if (l) say(c, l[0], l[1], 48);
      c.talkAt = frame + rnd(400, 900);
    }
    function setAct(c, d, teleport) {
      if (c.inBed) c.inBed = false;
      c.act = d.act; c.key = d.key;
      var sp = spotFor(c, c.act);
      if (teleport) {
        if (c.biking) { bikeOf(c).state = 'home'; bikeOf(c).ret = false; }
        c.f = sp[0]; c.x = sp[1]; c.dir = sp[2]; c.path = []; c.inCar = false; c.biking = false;
        c.state = 'do'; c.t = rnd(0, 400); c.talkAt = frame + rnd(160, 480); c.bubble = null;
        if (c.act === 'sleep') c.inBed = true;
        if (c.act === 'swim') { c.swimX = c.id === 'filiz' ? 345 : 300; c.swimDir = c.id === 'filiz' ? -1 : 1; }
        if (c.act === 'drive') { c.inCar = true; CAR.dest = 'drive'; CAR.ret = false; CAR.state = 'road'; CAR.x = 200; CAR.y = LANE_N; CAR.dir = 1; }
        if (c.act === 'bikeOut') { c.biking = true; var B2 = bikeOf(c); B2.state = 'road'; B2.x = c.id === 'filiz' ? 210 : 250; B2.y = LANE_N; B2.dir = 1; B2.ret = false; }
        return;
      }
      if (c.act === 'wake' && c.f === 1) { c.x = sp[1]; arrive(c); return; }
      planTo(c, sp);
    }
    var SPEED = 2;
    function finishShort(c) {
      if (c.task) c.task = null;
      else if (c.manual) c.manual = null;
      else c.freeEnd = 0;
    }
    function stepChar(c) {
      c.t++;
      if (c.bubble) { c.bubble.ttl--; if (c.bubble.ttl <= 0) c.bubble = null; }
      if (c.held) return;
      if (c.pending && frame >= c.pending.at) { say(c, c.pending.kind, c.pending.text, 56); c.pending = null; }
      if (c.waveT) c.waveT--;
      var d = desired(c);
      if (d.key !== c.key && !c.waveT) {
        if (c.inCar) {
          if (CAR.state !== 'home') { CAR.ret = true; return; }
          c.inCar = false; c.f = 3; c.x = GAR_MID - 6;
          var o = otherChar(c); if (o && o.inCar && o.act === 'drive' && desired(o).key !== o.key) { o.inCar = false; o.f = 3; o.x = GAR_MID + 6; }
          say(c, 'text', 'Eve döndük!', 40);
        }
        if (c.biking) {
          if (bikeOf(c).state !== 'home') { bikeOf(c).ret = true; return; }
          c.biking = false; c.f = 3; c.x = bikeOf(c).hx;
          say(c, 'text', 'Harika bir turdu!', 40);
        }
        setAct(c, d, false);
      }
      if (c.state === 'walk') {
        var st = c.path[0];
        if (!st) { arrive(c); return; }
        if (moveAlong(c, st, SPEED)) { c.path.shift(); if (!c.path.length) arrive(c); }
        return;
      }
      if (c.act === 'sleep') { if (c.t % 56 === 0) say(c, 'z', '', 48); return; }
      if (c.act === 'drive' && c.inCar) {
        var all = true;
        for (var i = 0; i < chars.length; i++) if (chars[i].act === c.act && !chars[i].inCar) all = false;
        if (all && CAR.state === 'home') { CAR.state = 'out'; CAR.dest = c.act; CAR.ret = false; CAR.x = GAR_MID; CAR.y = GAR.base; CAR.dir = 1; }
        return;
      }
      if (c.biking) return;
      if (c.act === 'fireLight' && c.t >= 56) { FIRE.lit = true; FIRE.task = null; say(c, 'heart', 'Şömine yandı, mis gibi!', 48); finishShort(c); return; }
      if (c.act === 'trash' && c.t >= 26) { TRASH.n++; finishShort(c); return; }
      if (c.act === 'feed' && (!STRAY || STRAY.state === 'leave')) { finishShort(c); return; }
      if (c.act === 'swim') {
        c.swimX += c.swimDir * 0.7;
        if (c.swimX > POOL.x1 - 10) c.swimDir = -1;
        if (c.swimX < POOL.x0 + 10) c.swimDir = 1;
      }
      if (frame >= c.talkAt && c.act !== 'hug') {
        var l = ambient(c);
        if (l) say(c, l[0], l[1], 48);
        c.talkAt = frame + rnd(500, 1100);
      }
    }
    /* Görevler: şömine, sokak hayvanını besleme */
    function tasksStep() {
      var h = hourF(), cold = curT() < 12, i, c;
      if (FIRE.lit && (h >= 23.3 || h < 6.5 || !cold)) FIRE.lit = false;
      if (FIRE.lit) { var any = false; for (i = 0; i < chars.length; i++) if (!chars[i].inCar && !chars[i].biking) any = true; if (!any) FIRE.lit = false; }
      if (FIRE.task && !FIRE.task.task) FIRE.task = null;
      if (cold && !FIRE.lit && !FIRE.task && h >= 7 && h < 22.5) {
        for (i = 0; i < chars.length; i++) {
          c = chars[i];
          if (home(c) && !c.task && !c.manual && c.state === 'do' && /free|^b/.test(c.key) && ['sleep', 'wake', 'drive', 'bikeOut', 'breakfast', 'lunch', 'dinner', 'cook', 'swim'].indexOf(c.act) < 0) {
            giveTask(c, 'fireLight', 4 * 60000); FIRE.task = c; break;
          }
        }
      }
      if (STRAY && STRAY.state === 'wait' && !STRAY.feeder) {
        var order = chars.slice().sort(function (a, b) { return a.id === 'filiz' ? -1 : 1; });
        for (i = 0; i < order.length; i++) {
          c = order[i];
          if (home(c) && !c.task && c.state === 'do' && ['sleep', 'drive', 'bikeOut', 'swim', 'hammock'].indexOf(c.act) < 0 && skyPeriod() !== 'night') {
            var fx = Math.max(140, Math.min(380, Math.round(STRAY.x) - 12 * STRAY.dir));
            giveTask(c, 'feed', 3 * 60000, { f: 3, x: fx, dir: STRAY.x > fx ? 1 : -1 });
            STRAY.feeder = c; STRAY.state = 'wait2'; STRAY.t = 0;
            break;
          }
        }
      }
    }
    function frameOf(c) {
      var t = c.t, a = c.act, fl = c.dir < 0;
      if (c.waveT) return { key: Math.floor(t / 4) % 2 ? 'wave1' : 'wave2' };
      if (c.state === 'walk') return { key: 'walk' + (Math.floor((c.dist || 0) / (4 * STRIDE) * 8) % 8), flip: fl };
      switch (a) {
        case 'wake': return { key: t < 40 ? 'up' : (t % 50 > 47 ? 'blink' : 'stand') };
        case 'yawn': return { key: (t % 60) < 30 ? 'yawn' : 'stand' };
        case 'coffeeK': return { key: (t % 80) < 16 ? 'sip' : 'mug', f: Math.floor(t / 6) % 3 };
        case 'coffeeBal': return { key: (t % 80) < 16 ? 'sip' : 'mugL', f: Math.floor(t / 6) % 3 };
        case 'coffeeSofa': return { key: (t % 90) < 16 ? 'sitSip' : 'sitMug', f: Math.floor(t / 6) % 3 };
        case 'tv': return { key: (t % 200) < 14 ? 'tvLaugh' : 'tv' };
        case 'music': return { key: Math.floor(t / 5) % 2 ? 'music1' : 'music0' };
        case 'read': return { key: (t % 160) < 10 ? 'read1' : 'read0' };
        case 'beanRead': case 'fireSit': return { key: (t % 160) < 10 ? 'sread1' : 'sread0', flip: fl };
        case 'breakfast': case 'lunch': case 'dinner': case 'snack': return { key: (t % 40) < 12 ? 'eat1' : (t % 40) < 30 ? 'eat0' : 'ssit', flip: fl };
        case 'work': case 'pc': return { key: Math.floor(t / 2) % 2 ? 'type1' : 'type0' };
        case 'waterBal': case 'gWater': case 'gFlower': return { key: 'water1', f: Math.floor(t / 2) % 2, flip: fl };
        case 'yoga': var y = Math.floor(t / 40) % 4; return { key: y === 0 ? 'tree' : y === 1 ? 'up' : Math.floor(t / 4) % 2 ? 'jackA' : 'stand' };
        case 'weights': return { key: Math.floor(t / 5) % 2 ? 'curl1' : 'curl0' };
        case 'paint': return { key: Math.floor(t / 6) % 2 ? 'paint1' : 'paint0', flip: true };
        case 'cook': return { key: Math.floor(t / 4) % 2 ? 'stir1' : 'stir0' };
        case 'scope': return { key: 'scope', flip: true };
        case 'gDig': return { key: Math.floor(t / 6) % 2 ? 'dig1' : 'dig0' };
        case 'gPlant': case 'fireLight': case 'feed': return { key: Math.floor(t / 5) % 2 ? 'crouch1' : 'crouch0', flip: fl };
        case 'gHarvest': return { key: Math.floor(t / 5) % 2 ? 'crouch1' : 'crouch0', flip: fl, basket: true };
        case 'spin': return { key: 'ride', f: frame % 8, spin: true };
        case 'hammock': return { key: (t % 400) < 200 ? 'lie' : 'lieRead', lie: true };
        case 'swim': return { swim: true };
        case 'gaze': return { key: 'sstand', flip: fl };
        case 'skygaze': return { key: (t % 120) < 20 ? 'point' : 'lookUp' };
        case 'hug': return { key: 'hug', flip: fl };
        case 'trash': return { key: 'sstand', flip: fl };
      }
      return { key: 'stand' };
    }

    /* =================== KONUŞMALAR =================== */
    var NOW = {
      sleep: 'Uyuyorum…', wake: 'Yeni uyandım, günaydın!', yawn: 'Uykum geldi, birazdan yatıyorum.',
      coffeeK: 'Kahvemi içiyorum.', coffeeBal: 'Balkonda kahvemi içiyorum.', coffeeSofa: 'Kahve molası veriyoruz.',
      breakfast: 'Kahvaltı yapıyoruz.', lunch: 'Öğle yemeği yiyoruz.', dinner: 'Akşam yemeği yiyoruz.',
      cook: 'Akşam yemeğini hazırlıyorum.', work: 'Evden çalışıyorum, biraz yoğunum.', pc: 'Bilgisayarda bir şeylere bakıyorum.',
      read: 'Kitap okuyorum.', beanRead: 'Çatı katında kitap okuyorum.', music: 'Müzik dinliyorum.',
      tv: 'Dizi izliyoruz.', yoga: 'Yoga yapıyorum.', paint: 'Resim yapıyorum.', weights: 'Dambıl çalışıyorum, kaslar şişsin!',
      waterBal: 'Balkondaki çiçekleri suluyorum.', hammock: 'Hamakta dinleniyorum.', swim: 'Havuzda yüzüyorum!',
      scope: 'Teleskopla gökyüzüne bakıyorum.', skygaze: 'Gökyüzünü izliyoruz.', gaze: 'Manzarayı seyrediyorum.',
      drive: 'Arabayla mahallede tur atıyoruz.', bikeOut: 'Bisiklet turundayım.', snack: 'Bir şeyler atıştırıyorum.',
      gDig: 'Çiçek tarhını çapalıyorum.', gPlant: 'Fide dikiyorum.', gWater: 'Seradaki fideleri suluyorum.',
      gHarvest: 'Seradan domates topluyorum.', gFlower: 'Saksı çiçeklerini suluyorum.', spin: 'Egzersiz bisikletindeyim!',
      fireSit: 'Şöminenin başında ısınıyorum.', fireLight: 'Şömineyi yakıyorum.', trash: 'Çöpü atıyorum.', feed: 'Sokaktaki minikleri besliyorum.', hug: 'Sarılıyoruz!'
    };
    var NEXTNAME = {
      sleep: 'uyku', wake: 'kalkış', yawn: 'yatma vakti', coffeeK: 'kahve', coffeeBal: 'balkonda kahve', coffeeSofa: 'kahve molası',
      breakfast: 'kahvaltı', lunch: 'öğle yemeği', dinner: 'akşam yemeği', cook: 'yemek hazırlığı', work: 'çalışma', tv: 'dizi saati',
      evening: 'akşam keyfi', garden: 'bahçe işleri', outing: 'belki arabayla tur atarız', free: 'biraz boş vakit', waterBal: 'çiçek sulama'
    };
    var LOVE = {
      okan: ['Filiz\'i çok seviyorum!', 'Filiz hayatımın anlamı.', 'Filiz\'in resimleri harika.', 'Onunla her gün bir bayram.', 'Filiz gülünce dünya güzelleşiyor.'],
      filiz: ['Okan\'ı çok seviyorum!', 'Okan benim her şeyim.', 'Okan en güzel kahveyi yapar.', 'Onunla yıldızlara bakmaya bayılıyorum.', 'Okan\'la her an çok güzel.']
    };
    /* ---- Bebeğimiz ("Miniğimizin Yolculuğu") ---- */
    var FRUIT = { 4: 'haşhaş tohumu', 5: 'susam', 6: 'mercimek', 7: 'yaban mersini', 8: 'ahududu', 9: 'kiraz', 10: 'çilek', 11: 'incir',
      12: 'erik', 13: 'limon', 14: 'şeftali', 15: 'elma', 16: 'avokado', 17: 'nar', 18: 'dolmalık biber', 19: 'mango', 20: 'muz',
      21: 'havuç', 22: 'mısır koçanı', 23: 'greyfurt', 24: 'mısır', 25: 'karnabahar', 26: 'marul', 27: 'brokoli', 28: 'patlıcan',
      29: 'küçük bal kabağı', 30: 'lahana', 31: 'hindistan cevizi', 32: 'ananas', 33: 'küçük kavun', 34: 'kavun', 35: 'bal kabağı',
      36: 'büyük marul', 37: 'pazı demeti', 38: 'pırasa demeti', 39: 'küçük karpuz', 40: 'karpuz' };
    function fruitNow() { return FRUIT[Math.min(40, pregWeek())] || 'minik bir tohum'; }
    function babyBorn() { return pregLeft() <= 0; }
    function babyLines(id) {
      if (!pregnant()) return ['Bebeğimiz kucağımızda!'];
      var w = pregWeek(), left = pregLeft(), O = id === 'okan', L;
      L = [w + '. haftadayız!', 'Bebeğimiz şimdi bir ' + fruitNow() + ' kadar.', 'Doğuma ' + left + ' gün kaldı.',
        'Mayıs\'ta kucağımızda olacak.'];
      if (O) L.push('Minik, babası seni çok seviyor!', 'Bebeğimize ninni söyleyeceğim.', 'Filiz\'e iyi bakıyorum, söz!');
      else L.push('Minik, annen seni çok seviyor!', 'Kahve yok, bitki çayı içiyorum.', 'D vitaminimi aldım.');
      if (w < 18) L.push(O ? 'Tekmelerini sabırsızlıkla bekliyoruz.' : 'Tekmeleri 18. haftadan sonra hissedilirmiş.');
      else L.push(O ? 'Tekmelediğini hissettin mi?' : 'Kelebek kanadı gibi kıpırdıyor!');
      return L;
    }
    function babyDialog() {
      var w = pregWeek(), left = pregLeft(), fr = fruitNow();
      if (!pregnant()) return [['O', 'heart', 'Bebeğimiz uyuyor, ne tatlı.'], ['F', 'heart', 'Tıpkı babası gibi!']];
      var D = [
        [['O', 'text', 'Bebeğimiz bu hafta ne kadar oldu?'], ['F', 'text', 'Bir ' + fr + ' kadar!'], ['O', 'heart', 'Minicik bebeğimiz!']],
        [['F', 'text', 'Okan, ' + w + '. haftadayız.'], ['O', 'heart', 'Zaman ne çabuk geçiyor!'], ['F', 'heart', 'Seninle her gün güzel.']],
        [['O', 'text', 'Doğuma ' + left + ' gün kaldı.'], ['F', 'text', 'Mayıs çok uzak değil!'], ['O', 'heart', 'Gözlerini görmek için sabırsızlanıyorum.']],
        [['F', 'text', 'Kız mı olacak erkek mi?'], ['O', 'text', 'Hangisi olursa olsun…'], ['O', 'heart', '…dünyanın en şanslı babası olacağım.']],
        [['O', 'text', 'İsim düşündün mü?'], ['F', 'text', 'Birkaç tane var, birlikte seçelim.'], ['O', 'heart', 'Seçtiğimiz isimle büyüsün.']],
        [['O', 'heart', 'Merhaba minik, ben baban!'], ['F', 'text', 'Sesini duyuyor bence.'], ['O', 'heart', 'Seni çok seviyoruz bebeğim.']],
        [['F', 'text', 'Tuğba Hanım her şey yolunda dedi.'], ['O', 'heart', 'Çok şükür! İkiniz de iyisiniz.']],
        [['O', 'text', 'Yorgun musun aşkım? Ayaklarını uzat.'], ['F', 'heart', 'Sen olmasan ne yapardım!']],
        [['F', 'text', 'Bebeğin odasını nasıl yapalım?'], ['O', 'text', 'Ormana bakan pencereli oda.'], ['F', 'heart', 'Kuş sesleriyle uyansın!']],
        [['O', 'text', 'Bugün kendini nasıl hissediyorsun?'], ['F', 'text', 'İyiyim, bebeğimiz de iyi.'], ['O', 'heart', 'İkinizi çok seviyorum.']],
        [['F', 'text', 'Ona ilk hangi masalı okuyalım?'], ['O', 'text', 'Ormandaki küçük tilki!'], ['F', 'heart', 'Çok tatlı olur!']],
        [['O', 'text', 'Bisiklete binmesini ben öğreteceğim.'], ['F', 'text', 'Resim yapmayı da ben!'], ['O', 'heart', 'Ne şanslı bir bebek!']]
      ];
      if (w < 18) D.push([['O', 'text', 'Tekmelemeye başladı mı?'], ['F', 'text', '18-20. haftada hissedilirmiş.'], ['O', 'heart', 'Elimi koyup bekleyeceğim!']]);
      else D.push([['F', 'text', 'Okan, çabuk gel, tekmeliyor!'], ['O', 'heart', 'Hissettim! Merhaba minik!'], ['F', 'heart', 'Babasını tanıdı!']]);
      if (w >= 18 && w <= 22) D.push([['F', 'text', 'Detaylı ultrason yaklaşıyor.'], ['O', 'heart', 'Birlikte gideceğiz, elini tutacağım.']]);
      return pick(D);
    }
    var REPLY = { okan: ['Ben de seni çok seviyorum Filiz!', 'Sen benim her şeyimsin.'], filiz: ['Ben de seni çok seviyorum Okan!', 'Canım benim!'] };
    var HUGSAY = {
      okan: ['Filiz, seni dünyalar kadar seviyorum!', 'Sana sarılmak en güzel şey.', 'İyi ki benimlesin aşkım.', 'İkinizi de çok seviyorum!', 'Üçümüz bir aileyiz artık.'],
      filiz: ['Okan, seni çok ama çok seviyorum!', 'Kollarında olmak ne güzel.', 'Sen benim en büyük şansımsın.', 'Bebeğimiz de sarılıyor!', 'Harika bir baba olacaksın.']
    };
    function moodLine() {
      var w = wcat(), sky = skyPeriod(), m = moonInfo();
      if (sky === 'night' && m) return 'Bu gece gökyüzünde ' + phaseName(m.p) + ' var.';
      if (sky === 'night') return 'Gece ne kadar sessiz.';
      if (w === 'rain') return 'Yağmur sesi ne güzel.';
      if (w === 'snow') return 'Kar yağıyor, her yer bembeyaz!';
      if (curT() < 8) return 'Hava çok soğuk, ' + Math.round(curT()) + ' derece!';
      if (curT() >= 28) return 'Bugün çok sıcak, havuz iyi gider!';
      if (sky === 'dusk') return 'Gün batımı çok güzel.';
      return 'Bugün hava çok güzel.';
    }
    function talkLines(c) {
      var n = nextPlan(c), L = [];
      L.push(NOW[c.act] || 'Biraz dinleniyorum.');
      if (n) L.push('Sırada ' + (NEXTNAME[n.act] || 'başka bir şey') + ' var (' + n.time + ').');
      L.push(pick(LOVE[c.id]));
      L.push(pick(babyLines(c.id)));
      L.push(moodLine());
      return L;
    }
    function ambient(c) {
      var a = c.act, O = c.id === 'okan';
      switch (a) {
        case 'wake': return ['text', O ? 'Günaydın Filiz!' : 'Günaydın Okan!'];
        case 'breakfast': return ['text', pick(O ? ['Afiyet olsun!', 'Simit taze mi?'] : ['Çay ister misin?', 'Afiyet olsun!'])];
        case 'lunch': return ['text', 'Afiyet olsun!'];
        case 'dinner': return ['text', pick(O ? ['Ellerine sağlık!', 'Çok lezzetli olmuş'] : ['Afiyet olsun!', 'Bugün nasıldı?'])];
        case 'cook': return ['text', pick(['Mmm, güzel kokuyor', 'Biraz daha tuz…'])];
        case 'coffeeK': case 'coffeeBal': case 'coffeeSofa': return ['text', pick(['Ohh, kahve…', 'Tam kıvamında'])];
        case 'pc': return ['text', pick(['Şuna bir bakayım', 'Hmm…'])];
        case 'work': return ['text', pick(['Şu raporu bitireyim', 'Toplantı başlıyor', 'E-postalar bitmiyor', 'Evden çalışmak ne güzel'])];
        case 'read': case 'beanRead': return ['text', pick(['Ne güzel kitap', 'Bir sayfa daha…'])];
        case 'fireSit': return ['text', pick(['Ateşin sesi ne huzurlu', 'Ellerim ısındı', 'Çıtır çıtır yanıyor'])];
        case 'tv': return ['text', pick(['Hahaha!', 'Şuna bak!', 'Sonra ne olacak?'])];
        case 'music': return ['note', ''];
        case 'yoga': return ['text', pick(['Nefes al…', 'Ve ver…'])];
        case 'weights': return ['text', pick(['Bir… iki… üç…', 'Biraz daha!', 'Kollar yanıyor!'])];
        case 'paint': return ['text', pick(['Biraz daha mavi…', 'Bu tablo güzel olacak', 'Ormanı çiziyorum'])];
        case 'waterBal': case 'gFlower': return ['text', pick(['Büyüyün çiçeklerim', 'Su içme vakti'])];
        case 'hammock': return ['text', pick(['Ohh, ne rahat', 'Kuş sesleri…'])];
        case 'swim': return ['text', pick(['Su harika!', 'Bir tur daha!', 'Serinledim!'])];
        case 'scope': var m = moonInfo(); return ['text', m ? 'Ay\'ın kraterlerini görüyorum!' : pick(['Satürn orada mı?', 'Ne çok yıldız var'])];
        case 'skygaze': var m2 = moonInfo(); return ['text', m2 ? 'Bak, ' + phaseName(m2.p) + '!' : pick(['Bak, kayan yıldız!', 'Samanyolu görünüyor'])];
        case 'gaze': return ['text', moodLine()];
        case 'gDig': return ['text', pick(['Toprak çok güzel', 'Biraz daha kazayım'])];
        case 'gPlant': return ['text', pick(['Bu fide buraya…', 'Büyü bakalım!'])];
        case 'gWater': return ['text', pick(['Seradaki fideler susamış', 'Domatesler sevinecek'])];
        case 'gHarvest': return ['text', pick(['Bak ne güzel domates!', 'Akşama salata!'])];
        case 'spin': return ['text', pick(['Pedal pedal!', 'Kalp atışım yükseldi!', 'Bir tur daha!'])];
      }
      return null;
    }
