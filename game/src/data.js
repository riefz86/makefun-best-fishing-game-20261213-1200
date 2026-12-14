// Lantern Tide data: the fish of the lake, the three spots, the day's
// hours, and the gear the tackle shop sells. Pure tables, no logic.

// shape drives the procedural fish art in fish-art.js:
//   perch | trout | cat | eel | round | koi | pike | moon
// spots: where it lives; hours: when it feeds (dawn, day, dusk, night);
// depth: how deep it cruises (0 surface .. 1 lake bed);
// fight: how hard it runs; weight kg range; value coins per kg.
export const SPECIES = [
  { id: "minnow", name: "Lantern Minnow", shape: "perch", body: "#f6c453", belly: "#fff3cf", fin: "#e08a2e", stripe: "#b96a1b",
    spots: ["reeds", "pier"], hours: ["dawn", "day", "dusk"], depth: 0.18, fight: 0.25, kg: [0.08, 0.3], value: 14, rarity: 1 },
  { id: "perch", name: "Ember Perch", shape: "perch", body: "#e2703a", belly: "#ffd9a8", fin: "#a83e1c", stripe: "#7c2a12",
    spots: ["reeds", "pier"], hours: ["day", "dusk"], depth: 0.35, fight: 0.45, kg: [0.3, 1.1], value: 22, rarity: 2 },
  { id: "trout", name: "Glass Trout", shape: "trout", body: "#7fc8bc", belly: "#e8fff8", fin: "#3d8f84", stripe: "#2c6e66",
    spots: ["pier", "channel"], hours: ["dawn", "dusk"], depth: 0.45, fight: 0.7, kg: [0.6, 2.4], value: 34, rarity: 3 },
  { id: "koi", name: "Paper Koi", shape: "koi", body: "#f7f0e1", belly: "#ffffff", fin: "#e4572e", stripe: "#e4572e",
    spots: ["reeds"], hours: ["day"], depth: 0.25, fight: 0.55, kg: [0.8, 3.0], value: 48, rarity: 4 },
  { id: "catfish", name: "Mudwhisker", shape: "cat", body: "#5d6b8a", belly: "#c9d2e8", fin: "#3c4763", stripe: "#2e3850",
    spots: ["reeds", "channel"], hours: ["dusk", "night"], depth: 0.85, fight: 0.9, kg: [1.5, 6.5], value: 30, rarity: 4 },
  { id: "pike", name: "Reed Pike", shape: "pike", body: "#6a994e", belly: "#e9f5db", fin: "#386641", stripe: "#24402a",
    spots: ["reeds", "channel"], hours: ["dawn", "day"], depth: 0.4, fight: 1.05, kg: [1.2, 5.0], value: 42, rarity: 5 },
  { id: "eel", name: "Velvet Eel", shape: "eel", body: "#4a3b78", belly: "#9d8fd0", fin: "#2e2452", stripe: "#c9b8ff",
    spots: ["channel", "pier"], hours: ["night"], depth: 0.7, fight: 0.85, kg: [0.7, 2.8], value: 66, rarity: 6 },
  { id: "puffer", name: "Bubble Puffer", shape: "round", body: "#f2d16b", belly: "#fff6d8", fin: "#d9a441", stripe: "#b57f22",
    spots: ["pier"], hours: ["day", "dusk"], depth: 0.3, fight: 0.4, kg: [0.4, 1.4], value: 55, rarity: 5 },
  { id: "sturgeon", name: "Old Channel King", shape: "pike", body: "#8a7f6a", belly: "#e6dcc4", fin: "#5c5340", stripe: "#453d2d",
    spots: ["channel"], hours: ["dawn", "night"], depth: 0.92, fight: 1.5, kg: [6, 18], value: 58, rarity: 8 },
  { id: "moonfish", name: "Moonmoth Fish", shape: "moon", body: "#dfe9ff", belly: "#ffffff", fin: "#9db8ff", stripe: "#7d9bff",
    spots: ["pier", "channel"], hours: ["night"], depth: 0.22, fight: 0.95, kg: [0.5, 1.8], value: 140, rarity: 10 },
];

export const SPOTS = [
  { id: "reeds", name: "Reed Shallows", key: "1", depth: 0.45, blurb: "Warm shallows. Small fish, honest bites." },
  { id: "pier", name: "Lantern Pier", key: "2", depth: 0.7, blurb: "Under the lamps. Everything visits." },
  { id: "channel", name: "Deep Channel", key: "3", depth: 1.0, blurb: "Cold and dark. The big ones cruise here." },
];

// One cast moves the clock one step; the lake changes its mood and menu.
export const HOURS = [
  { id: "dawn", name: "Dawn", sky: ["#f7b267", "#f4845f", "#7a4a7e"], sun: 0.16, dark: 0.12 },
  { id: "day", name: "Midday", sky: ["#8fd3f4", "#5fb2e5", "#2e6fb7"], sun: 0.85, dark: 0 },
  { id: "dusk", name: "Dusk", sky: ["#ffb36b", "#e2607a", "#46306e"], sun: 0.1, dark: 0.3 },
  { id: "night", name: "Night", sky: ["#1d2a5e", "#141c44", "#0a0f2e"], sun: -0.2, dark: 0.72 },
];

// Rods raise the safe tension and the cast reach; lures pull rarer fish;
// line raises the snap limit. Prices in coins from selling the catch.
export const GEAR = [
  { id: "rod1", kind: "rod", name: "Willow Rod", price: 0, power: 1.0, blurb: "Bends like a reed. Yours already." },
  { id: "rod2", kind: "rod", name: "Bamboo Rod", price: 240, power: 1.35, blurb: "Longer cast, steadier hand." },
  { id: "rod3", kind: "rod", name: "Lanternwood Rod", price: 750, power: 1.8, blurb: "Casts to the channel's heart." },
  { id: "lure1", kind: "lure", name: "Bread Crumb", price: 0, luck: 1.0, blurb: "Honest. Mostly minnows agree." },
  { id: "lure2", kind: "lure", name: "Glow Grub", price: 180, luck: 1.7, blurb: "Shines. Curious fish come closer." },
  { id: "lure3", kind: "lure", name: "Moon Moth Fly", price: 600, luck: 2.8, blurb: "Tied from dusk itself." },
  { id: "line1", kind: "line", name: "Cotton Line", price: 0, strength: 1.0, blurb: "Snaps if you bully it." },
  { id: "line2", kind: "line", name: "Silk Line", price: 210, strength: 1.45, blurb: "Forgives a hard run." },
  { id: "line3", kind: "line", name: "Spiderwire Line", price: 650, strength: 2.1, blurb: "Holds the Old Channel King." },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}

export function gearById(id) {
  return GEAR.find((g) => g.id === id);
}
