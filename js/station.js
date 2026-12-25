JJ.StationScene = function (ctx, effects) {
  this.ctx = ctx;
  this.effects = effects;
  this.trips = [
    { color: 'red', cars: ['steam', 'coach', 'coach'] },
    { color: 'blue', cars: ['bullet', 'coach', 'coach'] },
    { color: 'yellow', cars: ['steam', 'cargo', 'cargo'] },
    { color: 'green', cars: ['steam', 'coach', 'cargo'] },
    { color: 'purple', cars: ['bullet', 'coach'] }
  ];
  this.trip = 0;
  this.phase = 'in';
  this.x = -260;
  this.speed = 900;
  this.wait = 0;
  this.puff = 0;
};

JJ.StationScene.prototype.layout = function (view) {
  this.view = view;
  this.tall = view.portrait;
  this.width = this.tall ? 900 : 1600;
  this.height = this.tall ? 1600 : 900;
  this.rail = this.tall ? 1262 : 746;
  var w = view.width + view.left * 2, h = view.height + view.top * 2;
  this.scale = Math.max(w / this.width, h / this.height);
  this.x0 = view.width / 2 - this.width * this.scale / 2;
  this.y0 = view.height / 2 - this.height * this.scale / 2;
};

JJ.StationScene.prototype.update = function (dt) {
  var stop = this.tall ? 640 : 1010;
  if (this.phase === 'in') {
    this.speed = Math.max(40, Math.min(900, (stop - this.x) * 1.5));
    this.x += this.speed * dt;
    if (this.x >= stop - 14) { this.phase = 'stand'; this.wait = 2.6; this.speed = 0; }
  } else if (this.phase === 'stand') {
    this.wait -= dt;
    if (this.wait <= 0) this.phase = 'out';
  } else {
    this.speed = Math.min(1000, this.speed + 420 * dt);
    this.x += this.speed * dt;
    if (this.x > this.width + 1250) {
      this.phase = 'in';
      this.x = -260;
      this.trip = (this.trip + 1) % this.trips.length;
    }
  }
  this.puff += dt * (0.8 + this.speed / 300);
};

JJ.StationScene.prototype.draw = function () {
  var ctx = this.ctx, images = JJ.art.images, tag = this.tall ? 'p' : 'l', trip = this.trips[this.trip], self = this;
  ctx.save();
  ctx.translate(this.x0, this.y0);
  ctx.scale(this.scale, this.scale);
  ctx.drawImage(images['menu-bg-' + tag], 0, 0);
  var x = this.x;
  trip.cars.forEach(function (car, i) {
    var bump = Math.sin(self.x * 0.05 + i * 2) * Math.min(2, self.speed / 200);
    ctx.drawImage(JJ.art.tint('side-' + car, trip.color), x - 210, self.rail - 292 + bump);
    if (i === 0) x -= 318;
    else x -= 292;
  });
  if (this.puff > 0.34) {
    this.puff = 0;
    var steam = trip.cars[0] === 'steam';
    if (steam) this.effects.puff(this.x0 + (this.x + 106) * this.scale, this.y0 + (this.rail - 262) * this.scale, 26 * this.scale);
  }
  ctx.restore();
  this.effects.draw(ctx);
  ctx.save();
  ctx.translate(this.x0, this.y0);
  ctx.scale(this.scale, this.scale);
  ctx.drawImage(images['menu-fg-' + tag], 0, 0);
  ctx.restore();
};
