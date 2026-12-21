/* Main Application Bootstrapper */
(function () {
  state.level = Math.min(save.level || 0, LEVELS.length - 1);
  if (!unlocked(state.level)) state.level = 0;
  state.count = [10, 25, 50].indexOf(save.count) > -1 ? save.count : 25;

  document.addEventListener("visibilitychange", syncStreak);
  window.addEventListener("hashchange", route);
  window.addEventListener("resize", placeRunner);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeRunner);

  $("soundBtn").addEventListener("click", function (e) {
    e.currentTarget.blur(); save.sound = !save.sound; persist(); syncSound(); sfx("key");
  });

  document.addEventListener("keydown", function (e) {
    if (curPage !== "practice") return;
    if (e.target.matches("input, textarea, select")) return;
    if (e.key === "Escape") { e.preventDefault(); if (!state.racing) newRound(); return; }
    if (state.locked) { if (e.key === " ") e.preventDefault(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (state.done) { if (e.key === " ") e.preventDefault(); return; }
    var k = e.key;
    if (k === "Backspace") {
      e.preventDefault(); pulse("Backspace"); sfx("key");
      if (state.idx > 0) {
        state.els[state.idx].classList.remove("cur");
        state.idx--; state.els[state.idx].className = "ch cur";
        if (state.typed[state.idx]) state.good--;
        state.typed[state.idx] = false;
        markNext(); updateStats(); placeRunner();
      }
      return;
    }
    if (k.length !== 1) return;
    e.preventDefault();
    $("hint").hidden = true;
    if (!state.started) {
      state.started = true; state.t0 = Date.now();
      state.timer = setInterval(function () { updateStats(); moveGhost(); }, 100);
    }
    var want = state.chars[state.idx], ok = k === want;
    if (state.first[state.idx] === undefined) {
      state.first[state.idx] = ok; state.tries++; if (ok) state.keys++;
      noteKey(want, ok);
    }
    state.typed[state.idx] = ok; if (ok) state.good++;
    flash(want === " " && ok ? " " : k, ok);
    sfx(ok ? "key" : "bad");
    state.els[state.idx].className = "ch " + (ok ? "ok" : "no");
    state.idx++;
    var r = $("runner");
    if (!ok) { r.classList.remove("oops"); void r.offsetWidth; r.classList.add("oops"); }
    setRunning(true); clearTimeout(window.idleT); window.idleT = setTimeout(function () { setRunning(false); }, 600);
    if (state.idx >= state.chars.length) { placeRunner(); finishRound(); return; }
    state.els[state.idx].classList.add("cur");
    markNext(); updateStats(); placeRunner();
  });

  var field = $("field");
  field.addEventListener("focus", function () { field.classList.add("focus"); $("hint").hidden = true; });
  field.addEventListener("blur", function () { field.classList.remove("focus"); if (!state.done) $("hint").hidden = false; });
  field.addEventListener("click", function () { field.focus(); });

  $("counts").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    state.count = parseInt(b.getAttribute("data-n"), 10); save.count = state.count; persist();
    syncCounts(); b.blur(); newRound();
  });
  $("lvPrev").addEventListener("click", function (e) { e.currentTarget.blur(); if (state.level > 0) gotoLevel(state.level - 1); });
  $("lvNext").addEventListener("click", function (e) { e.currentTarget.blur(); if (state.level < LEVELS.length - 1 && unlocked(state.level + 1)) gotoLevel(state.level + 1); });
  $("weakBtn").addEventListener("click", function (e) {
    e.currentTarget.blur();
    if (state.weak) { state.weak = false; newRound(); } else startWeak();
  });
  $("weakGo").addEventListener("click", function () { if (startWeak()) location.hash = "#practice"; });
  $("ghostBtn").addEventListener("click", function (e) { e.currentTarget.blur(); save.ghost = !save.ghost; persist(); newRound(); });
  $("fresh").addEventListener("click", function (e) { e.currentTarget.blur(); newRound(); });
  $("again").addEventListener("click", function (e) { e.currentTarget.blur(); newRound(); });
  $("next").addEventListener("click", function (e) { e.currentTarget.blur(); gotoLevel(state.level + 1); });

  initShop();
  initStats();
  initRace();
  buildKeyboard();
  refreshRunner();
  syncCounts();
  syncSound();
  syncStreak();
  updateCoins(false);
  newRound();
  route();
  $("hint").hidden = false;

  var invite = /[?&]room=([A-Za-z0-9]{5})/.exec(location.search);
  if (invite) { $("rcode").value = invite[1].toUpperCase(); location.hash = "#race"; }
})();
