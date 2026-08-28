/* Pixel art drawn with canvas rectangles — original characters */
(function (global) {
  function px(ctx, x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x | 0, y | 0, w, h);
  }

  function drawPip(ctx, x, y, big, dir, frame, blink, invuln) {
    if (invuln && ((frame / 2) | 0) % 2 === 0) return;
    const s = big ? 2 : 1;
    const ox = dir < 0 ? (big ? 14 : 12) : 0;
    const flip = dir < 0;
    ctx.save();
    ctx.translate((x | 0) + (flip ? (big ? 14 : 12) : 0), y | 0);
    if (flip) ctx.scale(-1, 1);

    const bob = (frame >> 3) % 2;
    const fy = big ? bob : 0;

    if (big) {
      px(ctx, 3, 2 + fy, 8, 5, '#3cb040');
      px(ctx, 2, 4 + fy, 10, 3, '#2a8828');
      px(ctx, 5, 0 + fy, 4, 3, '#58d050');
      px(ctx, 2, 6 + fy, 10, 8, '#f07828');
      px(ctx, 3, 14 + fy, 8, 12, '#e06018');
      px(ctx, 4, 8 + fy, 3, 3, '#fff8e0');
      px(ctx, 5, 9 + fy, 2, 2, '#201810');
      px(ctx, 2, 26, 4, 4, '#783010');
      px(ctx, 8, 26, 4, 4, '#783010');
      px(ctx, 1, 16 + fy, 3, 5, '#f07828');
      px(ctx, 10, 16 + fy, 3, 5, '#f07828');
    } else {
      px(ctx, 2, 1 + fy, 8, 4, '#3cb040');
      px(ctx, 4, 0 + fy, 4, 2, '#58d050');
      px(ctx, 2, 4 + fy, 8, 7, '#f07828');
      px(ctx, 3, 6 + fy, 3, 3, '#fff8e0');
      px(ctx, 4, 7 + fy, 2, 2, '#201810');
      px(ctx, 2, 11, 3, 3, '#783010');
      px(ctx, 7, 11, 3, 3, '#783010');
    }
    ctx.restore();
  }

  function drawMud(ctx, x, y, frame, squish, dead) {
    const ox = x | 0, oy = y | 0;
    if (dead) {
      px(ctx, ox + 1, oy + 10, 14, 6, '#6b3a18');
      px(ctx, ox + 3, oy + 11, 2, 2, '#201810');
      px(ctx, ox + 10, oy + 11, 2, 2, '#201810');
      return;
    }
    const wlk = (frame >> 3) % 2;
    const h = squish ? 10 : 14;
    const yo = squish ? 6 : 2;
    px(ctx, ox + 2, oy + yo, 12, h, '#8a4a20');
    px(ctx, ox + 1, oy + yo + 2, 14, h - 4, '#8a4a20');
    px(ctx, ox + 3, oy + yo + 1, 10, 4, '#a05a28');
    px(ctx, ox + 4, oy + yo + 4, 3, 3, '#fff8e0');
    px(ctx, ox + 9, oy + yo + 4, 3, 3, '#fff8e0');
    px(ctx, ox + 5, oy + yo + 5, 2, 2, '#201810');
    px(ctx, ox + 10, oy + yo + 5, 2, 2, '#201810');
    px(ctx, ox + 6, oy + yo + 9, 4, 2, '#201810');
    px(ctx, ox + 2 + wlk * 2, oy + yo + h, 4, 2, '#5a3010');
    px(ctx, ox + 10 - wlk * 2, oy + yo + h, 4, 2, '#5a3010');
  }

  function drawBerry(ctx, x, y, frame) {
    const ox = x | 0, oy = (y | 0) + ((frame >> 4) % 2);
    px(ctx, ox + 4, oy + 2, 8, 10, '#e03030');
    px(ctx, ox + 3, oy + 4, 10, 7, '#c02020');
    px(ctx, ox + 5, oy + 4, 3, 3, '#ff8080');
    px(ctx, ox + 6, oy + 0, 4, 3, '#30a028');
    px(ctx, ox + 8, oy + 1, 4, 2, '#48c038');
    px(ctx, ox + 4, oy + 12, 3, 3, '#fff0e0');
    px(ctx, ox + 9, oy + 12, 3, 3, '#fff0e0');
  }

  function drawAcorn(ctx, x, y, frame) {
    const ox = x | 0, oy = (y | 0) + ((frame >> 4) % 2);
    px(ctx, ox + 5, oy + 2, 6, 3, '#8a5020');
    px(ctx, ox + 4, oy + 4, 8, 3, '#a06828');
    px(ctx, ox + 5, oy + 6, 6, 7, '#fcbc3c');
    px(ctx, ox + 6, oy + 7, 2, 2, '#fff8c0');
    px(ctx, ox + 7, oy + 13, 2, 2, '#8a5020');
  }

  function drawBrickBits(ctx, x, y, pal) {
    px(ctx, x, y, 4, 4, pal.brick);
    px(ctx, x + 1, y + 1, 2, 2, pal.brickDark);
  }

  function tilePal(theme) { return AT.COLORS[theme] || AT.COLORS.overworld; }

  function drawTile(ctx, id, tx, ty, theme, frame, bump) {
    const pal = tilePal(theme);
    const x = tx * AT.TILE;
    const y = ty * AT.TILE + (bump || 0);
    const T = AT.T;

    switch (id) {
      case T.GROUND:
      case T.GRASS:
        px(ctx, x, y, 16, 16, pal.dirt);
        px(ctx, x, y, 16, 4, pal.grass);
        px(ctx, x + 2, y + 1, 3, 2, '#80e050');
        px(ctx, x + 9, y + 1, 4, 2, '#80e050');
        px(ctx, x + 4, y + 8, 2, 2, '#783010');
        px(ctx, x + 11, y + 12, 2, 2, '#783010');
        break;
      case T.DIRT:
        px(ctx, x, y, 16, 16, pal.dirt);
        px(ctx, x + 3, y + 4, 2, 2, '#783010');
        px(ctx, x + 10, y + 10, 3, 2, '#783010');
        break;
      case T.BRICK:
        px(ctx, x, y, 16, 16, pal.brick);
        px(ctx, x, y, 16, 1, pal.brickDark);
        px(ctx, x, y + 7, 16, 2, pal.brickDark);
        px(ctx, x, y + 15, 16, 1, pal.brickDark);
        px(ctx, x + 7, y, 2, 7, pal.brickDark);
        px(ctx, x + 3, y + 8, 2, 7, pal.brickDark);
        px(ctx, x + 12, y + 8, 2, 7, pal.brickDark);
        break;
      case T.STONE:
      case T.HARD:
      case T.CEILING:
        px(ctx, x, y, 16, 16, pal.hard);
        px(ctx, x, y, 16, 1, '#707070');
        px(ctx, x, y + 15, 16, 1, '#505050');
        px(ctx, x + 1, y + 2, 6, 5, '#e8e8e8');
        px(ctx, x + 9, y + 8, 5, 4, '#888888');
        break;
      case T.QCOIN:
      case T.QBERRY: {
        px(ctx, x, y, 16, 16, pal.qBlock);
        px(ctx, x + 1, y + 1, 14, 14, '#e09020');
        px(ctx, x, y, 16, 1, '#ffe080');
        px(ctx, x + 2, y + 2, 2, 2, '#fff0c0');
        px(ctx, x + 13, y + 13, 2, 2, '#a06010');
        const flash = ((frame >> 4) % 4) !== 3;
        if (flash) {
          px(ctx, x + 6, y + 3, 4, 3, '#201810');
          px(ctx, x + 10, y + 6, 3, 3, '#201810');
          px(ctx, x + 6, y + 8, 4, 2, '#201810');
          px(ctx, x + 7, y + 12, 2, 2, '#201810');
        }
        break;
      }
      case T.USED:
        px(ctx, x, y, 16, 16, pal.used);
        px(ctx, x + 1, y + 1, 14, 14, '#a06020');
        px(ctx, x + 3, y + 3, 2, 2, '#704010');
        break;
      case T.PIPE_TL:
        px(ctx, x + 1, y, 15, 16, pal.pipe);
        px(ctx, x, y, 16, 4, pal.pipe);
        px(ctx, x, y, 2, 4, pal.pipeDark);
        px(ctx, x + 3, y + 4, 3, 12, '#80f060');
        px(ctx, x + 13, y, 3, 16, pal.pipeDark);
        break;
      case T.PIPE_TR:
        px(ctx, x, y, 15, 16, pal.pipe);
        px(ctx, x, y, 16, 4, pal.pipe);
        px(ctx, x + 14, y, 2, 4, pal.pipeDark);
        px(ctx, x + 12, y + 4, 2, 12, pal.pipeDark);
        px(ctx, x + 2, y + 5, 2, 10, '#80f060');
        break;
      case T.PIPE_BL:
        px(ctx, x + 2, y, 14, 16, pal.pipe);
        px(ctx, x + 4, y, 3, 16, '#80f060');
        px(ctx, x + 13, y, 3, 16, pal.pipeDark);
        break;
      case T.PIPE_BR:
        px(ctx, x, y, 14, 16, pal.pipe);
        px(ctx, x + 1, y, 2, 16, '#80f060');
        px(ctx, x + 12, y, 2, 16, pal.pipeDark);
        break;
      case T.FLAG:
        px(ctx, x + 7, y, 2, 16, '#e8e0d0');
        px(ctx, x + 6, y, 1, 16, '#c0b8a0');
        break;
      case T.FLAGTOP:
        px(ctx, x + 7, y + 4, 2, 12, '#e8e0d0');
        px(ctx, x + 4, y + 1, 8, 8, '#fcbc3c');
        px(ctx, x + 6, y + 3, 4, 4, '#fff0a0');
        px(ctx, x + 7, y, 2, 2, '#fcbc3c');
        px(ctx, x + 3, y + 4, 2, 2, '#fcbc3c');
        px(ctx, x + 11, y + 4, 2, 2, '#fcbc3c');
        break;
      case T.BUSH:
        px(ctx, x + 2, y + 8, 12, 8, '#28a018');
        px(ctx, x + 4, y + 4, 8, 8, '#38c020');
        px(ctx, x + 6, y + 6, 3, 2, '#80e050');
        break;
      case T.HILL:
        px(ctx, x, y + 6, 16, 10, '#20a010');
        px(ctx, x + 3, y + 2, 10, 8, '#28b818');
        break;
      default:
        break;
    }
  }

  function drawFlagBanner(ctx, poleX, topY, slideY) {
    const x = (poleX | 0) + 9;
    const y = (topY | 0) + 10 + (slideY || 0);
    px(ctx, x, y, 14, 10, '#e03838');
    px(ctx, x, y + 10, 10, 2, '#c02020');
    px(ctx, x + 3, y + 3, 4, 4, '#fff8e0');
    px(ctx, x + 4, y + 4, 2, 2, '#fcbc3c');
  }

  function drawHut(ctx, x, y) {
    px(ctx, x + 4, y + 8, 28, 24, '#b07030');
    px(ctx, x, y + 4, 36, 10, '#883818');
    px(ctx, x + 8, y, 20, 8, '#a04018');
    px(ctx, x + 14, y + 16, 8, 16, '#503010');
    px(ctx, x + 8, y + 14, 6, 6, '#80e8ff');
    px(ctx, x + 24, y + 4, 4, 10, '#606060');
  }

  function drawCloud(ctx, x, y) {
    px(ctx, x + 6, y + 4, 20, 10, '#f0f4ff');
    px(ctx, x + 2, y + 8, 28, 8, '#f0f4ff');
    px(ctx, x + 10, y + 2, 12, 8, '#ffffff');
  }

  function drawHillBg(ctx, x, y, w, h, col) {
    px(ctx, x, y + h / 2, w, h / 2, col);
    px(ctx, x + w * 0.2, y, w * 0.6, h, col);
  }

  function drawFont(ctx, text, x, y, color, scale) {
    scale = scale || 1;
    ctx.fillStyle = color || '#fff';
    ctx.font = (8 * scale) + 'px monospace';
    ctx.imageSmoothingEnabled = false;
    ctx.fillText(text, x | 0, y | 0);
  }

  global.Sprites = {
    px, drawPip, drawMud, drawBerry, drawAcorn, drawTile, drawFlagBanner,
    drawHut, drawCloud, drawHillBg, drawFont, drawBrickBits
  };
})(window);
