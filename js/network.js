var JJ = window.JJ = window.JJ || {};

JJ.sides = {
  e: { x: 1, y: 0, back: 'w' },
  w: { x: -1, y: 0, back: 'e' },
  s: { x: 0, y: 1, back: 'n' },
  n: { x: 0, y: -1, back: 's' }
};

JJ.mix = function (color, paint) {
  if (color === paint) return color;
  return JJ.config.mixing[[color, paint].sort().join('+')] || color;
};

JJ.Network = function (level) {
  this.cells = {};
  this.switches = [];
  this.tunnels = [];
  this.stations = [];
  this.painters = [];
  this.width = JJ.config.board.columns;
  this.height = JJ.config.board.rows;
  (level.tracks || []).forEach(this.addTrack, this);
  this.finish(level);
};

JJ.Network.key = function (x, y) { return x + ',' + y; };

JJ.Network.prototype.cell = function (x, y) {
  var key = JJ.Network.key(x, y);
  if (!this.cells[key]) this.cells[key] = { key: key, x: x, y: y, routes: {}, links: [] };
  return this.cells[key];
};

JJ.Network.prototype.addTrack = function (text) {
  var corners = text.trim().split(/\s+/).map(function (pair) { return pair.split(',').map(Number); });
  var points = [corners[0]];
  for (var i = 1; i < corners.length; i++) {
    var x = points[points.length - 1][0], y = points[points.length - 1][1];
    var dx = Math.sign(corners[i][0] - x), dy = Math.sign(corners[i][1] - y);
    while (x !== corners[i][0] || y !== corners[i][1]) {
      x += dx;
      y += dy;
      points.push([x, y]);
    }
  }
  for (var p = 0; p < points.length; p++) {
    var cell = this.cell(points[p][0], points[p][1]);
    var from = p > 0 ? side(points[p], points[p - 1]) : null;
    var to = p < points.length - 1 ? side(points[p], points[p + 1]) : null;
    if (from && to) {
      var outs = cell.routes[from] = cell.routes[from] || [];
      if (outs.indexOf(to) < 0) outs.push(to);
    }
    if (from && !to) cell.ends = from;
    if (to && !from) cell.starts = to;
  }
  function side(a, b) {
    if (b[0] > a[0]) return 'e';
    if (b[0] < a[0]) return 'w';
    return b[1] > a[1] ? 's' : 'n';
  }
};

JJ.Network.prototype.finish = function (level) {
  var net = this;
  Object.keys(this.cells).forEach(function (key) {
    var cell = net.cells[key];
    var inputs = Object.keys(cell.routes);
    inputs.forEach(function (from) {
      if (cell.routes[from].length > 1) {
        cell.from = from;
        cell.pick = 0;
        cell.turned = 1;
        net.switches.push(cell);
      }
    });
    if (cell.starts && !inputs.length) {
      cell.tunnel = cell.starts;
      net.tunnels.push(cell);
    }
  });
  (level.stations || []).forEach(function (text) {
    var parts = text.split(' ');
    var cell = net.cells[parts[0]];
    cell.station = parts[1];
    net.stations.push(cell);
  });
  (level.painters || []).forEach(function (text) {
    var parts = text.split(' ');
    var cell = net.cells[parts[0]];
    cell.painter = parts[1];
    net.painters.push(cell);
  });
};

JJ.Network.prototype.exit = function (cell, from) {
  var outs = cell.routes[from];
  if (!outs) return null;
  return outs.length > 1 ? outs[cell.pick] : outs[0];
};

JJ.Network.prototype.next = function (cell, to) {
  var side = JJ.sides[to];
  return this.cells[JJ.Network.key(cell.x + side.x, cell.y + side.y)];
};

JJ.Network.prototype.reachable = function (tunnel, color) {
  var net = this;
  var found = {}, seen = {};
  var queue = [[net.next(tunnel, tunnel.tunnel), JJ.sides[tunnel.tunnel].back, color]];
  while (queue.length) {
    var item = queue.shift(), cell = item[0], from = item[1], tint = item[2];
    if (!cell) continue;
    var id = cell.key + from + tint;
    if (seen[id]) continue;
    seen[id] = true;
    if (cell.painter) tint = JJ.mix(tint, cell.painter);
    if (cell.station) {
      if (cell.station === tint) found[cell.key] = tint;
      continue;
    }
    (cell.routes[from] || []).forEach(function (to) {
      queue.push([net.next(cell, to), JJ.sides[to].back, tint]);
    });
  }
  return found;
};
