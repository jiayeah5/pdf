// 英文口說練習 — 主程式（一般 JavaScript，不需要編譯）
// 進度存在這台手機的瀏覽器（localStorage），錄音存在 IndexedDB。可以在「進度」頁匯出／匯入備份檔。
(function () {
"use strict";
const C = window.C;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const app = $("#app");

// ---------- 日期 ----------
function todayLocal() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function addDays(day, n) { const [y, m, d] = day.split("-").map(Number); const t = new Date(y, m - 1, d + n); return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0"); }

// ---------- 儲存 ----------
const KEY = "esp-jasmine-v1";
const blank = () => ({ v: 1, items: {}, days: {}, intro: null, checklist: {}, custom: [], missed: {}, settings: { rate: 0.9, hideZh: false } });
let S;
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "null") || {}); } catch (e) { S = blank(); }
S.settings = Object.assign(blank().settings, S.settings || {});
let saveOk = true;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); saveOk = true; } catch (e) { if (saveOk) toast("進度沒有存起來，請到「進度」頁匯出備份 Progress could not be saved"); saveOk = false; } }

// ---------- 間隔複習 SRS ----------
const BOXES = [1, 3, 7, 14, 30, 60]; // 天
const SRS_KINDS = new Set(["sentence", "phrase", "classroom", "word", "custom"]);
function rec(id) { return S.items[id] || (S.items[id] = { count: 0 }); }
function bumpDay() { const t = todayLocal(); S.days[t] = (S.days[t] || 0) + 1; }
function markPracticed(id, kind, topic, score) {
  const r = rec(id), t = todayLocal();
  r.kind = kind; r.topic = topic; r.count = (r.count || 0) + 1; r.lastDay = t;
  if (score != null) { r.lastScore = Math.round(score); r.best = Math.max(r.best || 0, r.lastScore); }
  if (SRS_KINDS.has(kind) && !r.box) { r.box = 1; r.due = addDays(t, BOXES[0]); }
  bumpDay(); save();
}
function reviewResult(id, ok, kind, topic) {
  const r = rec(id), t = todayLocal();
  r.kind = r.kind || kind; r.topic = r.topic || topic;
  r.count = (r.count || 0) + 1; r.lastDay = t;
  r.box = ok ? Math.min((r.box || 0) + 1, BOXES.length) : 1;
  r.due = addDays(t, ok ? BOXES[r.box - 1] : 1);
  bumpDay(); save();
}
function setLearned(id, topic, learned) { const r = rec(id); r.kind = "phrase"; r.topic = topic; r.learned = learned; if (learned) { if (!r.box) { r.box = 1; r.due = addDays(todayLocal(), 1); } bumpDay(); } save(); }
function dueItems() { const t = todayLocal(); return Object.entries(S.items).filter(([id, r]) => r.due && r.due <= t && byId(id)).sort((a, b) => a[1].due.localeCompare(b[1].due)).map(([id]) => id); }

// ---------- 內容索引 ----------
const MINE = { id: "mine", en: "Mine", zh: "我的" };
function allCustom(kind) { return S.custom.filter((c) => !kind || c.kind === kind); }
let INDEX = null;
function buildIndex() {
  INDEX = new Map();
  C.SENTENCES.forEach((s) => INDEX.set(s.id, { ...s, kind: "sentence" }));
  C.PHRASES.forEach((s) => INDEX.set(s.id, { ...s, kind: "phrase" }));
  C.CLASSROOM_PHRASES.forEach((s) => INDEX.set(s.id, { ...s, kind: "classroom", topic: s.category }));
  C.WORDS.forEach((w) => INDEX.set(w.id, { ...w, kind: "word", topic: "words" }));
  S.custom.forEach((c) => INDEX.set(c.id, { ...c, kind: c.kind === "word" ? "word" : c.kind === "classroom" ? "classroom" : "sentence", custom: true, topic: c.kind === "classroom" ? "mine" : c.kind === "word" ? "words" : "mine" }));
}
function byId(id) { if (!INDEX) buildIndex(); return INDEX.get(id); }
function introLines() {
  const mine = S.intro;
  return C.INTRO_TEMPLATE.map((t, i) => {
    const m = mine && mine[i];
    const has = !!(m && m.en);
    return { id: "intro-" + (i + 1), en: has ? m.en : t[0], zh: has ? m.zh || "" : t[1], tip: t[2], tipZh: t[3], blank: !has };
  });
}
C.INTRO_SCRIPT_IDS = Array.from({ length: 10 }, (_, i) => "intro-" + (i + 1));

// ---------- 語音 ----------
const synthOk = "speechSynthesis" in window;
const RecCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
const recogOk = typeof RecCtor === "function";
const micOk = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
let voice = null;
function pickVoice(lang) {
  const vs = synthOk ? speechSynthesis.getVoices() : [];
  if (lang && !lang.startsWith("en")) return vs.find((v) => v.lang && v.lang.toLowerCase().replace("_", "-").startsWith(lang.toLowerCase())) || vs.find((v) => /zh/i.test(v.lang)) || null;
  if (voice) return voice;
  const us = vs.filter((v) => /^en[-_]us/i.test(v.lang)), en = vs.filter((v) => /^en/i.test(v.lang));
  voice = us.find((v) => /google us english|samantha|aria|jenny|zira|female/i.test(v.name)) || us[0] || en[0] || null;
  return voice;
}
if (synthOk) speechSynthesis.onvoiceschanged = () => { voice = null; pickVoice(); };
function speak(text, rate, onEnd, lang) {
  if (!synthOk) { if (onEnd) setTimeout(onEnd, 300); return false; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang || "en-US"; u.rate = rate || S.settings.rate;
  const v = pickVoice(lang); if (v) u.voice = v;
  let done = false; const fin = () => { if (!done) { done = true; onEnd && onEnd(); } };
  u.onend = fin; u.onerror = fin;
  // 部分 Android 不觸發 onend：用估計時間保底
  const est = Math.max(2500, (text.split(/\s+/).length / (2.3 * u.rate)) * 1000 + 2500);
  setTimeout(fin, lang && !lang.startsWith("en") ? Math.max(3000, text.length * 380 / u.rate + 2000) : est);
  speechSynthesis.speak(u);
  return true;
}
function stopSpeak() { if (synthOk) speechSynthesis.cancel(); }
function startRecognition(onText, onEnd, continuous) {
  if (!recogOk) return null;
  const r = new RecCtor(); r.lang = "en-US"; r.interimResults = true; r.continuous = !!continuous; r.maxAlternatives = 1;
  let text = "";
  r.onresult = (e) => { let t = ""; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; text = t.trim(); onText(text, false); };
  r.onerror = (e) => { onEnd(text, e.error || "error"); onEnd = () => {}; };
  r.onend = () => { onEnd(text, null); };
  try { r.start(); } catch (e) { return null; }
  return () => { try { r.stop(); } catch (e) {} };
}
const CONTR = [["i'm", "i am"], ["it's", "it is"], ["don't", "do not"], ["didn't", "did not"], ["can't", "cannot"], ["isn't", "is not"], ["i'd", "i would"], ["i'll", "i will"], ["let's", "let us"], ["that's", "that is"], ["what's", "what is"], ["we're", "we are"], ["you're", "you are"], ["aren't", "are not"], ["won't", "will not"], ["i've", "i have"], ["there's", "there is"]];
function words(t) {
  let s = String(t).toLowerCase().replace(/[’‘]/g, "'");
  CONTR.forEach(([a, b]) => { s = s.split(a).join(b); });
  return s.replace(/[^a-z0-9' ]/g, " ").split(/\s+/).map((w) => w.replace(/^'+|'+$/g, "")).filter(Boolean);
}
const NUMS = { "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten" };
function matchWords(target, heard) {
  const tw = String(target).replace(/___/g, " ").split(/\s+/).filter((w) => /[a-z0-9]/i.test(w));
  const pool = new Map();
  words(heard).forEach((w) => { w = NUMS[w] || w; pool.set(w, (pool.get(w) || 0) + 1); });
  let hit = 0, total = 0;
  const out = tw.map((raw) => {
    const parts = words(raw); if (!parts.length) return { raw, ok: true, key: "" };
    let ok = true;
    parts.forEach((p) => { total++; const n = pool.get(p) || 0; if (n > 0) { pool.set(p, n - 1); hit++; } else ok = false; });
    return { raw, ok, key: parts.join(" ") };
  });
  return { words: out, score: total ? (hit / total) * 100 : 0 };
}
function encourage(score) {
  if (score >= 90) return ["Excellent! That was very clear.", "太棒了，說得很清楚！"];
  if (score >= 70) return ["Great job! Almost perfect.", "做得很好，幾乎完美！"];
  if (score >= 45) return ["Good try! Listen once more and repeat.", "很好的嘗試！再聽一次，跟著念。"];
  if (score > 0) return ["Nice effort! Try again slowly.", "很努力！慢慢再試一次。"];
  return ["Let's try together. Listen first, then speak.", "我們一起試試，先聽再說。"];
}

// ---------- 錄音 ----------
let recStream = null;
async function startRecording() {
  if (!micOk) throw new Error("nomic");
  recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mr = new MediaRecorder(recStream); const chunks = [];
  mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise((res) => { mr.onstop = () => { recStream.getTracks().forEach((t) => t.stop()); recStream = null; res(new Blob(chunks, { type: mr.mimeType || "audio/webm" })); }; });
  mr.start();
  return { stop: () => { try { mr.stop(); } catch (e) {} return done; } };
}
// 最好的一次錄音（IndexedDB）
let dbp = null;
function idb() {
  if (dbp) return dbp;
  dbp = new Promise((res) => {
    try {
      const rq = indexedDB.open("esp-takes", 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore("takes");
      rq.onsuccess = () => res(rq.result); rq.onerror = () => res(null);
    } catch (e) { res(null); }
  });
  return dbp;
}
async function getTake(id) { const db = await idb(); if (!db) return null; return new Promise((res) => { const rq = db.transaction("takes").objectStore("takes").get(id); rq.onsuccess = () => res(rq.result || null); rq.onerror = () => res(null); }); }
async function putTake(id, blob, score) { const db = await idb(); if (!db) return false; return new Promise((res) => { const tx = db.transaction("takes", "readwrite"); tx.objectStore("takes").put({ blob, score: score ?? null, at: todayLocal() }, id); tx.oncomplete = () => res(true); tx.onerror = () => res(false); }); }
async function clearTakes() { const db = await idb(); if (!db) return; db.transaction("takes", "readwrite").objectStore("takes").clear(); }
let player = null;
function playBlob(blob) { if (player) { player.pause(); URL.revokeObjectURL(player.src); } player = new Audio(URL.createObjectURL(blob)); player.play().catch(() => {}); }

// ---------- 小元件 ----------
const ICON = {
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  spk: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  slow: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 10.5a2.5 2.5 0 0 1 0 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M6 5v14l9-7zM16 5h2.5v14H16z"/></svg>',
  again: '<svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 1 0 2.1-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M4 3.5V9h5.5z"/></svg>',
};
const ico = (n) => `<i class="ic">${ICON[n]}</i>`;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2600); }
function ask(title, body, okLabel, danger) {
  return new Promise((res) => {
    const d = $("#dlg"); d.innerHTML = `<div class="dlg-box" role="dialog" aria-modal="true"><h3>${esc(title)}</h3><p>${esc(body)}</p><div class="row"><button class="btn soft" data-a="0">Cancel 取消</button><button class="btn ${danger ? "danger" : ""}" data-a="1">${esc(okLabel)}</button></div></div>`;
    d.classList.add("on");
    d.onclick = (e) => { const b = e.target.closest("[data-a]"); if (!b && e.target !== d) return; d.classList.remove("on"); d.onclick = null; res(b && b.dataset.a === "1"); };
  });
}
function bar(pct, cls = "") { return `<div class="pbar ${cls}"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`; }
function lvl(l) { return `<span class="lv lv-${esc(l)}">${esc(l)}</span>`; }
function head(en, zh, back) { return `<div class="vh">${back ? `<a class="back" href="#${back}" aria-label="Back 返回">‹</a>` : ""}<h2>${esc(en)} <span>${esc(zh)}</span></h2></div>`; }
function supportNote() {
  const miss = [];
  if (!synthOk) miss.push("朗讀");
  if (!recogOk) miss.push("語音辨識");
  if (!micOk) miss.push("錄音");
  if (!miss.length) return "";
  return `<div class="note">This browser can't do ${miss.length > 1 ? "some voice features" : "one voice feature"}. 這個瀏覽器不支援：${miss.join("、")}。用手機的 Chrome 打開最完整；其他功能照常能用。</div>`;
}

// ---------- 練習卡（跟讀、課室英語、自己加的句子） ----------
// item: {id, en, zh, level, kind, topic}
function practiceCard(item, opts = {}) {
  const host = document.createElement("div"); host.className = "pc card";
  let take = null, lastRec = null, recording = null, stopRec = null, heard = "", result = null;
  const draw = () => {
    host.innerHTML = `
      <div class="pc-top">${item.level ? lvl(item.level) : ""}<span class="muted">${esc(opts.label || "")}</span>${opts.counter ? `<span class="muted right">${esc(opts.counter)}</span>` : ""}</div>
      <p class="en big">${result ? result.words.map((w) => w.ok ? `<span>${esc(w.raw)}</span>` : `<button class="miss" data-w="${esc(w.key)}" title="Tap to hear 點一下聽">${esc(w.raw)}</button>`).join(" ") : esc(item.en)}</p>
      <p class="zh ${S.settings.hideZh ? "hid" : ""}" data-act="zh">${esc(item.zh)}</p>
      <div class="acts">
        <button class="btn g" data-act="listen">${ico("spk")}Listen 聽</button>
        <button class="btn soft" data-act="slow">${ico("slow")}Slow 慢速</button>
        ${recogOk ? `<button class="btn soft ${stopRec ? "live" : ""}" data-act="check">${ico("mic")}${stopRec ? "Stop 停" : "Check 說說看"}</button>` : ""}
        ${micOk ? `<button class="btn soft ${recording ? "live" : ""}" data-act="rec">${recording ? ico("stop") + "Stop 停止" : ico("mic") + "Record 錄音"}</button>` : ""}
      </div>
      ${stopRec ? `<p class="heard">${esc(heard || "Listening… 正在聽")}</p>` : ""}
      ${result ? `<div class="fb ${result.score >= 70 ? "ok" : result.score >= 45 ? "mid" : "no"}"><b>${Math.round(result.score)}%</b> ${esc(encourage(result.score)[0])} <span>${esc(encourage(result.score)[1])}</span>${result.words.some((w) => !w.ok) ? `<small>Tap the red words to hear them slowly. 點紅色的字，慢速聽一次。</small>` : ""}</div>` : ""}
      ${(lastRec || take) ? `<div class="takes">${lastRec ? `<button class="btn soft" data-act="mine">${ico("play")}This take 這次</button>` : ""}${take ? `<button class="btn soft" data-act="best">${ico("star")}Best 最好的一次${take.score != null ? " " + take.score + "%" : ""}</button>` : ""}${lastRec ? `<button class="btn soft" data-act="keep">${ico("star")}Keep 留這次</button>` : ""}</div>` : ""}
      <div class="acts end">${opts.prev ? `<button class="btn soft" data-act="prev">‹ Back</button>` : ""}<button class="btn" data-act="done">${ico("check")}${esc(opts.doneLabel || "Practiced 練好了")}</button></div>`;
  };
  getTake(item.id).then((t) => { take = t; draw(); });
  draw();
  host.addEventListener("click", async (e) => {
    const w = e.target.closest("[data-w]"); if (w) { speak(w.dataset.w, 0.6); return; }
    const b = e.target.closest("[data-act]"); if (!b) return;
    const a = b.dataset.act;
    if (a === "zh") { S.settings.hideZh = !S.settings.hideZh; save(); draw(); }
    if (a === "listen") speak(item.en, S.settings.rate);
    if (a === "slow") speak(item.en, 0.65);
    if (a === "check") {
      if (stopRec) { stopRec(); return; }
      if (recording) return;
      stopSpeak(); heard = ""; result = null;
      stopRec = startRecognition((t) => { heard = t; const p = $(".heard", host); if (p) p.textContent = t; }, (t, err) => {
        stopRec = null;
        if (err === "not-allowed" || err === "service-not-allowed") toast("麥克風沒有開放，請在瀏覽器允許麥克風 Microphone blocked");
        if (t) {
          result = matchWords(item.en, t);
          result.words.filter((x) => !x.ok && x.key).forEach((x) => { S.missed[x.key] = (S.missed[x.key] || 0) + 1; });
          const r = rec(item.id); r.lastScore = Math.round(result.score); r.best = Math.max(r.best || 0, r.lastScore); save();
          if (lastRec && (!take || (take.score ?? 0) < result.score)) { putTake(item.id, lastRec, Math.round(result.score)).then(() => getTake(item.id).then((x) => { take = x; draw(); })); }
        } else if (!err || err === "no-speech") toast("沒有聽到聲音，再試一次 No speech heard");
        draw();
      });
      if (!stopRec) toast("語音辨識無法啟動 Speech recognition unavailable");
      draw();
    }
    if (a === "rec") {
      if (recording) { const blob = await recording.stop(); recording = null; lastRec = blob; if (!take) { await putTake(item.id, blob, result ? Math.round(result.score) : null); take = await getTake(item.id); } draw(); playBlob(blob); return; }
      if (stopRec) return;
      try { stopSpeak(); recording = await startRecording(); draw(); } catch (err) { toast("沒辦法錄音，請允許麥克風 Microphone unavailable"); }
    }
    if (a === "mine" && lastRec) playBlob(lastRec);
    if (a === "best" && take) playBlob(take.blob);
    if (a === "keep" && lastRec) { await putTake(item.id, lastRec, result ? Math.round(result.score) : null); take = await getTake(item.id); toast("已留下這次 Saved as your best take"); draw(); }
    if (a === "prev" && opts.prev) opts.prev();
    if (a === "done") { if (recording) { await recording.stop(); recording = null; } if (stopRec) stopRec(); stopSpeak(); opts.onDone && opts.onDone(result ? result.score : null); }
  });
  return host;
}

// ---------- 複習卡 ----------
function reviewCard(id, onNext) {
  const it = byId(id); const host = document.createElement("div"); host.className = "card rv";
  const isWord = it.kind === "word"; let shown = !isWord;
  const draw = () => {
    host.innerHTML = `<div class="pc-top"><span class="tag">Review 複習</span><span class="muted right">${isWord ? "Word card 單字卡" : esc(kindName(it.kind))}</span></div>
      ${isWord ? `<p class="zh big">${esc(it.zh)}</p><p class="muted">Say it in English first. 先說出英文。</p>` : ""}
      ${shown ? `<p class="en big">${esc(it.en)}</p>${isWord ? `<p class="en ex">${esc(it.ex || "")}</p>` : `<p class="zh">${esc(it.zh)}</p>`}` : ""}
      <div class="acts">${shown ? `<button class="btn g" data-a="listen">${ico("spk")}Listen 聽</button><button class="btn soft" data-a="slow">${ico("slow")}Slow 慢速</button>` : `<button class="btn g" data-a="show">Show answer 看答案</button>`}</div>
      ${shown ? `<p class="muted">Say it out loud once, then tell me how it went. 大聲說一次，再告訴我順不順。</p><div class="acts end"><button class="btn soft" data-a="again">${ico("again")}Again 再練</button><button class="btn" data-a="ok">${ico("check")}Got it 順了</button></div>` : ""}`;
  };
  draw();
  host.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const a = b.dataset.a;
    if (a === "show") { shown = true; draw(); speak(it.en, S.settings.rate); }
    if (a === "listen") speak(isWord ? it.en + ". " + (it.ex || "") : it.en, S.settings.rate);
    if (a === "slow") speak(it.en, 0.65);
    if (a === "again" || a === "ok") { stopSpeak(); reviewResult(id, a === "ok", it.kind, it.topic); onNext(); }
  });
  return host;
}
function kindName(k) { return { sentence: "Sentence 句子", phrase: "Phrase 句型", classroom: "Classroom 課室英語", word: "Word 單字", custom: "Mine 我的" }[k] || k; }

// ---------- 首頁 ----------
function streak() {
  let n = 0, d = todayLocal();
  if (!S.days[d]) d = addDays(d, -1);
  while (S.days[d]) { n++; d = addDays(d, -1); }
  return n;
}
function practicedCount(ids) { return ids.filter((id) => S.items[id] && S.items[id].count > 0).length; }
function greeting() { const h = new Date().getHours(); return h < 11 ? ["Good morning", "早安"] : h < 18 ? ["Good afternoon", "午安"] : ["Good evening", "晚安"]; }
function viewHome() {
  const g = greeting(), st = streak(), due = dueItems().length, t = todayLocal();
  const ds = C.dailySet(t); const todayDone = ds.sentences.every((s) => S.items[s.id] && S.items[s.id].lastDay === t) && S.items[ds.dialogue.id] && S.items[ds.dialogue.id].lastDay === t;
  const tiles = [
    ["review", "Review", "複習", due ? `${due} 張到期` : "今天沒有到期"],
    ["shadow", "Shadowing", "跟讀與句型", "56 句・42 張"],
    ["talk", "Dialogues", "情境對話", "7 個情境"],
    ["listen", "Listening", "聽力理解", "只聽不看"],
    ["words", "Word cards", "單字卡", `${C.WORDS.length + allCustom("word").length} 張`],
    ["class", "Classroom", "雙語課室英語", "36 句"],
    ["test", "Speaking test", "暖身與 B2 測驗", "6 個主題"],
    ["intro", "My video", "申請影片", "自介稿彩排"],
    ["mine", "Add my own", "自己加內容", `${S.custom.length} 筆`],
    ["progress", "Progress", "進度與備份", "B2 之路"],
  ];
  app.innerHTML = `
    <section class="hello"><div><p class="muted">${esc(g[0])}, Jasmine. ${esc(g[1])}</p><h2 class="hh">Five minutes today.<br><span>今天說五分鐘就好。</span></h2></div>
      <div class="streak" aria-label="Streak 連續天數"><b>${st}</b><span>day${st === 1 ? "" : "s"}<br>連續天數</span></div></section>
    <a class="today card" href="#daily">
      <div><p class="tag">${todayDone ? "Done for today 今天完成了" : "Today's practice 今日練習"}</p>
      <h3>${Math.min(due, 3) ? `${Math.min(due, 3)} review + ` : ""}5 sentences + 1 dialogue</h3>
      <p class="muted">${Math.min(due, 3) ? `複習 ${Math.min(due, 3)} 句、` : ""}跟讀 5 句、對話 1 段・${esc(ds.dialogue.title)} ${esc(ds.dialogue.titleZh)}</p></div>
      <span class="go">${todayDone ? "Again 再練" : "Start 開始"} ›</span></a>
    <a class="drive-cta" href="#drive"><span>${ico("play")}</span><div><b>Driving mode 開車模式</b><small>全程免手免看，耳機或方向盤按鍵也能控制</small></div><span class="go">›</span></a>
    <div class="tiles">${tiles.map(([h, en, zh, sub]) => `<a class="tile" href="#${h}"><b>${esc(en)}</b><span>${esc(zh)}</span><small>${esc(sub)}</small></a>`).join("")}</div>
    ${pathCard()}
    ${supportNote()}`;
}
function pathCard() {
  const a2 = C.SENTENCES.filter((s) => s.level === "A2").map((s) => s.id), b1 = C.SENTENCES.filter((s) => s.level === "B1").map((s) => s.id);
  const steps = [
    ["A2 sentences", "A2 句子", practicedCount(a2), a2.length],
    ["B1 sentences + dialogues", "B1 句子＋對話", practicedCount(b1) + practicedCount(C.DIALOGUES.map((d) => d.id)), b1.length + C.DIALOGUES.length],
    ["Classroom English", "課室英語", practicedCount(C.CLASSROOM_PHRASES.map((p) => p.id)), C.CLASSROOM_PHRASES.length],
    ["Warm-up topics", "暖身題", practicedCount(C.WARMUPS.map((w) => w.id)), C.WARMUPS.length],
    ["Intro script", "申請影片稿", practicedCount(C.INTRO_SCRIPT_IDS), 10],
    ["B2 test topics", "B2 測驗主題", practicedCount(C.TEST_TOPICS.map((t) => t.id)), C.TEST_TOPICS.length],
  ];
  return `<section class="card path"><h3>Path to B2 <span>B2 之路</span></h3>${steps.map(([en, zh, d, n], i) => `<div class="pstep ${d >= n ? "done" : ""}"><em>${i + 1}</em><div><b>${esc(en)}</b> <span class="muted">${esc(zh)}</span>${bar((d / n) * 100)}</div><small>${d}/${n}</small></div>`).join("")}</section>`;
}

// ---------- 今日練習 ----------
function viewDaily() {
  const t = todayLocal(), ds = C.dailySet(t);
  const steps = [...dueItems().slice(0, 3).map((id) => ({ type: "review", id })), ...ds.sentences.map((s) => ({ type: "sentence", s })), { type: "dialogue", d: ds.dialogue }];
  let i = 0;
  const render = () => {
    if (i >= steps.length) {
      app.innerHTML = `${head("Today's practice", "今日練習", "home")}<div class="card done"><p class="big-ok">${ico("check")}</p><h3>Well done, Jasmine!</h3><p>今天的練習完成了，連續 ${streak()} 天。</p><p class="muted">明天打開會是新的一組，練過的句子會在該複習的那天回來。</p><div class="acts end"><a class="btn soft" href="#drive">Driving mode 開車練</a><a class="btn" href="#home">Home 首頁</a></div></div>`;
      return;
    }
    const st = steps[i];
    app.innerHTML = `${head("Today's practice", "今日練習", "home")}<div class="segs">${steps.map((_, k) => `<i class="${k < i ? "on" : k === i ? "cur" : ""}"></i>`).join("")}</div><div id="slot"></div>`;
    const slot = $("#slot");
    if (st.type === "review") slot.append(reviewCard(st.id, () => { i++; render(); }));
    if (st.type === "sentence") slot.append(practiceCard(st.s, { label: C.topicLabel(st.s.topic).en + " " + C.topicLabel(st.s.topic).zh, counter: `${i + 1} / ${steps.length}`, onDone: (sc) => { markPracticed(st.s.id, "sentence", st.s.topic, sc); i++; render(); } }));
    if (st.type === "dialogue") dialoguePlayer(slot, st.d, () => { i++; render(); });
  };
  render();
}

// ---------- 跟讀＋句型卡 ----------
let shadowState = { tab: "sentences", topic: "daily", level: "all", idx: 0 };
function viewShadow() {
  const ss = shadowState;
  const topics = [...C.TOPICS, ...(allCustom("sentence").length ? [MINE] : [])];
  const pool = ss.tab === "sentences"
    ? (ss.topic === "mine" ? allCustom("sentence").map((c) => byId(c.id)) : C.SENTENCES.filter((s) => s.topic === ss.topic && (ss.level === "all" || s.level === ss.level)))
    : C.PHRASES.filter((p) => p.topic === ss.topic);
  if (ss.idx >= pool.length) ss.idx = 0;
  app.innerHTML = `${head("Shadowing", "跟讀", "home")}
    <div class="seg2"><button class="${ss.tab === "sentences" ? "on" : ""}" data-tab="sentences">Sentences 句子</button><button class="${ss.tab === "phrases" ? "on" : ""}" data-tab="phrases">Phrase cards 句型卡</button></div>
    <div class="chips">${(ss.tab === "phrases" ? C.TOPICS : topics).map((t) => `<button class="chip ${ss.topic === t.id ? "on" : ""}" data-topic="${esc(t.id)}">${esc(t.en)} ${esc(t.zh)}</button>`).join("")}</div>
    ${ss.tab === "sentences" && ss.topic !== "mine" ? `<div class="chips sm">${["all", "A2", "B1"].map((l) => `<button class="chip ${ss.level === l ? "on" : ""}" data-level="${l}">${l === "all" ? "All 全部" : l}</button>`).join("")}</div>` : ""}
    <div id="slot"></div>`;
  const slot = $("#slot");
  if (ss.tab === "sentences") {
    if (!pool.length) { slot.innerHTML = `<p class="muted">No sentences here yet. 這裡還沒有句子。</p>`; }
    else {
      const s = pool[ss.idx];
      slot.append(practiceCard(s, { label: (C.topicLabel(s.topic).en || "Mine") + " " + (C.topicLabel(s.topic).zh || "我的"), counter: `${ss.idx + 1} / ${pool.length}`, prev: ss.idx > 0 ? () => { ss.idx--; viewShadow(); } : null, doneLabel: "Practiced, next 練好了，下一句", onDone: (sc) => { markPracticed(s.id, s.custom ? "custom" : "sentence", s.topic, sc); ss.idx = (ss.idx + 1) % pool.length; viewShadow(); } }));
      slot.insertAdjacentHTML("beforeend", `<ol class="slist">${pool.map((p, k) => `<li class="${k === ss.idx ? "cur" : ""}"><button data-go="${k}"><span class="en">${esc(p.en)}</span>${S.items[p.id] && S.items[p.id].count ? `<i class="ok">${ico("check")}</i>` : ""}</button></li>`).join("")}</ol>`);
    }
  } else {
    slot.innerHTML = `<div class="pgrid">${pool.map((p) => { const l = S.items[p.id] && S.items[p.id].learned; return `<div class="card pcard ${l ? "learned" : ""}"><p class="en">${esc(p.en)}</p><p class="zh ${S.settings.hideZh ? "hid" : ""}" data-zh>${esc(p.zh)}</p><div class="acts"><button class="btn soft sm" data-say="${esc(p.en)}">${ico("spk")}Listen</button><button class="btn ${l ? "g" : "soft"} sm" data-learn="${esc(p.id)}">${ico("check")}${l ? "Learned 學會了" : "Mark learned 學會"}</button></div></div>`; }).join("")}</div>
      <p class="muted center"><button class="link" data-togglezh>${S.settings.hideZh ? "Show Chinese 顯示中文" : "Hide Chinese 隱藏中文"}</button></p>`;
  }
  app.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.tab) { ss.tab = b.dataset.tab; ss.idx = 0; if (ss.tab === "phrases" && ss.topic === "mine") ss.topic = "daily"; viewShadow(); }
    if (b.dataset.topic) { ss.topic = b.dataset.topic; ss.idx = 0; viewShadow(); }
    if (b.dataset.level) { ss.level = b.dataset.level; ss.idx = 0; viewShadow(); }
    if (b.dataset.go) { ss.idx = +b.dataset.go; viewShadow(); scrollTo({ top: 0, behavior: "smooth" }); }
    if (b.dataset.say) speak(b.dataset.say, S.settings.rate);
    if (b.dataset.learn) { const p = C.PHRASES.find((x) => x.id === b.dataset.learn); setLearned(p.id, p.topic, !(S.items[p.id] && S.items[p.id].learned)); viewShadow(); }
    if (b.hasAttribute("data-togglezh")) { S.settings.hideZh = !S.settings.hideZh; save(); viewShadow(); }
  };
}

// ---------- 情境對話 ----------
function viewTalk(param) {
  if (param) { const d = C.DIALOGUES.find((x) => x.id === param); if (d) { app.innerHTML = head(d.title, d.titleZh, "talk") + `<div id="slot"></div>`; dialoguePlayer($("#slot"), d, () => { location.hash = "talk"; }); return; } }
  app.innerHTML = `${head("Dialogues", "情境對話", "home")}<p class="lead">Listen to the other person, then answer out loud. 聽對方說，再開口回答。</p>
    <div class="list">${C.DIALOGUES.map((d) => { const r = S.items[d.id]; return `<a class="row-card card" href="#talk/${esc(d.id)}"><div><b>${esc(d.title)}</b> <span class="muted">${esc(d.titleZh)}</span><small>${esc(C.topicLabel(d.topic).en)} · with a ${esc(d.partnerRole.toLowerCase())} 和${esc(d.partnerRoleZh)}</small></div>${lvl(d.level)}${r && r.count ? `<i class="ok">${ico("check")}</i>` : ""}</a>`; }).join("")}</div>${supportNote()}`;
}
function dialoguePlayer(slot, d, onFinish) {
  let t = 0, stop = null, heard = "", res = null, showHint = false, showAns = false, typed = false, scores = [];
  const host = document.createElement("div"); host.className = "card dlg-p"; slot.append(host);
  const draw = () => {
    if (t >= d.turns.length) {
      host.innerHTML = `<div class="bubble them"><small>${esc(d.partnerRole)} ${esc(d.partnerRoleZh)}</small><p class="en">${esc(d.closing)}</p><p class="zh">${esc(d.closingZh)}</p></div>
        <div class="fb ok">Dialogue complete! 對話完成！${scores.length ? ` Average ${Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)}%` : ""}</div>
        <div class="acts end"><button class="btn" data-a="finish">${ico("check")}Done 完成</button></div>`;
      speak(d.closing, S.settings.rate);
      return;
    }
    const turn = d.turns[t];
    host.innerHTML = `<div class="pc-top"><span class="tag">Turn ${t + 1} / ${d.turns.length}</span><span class="muted right">${esc(d.title)} ${esc(d.titleZh)}</span></div>
      <div class="bubble them"><small>${esc(d.partnerRole)} ${esc(d.partnerRoleZh)}</small><p class="en">${esc(turn.partner)}</p><p class="zh">${esc(turn.partnerZh)}</p><button class="btn soft sm" data-a="replay">${ico("spk")}Again 再聽</button></div>
      <div class="bubble me"><small>You 你</small>
        ${stop ? `<p class="heard">${esc(heard || "Listening… 正在聽")}</p>` : res ? `<p class="en">${res.words.map((w) => w.ok ? esc(w.raw) : `<mark>${esc(w.raw)}</mark>`).join(" ")}</p><p class="muted">You said 你說：${esc(heard)}</p>` : `<p class="muted">Answer out loud. 用說的回答。</p>`}
        ${showHint && !showAns ? `<p class="hint">Hint 提示：${esc(turn.suggested.split(" ").slice(0, 3).join(" "))} …</p>` : ""}
        ${showAns ? `<p class="en">${esc(turn.suggested)}</p><p class="zh">${esc(turn.suggestedZh)}</p>` : ""}
        ${typed ? `<textarea id="typ" rows="2" placeholder="Type your answer 打字回答"></textarea>` : ""}
      </div>
      ${res ? `<div class="fb ${res.score >= 70 ? "ok" : res.score >= 45 ? "mid" : "no"}"><b>${Math.round(res.score)}%</b> ${esc(encourage(res.score)[0])} <span>${esc(encourage(res.score)[1])}</span></div>` : ""}
      <div class="acts">
        ${recogOk ? `<button class="btn g ${stop ? "live" : ""}" data-a="speak">${ico("mic")}${stop ? "Stop 停" : res ? "Try again 再說一次" : "Speak 開口回答"}</button>` : ""}
        ${typed ? `<button class="btn g" data-a="check">Check 送出</button>` : `<button class="btn soft" data-a="type">Type 打字</button>`}
        <button class="btn soft" data-a="hint">Hint 提示</button>
        <button class="btn soft" data-a="ans">${ico("spk")}Model 範例</button>
      </div>
      <div class="acts end"><button class="btn" data-a="next">Next 下一句 ›</button></div>`;
  };
  const sayTurn = () => { const turn = d.turns[t]; if (turn) speak(turn.partner, S.settings.rate); };
  const judge = (txt) => { heard = txt; res = matchWords(d.turns[t].suggested, txt); scores.push(res.score); };
  draw(); sayTurn();
  host.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const a = b.dataset.a;
    if (a === "replay") sayTurn();
    if (a === "speak") {
      if (stop) { stop(); return; }
      stopSpeak(); heard = ""; res = null;
      stop = startRecognition((x) => { heard = x; const p = $(".heard", host); if (p) p.textContent = x; }, (x, err) => { stop = null; if (x) judge(x); else if (err === "not-allowed") toast("請允許麥克風 Allow the microphone"); else toast("沒有聽到聲音，再試一次 No speech heard"); draw(); });
      draw();
    }
    if (a === "type") { typed = true; draw(); $("#typ", host).focus(); }
    if (a === "check") { const v = $("#typ", host).value.trim(); if (v) { judge(v); typed = false; draw(); } }
    if (a === "hint") { showHint = true; draw(); }
    if (a === "ans") { showAns = true; draw(); speak(d.turns[t].suggested, S.settings.rate); }
    if (a === "next") { if (stop) stop(); t++; heard = ""; res = null; showHint = showAns = typed = false; draw(); sayTurn(); }
    if (a === "finish") { stopSpeak(); const avg = scores.length ? scores.reduce((x, y) => x + y, 0) / scores.length : null; markPracticed(d.id, "dialogue", d.topic, avg); onFinish(); }
  });
}

// ---------- 課室英語 ----------
let classState = { cat: "greetings", idx: 0 };
function viewClass() {
  const cs = classState;
  const cats = [...C.CLASSROOM_CATEGORIES, ...(allCustom("classroom").length ? [{ id: "mine", en: "Mine", zh: "我的" }] : [])];
  const pool = cs.cat === "mine" ? allCustom("classroom").map((c) => byId(c.id)) : C.CLASSROOM_PHRASES.filter((p) => p.category === cs.cat);
  if (cs.idx >= pool.length) cs.idx = 0;
  const all = C.CLASSROOM_PHRASES.map((p) => p.id);
  app.innerHTML = `${head("Classroom English", "雙語課室英語", "home")}
    <div class="card mini"><span>Overall 全部 ${practicedCount(all)}/${all.length}</span>${bar((practicedCount(all) / all.length) * 100)}</div>
    <div class="chips">${cats.map((c) => { const ids = c.id === "mine" ? allCustom("classroom").map((x) => x.id) : C.CLASSROOM_PHRASES.filter((p) => p.category === c.id).map((p) => p.id); return `<button class="chip ${cs.cat === c.id ? "on" : ""}" data-cat="${esc(c.id)}">${esc(c.en)} ${esc(c.zh)} <small>${practicedCount(ids)}/${ids.length}</small></button>`; }).join("")}</div><div id="slot"></div>`;
  if (pool.length) {
    const p = pool[cs.idx];
    $("#slot").append(practiceCard({ ...p, kind: "classroom" }, { label: (cats.find((c) => c.id === cs.cat) || {}).en, counter: `${cs.idx + 1} / ${pool.length}`, prev: cs.idx > 0 ? () => { cs.idx--; viewClass(); } : null, doneLabel: "Practiced, next 練好了，下一句", onDone: (sc) => { markPracticed(p.id, p.custom ? "custom" : "classroom", p.category || "mine", sc); cs.idx = (cs.idx + 1) % pool.length; viewClass(); } }));
  }
  app.onclick = (e) => { const b = e.target.closest("[data-cat]"); if (b) { cs.cat = b.dataset.cat; cs.idx = 0; viewClass(); } };
}

// ---------- 複習 ----------
function viewReview() {
  const ids = dueItems();
  if (!ids.length) {
    const next = Object.values(S.items).filter((r) => r.due).map((r) => r.due).sort()[0];
    app.innerHTML = `${head("Review", "複習", "home")}<div class="card done"><p class="big-ok">${ico("check")}</p><h3>Nothing to review today.</h3><p>今天沒有到期的複習。${next ? `下一批在 ${esc(next.slice(5).replace("-", "/"))}。` : "練過的句子會在 1、3、7、14、30 天後回來。"}</p><div class="acts end"><a class="btn" href="#shadow">Shadowing 去跟讀</a></div></div>`;
    return;
  }
  let i = 0;
  const render = () => {
    if (i >= ids.length) { app.innerHTML = `${head("Review", "複習", "home")}<div class="card done"><p class="big-ok">${ico("check")}</p><h3>Review done!</h3><p>這一輪複習完成了，順的句子會隔更久再出現。</p><div class="acts end"><a class="btn" href="#home">Home 首頁</a></div></div>`; return; }
    app.innerHTML = `${head("Review", "複習", "home")}<p class="lead">${i + 1} / ${ids.length}</p><div id="slot"></div>`;
    $("#slot").append(reviewCard(ids[i], () => { i++; render(); }));
  };
  render();
}

// ---------- 單字卡 ----------
function viewWords() {
  const all = [...C.WORDS, ...allCustom("word").map((c) => byId(c.id))];
  const t = todayLocal();
  const due = all.filter((w) => S.items[w.id] && S.items[w.id].due && S.items[w.id].due <= t);
  const fresh = all.filter((w) => !(S.items[w.id] && S.items[w.id].box)).slice(0, 6);
  const queue = [...due, ...fresh];
  const known = all.filter((w) => S.items[w.id] && (S.items[w.id].box || 0) >= 3).length;
  let i = 0, flipped = false;
  const render = () => {
    app.innerHTML = `${head("Word cards", "單字卡", "home")}<div class="card mini"><span>Known 熟了 ${known}/${all.length}・due 到期 ${due.length}・new 新卡 ${fresh.length}</span>${bar((known / all.length) * 100)}</div><div id="slot"></div>`;
    const slot = $("#slot");
    if (i >= queue.length) { slot.innerHTML = `<div class="card done"><p class="big-ok">${ico("check")}</p><h3>${queue.length ? "Cards done!" : "No cards today."}</h3><p>${queue.length ? "這一輪單字卡完成了。" : "今天沒有要練的卡。"}想加自己的單字，到「自己加內容」。</p><div class="acts end"><a class="btn soft" href="#mine">Add words 加單字</a><a class="btn" href="#home">Home 首頁</a></div></div>`; return; }
    const w = queue[i];
    slot.innerHTML = `<button class="card flip ${flipped ? "on" : ""}" data-a="flip" aria-label="Flip card 翻卡"><small class="muted">${i + 1} / ${queue.length}${S.items[w.id] && S.items[w.id].box ? " · review 複習" : " · new 新卡"}</small><p class="zh big">${esc(w.zh)}</p>${flipped ? `<p class="en big">${esc(w.en)}</p><p class="en ex">${esc(w.ex || "")}</p>` : `<p class="muted">Say it in English, then tap to flip. 先說英文，再點卡片翻面。</p>`}</button>
      ${flipped ? `<div class="acts"><button class="btn g" data-a="say">${ico("spk")}Listen 聽</button></div><div class="acts end"><button class="btn soft" data-a="again">${ico("again")}Again 再練</button><button class="btn" data-a="ok">${ico("check")}Got it 記得</button></div>` : ""}`;
  };
  render();
  app.onclick = (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return; const w = queue[i];
    if (b.dataset.a === "flip") { flipped = !flipped; render(); if (flipped) speak(w.en, S.settings.rate); }
    if (b.dataset.a === "say") speak(w.en + ". " + (w.ex || ""), S.settings.rate);
    if (b.dataset.a === "again" || b.dataset.a === "ok") { reviewResult(w.id, b.dataset.a === "ok", "word", "words"); i++; flipped = false; render(); }
  };
}

// ---------- 聽力理解 ----------
function viewListen(param) {
  const p = param && C.LISTENING.find((x) => x.id === param);
  if (!p) {
    app.innerHTML = `${head("Listening", "聽力理解", "home")}<p class="lead">Listen without reading, then answer. 先只聽不看，再回答問題。</p>
      <div class="list">${C.LISTENING.map((l) => { const r = S.items[l.id]; return `<a class="row-card card" href="#listen/${esc(l.id)}"><div><b>${esc(l.title)}</b> <span class="muted">${esc(l.titleZh)}</span>${r && r.lastScore != null ? `<small>Last 上次 ${r.lastScore}%</small>` : ""}</div>${lvl(l.level)}${r && r.count ? `<i class="ok">${ico("check")}</i>` : ""}</a>`; }).join("")}</div>`;
    return;
  }
  let plays = 0, ans = {}, showText = false;
  const render = () => {
    const doneAll = Object.keys(ans).length === p.qs.length;
    const right = p.qs.filter((q, k) => ans[k] === q.a).length;
    app.innerHTML = `${head(p.title, p.titleZh, "listen")}
      <div class="card"><div class="acts"><button class="btn g" data-a="play">${ico("spk")}${plays ? "Play again 再聽一次" : "Play 播放"}</button><button class="btn soft" data-a="slow">${ico("slow")}Slow 慢速</button></div>
      <p class="muted">${plays ? `Played ${plays}× 已聽 ${plays} 次` : "Text is hidden. 文字先藏起來。"}</p>
      ${showText ? `<p class="en">${esc(p.text)}</p><p class="zh">${esc(p.zh)}</p>` : `<button class="link" data-a="text">Show text 看原文</button>`}</div>
      ${p.qs.map((q, k) => `<div class="card q"><p class="en"><b>${k + 1}.</b> ${esc(q.q)}</p><p class="zh">${esc(q.zh)}</p><div class="opts">${q.options.map((o, j) => `<button class="opt ${ans[k] != null ? (j === q.a ? "r" : ans[k] === j ? "w" : "") : ""}" data-q="${k}" data-o="${j}" ${ans[k] != null ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div></div>`).join("")}
      ${doneAll ? `<div class="fb ${right === p.qs.length ? "ok" : "mid"}"><b>${right}/${p.qs.length}</b> ${right === p.qs.length ? "Perfect listening! 全對，耳朵很好！" : "Good work. Listen once more with the text. 不錯，打開原文再聽一次。"}</div><div class="acts end"><a class="btn" href="#listen">${ico("check")}Done 完成</a></div>` : ""}`;
  };
  render();
  app.onclick = (e) => {
    const b = e.target.closest("[data-a],[data-q]"); if (!b) return;
    if (b.dataset.a === "play") { plays++; speak(p.text, S.settings.rate); render(); }
    if (b.dataset.a === "slow") { plays++; speak(p.text, 0.7); render(); }
    if (b.dataset.a === "text") { showText = true; render(); }
    if (b.dataset.q != null) {
      ans[+b.dataset.q] = +b.dataset.o;
      if (Object.keys(ans).length === p.qs.length) { const right = p.qs.filter((q, k) => ans[k] === q.a).length; markPracticed(p.id, "listen", "listening", (right / p.qs.length) * 100); showText = true; }
      render();
    }
  };
}

// ---------- 暖身＋B2 測驗 ----------
const RUBRIC = [
  ["Fluency", "流暢度", [["I spoke without long pauses.", "沒有長時間停頓"], ["I kept going even when I made mistakes.", "說錯也繼續說下去"], ["I spoke for most of the two minutes.", "大部分時間都在說話"]]],
  ["Vocabulary Range", "詞彙範圍", [["I used words about this topic.", "用了主題相關的詞彙"], ["I used linking words like however and for example.", "用了 however、for example 等連接詞"], ["I did not repeat the same words too much.", "沒有一直重複同樣的字"]]],
  ["Grammar Accuracy", "文法正確性", [["My verb tenses were mostly correct.", "動詞時態大致正確"], ["My sentences were complete.", "句子完整"], ["I used some longer sentences with because or although.", "用了 because、although 的長句"]]],
  ["Pronunciation", "發音", [["My words were clear and easy to understand.", "單字清楚、容易聽懂"], ["I stressed the important words.", "有強調重要的字"], ["My voice went up and down naturally.", "語調自然起伏"]]],
  ["Coherence", "連貫性", [["I answered the question directly.", "有直接回答問題"], ["My ideas were in a logical order.", "想法有邏輯順序"], ["I gave examples and a short conclusion.", "有舉例和簡短結論"]]],
];
let timer = null;
function clearTimer() { if (timer) { clearInterval(timer); timer = null; } }
function viewTest(param) {
  clearTimer();
  if (param) {
    const w = C.WARMUPS.find((x) => x.id === param); if (w) return warmupFlow(w);
    const t = C.TEST_TOPICS.find((x) => x.id === param); if (t) return testFlow(t);
  }
  app.innerHTML = `${head("Speaking test", "口說測驗", "home")}<p class="lead">Warm up first, then try the B2 question. 先做暖身題，再挑戰 B2 題。</p>
    <div class="list">${C.TEST_TOPICS.map((t) => { const w = C.WARMUPS.find((x) => x.testId === t.id); const rw = S.items[w.id], rt = S.items[t.id]; return `<div class="card trow"><div><b>${esc(t.title)}</b> <span class="muted">${esc(t.titleZh)}</span></div>
      <div class="acts"><a class="btn soft sm" href="#test/${esc(w.id)}">Warm-up 暖身${rw && rw.count ? " " + ico("check") : ""}</a><a class="btn sm" href="#test/${esc(t.id)}">B2 test 測驗${rt && rt.lastScore != null ? ` ${rt.lastScore}%` : ""}</a></div></div>`; }).join("")}</div>${supportNote()}`;
}
function countdown(sec, el, onEnd) {
  clearTimer(); let left = sec; const fmt = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  const tick = () => { const n = $(el); if (n) n.textContent = fmt(left); if (left <= 0) { clearTimer(); onEnd(); } left--; };
  tick(); timer = setInterval(tick, 1000);
}
function warmupFlow(w) {
  let phase = "ready", recd = null, blob = null;
  const render = () => {
    app.innerHTML = `${head("Warm-up · " + w.title, "暖身・" + w.titleZh, "test")}
      <div class="card"><p class="en big">${esc(w.prompt)}</p><p class="zh">${esc(w.promptZh)}</p><button class="btn soft sm" data-a="say">${ico("spk")}Listen</button></div>
      <div class="card"><h3>Sentence frames <span>句型骨架</span></h3><ol class="frames">${w.steps.map(([en, zh]) => `<li><span class="en">${esc(en)}</span><small>${esc(zh)}</small></li>`).join("")}</ol></div>
      <div class="card center">${phase === "speak" ? `<p class="timer" id="tm">1:00</p><p>Speaking… 用上面四句說說看</p><button class="btn danger" data-a="stop">${ico("stop")}Finish 說完了</button>` : phase === "done" ? `${blob ? `<button class="btn soft" data-a="mine">${ico("play")}My answer 聽我的回答</button>` : ""}<p class="muted">Compare with the model. 對照範例。</p>` : `<button class="btn" data-a="go">${ico("mic")}Speak for 1 minute 說一分鐘</button>`}</div>
      ${phase === "done" ? `<div class="card"><h3>Model answer <span>範例</span></h3><p class="en">${esc(w.model)}</p><button class="btn soft sm" data-a="model">${ico("spk")}Listen</button></div><div class="acts end"><a class="btn soft" href="#test/${esc(w.testId)}">Try B2 試 B2 題 ›</a><button class="btn" data-a="done">${ico("check")}Done 完成</button></div>` : ""}`;
    if (phase === "speak") countdown(60, "#tm", finish);
  };
  const finish = async () => { clearTimer(); if (recd) { blob = await recd.stop(); recd = null; } phase = "done"; render(); };
  render();
  app.onclick = async (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
    if (a === "say") speak(w.prompt, S.settings.rate);
    if (a === "go") { stopSpeak(); try { recd = await startRecording(); } catch (err) { recd = null; } phase = "speak"; render(); }
    if (a === "stop") finish();
    if (a === "mine" && blob) playBlob(blob);
    if (a === "model") speak(w.model, S.settings.rate);
    if (a === "done") { markPracticed(w.id, "warmup", w.testId.replace("test-", "")); location.hash = "test"; }
  };
}
function testFlow(t) {
  let phase = "intro", recd = null, blob = null; const checked = new Set();
  const render = () => {
    const top = `<div class="card"><p class="en big">${esc(t.prompt)}</p><p class="zh">${esc(t.promptZh)}</p><button class="btn soft sm" data-a="say">${ico("spk")}Listen</button></div>`;
    if (phase === "intro") app.innerHTML = `${head(t.title + " · B2", t.titleZh + "・B2 測驗", "test")}${top}<div class="card"><p>1 minute to prepare, 2 minutes to speak. 準備 1 分鐘，說 2 分鐘。</p><div class="acts end"><button class="btn" data-a="prep">Start 開始</button></div></div>`;
    if (phase === "prep") { app.innerHTML = `${head("Prepare", "準備", "test")}${top}<div class="card center"><p class="timer" id="tm">1:00</p><button class="btn" data-a="speak">${ico("mic")}Ready, speak now 準備好了</button></div><div class="card"><h3>Follow-ups <span>可以延伸</span></h3><ul>${t.followUps.map((f) => `<li class="en">${esc(f)}</li>`).join("")}</ul><h3>Useful phrases <span>實用句型</span></h3><ul>${t.usefulPhrases.map((f) => `<li class="en">${esc(f)}</li>`).join("")}</ul></div>`; countdown(60, "#tm", startSpeak); }
    if (phase === "speak") { app.innerHTML = `${head("Speak", "開口說", "test")}${top}<div class="card center"><p class="timer rec" id="tm">2:00</p><p>${recd ? "Recording… 錄音中" : "Speak now. 開始說。"}</p><button class="btn danger" data-a="stop">${ico("stop")}Finish 說完了</button></div>`; countdown(120, "#tm", endSpeak); }
    if (phase === "check") {
      const pct = Math.round((checked.size / 15) * 100);
      app.innerHTML = `${head("Self-check", "自我檢核", "test")}
        ${blob ? `<div class="card center"><button class="btn g" data-a="mine">${ico("play")}Listen to my answer 聽我的回答</button></div>` : ""}
        <div class="card"><p class="muted">Tick what you did. 勾選你做到的。</p>${RUBRIC.map(([en, zh, cs], ri) => `<fieldset><legend>${esc(en)} <span>${esc(zh)}</span></legend>${cs.map(([c, cz], ci) => `<label class="ck"><input type="checkbox" data-k="${ri}-${ci}" ${checked.has(ri + "-" + ci) ? "checked" : ""}><span><span class="en">${esc(c)}</span><small>${esc(cz)}</small></span></label>`).join("")}</fieldset>`).join("")}
        <p class="score">Score 分數 <b>${pct}%</b></p></div>
        <div class="card"><h3>Model answer <span>範例答案</span></h3><p class="en">${esc(t.modelAnswer)}</p><p class="zh">${esc(t.modelSummaryZh)}</p><button class="btn soft sm" data-a="model">${ico("spk")}Listen</button></div>
        <div class="acts end"><button class="btn soft" data-a="redo">${ico("again")}Try again 再試</button><button class="btn" data-a="save">${ico("check")}Save score 存分數</button></div>`;
    }
  };
  const startSpeak = async () => { clearTimer(); stopSpeak(); try { recd = await startRecording(); } catch (e) { recd = null; } phase = "speak"; render(); };
  const endSpeak = async () => { clearTimer(); if (recd) { blob = await recd.stop(); recd = null; } phase = "check"; render(); };
  render();
  app.onclick = (e) => {
    const b = e.target.closest("[data-a]");
    if (!b) { const c = e.target.closest("[data-k]"); if (c) { c.checked ? checked.add(c.dataset.k) : checked.delete(c.dataset.k); const s = $(".score b"); if (s) s.textContent = Math.round((checked.size / 15) * 100) + "%"; } return; }
    const a = b.dataset.a;
    if (a === "say") speak(t.prompt, S.settings.rate);
    if (a === "prep") { phase = "prep"; render(); }
    if (a === "speak") startSpeak();
    if (a === "stop") endSpeak();
    if (a === "mine" && blob) playBlob(blob);
    if (a === "model") speak(t.modelAnswer, S.settings.rate);
    if (a === "redo") { phase = "intro"; checked.clear(); blob = null; render(); }
    if (a === "save") { markPracticed(t.id, "test", t.id.replace("test-", ""), (checked.size / 15) * 100); toast("分數存好了 Score saved"); location.hash = "test"; }
  };
}

// ---------- 申請影片 ----------
function viewIntro(param) {
  const lines = introLines();
  const filled = lines.filter((l) => !l.blank).length;
  if (param === "prompter") return prompter(lines);
  if (param === "edit") return introEdit(lines);
  const sub = param && param.startsWith("line-") ? +param.slice(5) : null;
  if (sub != null && lines[sub]) {
    const l = lines[sub];
    app.innerHTML = head(`Line ${sub + 1}`, `第 ${sub + 1} 句`, "intro") + `<div id="slot"></div>`;
    $("#slot").append(practiceCard({ id: l.id, en: l.en, zh: l.zh, kind: "intro" }, { label: l.tip + " " + l.tipZh, counter: `${sub + 1} / 10`, prev: sub > 0 ? () => { location.hash = "intro/line-" + (sub - 1); } : null, doneLabel: sub < 9 ? "Practiced, next 練好了，下一句" : "Practiced 練好了", onDone: (sc) => { markPracticed(l.id, "intro", "intro", sc); location.hash = sub < 9 ? "intro/line-" + (sub + 1) : "intro"; } }));
    return;
  }
  const ck = S.checklist || {};
  app.innerHTML = `${head("My application video", "我的申請影片", "home")}
    ${filled < 10 ? `<div class="note">${filled ? `You've filled ${filled} of 10 lines. 已填 ${filled}／10 句。` : "This public page only has a blank template. 公開版只放空白範本。"} 按「貼上我的稿」貼一次，或在「進度」頁匯入備份檔，你的稿只存在這支手機。</div>` : ""}
    <div class="acts"><a class="btn" href="#intro/line-0">${ico("mic")}Practice line by line 逐句練</a><a class="btn g" href="#intro/prompter">${ico("play")}Teleprompter 提詞機彩排</a><a class="btn soft" href="#intro/edit">Paste my script 貼上我的稿</a></div>
    <ol class="script card">${lines.map((l, i) => `<li class="${l.blank ? "blank" : ""}"><a href="#intro/line-${i}"><span class="en">${esc(l.en)}</span><small>${esc(l.zh)}</small></a>${S.items[l.id] && S.items[l.id].count ? `<i class="ok">${ico("check")}</i>` : ""}</li>`).join("")}</ol>
    <div class="card"><h3>Rehearsal checklist <span>彩排檢查</span></h3>${C.INTRO_CHECKLIST.map((c) => `<label class="ck"><input type="checkbox" data-ck="${esc(c.id)}" ${ck[c.id] ? "checked" : ""}><span><b>${esc(c.en)} ${esc(c.zh)}</b><small>${esc(c.detail)} ${esc(c.detailZh)}</small></span></label>`).join("")}
    <div class="acts end"><button class="btn" data-a="full">${ico("check")}I did a full run 完整彩排一次</button></div>${S.items["intro-full"] && S.items["intro-full"].count ? `<p class="muted right">Full runs 完整彩排 ${S.items["intro-full"].count} 次</p>` : ""}</div>`;
  app.onclick = (e) => {
    const c = e.target.closest("[data-ck]"); if (c) { S.checklist[c.dataset.ck] = c.checked; save(); return; }
    const b = e.target.closest("[data-a]"); if (b && b.dataset.a === "full") { markPracticed("intro-full", "intro", "intro"); toast("太好了，又完整彩排一次！ Great run!"); viewIntro(); }
  };
}
function introEdit(lines) {
  app.innerHTML = `${head("Paste my script", "貼上我的稿", "intro")}
    <div class="card"><p>One line per sentence, English first. Add Chinese after a <b>|</b> if you like. 一行一句，英文在前，要附中文就用「|」隔開。最多 10 句。</p>
    <textarea id="scr" rows="12">${esc(S.intro ? S.intro.map((l) => l.en + (l.zh ? " | " + l.zh : "")).join("\n") : "")}</textarea>
    <p class="muted">Saved only on this phone. 只存在這支手機，不會上傳。</p>
    <div class="acts end">${S.intro ? `<button class="btn soft danger-t" data-a="clear">Use the blank template 換回空白範本</button>` : ""}<button class="btn" data-a="save">Save 儲存</button></div></div>`;
  app.onclick = async (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    if (b.dataset.a === "save") {
      const ls = $("#scr").value.split(/\n/).map((x) => x.trim()).filter(Boolean).slice(0, 10).map((x) => { const [en, zh] = x.split(/\s*[|｜\t]\s*/); return { en: en || "", zh: zh || "" }; });
      if (!ls.length) { toast("還沒有貼上句子 Nothing to save"); return; }
      S.intro = ls; save(); toast("稿子存好了 Script saved"); location.hash = "intro";
    }
    if (b.dataset.a === "clear" && await ask("Use the blank template?", "換回空白範本，手機裡的稿會刪掉（練習紀錄保留）。", "Clear 換回")) { S.intro = null; save(); location.hash = "intro"; }
  };
}
function prompter(lines) {
  let speed = 1, size = 30, running = false, recd = null, blob = null, raf = 0, last = 0;
  app.innerHTML = `${head("Teleprompter", "提詞機", "intro")}
    <div class="card pctl"><label>Speed 速度 <input type="range" id="spd" min="0.4" max="2.4" step="0.2" value="1"></label><label>Size 字級 <input type="range" id="fs" min="22" max="44" step="2" value="30"></label></div>
    <div class="prompt" id="pr"><div id="prt" style="font-size:30px">${lines.map((l) => `<p>${esc(l.en)}</p>`).join("")}<p class="muted">— end 結束 —</p></div></div>
    <div class="acts"><button class="btn" data-a="go">${ico("play")}Start 開始</button>${micOk ? `<button class="btn g" data-a="rec">${ico("mic")}Start + record 開始並錄音</button>` : ""}<button class="btn soft" data-a="top">${ico("again")}Top 回到開頭</button></div><div id="out"></div>`;
  const pr = $("#pr");
  const step = (ts) => { if (!running) return; if (last) pr.scrollTop += (ts - last) * 0.03 * speed; last = ts; if (pr.scrollTop + pr.clientHeight >= pr.scrollHeight - 2) { stopAll(); return; } raf = requestAnimationFrame(step); };
  const stopAll = async () => { running = false; cancelAnimationFrame(raf); last = 0; if (recd) { blob = await recd.stop(); recd = null; $("#out").innerHTML = `<div class="card center"><button class="btn g" data-a="play">${ico("play")}Play rehearsal 播放彩排</button><a class="btn soft" id="dl" download="rehearsal-${todayLocal()}.webm">Download 下載</a></div>`; $("#dl").href = URL.createObjectURL(blob); } $("[data-a=go]").innerHTML = ico("play") + "Start 開始"; };
  $("#spd").oninput = (e) => (speed = +e.target.value);
  $("#fs").oninput = (e) => { size = +e.target.value; $("#prt").style.fontSize = size + "px"; };
  app.onclick = async (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
    if (a === "go") { if (running) { stopAll(); return; } running = true; b.innerHTML = ico("pause") + "Pause 暫停"; raf = requestAnimationFrame(step); }
    if (a === "rec") { if (running) return; try { recd = await startRecording(); } catch (err) { toast("沒辦法錄音 Microphone unavailable"); return; } pr.scrollTop = 0; running = true; $("[data-a=go]").innerHTML = ico("pause") + "Stop 停止"; raf = requestAnimationFrame(step); }
    if (a === "top") { pr.scrollTop = 0; }
    if (a === "play" && blob) playBlob(blob);
  };
}

// ---------- 開車模式 ----------
const drive = { drill: "repeat", topic: "all", level: "all", rate: 0.9, gap: "normal", answer: 8, twice: false, dark: true };
Object.assign(drive, S.settings.drive || {});
function gapFor(text, rate, size) { const est = Math.max(2, text.split(/\s+/).length / (2.4 * rate)); return size === "short" ? Math.max(5, Math.round(est * 1.1)) : size === "long" ? Math.max(9, Math.round(est * 2.3)) : Math.max(6, Math.round(est * 1.6)); }
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function driveItems() {
  const d = drive;
  if (d.drill === "repeat") {
    const pool = [...C.SENTENCES, ...allCustom("sentence").map((c) => byId(c.id))].filter((s) => (d.topic === "all" || s.topic === d.topic) && (d.level === "all" || s.level === d.level));
    return shuffle(pool).slice(0, 20).map((s) => ({ id: s.id, kind: s.custom ? "custom" : "sentence", topic: s.topic, prompt: s.en, display: s.en, displayZh: s.zh, gap: gapFor(s.en, d.rate, d.gap) }));
  }
  if (d.drill === "review") {
    const ids = dueItems().filter((id) => byId(id).kind !== "word");
    const pool = ids.length ? ids.map(byId) : shuffle(Object.keys(S.items).map(byId).filter((x) => x && x.kind !== "word")).slice(0, 15);
    return pool.slice(0, 20).map((s) => ({ id: s.id, kind: "review", topic: s.topic, prompt: s.en, display: s.en, displayZh: s.zh, gap: gapFor(s.en, d.rate, d.gap) }));
  }
  if (d.drill === "answer") return shuffle(C.DIALOGUES.flatMap((dl) => dl.turns.map((t) => ({ dl, t })))).slice(0, 12).map(({ dl, t }) => ({ id: dl.id, kind: "dialogue", topic: dl.topic, prompt: t.partner, display: t.partner, displayZh: t.partnerZh, model: t.suggested, gap: d.answer }));
  if (d.drill === "classroom") return shuffle([...C.CLASSROOM_PHRASES, ...allCustom("classroom").map((c) => byId(c.id))]).slice(0, 20).map((p) => ({ id: p.id, kind: p.custom ? "custom" : "classroom", topic: p.category || "mine", promptZh: p.zh, display: p.zh, displayZh: "用英文怎麼說？", model: p.en, gap: gapFor(p.en, d.rate, d.gap) + 2 }));
  if (d.drill === "words") return shuffle([...C.WORDS, ...allCustom("word").map((c) => byId(c.id))]).slice(0, 20).map((w) => ({ id: w.id, kind: "word", topic: "words", promptZh: w.zh, display: w.zh, displayZh: "用英文怎麼說？", model: w.en + ". " + (w.ex || ""), gap: 5 }));
  return shuffle(C.TEST_TOPICS).map((t) => ({ id: t.id, kind: "test", topic: t.id.replace("test-", ""), prompt: "Your topic is " + t.title + ". " + t.prompt, display: t.prompt, displayZh: t.promptZh, model: t.modelAnswer, think: 30, gap: 90 }));
}
const DRILLS = [
  ["repeat", "Repeat after me", "跟讀句子", "聽一句，跟著說一句"],
  ["review", "Review", "到期複習", "今天該複習的句子"],
  ["answer", "Listen & answer", "聽問題回答", "聽問題、回答、再聽範例"],
  ["classroom", "Classroom English", "課室英語", "聽中文，說英文"],
  ["words", "Word cards", "單字", "聽中文，說英文單字"],
  ["b2", "B2 topic", "B2 主題口說", "想 30 秒，說 90 秒"],
];
function viewDrive() {
  const d = drive;
  const opt = (k, v, label) => `<button class="chip ${d[k] === v ? "on" : ""}" data-k="${k}" data-v="${esc(String(v))}">${esc(label)}</button>`;
  app.innerHTML = `${head("Driving mode", "開車模式", "home")}
    <div class="note">Set it up before you drive. Once it starts, you don't need to look or tap. 出發前設定好，開始後全程免手免看。</div>
    <h3 class="sh">1. Drill 練什麼</h3><div class="drills">${DRILLS.map(([id, en, zh, sub]) => `<button class="card drill ${d.drill === id ? "on" : ""}" data-k="drill" data-v="${id}"><b>${esc(en)}</b><span>${esc(zh)}</span><small>${esc(sub)}</small></button>`).join("")}</div>
    ${d.drill === "repeat" ? `<h3 class="sh">2. Topic & level 主題與程度</h3><div class="chips">${opt("topic", "all", "All 全部")}${C.TOPICS.map((t) => opt("topic", t.id, t.en + " " + t.zh)).join("")}${allCustom("sentence").length ? opt("topic", "mine", "Mine 我的") : ""}</div><div class="chips sm">${opt("level", "all", "All 全部")}${opt("level", "A2", "A2")}${opt("level", "B1", "B1")}</div>` : ""}
    <h3 class="sh">${d.drill === "repeat" ? 3 : 2}. Voice & pauses 語速與間隔</h3>
    <div class="chips">${opt("rate", 0.8, "Slow 慢 0.8")}${opt("rate", 0.9, "Easy 稍慢 0.9")}${opt("rate", 1, "Normal 正常 1.0")}</div>
    ${d.drill === "answer" ? `<div class="chips sm">${opt("answer", 6, "Answer 6s")}${opt("answer", 8, "Answer 8s 回答 8 秒")}${opt("answer", 12, "Answer 12s")}</div>` : d.drill !== "b2" ? `<div class="chips sm">${opt("gap", "short", "Short gap 短")}${opt("gap", "normal", "Normal gap 中")}${opt("gap", "long", "Long gap 長")}</div>` : ""}
    <div class="chips sm">${d.drill === "repeat" || d.drill === "review" ? `<button class="chip ${d.twice ? "on" : ""}" data-t="twice">Repeat each twice 每句說兩次</button>` : ""}<button class="chip ${d.dark ? "on" : ""}" data-t="dark">Black screen 全黑畫面</button></div>
    <button class="btn big-go" data-a="start">${ico("play")}Start driving practice 開始</button>
    <p class="muted">The screen stays on (black) so the voice won't stop. Headphone and steering-wheel buttons can pause, skip, and go back. 螢幕會保持亮著的全黑畫面，語音才不會被手機停掉；藍牙耳機和方向盤按鍵可以暫停、下一句、上一句。</p>
    ${supportNote()}`;
  app.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.k) { const v = b.dataset.v; drive[b.dataset.k] = isNaN(+v) || b.dataset.k === "topic" ? v : +v; S.settings.drive = { ...drive }; save(); viewDrive(); }
    if (b.dataset.t) { drive[b.dataset.t] = !drive[b.dataset.t]; S.settings.drive = { ...drive }; save(); viewDrive(); }
    if (b.dataset.a === "start") drivePlayer();
  };
}
// 靜音音軌：讓藍牙／方向盤按鍵（Media Session）有東西可以控制
let silent = null;
function silentAudio() {
  if (silent) return silent;
  const rate = 8000, n = rate * 2, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
  silent = new Audio(URL.createObjectURL(new Blob([buf], { type: "audio/wav" }))); silent.loop = true; silent.volume = 0.01;
  return silent;
}
let actx = null;
function chime(high) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain(); o.type = "sine"; o.frequency.value = high ? 880 : 660;
    g.gain.setValueAtTime(0.0001, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.25, actx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.35);
    o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.4);
  } catch (e) {}
}
async function drivePlayer() {
  const items = driveItems();
  if (!items.length) { toast("這個條件沒有可以練的句子 Nothing to practise with these settings"); return; }
  let i = 0, paused = false, token = 0, phase = "", wake = null, sec = 0, ended = false, done = 0;
  const d = drive;
  document.body.classList.add("driving"); if (d.dark) document.body.classList.add("dark");
  try { if (navigator.wakeLock) wake = await navigator.wakeLock.request("screen"); } catch (e) {}
  const reWake = async () => { if (document.visibilityState === "visible" && !ended && navigator.wakeLock) { try { wake = await navigator.wakeLock.request("screen"); } catch (e) {} } };
  document.addEventListener("visibilitychange", reWake);
  const s = silentAudio(); s.play().catch(() => {});
  const ms = navigator.mediaSession;
  app.innerHTML = `<div class="drv"><p class="drv-n" id="dn"></p><p class="drv-ph" id="dp"></p><p class="drv-en" id="de"></p><p class="drv-zh" id="dz"></p><p class="drv-t" id="dt"></p>
    <div class="drv-btns"><button data-a="prev" aria-label="Previous 上一句">${ICON.again}</button><button data-a="pause" class="main" aria-label="Pause 暫停">${ICON.pause}</button><button data-a="next" aria-label="Next 下一句">${ICON.next}</button></div>
    <button class="drv-stop" data-a="stop">Stop 結束</button></div>`;
  const show = () => {
    const it = items[i]; if (!it) return;
    $("#dn").textContent = `${i + 1} / ${items.length}`;
    $("#dp").textContent = paused ? "Paused 已暫停" : phase;
    $("#de").textContent = it.display; $("#dz").textContent = it.displayZh;
    $("#dt").textContent = sec > 0 && !paused ? sec : "";
    const pb = $("[data-a=pause]"); if (pb) pb.innerHTML = paused ? ICON.play : ICON.pause;
    if (ms) { try { ms.metadata = new MediaMetadata({ title: it.display.slice(0, 60), artist: "英文口說練習 " + (i + 1) + "/" + items.length }); ms.playbackState = paused ? "paused" : "playing"; } catch (e) {} }
  };
  const say = (text, lang, rate) => new Promise((res) => { speak(text, rate || d.rate, res, lang); });
  const wait = (secs, my) => new Promise((res) => { sec = secs; show(); const iv = setInterval(() => { if (my !== token) { clearInterval(iv); res(false); return; } if (paused) return; sec--; show(); if (sec <= 0) { clearInterval(iv); res(true); } }, 1000); });
  const run = async () => {
    const my = ++token; const it = items[i];
    if (!it) { finish(); return; }
    const alive = () => my === token && !paused && !ended;
    sec = 0; phase = "Listen 聽"; show(); chime(true); await new Promise((r) => setTimeout(r, 450)); if (!alive()) return;
    if (it.promptZh) { await say(it.promptZh, "zh-TW", 1); if (!alive()) return; }
    if (it.prompt) { await say(it.prompt); if (!alive()) return; }
    if (it.think) { phase = "Think 想一想"; if (!(await wait(it.think, my)) || !alive()) return; }
    const reps = d.twice && (it.kind === "sentence" || it.kind === "review" || it.kind === "custom") ? 2 : 1;
    for (let k = 0; k < reps; k++) {
      phase = it.model ? "Your turn 換你說" : k ? "Once more 再說一次" : "Repeat 跟著說"; chime(false);
      if (!(await wait(it.gap, my)) || !alive()) return;
      if (k + 1 < reps) { await say(it.prompt); if (!alive()) return; }
    }
    if (it.model) { phase = "Model 範例"; sec = 0; show(); await say(it.model); if (!alive()) return; }
    if (it.kind === "review") reviewResult(it.id, true, byId(it.id).kind, it.topic); else markPracticed(it.id, it.kind, it.topic);
    done++; i++; await new Promise((r) => setTimeout(r, 700)); if (!alive()) return;
    run();
  };
  const finish = () => {
    ended = true; token++; stopSpeak(); s.pause(); try { wake && wake.release(); } catch (e) {}
    document.removeEventListener("visibilitychange", reWake);
    document.body.classList.remove("driving", "dark");
    if (ms) { ["play", "pause", "nexttrack", "previoustrack"].forEach((a) => { try { ms.setActionHandler(a, null); } catch (e) {} }); }
    app.innerHTML = `${head("Driving mode", "開車模式", "home")}<div class="card done"><p class="big-ok">${ico("check")}</p><h3>Nice drive, Jasmine!</h3><p>這一趟練了 ${done} 題。</p><div class="acts end"><button class="btn soft" data-a="again">${ico("again")}Again 再一輪</button><a class="btn" href="#home">Home 首頁</a></div></div>`;
    app.onclick = (e) => { const b = e.target.closest("[data-a=again]"); if (b) drivePlayer(); };
  };
  const ctl = { pause: () => { paused = !paused; if (paused) { token++; stopSpeak(); show(); } else { run(); } }, next: () => { token++; stopSpeak(); paused = false; i = Math.min(i + 1, items.length); run(); }, prev: () => { token++; stopSpeak(); paused = false; i = Math.max(0, i - 1); run(); } };
  if (ms) { try { ms.setActionHandler("play", () => { if (paused) ctl.pause(); }); ms.setActionHandler("pause", () => { if (!paused) ctl.pause(); }); ms.setActionHandler("nexttrack", ctl.next); ms.setActionHandler("previoustrack", ctl.prev); } catch (e) {} }
  app.onclick = (e) => { const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a; if (a === "stop") finish(); else ctl[a] && ctl[a](); };
  drivePlayer.stop = finish;
  run();
}

// ---------- 自己加內容 ----------
function viewMine() {
  let kind = viewMine.kind || "sentence";
  app.innerHTML = `${head("Add my own", "自己加內容", "home")}
    <div class="card"><p>Paste one item per line: English first, then Chinese after <b>|</b> or a Tab (copying two columns from Excel works). 一行一筆，英文在前，中文用「|」隔開；從 Excel 複製兩欄貼上也可以。</p>
      <div class="seg2">${[["sentence", "Sentences 句子"], ["classroom", "Classroom 課室英語"], ["word", "Words 單字"]].map(([k, l]) => `<button class="${kind === k ? "on" : ""}" data-kind="${k}">${l}</button>`).join("")}</div>
      <textarea id="add" rows="6" placeholder="${kind === "word" ? "rehearsal | 彩排 | We have a rehearsal on Friday." : "Let's take a deep breath before we sing. | 唱歌前我們先深呼吸。"}"></textarea>
      ${kind === "word" ? `<p class="muted">Words can have a third part: an example sentence. 單字可以加第三段例句。</p>` : ""}
      <div class="acts end"><button class="btn" data-a="add">Add 加進去</button></div></div>
    <div class="card"><h3>My items <span>我加的（${S.custom.length}）</span></h3>${S.custom.length ? `<ul class="mylist">${S.custom.map((c) => `<li><span><span class="en">${esc(c.en)}</span><small>${esc(c.zh)}・${esc(kindName(c.kind === "sentence" ? "custom" : c.kind))}</small></span><button class="link danger-t" data-del="${esc(c.id)}">Delete 刪除</button></li>`).join("")}</ul>` : `<p class="muted">Nothing yet. 還沒有。加好的句子會出現在跟讀「我的」、開車模式和複習裡。</p>`}</div>`;
  app.onclick = async (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.kind) { viewMine.kind = b.dataset.kind; viewMine(); }
    if (b.dataset.a === "add") {
      const lines = $("#add").value.split(/\n/).map((x) => x.trim()).filter(Boolean);
      let n = 0; const stamp = Date.now().toString(36);
      lines.forEach((ln, k) => { const [en, zh, ex] = ln.split(/\s*[|｜\t]\s*/); if (!en || !/[a-z]/i.test(en)) return; S.custom.push({ id: `my-${stamp}-${k + 1}`, kind, en, zh: zh || "", ex: ex || "", level: "" }); n++; });
      if (!n) { toast("沒有找到英文句子 No English lines found"); return; }
      save(); buildIndex(); toast(`加了 ${n} 筆 Added ${n}`); viewMine();
    }
    if (b.dataset.del && await ask("Delete this item?", "刪掉這一筆，它的練習紀錄也會刪掉。", "Delete 刪除", true)) { S.custom = S.custom.filter((c) => c.id !== b.dataset.del); delete S.items[b.dataset.del]; save(); buildIndex(); viewMine(); }
  };
}

// ---------- 進度與備份 ----------
function viewProgress() {
  const t = todayLocal(), st = streak();
  const days = Array.from({ length: 7 }, (_, k) => addDays(t, k - 6)), mx = Math.max(1, ...days.map((x) => S.days[x] || 0));
  const total = Object.values(S.items).reduce((a, r) => a + (r.count || 0), 0);
  const hard = Object.entries(S.missed).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const wd = ["日", "一", "二", "三", "四", "五", "六"];
  app.innerHTML = `${head("Progress", "我的進度", "home")}
    <div class="stats"><div class="card"><b>${st}</b><span>Streak 連續天數</span></div><div class="card"><b>${total}</b><span>Practices 練習次數</span></div><div class="card"><b>${dueItems().length}</b><span>Due today 今天到期</span></div></div>
    <div class="card"><h3>Last 7 days <span>近七天</span></h3><div class="week">${days.map((x) => { const v = S.days[x] || 0; const dt = new Date(x + "T12:00"); return `<div><i style="height:${(v / mx) * 100}%" class="${v ? "" : "zero"}"></i><b>${v || ""}</b><small>${wd[dt.getDay()]}</small></div>`; }).join("")}</div></div>
    ${pathCard()}
    <div class="card"><h3>By topic <span>各主題句子</span></h3>${C.TOPICS.map((tp) => { const ids = C.SENTENCES.filter((s) => s.topic === tp.id).map((s) => s.id); return `<div class="trow2"><span>${esc(tp.en)} <small class="muted">${esc(tp.zh)}</small></span>${bar((practicedCount(ids) / ids.length) * 100)}<small>${practicedCount(ids)}/${ids.length}</small></div>`; }).join("")}</div>
    <div class="card"><h3>Words to work on <span>常卡住的字</span></h3>${hard.length ? `<p class="muted">From “Check 說說看”. Tap to hear slowly. 點一下慢速聽。</p><div class="chips">${hard.map(([w, n]) => `<button class="chip" data-w="${esc(w)}">${esc(w)} <small>×${n}</small></button>`).join("")}</div>` : `<p class="muted">用跟讀的「Check 說說看」練過之後，沒說到的字會列在這裡。</p>`}</div>
    <div class="card"><h3>Backup <span>備份</span></h3><p>Progress lives on this phone. Export a backup file now and then; import it on a new phone. 進度存在這支手機，偶爾匯出備份檔，換手機時匯入就能接著練。錄音不在備份檔裡。</p>
      <div class="acts"><button class="btn" data-a="exp">Export 匯出備份檔</button><label class="btn soft">Import 匯入備份檔<input type="file" id="imp" accept=".json,application/json" hidden></label></div>
      <p class="muted">Voice 語速 <span class="chips sm inline">${[0.8, 0.9, 1].map((r) => `<button class="chip ${S.settings.rate === r ? "on" : ""}" data-rate="${r}">${r}</button>`).join("")}</span></p></div>
    <div class="acts end"><button class="btn soft danger-t" data-a="reset">Reset all progress 全部重來</button></div>`;
  app.onclick = async (e) => {
    const w = e.target.closest("[data-w]"); if (w) { speak(w.dataset.w, 0.6); return; }
    const b = e.target.closest("[data-a],[data-rate]"); if (!b) return;
    if (b.dataset.rate) { S.settings.rate = +b.dataset.rate; save(); viewProgress(); speak("This is my speaking speed.", S.settings.rate); }
    if (b.dataset.a === "exp") {
      const blob = new Blob([JSON.stringify({ app: "english-speaking-practice", exported: new Date().toISOString(), data: S }, null, 1)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `英文口說備份-${t}.json`; document.body.append(a); a.click(); a.remove();
      S.lastBackup = t; save(); toast("備份檔下載了 Backup downloaded");
    }
    if (b.dataset.a === "reset" && await ask("Reset all progress?", "所有練習紀錄、連續天數都會清空（自己加的內容和自介稿保留）。建議先匯出備份。", "Reset 清空", true)) { S.items = {}; S.days = {}; S.missed = {}; S.checklist = {}; save(); clearTakes(); toast("已清空 Progress cleared"); viewProgress(); }
  };
  $("#imp").onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const j = JSON.parse(await f.text()); const d = j.data || j;
      if (j.kind === "intro-script" && Array.isArray(d.intro)) {
        if (!(await ask("Import my intro script?", "把檔案裡的申請影片自介稿放進這支手機，其他進度不變。", "Import 匯入"))) return;
        S.intro = d.intro.slice(0, 10).map((l) => ({ en: String(l.en || ""), zh: String(l.zh || "") })); save(); toast("自介稿匯入完成 Script imported"); location.hash = "intro"; return;
      }
      if (!d || typeof d !== "object" || !("items" in d || "intro" in d || "custom" in d)) throw new Error("bad");
      if (!(await ask("Import this backup?", "會用備份檔的內容取代這支手機現在的進度。", "Import 匯入"))) return;
      const nb = blank();
      S = { ...nb, ...d, settings: { ...nb.settings, ...(d.settings || {}) }, items: d.items || {}, days: d.days || {}, custom: Array.isArray(d.custom) ? d.custom : [], missed: d.missed || {}, checklist: d.checklist || {} };
      save(); buildIndex(); toast("匯入完成 Backup imported"); viewProgress();
    } catch (err) { toast("這不是英文口說的備份檔 Not a backup file"); }
  };
}

// ---------- 更多 ----------
function viewMore() {
  const items = [["review", "Review", "複習"], ["listen", "Listening", "聽力理解"], ["words", "Word cards", "單字卡"], ["class", "Classroom English", "雙語課室英語"], ["test", "Speaking test", "暖身與 B2 測驗"], ["intro", "My application video", "申請影片"], ["mine", "Add my own", "自己加內容"], ["progress", "Progress & backup", "進度與備份"]];
  app.innerHTML = `${head("More", "更多", "")}<div class="list">${items.map(([h, en, zh]) => `<a class="row-card card" href="#${h}"><div><b>${esc(en)}</b> <span class="muted">${esc(zh)}</span></div><span class="go">›</span></a>`).join("")}</div>`;
}

// ---------- 路由 ----------
const ROUTES = { home: viewHome, daily: viewDaily, shadow: viewShadow, talk: viewTalk, class: viewClass, review: viewReview, words: viewWords, listen: viewListen, test: viewTest, intro: viewIntro, drive: viewDrive, mine: viewMine, progress: viewProgress, more: viewMore };
const NAV = { home: "home", daily: "home", shadow: "shadow", talk: "talk", drive: "drive" };
function route() {
  if (document.body.classList.contains("driving") && drivePlayer.stop) drivePlayer.stop();
  stopSpeak(); clearTimer(); app.onclick = null;
  const [name, param] = (location.hash.slice(1) || "home").split("/");
  const fn = ROUTES[name] || viewHome;
  fn(param);
  const tab = NAV[name] || "more";
  $$("#nav a").forEach((a) => a.classList.toggle("on", a.dataset.tab === tab));
  scrollTo(0, 0);
}
addEventListener("hashchange", route);
buildIndex();
route();
// 很久沒備份時提醒一次
if (Object.keys(S.items).length > 20 && (!S.lastBackup || S.lastBackup < addDays(todayLocal(), -30))) setTimeout(() => toast("記得偶爾到「進度」匯出備份檔 Remember to export a backup"), 1500);
})();
