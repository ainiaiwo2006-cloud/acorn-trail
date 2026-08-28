/* Acorn Trail — shared constants */
(function (global) {
  const TILE = 16;
  const VIEW_W = 256;
  const VIEW_H = 240;
  const SCALE = 3;
  const FPS = 60;
  const DT = 1 / FPS;

  const T = {
    AIR: 0,
    SOLID: 1,
    GRASS: 2,
    BRICK: 3,
    QCOIN: 4,
    QBERRY: 5,
    USED: 6,
    PIPE_TL: 7,
    PIPE_TR: 8,
    PIPE_BL: 9,
    PIPE_BR: 10,
    HARD: 11,
    FLAG: 12,
    FLAGTOP: 13,
    BUSH: 14,
    HILL: 15,
    GROUND: 16,
    DIRT: 17,
    STONE: 18,
    CEILING: 19
  };

  const SOLID = new Set([
    T.SOLID, T.GRASS, T.BRICK, T.QCOIN, T.QBERRY, T.USED,
    T.PIPE_TL, T.PIPE_TR, T.PIPE_BL, T.PIPE_BR, T.HARD,
    T.GROUND, T.DIRT, T.STONE, T.CEILING
  ]);

  const BUMPABLE = new Set([T.BRICK, T.QCOIN, T.QBERRY]);

  const CHAR_TILE = {
    '.': T.AIR,
    '#': T.GROUND,
    'D': T.DIRT,
    'G': T.GRASS,
    'B': T.BRICK,
    '?': T.QCOIN,
    '!': T.QBERRY,
    'H': T.HARD,
    'X': T.USED,
    'p': T.PIPE_TL,
    'q': T.PIPE_TR,
    'a': T.PIPE_BL,
    'b': T.PIPE_BR,
    'F': T.FLAG,
    'T': T.FLAGTOP,
    'u': T.BUSH,
    'n': T.HILL,
    'S': T.STONE,
    '=': T.CEILING
  };

  const PHYS = {
    GRAVITY: 0.48,
    HOLD_GRAVITY: 0.24,
    MAX_FALL: 6.8,
    JUMP_V: -5.85,
    STOMP_BOUNCE: -3.8,
    ACCEL: 0.22,
    AIR_ACCEL: 0.18,
    FRICTION: 0.82,
    AIR_FRICTION: 0.96,
    MAX_WALK: 1.55,
    MAX_RUN: 2.45,
    MIN_SKID: 0.6
  };

  const COLORS = {
    overworld: {
      skyTop: '#5c94fc',
      skyBot: '#b8d4ff',
      ground: '#c84c0c',
      grass: '#3cb818',
      dirt: '#a83c08',
      brick: '#d06030',
      brickDark: '#883010',
      hard: '#c0c0c0',
      pipe: '#20b820',
      pipeDark: '#107010',
      qBlock: '#fcbc3c',
      used: '#c87828'
    },
    under: {
      skyTop: '#000000',
      skyBot: '#181830',
      ground: '#7058d0',
      grass: '#8870e8',
      dirt: '#5040a0',
      brick: '#7058d0',
      brickDark: '#382878',
      hard: '#a098c8',
      pipe: '#209820',
      pipeDark: '#085808',
      qBlock: '#fcbc3c',
      used: '#8870b0'
    }
  };

  global.AT = {
    TILE, VIEW_W, VIEW_H, SCALE, FPS, DT, T, SOLID, BUMPABLE, CHAR_TILE, PHYS, COLORS
  };
})(window);
