/* Tile-map levels — original courses */
(function (global) {
  const { CHAR_TILE, T, TILE } = AT;

  function compile(def) {
    const raw = def.rows;
    let w = 0;
    for (let i = 0; i < raw.length; i++) if (raw[i].length > w) w = raw[i].length;
    const h = raw.length;
    const tiles = [];
    const spawns = { player: { x: 32, y: 0 }, enemies: [], coins: [], flag: null };
    for (let r = 0; r < h; r++) {
      const line = raw[r].padEnd(w, '.');
      const row = [];
      for (let c = 0; c < w; c++) {
        const ch = line[c];
        if (ch === '@') {
          row.push(T.AIR);
          spawns.player = { x: c * TILE + 2, y: r * TILE };
        } else if (ch === 'e') {
          row.push(T.AIR);
          spawns.enemies.push({ x: c * TILE, y: r * TILE });
        } else if (ch === 'o') {
          row.push(T.AIR);
          spawns.coins.push({ x: c * TILE, y: r * TILE });
        } else if (ch === 'F') {
          row.push(T.FLAG);
          if (!spawns.flag) spawns.flag = { x: c * TILE, y: r * TILE, col: c };
        } else if (ch === 'T') {
          row.push(T.FLAGTOP);
          spawns.flag = { x: c * TILE, y: r * TILE, col: c };
        } else {
          row.push(CHAR_TILE[ch] != null ? CHAR_TILE[ch] : T.AIR);
        }
      }
      tiles.push(row);
    }
    return {
      name: def.name,
      theme: def.theme,
      time: def.time,
      w, h, tiles, spawns
    };
  }

  const L1 = compile({
    name: 'Sunny Ridge',
    theme: 'overworld',
    time: 400,
    rows: [
      '................................................................................................................................',
      '................................................................................................................................',
      '................................................................................................................................',
      '................................................................................................................................',
      '................................................................................................................................',
      '...........................................................ooo..............................................................T...',
      '............................................................................................................................F...',
      '........oo......oo................oo........................oo........................oo......................oo............F...',
      '..........?!?.......................?B?...................BB?BB......................................................H......F...',
      '........................................................................................pq..........................HHH.....F...',
      '............................pq..................................pq......................ab.........................HHHHH....F...',
      '..@.uu........e.............ab..e.......e...........e.unn.......ab....e.............e...ab................e.......HHHHHHH...F...',
      '######################...#####################...#######################...#######################...###########################',
      'DDDDDDDDDDDDDDDDDDDDDD...DDDDDDDDDDDDDDDDDDDDD...DDDDDDDDDDDDDDDDDDDDDDD...DDDDDDDDDDDDDDDDDDDDDDD...DDDDDDDDDDDDDDDDDDDDDDDDDDD',
      'DDDDDDDDDDDDDDDDDDDDDD...DDDDDDDDDDDDDDDDDDDDD...DDDDDDDDDDDDDDDDDDDDDDD...DDDDDDDDDDDDDDDDDDDDDDD...DDDDDDDDDDDDDDDDDDDDDDDDDDD'
    ]
  });

  const L2 = compile({
    name: 'Root Cavern',
    theme: 'under',
    time: 350,
    rows: [
      '================================================================================================================',
      'SS............................................................................................................SS',
      'SS............................................................................................................SS',
      'SS............................................................................................................SS',
      'SS............................................................................................................SS',
      'SS.........................................................................................................T..SS',
      'SS.........................................................................................................F..SS',
      'SS............ooo................ooo......oo..........................oo....................oo.............F..SS',
      'SS......?!?.....................B???BB........................BB!BB....................................H...F..SS',
      'SS....................................................................................................HH...F..SS',
      'SS................pq......................................pq............................pq...........HHH...F..SS',
      'SS.@........e.....ab..........e.......e.......e...........ab......e.........e.........e.ab........e.HHHH...F..SS',
      '########################...#######################...###########################...#############################',
      'DDDDDDDDDDDDDDDDDDDDDDDD...DDDDDDDDDDDDDDDDDDDDDDD...DDDDDDDDDDDDDDDDDDDDDDDDDDD...DDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
      'DDDDDDDDDDDDDDDDDDDDDDDD...DDDDDDDDDDDDDDDDDDDDDDD...DDDDDDDDDDDDDDDDDDDDDDDDDDD...DDDDDDDDDDDDDDDDDDDDDDDDDDDDD'
    ]
  });

  function cloneLevel(src) {
    const tiles = src.tiles.map((row) => row.slice());
    return {
      name: src.name,
      theme: src.theme,
      time: src.time,
      w: src.w,
      h: src.h,
      tiles,
      spawns: {
        player: { x: src.spawns.player.x, y: src.spawns.player.y },
        enemies: src.spawns.enemies.map((e) => ({ x: e.x, y: e.y })),
        coins: src.spawns.coins.map((c) => ({ x: c.x, y: c.y })),
        flag: src.spawns.flag ? { x: src.spawns.flag.x, y: src.spawns.flag.y, col: src.spawns.flag.col } : null
      }
    };
  }

  const ALL = [L1, L2];
  global.Levels = {
    all: ALL,
    get: (i) => cloneLevel(ALL[i]),
    count: 2
  };
})(window);
