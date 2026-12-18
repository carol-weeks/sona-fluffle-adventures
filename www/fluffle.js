// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Fluffle Adventures: the rules. Copyright (C) 2026 Carol and Josh (jhdrummer3).
// Raise a Fluffle in Bloomvale, a world of wildflower meadows: feed, play, clean,
// dress, teach at school, church and classes, work, travel, and follow the story.
// Shared by the Linux app (GJS) and the phone, Windows and web app (www/app.js).
// The game is a set of screens: fScreen(g) gives {id, title, lines, buttons, music, who},
// and fAct(g, buttonId) does the action and gives {say, sounds}. A sound may end
// in @pan (from -1 left to 1 right), like "giggle@-0.9".
// Every screen is spoken and every choice is a button. Nothing is timed.
"use strict";
var VERSION = "1.1.0";

function makeRng(seed) { let a = (seed >>> 0) || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function rnd(g) { if (!g._rng) g._rng = makeRng((g.seed + g.steps * 7919 + g.day * 104729) >>> 0); return g._rng(); }
function pick(g, list) { return list[Math.floor(rnd(g) * list.length)]; }
function shuffled(g, list) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(g) * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function clamp(v) { return Math.max(0, Math.min(100, Math.round(v))); }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function coins(n) { return n + (n === 1 ? " coin" : " coins"); }
function byId(list, id) { return list.find(x => x[0] === id); }
function lessonById(id) { return LESSONS.find(l => l.id === id); }

// ---- Words about your Fluffle -----------------------------------------------------------------
function pro(g) { return g.gender === "boy" ? { sub: "he", obj: "him", pos: "his", self: "himself" } : { sub: "she", obj: "her", pos: "her", self: "herself" }; }
function knownWord(g) { return g.words.length ? WORDS[g.words[g.words.length - 1]][0] : "loo-bee"; }
function fill(g, text) {
  const p = pro(g);
  return text.replace(/\{name\}/g, g.name).replace(/\{sub\}/g, p.sub).replace(/\{obj\}/g, p.obj).replace(/\{pos\}/g, p.pos).replace(/\{self\}/g, p.self)
    .replace(/\{Sub\}/g, cap(p.sub)).replace(/\{Pos\}/g, cap(p.pos)).replace(/\{house\}/g, g.kind ? KINDS[g.kind].house : "a little house").replace(/\{word\}/g, knownWord(g));
}
// The Fluffle says a word: in Fluffle speak, and in English once it has learned the word.
function talk(g, english) {
  const i = WORDS.findIndex(w => w[0] === english);
  if (i < 0) return "\"" + english + "\"";
  return g.words.indexOf(i) >= 0 ? "\"" + cap(WORDS[i][1]) + "! " + cap(english) + "!\"" : "\"" + cap(WORDS[i][1]) + "!\"";
}
function stageName(g) { return STAGES[g.stage]; }
function season(g) { return SEASONS[Math.floor((g.day - 1) / 7) % 4]; }
function weekday(g) { return DAYS[(g.day - 1) % 7]; }

// ---- A new Fluffle ----------------------------------------------------------------------------
function newPet(name, seed) {
  const g = { v: 1, seed: seed >>> 0, steps: 0, name: String(name || "Fluffle").trim().slice(0, 30) || "Fluffle", gender: null, kind: null, travel: true, setup: "gender",
    stage: 0, growth: 0, day: 1, slot: 0, weather: "sunny",
    full: 70, happy: 75, clean: 85, energy: 85, health: 90, smarts: 0, manners: 0, faith: 0, dress: 0, care: 0,
    words: [], coins: 25, job: null, jobLevel: 0, shifts: 0, goodShifts: 0, choresDone: 0, choresToday: 0, chores: [],
    own: [], wear: { hat: null, top: null, bottom: null, shoes: null, coat: null, extra: null }, furn: [], used: [],
    learned: [], lessonsDone: 0, church: 0, selfDressed: 0, trips: 0, explored: 0, places: [], photos: 0,
    daysCared: 0, treats: 0, tickles: 0, story: 0, petals: 0,
    scr: "setup", sel: null, mini: null, lesson: null, shift: null, page: 0, chap: 0, visitLeft: 0, lastSeen: Date.now() };
  return g;
}
function begin(g, adult) {
  g.setup = "travel";
  if (adult) {
    g.stage = 3; g.growth = 12; g.coins = 60; g.smarts = 30; g.manners = 30; g.dress = 40; g.care = 30;
    g.own = ["tshirt", "pants", "sneakers", "jacket", "sunhat"]; g.wear = { hat: null, top: "tshirt", bottom: "pants", shoes: "sneakers", coat: null, extra: null };
    g.words = [0, 4, 5];
  } else {
    g.own = ["onesie", "booties", "bonnet"]; g.wear = { hat: null, top: "onesie", bottom: "onesie", shoes: "booties", coat: null, extra: null };
  }
  g.weather = pick(g, season(g)[1]);
}
// When a baby grows into a child, they get their first everyday clothes.
function growClothes(g) {
  for (const id of ["tshirt", "pants", "sneakers", "jacket"]) if (g.own.indexOf(id) < 0) g.own.push(id);
  if (g.wear.top === "onesie") g.wear = { hat: null, top: "tshirt", bottom: "pants", shoes: "sneakers", coat: null, extra: null };
}

// ---- Time and needs ---------------------------------------------------------------------------
function passTime(g, n) {
  for (let i = 0; i < n; i++) {
    g.full = clamp(g.full - (g.stage === 0 ? 13 : 10)); g.energy = clamp(g.energy - 9); g.clean = clamp(g.clean - 6); g.happy = clamp(g.happy - 4);
    if (g.full < 20 || g.clean < 15 || g.energy < 10) g.health = clamp(g.health - 6); else if (g.full > 50 && g.clean > 50) g.health = clamp(g.health + 2);
    if (g.slot < 3) g.slot++;
  }
}
function busyCheck(g) {
  if (g.slot >= 3) return "It is evening now. Time to stay home, have dinner and get ready for bed.";
  if (g.energy < 15) return fill(g, "{name} is too tired to go out. Let {obj} take a nap first.");
  if (g.health < 35) return fill(g, "{name} feels too sick to go out. Visit Doctor Hoppins first.");
  if (!g.wear.top || !g.wear.bottom) return fill(g, "{name} isn't dressed yet! Open the wardrobe and put on a top and bottoms first.");
  return "";
}
// The most important thing your Fluffle needs right now, if anything.
function need(g) {
  if (g.health < 35) return { id: "sick", sound: "sneeze", text: fill(g, "{name} sneezes and looks pale. {Sub} isn't feeling well. Doctor Hoppins can help.") };
  if (g.full < 30) return { id: "hungry", sound: "hungry", text: fill(g, "{name}'s tummy rumbles. ") + talk(g, "hungry") + fill(g, " {Sub} is hungry.") };
  if (g.energy < 25) return { id: "sleepy", sound: "yawn", text: fill(g, "{name} gives a big yawn. ") + talk(g, "sleepy") + fill(g, " {Sub} needs a rest.") };
  if (g.clean < 30) return { id: "dirty", sound: "alert", text: fill(g, "{name}'s fur is muddy and tangled. Time for a bath!") };
  if (g.happy < 35) return { id: "sad", sound: "coo", text: fill(g, "{name} looks sad and lonely. ") + talk(g, "play") + fill(g, " {Sub} wants to play or cuddle.") };
  return null;
}
function moodWord(g) {
  const avg = (g.full + g.happy + g.clean + g.energy + g.health) / 5;
  return avg >= 80 ? "very happy" : avg >= 60 ? "happy" : avg >= 40 ? "okay" : "not so good";
}
function careNotes(g) { return "Full " + g.full + ", happy " + g.happy + ", clean " + g.clean + ", energy " + g.energy + ", health " + g.health + "."; }

// ---- Growing up ---------------------------------------------------------------------------------
function growNeeds(g) {
  if (g.stage === 0) return { days: 3, lessons: 0, dress: 0 };
  if (g.stage === 1) return { days: 7, lessons: 4, dress: 0 };
  if (g.stage === 2) return { days: 12, lessons: 8, dress: 30 };
  return null;
}
function growText(g) {
  const n = growNeeds(g); if (!n) return fill(g, "{name} is all grown up.");
  const todo = [];
  if (g.growth < n.days) todo.push((n.days - g.growth) + " more good " + (n.days - g.growth === 1 ? "day" : "days") + " of care");
  if (g.lessonsDone < n.lessons) todo.push((n.lessons - g.lessonsDone) + " more " + (n.lessons - g.lessonsDone === 1 ? "lesson" : "lessons"));
  if (g.dress < n.dress) todo.push("more practice dressing (dressing skill " + g.dress + " of " + n.dress + ")");
  return todo.length ? fill(g, "To grow into " + (g.stage === 2 ? "an adult" : "a " + STAGES[g.stage + 1]) + ", {name} needs " + todo.join(", ") + ".") : fill(g, "{name} is ready to grow up tonight!");
}
function tryGrow(g) {
  const n = growNeeds(g); if (!n) return "";
  if (g.growth >= n.days && g.lessonsDone >= n.lessons && g.dress >= n.dress) {
    g.stage++;
    if (g.stage === 1) growClothes(g);
    return fill(g, "Wow! While {sub} slept, {name} grew up into " + (g.stage === 3 ? "an adult" : "a " + STAGES[g.stage]) + "! " +
      ["", "{Sub} can go to school now, learn to dress {self}, and help with chores.", "{Sub} is a teenager now, ready for harder lessons.", "{Sub} can get a job now, and travel on {pos} own."][g.stage]);
  }
  return "";
}
function storyReady(g) { const c = STORY[g.story]; return !!c && c.need(g); }

// ---- Clothes -------------------------------------------------------------------------------------
function cloth(id) { return byId(CLOTHES, id); }
function tagsOf(id) { const c = cloth(id); return c ? c[4].split(" ") : []; }
function wornIds(g) { const out = []; for (const s of SLOT_IDS) { const id = g.wear[s]; if (id && out.indexOf(id) < 0) out.push(id); } return out; }
function wornTags(g) { const t = {}; for (const id of wornIds(g)) for (const x of tagsOf(id)) t[x] = true; return t; }
function outfitText(g) { const w = wornIds(g).map(id => cloth(id)[1]); return w.length ? fill(g, "{name} is wearing " + listAnd(w) + ".") : fill(g, "{name} isn't wearing anything yet."); }
function listAnd(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }
function wear(g, id) {
  const c = cloth(id); if (!c) return;
  if (c[2] === "whole") { g.wear.top = id; g.wear.bottom = id; }
  else if (c[2] === "top" || c[2] === "bottom") { const other = c[2] === "top" ? "bottom" : "top"; if (g.wear[other] && cloth(g.wear[other])[2] === "whole") g.wear[other] = null; g.wear[c[2]] = id; }
  else g.wear[c[2]] = id;
}
function slotOf(id) { const s = cloth(id)[2]; return s === "whole" ? "top" : s; }
// How well the outfit fits the weather (and a special place). Gives words and points.
function outfitCheck(g, fancy) {
  const W = WEATHER[g.weather], t = wornTags(g), notes = []; let pts = 0;
  for (const n of W.need) if (!t[n]) {
    pts -= 6;
    notes.push({ warm: "Brr! {name} is shivering. A warm coat, hat or mittens would help.", rain: "Splish! {name} got soaked. A raincoat, rain hat, boots or umbrella would help.", sun: "Phew, it's so hot. A sun hat, shorts or sunglasses would help.", wind: "Whoosh! The wind is chilly. A jacket or hoodie would help." }[n]);
  }
  for (const b of (W.bad || [])) if (t[b]) { pts -= 3; notes.push(b === "warm" ? "{name} is too hot in such warm clothes." : "Those summer clothes are too chilly for today."); }
  if (!g.wear.shoes && g.stage > 0) { pts -= 3; notes.push("{name} has no shoes on. Ouch, pebbles!"); }
  if (!notes.length) { pts += 4; notes.push("{name} is dressed just right for the weather."); }
  if (fancy && t.fancy) { pts += 4; notes.push("And {sub} looks so smart in {pos} nice clothes!"); }
  g.happy = clamp(g.happy + pts); if (pts < 0) g.health = clamp(g.health + pts / 2);
  return fill(g, notes.join(" "));
}
// Your Fluffle tries to choose clothes for the weather all alone.
function dressSelf(g) {
  const W = WEATHER[g.weather], want = W.need.concat(W.good), avoid = W.bad || [];
  const best = {};
  for (const id of g.own) {
    const c = cloth(id), tags = tagsOf(id), s = c[2];
    let score = tags.filter(x => want.indexOf(x) >= 0).length * 3 - tags.filter(x => avoid.indexOf(x) >= 0).length * 4 + (tags.indexOf("fancy") >= 0 ? 0.5 : 0) + 0.1;
    if (s === "coat" && !tags.some(x => W.need.indexOf(x) >= 0)) score = -1;
    if (s === "hat" || s === "extra") { if (score < 1) score = -1; }
    if (!best[s] || score > best[s][1]) best[s] = [id, score];
  }
  g.wear = { hat: null, top: null, bottom: null, shoes: null, coat: null, extra: null };
  const tops = best.top ? best.top[1] + (best.bottom ? best.bottom[1] : 0) : -99, whole = best.whole ? best.whole[1] * 2 : -99;
  if (whole > tops) wear(g, best.whole[0]); else { if (best.top) wear(g, best.top[0]); if (best.bottom) wear(g, best.bottom[0]); }
  for (const s of ["hat", "shoes", "coat", "extra"]) if (best[s] && best[s][1] >= 0) wear(g, best[s][0]);
}

// ---- Screens ------------------------------------------------------------------------------------
function B(id, label, about) { return { id: id, label: label, about: about || "" }; }
function header(g) { return cap(weekday(g)) + " " + SLOTS[g.slot] + ", day " + g.day + ". The weather is " + WEATHER[g.weather].say + "."; }
function placeScreen(g) { return g.sel && PLACES[g.sel] ? PLACES[g.sel] : PLACES.school; }

function fScreen(g) {
  const K = g.kind ? KINDS[g.kind] : null;
  if (g.setup === "gender") return { id: "gender", title: "Your new Fluffle", music: "title", who: "bramble", lines: ["A flower bud in the meadow is wiggling. Your Fluffle, " + g.name + ", is about to arrive!", "Is " + g.name + " a girl or a boy?"], buttons: [B("g:girl", "A girl"), B("g:boy", "A boy")] };
  if (g.setup === "kind") return { id: "kind", title: "Which kind of Fluffle?", music: "title", who: "bramble", lines: [fill(g, "There are six kinds of Fluffle, and each lives in a house of {pos} own. Which kind is {name}?")],
    buttons: KIND_IDS.map(k => B("k:" + k, KINDS[k].name, "With " + KINDS[k].about + " Lives in " + KINDS[k].house + ".")) };
  if (g.setup === "age") return { id: "age", title: "Baby or grown-up?", music: "title", who: "bramble", lines: [fill(g, "Do you want to raise {name} from a baby, or start with a grown-up Fluffle?"), "A baby needs bottles, help dressing and lots of naps, and grows into a child, a teen and an adult as you teach and care for {obj}.", "A grown-up already knows a few words, can dress, work and travel."].map(t => fill(g, t)),
    buttons: [B("age:baby", "Raise " + g.name + " from a baby", "Baby, child, teen, then adult"), B("age:adult", "Start " + g.name + " as an adult", "Ready to work and travel")] };
  if (g.setup === "travel") return { id: "travelpick", title: "Travel or stay?", music: "title", who: "bramble", lines: [fill(g, "Should {name} travel the world, or stay in Bloomvale where {sub} lives?"), "Travelers can take trips to real places, like the tulip fields of the Netherlands and the cherry blossoms of Japan. Everyone can explore the meadows of Bloomvale. You can change this later."],
    buttons: [B("tr:yes", "Travel the world", "Trips to faraway places, plus Bloomvale"), B("tr:no", "Stay in Bloomvale", "Explore the meadows close to home")] };

  if (g.scr && g.scr.slice(0, 2) === "t_") return tScreen(g);
  const n = need(g), hd = header(g);
  switch (g.scr) {
  case "home": {
    const lines = [hd, fill(g, "{name} the " + stageName(g) + " " + K.name + " is at " + K.house + ", feeling " + moodWord(g) + ". " + talk(g, "hello")), careNotes(g) + " Coins: " + g.coins + "."];
    if (n) lines.push(n.text);
    if (storyReady(g)) lines.push("A new story chapter is ready! Choose Story to hear it.");
    const b = [];
    if (storyReady(g)) b.push(B("story", "Story: a new chapter is ready", STORY[g.story].title));
    if (n && n.id === "sick") b.push(B("doctor", "Visit Doctor Hoppins", "Free. " + g.name + " will feel better."));
    b.push(B("feed", "Feed " + g.name, "Full " + g.full + " of 100"), B("play", "Play a game", "Happy " + g.happy), B("cuddle", "Cuddle and tickle"), B("talk", "Talk and teach words", g.words.length + " of " + WORDS.length + " words learned"),
      B("clean", "Bath and clean up", "Clean " + g.clean), B("dress", "Dress and wardrobe", outfitText(g)), B("out", "Go out", "School, church, classes, " + (g.stage === 3 ? "work, " : "") + "shopping, exploring" + (g.travel ? " and travel" : "")),
      B("house", "My house: " + K.house), B("bed", g.slot >= 2 ? "Bedtime" : "Nap time", "Energy " + g.energy));
    if (!storyReady(g)) b.push(B("story", "Story", g.story + " of " + STORY.length + " chapters heard"));
    b.push(B("stats", "Check on " + g.name, "Growing up, skills and settings"));
    return { id: "home", title: g.name + " at " + K.house, music: g.slot >= 3 ? "night" : "meadow", who: "narrator", lines: lines, buttons: b };
  }
  case "feed": {
    const foods = FOODS.filter(f => g.stage === 0 ? true : f[6] !== "baby");
    const b = foods.map(f => B("eat:" + f[0], cap(f[1]) + (f[2] ? ", " + coins(f[2]) : ", free") + (f[6] === K.food ? ", favorite" : "") + (f[6] === "treat" ? ", a treat" : "")));
    b.push(B("home", "Back"));
    return { id: "feed", title: "Feed " + g.name, music: "meadow", who: "narrator", lines: [fill(g, "{name} is " + (g.full >= 90 ? "very full" : g.full >= 60 ? "a little hungry" : g.full >= 30 ? "hungry" : "very hungry") + ". Full " + g.full + " of 100. You have " + coins(g.coins) + "."),
      "A healthy meal has fruit, vegetables and grains. Treats are for sometimes." + (g.stage === 0 ? " Babies love nectar milk and mashed berries." : "")], buttons: b };
  }
  case "play": {
    const b = [B("mg:hide", "Hide and seek", "Listen for the giggle: left, middle or right"), B("mg:echo", "Echo song", "Sing back 3 notes"), B("mg:butterfly", "Catch butterflies", "Is it flying high or low?"),
      B("mg:count", "Count the chimes", "Listen and count"), B("mg:ball", "Play ball", "Just for fun")];
    if (g.furn.indexOf("swing") >= 0) b.push(B("mg:swing", "Swing in the garden"));
    b.push(B("home", "Back"));
    return { id: "play", title: "Play time", music: "play", who: "narrator", lines: [fill(g, "What should {name} play? Favorite: " + ({ hide: "hide and seek", echo: "echo song", butterfly: "catching butterflies", count: "counting chimes", ball: "playing ball" }[K.fun]) + ". Games take part of the day. Energy " + g.energy + ".")].concat(g.slot >= 3 ? ["It's evening, so only a quiet game of ball or counting."] : []), buttons: b };
  }
  case "mini": return miniScreen(g);
  case "talk": {
    const known = g.words.map(i => WORDS[i][0]);
    const b = WORDS.map((w, i) => g.words.indexOf(i) >= 0 ? null : B("teach:" + i, "Teach the word " + w[0], "In Fluffle speak: " + w[1])).filter(x => x).slice(0, 6);
    b.unshift(B("chat", "Chat with " + g.name, "Hear what " + g.name + " says"));
    b.push(B("home", "Back"));
    return { id: "talk", title: "Talk with " + g.name, music: "meadow", who: "pet", lines: [fill(g, "Fluffles speak their own language, Fluffle speak. Teach {name} words and {sub} will start to say them in English too."), known.length ? fill(g, "{name} knows " + known.length + " words: " + known.join(", ") + ".") : fill(g, "{name} doesn't know any words yet. Let's teach {obj} one!")], buttons: b };
  }
  case "clean": {
    const b = [B("bath", g.furn.indexOf("tub") >= 0 ? "Bubble bath" : "Bath time"), B("teeth", "Brush teeth"), B("hands", "Wash paws"), B("brush", "Brush " + g.name + "'s fur")];
    if (g.stage === 0) b.push(B("diaper", "Change the diaper"));
    b.push(B("home", "Back"));
    return { id: "clean", title: "Bath and clean up", music: "meadow", who: "narrator", lines: [fill(g, "{name} is " + (g.clean >= 80 ? "sparkling clean" : g.clean >= 50 ? "a little dusty" : "muddy") + ". Clean " + g.clean + " of 100.")], buttons: b };
  }
  case "dress": {
    const b = SLOT_IDS.map(s => B("slot:" + s, cap(SLOT_NAMES[s]) + ": " + (g.wear[s] ? cloth(g.wear[s])[1] : "none")));
    b.unshift(B("selfdress", "Ask " + g.name + " to dress " + pro(g).self, g.stage === 0 ? "Babies need help" : "Dressing skill " + g.dress + " of 100"));
    b.push(B("shop:clothes", "Buy new clothes"), B("home", "Back"));
    return { id: "dress", title: g.name + "'s wardrobe", music: "meadow", who: "narrator", lines: [hd, outfitText(g), fill(g, "Choose a part of the outfit to change, or ask {name} to dress {self}. {Sub} owns " + g.own.length + " pieces of clothing.")], buttons: b };
  }
  case "dslot": {
    const s = g.sel, items = g.own.filter(id => slotOf(id) === s || (s === "bottom" && cloth(id)[2] === "whole"));
    const b = items.map(id => B("wear:" + id, cap(cloth(id)[1]) + (wornIds(g).indexOf(id) >= 0 ? ", wearing now" : ""), "Good for: " + cloth(id)[4].replace(/ /g, ", ") + (cloth(id)[2] === "whole" ? ". A whole outfit, top and bottoms" : "")));
    if (s !== "top" && s !== "bottom") b.push(B("off", "Take off the " + SLOT_NAMES[s]));
    b.push(B("dress", "Back to the wardrobe"));
    return { id: "dslot", title: "Choose " + SLOT_NAMES[s], music: "meadow", who: "narrator", lines: [hd, items.length ? "Choose what " + g.name + " wears." : "There are no " + SLOT_NAMES[s] + " in the wardrobe yet. You can buy some at the market."], buttons: b };
  }
  case "out": {
    const busy = busyCheck(g), b = [];
    b.push(B("go:" + (g.stage === 0 ? "nursery" : "school"), g.stage === 0 ? "Little Sprouts Nursery" : g.stage === 3 ? "Bloomvale School, evening classes" : "Bloomvale School"), B("go:church", "Meadow Chapel" + (weekday(g) === "Sunday" ? ", Sunday service today" : "")));
    if (g.stage > 0) b.push(B("classes", "Classes and activities", "Dressing, healthy habits, manners, cooking, music, garden and safety"));
    if (g.stage === 3) b.push(B("work", g.job ? "Go to work: " + JOBS[g.job].name : "Find a job"));
    if (g.stage > 0) b.push(B("chores", "Chores for coins", g.choresToday + " of 3 done today"));
    b.push(B("town", "Meadow Town: eggs, buddies and battles", "Hatch Meadow Buddies, the Root Tunnels, the arena, fishing and more"), B("shop", "Bloomvale Market"), B("explore", "Explore Bloomvale"));
    if (g.travel && g.stage > 0) b.push(B("travel", "Travel the world"));
    b.push(B("home", "Back home"));
    return { id: "out", title: "Where to go?", music: "meadow", who: "narrator", lines: [hd, busy || fill(g, "Where should {name} go? Going out takes part of the day. " + outfitText(g))], buttons: b };
  }
  case "lessons": {
    const P = placeScreen(g), list = placeLessons(g, g.sel);
    const b = list.map(l => B("les:" + l.id, l.title + (g.learned.indexOf(l.id) >= 0 ? ", learned" : ""), "Taught by " + PEOPLE[l.who].name));
    if (g.sel === "church") b.push(B("choir", "Sing in the choir"), B("pray", "Say a prayer"));
    if (g.sel === "dressing") b.push(B("practice", "Practice getting dressed"));
    if (g.sel === "music") b.push(B("dance", "Dance party"));
    b.push(B("leave", "Leave and go home"));
    const greet = { hazel: "Miss Hazel the owl", robin: "Pastor Robin", bramble: "Grandma Bramble", hoppins: "Doctor Hoppins", bun: "Chef Bun", pip: "Pip the bee", mole: "Mayor Mole" }[P.who];
    return { id: "lessons", title: P.name, music: P.music, who: P.who, lines: [greet + " says: Welcome, " + g.name + "! " + (g.visitLeft > 0 ? "You can learn " + g.visitLeft + " more " + (g.visitLeft === 1 ? "lesson" : "lessons") + " on this visit." : "That's all the lessons for this visit. Well done!")], buttons: b };
  }
  case "lesson": {
    const l = lessonById(g.lesson.id), opts = g.lesson.order.map(i => l.opts[i]);
    return { id: "lesson", title: l.title, music: placeScreen(g).music, who: l.who, lines: [fill(g, l.teach), l.q], buttons: opts.map((o, i) => B("ans:" + i, o)).concat([B("lessons", "Back")]) };
  }
  case "classes": return { id: "classes", title: "Classes and activities", music: "school", who: "narrator", lines: [hd, busyCheck(g) || "Choose a class. Each visit takes part of the day."], buttons: CLASS_IDS.map(c => B("go:" + c, cap(PLACES[c].name), "With " + PEOPLE[PLACES[c].who].name)).concat([B("out", "Back")]) };
  case "work": {
    if (!g.job) return { id: "jobs", title: "Find a job", music: "work", who: "mole", lines: [fill(g, "Mayor Mole has a list of jobs in Bloomvale. Which job would {name} like?")], buttons: JOB_IDS.map(j => B("job:" + j, cap(JOBS[j].name), "Pays about " + coins(JOBS[j].pay) + " a shift. Boss: " + JOBS[j].boss)).concat([B("out", "Back")]) };
    const J = JOBS[g.job];
    return { id: "work", title: cap(J.name), music: "work", who: "boss", lines: [hd, busyCheck(g) || fill(g, "{name} works as a " + J.name + ". " + ["New helper", "Helper", "Expert", "Head of the shop"][g.jobLevel] + ", " + g.shifts + " shifts worked. A shift pays about " + coins(J.pay + g.jobLevel * 5) + ".")], buttons: [B("shift", "Work a shift"), B("quitjob", "Change jobs"), B("out", "Back")] };
  }
  case "shift": {
    const s = g.shift, J = JOBS[g.job], t = J.tasks[s.tasks[s.i]];
    return { id: "shift", title: "At work: task " + (s.i + 1) + " of 3", music: "work", who: "boss", lines: [J.boss + " asks: " + t[0]], buttons: s.order.map((oi, i) => B("task:" + i, t[1][oi])) };
  }
  case "chores": {
    if (!g.chores.length) g.chores = shuffled(g, CHORES.map((c, i) => i)).slice(0, 3);
    const b = g.choresToday >= 3 ? [] : g.chores.map(i => B("chore:" + i, cap(CHORES[i][0]) + ", earns " + coins(CHORES[i][1])));
    b.push(B("out", "Back"));
    return { id: "chores", title: "Chores for coins", music: "meadow", who: "bramble", lines: [g.choresToday >= 3 ? fill(g, "{name} has done all 3 chores for today. Great helping!") : fill(g, "Helping at home earns coins. {name} can do " + (3 - g.choresToday) + " more today. You have " + coins(g.coins) + ".")], buttons: b };
  }
  case "shop": return { id: "shop", title: "Bloomvale Market", music: "shop", who: "bun", lines: ["The market is full of stalls with striped awnings. You have " + coins(g.coins) + ".", "Food is bought when you feed " + g.name + "."], buttons: [B("shop:clothes", "Clothes stall"), B("shop:furn", "Furniture for " + K.house), B("out", "Back")] };
  case "shopclothes": {
    const items = CLOTHES.filter(c => g.own.indexOf(c[0]) < 0 && c[3] > 0);
    return { id: "shopclothes", title: "Clothes stall", music: "shop", who: "bramble", lines: ["Everything here fits any Fluffle. You have " + coins(g.coins) + ".", items.length ? "" : "You own every piece of clothing!"].filter(x => x),
      buttons: items.map(c => B("buyc:" + c[0], cap(c[1]) + ", " + coins(c[3]), "Good for: " + c[4].replace(/ /g, ", "))).concat([B("dress", "Go to the wardrobe"), B("shop", "Back")]) };
  }
  case "shopfurn": {
    const items = FURNITURE.filter(f => g.furn.indexOf(f[0]) < 0);
    return { id: "shopfurn", title: "Furniture for " + K.house, music: "shop", who: "bun", lines: ["Make " + K.house + " cozy. You have " + coins(g.coins) + ".", items.length ? "" : "Your house has everything!"].filter(x => x),
      buttons: items.map(f => B("buyf:" + f[0], cap(f[1]) + ", " + coins(f[2]), f[3])).concat([B("house", "Go to my house"), B("shop", "Back")]) };
  }
  case "house": {
    const b = [];
    const acts = { books: ["read", "Read a book together"], piano: ["piano", "Play the piano"], garden: ["garden", "Pick vegetables from the garden"], stove: ["cook", "Cook a warm meal, 1 coin"], mirror: ["mirror", "Practice dressing in the mirror"], tea: ["tea", "Have a tea party"], toys: ["toys", "Play with the toy chest"], swing: ["mg:swing", "Swing in the garden"] };
    for (const f of g.furn) if (acts[f]) b.push(B(acts[f][0], acts[f][1] + (g.used.indexOf(acts[f][0]) >= 0 ? ", done today" : "")));
    b.push(B("dress", "Open the wardrobe"), B("shop:furn", "Buy furniture"), B("rest", "Rest on the sofa"), B("home", "Back"));
    const f = g.furn.map(id => byId(FURNITURE, id)[1]);
    return { id: "house", title: K.house, music: g.slot >= 3 ? "night" : "meadow", who: "narrator", lines: [K.house + " is " + K.houseAbout, f.length ? "Inside: " + listAnd(f) + "." : "It's a bit empty inside. You can buy furniture at the market.", "In the bedroom stands " + fill(g, "{name}'s") + " wardrobe, with " + g.own.length + " pieces of clothing."], buttons: b };
  }
  case "explore": return { id: "explore", title: "Explore Bloomvale", music: "travel", who: "pip", lines: [hd, busyCheck(g) || "Where should we explore? Each trip takes part of the day."],
    buttons: LOCAL.map(p => B("loc:" + p[0], p[1] + (p[2] ? ", " + coins(p[2]) : ", free") + (g.places.indexOf(p[0]) >= 0 ? ", visited" : ""))).concat([B("out", "Back")]) };
  case "travel": return { id: "travel", title: "Travel the world", music: "travel", who: "pip", lines: [hd, g.slot > 0 ? "Trips leave in the morning and take the whole day. Come back tomorrow morning!" : (busyCheck(g) || "The Bloomvale Balloon can take " + g.name + " anywhere in the world for the day. You have " + coins(g.coins) + "."), outfitText(g)],
    buttons: WORLD.map(p => B("trip:" + p[0], cap(p[1]) + ", " + coins(p[2]) + (g.places.indexOf(p[0]) >= 0 ? ", visited" : ""))).concat([B("out", "Back")]) };
  case "visit": {
    const p = byId(LOCAL, g.sel) || byId(WORLD, g.sel);
    return { id: "visit", title: cap(p[1]), music: "travel", who: "pip", lines: [fill(g, p[3]), "Pip says: Did you know? " + p[4]], buttons: [B("photo", "Take a picture"), B("wonder", "Look around some more"), B("tripdone", "Head home")] };
  }
  case "story": {
    const b = [];
    for (let i = 0; i < g.story; i++) b.push(B("chap:" + i, "Hear again: chapter " + (i + 1) + ", " + STORY[i].title));
    if (g.story < STORY.length) b.unshift(storyReady(g) ? B("chap:" + g.story, "New: chapter " + (g.story + 1) + ", " + STORY[g.story].title) : B("hint", "What happens next?", fill(g, STORY[g.story].hint)));
    b.push(B("home", "Back"));
    return { id: "story", title: "The Fading Meadow", music: "story", who: "narrator", lines: ["The story of " + g.name + " and the Heartbloom. " + g.petals + " of 7 Color Petals found.", g.story >= STORY.length ? "You have heard the whole story! Hear any chapter again." : storyReady(g) ? "A new chapter is ready." : fill(g, "Next: " + STORY[g.story].hint)], buttons: b };
  }
  case "read": {
    const c = STORY[g.chap], last = g.page >= c.pages.length - 1;
    return { id: "read", title: "Chapter " + (g.chap + 1) + ": " + c.title, music: "story", who: "narrator", lines: [fill(g, c.pages[g.page]), "Page " + (g.page + 1) + " of " + c.pages.length + "."],
      buttons: [last ? B("chapdone", "The end of the chapter") : B("next", "Next page")].concat(g.page > 0 ? [B("prev", "Page before")] : [], [B("story", "Stop reading")]) };
  }
  case "bed": {
    const night = g.slot >= 2, b = [];
    if (night) b.push(B("bteeth", "Brush teeth"), B("bstory", "Read a bedtime story"), B("bpray", "Say bedtime prayers"), B("sleep", "Lights out, goodnight"));
    else b.push(B("nap", "Take a nap", "Rest for part of the day"));
    b.push(B("home", "Back"));
    return { id: "bed", title: night ? "Bedtime" : "Nap time", music: "night", who: "narrator", lines: [hd, night ? fill(g, "Time to get ready for bed. A bedtime routine helps {name} sleep well. Energy " + g.energy + ".") : fill(g, "A nap gives {name} more energy. It's too early for bed. Energy " + g.energy + ".")], buttons: b };
  }
  case "morning": return { id: "morning", title: "Good morning!", music: "meadow", who: "narrator", lines: g.morning || [hd], buttons: [B("home", "Start the day")] };
  case "stats": {
    const lines = [fill(g, "{name} is a " + (g.gender === "boy" ? "boy" : "girl") + " " + K.name + ", a " + stageName(g) + ", on day " + g.day + "."), careNotes(g), growText(g),
      "Skills: smarts " + g.smarts + ", manners " + g.manners + ", faith " + g.faith + ", dressing " + g.dress + ", healthy habits " + g.care + ".",
      "Lessons learned: " + g.learned.length + ". Church visits: " + g.church + ". Words: " + g.words.length + ". Places visited: " + g.places.length + ". Pictures taken: " + g.photos + ".",
      (g.job ? "Job: " + JOBS[g.job].name + ", " + g.shifts + " shifts. " : "") + "Coins: " + g.coins + ". Color Petals: " + g.petals + " of 7.",
      g.travel ? fill(g, "{name} travels the world.") : fill(g, "{name} stays in Bloomvale.")];
    return { id: "stats", title: "Check on " + g.name, music: "meadow", who: "narrator", lines: lines, buttons: [B("travelset", g.travel ? "Stay in Bloomvale from now on" : "Travel the world from now on"), B("home", "Back")] };
  }
  }
  g.scr = "home"; return fScreen(g);
}
function placeLessons(g, place) { return LESSONS.filter(l => l.place === place && l.min <= g.stage && (l.max === undefined || g.stage <= l.max)); }

// ---- Mini games -----------------------------------------------------------------------------
var NOTE = { L: "note_c", M: "note_g", H: "note_c2" }, NOTE_NAME = { L: "low", M: "middle", H: "high" };
function newRound(g) {
  const m = g.mini;
  if (m.kind === "hide") { m.ans = pick(g, [-1, 0, 1]); m.sound = "giggle@" + (m.ans * 0.9); }
  else if (m.kind === "echo") { m.ans = [pick(g, "LMH"), pick(g, "LMH"), pick(g, "LMH")].join(""); m.sound = "mel_" + m.ans; m.input = ""; }
  else if (m.kind === "butterfly") { m.ans = pick(g, ["high", "low"]); m.sound = "flutter_" + m.ans + "@" + (rnd(g) * 1.4 - 0.7).toFixed(2); }
  else if (m.kind === "count") { m.ans = 1 + Math.floor(rnd(g) * (g.stage === 0 ? 3 : g.stage === 1 ? 5 : 6)); m.sound = "count_" + m.ans; }
  else m.sound = "boing";
}
function miniScreen(g) {
  const m = g.mini, round = "Round " + (m.round + 1) + " of " + m.rounds + ". Score " + m.score + ".";
  const again = B("again", "Hear it again");
  if (m.kind === "hide") return { id: "mini", title: "Hide and seek", music: "", who: "pip", lines: [round, fill(g, "Pip is hiding behind a flower bush. Listen for the giggle! Is Pip on the left, in the middle, or on the right?")], buttons: [B("m:-1", "Left"), B("m:0", "Middle"), B("m:1", "Right"), again, B("hinthide", "A hint in words"), B("mquit", "Stop playing")] };
  if (m.kind === "echo") return { id: "mini", title: "Echo song", music: "", who: "pet", lines: [round, fill(g, "{name} sings 3 notes. Sing them back, one at a time: low, middle or high."), m.input ? "You sang: " + m.input.split("").map(c => NOTE_NAME[c]).join(", ") + "." : ""].filter(x => x), buttons: [B("m:L", "Low note"), B("m:M", "Middle note"), B("m:H", "High note"), again, B("mquit", "Stop playing")] };
  if (m.kind === "butterfly") return { id: "mini", title: "Catch butterflies", music: "", who: "pet", lines: [round, "Listen to the butterfly's wings. Is it flying high, with a high flutter, or low, with a low flutter?"], buttons: [B("m:high", "Swing the net high"), B("m:low", "Swing the net low"), again, B("mquit", "Stop playing")] };
  if (m.kind === "count") { const top = g.stage === 0 ? 3 : g.stage === 1 ? 5 : 6; const b = []; for (let i = 1; i <= top; i++) b.push(B("m:" + i, String(i))); return { id: "mini", title: "Count the chimes", music: "", who: "pet", lines: [round, "How many chimes did you hear?"], buttons: b.concat([again, B("mquit", "Stop playing")]) }; }
  return { id: "mini", title: m.kind === "swing" ? "Swing" : "Play ball", music: "play", who: "pet", lines: [round, m.kind === "swing" ? fill(g, "{name} sits on the swing. How should you push?") : fill(g, "How should you throw the ball to {name}?")],
    buttons: m.kind === "swing" ? [B("m:gentle", "A gentle push"), B("m:high", "A big push"), B("mquit", "Stop playing")] : [B("m:high", "Throw it high"), B("m:low", "Roll it along the ground"), B("m:bounce", "Bounce it"), B("mquit", "Stop playing")] };
}
function miniEnd(g) {
  const m = g.mini, toys = g.furn.indexOf("toys") >= 0 ? 4 : 0, fav = KINDS[g.kind].fun === m.kind ? 5 : 0;
  g.happy = clamp(g.happy + 6 + m.score * 3 + toys + fav); g.energy = clamp(g.energy - 8); g.smarts = clamp(g.smarts + (m.kind === "count" || m.kind === "echo" ? 2 : 1));
  const won = Math.min(m.score, 5); g.coins += won;
  if (g.slot < 3) passTime(g, 1);
  g.mini = null; g.scr = "play";
  return { say: fill(g, "Game over! " + (m.rounds ? "Score " + m.score + " of " + m.rounds + ". " : "") + (won ? "You won " + coins(won) + ". " : "") + "{name} had so much fun" + (fav ? ", it's {pos} favorite game" : "") + "! " + talk(g, "happy")), sounds: [m.score >= m.rounds - 1 ? "fanfare" : "giggle"] };
}

// ---- Actions ---------------------------------------------------------------------------------
var TOWN_ACTS = ["town", "tgo", "ttown", "tfree", "thatch", "thatch5", "tsel", "tteamon", "tteamoff", "tfeed", "telixir", "tcharm", "tevolve", "tpat", "theal", "tday", "tbuy", "tplant", "tnone", "tharvest", "tcook", "tcast", "twait", "treel", "tlog", "tdive", "ttonic", "tdeeper", "tleave", "tarena"];
function R(say, sounds) { return { say: say || "", sounds: sounds || [] }; }
function fAct(g, id) {
  g.steps++; g._rng = null; g.lastSeen = Date.now();
  const [a, arg] = id.indexOf(":") >= 0 ? [id.slice(0, id.indexOf(":")), id.slice(id.indexOf(":") + 1)] : [id, ""];
  const K = g.kind ? KINDS[g.kind] : null;
  // Setting up a new Fluffle.
  if (a === "g") { g.gender = arg === "boy" ? "boy" : "girl"; g.setup = "kind"; return R(fill(g, "A " + g.gender + "! Hello, {name}!"), ["chirp"]); }
  if (a === "k") { g.kind = KINDS[arg] ? arg : "daisy"; g.setup = "age"; return R(fill(g, "{name} is a " + KINDS[g.kind].name + ", with " + KINDS[g.kind].about), ["sparkle"]); }
  if (a === "age") { begin(g, arg === "adult"); return R(arg === "adult" ? fill(g, "{name} is a grown-up Fluffle.") : fill(g, "{name} is a tiny baby Fluffle."), ["trill"]); }
  if (TOWN_ACTS.indexOf(a) >= 0) return tAct(g, a, arg);
  if (a === "tr") { g.travel = arg === "yes"; g.setup = null; g.scr = "read"; g.chap = 0; g.page = 0; return R(g.travel ? "Adventures around the world await!" : "Bloomvale has so much to explore!", ["page"]); }
  switch (a) {
  case "home": g.scr = "home"; g.mini = null; return R("", []);
  case "feed": case "play": case "talk": case "clean": case "dress": case "house": case "stats": g.scr = a; return R("", []);
  case "story": g.scr = "story"; return R("", ["page"]);
  case "out": case "classes": case "shop": case "explore": case "travel": case "work": case "chores": g.scr = a; return R("", a === "shop" ? ["door"] : []);
  case "bed": g.scr = "bed"; return R("", []);
  case "travelset": g.travel = !g.travel; return R(g.travel ? fill(g, "{name} will travel the world. Choose Travel the world when you go out.") : fill(g, "{name} will stay in Bloomvale. Explore Bloomvale is always open."), ["click"]);
  case "doctor": {
    g.health = 85; g.scr = "home"; if (g.slot < 3) passTime(g, 1); g.health = Math.max(g.health, 80);
    const tip = pick(g, ["Wash your paws often.", "Eat fruit and vegetables.", "Get plenty of sleep.", "Keep your fur clean.", "Don't eat too many sweets."]);
    return R(fill(g, "Doctor Hoppins listens to {name}'s heart with a stethoscope. \"Nothing a little rest can't fix. Here's a tip: " + tip + "\" {name} feels much better."), ["chime"]);
  }
  // Food.
  case "eat": {
    const f = byId(FOODS, arg); if (!f) return R();
    if (f[6] === "baby" && g.stage > 0) return R(fill(g, "{name} is too big for baby food now."), ["bump"]);
    if (g.coins < f[2]) return R("You need " + coins(f[2]) + " for " + f[1] + ". Do chores or work to earn more.", ["bump"]);
    if (g.full >= 95) return R(fill(g, "{name} shakes {pos} head. ") + talk(g, "no") + fill(g, " {Sub} is too full to eat any more."), ["bump"]);
    g.coins -= f[2]; g.full = clamp(g.full + f[3]); g.happy = clamp(g.happy + f[4] + (f[6] === K.food ? 6 : 0)); g.health = clamp(g.health + f[5]);
    let extra = "";
    if (f[6] === "treat") { g.treats++; if (g.treats > 2) { g.health = clamp(g.health - 8); extra = fill(g, " Uh oh, too many sweets today. {name} has a tummy ache."); } }
    if (f[6] === K.food) extra += " It's " + pro(g).pos + " favorite!";
    return R(fill(g, "Yum! {name} eats " + f[1] + "." + extra + " Full " + g.full + "."), [f[0] === "milk" || f[0] === "water" || f[0] === "cocoa" || f[0] === "soup" ? "slurp" : "munch", "trill"]);
  }
  // Play.
  case "mg": {
    const quiet = arg === "ball" || arg === "count";
    if (g.slot >= 3 && !quiet) return R("It's evening. Only a quiet game now: play ball or count the chimes.", ["bump"]);
    if (g.energy < 12) return R(fill(g, "{name} is too tired to play. Time for a nap."), ["yawn"]);
    if (arg === "swing" && g.used.indexOf("mg:swing") < 0) g.used.push("mg:swing");
    g.mini = { kind: arg, round: 0, rounds: arg === "echo" ? 4 : arg === "ball" || arg === "swing" ? 3 : 5, score: 0 };
    g.scr = "mini"; newRound(g);
    return R("", [g.mini.sound]);
  }
  case "again": return R("", g.mini ? [g.mini.sound] : []);
  case "hinthide": if (!g.mini) return R(); return R("The giggle came from " + (g.mini.ans < 0 ? "the left" : g.mini.ans > 0 ? "the right" : "the middle") + ".", []);
  case "mquit": return miniEnd(g);
  case "m": {
    const m = g.mini; if (!m) return R();
    let ok = false, say = "";
    if (m.kind === "echo") {
      m.input += arg; const snd = [NOTE[arg]];
      if (m.input.length < 3) return R(NOTE_NAME[arg], snd);
      ok = m.input === m.ans; say = ok ? "You sang it just right!" : "Not quite. The song was " + m.ans.split("").map(c => NOTE_NAME[c]).join(", ") + ".";
    } else if (m.kind === "hide") { ok = +arg === m.ans; say = ok ? "Found you! Pip giggles and buzzes out from behind the bush." : "Not there! Pip was " + (m.ans < 0 ? "on the left" : m.ans > 0 ? "on the right" : "in the middle") + "."; }
    else if (m.kind === "butterfly") { ok = arg === m.ans; say = ok ? "Swoosh! Caught it! You let the butterfly go free again." : "Missed! It was flying " + m.ans + "."; }
    else if (m.kind === "count") { ok = +arg === m.ans; say = ok ? "Yes, " + m.ans + " chimes!" : "There were " + m.ans + " chimes."; }
    else if (m.kind === "swing") { ok = true; say = arg === "high" ? fill(g, "Wheee! {name} swings up to the sky!") : fill(g, "{name} swings gently, humming a happy song."); }
    else { ok = rnd(g) < 0.75; say = ok ? fill(g, "{name} catches the ball! ") + talk(g, "yes") : fill(g, "The ball bounces off {name}'s head. Boing! {Sub} giggles."); }
    if (ok) m.score++;
    m.round++;
    const snd = [ok ? "right" : "wrong"];
    if (m.round >= m.rounds) { const end = miniEnd(g); return R(say + " " + end.say, snd.concat(end.sounds)); }
    newRound(g);
    return R(say + " Next round.", snd.concat([m.sound]));
  }
  case "cuddle": {
    g.tickles++;
    if (g.tickles > 4) { g.happy = clamp(g.happy - 2); return R(fill(g, "\"Hee hee, stop, stop!\" {name} wiggles away to catch {pos} breath. Let {obj} rest a little."), ["giggle"]); }
    g.happy = clamp(g.happy + 8);
    const what = pick(g, ["You tickle {name}'s fluffy tummy. {Sub} giggles and kicks {pos} little feet!", "You give {name} a big soft hug. {Sub} purrs like a tiny engine.", "You scratch {name} behind the ears. {Pos} eyes close happily.", "You rock {name} gently. {Sub} snuggles close."]);
    return R(fill(g, what) + " " + talk(g, "love"), [what.indexOf("tickle") >= 0 ? "giggle" : "purr"]);
  }
  // Talk.
  case "chat": {
    const t = need(g), lines = [];
    if (t) lines.push(t.text);
    else if (g.words.length) { const w = WORDS[pick(g, g.words)]; lines.push(fill(g, "{name} says: ") + talk(g, w[0]) + " " + fill(g, pick(g, ["Then {sub} giggles.", "{Sub} looks very proud.", "{Sub} bounces up and down.", "{Sub} gives you a hug."]))); }
    else lines.push(fill(g, "{name} babbles: \"" + pick(g, ["Bee-loo boo, la la!", "Pom pom wah?", "Doo-bee yay!", "Fleeby fleeby loo!"]) + "\" {Sub} doesn't know any words yet."));
    g.happy = clamp(g.happy + 3);
    return R(lines.join(" "), [t ? t.sound : "babble" + (1 + (g.steps % 3))]);
  }
  case "teach": {
    const i = +arg, w = WORDS[i]; if (!w || g.words.indexOf(i) >= 0) return R();
    const chance = 0.35 + g.smarts / 200 + (g.stage === 0 ? -0.1 : 0.1);
    if (rnd(g) < chance) { g.words.push(i); g.smarts = clamp(g.smarts + 2); g.happy = clamp(g.happy + 4); return R(fill(g, "You say \"" + w[0] + "\" slowly. {name} listens with big eyes, then says: \"" + cap(w[1]) + "! " + cap(w[0]) + "!\" {Sub} learned a new word!"), ["babble1", "sparkle"]); }
    const oops = w[0].length > 2 ? w[0].slice(0, Math.ceil(w[0].length / 2)) + "-" + w[1].split("-").pop() : w[1];
    return R(fill(g, "You say \"" + w[0] + "\". {name} tries: \"" + cap(oops) + "?\" Almost! Try again."), ["babble2"]);
  }
  // Clean up.
  case "bath": g.clean = 100; g.happy = clamp(g.happy + (g.furn.indexOf("tub") >= 0 ? 8 : 2)); g.care = clamp(g.care + 1); return R(fill(g, g.furn.indexOf("tub") >= 0 ? "Bubbles everywhere! {name} splashes in the bubble bath, then you wrap {obj} in a fluffy towel. Squeaky clean!" : "Splish splash! {name} has a bath and comes out squeaky clean and fluffy."), ["splash", "bubble"]);
  case "teeth": if (g.used.indexOf("teeth") < 0) { g.used.push("teeth"); g.health = clamp(g.health + 4); g.care = clamp(g.care + 2); } g.clean = clamp(g.clean + 3); return R(fill(g, "Brush, brush, brush, up and down, for two whole minutes. {name}'s teeth sparkle!"), ["brush"]);
  case "hands": g.clean = clamp(g.clean + 10); g.health = clamp(g.health + 1); return R(fill(g, "{name} washes {pos} paws with soap while humming Happy Birthday twice. All clean!"), ["splash"]);
  case "brush": g.clean = clamp(g.clean + 8); g.happy = clamp(g.happy + 3); return R(fill(g, "You brush {name}'s fur until it's soft and fluffy as a dandelion puff."), ["brush", "purr"]);
  case "diaper": g.clean = clamp(g.clean + 20); g.happy = clamp(g.happy + 3); return R(fill(g, "A fresh, clean diaper. {name} kicks {pos} feet happily."), ["rustle"]);
  // Dressing.
  case "slot": g.sel = SLOT_IDS.indexOf(arg) >= 0 ? arg : "top"; g.scr = "dslot"; return R("", ["rustle"]);
  case "wear": if (g.own.indexOf(arg) < 0) return R(); wear(g, arg); g.scr = "dress"; return R(fill(g, "{name} puts on " + cloth(arg)[1] + "."), ["zip"]);
  case "off": g.wear[g.sel] = null; g.scr = "dress"; return R("Taken off.", ["rustle"]);
  case "selfdress": {
    if (g.stage === 0) return R(fill(g, "{name} is a baby, so {sub} needs you to dress {obj}. When {sub} grows up, the dressing class will teach {obj}."), ["coo"]);
    if (g.dress < 15) return R(fill(g, "{name} tries, but ends up with {pos} pants on {pos} head! Take {obj} to Grandma Bramble's dressing class to learn how. You can find it under Go out, Classes."), ["boing"]);
    g.dress = clamp(g.dress + 2);
    if (rnd(g) < 0.45 + g.dress / 120) {
      dressSelf(g); g.selfDressed++;
      return R(fill(g, "{name} picks out clothes for the " + WEATHER[g.weather].say + " day and gets dressed all by {self}! ") + outfitText(g), ["zip", "sparkle"]);
    }
    return R(fill(g, pick(g, ["{name} puts {pos} shoes on the wrong feet. Oops! Almost. Try again.", "{name} gets stuck inside {pos} shirt and wiggles around. Almost! Try again.", "{name} buttons {pos} shirt crooked and giggles. Try again."])), ["boing"]);
  }
  // Going out.
  case "go": {
    const busy = busyCheck(g); if (busy) return R(busy, ["bump"]);
    const P = PLACES[arg]; if (!P) return R();
    const fancy = arg === "church";
    passTime(g, 1);
    g.sel = arg; g.scr = "lessons"; g.visitLeft = 3;
    let say = fill(g, "Off to " + P.name + "! ") + outfitCheck(g, fancy);
    if (arg === "church") { g.church++; g.faith = clamp(g.faith + (weekday(g) === "Sunday" ? 6 : 3)); if (weekday(g) === "Sunday") say += " It's Sunday, so the whole meadow is at the service. The bells ring!"; }
    return R(say, [P.sound]);
  }
  case "les": {
    if (g.visitLeft <= 0) return R("That's all the lessons for this visit. Come back another time!", ["bump"]);
    const l = lessonById(arg); if (!l) return R();
    g.lesson = { id: l.id, order: shuffled(g, l.opts.map((o, i) => i)) }; g.scr = "lesson";
    return R("", ["page"]);
  }
  case "ans": {
    if (!g.lesson) return R();
    const l = lessonById(g.lesson.id), chosen = g.lesson.order[+arg], ok = chosen === l.ans, first = g.learned.indexOf(l.id) < 0;
    g.visitLeft--; g.scr = "lessons";
    const sk = l.skill === "care" ? "care" : l.skill;
    if (ok) {
      g[sk] = clamp(g[sk] + (first ? 10 : 3)); g.happy = clamp(g.happy + 3);
      if (first) { g.learned.push(l.id); g.lessonsDone++; }
      return R(PEOPLE[l.who].name + " says: That's right! " + l.opts[l.ans] + "." + (first ? fill(g, " {name} learned something new.") : " Good practice."), ["right"]);
    }
    g[sk] = clamp(g[sk] + 2);
    return R(PEOPLE[l.who].name + " says: Good try. The answer is: " + l.opts[l.ans] + ". Let's try that lesson again another time.", ["wrong"]);
  }
  case "lessons": g.scr = "lessons"; return R();
  case "leave": g.scr = "home"; return R(fill(g, "{name} heads home."), ["door"]);
  case "choir": if (g.used.indexOf("choir") >= 0) return R("The choir has finished singing for today.", ["bump"]); g.used.push("choir"); g.faith = clamp(g.faith + 3); g.happy = clamp(g.happy + 8);
    return R(fill(g, "{name} sings with the choir, a happy song of thanks for sunshine, flowers and friends. Pastor Robin smiles."), ["choir"]);
  case "pray": if (g.used.indexOf("pray") >= 0) return R(fill(g, "{name} already said a prayer here today. {Sub} can say bedtime prayers tonight too."), ["chime"]); g.used.push("pray"); g.faith = clamp(g.faith + 3);
    return R(fill(g, pick(g, ["{name} folds {pos} paws: \"Thank You, God, for my home, my food and my friends. Amen.\"", "{name} prays for Grandma Bramble's sore back, and for everyone in Bloomvale. \"Amen.\"", "{name} whispers: \"Dear God, help me be kind today. Amen.\""])), ["chime"]);
  case "practice": if (g.used.indexOf("practice") >= 0) return R("You already practiced dressing today.", ["bump"]); g.used.push("practice"); g.dress = clamp(g.dress + 6);
    return R(fill(g, "Grandma Bramble helps {name} practice: shirt, pants, socks, shoes, and a coat with a zipper. Dressing skill " + g.dress + "."), ["zip"]);
  case "dance": g.happy = clamp(g.happy + 8); g.energy = clamp(g.energy - 5); return R(fill(g, "Pip plays a bouncy tune, and {name} wiggles, spins and hops to the beat!"), ["fanfare"]);
  // Work.
  case "job": { if (g.stage < 3) return R(); g.job = JOBS[arg] ? arg : "baker"; g.jobLevel = 0; g.goodShifts = 0; return R(fill(g, "Hooray! {name} got the job as " + JOBS[g.job].name + ". " + JOBS[g.job].boss + " says: Welcome to the team!"), ["fanfare"]); }
  case "quitjob": g.job = null; return R("Choose a new job from Mayor Mole's list.", ["paper"]);
  case "shift": {
    const busy = busyCheck(g); if (busy) return R(busy, ["bump"]);
    passTime(g, 1); g.energy = clamp(g.energy - 10);
    const J = JOBS[g.job], order = shuffled(g, J.tasks.map((t, i) => i)).slice(0, 3);
    g.shift = { tasks: order, i: 0, right: 0, order: shuffled(g, [0, 1, 2]) }; g.scr = "shift";
    return R(fill(g, "{name} arrives at work. ") + outfitCheck(g, true), [J.sound]);
  }
  case "task": {
    if (!g.shift) { g.scr = "work"; return R(); }
    const s = g.shift, J = JOBS[g.job], t = J.tasks[s.tasks[s.i]], ok = s.order[+arg] === t[2];
    if (ok) s.right++;
    const say = ok ? "Well done! " : "Hmm, not quite. The best answer was: " + t[1][t[2]] + ". ";
    s.i++;
    if (s.i < 3) { s.order = shuffled(g, [0, 1, 2]); return R(say, [ok ? "right" : "wrong"]); }
    const pay = J.pay + g.jobLevel * 5 + s.right * 3;
    g.coins += pay; g.shifts++; g.smarts = clamp(g.smarts + 2); g.scr = "work";
    let more = "";
    if (s.right >= 2) { g.goodShifts++; if (g.goodShifts >= 4 && g.jobLevel < 3) { g.jobLevel++; g.goodShifts = 0; more = " " + J.boss + " says: You've been doing great. You're promoted to " + ["", "helper", "expert", "head of the shop"][g.jobLevel] + "!"; } }
    g.shift = null;
    return R(say + fill(g, "Shift done! {name} got " + s.right + " of 3 tasks right and earned " + coins(pay) + "." + more), [ok ? "right" : "wrong", "coins"].concat(more ? ["levelup"] : []));
  }
  case "chore": {
    const c = CHORES[+arg]; if (!c || g.choresToday >= 3 || g.chores.indexOf(+arg) < 0) return R();
    if (g.energy < 8) return R(fill(g, "{name} is too tired for chores."), ["yawn"]);
    g.chores = g.chores.filter(x => x !== +arg); g.choresToday++; g.choresDone++; g.coins += c[1]; g.energy = clamp(g.energy - 5); g.manners = clamp(g.manners + 1);
    return R(fill(g, "{name} helps " + c[0] + ". Good job! You earned " + coins(c[1]) + ". You have " + coins(g.coins) + "."), [c[2], "coins"]);
  }
  // Shopping.
  case "buyc": {
    const c = cloth(arg); if (!c || g.own.indexOf(arg) >= 0) return R();
    if (g.coins < c[3]) return R("You need " + coins(c[3]) + " for " + c[1] + ". You have " + coins(g.coins) + ".", ["bump"]);
    g.coins -= c[3]; g.own.push(arg);
    return R("You bought " + c[1] + ". It's in the wardrobe now. You have " + coins(g.coins) + " left.", ["register"]);
  }
  case "buyf": {
    const f = byId(FURNITURE, arg); if (!f || g.furn.indexOf(arg) >= 0) return R();
    if (g.coins < f[2]) return R("You need " + coins(f[2]) + " for " + f[1] + ". You have " + coins(g.coins) + ".", ["bump"]);
    g.coins -= f[2]; g.furn.push(arg); g.happy = clamp(g.happy + 5);
    return R("You bought " + f[1] + " for " + K.house + ". " + f[3].replace("your Fluffle", g.name).replace("Your Fluffle", g.name), ["register", "knock"]);
  }
  // At home.
  case "read": case "piano": case "garden": case "cook": case "mirror": case "tea": case "toys": {
    if (g.used.indexOf(a) >= 0) return R("You already did that today. Try again tomorrow!", ["bump"]);
    if (a === "cook" && g.coins < 1) return R("You need 1 coin to cook.", ["bump"]);
    g.used.push(a);
    if (a === "read") { g.smarts = clamp(g.smarts + 4); g.happy = clamp(g.happy + 3); return R(fill(g, "You and {name} read a book about " + pick(g, ["a brave little snail", "the stars and planets", "a bear who loved honey", "how seeds grow", "a lighthouse by the sea"]) + ". {Sub} wants to hear it again!"), ["page"]); }
    if (a === "piano") { g.happy = clamp(g.happy + 6); return R(fill(g, "{name} plays a happy little tune on the piano."), ["pianotune"]); }
    if (a === "garden") { g.full = clamp(g.full + 20); g.health = clamp(g.health + 5); return R(fill(g, "{name} picks fresh carrots, peas and tomatoes from the garden and munches them. Free and healthy!"), ["rustle", "munch"]); }
    if (a === "cook") { g.coins -= 1; g.full = clamp(g.full + 35); g.health = clamp(g.health + 5); g.care = clamp(g.care + 1); return R(fill(g, "You and {name} cook " + pick(g, ["a pot of veggie soup", "flower pancakes", "a cheesy bake", "warm noodles"]) + " on the stove. Delicious! Full " + g.full + "."), ["sizzle", "munch"]); }
    if (a === "mirror") { g.dress = clamp(g.dress + 5); return R(fill(g, "{name} practices buttons and zippers in front of the mirror. Dressing skill " + g.dress + "."), ["zip"]); }
    if (a === "tea") { g.manners = clamp(g.manners + 5); g.happy = clamp(g.happy + 4); return R(fill(g, "{name} pours pretend tea for {pos} stuffed animals. \"" + (g.words.indexOf(5) >= 0 ? "Please" : "Plee-boo") + "\" and \"" + (g.words.indexOf(4) >= 0 ? "thank you" : "tee-koo") + "\"! Such good manners."), ["clink"]); }
    g.happy = clamp(g.happy + 6); return R(fill(g, "{name} digs through the toy chest and builds a block tower. Crash! {Sub} laughs."), ["giggle"]);
  }
  case "rest": g.energy = clamp(g.energy + 6); g.happy = clamp(g.happy + 2); return R(fill(g, "{name} curls up on the sofa for a little rest."), ["purr"]);
  // Exploring and travel.
  case "loc": case "trip": {
    const world = a === "trip", p = byId(world ? WORLD : LOCAL, arg); if (!p) return R();
    const busy = busyCheck(g); if (busy) return R(busy, ["bump"]);
    if (world && g.slot > 0) return R("Trips leave in the morning. Come back tomorrow morning!", ["bump"]);
    if (world && g.stage === 0) return R("Babies stay close to home.", ["bump"]);
    if (g.coins < p[2]) return R("That trip costs " + coins(p[2]) + ". You have " + coins(g.coins) + ".", ["bump"]);
    g.coins -= p[2]; passTime(g, world ? 3 : 1); g.energy = clamp(g.energy - (world ? 5 : 3));
    g.happy = clamp(g.happy + (world ? 18 : 10)); g.smarts = clamp(g.smarts + (world ? 5 : 3));
    let gift = "";
    if (g.places.indexOf(arg) < 0) {
      g.places.push(arg);
      if (p[5]) { if (byId(CLOTHES, p[5]) && g.own.indexOf(p[5]) < 0) { g.own.push(p[5]); gift = " As a souvenir, {name} gets " + cloth(p[5])[1] + "!"; } }
    }
    if (world) g.trips++; else g.explored++;
    g.sel = arg; g.scr = "visit";
    return R(fill(g, (world ? "Up, up and away in the Bloomvale Balloon! " : "Off to explore! ") + outfitCheck(g, false) + gift), [world ? "balloon" : "door"]);
  }
  case "photo": g.photos++; return R(fill(g, "Click! A lovely picture of {name}. That's " + g.photos + " pictures in the album."), ["camera"]);
  case "wonder": g.smarts = clamp(g.smarts + 1); return R(fill(g, pick(g, ["{name} spots a butterfly with wings like stained glass.", "{name} finds a smooth stone and keeps it.", "{name} makes a new friend who waves hello.", "{name} smells the flowers and sneezes. Achoo! Then giggles."])), ["sparkle"]);
  case "tripdone": g.scr = "home"; return R(fill(g, "{name} comes home tired and happy, with so many stories to tell."), ["door"]);
  // Story.
  case "chap": { const i = +arg; if (i > g.story || i >= STORY.length || (i === g.story && !storyReady(g))) return R(); g.chap = i; g.page = 0; g.scr = "read"; return R("", ["page"]); }
  case "hint": return R(fill(g, STORY[g.story] ? STORY[g.story].hint : ""), []);
  case "next": g.page++; return R("", ["page"]);
  case "prev": g.page = Math.max(0, g.page - 1); return R("", ["page"]);
  case "chapdone": {
    const first = g.chap === g.story; g.scr = first ? "home" : "story";
    if (!first) return R("", ["page"]);
    g.story++;
    if (g.chap >= 1 && g.chap <= 7) { g.petals = Math.min(7, g.petals + 1); return R("You found the " + cap(PETAL_COLORS[g.chap - 1]) + " Petal! " + g.petals + " of 7 Color Petals.", ["petal", "fanfare"]); }
    if (g.chap === STORY.length - 1) return R(fill(g, "The Heartbloom is awake! Bloomvale is full of color again. {name}'s life goes on, with many more days to play, learn and explore."), ["fanfare", "applause"]);
    return R(fill(g, "Now take good care of {name}. Choose Story whenever a new chapter is ready."), ["sparkle"]);
  }
  // Bedtime.
  case "nap": if (g.slot >= 3) return R(); g.energy = clamp(g.energy + 30); passTime(g, 1); g.energy = clamp(g.energy + 9); g.scr = "home"; return R(fill(g, "{name} takes a cozy nap and wakes up refreshed. Energy " + g.energy + "."), ["snore"]);
  case "bteeth": if (g.used.indexOf("teeth") < 0) { g.used.push("teeth"); g.health = clamp(g.health + 4); g.care = clamp(g.care + 2); } return R(fill(g, "{name} brushes {pos} teeth for two minutes. Sparkly!"), ["brush"]);
  case "bstory": g.happy = clamp(g.happy + 5); g.smarts = clamp(g.smarts + 1); return R(fill(g, "You read a bedtime story about " + pick(g, ["the moon who wanted to dance", "a sleepy little cloud", "a family of field mice", "the brave firefly"]) + ". {name}'s eyes grow heavy."), ["page"]);
  case "bpray": g.faith = clamp(g.faith + 3); return R(fill(g, "{name} folds {pos} paws. \"Thank You, God, for today. Please keep my family and friends safe tonight. Amen.\""), ["chime"]);
  case "sleep": return goodnight(g);
  }
  if (a === "shop") { g.scr = arg === "furn" ? "shopfurn" : arg === "clothes" ? "shopclothes" : "shop"; return R("", ["door"]); }
  return R();
}

// ---- Night and morning --------------------------------------------------------------------------
function goodnight(g) {
  const score = (g.full + g.happy + g.clean + g.health) / 4, good = score >= 50, lines = [];
  if (good) { g.growth++; g.daysCared++; }
  g.day++; g.slot = 0; g.weather = pick(g, season(g)[1]); g.treats = 0; g.tickles = 0; g.used = []; g.choresToday = 0; g.chores = []; g.mini = null;
  g.energy = clamp(60 + (g.furn.indexOf("bed") >= 0 ? 30 : 20) + (g.furn.indexOf("lamp") >= 0 ? 10 : 0));
  g.full = clamp(g.full - 15); g.clean = clamp(g.clean - 5);
  lines.push(fill(g, "Zzz. {name} sleeps all night" + (g.furn.indexOf("lamp") >= 0 ? " under the glow of the star night light" : "") + ". " + talk(g, "goodnight")));
  lines.push(good ? fill(g, "Yesterday was a good day. {name} felt loved and cared for.") : fill(g, "Yesterday was a hard day for {name}. Try to keep {obj} fed, clean and happy."));
  tNight(g, lines);
  const grew = tryGrow(g);
  if (grew) lines.push(grew);
  lines.push("Good morning! It's " + weekday(g) + ", day " + g.day + ", in " + season(g)[0] + ". The weather is " + WEATHER[g.weather].say + ".");
  if (weekday(g) === "Sunday") lines.push("It's Sunday. The bells of Meadow Chapel will ring for the Sunday service.");
  if (storyReady(g)) lines.push("A new story chapter is ready!");
  lines.push(growText(g));
  g.morning = lines; g.scr = "morning";
  return R("", ["lullaby_end"].concat(grew ? ["growup"] : ["rooster"]));
}
// Gigapet style: when you come back after a while, your Fluffle missed you a little.
function fWelcomeBack(g) {
  const now = Date.now(), hours = g.lastSeen ? (now - g.lastSeen) / 3600000 : 0;
  g.lastSeen = now;
  if (hours < 2 || g.setup) return "";
  g.full = clamp(g.full - Math.min(30, hours * 3)); g.happy = clamp(g.happy - Math.min(20, hours * 2));
  return fill(g, "{name} missed you! You were away for " + (hours >= 48 ? Math.round(hours / 24) + " days" : Math.round(hours) + " hours") + ". " + talk(g, "hello") + " " + (g.full < 40 ? fill(g, "{Sub} is hungry.") : ""));
}
function fSummary(g) {
  if (g.setup) return g.name + ", a new Fluffle just arriving.";
  return g.name + ", a " + stageName(g) + " " + KINDS[g.kind].name + ", day " + g.day + ", feeling " + moodWord(g) + ". " + g.petals + " of 7 petals." + tSummary(g);
}

var HELP_TEXT = `HOW TO PLAY SONA FLUFFLE ADVENTURES

Raise your own Fluffle, a round, fluffy pet from Bloomvale, a world of wildflower meadows. Choose a name, a girl or a boy, and one of six kinds. Each kind has a house of its own. Start with a baby and help it grow into a child, a teen and an adult, or start with a grown-up.

TAKE CARE OF YOUR FLUFFLE
Feed, play, cuddle, bathe and put your Fluffle to bed. Watch five things: full, happy, clean, energy and health. Your Fluffle tells you what it needs with sounds and words. Each day has a morning, midday, afternoon and evening. Going out takes part of the day. At night, choose Bedtime.

GROWING UP
A good day of care helps your Fluffle grow. Children need lessons, and teens also need to learn to dress themselves. Check on your Fluffle to see what it needs to grow.

TEACH YOUR FLUFFLE
Teach words: Fluffles speak Fluffle speak and slowly learn English words from you. At Bloomvale School, Meadow Chapel and classes, your Fluffle learns letters, numbers, nature, Bible stories, manners, cooking, music, gardening, safety and healthy habits. In Grandma Bramble's dressing class, your Fluffle learns to dress itself. Then ask it to dress itself in the wardrobe.

DRESS, WORK, SHOP AND TRAVEL
The wardrobe holds your Fluffle's clothes. Dress for the weather: a raincoat for rain, a warm coat for snow, a sun hat when it's hot. Grown-ups can get a job and earn coins. Younger Fluffles earn coins with chores. Spend coins on food, clothes, and furniture for your house. Explore Bloomvale, or choose to travel the world in the Bloomvale Balloon.

MEADOW TOWN
Go out to Meadow Town to collect Meadow Buddies. Hatch Bloom Eggs at the Hatchery: buddies are common, uncommon, rare, legendary or mythic, and a mythic is promised within 40 eggs. There are 25 buddies to find. Your Fluffle leads a team of up to 3 buddies in battles that play by themselves; you hear the result, and can hear the whole battle. Bloom beats water, water beats sun, sun beats wind, and wind beats bloom. Dive floor by floor into the Endless Root Tunnels, with a boss every 5 floors. Climb the ranks of the Clover Arena. Heal at the Dewdrop Spa. Leave buddies at the daycare to grow overnight. Fish at Lily Pond Docks, grow vegetables on the farm, and cook buddy treats. Feed treats, elixirs and charms to buddies, and evolve six of them at level 10. Eggs come from playing: one free egg every day, the tunnels, the arena, the daycare and fishing. Nothing costs real money.

MINI GAMES
Hide and seek uses stereo sound: listen for where Pip giggles. Echo song: sing back 3 notes. Catch butterflies: is the flutter high or low? Count the chimes. Play ball.

THE STORY
The Heartbloom in the middle of the meadow has lost its seven Color Petals, and Bloomvale is losing its colors. As your Fluffle grows, learns, helps and explores, new chapters open. Choose Story to hear them.

KEYS
Tab and the arrow keys move. Enter or Space chooses. 1 to 9 choose a numbered button. R repeats the screen. Escape goes back. F1 help, F2 voice, F3 sound effects, F4 music.

SAVING
Make a player with your name and an optional password, or play as a guest. Each player can raise up to 6 Fluffles. The game saves after every choice.

Sona Fluffle Adventures. Copyright (C) 2026 Carol and Josh (jhdrummer3). Free software under the GNU Affero General Public License, version 3 or later.`;
