// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Fluffle Adventures tests: a careful player raises a baby and a grown-up to
// the end of the story, a random player never breaks the game, every picture
// draws, and every sound is 24-bit 48 kHz stereo. Run: node tests/test_fluffle.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const W = path.join(__dirname, "..", "www");
const ctx = { Date: Date }; vm.createContext(ctx);
vm.runInContext(["world.js", "fluffle.js", "town.js", "sounds.js", "draw.js"].map(f => fs.readFileSync(path.join(W, f), "utf8")).join("\n;\n") +
  "\n;this.A={tInit,PITY,BUDDIES,RIVALS,STORY,LESSONS,KIND_IDS,WORDS,newPet,fScreen,fAct,fDraw,fSummary,fWelcomeBack,lessonById,SK,HELP_TEXT};", ctx);
const A = ctx.A; let fails = 0;
const bad = m => { fails++; if (fails < 40) console.log("FAIL " + m); };
const pen = { rect() {}, circle() {}, ring() {}, line() {}, poly(pts) { if (pts.some(p => isNaN(p[0]) || isNaN(p[1]))) bad("NaN in a picture"); }, text(s) { if (/undefined|NaN/.test(String(s))) bad("drawn " + s); } };
const sounds = new Set(A.SK.SOUND_NAMES);
function check(g) {
  const sc = A.fScreen(g);
  const all = [sc.title].concat(sc.lines, sc.buttons.map(b => b.label + " " + (b.about || ""))).join(" | ");
  if (/undefined|NaN|\[object|\{(name|sub|obj|pos|self|Sub|Pos|house|word)\}/.test(all)) bad("text on " + sc.id + ": " + all.slice(0, 300));
  if (!sc.buttons.length) bad("no buttons on " + sc.id);
  if (new Set(sc.buttons.map(b => b.id)).size !== sc.buttons.length) bad("same button twice on " + sc.id);
  if (sc.music && A.SK.MUSIC_NAMES.indexOf(sc.music) < 0) bad("no tune " + sc.music);
  A.fDraw(g, pen, 640, 300, false); A.fDraw(g, pen, 320, 200, true);
  return sc;
}
function press(g, id) {
  const sc = check(g);
  if (!sc.buttons.some(b => b.id === id)) { bad("no button " + id + " on " + sc.id + " (" + sc.buttons.map(b => b.id).join(",") + ")"); return { say: "", sounds: [] }; }
  const r = A.fAct(g, id);
  if (/undefined|NaN|\{(name|sub|obj|pos|self|Sub|Pos)\}/.test(r.say)) bad("said " + r.say);
  for (const s of r.sounds) if (!sounds.has(s.split("@")[0])) bad("no sound " + s + " after " + id);
  for (const k of ["full", "happy", "clean", "energy", "health"]) if (!(g[k] >= 0 && g[k] <= 100)) bad(k + " is " + g[k]);
  if (g.coins < 0) bad("coins below zero");
  return r;
}
const ids = g => A.fScreen(g).buttons.map(b => b.id);
const has = (g, id) => ids(g).indexOf(id) >= 0;
// Find the way home from any screen.
function home(g) {
  for (let k = 0; k < 8 && A.fScreen(g).id !== "home"; k++) {
    const b = ids(g), next = ["home", "tripdone", "leave", "mquit", "tleave", "ttown", "lessons", "out", "story"].find(x => b.indexOf(x) >= 0);
    if (!next) { bad("lost on " + A.fScreen(g).id); return; }
    press(g, next);
  }
}
// The careful player.
function careful(adult, kind, seed) {
  const g = A.newPet("Sunny", seed);
  press(g, "g:girl"); press(g, "k:" + kind); press(g, adult ? "age:adult" : "age:baby"); press(g, "tr:yes");
  const readAll = () => { while (A.fScreen(g).id === "read") press(g, has(g, "next") ? "next" : "chapdone"); };
  readAll();
  const care = () => {
    home(g);
    if (g.full < 65) { press(g, "feed"); for (const f of ["eat:mash", "eat:pie", "eat:soup", "eat:salad", "eat:apple", "eat:carrot", "eat:milk", "eat:water"]) { if (g.full >= 80) break; if (has(g, f)) press(g, f); } home(g); }
    if (g.clean < 60) { press(g, "clean"); press(g, "bath"); home(g); }
    if (g.happy < 60) { press(g, "cuddle"); press(g, "cuddle"); }
    if (g.health < 40 && has(g, "doctor")) press(g, "doctor");
    if (g.energy < 30 && g.slot < 2) { press(g, "bed"); press(g, "nap"); }
  };
  const lessonsAt = place => {
    home(g); press(g, "out"); care(); press(g, "out");
    if (place !== "school" && place !== "nursery" && place !== "church") { press(g, "classes"); }
    const before = g.slot; press(g, "go:" + place);
    if (A.fScreen(g).id !== "lessons" || g.slot === before) return;
    for (let k = 0; k < 3; k++) {
      const les = ids(g).filter(i => /^les:/.test(i)), fresh = les.filter(i => g.learned.indexOf(i.slice(4)) < 0);
      const id = fresh[0] || les[0]; if (!id) break;
      press(g, id); const l = A.lessonById(g.lesson.id); press(g, "ans:" + g.lesson.order.indexOf(l.ans));
    }
    if (place === "church") { press(g, "choir"); press(g, "pray"); }
    if (place === "dressing") press(g, "practice");
    press(g, "leave");
  };
  for (let day = 0; day < 60 && g.story < A.STORY.length; day++) {
    care();
    if (A.fScreen(g).id === "home" && has(g, "story") && /new chapter/.test(A.fScreen(g).buttons.find(b => b.id === "story").label)) { press(g, "story"); press(g, "chap:" + g.story); readAll(); }
    // Morning: a trip, if travel is on and coins are plenty.
    if (g.stage > 0 && g.trips < 1 && g.coins > 40 && g.slot === 0) { press(g, "out"); press(g, "travel"); press(g, "trip:holland"); if (A.fScreen(g).id === "visit") { press(g, "photo"); press(g, "tripdone"); } }
    else {
      lessonsAt(g.stage === 0 ? "nursery" : "school"); care();
      lessonsAt(day % 2 ? "church" : g.stage > 0 && g.dress < 45 ? "dressing" : g.stage > 0 ? ["health", "manners", "cooking", "safety", "garden"][day % 5] : "church"); care();
      if (g.trips + g.explored < 3 && g.slot < 3) { home(g); press(g, "out"); press(g, "explore"); if (g.energy > 20) press(g, "loc:lilypond"); home(g); }
      if (g.stage === 3) { home(g); press(g, "out"); press(g, "work"); if (!g.job) press(g, "job:baker"); if (has(g, "shift") && g.slot < 3) { press(g, "shift"); for (let t = 0; t < 3 && g.shift; t++) { const s = g.shift; press(g, "task:" + s.order.indexOf(vm.runInContext("JOBS", ctx)[g.job].tasks[s.tasks[s.i]][2])); } } }
      else if (g.stage > 0) { home(g); press(g, "out"); press(g, "chores"); for (const c of ids(g).filter(i => /^chore:/.test(i))) press(g, c); }
      if (g.slot < 3) { home(g); press(g, "out"); if (has(g, "explore")) { press(g, "explore"); if (g.slot < 3 && g.energy > 20) press(g, "loc:buttercup"); home(g); } }
      if (g.stage > 0 && g.dress >= 15) { home(g); press(g, "dress"); press(g, "selfdress"); }
    }
    care(); home(g); press(g, "talk"); const t = ids(g).find(i => /^teach:/.test(i)); if (t) press(g, t);
    home(g); press(g, "play"); press(g, "mg:count"); while (A.fScreen(g).id === "mini") press(g, "m:" + g.mini.ans);
    home(g); press(g, "feed"); for (const f of ["eat:pie", "eat:soup", "eat:salad", "eat:mash", "eat:apple", "eat:milk"]) { if (g.full >= 85) break; if (has(g, f)) press(g, f); }
    home(g); press(g, "clean"); press(g, "bath"); home(g);
    press(g, "bed"); for (let k = 0; k < 4 && has(g, "nap"); k++) { press(g, "nap"); home(g); press(g, "bed"); }
    press(g, "bteeth"); press(g, "bstory"); press(g, "bpray"); press(g, "sleep"); home(g);
  }
  return g;
}
let n = 0;
for (const kind of A.KIND_IDS) for (const adult of [false, true]) {
  const g = careful(adult, kind, 1000 + n++);
  if (g.story < A.STORY.length) bad((adult ? "adult " : "baby ") + kind + " did not finish the story: chapter " + g.story + ", day " + g.day + ", stage " + g.stage + ", lessons " + g.lessonsDone + ", dress " + g.dress + ", growth " + g.growth + ", church " + g.church + ", shifts " + g.shifts + "+" + g.choresDone + ", trips " + g.trips + "+" + g.explored);
  else if (n <= 2 || n === 12) console.log((adult ? "Grown-up " : "Baby ") + kind + ": the whole story in " + g.day + " days, stage " + g.stage + ", " + g.words.length + " words, " + g.coins + " coins, petals " + g.petals);
  if (g.stage !== 3) bad("did not grow up: " + kind);
}
// The random player.
let presses = 0;
for (let s = 0; s < 30; s++) {
  const g = A.newPet(s % 3 ? "Pip Squeak" : "Max", 77 + s); let r = 9 + s;
  for (let i = 0; i < 1500; i++) {
    r = (r * 1103515245 + 12345) & 0x7fffffff;
    const b = ids(g); press(g, b[r % b.length]); presses++;
    if (i % 300 === 0) { g.lastSeen = Date.now() - 5 * 3600000; const m = A.fWelcomeBack(g); if (/undefined|NaN/.test(m)) bad("welcome " + m); }
  }
  if (/undefined|NaN/.test(A.fSummary(g))) bad("summary");
}
console.log("Random player: " + presses + " presses on 30 Fluffles.");
// Meadow Town: a town player.
{
  const g = A.newPet("Tess", 4242);
  press(g, "g:boy"); press(g, "k:poppy"); press(g, "age:adult"); press(g, "tr:no");
  while (A.fScreen(g).id === "read") press(g, has(g, "next") ? "next" : "chapdone");
  delete g.town;  // a save from before Meadow Town
  let mythic = false, best = 0, rank = 0, fish = 0, evolved = false, treats = 0;
  for (let day = 0; day < 40; day++) {
    home(g); if (g.full < 60) { press(g, "feed"); press(g, "eat:pie"); press(g, "eat:soup"); home(g); }
    press(g, "clean"); press(g, "bath"); home(g); press(g, "cuddle");
    press(g, "out"); press(g, "town");
    const T = A.tInit(g);
    press(g, "tgo:t_hatch"); if (has(g, "tfree")) press(g, "tfree");
    for (let k = 0; k < 60 && T.eggs > 0 && has(g, "thatch"); k++) press(g, T.eggs >= 5 ? "thatch5" : "thatch");
    if (T.buddies.some(b => A.BUDDIES.find(x => x[0] === b.sp)[3] === 4)) mythic = true;
    press(g, "ttown"); press(g, "tgo:t_spa"); press(g, "theal"); press(g, "ttown");
    // The farm, fishing and cooking.
    press(g, "tgo:t_farm"); for (const id of ids(g).filter(i => /^t(plant|harvest):/.test(i))) press(g, id); press(g, "tcook"); press(g, "ttown");
    press(g, "tgo:t_docks"); for (let c = 0; c < 5 && has(g, "tcast"); c++) { press(g, "tcast"); for (let w = 0; w < 30 && !T.fish.bite; w++) press(g, "twait"); const before = T.items.fish + T.buddies.length + T.eggs; press(g, "treel"); if (T.items.fish + T.buddies.length + T.eggs >= before) fish++; } press(g, "ttown");
    // Feed treats, give elixirs and charms, and evolve.
    for (const b of T.buddies.slice()) { press(g, "tgo:t_buddies"); press(g, "tsel:" + b.id); for (let k = 0; k < 50 && has(g, "tfeed"); k++) { press(g, "tfeed"); treats++; } if (has(g, "telixir")) press(g, "telixir"); if (has(g, "tcharm")) press(g, "tcharm"); if (has(g, "tevolve") && b.lvl >= 10 && g.coins >= 20) { press(g, "tevolve"); if (b.evo) evolved = true; } press(g, "tgo:t_buddies"); press(g, "ttown"); }
    // Daycare: keep the lowest buddy there.
    if (T.buddies.length > 4 && !T.daycare.length) { press(g, "tgo:t_daycare"); const low = T.buddies.filter(b => T.team.indexOf(b.id) < 0)[0]; if (low) press(g, "tday:" + low.id); press(g, "ttown"); }
    // The tunnels, then the arena.
    if (g.slot < 3 && g.energy > 20) { press(g, "tgo:t_dun"); press(g, "tdive"); if (A.fScreen(g).id === "t_dun2") { for (let f = 0; f < 80; f++) { if (!has(g, "tdeeper")) break; const hurt = A.fScreen(g).lines[1]; void hurt; press(g, "tdeeper"); if (A.fScreen(g).id === "t_fight") { press(g, "tlog"); press(g, ids(g)[0]); } if (A.fScreen(g).id !== "t_dun2") break; if (T.items.tonic && has(g, "ttonic")) press(g, "ttonic"); } if (A.fScreen(g).id === "t_dun2") press(g, "tleave"); } best = Math.max(best, T.best); home(g); press(g, "out"); press(g, "town"); }
    press(g, "tgo:t_spa"); press(g, "theal"); press(g, "ttown");
    press(g, "tgo:t_shop"); if (g.coins > 40) press(g, "tbuy:tonic"); press(g, "ttown");
    if (g.slot < 3 && g.energy > 15) { press(g, "tgo:t_arena"); if (has(g, "tarena")) { press(g, "tarena"); press(g, ids(g).find(i => /^tgo:/.test(i))); } rank = T.rank; }
    home(g); press(g, "bed"); for (let k = 0; k < 4 && has(g, "nap"); k++) { press(g, "nap"); home(g); press(g, "bed"); }
    press(g, "sleep"); home(g);
  }
  const T = A.tInit(g);
  console.log("Meadow Town: " + T.hatched + " eggs hatched, " + T.buddies.length + " of " + A.BUDDIES.length + " buddies, tunnels floor " + best + ", arena rank " + rank + ", " + fish + " good catches, " + treats + " treats fed, evolved " + evolved + ", Fluffle level " + T.lvl);
  if (T.hatched < 40) bad("too few eggs: " + T.hatched); if (!mythic) bad("no mythic after " + T.hatched + " eggs (promise is " + A.PITY + ")");
  if (best < 5) bad("never beat a tunnel boss"); if (rank < 3) bad("arena rank only " + rank); if (!evolved) bad("never evolved"); if (fish < 5) bad("fishing");
}
// The promise: a mythic within 40 eggs, every time.
for (let s = 0; s < 20; s++) { const g = A.newPet("P", 9000 + s); g.setup = null; g.kind = "daisy"; const T = A.tInit(g); T.eggs = 40; let got = false; for (let i = 0; i < 40; i++) { A.fAct(g, "thatch"); if (T.pity === 0) got = true; } if (!got) bad("no mythic in 40 eggs"); }
// Sounds: every one is made, and the files are 24-bit 48 kHz stereo.
for (const name of A.SK.SOUND_NAMES) { const b = A.SK.makeSound(name); if (b.l.some(isNaN) || b.r.some(isNaN)) bad("sound " + name); }
for (const name of A.SK.MUSIC_NAMES) { const b = A.SK.makeMusic(name); if (b.l.length < 48000 * 5) bad("short tune " + name); }
const w = A.SK.wavBytes(A.SK.makeSound("chirp")), v = new DataView(w.buffer);
if (v.getUint16(22, true) !== 2 || v.getUint32(24, true) !== 48000 || v.getUint16(34, true) !== 24) bad("WAV format");
console.log(A.SK.SOUND_NAMES.length + " sounds and " + A.SK.MUSIC_NAMES.length + " tunes, 24-bit 48000 Hz stereo. " + A.LESSONS.length + " lessons, " + A.STORY.length + " chapters.");
console.log(fails ? fails + " FAILED" : "ALL TESTS PASSED");
process.exit(fails ? 1 : 0);
