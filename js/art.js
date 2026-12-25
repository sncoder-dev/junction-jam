JJ.art = (function () {
  var names = ['track-h', 'track-v', 'track-ne', 'track-nw', 'track-se', 'track-sw', 'switch', 'switch-hot',
    'tunnel-e', 'tunnel-w', 'tunnel-n', 'tunnel-s', 'station-e', 'station-w', 'station-n', 'station-s',
    'mask-station-e', 'mask-station-w', 'mask-station-n', 'mask-station-s', 'painter-h', 'painter-v', 'mask-painter-h', 'mask-painter-v',
    'train-steam', 'train-bullet', 'train-coach', 'train-cargo', 'mask-train-steam', 'mask-train-bullet', 'mask-train-coach', 'mask-train-cargo',
    'side-steam', 'side-bullet', 'side-coach', 'side-cargo', 'mask-side-steam', 'mask-side-bullet', 'mask-side-coach', 'mask-side-cargo',
    'badge-heart', 'badge-star', 'badge-drop', 'badge-leaf', 'badge-moon', 'badge-sun', 'badge-hidden',
    'stop', 'stop-now', 'stop-locked', 'star', 'star-empty', 'padlock', 'heart', 'plate-green'];
  var jpgs = [];
  var images = {}, tinted = {};
  JJ.config.lines.forEach(function (line) {
    for (var i = 1; i <= 5; i++) names.push('decor-' + line.id + i);
    jpgs.push('ground-' + line.id + '-l', 'ground-' + line.id + '-p');
  });
  jpgs.push('menu-bg-l', 'menu-bg-p');
  names.push('menu-fg-l', 'menu-fg-p');

  function load(progress, done) {
    var list = names.map(function (n) { return [n, n + '.png']; }).concat(jpgs.map(function (n) { return [n, n + '.jpg']; }));
    var count = 0;
    list.forEach(function (item) {
      var img = new Image();
      img.onload = img.onerror = function () {
        count++;
        progress(count / list.length);
        if (count === list.length) done();
      };
      img.src = 'assets/images/' + item[1];
      images[item[0]] = img;
    });
  }

  function tint(name, color) {
    var id = name + '|' + color;
    if (tinted[id]) return tinted[id];
    var base = images[name], mask = images['mask-' + name];
    var paint = JJ.config.colors[color] ? JJ.config.colors[color].paint : '#8d8994';
    var layer = document.createElement('canvas'), out = document.createElement('canvas');
    layer.width = out.width = base.width;
    layer.height = out.height = base.height;
    var l = layer.getContext('2d'), o = out.getContext('2d');
    l.drawImage(mask, 0, 0, base.width, base.height);
    l.globalCompositeOperation = 'source-in';
    l.fillStyle = paint;
    l.fillRect(0, 0, base.width, base.height);
    o.drawImage(base, 0, 0);
    o.globalCompositeOperation = 'multiply';
    o.drawImage(layer, 0, 0);
    o.globalCompositeOperation = 'destination-in';
    o.drawImage(base, 0, 0);
    tinted[id] = out;
    return out;
  }

  return {
    images: images,
    load: load,
    tint: tint,
    badge: function (color) {
      return images['badge-' + (JJ.config.colors[color] ? JJ.config.colors[color].symbol : 'hidden')];
    },
    random: function (seed) {
      return function () {
        seed = (seed + 0x6D2B79F5) | 0;
        var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
  };
})();
