// Lantern Tide screenshot staging: ?shot=1..4 puts the real game into
// four honest moments — a fish leaping on the line at dusk, the bite at
// dawn, the catch card, and the log/shop showing the day's worth — so
// the maker's screenshots are renders of the game's own code.

import { WATER_Y, splash } from "./world.js";
import { speciesById } from "./data.js";

function seedDay(s) {
  s.coins = 148;
  s.caughtCount = 9;
  s.casts = 14;
  s.basket = [
    { id: "perch", kg: 0.82, value: 18 },
    { id: "trout", kg: 1.64, value: 56 },
    { id: "catfish", kg: 3.9, value: 117 },
    { id: "minnow", kg: 0.21, value: 3 },
  ];
  s.log = {
    minnow: { count: 3, bestKg: 0.27 },
    perch: { count: 2, bestKg: 0.94 },
    trout: { count: 2, bestKg: 1.64 },
    koi: { count: 1, bestKg: 1.9 },
    catfish: { count: 1, bestKg: 3.9 },
    puffer: { count: 1, bestKg: 0.8 },
  };
  s.owned = new Set(["rod1", "rod2", "lure1", "lure2", "line1", "line2"]);
  s.gear = { rod: "rod2", lure: "lure2", line: "line2" };
}

export function stageShot(s, which) {
  seedDay(s);
  s.staged = true; // hold the moment for the photograph
  if (which === 1) {
    // Cover: dusk on Lantern Pier, a Glass Trout leaping on a taut line.
    s.hourIdx = 2;
    s.spotIdx = 1;
    s.mode = "fighting";
    const sp = speciesById("trout");
    s.fish = {
      sp, kg: 1.64, x: 640, y: WATER_Y - 78, dir: -1, len: 138,
      stamina: 0.55, dist: 0.52, tension: 0.68, runT: 2.5,
      running: true, phase: 2.4, jumpT: 0.38, snapT: 0, slackT: 0,
    };
    s.holding = true;
    splash(s, 600, WATER_Y, true);
    splash(s, 680, WATER_Y, false);
    s.message = "It runs — ease off the reel!";
    s.msgT = 99;
  } else if (which === 2) {
    // Dawn in the Reed Shallows: the bobber dunks, strike now.
    s.hourIdx = 0;
    s.spotIdx = 0;
    s.mode = "bite";
    s.biteT = 0.8;
    s.bobber = { x: 660, y: WATER_Y + 20, tx: 660, ty: WATER_Y + 6, t: 1, dip: 16 };
    s.pending = { sp: speciesById("koi"), kg: 1.9 };
    splash(s, 660, WATER_Y, false);
    s.message = "NOW! Strike — hold SPACE or click!";
    s.msgT = 99;
  } else if (which === 3) {
    // Night: the Moonmoth Fish lands, catch card up, log entry new.
    s.hourIdx = 3;
    s.spotIdx = 1;
    s.mode = "caught";
    s.caughtCount = 10;
    const sp = speciesById("moonfish");
    s.lastCatch = { sp, kg: 1.12, value: 157, isNew: true, isBest: true, len: 128 };
    s.log.moonfish = { count: 1, bestKg: 1.12 };
    s.basket.push({ id: "moonfish", kg: 1.12, value: 157 });
    splash(s, 430, WATER_Y, true);
    s.message = "Moonmoth Fish landed — 1.12 kg, worth 157 coins.";
    s.msgT = 99;
  } else if (which === 4) {
    // Midday at the Deep Channel, tackle shop open over the water.
    s.hourIdx = 1;
    s.spotIdx = 2;
    s.mode = "idle";
    s.panel = "shop";
    s.message = "";
    s.msgT = 0;
  }
  return s;
}
