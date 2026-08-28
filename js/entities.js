/* Player, enemies, items, particles */
(function (global) {
  const { TILE, T, PHYS, BUMPABLE } = AT;
  const P = Physics;

  function makePlayer(x, y) {
    return {
      kind: 'player',
      x, y, w: 12, h: 14,
      vx: 0, vy: 0,
      dir: 1,
      big: false,
      onGround: false,
      jumping: false,
      invuln: 0,
      dead: false,
      win: false,
      frame: 0,
      coyote: 0,
      jumpBuf: 0
    };
  }

  function setSize(p, big) {
    const bottom = p.y + p.h;
    p.big = big;
    p.w = big ? 14 : 12;
    p.h = big ? 30 : 14;
    p.y = bottom - p.h;
  }

  function updatePlayer(p, world, input) {
    if (p.dead || p.win) {
      if (p.dead) {
        p.vy += PHYS.GRAVITY * 0.7;
        if (p.vy > 7) p.vy = 7;
        p.y += p.vy;
      }
      p.frame++;
      return;
    }

    if (p.invuln > 0) p.invuln--;
    p.frame++;

    const left = input.down('left');
    const right = input.down('right');
    const jumpHeld = input.down('jump') || input.down('up');
    if (input.pressed('jump') || input.pressed('up')) p.jumpBuf = 8;
    if (p.jumpBuf > 0) p.jumpBuf--;
    if (p.onGround) p.coyote = 6;
    else if (p.coyote > 0) p.coyote--;

    const accel = p.onGround ? PHYS.ACCEL : PHYS.AIR_ACCEL;
    const max = (left || right) ? PHYS.MAX_RUN : PHYS.MAX_WALK;

    if (left && !right) {
      p.vx -= accel;
      if (p.onGround && p.vx > PHYS.MIN_SKID) p.vx -= accel;
      p.dir = -1;
    } else if (right && !left) {
      p.vx += accel;
      if (p.onGround && p.vx < -PHYS.MIN_SKID) p.vx += accel;
      p.dir = 1;
    } else {
      p.vx *= p.onGround ? PHYS.FRICTION : PHYS.AIR_FRICTION;
      if (Math.abs(p.vx) < 0.05) p.vx = 0;
    }
    if (p.vx > PHYS.MAX_RUN) p.vx = PHYS.MAX_RUN;
    if (p.vx < -PHYS.MAX_RUN) p.vx = -PHYS.MAX_RUN;

    if (p.jumpBuf > 0 && p.coyote > 0) {
      p.vy = PHYS.JUMP_V;
      p.onGround = false;
      p.coyote = 0;
      p.jumpBuf = 0;
      p.jumping = true;
      Sfx.jump();
    }

    P.applyGravity(p, jumpHeld);
    if (!jumpHeld && p.vy < -2.2) p.vy = -2.2;

    P.move(p, world);

    if (p.hitCeiling && p.ceilingHits) {
      bumpTiles(p, world, p.ceilingHits);
    }

    if (p.y > world.h * TILE + 8) {
      killPlayer(p, true);
    }
  }

  function bumpTiles(p, world, hits) {
    let best = null;
    let bestD = 1e9;
    const cx = p.x + p.w / 2;
    for (let i = 0; i < hits.length; i++) {
      const t = hits[i];
      if (!BUMPABLE.has(t.id) && t.id !== AT.T.USED && t.id !== AT.T.HARD && t.id !== AT.T.STONE && t.id !== AT.T.GROUND) continue;
      const d = Math.abs(t.x + 8 - cx);
      if (d < bestD) { bestD = d; best = t; }
    }
    if (!best) return;
    world.bump = { c: best.c, r: best.r, t: 8 };
    const id = best.id;
    if (id === T.QCOIN || id === T.QBERRY) {
      world.tiles[best.r][best.c] = T.USED;
      if (id === T.QBERRY) {
        world.spawnBerry(best.c * TILE, best.r * TILE - TILE);
        Sfx.power();
      } else {
        world.spawnPopCoin(best.c * TILE, best.r * TILE);
        Sfx.coin();
        world.addCoin(1, 200);
      }
    } else if (id === T.BRICK) {
      if (p.big) {
        world.tiles[best.r][best.c] = T.AIR;
        world.spawnBrickBits(best.c * TILE, best.r * TILE);
        Sfx.break();
        world.addScore(50);
      } else {
        Sfx.bump();
      }
    } else {
      Sfx.bump();
    }
  }

  function killPlayer(p, pit) {
    if (p.dead) return;
    p.dead = true;
    p.vx = 0;
    p.vy = pit ? 0 : -5.5;
    Sfx.die();
  }

  function hurtPlayer(p) {
    if (p.invuln > 0 || p.dead || p.win) return false;
    if (p.big) {
      setSize(p, false);
      p.invuln = 90;
      Sfx.hurt();
      return false;
    }
    killPlayer(p, false);
    return true;
  }

  function makeMud(x, y) {
    return {
      kind: 'mud',
      x: x + 1, y: y + 2, w: 14, h: 14,
      vx: -0.55, vy: 0,
      alive: true,
      squish: 0,
      frame: 0,
      onGround: false
    };
  }

  function updateMud(e, world) {
    e.frame++;
    if (!e.alive) {
      if (e.squish > 0) e.squish--;
      return;
    }
    e.vy += PHYS.GRAVITY;
    if (e.vy > PHYS.MAX_FALL) e.vy = PHYS.MAX_FALL;
    P.move(e, world);
    if (e.hitWall) e.vx = -e.vx;
    if (e.y > world.h * TILE + 16) { e.alive = false; e.squish = 0; }
  }

  function stompMud(e, player, world) {
    e.alive = false;
    e.squish = 18;
    player.vy = PHYS.STOMP_BOUNCE;
    Sfx.stomp();
    world.addScore(100);
    world.spawnScore(e.x, e.y, 100);
  }

  function makeBerry(x, y) {
    return {
      kind: 'berry',
      x: x + 1, y: y, w: 14, h: 14,
      vx: 0.85, vy: -2.2,
      emerge: 16,
      frame: 0,
      alive: true
    };
  }

  function updateBerry(b, world) {
    b.frame++;
    if (b.emerge > 0) {
      b.emerge--;
      b.y -= 1;
      return;
    }
    b.vy += PHYS.GRAVITY;
    if (b.vy > 4) b.vy = 4;
    P.move(b, world);
    if (b.hitWall) b.vx = -b.vx;
  }

  function makeCoin(x, y) {
    return { kind: 'coin', x: x + 2, y: y + 2, w: 12, h: 12, frame: 0, alive: true };
  }

  function makePopCoin(x, y) {
    return { kind: 'popcoin', x: x + 2, y: y - 8, w: 12, h: 12, life: 22, vy: -3 };
  }

  function makeBits(x, y) {
    const bits = [];
    const dirs = [[-1.6, -4], [1.6, -4], [-2.2, -2.4], [2.2, -2.4]];
    for (let i = 0; i < 4; i++) {
      bits.push({ x: x + 6, y: y + 6, vx: dirs[i][0], vy: dirs[i][1], life: 28 });
    }
    return bits;
  }

  function makeFloater(x, y, text) {
    return { x, y, text: String(text), life: 40 };
  }

  global.Ent = {
    makePlayer, setSize, updatePlayer, hurtPlayer, killPlayer,
    makeMud, updateMud, stompMud,
    makeBerry, updateBerry,
    makeCoin, makePopCoin, makeBits, makeFloater
  };
})(window);
