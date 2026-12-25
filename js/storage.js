JJ.storage = (function () {
  var config = JJ.config;
  var data = { stars: {}, rush: {}, sound: true, music: true, tutorialDone: false, tips: {} };
  try {
    var raw = localStorage.getItem(config.storageKey);
    if (raw) data = Object.assign(data, JSON.parse(raw));
  } catch (e) {}
  function save() {
    try { localStorage.setItem(config.storageKey, JSON.stringify(data)); } catch (e) {}
  }
  function stars(level) { return data.stars[level] || 0; }
  function open(level) {
    return config.unlockAll || level === 0 || stars(level - 1) > 0;
  }
  return {
    get: function (key) { return data[key]; },
    set: function (key, value) { data[key] = value; save(); },
    stars: stars,
    setStars: function (level, value) {
      if (value > stars(level)) { data.stars[level] = value; save(); }
    },
    lineStars: function (line) {
      return config.levels.reduce(function (sum, level, i) { return sum + (level.line === line ? stars(i) : 0); }, 0);
    },
    cleared: function () {
      return config.levels.filter(function (level, i) { return stars(i) > 0; }).length;
    },
    open: open,
    current: function () {
      for (var i = 0; i < config.levels.length; i++) if (!stars(i)) return i;
      return config.levels.length - 1;
    },
    rush: function (map) { return data.rush[map] || 0; },
    setRush: function (map, value) {
      if (value <= (data.rush[map] || 0)) return false;
      data.rush[map] = value;
      save();
      return true;
    },
    seen: function (tip) {
      if (data.tips[tip]) return true;
      data.tips[tip] = true;
      save();
      return false;
    }
  };
})();
