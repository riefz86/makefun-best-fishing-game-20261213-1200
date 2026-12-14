// Lantern Tide fish art: each species is drawn procedurally on canvas —
// body silhouette by shape family, belly, stripes or spots, fins, tail,
// eye, and the details that name it (catfish whiskers, eel ribbon,
// puffer spines, moonfish glow). dir is +1 facing right, -1 facing left;
// wiggle is a swim phase in radians.

function bodyPath(ctx, shape, len, h) {
  const x0 = -len / 2;
  const x1 = len / 2;
  ctx.beginPath();
  if (shape === "round") {
    ctx.ellipse(0, 0, len * 0.42, h * 0.95, 0, 0, Math.PI * 2);
  } else if (shape === "eel") {
    ctx.moveTo(x0, 0);
    ctx.quadraticCurveTo(-len * 0.1, -h * 0.55, x1 * 0.82, -h * 0.28);
    ctx.quadraticCurveTo(x1, 0, x1 * 0.82, h * 0.3);
    ctx.quadraticCurveTo(-len * 0.1, h * 0.6, x0, 0);
  } else if (shape === "pike") {
    ctx.moveTo(x0, 0);
    ctx.quadraticCurveTo(-len * 0.05, -h * 0.62, len * 0.28, -h * 0.34);
    ctx.lineTo(x1, -h * 0.1);
    ctx.lineTo(x1, h * 0.14);
    ctx.quadraticCurveTo(len * 0.1, h * 0.55, -len * 0.2, h * 0.42);
    ctx.quadraticCurveTo(x0 + len * 0.08, h * 0.2, x0, 0);
  } else if (shape === "cat") {
    ctx.moveTo(x0, 0);
    ctx.quadraticCurveTo(-len * 0.1, -h * 0.72, len * 0.3, -h * 0.55);
    ctx.quadraticCurveTo(x1, -h * 0.4, x1, 0);
    ctx.quadraticCurveTo(x1, h * 0.45, len * 0.25, h * 0.58);
    ctx.quadraticCurveTo(-len * 0.15, h * 0.7, x0, 0);
  } else {
    // perch, trout, koi, moon: a classic teardrop
    ctx.moveTo(x0, 0);
    ctx.quadraticCurveTo(-len * 0.12, -h * 0.95, len * 0.22, -h * 0.72);
    ctx.quadraticCurveTo(x1, -h * 0.35, x1, 0);
    ctx.quadraticCurveTo(x1, h * 0.4, len * 0.18, h * 0.78);
    ctx.quadraticCurveTo(-len * 0.15, h * 0.95, x0, 0);
  }
  ctx.closePath();
}

function drawTail(ctx, sp, len, h, sway) {
  const bx = -len / 2;
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  if (sp.shape === "eel") {
    ctx.moveTo(bx + 4, -h * 0.3);
    ctx.quadraticCurveTo(bx - len * 0.22, sway * 6, bx + 4, h * 0.34);
  } else if (sp.shape === "moon") {
    ctx.moveTo(bx + 6, 0);
    ctx.quadraticCurveTo(bx - len * 0.3, -h * 1.15 + sway * 8, bx - len * 0.16, 0);
    ctx.quadraticCurveTo(bx - len * 0.3, h * 1.15 + sway * 8, bx + 6, 0);
  } else {
    const spread = sp.shape === "round" ? 0.55 : 0.95;
    ctx.moveTo(bx + 6, 0);
    ctx.lineTo(bx - len * 0.24, -h * spread + sway * 7);
    ctx.quadraticCurveTo(bx - len * 0.13, sway * 7, bx - len * 0.24, h * spread + sway * 7);
    ctx.closePath();
  }
  ctx.fill();
}

function drawMarkings(ctx, sp, len, h) {
  ctx.save();
  bodyPath(ctx, sp.shape, len, h);
  ctx.clip();
  // pale belly
  ctx.fillStyle = sp.belly;
  ctx.beginPath();
  ctx.ellipse(len * 0.05, h * 0.72, len * 0.52, h * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = sp.stripe;
  if (sp.shape === "perch") {
    for (let i = 0; i < 4; i++) {
      const x = -len * 0.3 + i * len * 0.19;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse(x, 0, len * 0.045, h * 0.95, 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.shape === "trout" || sp.shape === "pike") {
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 14; i++) {
      const x = -len * 0.42 + ((i * 37) % 100) / 100 * len * 0.85;
      const y = -h * 0.55 + ((i * 53) % 100) / 100 * h * 1.0;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.6, len * 0.022), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.shape === "koi") {
    ctx.globalAlpha = 0.9;
    const patches = [[-0.28, -0.3, 0.2], [0.02, 0.25, 0.26], [0.3, -0.35, 0.17]];
    for (const [px, py, pr] of patches) {
      ctx.beginPath();
      ctx.ellipse(px * len, py * h, pr * len * 0.55, pr * h * 1.15, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.shape === "eel") {
    ctx.globalAlpha = 0.75;
    ctx.fillRect(-len / 2, -h * 0.14, len, h * 0.2);
  } else if (sp.shape === "moon") {
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(len * 0.05, -h * 0.1, h * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sp.body;
    ctx.beginPath();
    ctx.arc(len * 0.05 + h * 0.22, -h * 0.24, h * 0.36, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

export function drawFish(ctx, sp, x, y, len, dir, wiggle, alpha = 1) {
  const h = len * (sp.shape === "round" ? 0.42 : sp.shape === "eel" ? 0.16 : 0.3);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  ctx.rotate(Math.sin(wiggle) * 0.06);
  const sway = Math.sin(wiggle * 2.2);

  if (sp.shape === "moon") {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, len * 0.85);
    glow.addColorStop(0, "rgba(160,190,255,0.5)");
    glow.addColorStop(1, "rgba(160,190,255,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, len * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  drawTail(ctx, sp, len, h, sway);

  // dorsal fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.22, -h * 0.72);
  ctx.quadraticCurveTo(0, -h * 1.5, len * 0.24, -h * 0.66);
  ctx.quadraticCurveTo(0, -h * 0.85, -len * 0.22, -h * 0.72);
  ctx.fill();

  bodyPath(ctx, sp.shape, len, h);
  ctx.fillStyle = sp.body;
  ctx.fill();
  drawMarkings(ctx, sp, len, h);
  bodyPath(ctx, sp.shape, len, h);
  ctx.strokeStyle = "rgba(20,16,40,0.35)";
  ctx.lineWidth = Math.max(1, len * 0.016);
  ctx.stroke();

  // pectoral fin, flapping with the swim
  ctx.fillStyle = sp.fin;
  ctx.save();
  ctx.translate(len * 0.16, h * 0.32);
  ctx.rotate(0.7 + Math.sin(wiggle * 2.2 + 1) * 0.35);
  ctx.beginPath();
  ctx.ellipse(len * 0.09, 0, len * 0.11, h * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // gill curve
  ctx.strokeStyle = "rgba(20,16,40,0.3)";
  ctx.lineWidth = Math.max(1, len * 0.014);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, h * 0.62, -1.1, 1.1);
  ctx.stroke();

  if (sp.shape === "cat") {
    ctx.strokeStyle = sp.belly;
    ctx.lineWidth = Math.max(1.2, len * 0.02);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, h * 0.18 * s);
      ctx.quadraticCurveTo(len * 0.66, h * 0.5 * s, len * 0.8, h * 0.34 * s + sway * 3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(len * 0.44, h * 0.3 * s);
      ctx.quadraticCurveTo(len * 0.6, h * 0.85 * s, len * 0.7, h * 0.95 * s);
      ctx.stroke();
    }
  }
  if (sp.shape === "round") {
    ctx.strokeStyle = sp.stripe;
    ctx.lineWidth = Math.max(1, len * 0.018);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3;
      const rx = Math.cos(a) * len * 0.4;
      const ry = Math.sin(a) * h * 0.9;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx * 1.14, ry * 1.22);
      ctx.stroke();
    }
  }

  // eye and mouth
  const eyeX = len * 0.36;
  const eyeY = -h * 0.22;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, Math.max(2, len * 0.045), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#18122e";
  ctx.beginPath();
  ctx.arc(eyeX + len * 0.014, eyeY, Math.max(1.2, len * 0.026), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(20,16,40,0.55)";
  ctx.lineWidth = Math.max(1, len * 0.016);
  ctx.beginPath();
  ctx.arc(len * 0.47, h * 0.1, len * 0.045, 0.4, 2.4);
  ctx.stroke();

  ctx.restore();
  ctx.globalAlpha = 1;
}

// A dark silhouette for fish cruising under the surface, before the bite.
export function drawShadowFish(ctx, sp, x, y, len, dir, wiggle) {
  drawFish(ctx, { ...sp, body: "#0d2b3e", belly: "#0d2b3e", fin: "#0d2b3e", stripe: "#0d2b3e" },
    x, y, len, dir, wiggle, 0.38);
}
