/* Tile AABB physics — snappy, not floaty */
(function (global) {
  const { TILE, SOLID } = AT;

  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function tileAt(world, c, r) {
    if (r < 0 || c < 0 || c >= world.w || r >= world.h) return 0;
    return world.tiles[r][c];
  }

  function isSolid(id) { return SOLID.has(id); }

  function gatherSolids(world, x, y, w, h) {
    const out = [];
    const c0 = Math.floor(x / TILE);
    const c1 = Math.floor((x + w - 0.001) / TILE);
    const r0 = Math.floor(y / TILE);
    const r1 = Math.floor((y + h - 0.001) / TILE);
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const id = tileAt(world, c, r);
        if (isSolid(id)) {
          out.push({ c, r, id, x: c * TILE, y: r * TILE, w: TILE, h: TILE });
        }
      }
    }
    return out;
  }

  function move(ent, world) {
    ent.hitWall = false;
    ent.hitCeiling = false;
    ent.ceilingHits = [];
    ent.onGround = false;

    ent.x += ent.vx;
    let hits = gatherSolids(world, ent.x, ent.y + 0.1, ent.w, ent.h - 0.2);
    for (let i = 0; i < hits.length; i++) {
      const t = hits[i];
      if (ent.vx > 0) {
        ent.x = t.x - ent.w;
      } else if (ent.vx < 0) {
        ent.x = t.x + t.w;
      }
      ent.vx = 0;
      ent.hitWall = true;
    }

    ent.y += ent.vy;
    hits = gatherSolids(world, ent.x + 0.2, ent.y, ent.w - 0.4, ent.h);
    for (let i = 0; i < hits.length; i++) {
      const t = hits[i];
      if (ent.vy > 0) {
        ent.y = t.y - ent.h;
        ent.vy = 0;
        ent.onGround = true;
      } else if (ent.vy < 0) {
        ent.y = t.y + t.h;
        ent.vy = 0;
        ent.hitCeiling = true;
        ent.ceilingHits.push(t);
      }
    }

    if (ent.x < 0) { ent.x = 0; ent.vx = 0; }
    const maxX = world.w * TILE - ent.w;
    if (ent.x > maxX) { ent.x = maxX; ent.vx = 0; }
  }

  function applyGravity(ent, holdingJump) {
    const g = (holdingJump && ent.vy < 0) ? AT.PHYS.HOLD_GRAVITY : AT.PHYS.GRAVITY;
    ent.vy += g;
    if (ent.vy > AT.PHYS.MAX_FALL) ent.vy = AT.PHYS.MAX_FALL;
  }

  global.Physics = { aabb, clamp, tileAt, isSolid, gatherSolids, move, applyGravity };
})(window);
