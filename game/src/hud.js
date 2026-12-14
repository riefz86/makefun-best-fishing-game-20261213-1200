// Lantern Tide HUD: the top bar (coins, catch count, basket worth, hour,
// spot), charge and tension meters, the message banner, the catch card,
// and the two panels that show what the day was worth — the species log
// and the tackle shop. Buttons are exported as rects for main.js clicks.

import { W, H, spot, hour, basketValue, rod, lure, line } from "./world.js";
import { SPECIES, SPOTS, GEAR } from "./data.js";
import { drawFish } from "./fish-art.js";

const INK = "#241a3e";
const PAPER = "rgba(255,248,230,0.96)";
const GOLD = "#f2c14e";

function panel(ctx, x, y, w, h, r = 16) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = PAPER;
  ctx.fill();
  ctx.strokeStyle = "rgba(90,60,20,0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color = INK, align = "left", weight = "700") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

export function hudButtons(s) {
  const btns = [];
  SPOTS.forEach((sp, i) => {
    btns.push({ id: `spot:${i}`, x: 18 + i * 152, y: H - 46, w: 144, h: 34, label: `${sp.key} ${sp.name}` });
  });
  btns.push({ id: "log", x: W - 330, y: H - 46, w: 100, h: 34, label: "L  Fish Log" });
  btns.push({ id: "shop", x: W - 220, y: H - 46, w: 100, h: 34, label: "B  Tackle Shop" });
  btns.push({ id: "sell", x: W - 110, y: H - 46, w: 92, h: 34, label: "Sell catch" });
  if (s.panel === "shop") {
    ["rod", "lure", "line"].forEach((kind, col) => {
      GEAR.filter((g) => g.kind === kind).forEach((g, row) => {
        btns.push({ id: `gear:${g.id}`, x: 150 + col * 228, y: 176 + row * 104, w: 212, h: 92, label: g.name });
      });
    });
    btns.push({ id: "sell", x: 150, y: 496, w: 300, h: 40, label: "Sell the basket" });
    btns.push({ id: "close", x: 640, y: 496, w: 170, h: 40, label: "Back to fishing" });
  }
  if (s.panel === "log") {
    btns.push({ id: "close", x: W / 2 - 95, y: 516, w: 190, h: 38, label: "Back to fishing" });
  }
  return btns;
}

function drawButton(ctx, b, active) {
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 10);
  ctx.fillStyle = active ? GOLD : "rgba(24,18,54,0.82)";
  ctx.fill();
  ctx.strokeStyle = active ? "#a8741a" : "rgba(255,217,138,0.55)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 5, 15, active ? INK : "#ffe9bd", "center");
}

function drawTopBar(ctx, s) {
  ctx.fillStyle = "rgba(18,13,44,0.78)";
  ctx.fillRect(0, 0, W, 52);
  text(ctx, "LANTERN TIDE", 18, 34, 24, "#ffd98a");
  const items = [
    [`Coins ${s.coins}`, 252],
    [`Caught ${s.caughtCount}`, 392],
    [`Basket ${basketValue(s)}c (${s.basket.length})`, 540],
    [`${hour(s).name} · ${spot(s).name}`, 940],
  ];
  for (const [label, x] of items) {
    text(ctx, label, x, 34, 18, "#fff3d6", x > 900 ? "right" : "left");
  }
  // equipped gear, small under the bar
  text(ctx, `${rod(s).name} · ${lure(s).name} · ${line(s).name}`,
    18, 74, 14, "rgba(255,243,214,0.92)", "left", "400");
}

function drawMeters(ctx, s) {
  if (s.mode === "charging") {
    const x = W / 2 - 170;
    const y = 86;
    panel(ctx, x - 14, y - 30, 368, 74, 14);
    text(ctx, "CAST POWER — release to throw", W / 2, y - 8, 15, INK, "center");
    ctx.fillStyle = "#e8dcc0";
    ctx.beginPath();
    ctx.roundRect(x, y + 4, 340, 20, 10);
    ctx.fill();
    const grad = ctx.createLinearGradient(x, 0, x + 340, 0);
    grad.addColorStop(0, "#7fc86b");
    grad.addColorStop(0.7, GOLD);
    grad.addColorStop(1, "#e4572e");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, y + 4, 340 * s.charge, 20, 10);
    ctx.fill();
    text(ctx, s.charge < 0.4 ? "shallows" : s.charge < 0.75 ? "mid-water" : "the deep!", W / 2, y + 42, 14, "#6b5320", "center", "400");
  }
  if (s.mode === "fighting" && s.fish) {
    const f = s.fish;
    const x = W / 2 - 190;
    const y = 82;
    panel(ctx, x - 14, y - 32, 408, 96, 14);
    text(ctx, f.running ? "IT RUNS — ease off!" : "It rests — reel now!", W / 2, y - 10, 17,
      f.running ? "#b03a1e" : "#2e6b34", "center");
    // tension bar with the safe zone and the snap line
    ctx.fillStyle = "#e8dcc0";
    ctx.beginPath();
    ctx.roundRect(x, y + 2, 380, 18, 9);
    ctx.fill();
    ctx.fillStyle = "rgba(90,180,90,0.55)";
    ctx.fillRect(x + 380 * 0.18, y + 2, 380 * 0.5, 18);
    const tFrac = Math.min(1, f.tension / 1.15);
    ctx.fillStyle = f.tension > 0.85 ? "#e23b3b" : f.tension > 0.6 ? "#e8932e" : "#3f9db8";
    ctx.beginPath();
    ctx.roundRect(x, y + 2, 380 * tFrac, 18, 9);
    ctx.fill();
    text(ctx, "LINE TENSION", x, y + 38, 12, "#6b5320");
    // stamina and distance
    ctx.fillStyle = "#e8dcc0";
    ctx.beginPath();
    ctx.roundRect(x + 130, y + 28, 250, 10, 5);
    ctx.fill();
    ctx.fillStyle = "#8a5fb0";
    ctx.beginPath();
    ctx.roundRect(x + 130, y + 28, 250 * f.stamina, 10, 5);
    ctx.fill();
    text(ctx, "FISH STAMINA", x + 130, y + 52, 12, "#6b5320");
    text(ctx, `${Math.round(f.dist * 42)} m out`, x + 380, y + 38, 14, INK, "right");
  }
}

function drawMessage(ctx, s) {
  if (s.msgT <= 0 || s.panel) return;
  ctx.font = "700 19px Georgia, serif";
  const w = Math.min(W - 60, ctx.measureText(s.message).width + 44);
  const x = W / 2 - w / 2;
  const y = H - 114;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 40, 20);
  ctx.fillStyle = "rgba(18,13,44,0.85)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,217,138,0.5)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  text(ctx, s.message, W / 2, y + 27, 19, "#fff3d6", "center");
}

function drawCatchCard(ctx, s) {
  const c = s.lastCatch;
  const x = W / 2 - 215;
  const y = 92;
  panel(ctx, x, y, 430, 248, 20);
  text(ctx, c.isNew ? "NEW SPECIES LOGGED!" : "CAUGHT!", W / 2, y + 40, 26, "#b03a1e", "center");
  text(ctx, `${c.sp.name} — ${c.kg.toFixed(2)} kg`, W / 2, y + 196, 24, INK, "center");
  text(ctx, `worth ${c.value} coins${c.isBest ? " · your biggest yet!" : ""} · caught #${s.caughtCount}`,
    W / 2, y + 224, 16, "#6b5320", "center", "400");
  // rarity stars
  const stars = Math.max(1, Math.round(c.sp.rarity / 2));
  text(ctx, "★".repeat(stars) + "☆".repeat(5 - stars), W / 2, y + 66, 20, "#d9a441", "center");
  // the fish itself, still dripping, across the card
  drawFish(ctx, c.sp, W / 2, y + 128, Math.max(150, Math.min(230, c.len * 1.5)), 1, s.t * 7);
}

function drawLog(ctx, s) {
  ctx.fillStyle = "rgba(10,8,32,0.55)";
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 110, 66, 740, 500, 20);
  const found = SPECIES.filter((sp) => s.log[sp.id]).length;
  text(ctx, `Fish Log — ${found} of ${SPECIES.length} species`, W / 2, 112, 28, INK, "center");
  text(ctx, `Day so far: ${s.caughtCount} caught · basket worth ${basketValue(s)} coins · ${s.coins} coins in pocket`,
    W / 2, 140, 16, "#6b5320", "center", "400");
  SPECIES.forEach((sp, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 140 + col * 370;
    const y = 162 + row * 68;
    const entry = s.log[sp.id];
    ctx.beginPath();
    ctx.roundRect(x, y, 350, 60, 12);
    ctx.fillStyle = entry ? "#fffdf4" : "rgba(120,105,80,0.16)";
    ctx.fill();
    ctx.strokeStyle = "rgba(90,60,20,0.3)";
    ctx.stroke();
    if (entry) {
      drawFish(ctx, sp, x + 58, y + 30, 78, 1, s.t * 5 + i);
      text(ctx, sp.name, x + 112, y + 27, 18, INK);
      text(ctx, `× ${entry.count} · best ${entry.bestKg.toFixed(2)} kg`, x + 112, y + 49, 14, "#6b5320", "left", "400");
    } else {
      drawFish(ctx, { ...sp, body: "#9a8f78", belly: "#9a8f78", fin: "#9a8f78", stripe: "#9a8f78" },
        x + 58, y + 30, 78, 1, 0, 0.5);
      text(ctx, "??? — not yet caught", x + 112, y + 27, 17, "#8a7c5c");
      text(ctx, `hint: ${sp.spots.join(" / ")} · ${sp.hours.join(" / ")}`, x + 112, y + 49, 13, "#8a7c5c", "left", "400");
    }
  });
}

function drawShop(ctx, s) {
  ctx.fillStyle = "rgba(10,8,32,0.55)";
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 120, 60, 720, 500, 20);
  text(ctx, "Tackle Shop", W / 2, 106, 30, INK, "center");
  text(ctx, `${s.coins} coins · basket of ${s.basket.length} fish worth ${basketValue(s)} coins`,
    W / 2, 134, 17, "#6b5320", "center", "400");
  const kindName = { rod: "RODS — cast & control", lure: "LURES — rarer fish", line: "LINE — snap limit" };
  ["rod", "lure", "line"].forEach((kind, col) => {
    text(ctx, kindName[kind], 150 + col * 228 + 106, 164, 14, "#8a5a1e", "center");
  });
  for (const b of hudButtons(s)) {
    if (!b.id.startsWith("gear:")) continue;
    const g = GEAR.find((x) => x.id === b.id.slice(5));
    const owned = s.owned.has(g.id);
    const equipped = s.gear[g.kind] === g.id;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 12);
    ctx.fillStyle = equipped ? "#ffe9b8" : owned ? "#fffdf4" : s.coins >= g.price ? "#ffffff" : "rgba(120,105,80,0.14)";
    ctx.fill();
    ctx.strokeStyle = equipped ? "#d9a441" : "rgba(90,60,20,0.35)";
    ctx.lineWidth = equipped ? 3 : 1.6;
    ctx.stroke();
    text(ctx, g.name, b.x + 12, b.y + 26, 17, INK);
    text(ctx, g.blurb, b.x + 12, b.y + 48, 13, "#6b5320", "left", "400");
    const tag = equipped ? "EQUIPPED" : owned ? "owned — click to equip" : `${g.price} coins`;
    text(ctx, tag, b.x + 12, b.y + 76, 15, equipped ? "#a8741a" : owned ? "#2e6b34" : "#b03a1e");
  }
}

export function drawHud(ctx, s) {
  drawTopBar(ctx, s);
  drawMeters(ctx, s);
  if (s.mode === "caught" && s.lastCatch && !s.panel) drawCatchCard(ctx, s);
  drawMessage(ctx, s);
  if (s.panel === "log") drawLog(ctx, s);
  if (s.panel === "shop") drawShop(ctx, s);
  for (const b of hudButtons(s)) {
    if (s.panel && b.y > H - 60) continue; // bottom bar hides under panels
    if (s.panel && !["gear:", "sell", "close"].some((p) => b.id.startsWith(p))) continue;
    if (s.panel === "log" && b.id !== "close") continue;
    if (s.panel === "shop" && b.id.startsWith("gear:")) continue; // drawn as cards
    const active = b.id === `spot:${s.spotIdx}` || b.id === s.panel;
    drawButton(ctx, b, active);
  }
  if (!s.panel) {
    text(ctx, "SPACE hold/release cast · strike on the dunk · 1/2/3 spots · L log · B shop",
      W / 2, H - 56, 13, "rgba(255,243,214,0.85)", "center", "400");
  }
}
