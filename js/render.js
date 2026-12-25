JJ.Renderer = function (ctx, effects) {
  this.ctx = ctx;
  this.effects = effects;
  this.tilt = 0.875;
  this.flash = {};
  this.puffs = {};
};

JJ.Renderer.turn = { e: 's', s: 'e', w: 'n', n: 'w' };

JJ.Renderer.prototype.layout = function (view) {
  this.view = view;
  this.tall = view.portrait;
  this.size = 100;
  var columns = JJ.config.board.columns, rows = JJ.config.board.rows;
  var w = this.tall ? rows : columns, h = this.tall ? columns : rows;
  this.size = Math.min(view.width / (w + 0.15), (view.height - (this.tall ? 250 : 110)) / (h * this.tilt + 0.05), 112);
  this.left = (view.width - w * this.size) / 2 + this.size / 2;
  this.top = (this.tall ? 212 + (view.height - 262 - h * this.size * this.tilt) / 2 : 105) + this.size * this.tilt / 2;
  if (this.net) this.decorate();
};

JJ.Renderer.prototype.start = function (level, seed) {
  this.level = level;
  this.seed = seed;
  this.net = new JJ.Network(level);
  this.theme = JJ.config.lines[level.line].id;
  this.puffs = {};
  this.decorate();
};

JJ.Renderer.prototype.spot = function (x, y) {
  if (this.tall) { var t = x; x = y; y = t; }
  return { x: this.left + x * this.size, y: this.top + y * this.size * this.tilt };
};

JJ.Renderer.prototype.side = function (side) {
  return this.tall ? JJ.Renderer.turn[side] : side;
};

JJ.Renderer.prototype.decorate = function () {
  var random = JJ.art.random(this.seed * 31 + 7), list = [], view = this.view, tall = this.tall, net = this.net, self = this;
  var w = tall ? net.height : net.width, h = tall ? net.width : net.height;
  function track(x, y) { return !!net.cells[tall ? y + ',' + x : x + ',' + y]; }
  var sideCells = Math.ceil((view.left + this.left) / this.size), topCells = Math.ceil((view.top + this.top) / this.size / this.tilt);
  var low = { maple: [4, 5], blossom: [4, 5], canyon: [5, 1], frost: [5, 4], midnight: [4, 5] }[this.theme];
  var bag = [];
  for (var y = -topCells; y < h + topCells; y++) {
    for (var x = -sideCells; x < w + sideCells; x++) {
      if (track(x, y)) continue;
      var inside = x >= 0 && y >= 0 && x < w && y < h;
      if (y < 0 && y >= -1.5 && x > 1 && x < w - 2 && !tall) continue;
      if (random() > (inside ? 0.52 : 0.58)) continue;
      var kind, open = !track(x, y - 1) && !track(x + 1, y - 1);
      if (open) {
        if (!bag.length) bag = [1, 2, 3, 1, 2, 4, 1, 2, 5];
        kind = bag.splice(Math.floor(random() * bag.length), 1)[0];
      } else kind = low[random() < 0.5 ? 0 : 1];
      list.push({ image: 'decor-' + this.theme + kind, x: this.left + (x + (random() - 0.5) * (open ? 0.5 : 0.2)) * this.size, y: this.top + (y + (random() - 0.5) * (open ? 0.3 : 0.14)) * this.size * this.tilt, scale: (open ? 0.78 : 0.64) + random() * (open ? 0.26 : 0.1) });
    }
  }
  this.decor = list.sort(function (a, b) { return a.y - b.y; });
};

JJ.Renderer.prototype.sprite = function (image, x, y, offset, scale) {
  var k = this.size / 160 * (scale || 1);
  var w = image.width * k, h = image.height * k;
  this.ctx.drawImage(image, x - w / 2, y - h / 2 - offset * k, w, h);
};

JJ.Renderer.prototype.trackName = function (from, to) {
  from = this.side(from);
  to = this.side(to);
  if (JJ.sides[from].back === to) return from === 'e' || from === 'w' ? 'track-h' : 'track-v';
  var vertical = from === 'n' || from === 's' ? from : to;
  return 'track-' + vertical + (vertical === from ? to : from);
};

JJ.Renderer.prototype.tile = function (name, x, y) {
  var w = this.size + 0.6, h = this.size * this.tilt + 0.6;
  this.ctx.drawImage(JJ.art.images[name], x - w / 2, y - h / 2, w, h);
};

JJ.Renderer.prototype.ground = function () {
  var v = this.view, img = JJ.art.images['ground-' + this.theme + '-' + (this.tall ? 'p' : 'l')];
  var w = v.width + v.left * 2, h = v.height + v.top * 2;
  var k = Math.max(w / img.width, h / img.height);
  this.ctx.drawImage(img, v.width / 2 - img.width * k / 2, v.height / 2 - img.height * k / 2, img.width * k, img.height * k);
};

JJ.Renderer.prototype.tracks = function (net) {
  var self = this, ctx = this.ctx;
  Object.keys(net.cells).forEach(function (key) {
    var cell = net.cells[key], p = self.spot(cell.x, cell.y);
    if (cell.pick !== undefined) return;
    if (cell.tunnel) return self.tile(self.trackName(cell.tunnel, JJ.sides[cell.tunnel].back), p.x, p.y);
    if (cell.station) return self.tile(self.trackName(cell.ends, JJ.sides[cell.ends].back), p.x, p.y);
    Object.keys(cell.routes).forEach(function (from) {
      self.tile(self.trackName(from, cell.routes[from][0]), p.x, p.y);
    });
  });
  net.switches.forEach(function (cell) {
    var p = self.spot(cell.x, cell.y), outs = cell.routes[cell.from];
    var hot = cell === self.hot, pop = 1 + Math.sin(cell.turned * Math.PI) * 0.09;
    self.sprite(JJ.art.images[hot ? 'switch-hot' : 'switch'], p.x, p.y, 0, pop * 1.02);
    outs.forEach(function (to, i) {
      if (i === cell.pick) return;
      ctx.globalAlpha = 0.34;
      self.tile(self.trackName(cell.from, to), p.x, p.y);
      ctx.globalAlpha = 1;
    });
    self.tile(self.trackName(cell.from, outs[cell.pick]), p.x, p.y);
  });
};

JJ.Renderer.prototype.arrows = function (net, time) {
  var self = this, ctx = this.ctx;
  net.switches.forEach(function (cell, index) {
    var p = self.spot(cell.x, cell.y), outs = cell.routes[cell.from];
    var now = heading(outs[cell.pick]), old = heading(outs[(cell.pick + outs.length - 1) % outs.length]);
    var swing = now - old;
    if (swing > Math.PI) swing -= Math.PI * 2;
    if (swing < -Math.PI) swing += Math.PI * 2;
    var angle = now - swing * (1 - ease(cell.turned)), beat = Math.sin(time * 5) * 0.03;
    var r = self.size * (0.4 + beat), s = self.size * 0.2;
    ctx.save();
    ctx.translate(p.x + Math.cos(angle) * r, p.y + Math.sin(angle) * r * self.tilt);
    ctx.scale(1, self.tilt);
    ctx.rotate(angle);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.62, -s * 0.95);
    ctx.lineTo(s * 0.85, 0);
    ctx.lineTo(-s * 0.62, s * 0.95);
    ctx.lineTo(-s * 0.2, 0);
    ctx.closePath();
    ctx.lineWidth = s * 0.62;
    ctx.strokeStyle = '#26242b';
    ctx.stroke();
    ctx.lineWidth = s * 0.2;
    ctx.strokeStyle = '#fff3dc';
    ctx.stroke();
    ctx.fillStyle = '#ffb31f';
    ctx.fill();
    ctx.restore();
    if (self.keys && index < 9) {
      ctx.font = Math.round(self.size * 0.26) + 'px Righteous';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 7;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#26242b';
      ctx.strokeText(index + 1, p.x, p.y);
      ctx.fillStyle = '#fff';
      ctx.fillText(index + 1, p.x, p.y);
    }
  });
  function heading(side) {
    var d = JJ.sides[self.side(side)];
    return Math.atan2(d.y, d.x);
  }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
};

JJ.Renderer.prototype.carImage = function (car, color, angle) {
  var frame = Math.round(angle / (Math.PI * 2) * 32);
  frame = ((frame % 32) + 32) % 32;
  return { image: JJ.art.tint('train-' + car, color), frame: frame };
};

JJ.Renderer.prototype.car = function (car, color, x, y, angle, scale) {
  var f = this.carImage(car, color, angle), k = this.size / 160 * (scale || 1.12);
  this.ctx.drawImage(f.image, (f.frame % 8) * 200, Math.floor(f.frame / 8) * 200, 200, 200, x - 100 * k, y - 116.8 * k, 200 * k, 200 * k);
};

JJ.Renderer.prototype.trainCars = function (traffic, train) {
  var list = [], self = this;
  train.cars.forEach(function (car, i) {
    var at = traffic.place(train, train.travel - i * JJ.config.carGap);
    if (!at) return;
    var p = self.spot(at.x, at.y);
    list.push({ x: p.x, y: p.y, angle: self.tall ? Math.PI / 2 - at.angle : at.angle, car: car, color: train.hidden ? 'none' : train.tints[i], first: i === 0, under: (at.step.cell.station && at.step.to === null) || at.index === 0 });
  });
  return list;
};

JJ.Renderer.prototype.draw = function (traffic, dt) {
  var self = this, ctx = this.ctx, net = traffic.net, fx = this.effects, images = JJ.art.images, size = this.size, time = fx.time;
  ctx.save();
  if (fx.shake > 0) ctx.translate(Math.sin(time * 71) * fx.shake * 9, Math.cos(time * 83) * fx.shake * 7);
  this.ground();
  this.tracks(net);
  var items = this.decor.map(function (d) {
    return { y: d.y, draw: function () { self.sprite(images[d.image], d.x, d.y, 58.8, d.scale); } };
  });
  net.tunnels.forEach(function (cell) {
    var p = self.spot(cell.x, cell.y);
    items.push({ y: p.y + size * 0.34, draw: function () { self.sprite(images['tunnel-' + self.side(cell.tunnel)], p.x, p.y, 16.8, 1); } });
  });
  net.stations.forEach(function (cell) {
    var p = self.spot(cell.x, cell.y), glow = self.flash[cell.key] || 0;
    self.flash[cell.key] = Math.max(0, glow - dt * 2.4);
    items.push({ y: p.y + size * 0.34, draw: function () { self.sprite(JJ.art.tint('station-' + self.side(cell.ends), cell.station), p.x, p.y, 16.8, 1.04 + Math.sin(glow * Math.PI) * 0.1); } });
  });
  net.painters.forEach(function (cell) {
    var p = self.spot(cell.x, cell.y), side = self.side(Object.keys(cell.routes)[0]);
    var glow = self.flash[cell.key] || 0;
    self.flash[cell.key] = Math.max(0, glow - dt * 2.4);
    items.push({ y: p.y + size * 0.3, draw: function () { self.sprite(JJ.art.tint('painter-' + (side === 'e' || side === 'w' ? 'h' : 'v'), cell.painter), p.x, p.y, 16.8, 1.06 + Math.sin(glow * Math.PI) * 0.12); } });
  });
  var heads = [];
  traffic.trains.forEach(function (train) {
    var cars = self.trainCars(traffic, train);
    cars.forEach(function (c) {
      items.push({ y: c.y, draw: function () { self.car(c.car, c.color, c.x, c.y, c.angle); } });
      if (c.first && !c.under) heads.push({ train: train, x: c.x, y: c.y });
      if (c.first && !c.under && c.car === 'steam' && train.now > 0.1) {
        self.puffs[train.id] = (self.puffs[train.id] || 0) + dt * train.now;
        if (self.puffs[train.id] > 0.24) {
          self.puffs[train.id] = 0;
          fx.puff(c.x + Math.cos(c.angle) * size * 0.26, c.y - size * 0.3 + Math.sin(c.angle) * size * 0.22, size * 0.1);
        }
      }
    });
  });
  items.sort(function (a, b) { return a.y - b.y; });
  items.forEach(function (item) { item.draw(); });
  this.arrows(net, time);
  net.stations.forEach(function (cell, i) {
    var p = self.spot(cell.x, cell.y);
    self.badge(cell.station, p.x, p.y - size * 0.3 + Math.sin(time * 2.4 + i) * 2.5, size * 0.44);
  });
  net.painters.forEach(function (cell) {
    var p = self.spot(cell.x, cell.y);
    self.brush(p.x, p.y - size * 0.62, cell.painter);
  });
  heads.forEach(function (h) {
    var y = h.y - size * 0.6;
    self.badge(h.train.hidden ? 'hidden' : h.train.color, h.x, y, size * 0.36);
    if (h.train.held > 0) {
      ctx.lineWidth = size * 0.075;
      ctx.strokeStyle = 'rgba(38,36,43,.75)';
      ctx.beginPath();
      ctx.arc(h.x, y, size * 0.235, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ff5b45';
      ctx.beginPath();
      ctx.arc(h.x, y, size * 0.235, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * h.train.held / JJ.config.holdTime);
      ctx.stroke();
    }
  });
  if (!traffic.over && traffic.wait < 1.7) this.warning(traffic, time);
  fx.draw(ctx);
  ctx.restore();
};

JJ.Renderer.prototype.badge = function (color, x, y, size) {
  this.ctx.drawImage(JJ.art.badge(color), x - size / 2, y - size / 2, size, size);
};

JJ.Renderer.prototype.brush = function (x, y, color) {
  var ctx = this.ctx, s = this.size * 0.17;
  ctx.fillStyle = JJ.config.colors[color].paint;
  ctx.strokeStyle = '#26242b';
  ctx.lineWidth = s * 0.62;
  ctx.beginPath();
  ctx.arc(x, y, s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fill();
  ctx.lineWidth = s * 0.34;
  ctx.strokeStyle = '#fff8e8';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.5, y);
  ctx.lineTo(x + s * 0.5, y);
  ctx.moveTo(x, y - s * 0.5);
  ctx.lineTo(x, y + s * 0.5);
  ctx.stroke();
};

JJ.Renderer.prototype.warning = function (traffic, time) {
  var next = traffic.queue[0], p = this.spot(next.tunnel.x, next.tunnel.y), ctx = this.ctx, size = this.size;
  var pulse = 1 + Math.sin(time * 9) * 0.07, x = p.x, y = Math.max(p.y - size * 0.34, 120);
  ctx.fillStyle = '#26242b';
  ctx.beginPath();
  ctx.arc(x, y, size * 0.34 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = size * 0.06;
  ctx.strokeStyle = '#ffb31f';
  ctx.beginPath();
  ctx.arc(x, y, size * 0.3 * pulse, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - Math.max(0, traffic.wait) / 1.7));
  ctx.stroke();
  this.badge(next.kind === 'mystery' ? 'hidden' : next.color, x, y, size * 0.44 * pulse);
};

JJ.Renderer.prototype.pick = function (traffic, x, y) {
  var self = this, size = this.size, best = null, near = size * 0.72;
  traffic.net.switches.forEach(function (cell) {
    var p = self.spot(cell.x, cell.y), d = Math.hypot(p.x - x, (p.y - y) / self.tilt);
    if (d < near) { near = d; best = { cell: cell }; }
  });
  var close = Math.min(near, size * 0.62);
  traffic.trains.forEach(function (train) {
    if (train.state !== 'run') return;
    self.trainCars(traffic, train).forEach(function (c) {
      if (c.under) return;
      var d = Math.min(Math.hypot(c.x - x, c.y - size * 0.1 - y), c.first ? Math.hypot(c.x - x, c.y - size * 0.6 - y) + size * 0.1 : 999);
      if (d < close) { close = d; best = { train: train }; }
    });
  });
  return best;
};
