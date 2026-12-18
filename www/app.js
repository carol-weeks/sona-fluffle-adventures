// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Fluffle Adventures for phones (Android), Windows and web browsers (iPhone too).
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
// The rules, story, sounds and pictures are the same files the Linux app uses.
"use strict";
const NAME = "Sona Fluffle Adventures";
const MAX_PETS = 6;
const $ = id => document.getElementById(id);
const native = window.AppNative || null;
const KEY = "sonafluffle";
function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.users) return v; } catch (e) { /* none yet */ } return { last: null, users: {} }; }
const P = load();
function persist() { if (!user) return; try { localStorage.setItem(KEY, JSON.stringify(P, (k, v) => k === "_rng" ? undefined : v)); } catch (e) { say("Could not save. The storage for this app may be full.", true); } }
const DEFAULTS = { speech: true, voices: true, rate: 1, sounds: true, effectsVolume: 90, music: true, musicVolume: 30, pictures: true, big: false, contrast: false };
function fillSettings(s) { s = s || {}; for (const k in DEFAULTS) if (!(k in s)) s[k] = DEFAULTS[k]; return s; }
let user = null, signedIn = false, S = fillSettings({}), guestFamily = null;
const prof = () => user ? P.users[user] : null;
// Each player has a family of up to 6 Fluffles; one is played at a time.
function family() { const p = prof(); if (p) return (p.family = p.family || { pets: [], cur: 0 }); return (guestFamily = guestFamily || { pets: [], cur: 0 }); }
function game() { const f = family(); return f.pets[f.cur] || null; }
async function hashPin(pin, salt) {
  const text = salt + ":" + pin;
  if (window.crypto && crypto.subtle) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
  let h = 2166136261; for (const c of text) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return "f" + h.toString(16);
}

// ---- Speech: the device's voice reads every screen and story page (unless turned off).
let lastText = "", lastWho = null, alt = false;
function say(text, urgent, who) {
  if (!text) return;
  lastText = text; lastWho = who; alt = !alt;
  $("status").textContent = text + (alt ? "" : " ");
  if (!S.speech) return;
  const p = who && S.voices ? PEOPLE[who] : null;
  let pp = p ? p.pitch : 0;
  if (who === "pet" && S.voices) { const g = game(); if (g && g.kind) pp += KINDS[g.kind].pitch + (g.stage === 0 ? 10 : 0); }
  const rate = S.rate * (p ? p.rate : 1), pitch = Math.max(0.4, Math.min(2, 1 + pp / 110));
  if (native && native.speakAs) native.speakAs(text, rate, pitch, "", !!urgent);
  else if (native && native.speak) native.speak(text, rate, !!urgent);
  else if (window.speechSynthesis) { if (urgent) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = rate; u.pitch = pitch; u.lang = "en-US"; speechSynthesis.speak(u); }
}
function hush() { if (native && native.stop) native.stop(); else if (window.speechSynthesis) speechSynthesis.cancel(); }

// ---- Sound: effects made when first needed; tunes made in the background (a Web Worker).
let ac = null; const buffers = {}; let musicSrc = null, musicGain = null, song = null; const pending = {};
function audio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: SK.SOUND_RATE }); } catch (e) { try { ac = new AudioContext(); } catch (e2) { ac = null; } } }
  if (ac && ac.state === "suspended") ac.resume();
  return ac;
}
function toBuffer(b) { const a = audio(); if (!a) return null; const buf = a.createBuffer(2, b.l.length, SK.SOUND_RATE); buf.copyToChannel(b.l, 0); buf.copyToChannel(b.r, 1); return buf; }
let worker = null;
try {
  const src = "var SKIT=(" + SonaSoundKit.toString() + ")();onmessage=function(e){var b=SKIT.makeMusic(e.data);postMessage({name:e.data,l:b.l,r:b.r},[b.l.buffer,b.r.buffer]);};";
  worker = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
  worker.onmessage = e => { buffers["m:" + e.data.name] = toBuffer(e.data); delete pending[e.data.name]; if (song === e.data.name) { song = null; music(e.data.name); } };
} catch (e) { worker = null; }
// A sound may end in @pan, from -1 (left) to 1 (right): hide and seek uses it.
function play(name, pan, vol) {
  if (name.indexOf("@") > 0) { pan = parseFloat(name.split("@")[1]) || 0; name = name.split("@")[0]; }
  if (!S.sounds) return; const a = audio(); if (!a) return;
  if (!buffers[name]) buffers[name] = toBuffer(SK.makeSound(name));
  if (!buffers[name]) return;
  const src = a.createBufferSource(); src.buffer = buffers[name];
  const g = a.createGain(); g.gain.value = (vol === undefined ? 1 : vol) * S.effectsVolume / 100;
  let node = src.connect(g);
  if (pan && a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); node = node.connect(p); }
  node.connect(a.destination); src.start();
}
function stopMusic() { if (musicSrc) { try { musicSrc.stop(); } catch (e) { /* already stopped */ } musicSrc = null; } }
function music(name) {
  if (!name) { stopMusic(); song = null; return; }
  if (song === name && musicSrc) return;
  stopMusic(); song = name;
  if (!S.music) return;
  const a = audio(); if (!a) return;
  const b = buffers["m:" + name];
  if (!b) { if (worker) { if (!pending[name]) { pending[name] = 1; worker.postMessage(name); } } else setTimeout(() => { if (song === name) { buffers["m:" + name] = toBuffer(SK.makeMusic(name)); song = null; music(name); } }, 400); return; }
  musicSrc = a.createBufferSource(); musicSrc.buffer = b; musicSrc.loop = true;
  musicGain = a.createGain(); musicGain.gain.value = S.musicVolume / 100;
  musicSrc.connect(musicGain).connect(a.destination); musicSrc.start();
}
function refreshMusic() { const s = song; stopMusic(); song = null; music(s); }
function canvasPen(c) {
  const col = a => "rgb(" + a.map(v => Math.round(v * 255)).join(",") + ")";
  return {
    rect(x, y, w, h, a) { c.fillStyle = col(a); c.fillRect(x, y, w, h); },
    circle(x, y, r, a) { c.fillStyle = col(a); c.beginPath(); c.arc(x, y, Math.max(0.5, r), 0, 2 * Math.PI); c.fill(); },
    ring(x, y, r, a, w) { c.strokeStyle = col(a); c.lineWidth = w || 2; c.beginPath(); c.arc(x, y, Math.max(0.5, r), 0, 2 * Math.PI); c.stroke(); },
    line(x1, y1, x2, y2, a, w) { c.strokeStyle = col(a); c.lineWidth = w || 2; c.lineCap = "round"; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); },
    poly(pts, a) { c.fillStyle = col(a); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); },
    text(s, x, y, size, a, align) { c.fillStyle = col(a); c.font = "bold " + Math.max(8, size) + "px sans-serif"; c.textAlign = align === "center" ? "center" : align === "right" ? "right" : "left"; c.fillText(s, x, y); }
  };
}
function applyLooks() { document.body.classList.toggle("contrast", !!S.contrast); document.body.classList.toggle("big", !!S.big); document.body.classList.toggle("nopic", !S.pictures); }

// ---- Building pages -----------------------------------------------------------------------
let backFn = null, pageId = "", numbered = [];
function el(tag, props, kids) {
  const e = document.createElement(tag);
  for (const k in props || {}) { if (k === "text") e.textContent = props[k]; else if (k === "cls") e.className = props[k]; else e.setAttribute(k, props[k]); }
  for (const kid of kids || []) if (kid) e.appendChild(kid);
  return e;
}
function btn(label, fn, desc, aria) {
  const b = el("button", { type: "button", text: label });
  if (aria || desc) b.setAttribute("aria-label", (aria || label) + (desc ? ". " + desc : ""));
  b.addEventListener("click", () => { audio(); play("click", 0, 0.5); fn(); });
  return b;
}
const p_ = (text, cls) => el("p", { text: text, cls: cls || "" });
function page(id, title, kids, focus, back) {
  numbered = [];
  pageId = id; backFn = back || null;
  const m = $("main"); m.innerHTML = "";
  const h = el("h1", { text: title, tabindex: "-1" }); m.appendChild(h);
  for (const k of kids) if (k) m.appendChild(k);
  document.title = title + " - " + NAME; (focus || h).focus(); window.scrollTo(0, 0);
}

// ---- Sign in ------------------------------------------------------------------------------------
function signInPage(first) {
  user = null; signedIn = false; music("title");
  const names = Object.keys(P.users).sort((a, b) => (b === P.last) - (a === P.last) || a.localeCompare(b));
  const people = names.map(n => { const f = P.users[n].family; return btn(n, () => signIn(n), (P.users[n].salt ? "Has a password. " : "") + (f && f.pets.length ? f.pets.length + " Fluffle" + (f.pets.length === 1 ? "" : "s") : "New player"), "Play as " + n); });
  const fresh = btn("New player", () => newPlayerPage(), "Make a player to save your Fluffles");
  page("signin", "Who is playing today?", [p_(names.length ? "Choose your name. Your Fluffles and settings are saved for you." : "Make a new player to save your Fluffles, or play as a guest."),
    ...people, fresh, btn("Play as a guest", () => useProfile(null), "Nothing is saved"), btn("Help", () => helpPage(() => signInPage()))], people[0] || fresh);
  say((first ? "Welcome to " + NAME + "! Raise your own Fluffle in a world of wildflower meadows. " : "") + "Who is playing today? Choose your name, make a new player, or play as a guest.", true, "bramble");
}
function signIn(n) {
  const u = P.users[n]; if (!u.salt) { useProfile(n); return; }
  const inp = el("input", { type: "password", id: "pw", autocomplete: "current-password" });
  const go = async () => { if (await hashPin(inp.value, u.salt) === u.hash) useProfile(n); else { play("wrong"); say("That password is not right. Try again.", true); inp.value = ""; inp.focus(); } };
  inp.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
  page("password", "Password for " + n, [el("label", { for: "pw", text: "Password" }), inp, btn("Sign in", go), btn("Back", () => signInPage())], inp, () => signInPage());
  say("Type the password for " + n + ", then press Sign in.", true, "bramble");
}
function newPlayerPage(keepGuest) {
  const name = el("input", { type: "text", id: "nm", maxlength: "30", autocomplete: "off" }), pw = el("input", { type: "password", id: "p1" }), pw2 = el("input", { type: "password", id: "p2" });
  const make = btn("Make my player", async () => {
    const n = name.value.trim(); let err = "";
    if (!n) err = "Type your name first."; else if (Object.keys(P.users).some(k => k.toLowerCase() === n.toLowerCase())) err = "There is already a player called " + n + "."; else if (pw.value !== pw2.value) err = "The two passwords are not the same.";
    if (err) { play("wrong"); say(err, true); return; }
    const salt = pw.value ? Math.random().toString(36).slice(2) + Date.now().toString(36) : "";
    P.users[n] = { salt: salt, hash: salt ? await hashPin(pw.value, salt) : "", settings: fillSettings({}), family: keepGuest && !user ? guestFamily : null };
    user = n; persist(); useProfile(n, true);
  });
  page("newplayer", "New player", [el("label", { for: "nm", text: "Your name" }), name, el("label", { for: "p1", text: "Password (you can leave it empty)" }), pw, el("label", { for: "p2", text: "Type the password again" }), pw2, make, btn("Back", () => signInPage())], name, () => signInPage());
  say("Let's make your player. Type your name. A password is only needed if you want one. Then press Make my player.", true, "bramble");
}
function useProfile(n, fresh) {
  user = n; signedIn = true;
  if (n) { const u = P.users[n]; u.settings = fillSettings(u.settings); S = u.settings; P.last = n; persist(); }
  else { S = fillSettings({}); guestFamily = null; }
  applyLooks(); refreshMusic();
  homePage(n ? (fresh ? "Welcome, " + n + "! Your player is ready." : "Welcome back, " + n + "!") : "Hi there, guest! Your Fluffles won't be saved.");
}

// ---- Home: your family of Fluffles --------------------------------------------------------------
function homePage(greet) {
  music("title");
  const f = family(), kids = [p_(f.pets.length ? "Your Fluffles: " + f.pets.map(g => g.name).join(", ") + "." : "You don't have a Fluffle yet.", "big")];
  const pets = f.pets.map((g, i) => btn((i + 1) + ". Play with " + g.name, () => { f.cur = i; persist(); playPage(true); }, fSummary(g), (i + 1) + ", play with " + g.name));
  kids.push.apply(kids, pets);
  const adopt = f.pets.length < MAX_PETS ? btn(f.pets.length ? "Adopt another Fluffle" : "Adopt your first Fluffle", adoptPage, "Choose a name, girl or boy, and one of six kinds") : null;
  if (adopt) kids.push(adopt);
  if (f.pets.length) kids.push(btn("Say goodbye to a Fluffle", goodbyePage));
  kids.push(btn("Sign in and save progress", accountPage), btn("Settings", settingsPage), btn("Help", () => helpPage(() => homePage())), btn(user ? "Sign out" : "Sign in", () => signInPage()));
  page("home", (user ? user + "'s " : "") + "Fluffle family", kids, pets[0] || adopt, () => signInPage());
  numbered = pets;
  say((greet ? greet + " " : "") + (f.pets.length ? "Choose a Fluffle to play with" + (adopt ? ", or adopt another one." : ".") : "Let's adopt your first Fluffle! Choose Adopt your first Fluffle."), true, "bramble");
}
function adoptPage() {
  const name = el("input", { type: "text", id: "pn", maxlength: "30", autocomplete: "off" });
  const go = btn("Next", () => {
    const n = name.value.trim();
    if (!n) { play("wrong"); say("Type a name for your Fluffle first.", true); return; }
    const f = family(); f.pets.push(newPet(n, (Date.now() ^ (Math.random() * 1e9)) >>> 0)); f.cur = f.pets.length - 1;
    persist(); lastScreen = null; playPage(false, "");
  });
  name.addEventListener("keydown", e => { if (e.key === "Enter") go.click(); });
  page("adopt", "Adopt a Fluffle", [p_("What will you name your Fluffle? Next you choose a girl or a boy, one of six kinds, a baby or a grown-up, and whether to travel."), el("label", { for: "pn", text: "Name for your Fluffle" }), name, go, btn("Back", () => homePage())], name, () => homePage());
  say("Adopt a Fluffle. Type a name for your Fluffle, then press Next.", true, "bramble");
}
function goodbyePage() {
  const f = family();
  const kids = f.pets.map((g, i) => btn((i + 1) + ". " + g.name, () => confirmGoodbye(i), fSummary(g)));
  page("goodbye", "Say goodbye to a Fluffle", [p_("Which Fluffle goes back to live in the meadow? You will be asked again first.")].concat(kids, [btn("Back", () => homePage())]), kids[0], () => homePage());
  numbered = kids;
  say("Which Fluffle goes back to live in the meadow? You will be asked again first.", true, "bramble");
}
function confirmGoodbye(i) {
  const f = family(), g = f.pets[i];
  const no = btn("No, keep " + g.name, () => homePage());
  page("goodbye2", "Really say goodbye?", [p_("Are you sure? " + g.name + " and all of " + g.name + "'s progress will be gone."), no, btn("Yes, say goodbye to " + g.name, () => { f.pets.splice(i, 1); f.cur = 0; persist(); play("coo"); homePage(g.name + " waves goodbye and skips off into the meadow."); })], no, () => homePage());
  say("Are you sure? " + g.name + " and all of " + g.name + "'s progress will be gone. No, or yes.", true, "bramble");
}

// ---- The game: every screen comes from fluffle.js -------------------------------------------------
const BACK_IDS = ["ttown", "tleave", "mquit", "home", "tripdone", "leave", "lessons", "dress", "out", "story", "shop", "house"];
let curScreen = null, lastScreen = null;
function playPage(resume, feedback) {
  const g = game(); if (!g) { homePage(); return; }
  if (resume) { const back = fWelcomeBack(g); if (back) feedback = back + (feedback ? " " + feedback : ""); }
  const sc = fScreen(g);
  if (sc.music !== undefined) music(sc.music);
  const cv = el("canvas", { id: "scene", "aria-hidden": "true" });
  const kids = [cv].concat(sc.lines.map(l => p_(l)));
  const btns = sc.buttons.map((b, i) => btn((i < 9 ? (i + 1) + ". " : "") + b.label, () => choose(b.id), b.about, (i < 9 ? (i + 1) + ", " : "") + b.label));
  kids.push.apply(kids, btns);
  kids.push(el("div", { cls: "row" }, [btn("Repeat", () => speakScreen(sc, ""), "Key R"), btn("My family", () => homePage(), "Your Fluffles. The game is saved.")]));
  const back = sc.id === "home" ? () => homePage() : () => { const b = BACK_IDS.find(x => sc.buttons.some(y => y.id === x)) || (sc.id.slice(0, 2) === "t_" ? sc.buttons[sc.buttons.length - 1].id : null); if (b) choose(b); else homePage(); };
  page("play", sc.title, kids, btns[0], back);
  numbered = btns.slice(0, 9);
  if (S.pictures) {
    const w = cv.clientWidth || 600, h = Math.round(Math.min(320, Math.max(220, w * 0.45))), r = window.devicePixelRatio || 1;
    cv.width = Math.round(w * r); cv.height = Math.round(h * r); cv.style.height = h + "px";
    const c = cv.getContext("2d"); c.setTransform(r, 0, 0, r, 0, 0); fDraw(g, canvasPen(c), w, h, S.contrast);
  }
  curScreen = sc;
  // A new screen is read in full, with its numbered choices; the same screen again only says what changed.
  speakScreen(sc, feedback || "", sc.id === lastScreen && !resume && !!feedback);
  lastScreen = sc.id;
  persist();
}
function speakScreen(sc, feedback, short) {
  const body = short ? "" : sc.title + ". " + sc.lines.join(" ") + " " + sc.buttons.slice(0, 9).map((b, i) => (i + 1) + ", " + b.label).join(". ") + ".";
  say(((feedback ? feedback + " " : "") + body).trim() || sc.title, true, sc.who || "narrator");
}
function choose(id) {
  const g = game(); if (!g) return;
  const r = fAct(g, id);
  for (const s of r.sounds) play(s);
  persist();
  playPage(false, r.say);
}

// ---- Sign in and save progress, settings, help ------------------------------------------------------
function accountPage() {
  const f = family(), kids = []; let text;
  if (user) {
    text = "You are signed in as " + user + ". Your Fluffles save by themselves after every choice." + (f.pets.length ? " You have " + f.pets.length + " Fluffle" + (f.pets.length === 1 ? "" : "s") + "." : "");
    kids.push(p_(text), btn("Save now", () => { persist(); play("coins"); say("Saved! Your Fluffles are safe.", true, "bramble"); }), btn("Change my password", passwordPage), btn("Switch player", () => signInPage()), btn("Make a new player", () => newPlayerPage()));
  } else {
    text = "You are playing as a guest, so your Fluffles are not saved yet. Make a player to keep them.";
    kids.push(p_(text), btn("Make a player and keep my Fluffles", () => newPlayerPage(true)), btn("Sign in", () => signInPage()));
  }
  kids.push(btn("Back", () => homePage()));
  page("account", "Sign in and save progress", kids, kids[1], () => homePage());
  say("Sign in and save progress. " + text, true, "bramble");
}
function passwordPage() {
  const u = P.users[user], old = el("input", { type: "password", id: "op" }), p1 = el("input", { type: "password", id: "np1" }), p2 = el("input", { type: "password", id: "np2" });
  const go = async () => {
    if (u.salt && await hashPin(old.value, u.salt) !== u.hash) { play("wrong"); say("The old password is not right.", true); return; }
    if (p1.value !== p2.value) { play("wrong"); say("The two new passwords are not the same.", true); return; }
    u.salt = p1.value ? Math.random().toString(36).slice(2) + Date.now().toString(36) : ""; u.hash = u.salt ? await hashPin(p1.value, u.salt) : "";
    persist(); say(u.salt ? "Your new password is saved." : "Your password is removed.", true, "bramble"); accountPage();
  };
  page("password2", "Change my password", (u.salt ? [el("label", { for: "op", text: "Old password" }), old] : []).concat([el("label", { for: "np1", text: "New password (empty for none)" }), p1, el("label", { for: "np2", text: "Type the new password again" }), p2, btn("Change password", go), btn("Back", accountPage)]), u.salt ? old : p1, accountPage);
  say("Change your password. " + (u.salt ? "Type your old password first." : "Type a new password, twice."), true, "bramble");
}
function settingsPage() {
  const save = () => { persist(); applyLooks(); };
  const check = (label, key, after) => { const id = "s_" + key, c = el("input", { type: "checkbox", id: id }); c.checked = !!S[key]; c.addEventListener("change", () => { S[key] = c.checked; save(); if (after) after(); play("click"); }); return el("label", { for: id }, [c, document.createTextNode(" " + label)]); };
  const range = (label, key, lo, hi, step, after) => { const id = "s_" + key, r = el("input", { type: "range", id: id, min: String(lo), max: String(hi), step: String(step) }); r.value = S[key]; r.addEventListener("change", () => { S[key] = parseFloat(r.value); save(); if (after) after(); }); return el("label", { for: id }, [document.createTextNode(label + " "), r]); };
  const first = check("Voice (every screen and story page is read aloud)", "speech");
  page("settings", "Settings", [first, check("Character voices", "voices"), range("Voice speed", "rate", 0.5, 2, 0.1),
    check("Sound effects", "sounds"), range("Effects volume", "effectsVolume", 0, 100, 5), check("Music", "music", refreshMusic), range("Music volume", "musicVolume", 0, 100, 5, () => { if (musicGain) musicGain.gain.value = S.musicVolume / 100; }),
    check("Show pictures", "pictures"), check("Large text", "big"), check("High contrast", "contrast"),
    p_("To choose whether a Fluffle travels the world or stays in Bloomvale, choose Check on your Fluffle in the game."),
    p_(user ? "Settings are saved for " + user + "." : "You are a guest: settings are not saved."), btn("Back", () => homePage())], first.querySelector("input"), () => homePage());
  say("Settings. Voice, sounds, music, pictures and text size.", true, "bramble");
}
function helpPage(back) {
  const b = btn("Back", back);
  page("help", "Help", HELP_TEXT.split("\n\n").map(t => el("p", { cls: "pagetext", text: t })).concat([b]), null, back);
  say("Help. " + HELP_TEXT.split("\n\n").slice(1, 3).join(" "), true, "bramble");
}

// ---- Keys (Windows, or a keyboard on a phone or tablet) ---------------------------------------------------
document.addEventListener("keydown", e => {
  wakeUp();
  if (e.key === "Escape") { hush(); if (backFn) { e.preventDefault(); backFn(); } return; }
  if (e.key === "F1") { e.preventDefault(); if (pageId !== "help") helpPage(signedIn ? () => homePage() : () => signInPage()); return; }
  if (e.key === "F2") { e.preventDefault(); S.speech = !S.speech; persist(); if (!S.speech) hush(); $("status").textContent = S.speech ? "Voice on." : "Voice off."; if (S.speech) say("Voice on.", true); return; }
  if (e.key === "F3") { e.preventDefault(); S.sounds = !S.sounds; persist(); say(S.sounds ? "Sound effects on." : "Sound effects off.", true); return; }
  if (e.key === "F4") { e.preventDefault(); S.music = !S.music; persist(); refreshMusic(); say(S.music ? "Music on." : "Music off.", true); return; }
  const ae = document.activeElement;
  if (ae && /INPUT|SELECT/.test(ae.tagName) && ae.type !== "checkbox" && ae.type !== "range") return;
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  // 1 to 9 press the numbered buttons; R repeats.
  if (/^[1-9]$/.test(e.key) && numbered[+e.key - 1]) { e.preventDefault(); numbered[+e.key - 1].click(); return; }
  if (e.key === "r" || e.key === "R") { if (pageId === "play" && curScreen) speakScreen(curScreen, ""); else if (lastText) say(lastText, true, lastWho); }
});
// Phone browsers only speak after the first touch or key, so the first one repeats the welcome.
let firstTouch = true;
function wakeUp() { audio(); if (firstTouch) { firstTouch = false; if (!native && pageId === "signin" && lastText) say(lastText, true, lastWho); } }
document.addEventListener("pointerdown", wakeUp, { once: true });
// Android: the Back button, and leaving the app.
window.appBack = () => { if (backFn) { hush(); backFn(); return true; } return false; };
window.appPause = () => { persist(); stopMusic(); song = null; };

applyLooks();
signInPage(true);
