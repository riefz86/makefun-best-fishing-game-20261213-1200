// Lantern Tide scene rendering: sky and hour light, hills, the pier and
// its lanterns, the angler and bending rod, the water with its shadows,
// bobber, line, hooked fish, splashes. HUD panels live in hud.js.

import { W, H, WATER_Y, ROD_TIP, spot, hour } from "./world.js";
import { drawFish, drawShadowFish } from "./fish-art.js";

function lerpColor(a, b, k) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function drawSky(ctx, s) {
  const hr = hour(s);
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, hr.sky[2]);
  g.addColorStop(0.55, hr.sky[1]);
  g.addColorStop(1, hr.sky[0]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, WATER_Y + 2);

  // stars fade in with the dark
  if (hr.dark > 0.15) {
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % W;
      const y = (i * 97) % 210;
      ctx.globalAlpha = hr.dark * (0.35 + ((i * 31) % 10) / 14);
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  // sun low at dawn/dusk, high at midday; moon at night
  const sunX = 720;
  const sunY = WATER_Y - 40 - hr.sun * 190;
  if (hr.id === "night") {
    ctx.fillStyle = "#f4f0dc";
    ctx.beginPath();
    ctx.arc(sunX, 86, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hr.sky[2];
    ctx.beginPath();
    ctx.arc(sunX + 14, 76, 26, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
    glow.addColorStop(0, "rgba(255,214,140,0.85)");
    glow.addColorStop(1, "rgba(255,214,140,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
    ctx.fillStyle = "#ffe3a3";
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  // clouds drifting
  ctx.fillStyle = `rgba(255,240,225,${0.5 - hr.dark * 0.35})`;
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 260 + s.t * (4 + i)) % (W + 240)) - 120;
    const cy = 52 + i * 34;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 22], [-36, 8, 20], [8, -12, 20]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // birds heading home
  ctx.strokeStyle = `rgba(30,24,60,${0.75 - hr.dark * 0.4})`;
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 190 + s.t * 22) % (W + 120)) - 60;
    const by = 84 + i * 26 + Math.sin(s.t * 2 + i) * 5;
    const flap = Math.sin(s.t * 9 + i * 2) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }

  // layered hills and pine shore
  const hill = (base, amp, color, seed) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, WATER_Y);
    for (let x = 0; x <= W; x += 24) {
      const y = base - Math.abs(Math.sin(x * 0.006 + seed)) * amp - Math.sin(x * 0.02 + seed * 3) * 8;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, WATER_Y);
    ctx.closePath();
    ctx.fill();
  };
  hill(WATER_Y - 46, 88, lerpColor("#7a5f9e", "#141038", hr.dark), 1.7);
  hill(WATER_Y - 18, 52, lerpColor("#4a5d8a", "#0d1230", hr.dark), 4.2);

  ctx.fillStyle = lerpColor("#2e4a3e", "#081420", hr.dark);
  for (let i = 0; i < 26; i++) {
    const x = 330 + i * 25 + ((i * 41) % 13);
    const th = 26 + ((i * 53) % 30);
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y - 6);
    ctx.lineTo(x + 8, WATER_Y - 6 - th);
    ctx.lineTo(x + 16, WATER_Y - 6);
    ctx.closePath();
    ctx.fill();
  }
}

function drawWater(ctx, s) {
  const hr = hour(s);
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, lerpColor("#3f9db8", "#122a52", hr.dark));
  g.addColorStop(0.35, lerpColor("#24718f", "#0d2148", hr.dark));
  g.addColorStop(1, lerpColor("#123f5c", "#060f2c", hr.dark));
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  // sun / moon glitter path
  ctx.fillStyle = hr.id === "night" ? "rgba(200,220,255,0.13)" : "rgba(255,205,120,0.2)";
  for (let i = 0; i < 30; i++) {
    if (i % 3 === 2) continue;
    const y = WATER_Y + 12 + i * 9;
    const wob = Math.sin(s.t * 2.2 + i * 1.7) * (12 + i * 0.9);
    const w = (22 + i * 3.2) * (0.6 + ((i * 37) % 10) / 16);
    ctx.fillRect(720 - w / 2 + wob, y, w, 2.6);
  }

  // surface wavelets
  ctx.strokeStyle = "rgba(230,250,255,0.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const x = (i * 97 + Math.sin(s.t * 1.3 + i) * 14) % W;
    const y = WATER_Y + 8 + ((i * 61) % 120);
    ctx.beginPath();
    ctx.arc(x, y, 12 + (i % 4) * 5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  // lake bed: rocks, weed, a sunken lantern
  ctx.fillStyle = lerpColor("#0e3247", "#040a20", hr.dark);
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, H - 26 - Math.abs(Math.sin(x * 0.011)) * 22);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = lerpColor("#2e7d5b", "#0e3a34", hr.dark);
  ctx.lineWidth = 4;
  for (let i = 0; i < 16; i++) {
    const x = 350 + i * 38 + ((i * 29) % 17);
    const sway = Math.sin(s.t * 1.6 + i * 1.3) * 9;
    ctx.beginPath();
    ctx.moveTo(x, H - 18);
    ctx.quadraticCurveTo(x + sway, H - 62, x + sway * 1.7, H - 96 - (i % 3) * 16);
    ctx.stroke();
  }

  // ambient fish shadows cruising
  for (const a of s.ambient) drawShadowFish(ctx, a.sp, a.x, a.y, a.len, a.dir, a.phase);

  // spot dressing
  if (spot(s).id === "reeds") {
    ctx.strokeStyle = "#3f7d4a";
    ctx.lineWidth = 5;
    for (let i = 0; i < 12; i++) {
      const x = 330 + i * 16;
      const sway = Math.sin(s.t * 1.8 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(x, WATER_Y + 26);
      ctx.quadraticCurveTo(x + sway, WATER_Y - 40, x + sway * 2, WATER_Y - 84 - (i % 4) * 14);
      ctx.stroke();
      ctx.fillStyle = "#7a4a21";
      ctx.fillRect(x + sway * 2 - 3, WATER_Y - 104 - (i % 4) * 14, 6, 22);
    }
    for (const [x, y] of [[560, 352], [700, 366], [830, 348]]) {
      ctx.fillStyle = "#4c9a5f";
      ctx.beginPath();
      ctx.ellipse(x, y, 30, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffb7d5";
      ctx.beginPath();
      ctx.arc(x + 8, y - 6, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spot(s).id === "channel") {
    const bobY = WATER_Y + Math.sin(s.t * 2) * 4;
    ctx.fillStyle = "#d64541";
    ctx.beginPath();
    ctx.moveTo(838, bobY - 34);
    ctx.lineTo(858, bobY + 8);
    ctx.lineTo(818, bobY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(830, bobY - 16, 16, 9);
    if (hour(s).dark > 0.2 && Math.sin(s.t * 3.4) > 0.2) {
      ctx.fillStyle = "#ffdf6b";
      ctx.beginPath();
      ctx.arc(838, bobY - 38, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPier(ctx, s) {
  const hr = hour(s);
  // posts into the water
  ctx.fillStyle = "#4a3220";
  for (const x of [36, 128, 224, 292]) ctx.fillRect(x, 348, 16, 150);
  // deck planks
  ctx.fillStyle = "#8a5a33";
  ctx.fillRect(0, 338, 330, 16);
  ctx.fillStyle = "#a06a3c";
  for (let x = 4; x < 326; x += 34) ctx.fillRect(x, 338, 28, 6);
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(0, 350, 330, 4);

  // lantern posts: the pier's namesakes, lit as the dark comes
  for (const x of [52, 300]) {
    ctx.fillStyle = "#3a2818";
    ctx.fillRect(x - 3, 238, 7, 102);
    const lit = 0.35 + hr.dark;
    const glow = ctx.createRadialGradient(x, 226, 4, x, 226, 74);
    glow.addColorStop(0, `rgba(255,196,96,${0.75 * lit})`);
    glow.addColorStop(1, "rgba(255,196,96,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 78, 148, 156, 156);
    ctx.fillStyle = "#2c1e10";
    ctx.fillRect(x - 11, 210, 22, 30);
    ctx.fillStyle = "#ffd98a";
    ctx.fillRect(x - 7, 215, 14, 20);
    ctx.fillStyle = "#2c1e10";
    ctx.beginPath();
    ctx.moveTo(x - 14, 210);
    ctx.lineTo(x, 196);
    ctx.lineTo(x + 14, 210);
    ctx.closePath();
    ctx.fill();
  }

  // bucket with the day's catch peeking out, tackle box, coiled rope
  ctx.fillStyle = "#b8573f";
  ctx.beginPath();
  ctx.moveTo(112, 338);
  ctx.lineTo(120, 306);
  ctx.lineTo(156, 306);
  ctx.lineTo(164, 338);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#8f3f2a";
  ctx.fillRect(118, 302, 40, 7);
  if (s.basket.length) {
    const last = s.basket[s.basket.length - 1];
    ctx.save();
    ctx.translate(138, 300);
    ctx.rotate(-0.7);
    ctx.fillStyle = "#f6c453";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-16, -12);
    ctx.lineTo(-13, 4);
    ctx.lineTo(-16, 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    void last;
  }
  ctx.fillStyle = "#37505e";
  ctx.fillRect(24, 314, 52, 24);
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(44, 322, 12, 7);
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(262, 334, 22, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function rodBend(s) {
  if (s.mode === "charging") return s.charge * 46;
  if (s.mode === "fighting" && s.fish) return 18 + s.fish.tension * 52;
  if (s.mode === "bite") return 34;
  return 8;
}

function drawAngler(ctx, s) {
  const x = 205;
  const deckY = 338;
  const lean = s.mode === "fighting" ? -7 : s.mode === "charging" ? 5 : 0;
  ctx.save();
  ctx.translate(x, deckY);
  // boots and legs
  ctx.fillStyle = "#33415c";
  ctx.fillRect(-13, -52, 11, 48);
  ctx.fillRect(4, -52, 11, 48);
  ctx.fillStyle = "#22202e";
  ctx.fillRect(-16, -6, 17, 7);
  ctx.fillRect(2, -6, 17, 7);
  // coat
  ctx.fillStyle = "#c9553e";
  ctx.beginPath();
  ctx.moveTo(-19, -52);
  ctx.quadraticCurveTo(-23 + lean, -104, -8 + lean, -118);
  ctx.lineTo(16 + lean, -118);
  ctx.quadraticCurveTo(24 + lean, -96, 19, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#a83e2a";
  ctx.fillRect(-19, -64, 38, 8);
  // scarf
  ctx.fillStyle = "#f2c14e";
  ctx.fillRect(-9 + lean, -126, 26, 11);
  ctx.fillRect(-14 + lean, -118, 9, 26 + Math.sin(s.t * 3) * 3);
  // head, hat, hair
  ctx.fillStyle = "#f2c299";
  ctx.beginPath();
  ctx.arc(4 + lean, -140, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5b3a24";
  ctx.beginPath();
  ctx.arc(-4 + lean, -146, 15, Math.PI * 0.7, Math.PI * 1.75);
  ctx.fill();
  ctx.fillStyle = "#37505e";
  ctx.beginPath();
  ctx.ellipse(4 + lean, -154, 27, 7, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12 + lean, -172, 32, 19);
  ctx.fillStyle = "#f2c14e";
  ctx.fillRect(-12 + lean, -158, 32, 5);
  // eye, smile, cheek
  ctx.fillStyle = "#22202e";
  ctx.beginPath();
  ctx.arc(13 + lean, -140, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8a4a2e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(12 + lean, -131, 6, 0.2, 1.9);
  ctx.stroke();
  ctx.fillStyle = "rgba(240,120,110,0.55)";
  ctx.beginPath();
  ctx.arc(7 + lean, -132, 5, 0, Math.PI * 2);
  ctx.fill();
  // arms to the rod grip
  ctx.strokeStyle = "#c9553e";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(10 + lean, -108);
  ctx.lineTo(38, -82);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6 + lean, -100);
  ctx.lineTo(30, -66);
  ctx.stroke();
  ctx.fillStyle = "#f2c299";
  ctx.beginPath();
  ctx.arc(39, -81, 7, 0, Math.PI * 2);
  ctx.arc(31, -65, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // the rod, bending under charge or a running fish
  const grip = { x: x + 34, y: deckY - 74 };
  const bend = rodBend(s);
  const tip = { x: ROD_TIP.x + bend * 0.35, y: ROD_TIP.y + bend };
  ctx.strokeStyle = "#6b4226";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(grip.x - 16, grip.y + 14);
  ctx.quadraticCurveTo(grip.x + 42, grip.y - 58 + bend * 0.4, tip.x, tip.y);
  ctx.stroke();
  // reel
  ctx.fillStyle = "#22202e";
  ctx.beginPath();
  ctx.arc(grip.x + 4, grip.y + 8, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c9d2e8";
  ctx.beginPath();
  ctx.arc(grip.x + 4, grip.y + 8, 4, 0, Math.PI * 2);
  ctx.fill();
  return tip;
}

function drawLineAndBobber(ctx, s, tip) {
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 1.6;
  if (s.mode === "casting" && s.bobber) {
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + s.bobber.x) / 2, Math.min(tip.y, s.bobber.y) - 30, s.bobber.x, s.bobber.y);
    ctx.stroke();
    drawBobber(ctx, s.bobber.x, s.bobber.y);
  } else if ((s.mode === "waiting" || s.mode === "bite") && s.bobber) {
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + s.bobber.x) / 2, WATER_Y - 26, s.bobber.x, s.bobber.y - 8);
    ctx.stroke();
    drawBobber(ctx, s.bobber.x, s.bobber.y);
    if (s.mode === "bite") {
      ctx.fillStyle = "#ffdf6b";
      ctx.strokeStyle = "#7c2a12";
      ctx.lineWidth = 3;
      ctx.font = "900 52px Georgia, serif";
      ctx.textAlign = "center";
      ctx.strokeText("!", s.bobber.x, WATER_Y - 44 + Math.sin(s.t * 18) * 4);
      ctx.fillText("!", s.bobber.x, WATER_Y - 44 + Math.sin(s.t * 18) * 4);
    }
  } else if (s.mode === "fighting" && s.fish) {
    const f = s.fish;
    const mouthX = f.x + f.dir * f.len * 0.48;
    // taut line sings straight; slack line sags
    const sag = (1 - Math.min(1, f.tension)) * 70;
    ctx.strokeStyle = f.tension > 0.85 ? "rgba(255,170,140,0.95)" : "rgba(255,255,255,0.9)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + mouthX) / 2, (tip.y + f.y) / 2 + sag, mouthX, f.y);
    ctx.stroke();
  } else if (s.mode === "charging") {
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 26, tip.y + 42, tip.x + 18, tip.y + 74);
    ctx.stroke();
    drawBobber(ctx, tip.x + 18, tip.y + 80);
  }
}

function drawBobber(ctx, x, y) {
  ctx.fillStyle = "#e23b3b";
  ctx.beginPath();
  ctx.arc(x, y, 9, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = "rgba(20,16,40,0.4)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#e23b3b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 9);
  ctx.lineTo(x, y - 20);
  ctx.stroke();
  ctx.fillStyle = "#ffdf6b";
  ctx.beginPath();
  ctx.arc(x, y - 22, 4, 0, Math.PI * 2);
  ctx.fill();
}

export function drawScene(ctx, s) {
  drawSky(ctx, s);
  drawWater(ctx, s);

  // ripples and splash particles
  ctx.strokeStyle = "rgba(230,250,255,0.55)";
  for (const r of s.ripples) {
    ctx.globalAlpha = Math.max(0, r.life * 0.5);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const p of s.particles) {
    ctx.fillStyle = p.color + Math.max(0, p.life) + ")";
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // the hooked fish, in full colour — it has earned it
  if (s.mode === "fighting" && s.fish) {
    const f = s.fish;
    drawFish(ctx, f.sp, f.x, f.y, f.len, f.dir, f.phase);
  }
  if (s.mode === "caught" && s.lastCatch) {
    const c = s.lastCatch;
    const bob = Math.sin(s.t * 5) * 6;
    drawFish(ctx, c.sp, 468, 252 + bob, Math.max(110, c.len), 1, s.t * 7);
  }

  drawPier(ctx, s);
  const tip = drawAngler(ctx, s);
  drawLineAndBobber(ctx, s, tip);

  // fireflies as the dark deepens
  if (hour(s).dark > 0.25) {
    for (let i = 0; i < 22; i++) {
      const x = 330 + ((i * 149 + Math.sin(s.t * 0.7 + i * 2.1) * 60 + 700) % 610);
      const y = 250 + ((i * 67) % 130) + Math.sin(s.t * 1.4 + i) * 12;
      ctx.fillStyle = `rgba(255,230,140,${0.35 + 0.4 * Math.abs(Math.sin(s.t * 2 + i * 1.7))})`;
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // vignette to keep the eye on the water
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, "rgba(8,6,26,0)");
  v.addColorStop(1, "rgba(8,6,26,0.34)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}
