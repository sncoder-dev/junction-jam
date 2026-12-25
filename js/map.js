JJ.LineMap = function (ctx, effects) {
  this.ctx = ctx;
  this.effects = effects;
  this.length = 1250;
  this.scroll = 0;
  this.glide = 0;
  this.target = null;
  this.train = { at: 0, to: 0, speed: 0 };
  this.grounds = {};
  this.shapes = [
    [[0.06, 0], [0.17, 0], [0.3, -0.62], [0.42, -0.62], [0.57, 0.08], [0.7, 0.62], [0.82, 0.62], [0.95, 0]],
    [[0.06, 0], [0.17, 0.62], [0.3, 0.62], [0.42, 0], [0.55, 0], [0.68, -0.62], [0.82, -0.62], [0.95, 0]]
  ];
};

JJ.LineMap.prototype.layout = function (view) {
  this.view = view;
  this.tall = view.portrait;
  this.middle = this.tall ? 360 : 392;
  this.reach = this.tall ? 225 : 210;
  this.size = this.tall ? view.height : view.width;
  this.before = this.tall ? view.top : view.left;
  this.grounds = {};
  this.build();
};

JJ.LineMap.prototype.build = function () {
  var self = this, points = [];
  this.stops = JJ.config.levels.map(function (level, i) {
    var shape = self.shapes[level.line % self.shapes.length], inLine = JJ.config.levels.slice(0, i).filter(function (l) { return l.line === level.line; }).length;
    var at = shape[inLine % shape.length];
    return { a: (level.line + at[0]) * self.length, c: at[1] * self.reach, line: level.line, index: i };
  });
  this.stops.forEach(function (stop, i) {
    if (i) {
      var prev = self.stops[i - 1], da = stop.a - prev.a, dc = stop.c - prev.c;
      var flat = Math.max(0, da - Math.abs(dc)) / 2;
      if (dc) {
        points.push({ a: prev.a + flat, c: prev.c, line: prev.line });
        points.push({ a: stop.a - flat, c: stop.c, line: prev.line });
      }
    }
    points.push({ a: stop.a, c: stop.c, line: stop.line, stop: i });
  });
  var total = 0;
  points.forEach(function (p, i) {
    if (i) total += Math.hypot(p.a - points[i - 1].a, p.c - points[i - 1].c);
    p.run = total;
    if (p.stop !== undefined) self.stops[p.stop].run = total;
  });
  this.points = points;
  this.decor = [];
  JJ.config.lines.forEach(function (line, index) {
    var random = JJ.art.random(index * 97 + 5), kinds = [1, 2, 3, 1, 5, 2, 4, 1, 2, 5, 3, 1, 2, 4, 5, 1, 3, 2, 1, 5, 2, 4], placed = [];
    for (var k = 0, tries = 0; k < kinds.length && tries < 900; tries++) {
      var a = (index + random()) * self.length, c = (random() * 2 - 1) * (self.tall ? 345 : 340);
      if (self.clear(a, c) < 96 || placed.some(function (p) { return Math.hypot(p.a - a, p.c - c) < 108; })) continue;
      placed.push({ a: a, c: c, image: 'decor-' + line.id + kinds[k++], scale: 0.62 + random() * 0.2 });
    }
    self.decor = self.decor.concat(placed);
  });
  this.decor.sort(function (p, q) { return self.tall ? p.a - q.a : p.c - q.c; });
};

JJ.LineMap.prototype.clear = function (a, c) {
  var best = 9999;
  for (var i = 1; i < this.points.length; i++) {
    var p = this.points[i - 1], q = this.points[i];
    if (q.a < a - 300 || p.a > a + 300) continue;
    var dx = q.a - p.a, dy = q.c - p.c, t = Math.max(0, Math.min(1, ((a - p.a) * dx + (c - p.c) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(p.a + dx * t - a, p.c + dy * t - c));
  }
  this.stops.forEach(function (s) { best = Math.min(best, Math.hypot(s.a - a, s.c - c) - 14); });
  return best;
};

JJ.LineMap.prototype.limit = function (value) {
  var last = JJ.config.lines.length * this.length - this.size;
  return Math.max(0, Math.min(last, value));
};

JJ.LineMap.prototype.show = function (index) {
  var stop = this.stops[index];
  this.scroll = this.limit(stop.a - this.size / 2);
  this.target = null;
  this.glide = 0;
  this.train.at = this.train.to = stop.run;
};

JJ.LineMap.prototype.go = function (index) {
  var stop = this.stops[index];
  this.train.to = stop.run;
  this.target = this.limit(stop.a - this.size / 2);
};

JJ.LineMap.prototype.jump = function (step) {
  var line = Math.round((this.target === null ? this.scroll : this.target) / this.length) + step;
  line = Math.max(0, Math.min(JJ.config.lines.length - 1, line));
  this.target = this.limit(line * this.length);
};

JJ.LineMap.prototype.arrived = function () { return Math.abs(this.train.at - this.train.to) < 1; };

JJ.LineMap.prototype.drag = function (delta) {
  this.target = null;
  this.scroll = this.limit(this.scroll - delta);
};

JJ.LineMap.prototype.point = function (a, c) {
  var along = a - this.scroll;
  return this.tall ? { x: this.middle + c, y: along } : { x: along, y: this.middle + c };
};

JJ.LineMap.prototype.along = function (run) {
  for (var i = 1; i < this.points.length; i++) {
    var p = this.points[i - 1], q = this.points[i];
    if (run <= q.run || i === this.points.length - 1) {
      var t = q.run === p.run ? 0 : (run - p.run) / (q.run - p.run);
      return { a: p.a + (q.a - p.a) * t, c: p.c + (q.c - p.c) * t, angle: Math.atan2(q.c - p.c, q.a - p.a) };
    }
  }
};

JJ.LineMap.prototype.ground = function (index) {
  if (this.grounds[index]) return this.grounds[index];
  var fade = index ? 260 : 0, before = index ? 130 : this.before + 4;
  var after = index === JJ.config.lines.length - 1 ? this.before + 4 : 130;
  var long = Math.ceil(this.length + before + after), cross = Math.ceil(this.tall ? this.view.width + this.view.left * 2 : this.view.height + this.view.top * 2);
  var canvas = document.createElement('canvas');
  canvas.width = this.tall ? cross : long;
  canvas.height = this.tall ? long : cross;
  var ctx = canvas.getContext('2d'), img = JJ.art.images['ground-' + JJ.config.lines[index].id + '-' + (this.tall ? 'p' : 'l')];
  var k = Math.max(canvas.width / img.width, canvas.height / img.height);
  ctx.drawImage(img, (canvas.width - img.width * k) / 2, (canvas.height - img.height * k) / 2, img.width * k, img.height * k);
  if (fade) {
    var g = this.tall ? ctx.createLinearGradient(0, 0, 0, fade) : ctx.createLinearGradient(0, 0, fade, 0);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = g;
    if (this.tall) ctx.fillRect(0, 0, canvas.width, fade);
    else ctx.fillRect(0, 0, fade, canvas.height);
  }
  this.grounds[index] = { canvas: canvas, start: index * this.length - before, end: (index + 1) * this.length + after };
  return this.grounds[index];
};

JJ.LineMap.prototype.path = function (from, to, shift) {
  var ctx = this.ctx, pts = this.points, self = this;
  function at(p) {
    var q = self.point(p.a, p.c);
    q.y += shift || 0;
    return q;
  }
  ctx.beginPath();
  var p = at(pts[from]);
  ctx.moveTo(p.x, p.y);
  for (var i = from + 1; i < to; i++) {
    var q = at(pts[i]), r = at(pts[i + 1]);
    ctx.arcTo(q.x, q.y, r.x, r.y, 34);
  }
  p = at(pts[to]);
  ctx.lineTo(p.x, p.y);
};

JJ.LineMap.prototype.update = function (dt) {
  if (this.target !== null) {
    this.scroll += (this.target - this.scroll) * Math.min(1, dt * 7);
    if (Math.abs(this.target - this.scroll) < 0.5) this.target = null;
  } else if (this.glide) {
    this.scroll = this.limit(this.scroll - this.glide * dt);
    this.glide *= Math.pow(0.04, dt);
    if (Math.abs(this.glide) < 8) this.glide = 0;
  }
  var train = this.train, gap = train.to - train.at, speed = Math.max(420, Math.abs(gap) * 2.6);
  var step = Math.min(Math.abs(gap), speed * dt);
  train.at += Math.sign(gap) * step;
  if (step > 0.5) train.back = gap < 0;
};

JJ.LineMap.prototype.draw = function (renderer, current) {
  var self = this, ctx = this.ctx, view = this.view, images = JJ.art.images, time = this.effects.time;
  var low = this.scroll - this.before - 220, high = this.scroll + this.size + this.before + 220;
  JJ.config.lines.forEach(function (line, i) {
    if ((i + 1) * self.length + 200 < low || i * self.length - 200 > high) return;
    var g = self.ground(i), p = self.point(g.start, 0);
    if (self.tall) ctx.drawImage(g.canvas, -view.left, p.y);
    else ctx.drawImage(g.canvas, p.x, -view.top);
  });
  var last = this.points.length - 1;
  this.path(0, last, 7);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.lineWidth = 34;
  ctx.strokeStyle = 'rgba(38,36,43,.28)';
  ctx.stroke();
  this.path(0, last);
  ctx.lineWidth = 32;
  ctx.strokeStyle = '#fff8e8';
  ctx.stroke();
  JJ.config.lines.forEach(function (line, i) {
    var from = -1, to = -1;
    self.points.forEach(function (p, k) {
      if (p.line === i) { if (from < 0) from = k; to = k; }
    });
    if (from < 0 || self.points[to].a < low - 400 || self.points[from].a > high + 400) return;
    self.path(from, Math.min(last, to + 1));
    ctx.lineWidth = 19;
    ctx.strokeStyle = line.color;
    ctx.stroke();
  });
  this.decor.forEach(function (d) {
    if (d.a < low || d.a > high) return;
    var p = self.point(d.a, d.c), img = images[d.image], k = d.scale;
    ctx.drawImage(img, p.x - img.width * k / 2, p.y - img.height * k / 2 - 58.8 * k, img.width * k, img.height * k);
  });
  var speed = Math.abs(this.train.to - this.train.at) > 1;
  [0, 1].forEach(function (i) {
    var back = self.train.back ? 1 : -1;
    var at = self.along(Math.max(0, self.train.at - 70 + (i ? back * 54 : 0)));
    var p = self.point(at.a, at.c), angle = at.angle + (self.train.back ? Math.PI : 0);
    if (self.tall) angle = Math.PI / 2 - angle;
    renderer.car(i ? 'coach' : 'steam', 'blue', p.x, p.y + 4, angle, 104 / renderer.size);
    if (!i && Math.random() < (speed ? 0.3 : 0.05)) self.effects.puff(p.x + Math.cos(angle) * 24, p.y - 34, 9);
  });
  this.stops.forEach(function (stop) {
    if (stop.a < low || stop.a > high) return;
    var p = self.point(stop.a, stop.c), open = JJ.storage.open(stop.index), now = stop.index === current;
    var size = now ? 78 + Math.sin(time * 4) * 4 : 66;
    if (now) {
      ctx.globalAlpha = 0.5 - (time % 1.4) / 1.4 * 0.5;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 36 + (time % 1.4) * 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.drawImage(images[open ? (now ? 'stop-now' : 'stop') : 'stop-locked'], p.x - size / 2, p.y - size / 2, size, size);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (open) {
      ctx.font = '26px Righteous';
      ctx.fillStyle = '#26242b';
      ctx.fillText(stop.index + 1, p.x, p.y + 1);
    } else ctx.drawImage(images.padlock, p.x - 13, p.y - 16, 26, 31);
    var above = p.y - 54;
    ctx.font = '700 23px "Barlow Condensed"';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#26242b';
    ctx.globalAlpha = open ? 1 : 0.72;
    ctx.strokeText(JJ.config.levels[stop.index].name, p.x, above);
    ctx.fillStyle = open ? '#fff8e8' : '#d9d3c8';
    ctx.fillText(JJ.config.levels[stop.index].name, p.x, above);
    ctx.globalAlpha = 1;
    var stars = JJ.storage.stars(stop.index);
    if (stars) for (var i = 0; i < 3; i++) ctx.drawImage(images[i < stars ? 'star' : 'star-empty'], p.x - 41 + i * 27, p.y + (i === 1 ? 35 : 31), 28, 28);
  });
};

JJ.LineMap.prototype.pick = function (x, y) {
  var self = this, best = -1, near = 62;
  this.stops.forEach(function (stop) {
    var p = self.point(stop.a, stop.c), d = Math.hypot(p.x - x, p.y - y);
    if (d < near) { near = d; best = stop.index; }
  });
  return best;
};

JJ.LineMap.prototype.line = function () {
  return Math.max(0, Math.min(JJ.config.lines.length - 1, Math.floor((this.scroll + this.size / 2) / this.length)));
};
