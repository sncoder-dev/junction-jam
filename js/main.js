(function () {
  var config = JJ.config, storage = JJ.storage, audio = JJ.audio, art = JJ.art;
  var canvas = $('view'), ctx = canvas.getContext('2d'), stage = $('stage');
  var effects = new JJ.Effects();
  var renderer = new JJ.Renderer(ctx, effects);
  var lineMap = new JJ.LineMap(ctx, effects);
  var station = new JJ.StationScene(ctx, effects);
  var view = {}, screen = 'loading', traffic = null, level = null, levelIndex = 0, rushIndex = -1;
  var paused = false, ending = 0, guide = null, bubbleTime = 0, press = null, chosen = -1, spare = 0, last = 0;

  function $(id) { return document.getElementById(id); }
  function toggle(id, on) { $(id).classList.toggle('hidden', !on); }

  function layout() {
    var w = window.innerWidth, h = window.innerHeight, ratio = Math.min(window.devicePixelRatio || 1, 2);
    view.portrait = h > w;
    view.width = view.portrait ? 720 : 1280;
    view.height = view.portrait ? 1280 : 720;
    view.scale = Math.min(w / view.width, h / view.height);
    view.left = (w / view.scale - view.width) / 2;
    view.top = (h / view.scale - view.height) / 2;
    view.ratio = ratio;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    stage.classList.toggle('portrait', view.portrait);
    stage.style.transform = 'translate(' + view.left * view.scale + 'px,' + view.top * view.scale + 'px) scale(' + view.scale + ')';
    renderer.layout(view);
    lineMap.layout(view);
    station.layout(view);
    if (screen === 'map') lineMap.show(storage.current());
  }

  function show(name) {
    screen = name;
    toggle('menu', name === 'menu');
    toggle('map', name === 'map');
    toggle('hud', name === 'game');
    effects.parts = [];
    effects.rings = [];
    effects.texts = [];
    effects.shake = 0;
    canvas.style.cursor = 'default';
    closePopup();
    hideBubble();
  }

  function flaps(element, text, delay) {
    var size = Number(element.dataset.size), letters = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/';
    text = (text + '            ').slice(0, size);
    while (element.children.length < size) element.appendChild(document.createElement('u'));
    clearInterval(element.timer);
    var step = -(delay || 0);
    element.timer = setInterval(function () {
      step++;
      if (step < 0) return;
      var busy = false;
      for (var i = 0; i < size; i++) {
        var cell = element.children[i], end = 3 + i * 1.1;
        if (step > end + 1) continue;
        busy = true;
        cell.textContent = step >= end ? text[i] : letters[Math.floor(Math.random() * letters.length)];
        cell.classList.remove('spin');
        void cell.offsetWidth;
        cell.classList.add('spin');
      }
      if (step === 1) audio.play('board');
      if (!busy) clearInterval(element.timer);
    }, 55);
  }

  function menu() {
    show('menu');
    traffic = null;
    var best = config.rushMaps.reduce(function (m, map, i) { return Math.max(m, storage.rush(i)); }, 0);
    var rows = [['JOURNEY', storage.cleared() + '/' + config.levels.length], ['RUSH HOUR', best ? 'TOP ' + best : 'OPEN'], ['HOW TO PLAY', 'HELP']];
    ['btn-journey', 'btn-rush', 'btn-help'].forEach(function (id, i) {
      var f = $(id).querySelectorAll('.flaps');
      flaps(f[0], rows[i][0], 8 + i * 5);
      flaps(f[1], rows[i][1], 14 + i * 5);
    });
  }

  function openMap(index) {
    show('map');
    traffic = null;
    lineMap.show(index === undefined ? storage.current() : index);
    sign();
  }

  function sign() {
    var i = lineMap.line(), line = config.lines[i], box = $('line-sign');
    if (box.dataset.line === String(i) && box.dataset.stars === String(storage.lineStars(i))) return;
    box.dataset.line = i;
    box.dataset.stars = storage.lineStars(i);
    box.querySelector('b').textContent = line.name;
    box.querySelector('em').textContent = storage.lineStars(i) + '/' + config.levels.filter(function (l) { return l.line === i; }).length * 3;
  }

  function popup(kind, title, body, buttons, options) {
    options = options || {};
    document.querySelector('.ticket').className = 'ticket ' + kind;
    $('popup-title').textContent = title;
    $('popup-body').innerHTML = body;
    $('popup-chief').src = 'assets/images/chief-' + (options.chief || 'wave') + '.png';
    var stars = $('popup-stars').children;
    for (var i = 0; i < 3; i++) {
      var earned = i < (options.stars || 0);
      stars[i].src = 'assets/images/' + (earned ? 'star' : 'star-empty') + '.png';
      stars[i].className = earned ? 'earned' : '';
      stars[i].style.animationDelay = 0.35 + i * 0.28 + 's';
      if (earned && options.ring) setTimeout(audio.play, 420 + i * 280, 'star', 1 + i * 0.12);
    }
    var row = $('popup-buttons');
    row.innerHTML = '';
    buttons.forEach(function (b) {
      var button = document.createElement('button');
      if (b.icon) {
        button.className = 'round';
        button.innerHTML = '<img src="assets/images/btn-' + b.icon + '.png" alt="' + b.label + '">';
        if (b.toggle) {
          button.dataset.toggle = b.toggle;
          button.firstChild.alt = b.label;
        }
      } else {
        button.className = 'arm ' + b.color;
        button.textContent = b.label;
      }
      button.addEventListener('click', b.toggle ? function () { flip(b.toggle); } : function () { audio.play('click'); b.run(); });
      row.appendChild(button);
    });
    icons();
    toggle('popup', true);
    toggle('shade', true);
  }

  function closePopup() {
    toggle('popup', false);
    toggle('shade', false);
    chosen = -1;
  }

  function stopTicket(index) {
    var item = config.levels[index], tags = [];
    if (item.painters) tags.push('Paint shed');
    (item.kinds || []).forEach(function (k) { tags.push({ express: 'Express trains', freight: 'Freight trains', mystery: 'Mystery trains' }[k]); });
    var net = new JJ.Network(item);
    if (net.tunnels.length > 1) tags.push(net.tunnels.length + ' tunnels');
    var facts = item.colors.map(function (c) { return '<img src="' + art.badge(c).src + '" alt="' + c + '">'; }).join('');
    popup('stop', item.name, '<div>Stop ' + (index + 1) + ' &middot; Bring home ' + item.goal + ' trains</div><div class="facts">' + facts + '</div><div class="tags">' + tags.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>', [
      { icon: 'back', label: 'Back', run: closePopup },
      { color: 'red', label: 'Depart', run: function () { play(index); } }
    ], { stars: storage.stars(index) });
  }

  function rushTicket() {
    popup('wide', 'Rush hour', '<div class="chips"></div>', [{ icon: 'back', label: 'Back', run: closePopup }]);
    var box = document.querySelector('.chips');
    config.rushMaps.forEach(function (map, i) {
      var line = config.lines[map.line], chip = document.createElement('button');
      chip.className = 'chip';
      chip.style.background = line.color;
      chip.innerHTML = '<span>' + line.name + '</span><small>' + (storage.rush(i) ? 'Best ' + storage.rush(i) : 'New') + '</small>';
      chip.addEventListener('click', function () { audio.play('click'); rush(i); });
      box.appendChild(chip);
    });
  }

  function help(close) {
    var i = 'assets/images/', b = function (n) { return '<img src="' + i + n + '.png" alt="">'; };
    popup('help', 'How to play', '<div class="rules">' +
      b('switch-hot') + '<div>Tap a switch to choose where the next train goes.</div>' +
      b('badge-heart') + '<div>Send every train to the station with the same color and symbol.</div>' +
      b('btn-pause') + '<div>Tap a train to make it wait for a moment. Trains that meet at a crossing crash.</div>' +
      '<span class="mix">' + b('badge-star') + b('badge-drop') + '</span><div>Paint sheds mix colors: yellow + blue = green, red + blue = purple, red + yellow = orange.</div></div>', [
      { color: 'green', label: 'Got it', run: close || closePopup }
    ]);
  }

  function begin(item, seed) {
    level = item;
    show('game');
    traffic = new JJ.Traffic(level);
    renderer.start(level, seed);
    paused = false;
    ending = 0;
    guide = null;
    renderer.hot = null;
    $('lives').innerHTML = '';
    for (var i = 0; i < config.hearts; i++) $('lives').appendChild(new Image()).src = 'assets/images/heart.png';
    hud();
    audio.play('whistle');
  }

  function play(index) {
    levelIndex = index;
    rushIndex = -1;
    begin(config.levels[index], index + 1);
    if (index === 0 && config.tutorial && !storage.get('tutorialDone')) guide = { step: 'intro' };
    else tip();
  }

  function rush(index) {
    rushIndex = index;
    begin(config.rushMaps[index], index + 60);
    tip();
  }

  function tip() {
    var kinds = level.kinds || [], tips = [
      ['paint', level.painters, 'Paint sheds mix colors! Yellow + blue = green, red + blue = purple.'],
      ['mystery', kinds.indexOf('mystery') >= 0, 'Mystery trains hide their color until they leave the tunnel.'],
      ['freight', kinds.indexOf('freight') >= 0, 'Freight trains are long. Tap one to make it wait before a crossing.'],
      ['tunnels', new JJ.Network(level).tunnels.length > 1, 'Two tunnels now! Watch the signs: they show the next train.'],
      ['cross', index() === 2, 'Rails cross here. Tap a train to make it wait, and avoid a crash!'],
      ['express', kinds.indexOf('express') >= 0, 'Express trains are fast. Set the switch early!']
    ];
    for (var i = 0; i < tips.length; i++) {
      if (tips[i][1] && !storage.seen(tips[i][0])) {
        bubble(tips[i][2]);
        bubbleTime = 6;
        return;
      }
    }
    function index() { return rushIndex < 0 ? levelIndex : -1; }
  }

  function bubble(text, top) {
    $('bubble').querySelector('p').textContent = text;
    $('bubble').classList.toggle('top', !!top);
    toggle('bubble', true);
    bubbleTime = 0;
  }

  function hideBubble() {
    toggle('bubble', false);
    toggle('hand', false);
    bubbleTime = 0;
  }

  function hud() {
    var hearts = $('lives').children;
    for (var i = 0; i < hearts.length; i++) {
      var full = i < traffic.hearts, name = full ? 'heart' : 'heart-empty';
      if (hearts[i].dataset.name !== name) {
        hearts[i].src = 'assets/images/' + name + '.png';
        hearts[i].className = hearts[i].dataset.name && !full ? 'lost' : '';
        hearts[i].dataset.name = name;
      }
    }
    $('count').innerHTML = '<b>' + traffic.delivered + '</b>' + (level.endless ? '' : '<small>/' + level.goal + '</small>');
    var tags = { express: 'FAST', freight: 'LONG', mystery: '?' };
    $('queue').innerHTML = '<b>NEXT</b>' + traffic.queue.slice(0, 3).map(function (q) {
      return '<div><img src="' + art.badge(q.kind === 'mystery' ? 'hidden' : q.color).src + '" alt="">' + (tags[q.kind] && q.kind !== 'mystery' ? '<span>' + tags[q.kind] + '</span>' : '') + '</div>';
    }).join('');
  }

  function kick(id, name) {
    var e = $(id);
    e.classList.remove(name);
    void e.offsetWidth;
    e.classList.add(name);
  }

  function react(event) {
    var p, paint, size = renderer.size;
    if (event.cell) p = renderer.spot(event.cell.x, event.cell.y);
    switch (event.type) {
      case 'spawn':
        audio.play(event.train.kind === 'express' ? 'express' : 'whistle', 0.94 + Math.random() * 0.12);
        hud();
        kick('queue', 'shift');
        break;
      case 'toggle':
        audio.play('switch');
        effects.ring(p.x, p.y, '#ffc233', size * 0.75, 7);
        break;
      case 'blocked':
        if (effects.texts.some(function (t) { return t.value === 'Busy!'; })) return;
        audio.play('blocked');
        effects.text(p.x, p.y - size * 0.3, 'Busy!', '#ffd9c9', 24);
        break;
      case 'hold': audio.play('brake'); break;
      case 'go': audio.play('go'); break;
      case 'reveal':
        audio.play('reveal');
        p = head(event.train);
        effects.burst(p.x, p.y, ['#fff', config.colors[event.train.color].paint], 14, 170, 9);
        break;
      case 'paint':
        audio.play('paint');
        renderer.flash[event.cell.key] = 1;
        paint = config.colors[event.train.color].paint;
        effects.burst(p.x, p.y - 20, [paint, config.colors[event.cell.painter].paint, '#fff'], 22, 220, 12);
        effects.ring(p.x, p.y, paint, size * 0.8);
        break;
      case 'deliver':
        audio.play('arrive', 1 + Math.min(event.combo - 1, 6) * 0.06);
        renderer.flash[event.cell.key] = 1;
        paint = config.colors[event.cell.station].paint;
        effects.burst(p.x, p.y - 30, [paint, '#ffc233', '#fff8e8'], 26, 260, 12);
        effects.ring(p.x, p.y, '#fff8e8', size * 0.95);
        effects.text(p.x, Math.max(p.y - size * 0.7, 130), '+' + event.points, '#ffc233', 36);
        if (event.combo > 2) effects.text(p.x, Math.max(p.y - size * 0.7, 130) + 38, 'Combo x' + Math.min(event.combo, config.comboMax), '#fff8e8', 24);
        hud();
        kick('count', 'pop');
        break;
      case 'heart':
        audio.play('heart');
        effects.text(p.x, p.y + 10, 'Extra heart!', '#ff8f9a', 28);
        hud();
        break;
      case 'wrong':
        audio.play('wrong');
        effects.shake = 0.5;
        effects.ring(p.x, p.y, '#ff5b45', size * 0.95);
        effects.text(p.x, Math.max(p.y - size * 0.6, 130), 'Wrong station!', '#ff9c86', 32);
        hud();
        break;
      case 'crash':
        audio.play('crash');
        effects.shake = 1;
        event.bodies.forEach(function (b) {
          var q = renderer.spot(b.x, b.y);
          for (var i = 0; i < 5; i++) effects.puff(q.x + (Math.random() - 0.5) * 40, q.y + (Math.random() - 0.5) * 30, 26);
        });
        p = renderer.spot(event.x, event.y);
        effects.burst(p.x, p.y, [config.colors[event.trains[0].color].paint, config.colors[event.trains[1].color].paint, '#ffc233', '#26242b'], 40, 340, 15);
        effects.ring(p.x, p.y, '#fff', size * 1.4, 14);
        effects.text(p.x, p.y - 50, 'Crash!', '#ff9c86', 46);
        hud();
        break;
      case 'win':
        ending = 1.7;
        for (var i = 0; i < 6; i++) setTimeout(function () {
          effects.burst(view.width * (0.1 + Math.random() * 0.8), view.height * (0.2 + Math.random() * 0.4), ['#e3262e', '#ffc400', '#1f6feb', '#2ea043', '#fff'], 34, 420, 14);
        }, i * 170);
        audio.play('win');
        break;
      case 'lose': ending = 1.8; break;
    }
  }

  function head(train) {
    var at = traffic.place(train, train.travel);
    return renderer.spot(at.x, at.y);
  }

  function finish() {
    var won = traffic.over === 'win';
    if (!won) audio.play('lose');
    if (rushIndex >= 0) {
      var fresh = storage.setRush(rushIndex, traffic.delivered);
      return popup('result', fresh ? 'New record!' : 'Rush hour over', '<div>' + traffic.delivered + ' trains home &middot; Score ' + traffic.score + ' &middot; Best ' + storage.rush(rushIndex) + '</div>', [
        { icon: 'home', label: 'Menu', run: menu },
        { color: 'amber', label: 'Try again', run: function () { rush(rushIndex); } }
      ], { chief: fresh ? 'cheer' : 'wave', stars: Math.min(3, Math.floor(traffic.delivered / 20)), ring: true });
    }
    if (!won) {
      return popup('calm', 'Line closed', '<div>' + traffic.delivered + ' of ' + level.goal + ' trains made it home.</div>', [
        { icon: 'map', label: 'Map', run: function () { openMap(levelIndex); } },
        { color: 'amber', label: 'Try again', run: function () { play(levelIndex); } }
      ], { chief: 'sad' });
    }
    storage.setStars(levelIndex, Math.max(1, Math.min(3, traffic.hearts)));
    var end = levelIndex === config.levels.length - 1;
    popup('result', ['All home!', 'Great job!', 'Perfect!'][Math.min(3, traffic.hearts) - 1], '<div>' + traffic.delivered + ' trains home &middot; Score ' + traffic.score + '</div>', [
      { icon: 'restart', label: 'Play again', run: function () { play(levelIndex); } },
      { color: 'red', label: end ? 'Map' : 'Next stop', run: function () { next(end); } }
    ], { chief: 'cheer', stars: Math.min(3, traffic.hearts), ring: true });
  }

  function next(end) {
    openMap(levelIndex);
    if (end) return;
    lineMap.go(levelIndex + 1);
    chosen = levelIndex + 1;
  }

  function pause() {
    if (screen !== 'game' || paused || !traffic || traffic.over) return;
    paused = true;
    popup('calm', 'Paused', '<div>' + (rushIndex < 0 ? level.name : config.lines[level.line].name) + '</div>', [
      rushIndex < 0 ? { icon: 'map', label: 'Map', run: function () { openMap(levelIndex); } } : { icon: 'home', label: 'Menu', run: menu },
      { icon: 'sound', toggle: 'sound', label: 'Sound' },
      { icon: 'music', toggle: 'music', label: 'Music' },
      { icon: 'restart', label: 'Restart', run: function () { if (rushIndex < 0) play(levelIndex); else rush(rushIndex); } },
      { icon: 'play', label: 'Resume', run: resume }
    ], { chief: 'wave' });
  }

  function resume() {
    paused = false;
    closePopup();
  }

  function icons() {
    document.querySelectorAll('[data-toggle]').forEach(function (b) {
      b.firstElementChild.src = 'assets/images/btn-' + b.dataset.toggle + (storage.get(b.dataset.toggle) ? '-on' : '-off') + '.png';
    });
  }

  function flip(key) {
    audio.toggle(key);
    audio.play('click');
    icons();
  }

  function teach() {
    if (!guide) return false;
    var cell = traffic.net.switches[0], p;
    var train = guide.train || traffic.trains.filter(function (t) { return t.state === 'run' && distance(t, cell) !== null; })[0];
    if (guide.step === 'intro') {
      bubble('Welcome, switch keeper! Each train must reach the station with its own color.', cell.y > 3);
      guide.step = 'watch';
    }
    if (guide.step === 'watch' && train) {
      var ahead = distance(train, cell);
      if (ahead !== null && ahead < 1.5 && train.travel > 1.4) {
        if (!right(train, cell)) {
          guide.step = 'switch';
          guide.train = train;
          bubble('This train is going the wrong way. Tap the switch!', renderer.spot(cell.x, cell.y).y > view.height / 2);
        } else if (guide.taught) {
          guide.step = 'hold';
          guide.train = train;
        }
      }
    }
    if (guide.step === 'switch') {
      p = renderer.spot(cell.x, cell.y);
      point(p);
      if (right(train, cell)) {
        guide.taught = true;
        guide.train = null;
        guide.step = 'watch';
        hideBubble();
        bubble('Well done! The arrow shows where the next train will go.', p.y > view.height / 2);
        bubbleTime = 4;
      }
      return true;
    }
    if (guide.step === 'hold') {
      p = head(train);
      if (!guide.asked) {
        guide.asked = true;
        bubble('Need more time? Tap a train and it waits for a moment.', p.y > view.height / 2);
      }
      point(p);
      if (train.held > 0) {
        guide.step = 'done';
        hideBubble();
        storage.set('tutorialDone', true);
        bubble('Tap it again to let it go. Now bring the rest home!', p.y > view.height / 2);
        bubbleTime = 4;
      }
      return true;
    }
    return false;
  }

  function point(p) {
    var hand = $('hand');
    hand.style.left = p.x + 'px';
    hand.style.top = p.y + 'px';
    toggle('hand', true);
  }

  function distance(train, cell) {
    var step = train.path[train.path.length - 1], at = step.cell, to = step.to, steps = train.path.length - train.travel;
    if (!to || at === cell) return null;
    for (var i = 0; i < 40; i++) {
      var from = JJ.sides[to].back;
      at = traffic.net.next(at, to);
      if (!at || at.station) return null;
      if (at === cell) return steps;
      to = traffic.net.exit(at, from);
      steps++;
    }
    return null;
  }

  function right(train, cell) {
    var to = cell.routes[cell.from][cell.pick], at = cell, i = 0;
    while (at && i++ < 60) {
      var from = JJ.sides[to].back;
      at = traffic.net.next(at, to);
      if (at.station) return at.station === train.color;
      to = traffic.net.exit(at, from);
    }
    return false;
  }

  function toStage(event) {
    return { x: event.clientX / view.scale - view.left, y: event.clientY / view.scale - view.top };
  }

  canvas.addEventListener('pointerdown', function (event) {
    var p = toStage(event);
    press = { x: p.x, y: p.y, moved: 0, at: view.portrait ? p.y : p.x, time: performance.now(), speed: 0 };
    renderer.keys = false;
    if (screen === 'map') {
      lineMap.glide = 0;
      try { canvas.setPointerCapture(event.pointerId); } catch (e) {}
    }
    if (screen === 'game' && traffic && !paused && !traffic.over) {
      var hit = renderer.pick(traffic, p.x, p.y);
      if (!hit) return;
      if (guide && guide.step === 'switch' && !hit.cell) return;
      if (guide && guide.step === 'hold' && !hit.train) hit = { train: guide.train };
      if (hit.cell) traffic.toggle(hit.cell);
      else traffic.hold(hit.train);
    }
    if (screen === 'menu') {
      effects.burst(p.x, p.y, ['#ffc233', '#fff8e8', '#e3262e'], 10, 170, 9);
      audio.play('click');
    }
  });

  canvas.addEventListener('pointermove', function (event) {
    var p = toStage(event);
    if (screen === 'game' && traffic && !paused && event.pointerType === 'mouse') {
      var hit = renderer.pick(traffic, p.x, p.y);
      renderer.hot = hit && hit.cell;
      canvas.style.cursor = hit ? 'pointer' : 'default';
    }
    if (screen !== 'map') return;
    if (!press) {
      canvas.style.cursor = lineMap.pick(p.x, p.y) >= 0 ? 'pointer' : 'grab';
      return;
    }
    var at = view.portrait ? p.y : p.x, delta = at - press.at, now = performance.now();
    press.moved += Math.abs(delta);
    press.speed = press.speed * 0.6 + delta / Math.max(1, now - press.time) * 1000 * 0.4;
    press.at = at;
    press.time = now;
    if (press.moved > 8) lineMap.drag(delta);
  });

  function release(event) {
    if (!press) return;
    var tap = press.moved < 14, p = toStage(event);
    if (screen === 'map') {
      if (!tap) lineMap.glide = performance.now() - press.time < 90 ? press.speed : 0;
      else {
        var index = lineMap.pick(p.x, p.y);
        if (index >= 0) choose(index);
      }
    }
    press = null;
  }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', function () { press = null; });
  canvas.addEventListener('wheel', function (event) {
    if (screen === 'map') lineMap.drag(-(Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX));
  }, { passive: true });

  function choose(index) {
    if (!storage.open(index)) {
      audio.play('blocked');
      var stop = lineMap.stops[index], p = lineMap.point(stop.a, stop.c);
      effects.text(p.x, p.y, 'Not open yet', '#ffd9c9', 26);
      return;
    }
    audio.play('go');
    lineMap.go(index);
    chosen = index;
  }

  document.addEventListener('keydown', function (event) {
    var key = event.key;
    if (!$('popup').classList.contains('hidden')) {
      if (key === 'Escape' && paused) resume();
      else if (key === 'Escape' && screen !== 'game') closePopup();
      return;
    }
    if (screen === 'game' && traffic) {
      if (key === 'p' || key === 'P' || key === 'Escape') return pause();
      if (key >= '1' && key <= '9') {
        renderer.keys = true;
        if (!traffic.over) traffic.toggle(traffic.net.switches[Number(key) - 1]);
      }
      if (key === ' ') {
        event.preventDefault();
        var run = traffic.trains.filter(function (t) { return t.state === 'run' && t.travel > 0.8; });
        if (run.length && !traffic.over) traffic.hold(run[run.length - 1]);
      }
    } else if (screen === 'map') {
      if (key === 'ArrowRight' || key === 'ArrowDown') lineMap.jump(1);
      if (key === 'ArrowLeft' || key === 'ArrowUp') lineMap.jump(-1);
      if (key === 'Enter' && document.activeElement === document.body) choose(storage.current());
      if (key === 'Escape') menu();
    }
  });

  function on(id, run) { $(id).addEventListener('click', function () { audio.play('click'); run(); }); }
  on('btn-journey', function () { openMap(); });
  on('btn-rush', rushTicket);
  on('btn-help', function () { help(); });
  on('btn-map-home', menu);
  on('btn-line-prev', function () { lineMap.jump(-1); });
  on('btn-line-next', function () { lineMap.jump(1); });
  on('btn-pause', pause);
  document.querySelectorAll('.signals [data-toggle]').forEach(function (b) {
    b.addEventListener('click', function () { flip(b.dataset.toggle); });
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
  document.addEventListener('contextmenu', function (event) { event.preventDefault(); });
  window.addEventListener('resize', layout);

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (screen === 'loading') return;
    ctx.setTransform(view.scale * view.ratio, 0, 0, view.scale * view.ratio, view.left * view.scale * view.ratio, view.top * view.scale * view.ratio);
    if (screen === 'menu') {
      effects.update(dt);
      station.update(dt);
      station.draw();
    } else if (screen === 'map') {
      effects.update(dt);
      lineMap.update(dt);
      sign();
      lineMap.draw(renderer, storage.current());
      effects.draw(ctx);
      if (chosen >= 0 && lineMap.arrived() && $('popup').classList.contains('hidden')) {
        var index = chosen;
        stopTicket(index);
        chosen = -1;
      }
    } else if (screen === 'game') {
      if (!paused) {
        var frozen = teach();
        effects.update(dt);
        if (frozen) traffic.net.switches.forEach(function (c) { c.turned = Math.min(1, c.turned + dt * 6); });
        spare += frozen ? 0 : dt;
        while (spare >= 1 / 120) {
          spare -= 1 / 120;
          traffic.update(1 / 120).forEach(react);
        }
        if (frozen && traffic.events.length) traffic.events.splice(0).forEach(react);
        if (bubbleTime > 0) {
          bubbleTime -= dt;
          if (bubbleTime <= 0) hideBubble();
        }
        if (ending > 0) {
          ending -= dt;
          if (ending <= 0) finish();
        }
      }
      renderer.draw(traffic, paused ? 0 : dt);
    }
  }

  layout();
  icons();
  art.load(function (part) { document.querySelector('#loading i').style.width = part * 100 + '%'; }, function () {
    var fonts = document.fonts ? Promise.all([document.fonts.load('20px Righteous'), document.fonts.load('700 20px "Barlow Condensed"')]) : Promise.resolve();
    fonts.catch(function () {}).then(function () {
      menu();
      $('loading').style.opacity = 0;
      setTimeout(function () { $('loading').remove(); }, 400);
      requestAnimationFrame(frame);
    });
  });
})();
