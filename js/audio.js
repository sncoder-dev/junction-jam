JJ.audio = (function () {
  var volumes = { click: 0.5, switch: 0.6, blocked: 0.4, whistle: 0.4, express: 0.4, brake: 0.4, go: 0.35, paint: 0.6, reveal: 0.5, arrive: 0.6, wrong: 0.55, crash: 0.7, heart: 0.6, star: 0.6, win: 0.7, lose: 0.6, board: 0.4 };
  var pools = {};
  var music = new Audio('assets/sounds/music.mp3');
  var started = false;
  music.loop = true;
  music.volume = 0.3;
  Object.keys(volumes).forEach(function (name) {
    pools[name] = { index: 0, items: [] };
    for (var i = 0; i < 4; i++) {
      var a = new Audio('assets/sounds/' + name + '.mp3');
      a.preload = 'auto';
      a.volume = volumes[name];
      a.preservesPitch = false;
      a.webkitPreservesPitch = false;
      pools[name].items.push(a);
    }
  });
  function attempt(a) {
    var p = a.play();
    if (p && p.catch) p.catch(function () {});
  }
  function refresh() {
    if (started && JJ.storage.get('music') && !document.hidden) attempt(music);
    else music.pause();
  }
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('pointerdown', function () {
    if (!started) { started = true; refresh(); }
  });
  return {
    play: function (name, rate) {
      if (!started || !JJ.storage.get('sound') || !pools[name]) return;
      var pool = pools[name];
      var a = pool.items[pool.index];
      pool.index = (pool.index + 1) % pool.items.length;
      try { a.currentTime = 0; } catch (e) {}
      a.playbackRate = rate || 1;
      attempt(a);
    },
    toggle: function (key) {
      JJ.storage.set(key, !JJ.storage.get(key));
      refresh();
    }
  };
})();
