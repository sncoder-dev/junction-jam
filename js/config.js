var JJ = window.JJ = window.JJ || {};

JJ.config = {
  storageKey: 'junctionJamSave',
  unlockAll: false,
  tutorial: true,
  board: { columns: 11, rows: 7 },
  hearts: 3,
  holdTime: 4,
  comboMax: 5,
  carGap: 0.7,
  crashDistance: 0.4,
  revealAfter: 2.2,

  colors: {
    red: { paint: '#E3262E', symbol: 'heart' },
    yellow: { paint: '#FFC400', symbol: 'star' },
    blue: { paint: '#1F6FEB', symbol: 'drop' },
    green: { paint: '#2EA043', symbol: 'leaf' },
    purple: { paint: '#8E3FD1', symbol: 'moon' },
    orange: { paint: '#FF7A1A', symbol: 'sun' }
  },

  mixing: { 'blue+yellow': 'green', 'blue+red': 'purple', 'red+yellow': 'orange' },

  trains: {
    steam: { engine: 'steam', cars: ['coach'], speed: 1, points: 10 },
    express: { engine: 'bullet', cars: ['coach'], speed: 1.45, points: 20 },
    freight: { engine: 'steam', cars: ['cargo', 'cargo', 'cargo'], speed: 0.85, points: 20, wait: 1.35 },
    mystery: { engine: 'steam', cars: ['coach'], speed: 1, points: 30, hidden: true }
  },

  endless: {
    speedStart: 1.0, speedStep: 0.008, speedEnd: 1.9,
    gapStart: 4.4, gapStep: 0.04, gapEnd: 1.9,
    heartEvery: 20,
    unlock: { express: 8, freight: 16, mystery: 26 }
  },

  lines: [
    { id: 'maple', name: 'Maple Line', color: '#E2612B' },
    { id: 'blossom', name: 'Blossom Line', color: '#E0559A' },
    { id: 'canyon', name: 'Canyon Line', color: '#B5452C' },
    { id: 'frost', name: 'Frost Line', color: '#2E8FCB' },
    { id: 'midnight', name: 'Midnight Line', color: '#6A4BD0' }
  ],

  levels: [
    {
      line: 0, name: 'Acorn Halt',
      tracks: [
        '0,1 1,1 1,6 10,6',
        '1,3 1,4 7,4 7,0 10,0'
      ],
      stations: ['10,6 red', '10,0 blue'],
      colors: ['red', 'blue'],
      goal: 5, speed: 0.8, gap: 5,
      script: ['blue', 'red', 'blue', 'red', 'red']
    },
    {
      line: 0, name: 'Cider Mill',
      tracks: [
        '0,2 10,2 10,4',
        '5,2 6,2 6,0 10,0',
        '8,2 9,2 9,6 0,6'
      ],
      stations: ['10,4 red', '10,0 yellow', '0,6 blue'],
      colors: ['red', 'yellow', 'blue'],
      goal: 8, speed: 0.85, gap: 4.8
    },
    {
      line: 0, name: 'Amber Lane',
      tracks: [
        '0,1 9,1 9,0',
        '8,1 9,1 9,3 4,3 4,0',
        '2,1 3,1 3,4 10,4 10,6'
      ],
      stations: ['9,0 red', '4,0 yellow', '10,6 blue'],
      colors: ['red', 'yellow', 'blue'],
      goal: 10, speed: 0.95, gap: 4.3
    },
    {
      line: 0, name: 'Pumpkin Row',
      tracks: [
        '0,2 4,2 4,6 6,6',
        '2,2 3,2 3,0 6,0 6,3 10,3',
        '4,3 4,4 8,4 8,2 10,2 10,0'
      ],
      stations: ['6,6 red', '10,3 yellow', '10,0 blue'],
      colors: ['red', 'yellow', 'blue'],
      goal: 10, speed: 1, gap: 4.2,
      kinds: ['express']
    },
    {
      line: 0, name: 'Barley Bridge',
      tracks: [
        '0,5 6,5 6,1 10,1 10,0',
        '4,5 5,5 5,0 6,0',
        '5,3 5,2 3,2 3,0',
        '6,1 7,1 7,6 8,6'
      ],
      stations: ['10,0 red', '6,0 yellow', '3,0 blue', '8,6 green'],
      colors: ['red', 'yellow', 'blue', 'green'],
      goal: 12, speed: 0.95, gap: 4.3
    },
    {
      line: 0, name: 'Lantern Hill',
      tracks: [
        '0,5 6,5 6,0',
        '6,4 6,3 8,3 8,6',
        '6,2 6,1 0,1 0,2',
        '5,5 9,5 9,0 10,0'
      ],
      stations: ['6,0 red', '8,6 yellow', '0,2 blue', '10,0 green'],
      colors: ['red', 'yellow', 'blue', 'green'],
      goal: 12, speed: 1, gap: 4,
      kinds: ['express']
    },
    {
      line: 0, name: 'Harvest Cross',
      tracks: [
        '0,2 6,2 6,0 7,0',
        '5,2 8,2 8,6 3,6',
        '8,4 8,5 10,5 10,1',
        '0,6 1,6 1,2 2,2'
      ],
      stations: ['7,0 red', '3,6 blue', '10,1 green'],
      colors: ['red', 'blue', 'green'],
      goal: 12, speed: 0.95, gap: 4.4
    },
    {
      line: 0, name: 'Maple Grand',
      tracks: [
        '0,2 10,2 10,3',
        '5,2 6,2 6,0 3,0',
        '2,2 3,2 3,5 8,5 8,6',
        '7,5 8,5 8,0',
        '0,6 0,5 4,5'
      ],
      stations: ['10,3 red', '3,0 yellow', '8,6 blue', '8,0 green'],
      colors: ['red', 'yellow', 'blue', 'green'],
      goal: 15, speed: 1, gap: 3.8,
      kinds: ['express']
    },
    {
      line: 1, name: 'Petal Park',
      tracks: [
        '0,2 1,2 1,6 10,6',
        '1,4 1,5 8,5 8,0 10,0'
      ],
      stations: ['10,6 red', '10,0 green'],
      painters: ['4,5 blue'],
      colors: ['red', 'yellow'],
      goal: 8, speed: 0.9, gap: 4.6,
      script: ['yellow', 'red']
    },
    {
      line: 1, name: 'Willow Dip',
      tracks: [
        '0,3 2,3 2,6 9,6',
        '2,6 3,6 3,1 10,1 10,0',
        '5,1 6,1 6,3 10,3'
      ],
      stations: ['9,6 red', '10,0 blue', '10,3 green'],
      painters: ['7,3 blue'],
      colors: ['red', 'blue', 'yellow'],
      goal: 10, speed: 0.95, gap: 4.4
    },
    {
      line: 1, name: 'Paintbox Yard',
      tracks: [
        '0,3 3,3 3,6 10,6',
        '4,6 5,6 5,4 10,4 10,2',
        '8,6 9,6 9,0 5,0'
      ],
      stations: ['10,6 yellow', '10,2 purple', '5,0 blue'],
      painters: ['8,4 blue'],
      colors: ['yellow', 'red', 'blue'],
      goal: 11, speed: 1, gap: 4.2
    },
    {
      line: 1, name: 'Koi Garden',
      tracks: [
        '0,3 1,3 1,6 8,6',
        '4,6 5,6 5,2 10,2',
        '1,6 2,6 2,1 7,1 7,0'
      ],
      stations: ['8,6 green', '10,2 purple', '7,0 yellow'],
      painters: ['8,2 blue'],
      colors: ['yellow', 'red', 'green'],
      goal: 12, speed: 1, gap: 4.2
    },
    {
      line: 1, name: 'Teahouse Bend',
      tracks: [
        '0,2 10,2',
        '3,2 4,2 4,0 5,0',
        '6,2 7,2 7,0 9,0 9,6',
        '9,2 9,3 3,3 3,6'
      ],
      stations: ['10,2 red', '5,0 yellow', '9,6 blue', '3,6 purple'],
      painters: ['3,4 red'],
      colors: ['red', 'yellow', 'blue', 'purple'],
      goal: 12, speed: 1, gap: 4.1,
      kinds: ['express']
    },
    {
      line: 1, name: 'Ribbon Street',
      tracks: [
        '0,4 4,4 4,6 6,6',
        '3,4 4,4 4,2 7,2 7,5 10,5',
        '7,5 8,5 8,0 10,0',
        '0,0 1,0 1,4 2,4'
      ],
      stations: ['6,6 orange', '10,5 blue', '10,0 green'],
      painters: ['5,6 red'],
      colors: ['yellow', 'blue', 'orange'],
      goal: 13, speed: 1, gap: 4.1
    },
    {
      line: 1, name: 'Lilac Rise',
      tracks: [
        '0,1 10,1 10,0',
        '9,1 10,1 10,5 0,5',
        '2,1 3,1 3,6 5,6'
      ],
      stations: ['10,0 green', '0,5 purple', '5,6 blue'],
      painters: ['4,6 blue', '6,1 blue'],
      colors: ['yellow', 'red', 'blue'],
      goal: 14, speed: 1.05, gap: 4
    },
    {
      line: 1, name: 'Blossom Grand',
      tracks: [
        '0,4 7,4 7,0',
        '7,2 7,1 10,1 10,3',
        '10,1 10,2 8,2 8,0 10,0',
        '6,4 7,4 7,6 9,6',
        '0,0 3,0 3,4 4,4'
      ],
      stations: ['7,0 red', '10,3 blue', '10,0 green', '9,6 purple'],
      painters: ['9,0 blue'],
      colors: ['red', 'blue', 'yellow', 'purple'],
      goal: 15, speed: 1.05, gap: 3.9,
      kinds: ['express']
    },
    {
      line: 2, name: 'Cactus Corner',
      tracks: [
        '0,2 1,2 1,4 10,4 10,6',
        '4,4 5,4 5,0 3,0',
        '2,4 3,4 3,6 6,6 6,3 10,3'
      ],
      stations: ['10,6 red', '3,0 yellow', '10,3 blue'],
      colors: ['red', 'yellow', 'blue'],
      goal: 10, speed: 1, gap: 4.8,
      kinds: ['freight'],
      script: ['red freight']
    },
    {
      line: 2, name: 'Dusty Fork',
      tracks: [
        '0,1 10,1',
        '3,1 4,1 4,4 10,4 10,6',
        '4,3 4,6 7,6 7,0 8,0'
      ],
      stations: ['10,1 red', '10,6 blue', '8,0 green'],
      colors: ['red', 'blue', 'green'],
      goal: 12, speed: 1.05, gap: 4.5,
      kinds: ['freight']
    },
    {
      line: 2, name: 'Redstone Pass',
      tracks: [
        '0,3 10,3 10,5',
        '3,3 4,3 4,0 7,0',
        '5,0 6,0 6,6',
        '8,3 9,3 9,0 10,0',
        '0,0 5,0'
      ],
      stations: ['10,5 red', '7,0 yellow', '6,6 blue', '10,0 purple'],
      colors: ['red', 'yellow', 'blue', 'purple'],
      goal: 13, speed: 1.05, gap: 4.3,
      kinds: ['freight']
    },
    {
      line: 2, name: 'Echo Gulch',
      tracks: [
        '0,4 10,4 10,6',
        '7,4 8,4 8,2 6,2 6,0',
        '7,2 3,2 3,0',
        '3,4 4,4 4,1 10,1 10,0'
      ],
      stations: ['10,6 yellow', '6,0 blue', '3,0 orange', '10,0 purple'],
      colors: ['yellow', 'blue', 'orange', 'purple'],
      goal: 14, speed: 1.05, gap: 4.2,
      kinds: ['freight', 'express']
    },
    {
      line: 2, name: 'Copper Creek',
      tracks: [
        '0,1 5,1 5,4 7,4 7,6 8,6',
        '2,1 3,1 3,3 10,3',
        '6,3 7,3 7,0',
        '0,6 2,6 2,3 4,3'
      ],
      stations: ['8,6 orange', '10,3 blue', '7,0 yellow'],
      painters: ['7,5 yellow'],
      colors: ['red', 'blue', 'yellow'],
      goal: 14, speed: 1.1, gap: 4.2,
      kinds: ['freight']
    },
    {
      line: 2, name: 'Mesa View',
      tracks: [
        '0,3 1,3 1,5 10,5',
        '7,5 8,5 8,2 10,2',
        '3,5 4,5 4,3 7,3 7,6',
        '5,3 6,3 6,0 5,0',
        '8,3 8,2 0,2 0,0'
      ],
      stations: ['10,5 red', '10,2 yellow', '7,6 blue', '5,0 green', '0,0 purple'],
      colors: ['red', 'yellow', 'blue', 'green', 'purple'],
      goal: 15, speed: 1.05, gap: 4.1,
      kinds: ['express']
    },
    {
      line: 2, name: 'Sundown Siding',
      tracks: [
        '0,2 9,2 9,6',
        '3,2 4,2 4,4 10,4 10,2',
        '6,2 7,2 7,0 4,0',
        '5,4 6,4 6,6',
        '2,6 2,2 3,2'
      ],
      stations: ['9,6 red', '10,2 green', '4,0 purple', '6,6 blue'],
      painters: ['10,3 blue'],
      colors: ['red', 'yellow', 'green', 'blue'],
      goal: 15, speed: 1.1, gap: 4,
      kinds: ['freight']
    },
    {
      line: 2, name: 'Canyon Grand',
      tracks: [
        '0,5 9,5 9,6',
        '8,5 9,5 9,0 8,0',
        '2,5 3,5 3,2 0,2 0,0',
        '9,2 9,1 7,1 7,3 10,3',
        '7,3 8,3 8,6 5,6',
        '3,0 3,1 7,1 7,2'
      ],
      stations: ['9,6 red', '8,0 yellow', '0,0 blue', '10,3 green', '5,6 orange'],
      colors: ['red', 'yellow', 'blue', 'green', 'orange'],
      goal: 18, speed: 1.1, gap: 3.8,
      kinds: ['freight', 'express']
    },
    {
      line: 3, name: 'Mitten Halt',
      tracks: [
        '0,4 8,4 8,6 10,6',
        '8,6 9,6 9,2 5,2 5,0 4,0',
        '8,2 7,2 7,0 10,0 10,3'
      ],
      stations: ['10,6 red', '4,0 yellow', '10,3 blue'],
      colors: ['red', 'yellow', 'blue'],
      goal: 11, speed: 1, gap: 4.3,
      kinds: ['mystery'],
      script: ['yellow mystery']
    },
    {
      line: 3, name: 'Icicle Bend',
      tracks: [
        '0,5 4,5 4,0',
        '4,5 4,4 10,4',
        '8,4 9,4 9,2 5,2 5,6 4,6',
        '7,2 6,2 6,0 10,0'
      ],
      stations: ['4,0 red', '10,4 blue', '4,6 green', '10,0 purple'],
      colors: ['red', 'blue', 'green', 'purple'],
      goal: 13, speed: 1.05, gap: 4.2,
      kinds: ['mystery']
    },
    {
      line: 3, name: 'Snowdrop',
      tracks: [
        '0,1 1,1 1,6 0,6',
        '1,5 1,6 4,6 4,0 6,0',
        '4,3 4,2 8,2 8,6 10,6',
        '6,6 6,5 4,5 4,4'
      ],
      stations: ['0,6 yellow', '6,0 blue', '10,6 purple'],
      painters: ['8,4 blue'],
      colors: ['yellow', 'blue', 'red'],
      goal: 14, speed: 1.1, gap: 4.1,
      kinds: ['mystery']
    },
    {
      line: 3, name: 'Cocoa Crossing',
      tracks: [
        '0,1 4,1 4,6 7,6',
        '4,6 5,6 5,0 6,0',
        '4,3 4,4 2,4 2,6 3,6',
        '2,4 2,5 6,5 6,3 10,3'
      ],
      stations: ['7,6 red', '6,0 yellow', '3,6 green', '10,3 orange'],
      colors: ['red', 'yellow', 'green', 'orange'],
      goal: 15, speed: 1.1, gap: 4,
      kinds: ['mystery', 'express']
    },
    {
      line: 3, name: 'Pine Hollow',
      tracks: [
        '0,4 4,4 4,6 5,6',
        '3,4 10,4 10,1',
        '10,4 10,3 8,3 8,0',
        '8,3 8,2 6,2 6,5 10,5',
        '6,2 6,3 4,3 4,0',
        '0,1 2,1 2,4 3,4'
      ],
      stations: ['5,6 red', '10,1 yellow', '8,0 blue', '10,5 green', '4,0 purple'],
      colors: ['red', 'yellow', 'blue', 'green', 'purple'],
      goal: 16, speed: 1.1, gap: 3.9,
      kinds: ['mystery']
    },
    {
      line: 3, name: "Skater's Loop",
      tracks: [
        '0,4 2,4 2,2 6,2 6,0',
        '4,2 5,2 5,4 10,4 10,1',
        '10,3 10,2 8,2 8,6 10,6',
        '8,2 8,3 6,3 6,6'
      ],
      stations: ['6,0 green', '10,1 orange', '10,6 blue', '6,6 red'],
      painters: ['6,1 blue'],
      colors: ['yellow', 'orange', 'blue', 'red'],
      goal: 16, speed: 1.1, gap: 3.9,
      kinds: ['mystery', 'freight']
    },
    {
      line: 3, name: 'Aurora Point',
      tracks: [
        '0,1 5,1 5,0',
        '4,1 5,1 5,6 6,6',
        '5,2 5,3 3,3 3,6',
        '3,4 3,5 1,5 1,2 10,2',
        '8,2 9,2 9,6 10,6',
        '0,6 2,6 2,4 1,4 1,3'
      ],
      stations: ['5,0 red', '6,6 yellow', '3,6 blue', '10,2 purple', '10,6 orange'],
      colors: ['red', 'yellow', 'blue', 'purple', 'orange'],
      goal: 17, speed: 1.15, gap: 3.8,
      kinds: ['express', 'freight']
    },
    {
      line: 3, name: 'Frost Grand',
      tracks: [
        '0,5 2,5 2,1 4,1 4,0',
        '2,1 3,1 3,3 8,3 8,0',
        '7,3 10,3 10,6 9,6',
        '4,3 5,3 5,1 10,1 10,2',
        '5,1 6,1 6,6',
        '0,0 0,3 2,3 2,2'
      ],
      stations: ['4,0 red', '8,0 green', '9,6 blue', '10,2 purple', '6,6 yellow'],
      painters: ['7,3 blue'],
      colors: ['red', 'yellow', 'blue', 'green'],
      goal: 20, speed: 1.15, gap: 3.7,
      kinds: ['mystery', 'express']
    },
    {
      line: 4, name: 'Lamplight',
      tracks: [
        '0,5 3,5 3,1 10,1 10,0',
        '4,1 5,1 5,4 10,4',
        '7,1 8,1 8,3 6,3 6,0 5,0',
        '7,4 8,4 8,6 7,6',
        '3,2 3,1 0,1',
        '4,6 4,4 6,4'
      ],
      stations: ['10,0 red', '10,4 yellow', '5,0 blue', '7,6 green', '0,1 purple'],
      colors: ['red', 'yellow', 'blue', 'green', 'purple'],
      goal: 16, speed: 1.15, gap: 3.8,
      kinds: ['express', 'freight']
    },
    {
      line: 4, name: 'Neon Row',
      tracks: [
        '0,1 4,1 4,3 9,3 9,5 10,5',
        '8,3 9,3 9,1 10,1 10,0',
        '4,2 4,5 0,5 0,4',
        '2,5 1,5 1,0 3,0',
        '5,6 5,4 3,4 3,5 2,5'
      ],
      stations: ['10,5 green', '10,0 purple', '0,4 blue', '3,0 orange'],
      painters: ['8,3 blue'],
      colors: ['yellow', 'red', 'blue', 'orange'],
      goal: 17, speed: 1.15, gap: 3.8,
      kinds: ['express', 'mystery']
    },
    {
      line: 4, name: 'Rooftop Road',
      tracks: [
        '0,3 10,3 10,6',
        '3,3 4,3 4,5 6,5 6,1 10,1',
        '7,1 8,1 8,6 5,6',
        '0,6 0,5 5,5',
        '3,0 3,1 7,1'
      ],
      stations: ['10,6 red', '10,1 yellow', '5,6 blue'],
      colors: ['red', 'yellow', 'blue'],
      goal: 18, speed: 1.15, gap: 3.4,
      kinds: ['express', 'freight']
    },
    {
      line: 4, name: 'Starling Square',
      tracks: [
        '0,4 1,4 1,0 10,0',
        '7,0 8,0 8,3 10,3',
        '8,2 8,3 6,3 6,6',
        '4,0 5,0 5,5 10,5 10,6',
        '5,1 5,2 0,2 0,1',
        '5,4 5,5 3,5 3,6'
      ],
      stations: ['10,0 red', '10,3 yellow', '6,6 blue', '10,6 green', '0,1 purple', '3,6 orange'],
      colors: ['red', 'yellow', 'blue', 'green', 'purple', 'orange'],
      goal: 18, speed: 1.1, gap: 3.8,
      kinds: ['express']
    },
    {
      line: 4, name: 'Jazz Quarter',
      tracks: [
        '0,3 6,3 6,0 10,0',
        '6,1 6,0 3,0 3,5 7,5 7,6',
        '6,5 9,5 9,3 10,3',
        '3,3 4,3 4,6',
        '0,0 3,0 3,1'
      ],
      stations: ['10,0 orange', '7,6 green', '10,3 blue', '4,6 yellow'],
      painters: ['8,0 yellow'],
      colors: ['red', 'yellow', 'blue', 'green'],
      goal: 18, speed: 1.2, gap: 3.6,
      kinds: ['freight', 'mystery']
    },
    {
      line: 4, name: 'Moonbridge',
      tracks: [
        '0,1 10,1 10,4',
        '4,1 5,1 5,6 4,6',
        '10,2 10,3 8,3 8,0 10,0',
        '5,4 5,5 3,5 3,0 5,0',
        '4,5 0,5',
        '7,6 7,1 8,1'
      ],
      stations: ['10,4 red', '4,6 yellow', '10,0 blue', '5,0 green', '0,5 orange'],
      colors: ['red', 'yellow', 'blue', 'green', 'orange'],
      goal: 20, speed: 1.2, gap: 3.5,
      kinds: ['express', 'freight', 'mystery']
    },
    {
      line: 4, name: 'Skyline',
      tracks: [
        '0,1 6,1 6,0',
        '2,1 3,1 3,4 0,4',
        '3,4 2,4 2,2 6,2 6,6',
        '6,2 6,3 4,3 4,5 9,5 9,6',
        '7,5 8,5 8,0 10,0',
        '1,6 1,5 5,5'
      ],
      stations: ['6,0 red', '0,4 green', '6,6 purple', '9,6 yellow', '10,0 blue'],
      painters: ['8,4 blue'],
      colors: ['red', 'yellow', 'purple', 'green', 'blue'],
      goal: 20, speed: 1.2, gap: 3.5,
      kinds: ['express', 'mystery']
    },
    {
      line: 4, name: 'Midnight Grand',
      tracks: [
        '0,1 3,1 3,6',
        '3,3 3,4 1,4 1,5 7,5 7,6',
        '6,5 9,5 9,0 8,0',
        '9,3 9,2 7,2 7,4 10,4 10,6',
        '7,2 7,3 10,3 10,1',
        '4,5 5,5 5,0 4,0',
        '0,6 0,4 1,4 1,5'
      ],
      stations: ['3,6 red', '7,6 yellow', '8,0 blue', '10,6 green', '10,1 purple', '4,0 orange'],
      colors: ['red', 'yellow', 'blue', 'green', 'purple', 'orange'],
      goal: 25, speed: 1.2, gap: 3.4,
      kinds: ['express', 'freight', 'mystery']
    }
  ],

  rushMaps: [
    {
      line: 0, endless: true,
      tracks: [
        '0,5 10,5 10,6',
        '7,5 8,5 8,3 10,3 10,2',
        '3,5 4,5 4,0 7,0',
        '4,0 5,0 5,6 4,6',
        '0,0 1,0 1,2 4,2 4,1'
      ],
      stations: ['10,6 red', '10,2 yellow', '7,0 blue', '4,6 green'],
      colors: ['red', 'yellow', 'blue', 'green']
    },
    {
      line: 1, endless: true,
      tracks: [
        '0,2 4,2 4,0 6,0',
        '2,2 3,2 3,4 10,4 10,0',
        '3,3 3,6 4,6',
        '7,4 8,4 8,6 10,6',
        '0,5 6,5 6,4 7,4'
      ],
      stations: ['6,0 red', '10,0 green', '4,6 blue', '10,6 purple'],
      painters: ['10,2 blue'],
      colors: ['red', 'yellow', 'blue', 'purple']
    },
    {
      line: 2, endless: true,
      tracks: [
        '0,5 10,5 10,3',
        '2,5 3,5 3,1 8,1 8,0',
        '3,1 4,1 4,6 6,6',
        '4,5 5,5 5,0 4,0',
        '0,0 0,3 3,3 3,2'
      ],
      stations: ['10,3 yellow', '8,0 blue', '6,6 orange', '4,0 purple'],
      colors: ['yellow', 'blue', 'orange', 'purple']
    },
    {
      line: 3, endless: true,
      tracks: [
        '0,2 9,2 9,0',
        '5,2 6,2 6,0 3,0',
        '3,2 4,2 4,6 8,6',
        '6,6 7,6 7,4 10,4 10,5',
        '6,0 5,0 5,3 10,3 10,2',
        '0,6 5,6'
      ],
      stations: ['9,0 red', '3,0 yellow', '8,6 blue', '10,5 green', '10,2 purple'],
      colors: ['red', 'yellow', 'blue', 'green', 'purple']
    },
    {
      line: 4, endless: true,
      tracks: [
        '0,2 8,2 8,5 10,5',
        '8,2 8,3 10,3 10,0 9,0',
        '8,5 9,5 9,1 4,1 4,0',
        '5,2 6,2 6,6 7,6',
        '3,2 4,2 4,6 3,6',
        '6,4 6,5 0,5',
        '1,0 1,1 2,1 2,2 3,2'
      ],
      stations: ['10,5 red', '9,0 yellow', '4,0 blue', '7,6 green', '3,6 purple', '0,5 orange'],
      colors: ['red', 'yellow', 'blue', 'green', 'purple', 'orange']
    }
  ]
};
