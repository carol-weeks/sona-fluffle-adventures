// SPDX-License-Identifier: AGPL-3.0-or-later
// Tests the phone, Windows and web app on a hidden display: electron tests/web_smoke.js
// (FLUFFLE_URL: test the page from a web address). Speech is a list; sound is muted.
const { app, BrowserWindow } = require("electron");
const fs = require("fs"), os = require("os"), path = require("path");
app.commandLine.appendSwitch("mute-audio");
app.setPath("userData", fs.mkdtempSync(path.join(os.tmpdir(), "fluffle-")));
app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 420, height: 860, show: false });
  const errors = [];
  win.webContents.on("console-message", (e, level, message) => { const m = e.message || message, l = e.level !== undefined ? e.level : level; if (l === "error" || l === 3 || l === "warning" || l === 2) errors.push(m); });
  let out;
  try {
    if (process.env.FLUFFLE_URL) await win.loadURL(process.env.FLUFFLE_URL); else await win.loadFile(path.join(__dirname, "..", "www", "index.html"));
    out = await win.webContents.executeJavaScript(`(async () => {
      const tick = ms => new Promise(r => setTimeout(r, ms));
      const btns = () => [...document.querySelectorAll("#main button")];
      const go = t => { const b = btns().find(b => b.textContent === t) || btns().find(b => b.textContent.startsWith(t)) || btns().find(b => b.textContent.includes(t)); if (!b) throw new Error("no button " + t + " on " + document.title); b.click(); };
      const ok = (c, m) => { if (!c) throw new Error(m); };
      const said = []; window.speechSynthesis.speak = u => said.push(u.text); window.speechSynthesis.cancel = () => {};
      const press = k => { document.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true })); };
      const saved = () => JSON.parse(localStorage.getItem("sonafluffle"));
      const num = id => { const i = curScreen.buttons.findIndex(b => b.id === id); if (i < 0 || i > 8) throw new Error("no numbered " + id + " on " + curScreen.id); press(String(i + 1)); };
      go("New player"); const ins = document.querySelectorAll("#main input"); ins[0].value = "Sam"; ins[1].value = ins[2].value = "pw1"; go("Make my player"); await tick(300);
      ok(document.title.startsWith("Sam's Fluffle family"), "signed in: " + document.title);
      go("Adopt your first Fluffle"); document.querySelector("#pn").value = "Bella"; go("Next");
      ok(curScreen.id === "gender", "gender: " + curScreen.id); ok(said.some(t => /girl or a boy/.test(t)), "gender question spoken");
      press("1"); ok(curScreen.id === "kind", "kind"); press("2"); ok(game().kind === "bluebell", "bluebell with the 2 key");
      press("1"); ok(game().stage === 0, "baby"); press("1"); ok(game().travel === true, "travels");
      ok(curScreen.id === "read" && said.some(t => /Bloomvale/.test(t)), "story read aloud");
      for (let k = 0; k < 10 && curScreen.id === "read"; k++) press("1");
      ok(curScreen.id === "home", "home after chapter 1: " + curScreen.id);
      ok(document.querySelector("#scene").width > 0, "picture drawn");
      num("feed"); num("eat:milk"); ok(said.some(t => /nectar milk/.test(t)), "fed"); press("Escape"); ok(curScreen.id === "home", "escape to the Fluffle's home");
      num("play"); num("mg:hide");
      for (let k = 0; k < 5; k++) { const a = game().mini.ans; num("m:" + a); }
      ok(game().scr === "play" && said.some(t => /Game over/.test(t)), "hide and seek played");
      press("Escape"); num("dress"); ok(curScreen.id === "dress", "wardrobe"); press("Escape");
      num("talk"); num("chat"); press("Escape");
      ok(saved().users.Sam.family.pets[0].name === "Bella" && saved().users.Sam.family.pets[0].story === 1, "game saved");
      press("Escape"); ok(document.title.startsWith("Sam's Fluffle family"), "family page");
      go("Play with Bella"); ok(curScreen.id === "home", "continued");
      go("My family"); go("Adopt another Fluffle"); document.querySelector("#pn").value = "Rocky"; go("Next"); press("2"); press("3"); press("2"); press("2");
      ok(game().name === "Rocky" && game().stage === 3 && game().travel === false, "second Fluffle, grown-up, stays home");
      for (let k = 0; k < 10 && curScreen.id === "read"; k++) press("1");
      num("out"); num("town"); ok(curScreen.id === "t_town" && game().town.eggs === 3, "Meadow Town with 3 starter eggs");
      num("tgo:t_hatch"); num("thatch"); num("thatch"); num("thatch"); ok(game().town.buddies.length >= 1 && said.some(t => /Crack! Out hatches/.test(t)), "eggs hatched");
      press("Escape"); ok(curScreen.id === "t_town", "escape back to town"); num("tgo:t_buddies"); ok(curScreen.id === "t_buddies", "buddy list");
      press("Escape"); num("tgo:t_dun"); num("tdive"); num("tdeeper"); ok(curScreen.id === "t_fight", "a tunnel battle"); ok(document.querySelector("#scene").width > 0, "town picture");
      go("My family"); ok(document.body.textContent.includes("Bella, Rocky"), "two Fluffles");
      go("Settings"); const sp = document.querySelector("#s_pictures"); sp.checked = false; sp.dispatchEvent(new Event("change")); go("Back");
      ok(saved().users.Sam.settings.pictures === false, "setting saved");
      go("Help"); ok(document.body.textContent.includes("GROWING UP"), "help"); go("Back");
      go("Sign out"); go("Sam"); document.querySelector("#main input").value = "nope"; go("Sign in"); await tick(200); ok(document.title.startsWith("Password"), "wrong password refused");
      return "OK: Meadow Town eggs hatched and a tunnel battle fought, adopted two Fluffles with number keys, story read, fed, played, saved and continued, " + said.length + " messages spoken";
    })()`);
  } catch (e) { out = "FAIL " + e.message; }
  console.log(out);
  if (errors.length) console.log("Console problems:\n" + errors.join("\n"));
  app.exit(out.startsWith("OK") && !errors.length ? 0 : 1);
});
