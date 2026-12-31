# be-bruto-netto 專案知識庫

> 最後壓縮日期：2026-12-28
> 本檔為 `be-bruto-netto` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 為在比利時工作或談薪的受僱者，提供一款 100% 離線、零上傳、可查每一步扣款依據的 Bruto-Netto 薪資試算工具（涵蓋 RSZ 13.07%、Werkbonus、IPP 累進 25%–50%、市鎮稅與 BBSZ）。

### 🏛️ 不可動憲法原則
- 屬 **(A) 類硬法規地區限定 App**（`data-region="BE"`），所有金額採**整數歐分**計算確保零尾差守恆；跨過 `LAW_META.reviewDue` 時顯示低調黃條提醒但保持開放試算。
- 「真人比評審團更貴」：出廠前必須經過硬防線全綠＋獨立唯讀評審團 2.1 雙端截圖實測 ≥ 90 分且零 P0/P1 閉環。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-27`：「真人比評審團更貴。減少真人的介入」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- **為何 Werkbonus 與 BBSZ 在 100% 與兼職間採參考全時薪計算**：比利時 RSZ 法規規定，Werkbonus（Luik A/B）先將兼職薪資換算為 100% 理論全時薪資（`S`）判定級距，再依工時比例（如 80%/50%）發放；這避免兼職高時薪者誤領低薪補助，已在 `calc.js` `computeWerkbonusMonthly` 忠實還原。
- **為何暫不做複雜地區／家庭聯合申報（Huwelijksquotiënt）**：單身／個人標準稅制覆蓋 80%+ 談薪情境；將少見例外（工時、子女數、藍領 108%、13.92 月制）收折於 `<details id="exceptionsDetails">`，守住 80/20 主頁極簡與一屏收盡。
- **為何 `Beta` 期先做 `[nl, en]` 雙語**：依 R127 `(A)` 類 Beta 期豁免，先完成荷蘭語與英語並將 `#language` 收進「？」頂端（使手機頂列實測 44px），待摘除 `Beta` 轉正式版時補齊全 18 語系 UI。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-28`｜`parseEuroToCents` 獨立置於 `calc.js`｜比利時（`nl-BE`）常用 `3.500,50` 而英語（`en`）常用 `3,500.50`；以末位標點與 3 位數千分位規則自動辨識，避免英語使用者輸入 `3,500` 被誤判為 `€ 3.50`。
- `2026-12-28`｜`Net → Bruto` 採單調二分搜尋｜因 Werkbonus、30% 職業費用上限與 BBSZ 在低中薪區間存在分段斜率變化，封閉解析解易有分位誤差，40 輪整數歐分二分搜尋可穩定收斂至 `±1` 歐分內。

### 踩坑與解法（防重踩）
- `2026-12-28`｜`<dialog>` 內「全部重設」按鈕呼叫外部 `#toastUndo` 遭 `showModal()` `inert` 鎖死｜觸發 `#resetAllBtn` 時先執行 `if (dialog.open) dialog.close()` 再顯示 `#toast`，確保 Top Layer Undo 按鈕可點擊。
- `2026-12-28`｜桌機 `1280×800` `.right-col` 與頁面同時出現雙重垂直捲軸｜調整 `--top-gap` 與 `.right-col` `max-height: calc(100dvh - 96px)` 使整頁 `scrollH === 800`（`shRatio = 1.00`），徹底消除外層捲軸。

### 🚫 故意不做／已否決方案（Anti-Patterns）
- `2026-12-28`｜故意不做公司車 VAA/ATN、餐券（Maaltijdcheques）與配偶聯合申報｜避免把首次談薪試算塞成複雜報稅軟體，破壞主頁 80/20 克制。

## 📥 第四層：近期討論收件區（待壓縮）

- `2026-12-28`｜v001 Beta 初版已完成硬防線（`verify` 20/20、`stability-lint` 0/0、`stability-smoke` 8/8）與評審團 2.1（Round 2 達 93/100），已記錄 3 項 P2 待 `v002` 順手打磨。

## v002

月薪與年薪整串驗證，負值、錯字與錯誤分組停止推算，合法值恢復。

## v003｜A 軌 `calculator-kit` 同位取代（2027-01-01）

- **核心決策**：保留既有 93/100 評審認證 UI 與 `be-bruto-netto.state.v1` / `be-bruto-netto.language` 儲存鍵，將 `calc.js` 轉為薄 adapter，委派 `calc-kit.js` + `calc-descriptor.js`（75 節點純 L1 DAG，零 `webapp-kit` 外部依賴）與 `CalculatorKit.parseStrictInputNumber` 作為唯一真相來源；`Net → Gross` 反推於每次二分搜尋迭代呼叫 `kitEngine.evaluate(...)`（實測 200 組 `maxInverseErrCents = 0`）。
- **關鍵技術真相**：
  - `descriptor.ruleSets` 採 `[2025-01-01, 2026-01-01)` 與 `[2026-01-01, 2027-01-01)` 半開區間，嚴格禁止越界年度靜默誤套；`LAW_META.reviewDue` 維持 `2027-01-01` 不因換代順延。
  - Werkbonus Luik A/B 以 `tier.progressive` (`rateDenominator: 1`) 先算出縮放扣減量，再減自 `wbAMaxScaled`/`wbBMaxScaled` 後統一 `HALF_UP` 除 `10000`，既把 DAG 深度壓在 `maxDagDepth = 32` 內，也與原式在精確 `.5` 邊界 100% 等價（2,558 組三方對拍 0 差異）。
  - Fiscal Werkbonus 分母 `rawSocial * 10000` 以 `logic.if(rawSocialPos, fiscDenRaw, 1)` 守衛，防止 `rawSocial = 0` 時未選取分支觸發除零撤回。
  - `style.css` 的 `[hidden]` 規則須設為全域（並保留於 `@media print`）以符合 R202 `css-print-hidden-guard`。
