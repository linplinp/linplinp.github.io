/* ============================================================
   INTERVAL 運動計時器 — app.js (黑白極簡排程儀表板)
   修正：倒數計時不會自動更新的問題
   新增：開始前倒數時間（可自訂）
   零外部框架、零建置工具
   ============================================================ */

const DEFAULT_ACTIONS = [
  { id: "a1", name: "深蹲", part: "腿", target: "LEG", pose: "stand", posture: "stand", exerciseSec: 40, restSec: 15, note: "", svgId: "squat", tip: "膝蓋朝腳尖，重心放腳跟", refUrl: "", refTime: 0 },
  { id: "a2", name: "平板支撐", part: "核心", target: "CORE", pose: "prone", posture: "prone", exerciseSec: 30, restSec: 15, note: "", svgId: "plank", tip: "身體成一直線，核心收緊", refUrl: "", refTime: 0 },
  { id: "a3", name: "波比跳", part: "全身", target: "FULL", pose: "stand", posture: "stand", exerciseSec: 40, restSec: 20, note: "", svgId: "", tip: "落地輕柔，節奏穩定", refUrl: "", refTime: 0 }
];

const PHASE_PREP = "PREP";
const PHASE_EXERCISE = "EXERCISE";
const PHASE_REST = "REST";
const PHASE_BUFFER = "BUFFER";
const PHASE_COMPLETED = "COMPLETED";
const STATE_IDLE = "IDLE";
const STATE_ACTIVE = "ACTIVE";
const STATE_PAUSED = "PAUSED";
const BUFFER_SEC = 6;

const POSTURE_SVGS = {
  stand: `
<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="60" cy="22" r="8" fill="none" stroke="currentColor" stroke-width="3"/>
  <line x1="60" y1="30" x2="60" y2="68" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="60" y1="42" x2="40" y2="58" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="60" y1="42" x2="80" y2="58" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="60" y1="68" x2="48" y2="98" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="60" y1="68" x2="72" y2="98" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
</svg>`,
  lie: `
<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="28" cy="60" r="7" fill="none" stroke="currentColor" stroke-width="3"/>
  <line x1="35" y1="62" x2="78" y2="62" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="78" y1="62" x2="98" y2="72" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="50" y1="62" x2="42" y2="78" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="70" y1="62" x2="74" y2="80" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="20" y1="84" x2="100" y2="84" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
</svg>`,
  prone: `
<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="28" cy="52" r="7" fill="none" stroke="currentColor" stroke-width="3"/>
  <line x1="35" y1="55" x2="78" y2="58" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="45" y1="56" x2="38" y2="78" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="70" y1="58" x2="84" y2="78" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="38" y1="78" x2="84" y2="78" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  <line x1="78" y1="58" x2="96" y2="66" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
</svg>`,
  kneel: `
<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="58" cy="26" r="8" fill="none" stroke="currentColor" stroke-width="3"/>
  <line x1="58" y1="34" x2="58" y2="66" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="58" y1="44" x2="42" y2="58" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="58" y1="44" x2="74" y2="58" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="58" y1="66" x2="50" y2="86" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="50" y1="86" x2="72" y2="86" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="58" y1="66" x2="72" y2="86" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="40" y1="92" x2="82" y2="92" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
</svg>`,
  sit: `
<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="52" cy="28" r="8" fill="none" stroke="currentColor" stroke-width="3"/>
  <line x1="52" y1="36" x2="52" y2="66" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="52" y1="46" x2="72" y2="56" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="52" y1="66" x2="78" y2="66" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="78" y1="66" x2="88" y2="90" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="52" y1="66" x2="44" y2="90" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="38" y1="90" x2="94" y2="90" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
</svg>`
};

const PRESET_SVGS = {
  squat: `
<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="58" cy="26" r="8" fill="none" stroke="currentColor" stroke-width="3"/>
  <line x1="58" y1="34" x2="54" y2="60" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="56" y1="44" x2="74" y2="54" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="56" y1="44" x2="40" y2="54" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="54" y1="60" x2="72" y2="72" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="72" y1="72" x2="68" y2="96" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="54" y1="60" x2="44" y2="78" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="44" y1="78" x2="46" y2="96" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
</svg>`,
  pushup: `
<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="28" cy="52" r="7" fill="none" stroke="currentColor" stroke-width="3"/>
  <line x1="35" y1="56" x2="78" y2="64" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="45" y1="58" x2="38" y2="82" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="72" y1="63" x2="88" y2="82" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="30" y1="82" x2="96" y2="82" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
</svg>`,
  crunch: `
<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="34" cy="58" r="7" fill="none" stroke="currentColor" stroke-width="3"/>
  <line x1="40" y1="62" x2="66" y2="70" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="66" y1="70" x2="84" y2="58" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="84" y1="58" x2="94" y2="78" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="50" y1="64" x2="46" y2="48" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="20" y1="84" x2="100" y2="84" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
</svg>`,
  lunge: `
<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="60" cy="24" r="8" fill="none" stroke="currentColor" stroke-width="3"/>
  <line x1="60" y1="32" x2="58" y2="62" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="59" y1="42" x2="44" y2="56" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="59" y1="42" x2="76" y2="56" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="58" y1="62" x2="42" y2="76" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="42" y1="76" x2="42" y2="96" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="58" y1="62" x2="76" y2="80" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="76" y1="80" x2="90" y2="96" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
</svg>`,
  plank: `
<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="30" cy="54" r="7" fill="none" stroke="currentColor" stroke-width="3"/>
  <line x1="37" y1="56" x2="82" y2="62" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="46" y1="58" x2="40" y2="82" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="82" y1="62" x2="96" y2="78" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <line x1="34" y1="82" x2="100" y2="82" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
</svg>`
};

const SETTINGS_KEY = "hiit_settings";
const defaultSettings = { volume: 50, lang: "zh-TW", theme: "light" };
let settings = loadSettings();

const I18N = {
  "zh-TW": {
    appTitle: "INTERVAL ｜ 運動計時器",
    settings: "設定",
    tabPlan: "計畫",
    tabTimer: "計時",
    tabHistory: "紀錄",
    tabCalendar: "月曆",
    planTitle: "訓練課表",
    prepLabel: "開始前倒數(秒)",
    add: "+ 新增",
    start: "開始",
    pause: "暫停",
    resume: "繼續",
    plus10: "+10s",
    skip: "跳過",
    backPlan: "返回課表",
    ready: "準備中",
    prepPhase: "準備開始",
    exercise: "運動中",
    rest: "休息中",
    buffer: "姿勢切換緩衝",
    done: "訓練完成",
    coming: "即將開始",
    first: "第一個：",
    next: "下一個：",
    last: "最後一組",
    preparePose: "準備 ",
    historyTitle: "訓練紀錄",
    noRecord: "尚無訓練紀錄",
    lastTime: "最後一次：",
    exportJson: "匯出 JSON",
    importJson: "匯入 JSON",
    clearAll: "清除全部",
    noRecordShort: "無記錄",
    editAction: "編輯動作",
    name: "動作名稱",
    part: "部位",
    pose: "姿勢",
    exerciseSec: "動作秒數",
    restSec: "休息秒數",
    note: "提示備註",
    cancel: "取消",
    save: "儲存",
    settingsTitle: "設定",
    volume: "提示音音量",
    language: "語言",
    darkMode: "黑色模式",
    reportError: "回報錯誤",
    reportHint: "透過電子郵件回報問題",
    report: "回報",
    close: "關閉",
    addAction: "新增動作",
    noAction: "尚無動作",
    clickAdd: "點擊「+ 新增」加入",
    confirmLeave: "離開會中斷目前訓練，確定返回嗎？",
    confirmClear: "確定清除全部訓練紀錄？此動作無法復原。",
    importOk: "匯入成功",
    importFail: "匯入失敗：檔案格式不正確",
    workoutDone: "訓練完成！總時長 ",
    today: "今天",
    yesterday: "昨天",
    daysAgo: " 天前",
    stand: "站姿",
    lie: "躺姿",
    prone: "趴姿",
    kneel: "跪姿",
    sit: "坐姿",
    viewDemo: "查看示範",
    tip: "口訣",
    target: "部位",
    posture: "姿勢",
    refUrl: "YouTube 連結",
    refTime: "起始秒數",
    svgId: "動作圖示",
    nextLabel: "下一個",
    noTip: "", 
    posterMove: "MOVE",
    partLeg: "腿",
    partCore: "核心",
    partUpper: "上肢",
    partFull: "全身",
    notePlaceholder: "選填"
  },
  en: {
    appTitle: "INTERVAL ｜ Exercise Timer",
    settings: "Settings",
    tabPlan: "Plan",
    tabTimer: "Timer",
    tabHistory: "History",
    tabCalendar: "Calendar",
    planTitle: "Workout Plan",
    prepLabel: "Prep Countdown (sec)",
    add: "+ Add",
    start: "Start",
    pause: "Pause",
    resume: "Resume",
    plus10: "+10s",
    skip: "Skip",
    backPlan: "Back to Plan",
    ready: "Ready",
    prepPhase: "Get Ready",
    exercise: "Exercise",
    rest: "Rest",
    buffer: "Pose Change Buffer",
    done: "Completed",
    coming: "Starting Soon",
    first: "First: ",
    next: "Next: ",
    last: "Last Set",
    preparePose: "Prepare ",
    historyTitle: "History",
    noRecord: "No records yet",
    lastTime: "Last: ",
    exportJson: "Export JSON",
    importJson: "Import JSON",
    clearAll: "Clear All",
    noRecordShort: "No Record",
    editAction: "Edit Action",
    name: "Name",
    part: "Part",
    pose: "Pose",
    exerciseSec: "Work (sec)",
    restSec: "Rest (sec)",
    note: "Note",
    cancel: "Cancel",
    save: "Save",
    settingsTitle: "Settings",
    volume: "Beep Volume",
    language: "Language",
    darkMode: "Dark Mode",
    reportError: "Report Error",
    reportHint: "Report an issue via email",
    report: "Report",
    close: "Close",
    addAction: "Add Action",
    noAction: "No actions",
    clickAdd: "Tap \"+ Add\" to create one",
    confirmLeave: "Leave and stop current workout?",
    confirmClear: "Clear all records? This cannot be undone.",
    importOk: "Import successful",
    importFail: "Import failed: invalid file format",
    workoutDone: "Workout complete! Total time ",
    today: "Today",
    yesterday: "Yesterday",
    daysAgo: " days ago",
    stand: "Stand",
    lie: "Lie",
    prone: "Prone",
    kneel: "Kneel",
    sit: "Sit",
    viewDemo: "View Demo",
    tip: "Tip",
    target: "Target",
    posture: "Posture",
    refUrl: "YouTube URL",
    refTime: "Start (sec)",
    svgId: "SVG ID",
    nextLabel: "Next",
    noTip: "",
    posterMove: "MOVE",
    partLeg: "Legs",
    partCore: "Core",
    partUpper: "Upper",
    partFull: "Full Body",
    notePlaceholder: "Optional"
  }
};

function t(key) {
  const lang = I18N[settings.lang] ? settings.lang : "zh-TW";
  return (I18N[lang] && I18N[lang][key]) || I18N["zh-TW"][key] || key;
}
function loadSettings() {
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    return { ...defaultSettings, ...(raw || {}) };
  } catch {
    return { ...defaultSettings };
  }
}
function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
function applyTheme() {
  document.documentElement.setAttribute("data-theme", settings.theme === "dark" ? "dark" : "light");
}
function applyLanguage() {
  document.documentElement.lang = settings.lang === "en" ? "en" : "zh-TW";
  const setText = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
  setText("app-title", t("appTitle"));
  const btnSettings = document.getElementById("btn-settings");
  if (btnSettings) {
    btnSettings.setAttribute("aria-label", t("settings"));
    btnSettings.setAttribute("title", t("settings"));
  }
  setText("tab-plan", t("tabPlan"));
  setText("tab-timer", t("tabTimer"));
  setText("tab-history", t("tabHistory"));
  setText("tab-calendar", t("tabCalendar"));
  setText("plan-title", t("planTitle"));
  setText("lbl-prep", t("prepLabel"));
  setText("btn-add-action", t("add"));
  setText("btn-start", t("start"));
  setText("btn-pause", appState === STATE_PAUSED ? t("resume") : t("pause"));
  setText("btn-plus10", t("plus10"));
  setText("btn-skip", t("skip"));
  setText("btn-back-to-plan", t("backPlan"));
  setText("history-title", t("historyTitle"));
  setText("btn-export-json", t("exportJson"));
  setText("btn-import-json", t("importJson"));
  setText("btn-clear-history", t("clearAll"));
  setText("btn-back-to-plan-history", t("backPlan"));
  setText("btn-back-to-plan-cal", t("backPlan"));
  setText("dlg-action-title", t("editAction"));
  setText("lbl-name", t("name"));
  setText("lbl-part", t("part"));
  setText("lbl-pose", t("pose"));
  setText("lbl-exercise-sec", t("exerciseSec"));
  setText("lbl-rest-sec", t("restSec"));
  setText("lbl-note", t("note"));
  setText("btn-dlg-cancel", t("cancel"));
  setText("btn-dlg-save", t("save"));
  setText("settings-title", t("settingsTitle"));
  setText("lbl-volume", t("volume"));
  setText("lbl-language", t("language"));
  setText("lbl-darkmode", t("darkMode"));
  setText("lbl-report", t("reportError"));
  setText("report-hint", t("reportHint"));
  setText("btn-report-error", t("report"));
  setText("btn-settings-close", t("close"));

  const note = document.getElementById("edit-note");
  if (note) note.placeholder = t("notePlaceholder");

  // update select options labels
  const partSel = document.getElementById("edit-part");
  if (partSel) {
    const opts = partSel.options;
    if (opts[0]) { opts[0].text = t("partLeg"); opts[0].value = "腿"; }
    if (opts[1]) { opts[1].text = t("partCore"); opts[1].value = "核心"; }
    if (opts[2]) { opts[2].text = t("partUpper"); opts[2].value = "上肢"; }
    if (opts[3]) { opts[3].text = t("partFull"); opts[3].value = "全身"; }
  }
  const poseSel = document.getElementById("edit-pose");
  if (poseSel) {
    if (poseSel.options[0]) { poseSel.options[0].text = t("stand"); poseSel.options[0].value = "stand"; }
    if (poseSel.options[1]) { poseSel.options[1].text = t("lie"); poseSel.options[1].value = "lie"; }
    if (poseSel.options[2]) { poseSel.options[2].text = t("prone"); poseSel.options[2].value = "prone"; }
    if (poseSel.options[3]) { poseSel.options[3].text = t("kneel"); poseSel.options[3].value = "kneel"; }
    if (poseSel.options[4]) { poseSel.options[4].text = t("sit"); poseSel.options[4].value = "sit"; }
  }
  const setTextEl = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
  setTextEl('lbl-target', t('target'));
  setTextEl('lbl-tip', t('tip'));
  setTextEl('lbl-refurl', t('refUrl'));
  setTextEl('lbl-reftime', t('refTime'));
  setTextEl('lbl-svgid', t('svgId'));
  setTextEl('btn-demo', t('viewDemo'));
  // refresh dynamic areas
  renderPlan();
  renderHistory();
  renderTimer();
  // refresh empty state label
  const emptyP = els.calEmpty?.querySelector("p");
  if (emptyP) emptyP.textContent = t("noRecordShort");

  // weekdays
  const weekDays = settings.lang === "en"
    ? ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]
    : ["日","一","二","三","四","五","六"];
  document.querySelectorAll(".cal-week div").forEach((el, i) => { el.textContent = weekDays[i] || el.textContent; });
  // refresh calendar title if visible
  const nums = els.calMonthTitle?.textContent.match(/\d+/g);
  if (nums && nums.length >= 2) {
    const y = parseInt(nums[0], 10);
    const m = parseInt(nums[1], 10) - 1;
    if (!Number.isNaN(y) && !Number.isNaN(m)) renderCalendar(y, m);
  }
}

const viewEls = {
  plan: document.getElementById("view-plan"),
  timer: document.getElementById("view-timer"),
  history: document.getElementById("view-history"),
  calendar: document.getElementById("view-calendar")
};

const els = {
  planList: document.getElementById("plan-list"),
  btnAdd: document.getElementById("btn-add-action"),
  btnStart: document.getElementById("btn-start"),
  prepSeconds: document.getElementById("prep-seconds"),
  timerPhase: document.getElementById("timer-phase"),
  timerBig: document.getElementById("timer-big"),
  timerAction: document.getElementById("timer-action"),
  timerNext: document.getElementById("timer-next"),
  timerNextPosture: document.getElementById("timer-next-posture"),
  guidePosture: document.getElementById("guide-posture"),
  guideTarget: document.getElementById("guide-target"),
  guideVisual: document.getElementById("guide-visual"),
  guideTip: document.getElementById("guide-tip"),
  btnDemo: document.getElementById("btn-demo"),
  progressBar: document.getElementById("progress-bar"),
  btnPause: document.getElementById("btn-pause"),
  btnPlus10: document.getElementById("btn-plus10"),
  btnSkip: document.getElementById("btn-skip"),
  btnBackPlan: document.getElementById("btn-back-to-plan"),
  btnBackPlanHistory: document.getElementById("btn-back-to-plan-history"),
  btnBackPlanCal: document.getElementById("btn-back-to-plan-cal"),
  lastWorkout: document.getElementById("last-workout"),
  historyList: document.getElementById("history-list"),
  btnExport: document.getElementById("btn-export-json"),
  btnImport: document.getElementById("btn-import-json"),
  fileImport: document.getElementById("file-import"),
  btnClear: document.getElementById("btn-clear-history"),
  dlgAction: document.getElementById("dlg-action"),
  editName: document.getElementById("edit-name"),
  editPart: document.getElementById("edit-part"),
  editPose: document.getElementById("edit-pose"),
  editExerciseSec: document.getElementById("edit-exerciseSec"),
  editRestSec: document.getElementById("edit-restSec"),
  editNote: document.getElementById("edit-note"),
  editTip: document.getElementById("edit-tip"),
  editSvgId: document.getElementById("edit-svgId"),
  editRefUrl: document.getElementById("edit-refUrl"),
  editRefTime: document.getElementById("edit-refTime"),
  btnDlgCancel: document.getElementById("btn-dlg-cancel"),
  tabs: document.querySelectorAll(".tab"),
  calMonthTitle: document.getElementById("cal-month-title"),
  calGrid: document.getElementById("cal-grid"),
  calPrev: document.getElementById("cal-prev"),
  calNext: document.getElementById("cal-next"),
  calEmpty: document.getElementById("cal-empty")
};

let actions = JSON.parse(localStorage.getItem("hiit_actions")) || [...DEFAULT_ACTIONS];
let history = JSON.parse(localStorage.getItem("hiit_history")) || [];

let currentIndex = 0;
let phase = PHASE_EXERCISE;
let appState = STATE_IDLE;
let endTime = 0;
let remaining = 0;
let totalDuration = 0;
let timerInterval = null;
let editActionId = null;
let calendarFilterDate = null;

let audioCtx = null;

// ---------- 音效 ----------
function ensureAudio() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
  } catch (e) {
    console.warn("Audio init failed:", e);
  }
}
function beep(type = "tick") {
  try {
    ensureAudio();
    if (!audioCtx) return;
    const vol = Math.max(0, Math.min(1, (settings.volume ?? 50) / 100));
    if (vol === 0) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    if (type === "tick") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.12 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === "switch") {
      osc.type = "square";
      osc.frequency.setValueAtTime(660, now);
      gain.gain.setValueAtTime(0.15 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "complete") {
      [440, 554, 659].forEach((f, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.connect(g);
        g.connect(audioCtx.destination);
        o.type = "sine";
        o.frequency.setValueAtTime(f, now + i * 0.12);
        g.gain.setValueAtTime(0.15 * vol, now + i * 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.25);
        o.start(now + i * 0.12);
        o.stop(now + i * 0.12 + 0.4);
      });
    } else if (type === "buffer") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      gain.gain.setValueAtTime(0.18 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    }
  } catch (e) {
    console.warn("Audio beep failed:", e);
  }
}

// ---------- 工具 ----------
function fmtSec(s) {
  s = Math.max(0, Math.floor(s));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}
function poseLabel(p) {
  const map = { stand: t("stand"), lie: t("lie"), prone: t("prone"), kneel: t("kneel"), sit: t("sit") };
  return map[p] || p || '';
}
function getPosture(a) {
  return (a && (a.posture || a.pose)) || 'stand';
}
function getTarget(a) {
  return (a && (a.target || a.part)) || 'MOVE';
}
function getTip(a) {
  return (a && a.tip) || '';
}
function getRefUrl(a) {
  if (!a) return '';
  const url = (a.refUrl || '').trim();
  if (!url) return '';
  const t = Number(a.refTime || 0);
  if (!t) return url;
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtube.com') || u.hostname.includes('youtu.be')) {
      u.searchParams.set('t', String(Math.floor(t)));
      return u.toString();
    }
  } catch (e) {}
  return url;
}
function renderVisualGuide(exercise) {
  if (!exercise) return '';
  if (exercise.svgId && PRESET_SVGS[exercise.svgId]) {
    return PRESET_SVGS[exercise.svgId];
  }
  const posture = getPosture(exercise);
  if (posture && POSTURE_SVGS[posture]) {
    return POSTURE_SVGS[posture];
  }
  const target = escapeHtml(getTarget(exercise) || 'MOVE');
  const name = escapeHtml(exercise.name || '');
  return `<div class="poster-fallback">
    <span class="target-tag">${target}</span>
    <div class="fallback-title">${name}</div>
  </div>`;
}
function escapeHtml(str) {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}
function totalPlanDuration() {
  let sum = 0;
  for (let i = 0; i < actions.length; i++) {
    sum += actions[i].exerciseSec + actions[i].restSec;
    if (i < actions.length - 1 && getPosture(actions[i]) !== getPosture(actions[i + 1])) sum += BUFFER_SEC;
  }
  return sum;
}
function saveActions() {
  localStorage.setItem("hiit_actions", JSON.stringify(actions));
}
function saveHistory() {
  localStorage.setItem("hiit_history", JSON.stringify(history));
  renderHistory();
}
function addDaysAgo(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return t("today");
  if (diffDays === 1) return t("yesterday");
  return `${diffDays}${t("daysAgo")}`;
}

// ---------- 渲染：計畫 ----------
function renderPlan() {
  els.planList.innerHTML = "";
  if (actions.length === 0) {
    els.planList.innerHTML =
      `<div class="plan-item"><div class="name">${escapeHtml(t("noAction"))}</div><div class="meta">${escapeHtml(t("clickAdd"))}</div></div>`;
  }
  actions.forEach((a, i) => {
    const div = document.createElement("div");
    div.className = "plan-item";
    div.innerHTML = `
      <div>
        <div class="name">${escapeHtml(a.name)}</div>
        <div class="meta">${escapeHtml(a.part)} · ${poseLabel(a.pose)} · ${t("exercise")}: ${fmtSec(a.exerciseSec)} / ${t("rest")}: ${fmtSec(a.restSec)}${a.note ? " · " + escapeHtml(a.note) : ""}</div>
      </div>
      <div style="font-size:1.2rem;color:var(--muted);">⋮</div>
    `;
    div.addEventListener("click", () => openEditDialog(i));
    els.planList.appendChild(div);
  });
}

// ---------- 渲染：紀錄 ----------
function renderHistory() {
  const displayList = calendarFilterDate
    ? history.filter(h => h.date === calendarFilterDate)
    : history.slice().reverse();

  if (history.length === 0) {
    els.lastWorkout.innerHTML = `<div class="label">${escapeHtml(t("noRecord"))}</div><div class="value">—</div>`;
  } else {
    const last = history[history.length - 1];
    els.lastWorkout.innerHTML = `<div class="label">${escapeHtml(t("lastTime"))}${addDaysAgo(last.date)}</div><div class="value">${escapeHtml(last.part)} · ${fmtSec(last.totalDuration)}</div>`;
  }

  els.historyList.innerHTML = "";
  if (displayList.length === 0) {
    els.historyList.innerHTML = `<div class="empty-state"><p>${escapeHtml(t("noRecordShort"))}</p></div>`;
    return;
  }
  displayList.forEach(h => {
    const div = document.createElement("div");
    div.className = "history-item";
    div.innerHTML = `
      <div class="meta"><div class="title">${escapeHtml(h.part)} ${escapeHtml(t("tabHistory"))}</div><div class="sub">${h.date} · ${h.actions.length}</div></div>
      <div class="duration">${fmtSec(h.totalDuration)}</div>
    `;
    els.historyList.appendChild(div);
  });
}

// ---------- 渲染：月曆 ----------
function renderCalendar(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();
  const today = new Date();
  const recordDates = new Set(history.map(h => h.date));

  els.calMonthTitle.textContent = settings.lang === "en"
    ? `${year} / ${month + 1}`
    : `${year}年 ${month + 1}月`;
  els.calGrid.innerHTML = "";

  for (let i = firstDay - 1; i >= 0; i--) {
    const cell = document.createElement("div");
    cell.className = "cal-day empty";
    cell.textContent = prevDays - i;
    els.calGrid.appendChild(cell);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const cell = document.createElement("div");
    cell.className = "cal-day";
    cell.textContent = d;
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    if (d === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
      cell.classList.add("today");
    }
    if (recordDates.has(dateStr)) cell.classList.add("has-record");
    cell.dataset.date = dateStr;
    cell.addEventListener("click", () => onCalDayClick(dateStr));
    els.calGrid.appendChild(cell);
  }
  const totalCells = 42;
  const filled = firstDay + daysInMonth;
  for (let d = 1; d <= totalCells - filled; d++) {
    const cell = document.createElement("div");
    cell.className = "cal-day empty";
    cell.textContent = d;
    els.calGrid.appendChild(cell);
  }
}

function onCalDayClick(dateStr) {
  const hasRecord = history.some(h => h.date === dateStr);
  if (hasRecord) {
    calendarFilterDate = dateStr;
    showView("history");
  } else {
    els.calEmpty.classList.remove("hidden");
    setTimeout(() => els.calEmpty.classList.add("hidden"), 1500);
  }
}

// ---------- 視圖切換 ----------
function showView(name) {
  Object.values(viewEls).forEach(v => v.classList.remove("active"));
  viewEls[name].classList.add("active");
  els.tabs.forEach(t => {
    t.classList.toggle("active", t.dataset.view === name);
  });
  document.body.classList.toggle("timer-active", name === "timer");
  if (name === "history") renderHistory();
  if (name === "calendar") {
    const now = new Date();
    renderCalendar(now.getFullYear(), now.getMonth());
  }
}

// ---------- 計時器核心 ----------
function startTimer(index) {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  currentIndex = index;
  totalDuration = totalPlanDuration();
  const prep = Math.max(0, parseInt(els.prepSeconds?.value || "0", 10) || 0);
  localStorage.setItem("hiit_prep_seconds", String(prep));
  if (prep > 0) {
    enterPhase(index, PHASE_PREP, prep);
  } else {
    enterPhase(index, PHASE_EXERCISE);
  }
  showView("timer");
  renderTimer();
  timerInterval = setInterval(tick, 200);
  // 立即執行一次，避免等待首個 interval
  tick();
}

function enterPhase(index, nextPhase, customSec) {
  phase = nextPhase;
  let durationSec = 0;
  if (phase === PHASE_PREP) durationSec = customSec ?? 5;
  else if (phase === PHASE_EXERCISE) durationSec = actions[index].exerciseSec;
  else if (phase === PHASE_REST) durationSec = actions[index].restSec;
  else if (phase === PHASE_BUFFER) durationSec = BUFFER_SEC;
  remaining = durationSec;
  endTime = Date.now() + durationSec * 1000;
  appState = STATE_ACTIVE;
  updatePhaseUI();
  if (phase === PHASE_BUFFER) beep("buffer");
  else if (phase === PHASE_PREP) beep("switch");
  else beep("tick");
}

function advance() {
  const cur = actions[currentIndex];
  if (phase === PHASE_PREP) {
    enterPhase(currentIndex, PHASE_EXERCISE);
    return;
  }
  if (phase === PHASE_EXERCISE) {
    if (currentIndex + 1 < actions.length) {
      if (getPosture(cur) !== getPosture(actions[currentIndex + 1])) {
        enterPhase(currentIndex, PHASE_BUFFER);
      } else {
        enterPhase(currentIndex, PHASE_REST);
      }
    } else {
      finishWorkout();
    }
  } else if (phase === PHASE_BUFFER) {
    currentIndex += 1;
    enterPhase(currentIndex, PHASE_EXERCISE);
  } else if (phase === PHASE_REST) {
    currentIndex += 1;
    if (currentIndex >= actions.length) finishWorkout();
    else enterPhase(currentIndex, PHASE_EXERCISE);
  }
}

function finishWorkout() {
  appState = STATE_IDLE;
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  phase = PHASE_COMPLETED;
  remaining = 0;
  updatePhaseUI();
  renderTimer();
  beep("complete");
  const parts = [...new Set(actions.map(a => a.part))].join("、");
  const record = {
    id: Date.now().toString(),
    date: new Date().toISOString().slice(0, 10),
    part: parts,
    totalDuration: totalDuration,
    actions: actions.map(a => ({
      name: a.name,
      part: a.part,
      pose: getPosture(a),
      posture: getPosture(a),
      exerciseSec: a.exerciseSec,
      restSec: a.restSec
    }))
  };
  history.push(record);
  saveHistory();
  setTimeout(() => {
    alert(`${t("workoutDone")}${fmtSec(totalDuration)}`);
    showView("history");
  }, 300);
}

function updatePhaseUI() {
  if (phase === PHASE_PREP) {
    els.timerPhase.textContent = t("prepPhase");
  } else if (phase === PHASE_EXERCISE) {
    els.timerPhase.textContent = t("exercise");
  } else if (phase === PHASE_REST) {
    els.timerPhase.textContent = t("rest");
  } else if (phase === PHASE_BUFFER) {
    els.timerPhase.textContent = t("buffer");
  } else if (phase === PHASE_COMPLETED) {
    els.timerPhase.textContent = t("done");
  }
  els.timerPhase.style.color = "var(--text)";
  els.timerBig.style.color = "var(--text)";
}

function renderTimer() {
  const cur = actions[currentIndex] || { name: "—", exerciseSec: 0, restSec: 0, pose: "stand" };
  const next = actions[currentIndex + 1];
  updatePhaseUI();
  els.timerBig.textContent = fmtSec(remaining);

  // 左側顯示：緩衝時顯示下一個動作
  const guideAction = (phase === PHASE_BUFFER && next) ? next : cur;
  const posture = getPosture(guideAction);
  const target = getTarget(guideAction);

  if (els.guidePosture) els.guidePosture.textContent = poseLabel(posture);
  if (els.guideTarget) els.guideTarget.textContent = String(target || "MOVE").toUpperCase();
  if (els.guideVisual) els.guideVisual.innerHTML = renderVisualGuide(guideAction);
  if (els.guideTip) {
    const tip = getTip(guideAction);
    els.guideTip.textContent = tip || "";
    els.guideTip.style.display = tip ? "block" : "none";
  }
  if (els.btnDemo) {
    const url = getRefUrl(guideAction);
    if (url) {
      els.btnDemo.classList.remove("hidden");
      els.btnDemo.dataset.url = url;
    } else {
      els.btnDemo.classList.add("hidden");
      els.btnDemo.dataset.url = "";
    }
  }

  if (phase === PHASE_PREP) {
    els.timerAction.textContent = t("coming");
    els.timerNext.textContent = cur ? `${t("first")}${cur.name}` : "";
  } else if (phase === PHASE_BUFFER) {
    els.timerAction.textContent = next ? `${t("preparePose")}${poseLabel(getPosture(next))}` : "—";
    els.timerNext.textContent = next ? `${t("next")}${next.name}` : "";
  } else {
    els.timerAction.textContent = cur.name;
    els.timerNext.textContent = next ? `${t("next")}${next.name}` : t("last");
  }

  // 下一個姿勢標籤（姿勢改變時強化提示）
  if (els.timerNextPosture) {
    if (next) {
      const nextPosture = getPosture(next);
      const curPosture = getPosture(cur);
      const changed = nextPosture !== curPosture;
      els.timerNextPosture.textContent = poseLabel(nextPosture);
      els.timerNextPosture.classList.remove("hidden");
      els.timerNextPosture.classList.toggle("warn", changed);
    } else {
      els.timerNextPosture.classList.add("hidden");
      els.timerNextPosture.classList.remove("warn");
      els.timerNextPosture.textContent = "";
    }
  }

  // 進度條（不含準備倒數）
  let elapsed = 0;
  for (let i = 0; i < currentIndex; i++) {
    elapsed += actions[i].exerciseSec + actions[i].restSec;
    if (i < actions.length - 1 && getPosture(actions[i]) !== getPosture(actions[i + 1])) elapsed += BUFFER_SEC;
  }
  const curDuration =
    phase === PHASE_EXERCISE
      ? cur.exerciseSec
      : phase === PHASE_REST
        ? cur.restSec
        : phase === PHASE_BUFFER
          ? BUFFER_SEC
          : 0;
  if (phase !== PHASE_PREP) {
    elapsed += Math.max(0, curDuration - remaining);
  }
  const pct = totalDuration > 0 ? Math.min(100, Math.max(0, (elapsed / totalDuration) * 100)) : 0;
  els.progressBar.style.width = `${pct}%`;
}

// ---------- 控制按鈕 ----------
els.btnPause.addEventListener("click", () => {
  if (appState === STATE_ACTIVE) {
    appState = STATE_PAUSED;
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    els.btnPause.textContent = t("resume");
  } else if (appState === STATE_PAUSED) {
    appState = STATE_ACTIVE;
    endTime = Date.now() + remaining * 1000;
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(tick, 200);
    els.btnPause.textContent = t("pause");
  }
});
els.btnPlus10.addEventListener("click", () => {
  if (appState === STATE_IDLE || phase === PHASE_COMPLETED) return;
  endTime += 10000;
  remaining += 10;
  renderTimer();
});
els.btnDemo?.addEventListener("click", () => {
  const url = els.btnDemo?.dataset?.url;
  if (!url) return;
  // 暫停計時再開啟連結
  if (appState === STATE_ACTIVE) {
    appState = STATE_PAUSED;
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    if (els.btnPause) els.btnPause.textContent = t("resume");
  }
  window.open(url, "_blank", "noopener,noreferrer");
});

els.btnSkip.addEventListener("click", () => {
  if (appState === STATE_IDLE || phase === PHASE_COMPLETED) return;
  if (appState === STATE_PAUSED) {
    appState = STATE_ACTIVE;
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(tick, 200);
    els.btnPause.textContent = t("pause");
  }
  advance();
  if (appState === STATE_ACTIVE) {
    const nextLeft = Math.ceil((endTime - Date.now()) / 1000);
    remaining = Math.max(0, nextLeft);
  }
  renderTimer();
});
els.btnBackPlan.addEventListener("click", () => {
  if (appState === STATE_ACTIVE || appState === STATE_PAUSED) {
    if (!confirm(t("confirmLeave"))) return;
  }
  appState = STATE_IDLE;
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  els.btnPause.textContent = t("pause");
  showView("plan");
});
els.btnBackPlanHistory.addEventListener("click", () => showView("plan"));
els.btnBackPlanCal.addEventListener("click", () => showView("plan"));

els.btnStart.addEventListener("click", () => {
  if (actions.length === 0) {
    alert(t("clickAdd"));
    return;
  }
  ensureAudio();
  els.btnPause.textContent = t("pause");
  startTimer(0);
});

// ---------- 標籤切換 ----------
els.tabs.forEach(t => {
  t.addEventListener("click", () => {
    calendarFilterDate = null;
    showView(t.dataset.view);
  });
});

// 月曆導覽
els.calPrev.addEventListener("click", () => {
  const nums = els.calMonthTitle.textContent.match(/\d+/g);
  let y = parseInt(nums[0], 10);
  let mo = parseInt(nums[1], 10) - 1;
  mo -= 1;
  if (mo < 0) {
    mo = 11;
    y -= 1;
  }
  renderCalendar(y, mo);
});
els.calNext.addEventListener("click", () => {
  const nums = els.calMonthTitle.textContent.match(/\d+/g);
  let y = parseInt(nums[0], 10);
  let mo = parseInt(nums[1], 10) - 1;
  mo += 1;
  if (mo > 11) {
    mo = 0;
    y += 1;
  }
  renderCalendar(y, mo);
});

// ---------- 動作編輯 ----------
els.btnAdd.addEventListener("click", () => openEditDialog(null));
els.btnDlgCancel.addEventListener("click", () => els.dlgAction.close());
els.dlgAction.addEventListener("submit", e => {
  e.preventDefault();
  const part = els.editPart.value;
  const targetMap = { "腿": "LEG", "核心": "CORE", "上肢": "UPPER", "全身": "FULL" };
  const data = {
    id: editActionId || Date.now().toString(),
    name: els.editName.value.trim() || "無名動作",
    part: part,
    target: targetMap[part] || part || "MOVE",
    pose: els.editPose.value,
    posture: els.editPose.value,
    exerciseSec: parseInt(els.editExerciseSec.value, 10) || 30,
    restSec: parseInt(els.editRestSec.value, 10) || 15,
    note: els.editNote.value.trim(),
    tip: (els.editTip?.value || "").trim(),
    svgId: (els.editSvgId?.value || "").trim(),
    refUrl: (els.editRefUrl?.value || "").trim(),
    refTime: parseInt(els.editRefTime?.value || "0", 10) || 0
  };
  if (editActionId) {
    const idx = actions.findIndex(a => a.id === editActionId);
    if (idx !== -1) actions[idx] = { ...actions[idx], ...data };
  } else {
    actions.push(data);
  }
  editActionId = null;
  saveActions();
  renderPlan();
  els.dlgAction.close();
});

function openEditDialog(index) {
  editActionId = null;
  if (index !== null) {
    const a = actions[index];
    editActionId = a.id;
    els.editName.value = a.name || "";
    els.editPart.value = a.part || "腿";
    els.editPose.value = getPosture(a);
    els.editExerciseSec.value = a.exerciseSec ?? a.duration ?? 30;
    els.editRestSec.value = a.restSec ?? a.rest ?? 15;
    els.editNote.value = a.note || "";
    if (els.editTip) els.editTip.value = a.tip || "";
    if (els.editSvgId) els.editSvgId.value = a.svgId || "";
    if (els.editRefUrl) els.editRefUrl.value = a.refUrl || "";
    if (els.editRefTime) els.editRefTime.value = a.refTime || 0;
  } else {
    els.editName.value = "";
    els.editPart.value = "腿";
    els.editPose.value = "stand";
    els.editExerciseSec.value = "30";
    els.editRestSec.value = "15";
    els.editNote.value = "";
    if (els.editTip) els.editTip.value = "";
    if (els.editSvgId) els.editSvgId.value = "";
    if (els.editRefUrl) els.editRefUrl.value = "";
    if (els.editRefTime) els.editRefTime.value = "0";
  }
  els.dlgAction.showModal();
}

// ---------- 匯出 / 匯入 / 清除 ----------
els.btnExport.addEventListener("click", () => {
  const payload = { actions, history, exportedAt: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `interval_backup_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});
els.btnImport.addEventListener("click", () => {
  els.fileImport.value = null;
  els.fileImport.click();
});
els.fileImport.addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const data = JSON.parse(ev.target.result);
      if (Array.isArray(data.actions)) {
        actions = data.actions;
        saveActions();
        renderPlan();
      }
      if (Array.isArray(data.history)) {
        history = data.history;
        saveHistory();
      }
      alert(t("importOk"));
    } catch (err) {
      alert(t("importFail"));
      console.error(err);
    }
  };
  reader.readAsText(file);
});
els.btnClear.addEventListener("click", () => {
  if (confirm(t("confirmClear"))) {
    history = [];
    saveHistory();
  }
});

// ---------- 設定 ----------
const settingsEls = {
  btnOpen: document.getElementById("btn-settings"),
  dlg: document.getElementById("dlg-settings"),
  volume: document.getElementById("setting-volume"),
  lang: document.getElementById("setting-language"),
  dark: document.getElementById("setting-darkmode"),
  close: document.getElementById("btn-settings-close"),
  report: document.getElementById("btn-report-error")
};

function openSettings() {
  if (!settingsEls.dlg) return;
  settingsEls.volume.value = String(settings.volume ?? 50);
  settingsEls.lang.value = settings.lang || "zh-TW";
  settingsEls.dark.checked = settings.theme === "dark";
  settingsEls.dlg.showModal();
}

function closeSettings() {
  if (settingsEls.dlg) settingsEls.dlg.close();
}

settingsEls.btnOpen?.addEventListener("click", openSettings);
settingsEls.close?.addEventListener("click", closeSettings);

settingsEls.volume?.addEventListener("input", (e) => {
  settings.volume = parseInt(e.target.value, 10) || 0;
  saveSettings();
});
settingsEls.lang?.addEventListener("change", (e) => {
  settings.lang = e.target.value;
  saveSettings();
  applyLanguage();
});
settingsEls.dark?.addEventListener("change", (e) => {
  settings.theme = e.target.checked ? "dark" : "light";
  saveSettings();
  applyTheme();
});

settingsEls.report?.addEventListener("click", () => {
  const subject = encodeURIComponent("INTERVAL Error Report");
  const body = encodeURIComponent(
    `Issue description:\n\n` +
    `---\n` +
    `App: INTERVAL\n` +
    `Time: ${new Date().toISOString()}\n` +
    `Lang: ${settings.lang}\n` +
    `Theme: ${settings.theme}\n` +
    `Volume: ${settings.volume}\n` +
    `UA: ${navigator.userAgent}\n`
  );
  // 預設寄信；使用者可自行替換收件信箱
  window.location.href = `mailto:?subject=${subject}&body=${body}`;
});

// ---------- 初始化 ----------
(function init() {
  const savedPrep = localStorage.getItem("hiit_prep_seconds");
  if (savedPrep !== null && els.prepSeconds) {
    els.prepSeconds.value = savedPrep;
  }
  applyTheme();
  applyLanguage();
  // ensure settings UI reflects stored values
  if (settingsEls.volume) settingsEls.volume.value = String(settings.volume ?? 50);
  if (settingsEls.lang) settingsEls.lang.value = settings.lang || "zh-TW";
  if (settingsEls.dark) settingsEls.dark.checked = settings.theme === "dark";
  renderPlan();
  renderHistory();
  renderCalendar(new Date().getFullYear(), new Date().getMonth());
})();
