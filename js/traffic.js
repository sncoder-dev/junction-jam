JJ.Traffic = function (level, options) {
  options = options || {};
  this.level = level;
  this.net = new JJ.Network(level);
  this.endless = !!level.endless;
  this.random = options.random || Math.random;
  this.trains = [];
  this.queue = [];
  this.time = 0;
  this.hearts = JJ.config.hearts;
  this.delivered = 0;
  this.sent = 0;
  this.score = 0;
  this.combo = 0;
  this.nextId = 1;
  this.wait = options.firstWait === undefined ? 1.6 : options.firstWait;
  this.events = [];
  this.over = null;
  this.last = {};
  while (this.queue.length < 3) this.plan();
};

JJ.Traffic.prototype.emit = function (type, data) {
  this.events.push(Object.assign({ type: type }, data));
};

JJ.Traffic.prototype.pickColors = function (tunnel) {
  if (!tunnel.colors) {
    var net = this.net;
    tunnel.colors = this.level.colors.filter(function (color) {
      return Object.keys(net.reachable(tunnel, color)).length > 0;
    });
  }
  return tunnel.colors;
};

JJ.Traffic.prototype.plan = function () {
  var level = this.level, random = this.random;
  if (level.script && this.sent + this.queue.length < level.script.length) {
    var parts = level.script[this.sent + this.queue.length].split(' ');
    this.queue.push({ color: parts[0], kind: parts[1] || 'steam', tunnel: this.net.tunnels[Number(parts[2] || 0)] });
    return;
  }
  var tunnels = this.net.tunnels;
  var tunnel = tunnels[Math.floor(random() * tunnels.length)];
  if (tunnels.length > 1 && tunnel === this.last.tunnel && random() < 0.6) {
    tunnel = tunnels[(tunnels.indexOf(tunnel) + 1) % tunnels.length];
  }
  var colors = this.pickColors(tunnel);
  var color = colors[Math.floor(random() * colors.length)];
  if (color === this.last.color && random() < 0.65) color = colors[Math.floor(random() * colors.length)];
  var kinds = this.endless ? this.endlessKinds() : (level.kinds || []);
  var kind = 'steam';
  if (kinds.length && random() < (level.special || 0.35)) kind = kinds[Math.floor(random() * kinds.length)];
  this.last = { tunnel: tunnel, color: color };
  this.queue.push({ color: color, kind: kind, tunnel: tunnel });
};

JJ.Traffic.prototype.endlessKinds = function () {
  var list = [], unlock = JJ.config.endless.unlock, made = this.sent + this.queue.length;
  Object.keys(unlock).forEach(function (kind) { if (made >= unlock[kind]) list.push(kind); });
  return list;
};

JJ.Traffic.prototype.gap = function () {
  if (!this.endless) return this.level.gap;
  var e = JJ.config.endless;
  return Math.max(e.gapEnd, e.gapStart - this.sent * e.gapStep);
};

JJ.Traffic.prototype.speed = function () {
  if (!this.endless) return this.level.speed;
  var e = JJ.config.endless;
  return Math.min(e.speedEnd, e.speedStart + this.sent * e.speedStep);
};

JJ.Traffic.prototype.spawn = function () {
  var plan = this.queue[0], kind = JJ.config.trains[plan.kind];
  var blocked = this.trains.some(function (t) {
    return t.tunnel === plan.tunnel && t.travel < t.length + 0.75;
  });
  if (blocked) return false;
  this.queue.shift();
  this.sent++;
  var first = plan.tunnel, to = first.tunnel;
  var train = {
    id: this.nextId++, kind: plan.kind, color: plan.color, tunnel: first,
    hidden: !!kind.hidden, speed: this.speed() * kind.speed, now: 0,
    cars: [kind.engine].concat(kind.cars), length: (kind.cars.length + 1) * JJ.config.carGap,
    path: [{ cell: first, from: JJ.sides[to].back, to: to }],
    travel: 0.35, held: 0, state: 'run', fade: 0, tints: []
  };
  train.now = train.speed;
  train.cars.forEach(function () { train.tints.push(plan.color); });
  this.trains.push(train);
  this.plan();
  this.emit('spawn', { train: train });
  return true;
};

JJ.Traffic.prototype.place = function (train, distance) {
  if (distance < 0) return null;
  var index = Math.floor(distance);
  var step = train.path[index];
  if (!step) return null;
  var t = distance - index;
  var a = JJ.sides[step.from], b = step.to ? JJ.sides[step.to] : { x: -a.x, y: -a.y };
  var x, y, angle;
  if (a.x === -b.x && a.y === -b.y) {
    x = step.cell.x + a.x * (0.5 - t);
    y = step.cell.y + a.y * (0.5 - t);
    angle = Math.atan2(b.y, b.x);
  } else {
    var cx = step.cell.x + (a.x + b.x) / 2, cy = step.cell.y + (a.y + b.y) / 2;
    var start = Math.atan2(-b.y, -b.x), end = Math.atan2(-a.y, -a.x);
    var turn = end - start;
    if (turn > Math.PI) turn -= Math.PI * 2;
    if (turn < -Math.PI) turn += Math.PI * 2;
    var at = start + turn * t;
    x = cx + Math.cos(at) / 2;
    y = cy + Math.sin(at) / 2;
    angle = at + (turn > 0 ? Math.PI / 2 : -Math.PI / 2);
  }
  return { x: x, y: y, angle: angle, step: step, index: index };
};

JJ.Traffic.prototype.occupied = function (cell) {
  var self = this;
  return this.trains.some(function (train) {
    if (train.state === 'gone') return false;
    return train.path.some(function (step, i) {
      if (step.cell !== cell) return false;
      return train.travel > i - 0.05 && train.travel - (train.cars.length - 1) * JJ.config.carGap - 0.3 < i + 1;
    });
  });
};

JJ.Traffic.prototype.toggle = function (cell) {
  if (!cell || cell.pick === undefined) return false;
  if (this.occupied(cell)) {
    this.emit('blocked', { cell: cell });
    return false;
  }
  cell.pick = (cell.pick + 1) % cell.routes[cell.from].length;
  cell.turned = 0;
  this.emit('toggle', { cell: cell });
  return true;
};

JJ.Traffic.prototype.hold = function (train) {
  if (train.state !== 'run') return false;
  if (train.held > 0) train.held = 0;
  else if (train.travel > 0.8) train.held = JJ.config.holdTime;
  else return false;
  this.emit(train.held ? 'hold' : 'go', { train: train });
  return true;
};

JJ.Traffic.prototype.lose = function () {
  if (this.over) return;
  this.combo = 0;
  this.hearts--;
  if (this.hearts <= 0) {
    this.hearts = 0;
    this.over = 'lose';
    this.emit('lose', {});
  }
};

JJ.Traffic.prototype.arrive = function (train, cell) {
  train.state = 'enter';
  if (this.over) return;
  if (cell.station === train.color) {
    this.combo++;
    this.delivered++;
    var kind = JJ.config.trains[train.kind];
    var points = kind.points * Math.min(this.combo, JJ.config.comboMax);
    this.score += points;
    this.emit('deliver', { train: train, cell: cell, points: points, combo: this.combo });
    if (this.endless) {
      if (this.delivered % JJ.config.endless.heartEvery === 0 && this.hearts < JJ.config.hearts) {
        this.hearts++;
        this.emit('heart', { cell: cell });
      }
    } else if (this.delivered >= this.level.goal) {
      this.over = 'win';
      this.emit('win', {});
    }
  } else {
    this.emit('wrong', { train: train, cell: cell });
    this.lose();
  }
};

JJ.Traffic.prototype.queueSpeed = function (train) {
  var head = this.place(train, Math.min(train.travel, train.path.length - 0.001));
  var limit = Infinity;
  if (!head) return limit;
  var dx = Math.cos(head.angle), dy = Math.sin(head.angle);
  this.trains.forEach(function (other) {
    if (other === train || other.state !== 'run') return;
    var tail = this.place(other, other.travel - (other.cars.length - 1) * JJ.config.carGap);
    if (!tail) return;
    var x = tail.x - head.x, y = tail.y - head.y, far = Math.hypot(x, y);
    if (far > 1 || x * dx + y * dy < far * 0.7) return;
    if (Math.cos(tail.angle - head.angle) < 0.3) return;
    limit = Math.min(limit, far < 0.75 ? other.now * 0.8 : other.now);
  }, this);
  return limit;
};

JJ.Traffic.prototype.advance = function (train, dt) {
  var top = train.speed;
  if (train.held > 0) {
    train.held -= dt;
    top = 0;
    if (train.held <= 0) {
      train.held = 0;
      this.emit('go', { train: train });
    }
  }
  top = Math.min(top, this.queueSpeed(train));
  var rate = top > train.now ? 2.2 : 5.5;
  if (train.now < top) train.now = Math.min(top, train.now + rate * dt);
  else train.now = Math.max(top, train.now - rate * dt);
  train.travel += train.now * dt;
  var step = train.path[train.path.length - 1];
  if (train.travel >= train.path.length && step.to) {
    var cell = this.net.next(step.cell, step.to), from = JJ.sides[step.to].back;
    var to = cell.station ? null : this.net.exit(cell, from);
    train.path.push({ cell: cell, from: from, to: to });
    if (cell.pick !== undefined && cell.from === from) this.emit('pass', { train: train, cell: cell });
  }
  step = train.path[train.path.length - 1];
  if (train.hidden && train.travel > JJ.config.revealAfter) {
    train.hidden = false;
    this.emit('reveal', { train: train });
  }
  for (var i = 0; i < train.cars.length; i++) {
    var spot = this.place(train, train.travel - i * JJ.config.carGap);
    if (spot && spot.step.cell.painter && train.travel - i * JJ.config.carGap - spot.index > 0.5 && train.painted !== i + spot.step.cell.key) {
      train.painted = i + spot.step.cell.key;
      train.tints[i] = JJ.mix(train.tints[i], spot.step.cell.painter);
      if (i === 0) {
        train.color = train.tints[0];
        train.hidden = false;
        this.emit('paint', { train: train, cell: spot.step.cell });
      }
    }
  }
  if (train.state === 'run' && step.cell.station && train.travel >= train.path.length - 0.5) this.arrive(train, step.cell);
  if (train.state === 'enter' && train.travel - train.length > train.path.length - 0.3) train.state = 'gone';
};

JJ.Traffic.prototype.bodies = function (train) {
  var list = [];
  for (var i = 0; i < train.cars.length; i++) {
    var d = train.travel - i * JJ.config.carGap;
    var spot = this.place(train, Math.min(d, train.path.length - 0.001));
    if (!spot || (spot.step.cell.station && d - spot.index > 0.25) || spot.index === 0) continue;
    list.push(spot);
  }
  return list;
};

JJ.Traffic.prototype.crashes = function () {
  var near = JJ.config.crashDistance;
  var active = this.trains.filter(function (t) { return t.state === 'run' || t.state === 'enter'; });
  var bodies = active.map(this.bodies, this);
  for (var a = 0; a < active.length; a++) {
    for (var b = a + 1; b < active.length; b++) {
      for (var i = 0; i < bodies[a].length; i++) {
        for (var j = 0; j < bodies[b].length; j++) {
          var p = bodies[a][i], q = bodies[b][j];
          if (Math.hypot(p.x - q.x, p.y - q.y) < near) {
            active[a].state = active[b].state = 'gone';
            this.emit('crash', { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, trains: [active[a], active[b]], bodies: bodies[a].concat(bodies[b]) });
            this.lose();
            return;
          }
        }
      }
    }
  }
};

JJ.Traffic.prototype.update = function (dt) {
  this.time += dt;
  this.net.switches.forEach(function (cell) { cell.turned = Math.min(1, cell.turned + dt * 6); });
  if (!this.over) {
    this.wait -= dt;
    if (this.wait <= 0) {
      var next = JJ.config.trains[this.queue[0].kind];
      if (this.spawn()) this.wait = this.gap() * (next.wait || 1) * (0.88 + this.random() * 0.24);
      else this.wait = 0.2;
    }
  }
  this.trains.forEach(function (train) { this.advance(train, dt); }, this);
  if (!this.over) this.crashes();
  this.trains = this.trains.filter(function (train) { return train.state !== 'gone'; });
  var events = this.events;
  this.events = [];
  return events;
};
