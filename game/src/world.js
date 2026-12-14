// Lantern Tide world: the whole simulation — casting, the lying nibble,
// the real bite, the fight on the line, the basket, the log, the shop's
// money. Rendering lives in render.js / hud.js; this file only moves
// numbers. Coordinates are the 960x600 lake canvas.

import { SPECIES, SPOTS, HOURS, GEAR, gearById } from "./data.js";
import { sfx } from "./audio.js";

export const W = 960;
export const H = 600;
export const WATER_Y = 318;
export const ROD_TIP = { x: 292, y: 228 };

const rand = (a, b) => a + Math.random() * (b - a);

export function createState() {
  const s = {
    t: 0,
    mode: "idle", // idle | charging | casting | waiting | bite | fighting | caught
    panel: null, // null | "log" | "shop"
    spotIdx: 1,
    hourIdx: 2, // start at dusk, the lake's best light
    coins: 25,
    casts: 0,
    caughtCount: 0,
    basket: [], // { id, kg, value } — unsold fish
    log: {}, // id -> { count, bestKg }
    owned: new Set(["rod1", "lure1", "line1"]),
    gear: { rod: "rod1", lure: "lure1", line: "line1" },
    charge: 0,
    chargeDir: 1,
    bobber: null, // { x, y, tx, ty, t, dip }
    waitT: 0,
    nibbleAt: [],
    nibbling: 0,
    biteT: 0,
    pending: null, // species + kg that is about to bite
    fish: null, // the hooked fish during the fight
    lastCatch: null,
    message: "Dusk on Lantern Pier. Hold to charge your cast.",
    msgT: 6,
    particles: [],
    ripples: [],
    ambient: [],
    holding: false,
    reelClickT: 0,
  };
  for (let i = 0; i < 7; i++) s.ambient.push(spawnAmbient(s, true));
  return s;
}

export function spot(s) { return SPOTS[s.spotIdx]; }
export function hour(s) { return HOURS[s.hourIdx]; }
export function rod(s) { return gearById(s.gear.rod); }
export function lure(s) { return gearById(s.gear.lure); }
export function line(s) { return gearById(s.gear.line); }
export function basketValue(s) { return s.basket.reduce((a, f) => a + f.value, 0); }

function say(s, text, secs = 4) {
  s.message = text;
  s.msgT = secs;
}

function spawnAmbient(s, anywhere) {
  const here = SPECIES.filter((sp) => sp.spots.includes(spot(s).id));
  const sp = here[Math.floor(Math.random() * here.length)] || SPECIES[0];
  const dir = Math.random() < 0.5 ? 1 : -1;
  return {
    sp,
    x: anywhere ? rand(340, 930) : dir > 0 ? 320 : 945,
    y: WATER_Y + 46 + sp.depth * 190 + rand(-16, 16),
    dir,
    speed: rand(14, 34),
    len: rand(30, 56),
    phase: rand(0, 9),
  };
}

export function splash(s, x, y, big) {
  const n = big ? 42 : 20;
  for (let i = 0; i < n; i++) {
    s.particles.push({
      x, y,
      vx: rand(-90, 90),
      vy: rand(-190, -40) * (big ? 1.25 : 0.8),
      life: rand(0.35, 0.8),
      r: rand(1.4, 3.6),
      color: "rgba(220,242,255,",
    });
  }
  s.ripples.push({ x, y: WATER_Y + 4, r: 6, life: 1.4 });
  s.ripples.push({ x, y: WATER_Y + 4, r: 2, life: 1.9 });
}

function pickSpecies(s, castDepth) {
  const here = SPECIES.filter((sp) => sp.spots.includes(spot(s).id));
  const weights = here.map((sp) => {
    let w = 10 / sp.rarity;
    if (sp.hours.includes(hour(s).id)) w *= 2.6; else w *= 0.22;
    const depthGap = Math.abs(sp.depth - castDepth);
    w *= Math.max(0.12, 1 - depthGap * 1.5);
    if (sp.rarity >= 4) w *= lure(s).luck;
    return w;
  });
  let total = weights.reduce((a, b) => a + b, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < here.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return here[i];
  }
  return here[here.length - 1];
}

function rollFish(s, castDepth) {
  const sp = pickSpecies(s, castDepth);
  const kg = sp.kg[0] + Math.pow(Math.random(), 1.6) * (sp.kg[1] - sp.kg[0]);
  return { sp, kg: Math.round(kg * 100) / 100 };
}

// --- player actions -------------------------------------------------

export function pressAction(s) {
  if (s.panel) return;
  s.holding = true;
  if (s.mode === "idle") {
    s.mode = "charging";
    s.charge = 0;
    s.chargeDir = 1;
  } else if (s.mode === "waiting") {
    if (s.nibbling > 0) {
      // Struck at a nibble: the fish was only tasting. It spooks.
      s.nibbling = 0;
      s.waitT += rand(2.5, 4.5);
      s.nibbleAt = s.nibbleAt.map((t) => t + 3);
      splash(s, s.bobber.x, WATER_Y, false);
      say(s, "Too soon — that was only a nibble. It spooked.", 3.5);
      sfx.escape();
    } else {
      say(s, "Nothing there yet. Watch the bobber…", 2);
    }
  } else if (s.mode === "bite") {
    hookFish(s);
  } else if (s.mode === "caught") {
    s.mode = "idle";
    s.lastCatch = null;
    say(s, "Cast again — the light is changing.", 3);
  }
}

export function releaseAction(s) {
  s.holding = false;
  if (s.mode !== "charging") return;
  const power = Math.max(0.08, s.charge);
  const reach = 330 + power * 560 * Math.min(1.15, rod(s).power);
  const tx = Math.min(928, 300 + reach * 0.92);
  s.bobber = { x: ROD_TIP.x, y: ROD_TIP.y, tx, ty: WATER_Y + 6, t: 0, dip: 0 };
  s.mode = "casting";
  s.casts += 1;
  sfx.cast();
}

export function chooseSpot(s, idx) {
  if (s.mode === "fighting" || s.mode === "casting") return;
  s.spotIdx = idx;
  s.mode = "idle";
  s.bobber = null;
  s.ambient = [];
  for (let i = 0; i < 7; i++) s.ambient.push(spawnAmbient(s, true));
  say(s, `${spot(s).name}. ${spot(s).blurb}`, 4);
}

export function togglePanel(s, panel) {
  s.panel = s.panel === panel ? null : panel;
}

export function sellBasket(s) {
  if (!s.basket.length) { sfx.deny(); return; }
  const total = basketValue(s);
  s.coins += total;
  s.basket = [];
  sfx.coin();
  say(s, `Sold the day's catch for ${total} coins.`, 4);
}

export function buyGear(s, id) {
  const g = GEAR.find((x) => x.id === id);
  if (!g) return;
  if (s.owned.has(id)) {
    s.gear[g.kind] = id;
    sfx.buy();
    say(s, `${g.name} equipped.`, 3);
    return;
  }
  if (s.coins < g.price) {
    sfx.deny();
    say(s, `${g.name} costs ${g.price} coins — sell some fish first.`, 3.5);
    return;
  }
  s.coins -= g.price;
  s.owned.add(id);
  s.gear[g.kind] = id;
  sfx.buy();
  say(s, `Bought the ${g.name}. ${g.blurb}`, 4);
}

function startWaiting(s) {
  s.mode = "waiting";
  const castDepth = Math.min(1, spot(s).depth * (0.45 + (s.bobber.tx - 300) / 900));
  s.pending = rollFish(s, castDepth);
  const patience = rand(2.2, 5.2) / Math.sqrt(lure(s).luck);
  s.waitT = patience;
  s.nibbling = 0;
  s.nibbleAt = [];
  const nibbles = Math.floor(rand(0, 3.4));
  for (let i = 0; i < nibbles; i++) s.nibbleAt.push(rand(0.7, Math.max(0.9, patience - 0.8)));
  s.nibbleAt.sort((a, b) => a - b);
  say(s, "The bobber settles. Nibbles lie; a real bite dunks it.", 4);
}

function hookFish(s) {
  const { sp, kg } = s.pending;
  const sizeFrac = (kg - sp.kg[0]) / Math.max(0.01, sp.kg[1] - sp.kg[0]);
  s.fish = {
    sp, kg,
    x: s.bobber.x,
    y: WATER_Y + 60 + sp.depth * 150,
    dir: 1,
    len: 56 + sizeFrac * 95 + Math.min(40, kg * 4),
    stamina: 1,
    dist: Math.min(1, (s.bobber.x - 300) / 620),
    tension: 0.35,
    runT: rand(0.7, 1.4),
    running: true,
    phase: 0,
    jumpT: 0,
    snapT: 0,
    slackT: 0,
  };
  s.mode = "fighting";
  s.bobber = null;
  splash(s, s.fish.x, WATER_Y, true);
  sfx.hook();
  sfx.splash(true);
  say(s, `Hooked! Something ${kg > 3 ? "heavy" : "lively"} — hold to reel, ease off on its runs.`, 4);
}

function landFish(s) {
  const f = s.fish;
  const value = Math.max(2, Math.round(f.kg * f.sp.value));
  const entry = s.log[f.sp.id] || { count: 0, bestKg: 0 };
  const isNew = entry.count === 0;
  const isBest = f.kg > entry.bestKg;
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, f.kg);
  s.log[f.sp.id] = entry;
  s.basket.push({ id: f.sp.id, kg: f.kg, value });
  s.caughtCount += 1;
  s.lastCatch = { sp: f.sp, kg: f.kg, value, isNew, isBest, len: f.len };
  s.fish = null;
  s.mode = "caught";
  splash(s, 330, WATER_Y, true);
  sfx.catchFish();
  sfx.splash(true);
  say(s, `${f.sp.name} landed — ${f.kg.toFixed(2)} kg, worth ${value} coins.`, 5);
}

function loseFish(s, why) {
  const name = s.fish ? s.fish.sp.name : "It";
  s.fish = null;
  s.mode = "idle";
  if (why === "snap") {
    sfx.snap();
    say(s, `The line snapped! The ${name} keeps your ${lure(s).name}.`, 4.5);
  } else {
    sfx.escape();
    say(s, `Slack line — the ${name} shook the hook and is gone.`, 4.5);
  }
}

// --- simulation step --------------------------------------------------

export function update(s, dt) {
  s.t += dt;
  if (s.msgT > 0) s.msgT -= dt;

  for (const a of s.ambient) {
    a.x += a.dir * a.speed * dt;
    a.phase += dt * 6;
    a.y += Math.sin(s.t * 0.9 + a.phase) * 4 * dt;
    if (a.x > 950 || a.x < 310) Object.assign(a, spawnAmbient(s, false));
  }
  s.particles = s.particles.filter((p) => {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 620 * dt;
    return p.life > 0;
  });
  s.ripples = s.ripples.filter((r) => {
    r.life -= dt;
    r.r += 46 * dt;
    return r.life > 0;
  });

  // Screenshot staging holds the moment still (see shots.js).
  if (s.staged) return;

  if (s.mode === "charging") {
    s.charge += s.chargeDir * dt * 0.85;
    if (s.charge >= 1) { s.charge = 1; s.chargeDir = -1; }
    if (s.charge <= 0) { s.charge = 0; s.chargeDir = 1; }
  } else if (s.mode === "casting") {
    const b = s.bobber;
    b.t += dt / 0.85;
    if (b.t >= 1) {
      b.x = b.tx;
      b.y = b.ty;
      splash(s, b.x, WATER_Y, false);
      sfx.splash(false);
      // Each cast, the day turns one step.
      s.hourIdx = (s.hourIdx + 1) % HOURS.length;
      startWaiting(s);
    } else {
      b.x = ROD_TIP.x + (b.tx - ROD_TIP.x) * b.t;
      const arc = Math.sin(b.t * Math.PI) * 150;
      b.y = ROD_TIP.y + (b.ty - ROD_TIP.y) * b.t - arc;
    }
  } else if (s.mode === "waiting") {
    s.waitT -= dt;
    if (s.nibbling > 0) s.nibbling -= dt;
    // nibble offsets count down from the cast; fire each as it passes
    s.nibbleAt = s.nibbleAt.map((t) => t - dt);
    while (s.nibbleAt.length && s.nibbleAt[0] <= 0) {
      s.nibbleAt.shift();
      s.nibbling = 0.55;
      sfx.nibble();
      s.ripples.push({ x: s.bobber.x, y: WATER_Y + 4, r: 3, life: 1 });
    }
    if (s.bobber) {
      const target = s.nibbling > 0 ? 7 : 0;
      s.bobber.dip += (target - s.bobber.dip) * Math.min(1, dt * 10);
      s.bobber.y = WATER_Y + 6 + s.bobber.dip + Math.sin(s.t * 2.4) * 2;
    }
    if (s.waitT <= 0) {
      s.mode = "bite";
      s.biteT = 0.95;
      if (s.bobber) s.bobber.dip = 16;
      splash(s, s.bobber.x, WATER_Y, false);
      sfx.bite();
      say(s, "NOW! Strike — hold SPACE or click!", 1.2);
    }
  } else if (s.mode === "bite") {
    s.biteT -= dt;
    if (s.bobber) s.bobber.y = WATER_Y + 22 + Math.sin(s.t * 30) * 2;
    if (s.biteT <= 0) {
      s.mode = "idle";
      s.bobber = null;
      s.pending = null;
      sfx.escape();
      say(s, "It took the bait and left. Strike on the dunk, not the dip.", 4);
    }
  } else if (s.mode === "fighting") {
    updateFight(s, dt);
  }
}

function updateFight(s, dt) {
  const f = s.fish;
  f.phase += dt * (f.running ? 11 : 6);
  f.runT -= dt;
  if (f.runT <= 0) {
    f.running = !f.running;
    f.runT = f.running ? rand(0.8, 1.8) : rand(0.9, 2.0) * (1.6 - f.stamina);
    if (f.running && Math.random() < 0.45) f.dir *= -1;
    if (f.running && Math.random() < 0.3) f.jumpT = 0.75; // it leaps!
  }
  if (f.jumpT > 0) f.jumpT -= dt;

  const strength = f.sp.fight * (0.55 + f.kg / 9);
  const snapLimit = 1.0 * line(s).strength;
  if (s.holding) {
    // Reeling: gain line, but tension climbs — fast on a run.
    f.dist -= dt * 0.15 * rod(s).power * (f.running ? 0.3 : 1);
    f.tension += dt * (f.running ? 1.0 * strength : 0.42 * strength) / rod(s).power;
    f.stamina -= dt * (f.running ? 0.04 : 0.085);
    s.reelClickT -= dt;
    if (s.reelClickT <= 0) { sfx.reelClick(); s.reelClickT = 0.09; }
    if (f.tension > snapLimit * 0.8 && Math.random() < dt * 6) sfx.strain();
  } else {
    f.tension -= dt * 0.75;
    if (f.running) f.dist += dt * 0.07 * strength;
    f.stamina -= dt * 0.015;
  }
  if (f.running) f.tension += dt * 0.22 * strength;
  f.tension = Math.max(0, Math.min(1.35, f.tension));
  f.dist = Math.max(0, Math.min(1.05, f.dist));
  f.stamina = Math.max(0, f.stamina);

  // The fish tires: a spent fish can be wound straight in.
  if (f.stamina <= 0 && s.holding) f.dist -= dt * 0.3;

  // Position follows distance; it surges side to side on its runs.
  const targetX = 345 + f.dist * 560;
  f.x += (targetX - f.x) * Math.min(1, dt * 2.2) + (f.running ? f.dir * 55 * dt : 0);
  f.x = Math.max(320, Math.min(935, f.x));
  const baseY = WATER_Y + 55 + f.sp.depth * 150;
  if (f.jumpT > 0) {
    const k = 1 - f.jumpT / 0.75;
    f.y = WATER_Y - Math.sin(k * Math.PI) * 95;
    if (k < 0.08 || k > 0.92) splash(s, f.x, WATER_Y, false);
  } else {
    f.y += (baseY + Math.sin(f.phase * 0.7) * 12 - f.y) * Math.min(1, dt * 3);
    if (Math.random() < dt * 2.2) s.ripples.push({ x: f.x, y: WATER_Y + 4, r: 4, life: 1.1 });
  }

  if (f.tension >= snapLimit) {
    f.snapT += dt;
    if (f.snapT > 0.45) { loseFish(s, "snap"); return; }
  } else {
    f.snapT = Math.max(0, f.snapT - dt * 2);
  }
  if (f.tension < 0.04 && f.running && f.stamina > 0.25) {
    f.slackT += dt;
    if (f.slackT > 1.6) { loseFish(s, "slack"); return; }
  } else {
    f.slackT = Math.max(0, f.slackT - dt);
  }
  if (f.dist <= 0.02) landFish(s);
}
