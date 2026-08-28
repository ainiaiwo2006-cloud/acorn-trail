/* Game loop, screens, scoring, level flow */
(function (global) {
  const { TILE, T, DT } = AT;

  function createWorld(index) {
    const src = Levels.get(index);
    const world = {
      name: src.name,
      theme: src.theme,
      w: src.w,
      h: src.h,
      tiles: src.tiles,
      index,
      player: Ent.makePlayer(src.spawns.player.x, src.spawns.player.y),
      muds: src.spawns.enemies.map((e) => Ent.makeMud(e.x, e.y)),
      coins: src.spawns.coins.map((c) => Ent.makeCoin(c.x, c.y)),
      berries: [],
      popCoins: [],
      bits: [],
      floaters: [],
      flag: src.spawns.flag,
      flagSlide: 0,
      bump: null,
      timeMax: src.time
    };
    world.spawnBerry = (x, y) => world.berries.push(Ent.makeBerry(x, y));
    world.spawnPopCoin = (x, y) => world.popCoins.push(Ent.makePopCoin(x, y));
    world.spawnBrickBits = (x, y) => { world.bits.push.apply(world.bits, Ent.makeBits(x, y)); };
    world.addScore = (n) => { game.score += n; };
    world.addCoin = (n, pts) => {
      game.coins += n;
      game.score += pts || 0;
      if (game.coins >= 100) {
        game.coins -= 100;
        game.lives += 1;
        Sfx.oneup();
      }
    };
    world.spawnScore = (x, y, n) => world.floaters.push(Ent.makeFloater(x, y, n));
    return world;
  }

  const game = {
    mode: 'title',
    world: null,
    levelIndex: 0,
    score: 0,
    coins: 0,
    lives: 3,
    timeLeft: 400,
    timeAcc: 0,
    worldLabel: '1-1',
    clearTimer: 0,
    clearBonus: 0,
    dieTimer: 0,
    startBuffer: 0
  };

  function worldLabel(i) { return '1-' + (i + 1); }

  function startGame() {
    game.score = 0;
    game.coins = 0;
    game.lives = 3;
    game.levelIndex = 0;
    loadLevel(0, true);
  }

  function loadLevel(i, resetTime) {
    game.levelIndex = i;
    game.world = createWorld(i);
    game.worldLabel = worldLabel(i);
    game.mode = 'playing';
    game.timeLeft = game.world.timeMax;
    game.timeAcc = 0;
    game.clearTimer = 0;
    game.clearBonus = 0;
    game.dieTimer = 0;
    /* drop player onto ground */
    const p = game.world.player;
    p.vy = 0;
    for (let n = 0; n < 24 && !p.onGround; n++) {
      p.vy = 2;
      Physics.move(p, game.world);
    }
    p.vy = 0;
  }

  function respawn() {
    loadLevel(game.levelIndex, true);
  }

  function collidePlayerWorld(world) {
    const p = world.player;
    if (p.dead || p.win) return;

    for (let i = 0; i < world.muds.length; i++) {
      const e = world.muds[i];
      if (!e.alive) continue;
      if (!Physics.aabb(p, e)) continue;
      const fromAbove = p.vy > 0.15 && (p.y + p.h) <= e.y + e.h * 0.55;
      if (fromAbove) {
        Ent.stompMud(e, p, world);
      } else {
        Ent.hurtPlayer(p);
      }
    }

    for (let i = 0; i < world.coins.length; i++) {
      const c = world.coins[i];
      if (!c.alive) continue;
      if (Physics.aabb(p, c)) {
        c.alive = false;
        Sfx.coin();
        world.addCoin(1, 200);
        world.spawnScore(c.x, c.y, 200);
      }
    }

    for (let i = 0; i < world.berries.length; i++) {
      const b = world.berries[i];
      if (!b.alive) continue;
      if (Physics.aabb(p, b)) {
        b.alive = false;
        if (p.big) {
          world.addScore(1000);
          world.spawnScore(b.x, b.y, 1000);
        } else {
          Ent.setSize(p, true);
          world.addScore(1000);
          world.spawnScore(b.x, b.y, 1000);
        }
        Sfx.power();
      }
    }

    if (world.flag) {
      const fx = world.flag.x;
      if (p.x + p.w > fx + 4 && p.x < fx + 12) {
        beginClear(world);
      }
    }
  }

  function beginClear(world) {
    const p = world.player;
    if (p.win) return;
    p.win = true;
    p.vx = 0;
    Sfx.flag();
    game.mode = 'clear';
    game.clearBonus = game.timeLeft * 10;
    game.score += game.clearBonus;
    game.clearTimer = 180;
  }

  function updateFx(world) {
    if (world.bump) {
      world.bump.t--;
      if (world.bump.t <= 0) world.bump = null;
    }
    for (let i = world.popCoins.length - 1; i >= 0; i--) {
      const c = world.popCoins[i];
      c.y += c.vy;
      c.vy += 0.25;
      c.life--;
      if (c.life <= 0) world.popCoins.splice(i, 1);
    }
    for (let i = world.bits.length - 1; i >= 0; i--) {
      const b = world.bits[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.28;
      b.life--;
      if (b.life <= 0) world.bits.splice(i, 1);
    }
    for (let i = world.floaters.length - 1; i >= 0; i--) {
      const f = world.floaters[i];
      f.y -= 0.6;
      f.life--;
      if (f.life <= 0) world.floaters.splice(i, 1);
    }
    if (game.mode === 'clear' && world.flagSlide < 80) world.flagSlide += 1.4;
  }

  function updatePlaying() {
    const world = game.world;
    const p = world.player;
    Ent.updatePlayer(p, world, Input);

    for (let i = 0; i < world.muds.length; i++) {
      const e = world.muds[i];
      if (Math.abs(e.x - p.x) < AT.VIEW_W + 40) Ent.updateMud(e, world);
    }
    for (let i = 0; i < world.berries.length; i++) Ent.updateBerry(world.berries[i], world);

    collidePlayerWorld(world);
    updateFx(world);

    if (p.dead && game.mode === 'playing') {
      game.mode = 'dying';
      game.dieTimer = 120;
    }

    game.timeAcc += DT;
    if (game.timeAcc >= 0.45) {
      game.timeAcc = 0;
      if (game.mode === 'playing' && !p.win) {
        game.timeLeft--;
        if (game.timeLeft === 100) Sfx.timewarn();
        if (game.timeLeft <= 0) {
          game.timeLeft = 0;
          Ent.killPlayer(p, false);
          game.mode = 'dying';
          game.dieTimer = 120;
        }
      }
    }
  }

  function updateDying() {
    const world = game.world;
    Ent.updatePlayer(world.player, world, Input);
    updateFx(world);
    game.dieTimer--;
    if (game.dieTimer <= 0) {
      game.lives--;
      if (game.lives <= 0) {
        game.mode = 'gameover';
        game.world = world;
      } else {
        respawn();
      }
    }
  }

  function updateClear() {
    const world = game.world;
    const p = world.player;
    p.dir = 1;
    p.vx = 1.1;
    Physics.applyGravity(p, false);
    Physics.move(p, world);
    p.frame++;
    updateFx(world);
    game.clearTimer--;
    if (game.clearTimer === 120) Sfx.clear();
    if (game.clearTimer <= 0) {
      if (game.levelIndex + 1 < Levels.count) {
        loadLevel(game.levelIndex + 1, true);
      } else {
        game.mode = 'win';
        Sfx.win();
      }
    }
  }

  function update() {
    if (game.mode === 'title') {
      if (Input.pressed('start') || Input.pressed('jump')) {
        Sfx.unlock();
        Sfx.coin();
        startGame();
      }
    } else if (game.mode === 'playing') {
      if (Input.pressed('pause')) game.mode = 'pause';
      else updatePlaying();
    } else if (game.mode === 'pause') {
      if (Input.pressed('pause') || Input.pressed('start') || Input.pressed('jump')) game.mode = 'playing';
    } else if (game.mode === 'dying') {
      updateDying();
    } else if (game.mode === 'clear') {
      updateClear();
    } else if (game.mode === 'gameover' || game.mode === 'win') {
      if (Input.pressed('start') || Input.pressed('jump')) {
        game.mode = 'title';
        game.world = null;
      }
    }
    Input.tick();
  }

  let acc = 0;
  let last = 0;
  let renderer = null;

  function frame(ts) {
    if (!last) last = ts;
    let delta = (ts - last) / 1000;
    last = ts;
    if (delta > 0.05) delta = 0.05;
    acc += delta;
    while (acc >= DT) {
      update();
      acc -= DT;
    }
    Renderer.render(renderer, game);
    requestAnimationFrame(frame);
  }

  function boot(canvas) {
    renderer = Renderer.create(canvas);
    Input.hookTouch();
    requestAnimationFrame(frame);
  }

  global.Game = { boot, game };
})(window);
