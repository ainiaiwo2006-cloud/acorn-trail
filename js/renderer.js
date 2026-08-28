/* Camera + integer-scale blit */
(function (global) {
  const { TILE, VIEW_W, VIEW_H, SCALE, T } = AT;
  const S = Sprites;

  function create(canvas) {
    canvas.width = VIEW_W * SCALE;
    canvas.height = VIEW_H * SCALE;
    const screen = canvas.getContext('2d');
    const view = document.createElement('canvas');
    view.width = VIEW_W;
    view.height = VIEW_H;
    const ctx = view.getContext('2d');
    screen.imageSmoothingEnabled = false;
    ctx.imageSmoothingEnabled = false;
    return { canvas, screen, view, ctx, camX: 0, camY: 0, frame: 0 };
  }

  function follow(r, player, world) {
    let x = player.x + player.w / 2 - VIEW_W * 0.4;
    const max = Math.max(0, world.w * TILE - VIEW_W);
    r.camX = Physics.clamp(x, 0, max);
    r.camY = 0;
  }

  function drawBg(r, world) {
    const ctx = r.ctx;
    const pal = AT.COLORS[world.theme];
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, pal.skyTop);
    g.addColorStop(1, pal.skyBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    if (world.theme === 'overworld') {
      const par = r.camX * 0.3;
      S.drawHillBg(ctx, 20 - (par % 180), 150, 90, 50, '#3cb028');
      S.drawHillBg(ctx, 140 - ((par + 60) % 220), 165, 110, 40, '#2a9a18');
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 90 + 40) - r.camX * 0.2) % (VIEW_W + 60) - 30;
        S.drawCloud(ctx, cx, 18 + (i % 3) * 16);
      }
    } else {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = '#101028';
      for (let i = 0; i < 12; i++) {
        const sx = ((i * 37 + 10) - r.camX * 0.15) % VIEW_W;
        ctx.fillRect(sx, 20 + (i * 17) % 180, 2, 2);
      }
    }
  }

  function drawWorld(r, world) {
    const ctx = r.ctx;
    const c0 = Math.max(0, Math.floor(r.camX / TILE) - 1);
    const c1 = Math.min(world.w - 1, Math.floor((r.camX + VIEW_W) / TILE) + 1);
    ctx.save();
    ctx.translate(-Math.floor(r.camX), -Math.floor(r.camY));
    for (let row = 0; row < world.h; row++) {
      for (let col = c0; col <= c1; col++) {
        const id = world.tiles[row][col];
        if (!id) continue;
        let bump = 0;
        if (world.bump && world.bump.c === col && world.bump.r === row) {
          bump = -Math.sin((1 - world.bump.t / 8) * Math.PI) * 4;
        }
        S.drawTile(ctx, id, col, row, world.theme, r.frame, bump);
      }
    }
    if (world.flag) {
      const fx = world.flag.x;
      const top = 6 * TILE;
      S.drawFlagBanner(ctx, fx, top, world.flagSlide || 0);
      if (world.theme === 'overworld') {
        S.drawHut(ctx, world.w * TILE - 56, VIEW_H - 3 * TILE - 32);
      }
    }
    ctx.restore();
  }

  function drawEntities(r, world) {
    const ctx = r.ctx;
    ctx.save();
    ctx.translate(-Math.floor(r.camX), -Math.floor(r.camY));

    for (let i = 0; i < world.coins.length; i++) {
      const c = world.coins[i];
      if (c.alive) S.drawAcorn(ctx, c.x, c.y, r.frame + i * 3);
    }
    for (let i = 0; i < world.popCoins.length; i++) {
      const c = world.popCoins[i];
      S.drawAcorn(ctx, c.x, c.y, r.frame);
    }
    for (let i = 0; i < world.berries.length; i++) {
      const b = world.berries[i];
      if (b.alive) S.drawBerry(ctx, b.x, b.y, r.frame);
    }
    for (let i = 0; i < world.muds.length; i++) {
      const e = world.muds[i];
      if (e.alive || e.squish > 0) S.drawMud(ctx, e.x, e.y, r.frame, e.squish > 0 && !e.alive, !e.alive);
    }
    for (let i = 0; i < world.bits.length; i++) {
      const b = world.bits[i];
      S.drawBrickBits(ctx, b.x, b.y, AT.COLORS[world.theme]);
    }
    const p = world.player;
    S.drawPip(ctx, p.x, p.y, p.big, p.dir, p.frame, false, p.invuln > 0 && !p.dead);

    for (let i = 0; i < world.floaters.length; i++) {
      const f = world.floaters[i];
      ctx.fillStyle = '#fff';
      ctx.font = '8px monospace';
      ctx.fillText(f.text, f.x | 0, f.y | 0);
    }
    ctx.restore();
  }

  function pad(n, w) {
    let s = String(Math.max(0, n | 0));
    while (s.length < w) s = '0' + s;
    return s;
  }

  function drawHud(r, game) {
    const ctx = r.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, 0, VIEW_W, 22);
    ctx.fillStyle = '#fff';
    ctx.font = '8px monospace';
    ctx.fillText('PIP', 8, 10);
    ctx.fillText(pad(game.score, 6), 8, 19);
    ctx.fillText('ACORN', 64, 10);
    ctx.fillText('x' + pad(game.coins, 2), 72, 19);
    ctx.fillText('WORLD', 120, 10);
    ctx.fillText(game.worldLabel, 128, 19);
    ctx.fillText('TIME', 176, 10);
    ctx.fillStyle = game.timeLeft <= 100 ? '#fcbc3c' : '#fff';
    ctx.fillText(pad(game.timeLeft, 3), 184, 19);
    ctx.fillStyle = '#fff';
    ctx.fillText('x' + game.lives, 228, 19);
    S.drawPip(ctx, 214, 6, false, 1, r.frame, false, false);
  }

  function drawOverlay(r, mode, game) {
    const ctx = r.ctx;
    if (mode === 'title') {
      const pal = AT.COLORS.overworld;
      const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      g.addColorStop(0, pal.skyTop);
      g.addColorStop(1, pal.skyBot);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      S.drawHillBg(ctx, 20, 150, 100, 55, '#3cb028');
      S.drawHillBg(ctx, 140, 165, 120, 45, '#2a9a18');
      S.drawCloud(ctx, 30, 28);
      S.drawCloud(ctx, 160, 40);
      for (let x = 0; x < 16; x++) {
        S.drawTile(ctx, T.GROUND, x, 13, 'overworld', r.frame, 0);
        S.drawTile(ctx, T.DIRT, x, 14, 'overworld', r.frame, 0);
      }
      S.drawPip(ctx, 40 + ((r.frame >> 3) % 2), 13 * TILE - 14, false, 1, r.frame, false, false);
      S.drawMud(ctx, 200, 13 * TILE - 14, r.frame, false, false);
      S.drawAcorn(ctx, 80, 80, r.frame);

      ctx.fillStyle = '#201810';
      ctx.fillRect(38, 52, 180, 28);
      ctx.fillStyle = '#fcbc3c';
      ctx.font = '16px monospace';
      ctx.fillText('ACORN TRAIL', 58, 72);
      ctx.fillStyle = '#fff';
      ctx.font = '8px monospace';
      ctx.fillText('starring PIP', 92, 92);
      if (((r.frame >> 4) % 2) === 0) {
        ctx.fillText('PRESS ENTER / SPACE', 64, 130);
      }
      ctx.fillStyle = '#e8f0ff';
      ctx.fillText('Arrows / WASD  move', 68, 168);
      ctx.fillText('Space / K / Up  jump', 64, 180);
      ctx.fillText('Stomp Muds  grab Acorns', 56, 192);
    } else if (mode === 'gameover') {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = '#fff';
      ctx.font = '12px monospace';
      ctx.fillText('GAME OVER', 88, 110);
      ctx.font = '8px monospace';
      ctx.fillText('Press Enter to return', 64, 140);
    } else if (mode === 'win') {
      ctx.fillStyle = 'rgba(16,40,80,0.55)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = '#fcbc3c';
      ctx.font = '12px monospace';
      ctx.fillText('TRAIL COMPLETE', 68, 90);
      ctx.fillStyle = '#fff';
      ctx.font = '8px monospace';
      ctx.fillText('Pip found the Sky Seed!', 56, 112);
      ctx.fillText('SCORE  ' + pad(game.score, 6), 88, 136);
      ctx.fillText('Press Enter to play again', 52, 168);
    } else if (mode === 'clear') {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(40, 70, 176, 70);
      ctx.fillStyle = '#fcbc3c';
      ctx.font = '10px monospace';
      ctx.fillText('COURSE CLEAR', 80, 96);
      ctx.fillStyle = '#fff';
      ctx.font = '8px monospace';
      ctx.fillText('Time bonus  ' + game.clearBonus, 80, 118);
    } else if (mode === 'dying' || mode === 'playing') {
      /* hud only */
    } else if (mode === 'pause') {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = '#fff';
      ctx.font = '12px monospace';
      ctx.fillText('PAUSED', 100, 120);
    }
  }

  function present(r) {
    const s = r.screen;
    s.imageSmoothingEnabled = false;
    s.drawImage(r.view, 0, 0, VIEW_W, VIEW_H, 0, 0, VIEW_W * SCALE, VIEW_H * SCALE);
  }

  function render(r, game) {
    r.frame++;
    const ctx = r.ctx;
    ctx.imageSmoothingEnabled = false;
    if (game.mode === 'title') {
      drawOverlay(r, 'title', game);
    } else if (game.world) {
      follow(r, game.world.player, game.world);
      drawBg(r, game.world);
      drawWorld(r, game.world);
      drawEntities(r, game.world);
      drawHud(r, game);
      if (game.mode !== 'playing') drawOverlay(r, game.mode, game);
    } else {
      drawOverlay(r, game.mode, game);
    }
    present(r);
  }

  global.Renderer = { create, render };
})(window);
