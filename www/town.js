// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Fluffle Adventures: Meadow Town. Copyright (C) 2026 Carol and Josh (jhdrummer3).
// A collect-and-battle town in the style of voice pet games like Gacha Pets:
// hatch Bloom Eggs to collect Meadow Buddies (common to mythic, with a promise of
// a mythic every 40 hatches), level and feed them, give them charms and elixirs,
// evolve them, and send a team with your Fluffle into auto-battles: the Endless
// Root Tunnels, the Clover Arena, plus a daycare, fishing docks, a farm, a kitchen
// and a spa. Every buddy, place and name is original. Eggs are only earned by
// playing: there is nothing to buy with real money.
// Screens start with "t_" and buttons with "t" (see fluffle.js).
"use strict";

// ---- Meadow Buddies: [id, name, element, rarity, skill, about, color] ------------------
// Elements: bloom beats water, water beats sun, sun beats wind, wind beats bloom.
var ELEMENTS = { bloom: "bloom", water: "water", sun: "sun", wind: "wind" };
var BEATS = { bloom: "water", water: "sun", sun: "wind", wind: "bloom" };
var RARITIES = ["common", "uncommon", "rare", "legendary", "mythic"];
var RARITY_WEIGHT = [50, 28, 14, 6, 2];
var RARITY_POWER = [1, 1.15, 1.3, 1.5, 1.75];
var PITY = 40;
var SKILLS = {
  strike: "a big hit on one foe", heal: "heals the whole team a little", shield: "protects the team from the next hits", sweep: "hits every foe at once"
};
var BUDDIES = [
  ["pebblebun", "Pebblebun", "bloom", 0, "shield", "a round bunny with a mossy stone on its back", [0.6, 0.7, 0.5]],
  ["puddlepup", "Puddlepup", "water", 0, "strike", "a puppy who loves jumping in puddles", [0.45, 0.65, 0.95]],
  ["sunbug", "Sunbug", "sun", 0, "strike", "a ladybug whose spots glow warm", [1, 0.5, 0.2]],
  ["breezlet", "Breezlet", "wind", 0, "sweep", "a tiny bird that rides the breeze", [0.8, 0.9, 1]],
  ["mossmouse", "Mossmouse", "bloom", 0, "heal", "a mouse with a coat of soft moss", [0.4, 0.65, 0.35]],
  ["dripfrog", "Dripfrog", "water", 0, "heal", "a frog who hums in the rain", [0.3, 0.75, 0.6]],
  ["emberkit", "Emberkit", "sun", 0, "sweep", "a kitten with a tail like a candle flame", [1, 0.35, 0.25]],
  ["featherfluff", "Featherfluff", "wind", 0, "shield", "a ball of soft white feathers", [0.95, 0.95, 0.95]],
  ["thornhog", "Thornhog", "bloom", 1, "strike", "a hedgehog with flowers on its spines", [0.55, 0.45, 0.35]],
  ["bubblefin", "Bubblefin", "water", 1, "sweep", "a fish that floats in its own bubble", [0.4, 0.8, 1]],
  ["glowmoth", "Glowmoth", "sun", 1, "heal", "a moth whose wings shine like lanterns", [1, 0.85, 0.4]],
  ["gustfox", "Gustfox", "wind", 1, "strike", "a fox who runs faster than the wind", [0.95, 0.6, 0.3]],
  ["acornowl", "Acornowl", "bloom", 1, "sweep", "an owl wearing an acorn cap", [0.6, 0.4, 0.25]],
  ["shellsnail", "Shellsnail", "water", 1, "shield", "a snail with a shell like a seashell", [0.95, 0.75, 0.8]],
  ["lilyswan", "Lilyswan", "water", 2, "heal", "a swan with lily pads for wings", [0.9, 0.95, 1]],
  ["sparkbee", "Sparkbee", "sun", 2, "sweep", "a bee that crackles with sunshine", [1, 0.85, 0.1]],
  ["cloudlamb", "Cloudlamb", "wind", 2, "shield", "a lamb made of fluffy cloud", [0.92, 0.93, 1]],
  ["vinecat", "Vinecat", "bloom", 2, "strike", "a cat with a tail of curling vines", [0.35, 0.7, 0.3]],
  ["coralpup", "Coralpup", "water", 2, "strike", "a seal pup with coral freckles", [1, 0.55, 0.55]],
  ["thunderstag", "Thunderstag", "wind", 3, "sweep", "a deer with antlers of silver lightning", [0.7, 0.75, 0.95]],
  ["sunmane", "Sunmane", "sun", 3, "strike", "a lion whose mane is a ring of sunrays", [1, 0.7, 0.15]],
  ["elderoak", "Elderoak", "bloom", 3, "heal", "a gentle bear with a tree growing on its back", [0.45, 0.35, 0.2]],
  ["moonwing", "Moonwing Dragon", "wind", 4, "sweep", "a small dragon with wings like moonlit petals", [0.75, 0.7, 1]],
  ["tidecrown", "Tidecrown Whale", "water", 4, "heal", "a tiny whale wearing a crown of sea foam", [0.3, 0.5, 0.9]],
  ["goldkoi", "Goldfin Koi", "water", 2, "shield", "a golden fish only found by fishing", [1, 0.8, 0.2]]
];
// Six buddies can evolve at level 10: [from, to name, new about].
var EVOLVE = { pebblebun: ["Boulderbun", "a big bunny carrying a whole mossy boulder"], puddlepup: ["Torrentpup", "a strong dog who can make waves"],
  sunbug: ["Blazebug", "a beetle shining like the noon sun"], breezlet: ["Galewing", "a swift bird that makes its own wind"],
  thornhog: ["Briarboar", "a mighty boar with a rose bush on its back"], sparkbee: ["Queen Sparkbee", "a royal bee with a crown of light"] };
var EVOLVE_LEVEL = 10;
// Rival trainers in the Clover Arena, weakest first.
var RIVALS = ["Tilly the toad", "Barnaby the badger", "Rosie the rabbit", "Captain Quill the porcupine", "Juniper the jay", "Sir Wiggles the worm",
  "Professor Pinecone the squirrel", "Duchess Dandelion the deer", "Grizzle the grand bear", "Champion Aurora the swan"];
// Bosses of the Endless Root Tunnels, every 5 floors.
var BOSSES = [["Gnarl the root troll", "bloom"], ["Mudwhirl the bog toad", "water"], ["Cinderclaw the cave lizard", "sun"], ["Howler the tunnel bat", "wind"]];
var BOSS_FLOORS = 5;

function buddyInfo(id) { return BUDDIES.find(b => b[0] === id); }
function bName(b) { return b.evo && EVOLVE[b.sp] ? EVOLVE[b.sp][0] : buddyInfo(b.sp)[1]; }
function article(w) { return /^[aeiou]/i.test(w) ? "an " + w : "a " + w; }

// ---- Getting the town ready (saves from before Meadow Town are filled in) ---------------
function tInit(g) {
  if (g.town) return g.town;
  g.town = { eggs: 0, pity: 0, hatched: 0, buddies: [], team: [], daycare: [], lvl: 1, xp: 0, hurt: {}, items: { treat: 0, veg: 0, fish: 0, tonic: 0, elixir: 0, charm: 0 },
    farm: [0, 0, 0], casts: 0, freeEgg: -1, best: 0, rank: 0, arenaDay: -1, dun: null, fish: null, last: null, log: [], seenStarter: false, nextId: 1 };
  return g.town;
}
function tEl(g) { return { daisy: "wind", bluebell: "water", poppy: "sun", lavender: "wind", sunflower: "sun", clover: "bloom" }[g.kind] || "bloom"; }
// The fighting numbers of a buddy, or of your Fluffle ("me").
function stats(g, b) {
  const T = tInit(g);
  if (b === "me") {
    const L = T.lvl, k = [0, 0.75, 0.9, 1][g.stage];
    return { key: "me", name: g.name, el: tEl(g), lvl: L, max: Math.round((60 + 12 * L) * k), atk: Math.round((12 + 3 * L) * k), def: Math.round((8 + 2 * L) * k), spd: Math.round((10 + 2 * L) * k), skill: "strike" };
  }
  const info = buddyInfo(b.sp), p = RARITY_POWER[info[3]] * (b.evo ? 1.25 : 1), up = 1 + 0.1 * (b.lvl - 1), el = info[2];
  return { key: "b" + b.id, name: bName(b), el: el, lvl: b.lvl,
    max: Math.round((50 + (el === "water" ? 12 : 0)) * p * up), atk: Math.round(((11 + (el === "sun" ? 3 : 0)) * p + b.atkUp) * up),
    def: Math.round(((7 + (el === "bloom" ? 3 : 0)) * p + b.defUp + (b.charm ? 4 : 0)) * up), spd: Math.round((9 + (el === "wind" ? 4 : 0)) * p * up), skill: info[4] };
}
function teamMembers(g) {
  const T = tInit(g), out = [];
  if (g.stage > 0) out.push("me");
  for (const id of T.team) { const b = T.buddies.find(x => x.id === id); if (b && T.daycare.indexOf(id) < 0) out.push(b); }
  return out;
}
function fighters(g) {
  const T = tInit(g);
  return teamMembers(g).map(m => { const s = stats(g, m); s.hp = Math.max(0, s.max - (T.hurt[s.key] || 0)); return s; });
}
function giveXp(g, who, n) {
  const T = tInit(g); let ups = 0;
  if (who === "me") { T.xp += n; while (T.lvl < 30 && T.xp >= 30 * T.lvl) { T.xp -= 30 * T.lvl; T.lvl++; ups++; } return ups ? g.name + " is now level " + T.lvl + "." : ""; }
  who.xp += n; while (who.lvl < 30 && who.xp >= 30 * who.lvl) { who.xp -= 30 * who.lvl; who.lvl++; ups++; }
  return ups ? bName(who) + " is now level " + who.lvl + "." : "";
}

// ---- Hatching -------------------------------------------------------------------------------
function hatch(g) {
  const T = tInit(g);
  T.eggs--; T.hatched++; T.pity++;
  let r;
  if (T.pity >= PITY) r = 4;
  else { let x = rnd(g) * 100; r = 0; while (r < 4 && x >= RARITY_WEIGHT[r]) { x -= RARITY_WEIGHT[r]; r++; } }
  if (r === 4) T.pity = 0;
  const pool = BUDDIES.filter(b => b[3] === r && b[0] !== "goldkoi"), info = pick(g, pool);
  return addBuddy(g, info[0]);
}
function addBuddy(g, sp) {
  const T = tInit(g), info = buddyInfo(sp), have = T.buddies.find(b => b.sp === sp);
  if (have) { const up = giveXp(g, have, 30); return { info: info, dup: true, say: "It's another " + info[1] + "! It joins your " + info[1] + " and gives it 30 experience. " + up }; }
  const b = { id: T.nextId++, sp: sp, lvl: 1, xp: 0, atkUp: 0, defUp: 0, charm: false, evo: false, happy: 70 };
  T.buddies.push(b);
  if (T.team.length < 3) T.team.push(b.id);
  return { info: info, dup: false, say: "Crack! Out hatches " + info[1] + ", " + article(RARITIES[info[3]]) + " " + info[2] + " buddy: " + info[5] + ". " + (T.team.indexOf(b.id) >= 0 ? "It joins your team!" : "It's in your buddy list.") };
}

// ---- Battles ---------------------------------------------------------------------------------
function foe(name, el, lvl, boss) {
  const up = 1 + 0.16 * (lvl - 1) + 0.12 * Math.max(0, lvl - 20), k = boss ? 2.4 : 1;
  return { key: "f" + name, name: name, el: el, lvl: lvl, max: Math.round(48 * up * k), hp: Math.round(48 * up * k), atk: Math.round(10 * up * (boss ? 1.3 : 1)), def: Math.round(7 * up), spd: Math.round(9 * up), skill: boss ? "sweep" : pick0(el) };
}
function pick0(el) { return { bloom: "shield", water: "heal", sun: "strike", wind: "sweep" }[el]; }
function wildFoes(g, lvl, n) {
  const out = [];
  for (let i = 0; i < n; i++) { const pool = BUDDIES.filter(b => b[3] <= Math.min(3, Math.floor(lvl / 8)) && b[0] !== "goldkoi"), info = pick(g, pool); out.push(foe("wild " + info[1], info[2], lvl, false)); }
  out.forEach((f, i) => { f.key = "f" + i; });
  return out;
}
function mult(a, b) { return BEATS[a] === b ? 1.5 : BEATS[b] === a ? 0.75 : 1; }
// An auto-battle. Gives {win, rounds, log} and changes the hit points in mine.
function battle(g, mine, foes) {
  const log = [], all = mine.map(f => Object.assign(f, { side: 0, turn: 0 })).concat(foes.map(f => Object.assign(f, { side: 1, turn: 0 })));
  const shield = [0, 0];
  let round = 0;
  const alive = s => all.filter(f => f.side === s && f.hp > 0);
  while (round < 30 && alive(0).length && alive(1).length) {
    round++;
    const order = all.filter(f => f.hp > 0).sort((a, b) => b.spd - a.spd || a.side - b.side);
    for (const f of order) {
      if (f.hp <= 0) continue;
      const enemies = alive(1 - f.side); if (!enemies.length) break;
      f.turn++;
      const special = f.turn % 3 === 0;
      const hit = (t, k) => {
        let d = Math.max(1, Math.round(f.atk * mult(f.el, t.el) * k * (0.85 + rnd(g) * 0.3) - t.def * 0.5));
        if (shield[t.side] > 0) { d = Math.max(1, Math.round(d / 2)); shield[t.side]--; }
        t.hp = Math.max(0, t.hp - d);
        return d;
      };
      if (special && f.skill === "heal") { const friends = alive(f.side); for (const x of friends) x.hp = Math.min(x.max, x.hp + Math.round(x.max * 0.2)); log.push(f.name + " uses a healing glow. The team feels better."); continue; }
      if (special && f.skill === "shield") { shield[f.side] = 3; log.push(f.name + " puts up a petal shield."); continue; }
      if (special && f.skill === "sweep") { const ds = enemies.map(t => hit(t, 0.8)); log.push(f.name + " uses a sweeping gust and hits everyone for " + ds.join(", ") + "." + downs(enemies)); continue; }
      const t = enemies.reduce((a, b) => a.hp <= b.hp ? a : b), m = mult(f.el, t.el);
      const d = hit(t, special ? 1.6 : 1);
      log.push(f.name + (special ? " uses a power hit on " : " hits ") + t.name + " for " + d + (m > 1 ? ", super strong!" : m < 1 ? ", not very strong." : ".") + (t.hp <= 0 ? " " + t.name + " is out!" : ""));
    }
  }
  return { win: alive(0).length > 0 && !alive(1).length, rounds: round, log: log };
}
function downs(list) { const out = list.filter(t => t.hp <= 0).map(t => t.name); return out.length ? " " + listAnd(out) + (out.length === 1 ? " is" : " are") + " out!" : ""; }
function saveHurt(g, mine) { const T = tInit(g); for (const f of mine) T.hurt[f.key] = f.max - f.hp; }
function teamHp(g) { return fighters(g).map(f => f.name + " " + f.hp + " of " + f.max).join(", "); }
function battleXp(g, n) {
  const T = tInit(g), notes = [];
  for (const m of teamMembers(g)) { const s = giveXp(g, m, n); if (s) notes.push(s); }
  void T;
  return notes.join(" ");
}

// ---- Screens ---------------------------------------------------------------------------------
function tScreen(g) {
  const T = tInit(g), B2 = (id, l, a) => ({ id: id, label: l, about: a || "" });
  const items = T.items, teamText = fighters(g).length ? "Your team: " + teamHp(g) + "." : "Your team is empty.";
  switch (g.scr) {
  case "t_town": {
    const lines = [header(g), "Meadow Town is full of little shops and paths. You have " + T.eggs + " Bloom " + (T.eggs === 1 ? "Egg" : "Eggs") + ", " + T.buddies.length + " buddies and " + coins(g.coins) + ".", teamText];
    if (T.freeEgg !== g.day) lines.push("A free egg is waiting at the Hatchery today!");
    return { id: "t_town", title: "Meadow Town", music: "town", who: "mole", lines: lines, buttons: [
      B2("tgo:t_hatch", "The Hatchery: hatch Bloom Eggs", T.eggs + " eggs"), B2("tgo:t_buddies", "My buddies and team", T.buddies.length + " buddies"), B2("tgo:t_dun", "The Endless Root Tunnels", "Best floor " + T.best),
      B2("tgo:t_arena", "The Clover Arena", "Rank " + T.rank + " of " + RIVALS.length), B2("tgo:t_spa", "The Dewdrop Spa: heal your team", "Free"), B2("tgo:t_daycare", "Buddy Daycare", T.daycare.length + " of 2 buddies"),
      B2("tgo:t_docks", "Lily Pond Docks: go fishing"), B2("tgo:t_farm", "The farm and kitchen"), B2("tgo:t_shop", "The town shop", "Tonics and treats"), B2("tgo:t_book", "The Buddy Book", "Which buddies you have"), B2("out", "Leave town")] };
  }
  case "t_hatch": {
    const b = [];
    if (T.freeEgg !== g.day) b.push(B2("tfree", "Take today's free egg"));
    if (T.eggs > 0) b.push(B2("thatch", "Hatch an egg", T.eggs + " left"));
    if (T.eggs >= 5) b.push(B2("thatch5", "Hatch 5 eggs"));
    b.push(B2("ttown", "Back to town"));
    return { id: "t_hatch", title: "The Hatchery", music: "town", who: "bramble", lines: ["Warm nests of straw hold Bloom Eggs. Each one hatches into a Meadow Buddy: common, uncommon, rare, legendary or mythic.", "You have " + T.eggs + " " + (T.eggs === 1 ? "egg" : "eggs") + ". Eggs hatched: " + T.hatched + ". A mythic buddy is promised within " + (PITY - T.pity) + " more " + (PITY - T.pity === 1 ? "egg" : "eggs") + ".", "Get eggs from the tunnels, the arena, the daycare, fishing, and one free egg every day."], buttons: b };
  }
  case "t_buddies": {
    const b = T.buddies.map(x => { const s = stats(g, x), info = buddyInfo(x.sp); return B2("tsel:" + x.id, bName(x) + ", level " + x.lvl + (T.team.indexOf(x.id) >= 0 ? ", on the team" : "") + (T.daycare.indexOf(x.id) >= 0 ? ", at daycare" : ""), RARITIES[info[3]] + " " + info[2] + ". Health " + s.max + ", attack " + s.atk + ", defense " + s.def + ", speed " + s.spd + "."); });
    b.push(B2("ttown", "Back to town"));
    const me = stats(g, "me");
    return { id: "t_buddies", title: "My buddies", music: "town", who: "narrator", lines: [g.stage > 0 ? g.name + " leads the team: level " + T.lvl + ", " + me.el + ", health " + me.max + ", attack " + me.atk + "." : g.name + " is a baby, so the buddies battle while " + pro(g).sub + " watches and cheers.", "Up to 3 buddies join the team. " + (T.buddies.length ? "Choose a buddy to feed it, train it, or put it on the team." : "Hatch eggs at the Hatchery to get buddies.")], buttons: b };
  }
  case "t_buddy": {
    const x = T.buddies.find(y => y.id === T.sel); if (!x) { g.scr = "t_buddies"; return tScreen(g); }
    const s = stats(g, x), info = buddyInfo(x.sp), on = T.team.indexOf(x.id) >= 0, b = [];
    b.push(on ? B2("tteamoff", "Take off the team") : B2("tteamon", "Put on the team", T.team.length >= 3 ? "The team is full: one buddy will swap out" : ""));
    if (items.treat) b.push(B2("tfeed", "Feed a buddy treat", items.treat + " treats. Gives 25 experience"));
    if (items.elixir) b.push(B2("telixir", "Give an elixir", items.elixir + " elixirs. Raises attack and defense for good"));
    if (items.charm && !x.charm) b.push(B2("tcharm", "Give a charm to wear", items.charm + " charms. Raises defense"));
    if (EVOLVE[x.sp] && !x.evo) b.push(B2("tevolve", "Evolve into " + EVOLVE[x.sp][0], x.lvl >= EVOLVE_LEVEL ? "Costs 20 coins" : "At level " + EVOLVE_LEVEL));
    b.push(B2("tpat", "Pat " + bName(x)), B2("tgo:t_buddies", "Back to my buddies"));
    return { id: "t_buddy", title: bName(x), music: "town", who: "narrator", lines: [bName(x) + " is " + article(RARITIES[info[3]]) + " " + info[2] + " buddy: " + (x.evo ? EVOLVE[x.sp][1] : info[5]) + ".",
      "Level " + x.lvl + ", " + x.xp + " of " + 30 * x.lvl + " experience. Health " + s.max + ", attack " + s.atk + ", defense " + s.def + ", speed " + s.spd + ". Special move: " + SKILLS[s.skill] + "." + (x.charm ? " Wearing a charm." : ""),
      cap(info[2]) + " is strong against " + BEATS[info[2]] + ", and weak against " + Object.keys(BEATS).find(k => BEATS[k] === info[2]) + "."], buttons: b };
  }
  case "t_book": {
    const have = new Set(T.buddies.map(x => x.sp));
    const lines = RARITIES.map((r, i) => cap(r) + ": " + BUDDIES.filter(b => b[3] === i).map(b => have.has(b[0]) ? b[1] : "unknown").join(", ") + ".");
    return { id: "t_book", title: "The Buddy Book", music: "town", who: "narrator", lines: ["You have found " + have.size + " of " + BUDDIES.length + " buddies. Most hatch from eggs; the Goldfin Koi is only caught by fishing."].concat(lines), buttons: [B2("ttown", "Back to town")] };
  }
  case "t_dun": {
    const d = T.dun;
    if (!d) return { id: "t_dun", title: "The Endless Root Tunnels", music: "dungeon", who: "pip", lines: [header(g), "Twisting tunnels under the meadow go down and down forever. Every " + BOSS_FLOORS + " floors a boss waits. Your best: floor " + T.best + ".", teamText, busyCheck(g) || "Going in takes part of the day. You keep everything you find."],
      buttons: [B2("tdive", "Go into the tunnels"), B2("ttown", "Back to town")] };
    const next = d.floor + 1, boss = next % BOSS_FLOORS === 0;
    const b = [B2("tdeeper", boss ? "Fight the boss on floor " + next : "Go down to floor " + next)];
    if (items.tonic) b.push(B2("ttonic", "Drink a dewdrop tonic", items.tonic + " left. Heals the team"));
    b.push(B2("tleave", "Climb back out"));
    return { id: "t_dun2", title: "Root Tunnels, floor " + d.floor, music: "dungeon", who: "pip", lines: [d.floor ? "You are on floor " + d.floor + "." : "You stand at the top of the tunnels.", teamText, "Found so far: " + d.loot.coins + " coins, " + d.loot.eggs + " eggs, " + d.loot.elixir + " elixirs, " + d.loot.charm + " charms."], buttons: b };
  }
  case "t_fight": {
    const r = T.last;
    return { id: "t_fight", title: r.win ? "You won!" : "Your team was beaten", music: r.win ? "celebrate" : "dungeon", who: "pip", lines: [r.text].concat(r.log.slice(-3)), buttons: [B2("tlog", "Hear the whole battle", r.log.length + " moves"), B2("tgo:" + r.back, "Continue")] };
  }
  case "t_log": { const r = T.last; return { id: "t_log", title: "The whole battle", music: "", who: "narrator", lines: r.log, buttons: [B2("tgo:" + r.back, "Continue")] }; }
  case "t_arena": {
    const done = T.arenaDay === g.day, top = T.rank >= RIVALS.length;
    return { id: "t_arena", title: "The Clover Arena", music: "battle", who: "mole", lines: [header(g), "Trainers and their buddies battle in a ring of four-leaf clovers. Your rank: " + T.rank + " of " + RIVALS.length + ".", teamText,
      top ? "You are the Clover Arena champion!" : done ? "You've had your arena match today. Come back tomorrow." : "Next rival: " + RIVALS[T.rank] + ". " + (busyCheck(g) || "A match takes part of the day.")],
      buttons: (top || done ? [] : [B2("tarena", "Battle " + RIVALS[T.rank])]).concat([B2("ttown", "Back to town")]) };
  }
  case "t_spa": return { id: "t_spa", title: "The Dewdrop Spa", music: "town", who: "hoppins", lines: ["Warm dewdrop pools and soft moss beds. Doctor Hoppins helps out here. It's free.", teamText], buttons: [B2("theal", "Rest and heal the whole team"), B2("ttown", "Back to town")] };
  case "t_daycare": {
    const b = T.buddies.map(x => B2("tday:" + x.id, (T.daycare.indexOf(x.id) >= 0 ? "Bring home " : "Leave at daycare: ") + bName(x) + ", level " + x.lvl));
    b.push(B2("ttown", "Back to town"));
    return { id: "t_daycare", title: "Buddy Daycare", music: "town", who: "bramble", lines: ["Buddies at daycare play all day and night, and grow while you are busy. Each night they gain experience, and sometimes they find an egg. Up to 2 buddies. Buddies at daycare don't battle.", T.daycare.length ? "At daycare: " + T.daycare.map(id => bName(T.buddies.find(x => x.id === id))).join(", ") + "." : "No buddies at daycare."], buttons: b };
  }
  case "t_docks": {
    const f = T.fish, b = [];
    if (!f) { if (T.casts < 5) b.push(B2("tcast", "Cast your line", (5 - T.casts) + " casts left today")); }
    else b.push(B2("treel", "Reel it in!"), B2("twait", "Wait and listen"));
    b.push(B2("ttown", "Back to town"));
    return { id: "t_docks", title: "Lily Pond Docks", music: f ? "" : "town", who: "pip", lines: [f ? "Your line is in the water. Listen: a soft ripple means nothing yet; a big splashy tug means a bite! Reel in on a tug." : T.casts >= 5 ? "That's all the fishing for today. Come back tomorrow!" : "A wooden dock over the lily pond. Cast your line and listen for a bite. You have " + items.fish + " fish."], buttons: b };
  }
  case "t_farm": {
    const plot = (v, i) => v === 0 ? B2("tplant:" + i, "Plot " + (i + 1) + ": plant seeds") : v === 1 ? B2("tnone:" + i, "Plot " + (i + 1) + ": growing, ready tomorrow") : B2("tharvest:" + i, "Plot " + (i + 1) + ": harvest vegetables");
    const b = T.farm.map(plot).concat([B2("tcook", "Cook buddy treats", "2 vegetables or 1 fish make 2 treats"), B2("ttown", "Back to town")]);
    return { id: "t_farm", title: "The farm and kitchen", music: "meadow", who: "bun", lines: ["Three garden plots, and Chef Bun's kitchen next door. Seeds planted today are ready tomorrow.", "Pantry: " + items.veg + " vegetables, " + items.fish + " fish, " + items.treat + " buddy treats."], buttons: b };
  }
  case "t_shop": return { id: "t_shop", title: "The town shop", music: "shop", who: "bun", lines: ["Shelves of jars and baskets. You have " + coins(g.coins) + ".", "You have " + items.tonic + " tonics and " + items.treat + " treats."], buttons: [B2("tbuy:tonic", "A dewdrop tonic, 6 coins", "Heals your team in the tunnels"), B2("tbuy:treat", "A buddy treat, 5 coins", "Gives a buddy 25 experience"), B2("ttown", "Back to town")] };
  }
  g.scr = "t_town"; return tScreen(g);
}

// ---- Actions ---------------------------------------------------------------------------------
function tFight(g, foes, back, winText, loseText) {
  const mine = fighters(g), r = battle(g, mine, foes);
  saveHurt(g, mine);
  const T = tInit(g);
  T.last = { win: r.win, log: r.log, back: back, text: (r.win ? winText : loseText) + " The battle took " + r.rounds + " " + (r.rounds === 1 ? "round" : "rounds") + "." };
  g.scr = "t_fight";
  return r;
}
function tAct(g, a, arg) {
  const T = tInit(g), it = T.items;
  if (a === "tgo") { g.scr = arg; return R("", arg === "t_dun" || arg === "t_arena" ? ["door"] : []); }
  switch (a) {
  case "town": {
    g.scr = "t_town";
    if (!T.seenStarter) { T.seenStarter = true; T.eggs += 3; return R("Mayor Mole tips his hat. \"Welcome to Meadow Town! Here are 3 Bloom Eggs to start your buddy collection. Take them to the Hatchery.\"", ["door", "sparkle"]); }
    return R("", ["door"]);
  }
  case "ttown": g.scr = "t_town"; return R();
  case "tfree": if (T.freeEgg === g.day) return R(); T.freeEgg = g.day; T.eggs++; return R("Grandma Bramble hands you today's free Bloom Egg. It's warm!", ["sparkle"]);
  case "thatch": case "thatch5": {
    const n = a === "thatch5" ? 5 : 1; if (T.eggs < n) return R("You need more eggs.", ["bump"]);
    const out = []; let best = 0;
    for (let i = 0; i < n; i++) { const h = hatch(g); out.push(h.say); best = Math.max(best, h.info[3]); }
    return R(out.join(" "), ["crack", best >= 3 ? "fanfare" : best >= 2 ? "levelup" : "sparkle"]);
  }
  case "tsel": T.sel = +arg; g.scr = "t_buddy"; return R();
  case "tteamon": { if (T.team.indexOf(T.sel) >= 0) return R(); if (T.team.length >= 3) T.team.shift(); T.team.push(T.sel); T.daycare = T.daycare.filter(x => x !== T.sel); return R(bName(T.buddies.find(x => x.id === T.sel)) + " joins the team!", ["right"]); }
  case "tteamoff": T.team = T.team.filter(x => x !== T.sel); return R("Taken off the team.", ["click"]);
  case "tfeed": case "telixir": case "tcharm": case "tevolve": case "tpat": {
    const x = T.buddies.find(y => y.id === T.sel); if (!x) return R();
    if (a === "tpat") { x.happy = clamp(x.happy + 5); return R(bName(x) + " wiggles happily.", ["purr"]); }
    if (a === "tfeed") { if (!it.treat) return R(); it.treat--; const up = giveXp(g, x, 25 + (x.happy > 60 ? 5 : 0)); x.happy = clamp(x.happy + 10); return R(bName(x) + " munches the treat. 25 experience! " + up, ["munch"]); }
    if (a === "telixir") { if (!it.elixir) return R(); it.elixir--; x.atkUp += 2; x.defUp += 2; return R(bName(x) + " drinks the shimmering elixir. Attack and defense go up for good!", ["sparkle"]); }
    if (a === "tcharm") { if (!it.charm || x.charm) return R(); it.charm--; x.charm = true; return R(bName(x) + " wears the charm proudly. Defense goes up!", ["chime"]); }
    if (x.lvl < EVOLVE_LEVEL) return R(bName(x) + " needs to reach level " + EVOLVE_LEVEL + " first. It is level " + x.lvl + ".", ["bump"]);
    if (g.coins < 20) return R("Evolving costs 20 coins.", ["bump"]);
    g.coins -= 20; const old = bName(x); x.evo = true;
    return R("A swirl of petals! " + old + " evolved into " + bName(x) + ": " + EVOLVE[x.sp][1] + "!", ["growup"]);
  }
  case "theal": { const was = Object.keys(T.hurt).some(k => T.hurt[k] > 0); T.hurt = {}; return R(was ? "Ahh. The whole team soaks in the warm pools and is fully healed." : "Everyone is already healthy, but they enjoy the warm pools.", ["splash", "chime"]); }
  case "tday": {
    const id = +arg;
    if (T.daycare.indexOf(id) >= 0) { T.daycare = T.daycare.filter(x => x !== id); return R("Welcome home!", ["door"]); }
    if (T.daycare.length >= 2) return R("The daycare holds 2 buddies. Bring one home first.", ["bump"]);
    T.daycare.push(id); T.team = T.team.filter(x => x !== id); return R(bName(T.buddies.find(x => x.id === id)) + " runs off to play at the daycare.", ["giggle"]);
  }
  case "tbuy": {
    const price = arg === "tonic" ? 6 : 5; if (g.coins < price) return R("You need " + coins(price) + ".", ["bump"]);
    g.coins -= price; it[arg === "tonic" ? "tonic" : "treat"]++; return R("Bought! You have " + coins(g.coins) + " left.", ["register"]);
  }
  case "tplant": { const i = +arg; if (T.farm[i] !== 0) return R(); T.farm[i] = 1; return R("You plant seeds and water them. Come back tomorrow.", ["rustle", "splash"]); }
  case "tnone": return R("Still growing. It will be ready tomorrow.", []);
  case "tharvest": { const i = +arg; if (T.farm[i] !== 2) return R(); T.farm[i] = 0; it.veg += 2; return R("You pull up 2 fresh vegetables!", ["rustle"]); }
  case "tcook": {
    if (it.veg >= 2) { it.veg -= 2; it.treat += 2; return R("Chef Bun helps you cook 2 veggie buddy treats.", ["sizzle"]); }
    if (it.fish >= 1) { it.fish--; it.treat += 2; return R("Chef Bun helps you cook 2 fishy buddy treats.", ["sizzle"]); }
    return R("You need 2 vegetables or 1 fish to cook.", ["bump"]);
  }
  case "tcast": if (T.fish || T.casts >= 5) return R(); T.casts++; T.fish = { bite: false, waits: 0 }; return fishTurn(g, "Plop! Your line lands in the pond.");
  case "twait": if (!T.fish) return R(); return fishTurn(g, "");
  case "treel": {
    const f = T.fish; if (!f) return R();
    if (!f.bite) { T.fish = null; return R("You reel in too soon. Nothing on the hook. Try again.", ["wrong"]); }
    T.fish = null; const x = rnd(g);
    if (x < 0.06) { if (!T.buddies.some(b => b.sp === "goldkoi")) { const h = addBuddy(g, "goldkoi"); return R("Something golden! " + h.say, ["splash", "fanfare"]); } T.eggs++; return R("You fish up a Bloom Egg wrapped in pond weed!", ["splash", "sparkle"]); }
    if (x < 0.25) return R("An old boot! You put it in the recycling basket.", ["splash", "boing"]);
    it.fish++; return R("You caught a fish! You have " + it.fish + " fish for cooking.", ["splash", "right"]);
  }
  case "tlog": g.scr = "t_log"; return R();
  case "tdive": {
    const busy = busyCheck(g); if (busy) return R(busy, ["bump"]);
    if (!fighters(g).length) return R("Your team is empty. Hatch some buddies first.", ["bump"]);
    if (!fighters(g).some(f => f.hp > 0)) return R("Your team is too hurt. Visit the Dewdrop Spa first.", ["bump"]);
    passTime(g, 1); T.dun = { floor: 0, loot: { coins: 0, eggs: 0, elixir: 0, charm: 0 } };
    return R("Down into the cool, dark tunnels. Roots hang overhead.", ["door"]);
  }
  case "ttonic": { if (!it.tonic) return R(); it.tonic--; for (const f of fighters(g)) T.hurt[f.key] = Math.max(0, (T.hurt[f.key] || 0) - Math.round(f.max * 0.5)); return R("Everyone sips a dewdrop tonic and feels much better.", ["slurp", "chime"]); }
  case "tdeeper": {
    const d = T.dun; if (!d) return R();
    if (!fighters(g).some(f => f.hp > 0)) return R("Your team is too hurt to go on. Climb back out.", ["bump"]);
    const fl = d.floor + 1, boss = fl % BOSS_FLOORS === 0;
    const foes = boss ? [foe(BOSSES[(fl / BOSS_FLOORS - 1) % BOSSES.length][0], BOSSES[(fl / BOSS_FLOORS - 1) % BOSSES.length][1], fl + 1, true)] : wildFoes(g, fl, fl < 3 ? 1 : fl < 8 ? 2 : 3);
    const r = tFight(g, foes, "t_dun", "Floor " + fl + " is cleared!", "Oh no, your team was beaten on floor " + fl + " and climbs back out with everything found so far.");
    if (r.win) {
      const record = fl > T.best; d.floor = fl; if (record) { T.best = fl; if (fl % 10 === 0) { d.loot.eggs += 2; T.eggs += 2; T.last.text += " A new record of floor " + fl + ": 2 bonus eggs!"; } }
      const c = 2 + fl + (boss ? 10 : 0); d.loot.coins += c; g.coins += c; let got = c + " coins";
      if ((boss && record) || rnd(g) < 0.05) { d.loot.eggs++; T.eggs++; got += ", a Bloom Egg"; }
      if (rnd(g) < (boss ? 0.6 : 0.12)) { d.loot.elixir++; it.elixir++; got += ", an elixir"; }
      if (rnd(g) < (boss ? 0.4 : 0.08)) { d.loot.charm++; it.charm++; got += ", a charm"; }
      T.last.text += " You found " + got + ". " + battleXp(g, 4 + fl);
      return R("", ["right", boss ? "fanfare" : "coins"]);
    }
    T.last.back = "t_town"; T.dun = null; T.last.text += " " + battleXp(g, 3);
    return R("", ["wrong"]);
  }
  case "tleave": { const d = T.dun; T.dun = null; g.scr = "t_town"; return R(d ? "You climb back up into the sunshine with " + d.loot.coins + " coins, " + d.loot.eggs + " eggs, " + d.loot.elixir + " elixirs and " + d.loot.charm + " charms." : "", ["door"]); }
  case "tarena": {
    if (T.arenaDay === g.day || T.rank >= RIVALS.length) return R();
    const busy = busyCheck(g); if (busy) return R(busy, ["bump"]);
    if (!fighters(g).some(f => f.hp > 0)) return R("Your team needs to heal at the Dewdrop Spa first.", ["bump"]);
    passTime(g, 1); T.arenaDay = g.day;
    const lvl = 2 + T.rank * 2, n = T.rank < 2 ? 1 : T.rank < 5 ? 2 : 3, foes = wildFoes(g, lvl, n).map((f, i) => Object.assign(f, { name: RIVALS[T.rank].split(" ")[0] + "'s " + f.name.replace("wild ", ""), key: "a" + i }));
    const r = tFight(g, foes, "t_arena", "You beat " + RIVALS[T.rank] + "!", RIVALS[T.rank] + " wins this time. Train and try again tomorrow.");
    if (r.win) { const c = 10 + T.rank * 5; g.coins += c; T.rank++; let more = ""; if (T.rank % 2 === 0) { T.eggs++; more = " and a Bloom Egg"; } T.last.text += " You move up to rank " + T.rank + " and win " + coins(c) + more + ". " + battleXp(g, 10 + T.rank * 3); return R("", ["applause"]); }
    T.last.text += " " + battleXp(g, 4); return R("", ["wrong"]);
  }
  }
  return R();
}
function fishTurn(g, start) {
  const T = tInit(g), f = T.fish; f.waits++;
  f.bite = f.waits > 1 && rnd(g) < 0.45;
  return R(start || (f.bite ? "" : "Just a ripple."), [f.bite ? "tug" : "ripple"]);
}
// At night: daycare buddies grow, gardens ripen, and daily things reset.
function tNight(g, lines) {
  if (!g.town) return;
  const T = g.town; let egg = false;
  for (const id of T.daycare) { const b = T.buddies.find(x => x.id === id); if (b) giveXp(g, b, 20); if (!egg && rnd(g) < 0.25) { egg = true; T.eggs++; } }
  if (T.daycare.length) lines.push("The daycare buddies grew while you slept." + (egg ? " One of them found a Bloom Egg!" : ""));
  T.farm = T.farm.map(v => v === 1 ? 2 : v);
  if (T.farm.indexOf(2) >= 0) lines.push("Vegetables are ready on the farm in Meadow Town.");
  T.casts = 0; T.fish = null; T.dun = null;
  for (const k of Object.keys(T.hurt)) T.hurt[k] = Math.round(T.hurt[k] / 2);
}
function tSummary(g) { const T = g.town; return T ? " " + T.buddies.length + " buddies." : ""; }
