# 居家客製化 HIIT 間歇計時器 — 迭代規格：橫向雙欄與姿勢圖例系統

## 1. 迭代目標

在現有原型基礎上，解決「只看動作名稱不知道怎麼做」、「導航欄過低導致卡手機螢幕」以及「手機轉橫向後的遠距辨識度」問題，同時維持**黑白極簡、零外部框架、本機優先**的原則。

## 2. 橫向雙欄排版規格（Landscape Layout）

當裝置處於橫向（`@media (orientation: landscape)`）且進入「倒數執行視圖」時，切換為左右雙欄布局（不出現垂直或水平捲軸）：

* **左欄（約 `55%` 寬度）— 動作引導區**
  * 頂部：顯示目前姿勢標籤（如 `站姿` / `躺姿` / `趴姿` / `跪姿`）與部位標籤（如 `CORE` / `LEG`）。
  * 中央：最大化置中顯示 **SVG 動作圖例 / 通用姿勢剪影**（保持黑白高對比線條）。
  * 底部：顯示簡短發力口訣（`tip`，最多 1–2 行），以及「查看示範」按鈕（若該動作有填寫 YouTube 參考連結，點擊後自動**暫停計時**並開啟連結）。
* **右欄（約 `45%` 寬度）— 計時與控制區**
  * 中央：超大粗體倒數秒數（使用 `clamp()` 動態字級，確保遠距清晰）。
  * 下方一行：預告「下一個動作名稱 + 姿勢標籤」（若姿勢即將改變，強化視覺提示）。
  * 最底部：大型防誤觸控制按鈕群（`暫停 / 繼續`、`+10s`、`跳過`）。

*(直向模式則維持上下堆疊：上方動作與圖例、中間大秒數、下方控制按鈕。)*

## 3. 動作資料結構擴充（JSON Schema）

在現有動作物件中新增以下欄位：

```json
{
  "id": "squat-01",
  "name": "深蹲",
  "target": "LEG",
  "posture": "stand",
  "duration": 40,
  "rest": 15,
  "svgId": "squat",
  "tip": "膝蓋朝腳尖，重心放腳跟",
  "refUrl": "https://www.youtube.com/watch?v=...",
  "refTime": 45
}
```

* `posture`（必填枚舉）：`stand`（站）、`lie`（躺）、`prone`（趴）、`kneel`（跪）、`sit`（坐）。
* `svgId`（選填）：對應內建專屬動作 SVG 的鍵值。
* `tip`（選填）：一句簡短發力口訣。
* `refUrl` / `refTime`（選填）：YouTube 備查連結與起始秒數。

## 4. 動作圖例自動 Fallback 機制（核心邏輯）

為了確保使用者自行新增動作時「畫面左半邊不開天窗」，請實作以下三層渲染優先順序：

1. **第一層（專屬動作圖）**：若動作有設定 `svgId` 且內建 `PRESET_SVGS` 中存在對應圖檔 → 渲染專屬動作 SVG（可選配簡單 CSS 關鍵影格雙圖切換）。
2. **第二層（自動姿勢標籤圖 — 預設主力）**：若無專屬動作圖，則自動依據動作的 `posture` 欄位，從 `POSTURE_SVGS` 套用對應的**通用姿勢剪影 SVG**（站 / 躺 / 趴 / 跪 / 坐）。
3. **第三層（極簡大字海報卡）**：若連姿勢都未對應，顯示高對比黑白文字佔位卡（超大動作名稱 + 部位標籤 + 口訣）。

```javascript
function renderVisualGuide(exercise) {
  if (exercise.svgId && PRESET_SVGS[exercise.svgId]) {
    return PRESET_SVGS[exercise.svgId];
  }
  if (exercise.posture && POSTURE_SVGS[exercise.posture]) {
    return POSTURE_SVGS[exercise.posture];
  }
  return `<div class="poster-fallback">
    <span class="target-tag">${exercise.target || 'MOVE'}</span>
    <div class="fallback-title">${exercise.name}</div>
  </div>`;
}
```

## 5. 需內建的極簡黑白 SVG 清單

請使用統一的 `viewBox="0 0 120 120"`、純黑線條（`stroke="currentColor"`、`stroke-linecap="round"`）建立：

* **通用姿勢圖 (`POSTURE_SVGS`)**：
  * `stand`（站姿剪影）
  * `lie`（仰躺剪影）
  * `prone`（俯臥／棒式剪影）
  * `kneel`（跪姿剪影）
  * `sit`（坐姿剪影）
* **常用動作專屬圖 (`PRESET_SVGS`，MVP 先做 3–5 個示範)**：
  * 可先製作如 `squat`、`pushup`、`crunch` 等基礎火柴人圖示。

## 6. 導航欄區塊修正

將下方導航欄的樣式改成符合iOS的liquid glass style 並把邊緣設計成圓弧樣式
