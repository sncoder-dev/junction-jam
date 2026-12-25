JJ.Effects = function () {
  this.parts = [];
  this.rings = [];
  this.texts = [];
  this.shake = 0;
  this.time = 0;
};

JJ.Effects.prototype.puff = function (x, y, size, color) {
  this.parts.push({ kind: 'puff', x: x, y: y, vx: (Math.random() - 0.5) * 14, vy: -26 - Math.random() * 16, life: 0, span: 0.9 + Math.random() * 0.4, size: size, color: color || '#fffaf0' });
};

JJ.Effects.prototype.burst = function (x, y, colors, count, speed, size) {
  for (var i = 0; i < count; i++) {
    var a = Math.random() * Math.PI * 2, v = speed * (0.35 + Math.random() * 0.65);
    this.parts.push({ kind: i % 3 ? 'bit' : 'dot', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - speed * 0.45, g: 520, spin: Math.random() * 6, turn: (Math.random() - 0.5) * 14, life: 0, span: 0.6 + Math.random() * 0.5, size: size * (0.5 + Math.random() * 0.7), color: colors[i % colors.length] });
  }
};

JJ.Effects.prototype.ring = function (x, y, color, radius, width) {
  this.rings.push({ x: x, y: y, color: color, radius: radius, width: width || 8, life: 0, span: 0.45 });
};

JJ.Effects.prototype.text = function (x, y, value, color, size) {
  this.texts.push({ x: x, y: y, value: value, color: color, size: size, life: 0, span: 1.1 });
};

JJ.Effects.prototype.update = function (dt) {
  this.time += dt;
  this.shake = Math.max(0, this.shake - dt * 2.6);
  function alive(p) { p.life += dt; return p.life < p.span; }
  this.parts = this.parts.filter(alive);
  this.rings = this.rings.filter(alive);
  this.texts = this.texts.filter(alive);
  this.parts.forEach(function (p) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.g) p.vy += p.g * dt;
    if (p.turn) p.spin += p.turn * dt;
  });
};

JJ.Effects.prototype.draw = function (ctx) {
  this.rings.forEach(function (r) {
    var t = r.life / r.span, k = 1 - Math.pow(1 - t, 3);
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = r.width * (1 - t * 0.7);
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.radius * k, r.radius * k * 0.875, 0, 0, Math.PI * 2);
    ctx.stroke();
  });
  this.parts.forEach(function (p) {
    var t = p.life / p.span;
    ctx.fillStyle = p.color;
    if (p.kind === 'puff') {
      ctx.globalAlpha = 0.75 * (1 - t);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.5 + t * 1.1), 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.globalAlpha = Math.min(1, (1 - t) * 2.5);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.spin);
    if (p.kind === 'bit') ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
    else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  this.texts.forEach(function (x) {
    var t = x.life / x.span, pop = t < 0.15 ? 0.6 + t / 0.15 * 0.5 : Math.max(1, 1.1 - (t - 0.15));
    ctx.globalAlpha = Math.min(1, (1 - t) * 3);
    ctx.save();
    ctx.translate(x.x, x.y - 46 * t);
    ctx.scale(pop, pop);
    ctx.font = x.size + 'px Righteous';
    ctx.lineWidth = x.size * 0.3;
    ctx.strokeStyle = '#26242b';
    ctx.strokeText(x.value, 0, 0);
    ctx.fillStyle = x.color;
    ctx.fillText(x.value, 0, 0);
    ctx.restore();
  });
  ctx.globalAlpha = 1;
};
