// Lantern Tide entry: wires keyboard and mouse to the world simulation
// and runs the render loop. Hold SPACE (or the mouse) to charge and
// release to cast; strike on the dunk; hold to reel, ease off on runs;
// 1/2/3 change spot, L opens the fish log, B the tackle shop.

import {
  createState, update, pressAction, releaseAction, chooseSpot,
  togglePanel, sellBasket, buyGear,
} from "./world.js";
import { drawScene } from "./render.js";
import { drawHud, hudButtons } from "./hud.js";
import { wakeAudio } from "./audio.js";
import { stageShot } from "./shots.js";

const canvas = document.getElementById("lake");
const ctx = canvas.getContext("2d");
const state = createState();

const shotParam = new URLSearchParams(location.search).get("shot");
if (shotParam) stageShot(state, Number(shotParam));

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function buttonAt(x, y) {
  const btns = hudButtons(state);
  for (let i = btns.length - 1; i >= 0; i--) {
    const b = btns[i];
    if (state.panel && b.y > canvas.height - 60) continue;
    if (state.panel === "log" && b.id !== "close") continue;
    if (state.panel === "shop" && !["gear:", "sell", "close"].some((p) => b.id.startsWith(p))) continue;
    if (!state.panel && (b.id.startsWith("gear:") || b.id === "close")) continue;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}

function activateButton(id) {
  if (id.startsWith("spot:")) chooseSpot(state, Number(id.slice(5)));
  else if (id === "log") togglePanel(state, "log");
  else if (id === "shop") togglePanel(state, "shop");
  else if (id === "sell") sellBasket(state);
  else if (id === "close") state.panel = null;
  else if (id.startsWith("gear:")) buyGear(state, id.slice(5));
}

let pointerOnButton = false;
canvas.addEventListener("pointerdown", (event) => {
  wakeAudio();
  const { x, y } = canvasPos(event);
  const b = buttonAt(x, y);
  pointerOnButton = Boolean(b);
  if (b) activateButton(b.id);
  else pressAction(state);
});
window.addEventListener("pointerup", () => {
  if (!pointerOnButton) releaseAction(state);
  pointerOnButton = false;
});

let spaceHeld = false;
window.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  wakeAudio();
  const key = event.key.toLowerCase();
  if (key === " " || key === "enter") {
    event.preventDefault();
    spaceHeld = true;
    pressAction(state);
  } else if (key === "1" || key === "2" || key === "3") {
    chooseSpot(state, Number(key) - 1);
  } else if (key === "l") {
    togglePanel(state, "log");
  } else if (key === "b") {
    togglePanel(state, "shop");
  } else if (key === "escape") {
    state.panel = null;
  }
});
window.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  if ((key === " " || key === "enter") && spaceHeld) {
    spaceHeld = false;
    releaseAction(state);
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(state, dt);
  drawScene(ctx, state);
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for play-testing in the console.
window.lanternTide = state;
