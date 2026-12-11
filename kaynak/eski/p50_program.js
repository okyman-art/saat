    /* ---------- Katlar, merdivenler ---------- */
    var FY = [306, 249, 165, 347, 241];
    var LIM = [[132, 392], [134, 352], [186, 332], [4, 508], [92, 124]];
    function yardY(x) { return x < 112 ? 324 : x < 132 ? 324 + (x - 112) * 1.15 : 347; }
    function levelY(f, x) { return f === 3 ? yardY(x) : FY[f]; }
    var ST = [{ a: 0, ax: 388, b: 1, bx: 352 }, { a: 1, ax: 140, b: 2, bx: 196 }, { a: 0, ax: 214, b: 3, bx: 200 }, { a: 1, ax: 134, b: 4, bx: 122 }];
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
        o.x = xa + (xb - xa) * o.sp; return false;
      }
      if (Math.abs(o.x - st.x) <= speed) { o.x = st.x; return true; }
      o.dir = st.x > o.x ? 1 : -1; o.x += o.dir * speed; return false;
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
        wd: [[0, 'sleep'], [7, 'wake'], [7.25, 'coffeeBal'], [7.6, 'free'], [8, 'breakfast'], [8.6, 'office'], [17.25, 'free'], [18, 'garden'], [18.6, 'free'], [19.5, 'dinner'], [20.25, 'tv'], [21.4, 'evening'], [22.75, 'yawn'], [23, 'sleep']],
        we: [[0, 'sleep'], [8, 'wake'], [8.25, 'coffeeBal'], [8.6, 'free'], [9, 'breakfast'], [10.1, 'garden'], [10.75, 'outing'], [12.25, 'free'], [13, 'lunch'], [13.7, 'free'], [16, 'coffeeSofa'], [16.4, 'free'], [18.7, 'cook'], [19.5, 'dinner'], [20.25, 'tv'], [21.4, 'evening'], [23.25, 'yawn'], [23.5, 'sleep']]
      },
      filiz: {
        wd: [[0, 'sleep'], [7, 'wake'], [7.2, 'waterBal'], [7.45, 'coffeeK'], [8, 'breakfast'], [8.7, 'free'], [10.5, 'garden'], [11.2, 'free'], [12.5, 'lunch'], [13.2, 'free'], [15.4, 'coffeeSofa'], [15.8, 'free'], [18.7, 'cook'], [19.5, 'dinner'], [20.25, 'tv'], [21.4, 'evening'], [22.75, 'yawn'], [23, 'sleep']],
        we: [[0, 'sleep'], [8, 'wake'], [8.3, 'waterBal'], [8.6, 'free'], [9, 'breakfast'], [10.1, 'garden'], [10.75, 'outing'], [12.25, 'free'], [13, 'lunch'], [13.7, 'free'], [16, 'coffeeSofa'], [16.4, 'free'], [19.5, 'dinner'], [20.25, 'tv'], [21.4, 'evening'], [23.25, 'yawn'], [23.5, 'sleep']]
      }
    };
    var POOL = {
      okan: [['read', 2], ['music', 1], ['pc', 1], ['gaze', 1], ['coffeeK', 1], ['hammock', 2, 'warm'], ['waterBal', 1, 'balc'], ['bikeOut', 2, 'bike'], ['scope', 1, 'night'], ['garden', 3, 'out'], ['spin', 2], ['weights', 3], ['trash', 1, 'trash'], ['fireSit', 3, 'fire'], ['swim', 2, 'hot'], ['skygaze', 1, 'night']],
      filiz: [['paint', 4], ['garden', 3, 'out'], ['spin', 1], ['read', 2], ['music', 1], ['pc', 1], ['yoga', 2], ['hammock', 2, 'warm'], ['waterBal', 1, 'balc'], ['coffeeK', 1], ['beanRead', 1], ['gaze', 1], ['scope', 1, 'night'], ['trash', 1, 'trash'], ['fireSit', 3, 'fire'], ['swim', 2, 'hot'], ['bikeOut', 1, 'bike']]
    };
    var RES = { gDig: 'bed1', gPlant: 'bed2', gWater: 'gh', gHarvest: 'gh2', gFlower: 'pots', spin: 'spin', work: 'desk', pc: 'desk', read: 'armchair', hammock: 'hammock', paint: 'easel', scope: 'scope', beanRead: 'cushion', music: 'cushion', yoga: 'gym', weights: 'gym', waterBal: 'balcony', coffeeBal: 'balcony', fireLight: 'fire', trash: 'bin' };
    var FIRE = { lit: false, task: null }, TRASH = { n: 0, day: 0, open: 0 };
    var bikeDone = false, bikeDay = 0;
    function okCond(c) {
      var sky = skyPeriod(), h = hourF(), t = curT(), r = rainy();
      if (c === 'out') return sky === 'day' && !r;
      if (c === 'warm') return sky === 'day' && !r && t >= 18;
      if (c === 'hot') return sky === 'day' && !r && t >= 24;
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
    function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function pickFree(c) {
      var pool = POOL[c.id], opts = [], tot = 0, i;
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

    /* Aktivite yerleri: [kat, x, yön] */
    function spotFor(c, act) {
      var O = c.id === 'okan';
      if (c.task && c.task.act === act && c.task.x !== undefined) return [c.task.f, c.task.x, c.task.dir || 1];
      if (c.manual && c.manual.act === act && c.manual.x !== undefined) return [c.manual.f, c.manual.x, c.manual.dir || 1];
      switch (act) {
        case 'snack': case 'breakfast': case 'lunch': case 'dinner': return O ? [0, 268, 1] : [0, 302, -1];
        case 'cook': return [0, 357, 1];
        case 'coffeeK': return [0, O ? 336 : 326, 1];
        case 'coffeeSofa': case 'tv': return [0, O ? 190 : 214, 1];
        case 'read': return [0, 147, 1];
        case 'sleep': case 'wake': case 'yawn': return [1, O ? 207 : 233, 1];
        case 'work': case 'pc': return [1, 298, 1];
        case 'coffeeBal': case 'waterBal': return [4, O ? 112 : 102, -1];
        case 'weights': case 'yoga': return [1, 164, 1];
        case 'gaze': return O ? [1, 150, -1] : (okCond('out') ? [3, 250, 1] : [0, 170, 1]);
        case 'paint': return [2, 222, -1];
        case 'scope': return [2, 306, -1];
        case 'beanRead': case 'music': return [2, 258, 1];
        case 'fireSit': return [2, O ? 250 : 264, 1];
        case 'fireLight': return [2, 275, 1];
        case 'spin': return [2, 318, 1];
        case 'hammock': return [3, 40, 1];
        case 'gWater': return [3, 98, -1];
        case 'gHarvest': return [3, 74, 1];
        case 'gDig': return [3, 146, 1];
        case 'gPlant': return [3, 166, 1];
        case 'gFlower': return [3, 238, 1];
        case 'skygaze': return [3, O ? 232 : 248, 1];
        case 'swim': return [3, 300, 1];
        case 'trash': return [3, 378, 1];
        case 'drive': case 'office': return [3, 440, 1];
        case 'bikeOut': return [3, 428, 1];
        case 'feed': return [3, 200, 1];
        case 'hug': return [c.f, c.x, c.dir];
      }
      return [0, 200, 1];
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

    var LANE_F = 376, LANE_N = 394, WALK_Y = 357;
    var CAR = { state: 'home', x: 446, y: 322, dir: 1, dest: '', ret: false }, BIKE = { state: 'home', x: 430, dir: 1, rider: null, ret: false };
    function arrive(c) {
      c.state = 'do'; c.t = 0;
      var sp = spotFor(c, c.act);
      c.dir = sp[2];
      if (c.act === 'sleep') { c.inBed = true; say(c, 'text', 'İyi geceler', 36); return; }
      if (c.act === 'drive' || c.act === 'office') { c.inCar = true; if (c.act === 'office') say(c, 'text', 'İşe gidiyorum, akşam görüşürüz!', 40); return; }
      if (c.act === 'bikeOut') { BIKE.state = 'road'; BIKE.x = 430; BIKE.dir = 1; BIKE.ret = false; BIKE.rider = c.id; c.biking = true; bikeDone = true; say(c, 'text', 'Bisiklet turuna çıkıyorum!', 40); return; }
      if (c.act === 'swim') { c.swimX = 300; c.swimDir = 1; }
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
        if (c.biking) { BIKE.state = 'home'; BIKE.rider = null; BIKE.ret = false; }
        c.f = sp[0]; c.x = sp[1]; c.dir = sp[2]; c.path = []; c.inCar = false; c.biking = false;
        c.state = 'do'; c.t = rnd(0, 400); c.talkAt = frame + rnd(160, 480); c.bubble = null;
        if (c.act === 'sleep') c.inBed = true;
        if (c.act === 'swim') { c.swimX = 300; c.swimDir = 1; }
        if (c.act === 'drive' || c.act === 'office') {
          c.inCar = true; CAR.dest = c.act; CAR.ret = false;
          if (c.act === 'office') CAR.state = 'away';
          else { CAR.state = 'road'; CAR.x = 200; CAR.y = LANE_N; CAR.dir = 1; }
        }
        if (c.act === 'bikeOut') { c.biking = true; BIKE.state = 'road'; BIKE.rider = c.id; BIKE.x = 250; BIKE.dir = 1; BIKE.ret = false; }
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
          c.inCar = false; c.f = 3; c.x = 440;
          var o = otherChar(c); if (o && o.inCar && o.act === 'drive' && desired(o).key !== o.key) { o.inCar = false; o.f = 3; o.x = 452; }
          if (c.act === 'office') { say(c, 'text', 'Eve geldim!', 40); if (o && home(o)) o.pending = { at: frame + 24, kind: 'heart', text: 'Hoş geldin aşkım, seni özledim!' }; }
          else say(c, 'text', 'Eve döndük!', 40);
        }
        if (c.biking) {
          if (BIKE.state !== 'home') { BIKE.ret = true; return; }
          c.biking = false; c.f = 3; c.x = 430;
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
      if ((c.act === 'drive' || c.act === 'office') && c.inCar) {
        var all = true;
        for (var i = 0; i < chars.length; i++) if (chars[i].act === c.act && !chars[i].inCar) all = false;
        if (all && CAR.state === 'home') { CAR.state = 'out'; CAR.dest = c.act; CAR.ret = false; CAR.x = 446; CAR.y = 322; CAR.dir = 1; }
        return;
      }
      if (c.biking) return;
      if (c.act === 'fireLight' && c.t >= 56) { FIRE.lit = true; FIRE.task = null; say(c, 'heart', 'Şömine yandı, mis gibi!', 48); finishShort(c); return; }
      if (c.act === 'trash' && c.t >= 26) { TRASH.n++; finishShort(c); return; }
      if (c.act === 'feed' && (!STRAY || STRAY.state === 'leave')) { finishShort(c); return; }
      if (c.act === 'swim') {
        c.swimX += c.swimDir * 0.7;
        if (c.swimX > 364) c.swimDir = -1;
        if (c.swimX < 288) c.swimDir = 1;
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
          if (home(c) && !c.task && !c.manual && c.state === 'do' && /free|^b/.test(c.key) && ['sleep', 'wake', 'office', 'drive', 'bikeOut', 'breakfast', 'lunch', 'dinner', 'cook', 'swim'].indexOf(c.act) < 0) {
            giveTask(c, 'fireLight', 4 * 60000); FIRE.task = c; break;
          }
        }
      }
      if (STRAY && STRAY.state === 'wait' && !STRAY.feeder) {
        var order = chars.slice().sort(function (a, b) { return a.id === 'filiz' ? -1 : 1; });
        for (i = 0; i < order.length; i++) {
          c = order[i];
          if (home(c) && !c.task && c.state === 'do' && ['sleep', 'office', 'drive', 'bikeOut', 'swim', 'hammock'].indexOf(c.act) < 0 && skyPeriod() !== 'night') {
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
      if (c.state === 'walk') return { key: 'walk' + (Math.floor(t / 3) % 4), flip: fl };
      switch (a) {
        case 'wake': return { key: t < 40 ? 'up' : (t % 50 > 47 ? 'blink' : 'stand') };
        case 'yawn': return { key: (t % 60) < 30 ? 'yawn' : 'stand' };
        case 'coffeeK': return { key: (t % 80) < 16 ? 'sip' : 'mug', f: Math.floor(t / 6) % 3 };
        case 'coffeeBal': return { key: (t % 80) < 16 ? 'sip' : 'mugL', f: Math.floor(t / 6) % 3 };
        case 'coffeeSofa': return { key: (t % 90) < 16 ? 'sitSip' : 'sitMug', f: Math.floor(t / 6) % 3 };
        case 'tv': return { key: (t % 200) < 14 ? 'tvLaugh' : 'tv' };
        case 'music': return { key: Math.floor(t / 5) % 2 ? 'music1' : 'music0' };
        case 'read': case 'beanRead': case 'fireSit': return { key: (t % 160) < 10 ? 'read1' : 'read0' };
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
      cook: 'Akşam yemeğini hazırlıyorum.', work: 'Çalışıyorum, biraz yoğunum.', pc: 'Bilgisayarda bir şeylere bakıyorum.',
      read: 'Kitap okuyorum.', beanRead: 'Çatı katında kitap okuyorum.', music: 'Müzik dinliyorum.',
      tv: 'Dizi izliyoruz.', yoga: 'Yoga yapıyorum.', paint: 'Resim yapıyorum.', weights: 'Dambıl çalışıyorum, kaslar şişsin!',
      waterBal: 'Balkondaki çiçekleri suluyorum.', hammock: 'Hamakta dinleniyorum.', swim: 'Havuzda yüzüyorum!',
      scope: 'Teleskopla gökyüzüne bakıyorum.', skygaze: 'Gökyüzünü izliyoruz.', gaze: 'Manzarayı seyrediyorum.',
      drive: 'Arabayla mahallede tur atıyoruz.', bikeOut: 'Bisiklet turundayım.', snack: 'Bir şeyler atıştırıyorum.',
      office: 'İşyerindeyim, çalışıyorum.', gDig: 'Çiçek tarhını çapalıyorum.', gPlant: 'Fide dikiyorum.', gWater: 'Seradaki fideleri suluyorum.',
      gHarvest: 'Seradan domates topluyorum.', gFlower: 'Saksı çiçeklerini suluyorum.', spin: 'Egzersiz bisikletindeyim!',
      fireSit: 'Şöminenin başında ısınıyorum.', fireLight: 'Şömineyi yakıyorum.', trash: 'Çöpü atıyorum.', feed: 'Sokaktaki minikleri besliyorum.', hug: 'Sarılıyoruz!'
    };
    var NEXTNAME = {
      sleep: 'uyku', wake: 'kalkış', yawn: 'yatma vakti', coffeeK: 'kahve', coffeeBal: 'balkonda kahve', coffeeSofa: 'kahve molası',
      breakfast: 'kahvaltı', lunch: 'öğle yemeği', dinner: 'akşam yemeği', cook: 'yemek hazırlığı', work: 'iş', tv: 'dizi saati',
      evening: 'akşam keyfi', office: 'işe gidiş', garden: 'bahçe işleri', outing: 'belki arabayla tur atarız', free: 'biraz boş vakit', waterBal: 'çiçek sulama'
    };
    var LOVE = {
      okan: ['Filiz\'i çok seviyorum!', 'Filiz hayatımın anlamı.', 'Filiz\'in resimleri harika.', 'Onunla her gün bir bayram.', 'Filiz gülünce dünya güzelleşiyor.'],
      filiz: ['Okan\'ı çok seviyorum!', 'Okan benim her şeyim.', 'Okan en güzel kahveyi yapar.', 'Onunla yıldızlara bakmaya bayılıyorum.', 'Okan\'la her an çok güzel.']
    };
    var REPLY = { okan: ['Ben de seni çok seviyorum Filiz!', 'Sen benim her şeyimsin.'], filiz: ['Ben de seni çok seviyorum Okan!', 'Canım benim!'] };
    var HUGSAY = {
      okan: ['Filiz, seni dünyalar kadar seviyorum!', 'Sana sarılmak en güzel şey.', 'İyi ki benimlesin aşkım.'],
      filiz: ['Okan, seni çok ama çok seviyorum!', 'Kollarında olmak ne güzel.', 'Sen benim en büyük şansımsın.']
    };
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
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
