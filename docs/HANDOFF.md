# be-bruto-netto 交接紀錄

## 專案定位與目前狀態

- **專案名稱**：`be-bruto-netto`（BE Bruto-Netto Salary／比利時 RSZ 與高累進實領）
- **版本標記**：`v001 · Beta`（`version.js`: `const RELEASE = 'v001';`）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，`data-region="BE"`（Belgium）
- **支援語系**：`Beta` 期採雙語 `[nl, en]`（首選不支援自動回退 `en`，`#language` 收進「？」頂端，符合 R127）；`tools/directory-names.json` 已填齊全 18 語系在地名稱。
- **發布狀態**：**已完成硬防線全綠與評審團 2.1（93/100）複驗，並完成乾淨本機 `git commit`；待「GH 發布員」統一單線建倉、推送、啟用 Pages 與投遞 `directory-queue`（未執行 `gh repo create` 或 `git push`）。**

## 硬防線與評審團 2.1 驗收證據（2026-12-28）

| 檢核項目 | 結果 | 關鍵數據 |
| --- | --- | --- |
| `node tools/prepare-preview.mjs` | **通過** | `Preview v001`，`offline.html` 同步完成 |
| `node --test tools/verify.mjs` | **20 / 20 通過** | 含 `LAW_META`、`Date.UTC()` `reviewDue` 檢查、RSZ 13.07%、Werkbonus Luik A/B、IPP 25–50%、BBSZ、整數歐分守恆、Net→Gross 反推、18 語目錄名與離線白名單 |
| `stability-lint.mjs . --strict` | **0 error / 0 warn** | 全靜態規範一次通過 |
| `stability-smoke.mjs be-bruto-netto` | **8 / 8 關全綠** | 乾淨載入、毀損儲存自癒、三視口無溢位、無垂直疊蓋與遮擋、無未替換佔位、離線與連點防呆 |
| 雙端實機截圖量測（Headless Edge CDP） | **達標** | 桌機 `1280×800`: `scrollW=1280, shRatio=1.00, headerH=44`；手機 `390×844`: Tab1 `scrollW=390, shRatio=1.11, headerH=44`，Tab2 `scrollW=390, shRatio=1.41` |
| **獨立唯讀「評審團 2.1」** | **93 / 100（放行）** | Round 1（88 分，修繕 `#resetAllBtn` 先關 `dialog` 避開 `inert` 鎖死 Toast Undo、膠囊補 44px 透明熱區、桌機雙重捲軸與 `"3,500"` 解析）→ **Round 2 複驗 93 / 100、8/8 合規底線全 Pass、0 P0 / 0 P1** |

### 後續 `v002` 可選打磨項目（評審團 2.1 所列 3 項 P2）
1. 無 Werkbonus 時瀑布表可合併 `Employee RSZ` 與 `Net RSZ` 為單列，並微調 `.right-col` `max-height` 減少桌機底緣標題半截。
2. 手機 `≤ 600px` 將 `.seg-btn` 與 `.exceptions-box summary` 高度由 40/36px 拉齊至 `44px`。
3. `#municipalInput` 補 `onblur` 回寫夾緊值；`Net → Gross` 觸及上限時顯示低調提示。
4. 摘 `Beta` 轉正式版前依 `languages.md` 與 `PERSONA-QA.md` 補齊全 18 語系 UI。

## 公開清單 18 語系一句話自然簡介草稿（`R040`）

| 語系 | 顯示名稱（`directory-names.json`） | 一句話自然簡介草稿 |
| --- | --- | --- |
| `en` | BE Bruto-Netto Salary | Estimate Belgian gross-to-net pay offline with 13.07% RSZ, Werkbonus, progressive IPP (25–50%), municipal tax, and BBSZ. (Belgium only) |
| `zh-TW` | 比利時薪資實領 (BE) | 離線試算比利時稅後實領薪資，涵蓋 RSZ 13.07%、Werkbonus 減免、IPP 累進稅率、市鎮附加稅與 BBSZ（僅適用比利時）。 |
| `zh-CN` | 比利时税后工资 (BE) | 离线试算比利时税后实领工资，涵盖 RSZ 13.07%、Werkbonus 减免、IPP 累进税率、市镇附加税与 BBSZ（仅适用比利时）。 |
| `ja` | ベルギー手取り給与 (BE) | ベルギーのRSZ 13.07%・Werkbonus・累進所得税IPP・自治体付加税・BBSZをオフラインで試算（ベルギー専用）。 |
| `ko` | 벨기에 실수령 급여 (BE) | 벨기에 RSZ 13.07%, Werkbonus, 누진 소득세(IPP), 지방세 및 BBSZ를 오프라인으로 계산합니다(벨기에 전용). |
| `es` | Salario neto Bélgica (BE) | Calcula tu salario neto en Bélgica sin conexión: RSZ 13,07%, Werkbonus, IRPF progresivo (25–50%), tasa municipal y BBSZ. |
| `pt` | Salário líquido Bélgica (BE) | Calcule o salário líquido na Bélgica offline com RSZ 13,07%, Werkbonus, IPP progressivo (25–50%), imposto municipal e BBSZ. |
| `fr` | Salaire brut-net Belgique (BE) | Estimez votre salaire net en Belgique hors ligne : ONSS 13,07 %, bonus à l'emploi, IPP progressif (25–50 %), additionnels communaux et CSSS. |
| `de` | Belgien Brutto-Netto (BE) | Belgisches Netto-Gehalt offline berechnen: 13,07 % RSZ, Werkbonus, progressive Einkommensteuer (25–50 %), Gemeindesteuer & BBSZ. |
| `it` | Stipendio netto Belgio (BE) | Calcola lo stipendio netto in Belgio offline con RSZ 13,07%, Werkbonus, IPP progressivo (25–50%), addizionale comunale e BBSZ. |
| `ru` | Зарплата нетто Бельгия (BE) | Офлайн-расчёт чистой зарплаты в Бельгии: RSZ 13,07%, Werkbonus, прогрессивный налог IPP (25–50%), муниципальный налог и BBSZ. |
| `tr` | Belçika Net Maaş (BE) | Belçika için %13,07 RSZ, Werkbonus, artan oranlı IPP (%25–50), belediye vergisi ve BBSZ ile net maaşı çevrimdışı hesaplayın. |
| `ar` | صافي الراتب بلجيكا (BE) | احسب صافي الراتب في بلجيكا دون اتصال مع خصم RSZ 13.07% ومكافأة Werkbonus وضريبة الدخل التصاعدية والضريبة البلدية وBBSZ. |
| `hi` | बेल्जियम नेट वेतन (BE) | बेल्जियम के लिए 13.07% RSZ, Werkbonus, प्रगतिशील IPP (25–50%), म्युनिसिपल टैक्स और BBSZ के साथ ऑफ़लाइन शुद्ध वेतन गणना करें। |
| `bn` | বেলজিয়াম নিট বেতন (BE) | বেলজিয়ামের জন্য ১৩.০৭% RSZ, Werkbonus, প্রগতিশীল IPP (২৫–৫০%), মিউনিসিপ্যাল কর ও BBSZ সহ অফলাইনে নিট বেতন হিসাব করুন। |
| `id` | Gaji Bersih Belgia (BE) | Hitung gaji bersih Belgia secara luring dengan RSZ 13,07%, Werkbonus, IPP progresif (25–50%), pajak kota, dan BBSZ. |
| `vi` | Lương thực lĩnh Bỉ (BE) | Ước tính lương thực lĩnh tại Bỉ ngoại tuyến với RSZ 13,07%, Werkbonus, thuế lũy tiến IPP (25–50%), thuế địa phương và BBSZ. |
| `th` | เงินเดือนสุทธิเบลเยียม (BE) | คำนวณเงินเดือนสุทธิในเบลเยียมแบบออฟไลน์ รวม RSZ 13.07%, Werkbonus, ภาษี IPP แบบขั้นบันได (25–50%), ภาษีท้องถิ่น และ BBSZ |

## 開發者環境與本地檔案說明

- `calc.js`：純計算邏輯（零 DOM 依賴），導出 `LAW_META`、`YEAR_RULES`、`isLawReviewDue`、`parseEuroToCents`、`evaluatePayroll`。
- `tools/icons.mjs`：已置換為比利時薪資階梯條紋客製圖示（`icons/app-180.png`, `192`, `512`）。
- 本機提交已完成於 `main` 分支，等待 GH 發布員建立遠端倉、推送與發布。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T18:17:56.831Z
- **GitHub 儲存庫**：https://github.com/peterkuo/be-bruto-netto（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/be-bruto-netto/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs be-bruto-netto --sync --queue` 投遞至 `webApps` 待合批收錄。

## v002

月薪與年薪整串驗證，負值、錯字與錯誤分組停止推算，合法值恢復。

## v003｜A 軌 `calculator-kit` 同位取代（2027-01-01）

- **版本標記**：`v003 · Beta`（`version.js`: `const RELEASE = 'v003';`，`offline.html` 已重建同步）
- **架構換代**：保留原 93/100 評審認證 UI、雙語 `[nl, en]`、`be-bruto-netto.state.v1` / `be-bruto-netto.language` 儲存鍵、雙快取 `sw.js` 隔離與 `calc.js` 全數公開 API；核心計算全面收歸 `calculator-kit` 單一真相來源（`calc-kit.js` + `calc-descriptor.js` + `tools/calculator-kit/descriptor.json` + `tools/oracles/index.json` + 自動產生 `tools/batch-profile.json` / `tools/batch-probes.mjs`）。
- **法規與覆核**：R0 `docs/LAW-SPEC.md` 通過 `--require-r0-verified`（5/5 Spot Checks 驗證直接對齊 `descriptor.params.be2026`）；維持 `LAW_META.reviewDue = '2027-01-01'` 不順延覆核日，雙年度 `ruleSets` 採 `[2025-01-01, 2026-01-01)` 與 `[2026-01-01, 2027-01-01)` 半開區間且拒絕越界年度誤套。
- **順手修復**：
  - `style.css`：將 `[hidden] { display: none !important; }` 拉為全域並在 `@media print` 補齊保護（通過 R202 `css-print-hidden-guard`）。
  - `app.js`：`#municipalInput` 補 `onblur` 回寫夾緊值（`20` → `12`）。

### Parity Matrix（零功能閹割）

| 項目 | 狀態 | 備註 |
| --- | --- | --- |
| BE `[nl, en]` 雙語、`#language` 收「？」頂、R053 `#shareBtn`、R110 `#moreApps` | `preserved` | 儲存鍵完全沿用 |
| `LAW_META`、`Date.UTC()` `isLawReviewDue()`、`#lawReviewBanner` | `preserved` | `reviewDue` 維持 `2027-01-01` |
| 2025 / 2026 雙年度 IPP（25–50%）、30% 職業費用上限、免稅額＋子女 0–4+ | `preserved` | `descriptor.ruleSets` + `tier.progressive` (`perTier`) |
| RSZ 13.07%、藍領 108%、雇主 ~25%、12/13.92 月制、市鎮稅 0–12% | `improved` | 全 BigInt 整數歐分 DAG 計算，`#municipalInput` 補 `onblur` 夾緊 |
| Social Werkbonus (Luik A/B, 80/50%) + Fiscal Werkbonus + BBSZ | `improved` | 全 BigInt 消除浮點誤差（含精確 `.5` 邊界與 `capRatio`） |
| `Net → Gross` 二分搜尋反推 & `parseEuroToCents` 整串嚴格驗證（`BE-BRUTO-NETTO-P1-001`） | `improved` | 底層委派 `CalculatorKit.parseStrictInputNumber` 與 `kitEngine.evaluate` |
| `[hidden]` 列印防護（R202） | `improved` | 全域與 `@media print` 同步保護 |
| `be-bruto-netto.state.v1` 無損遷移與回退演練 | `preserved` | 升級/讀回/損壞自癒與實機 `localStorage` 重載驗證全過 |
| `sw.js`、`offline.html`、A4 列印、複製摘要、Reset & Undo | `preserved` | `sw.js` 与 `index.html` 納入 `calc-kit.js` / `calc-descriptor.js` |

### 驗收證據（2027-01-01）

| 檢核項目 | 結果 | 關鍵數據 |
| --- | --- | --- |
| `check-law-spec.mjs be-bruto-netto --require-r0-verified` | **通過** | `R0-VERIFIED`, 2 sources, 5 spot checks, 2 log rows |
| 三方對拍（獨立 BigInt Oracle × 新引擎 × 舊引擎） | **0 差異** | **2,558 組**（含邊界與固定種子隨機）`oracleNewMismatch=0`, `legacyNewMismatch=0` |
| 反推閉環＋歷史缺陷＋日期越界＋隱私預設拒絕 | **通過** | 200 組 `Net → Gross` `maxInverseErrCents=0`；拒 `4O00`/`-10`/`−10`/`4,00,0`/`3.50.0`；越界日期拒算 |
| `node --test tools/verify.mjs` | **21 / 21 通過** | 含 `calculator-kit` 同源、`LAW-SPEC` 5 Spot Checks、BBSZ/Werkbonus 邊界、狀態回退演練 |
| `verify-calc-app.mjs be-bruto-netto --require-law-spec --smoke` | **通過** | `ok: true`, `oracleCount: 12`, `r230Checks: 7`, `elapsedMs: 6438` |
| `stability-lint.mjs be-bruto-netto --strict` | **0 error / 0 warn** | 3 info（R202 print guard 已修齊） |
| `stability-smoke.mjs be-bruto-netto` | **8 / 8 gates 全綠** | 經 `verify-calc-app --smoke` 實跑 |
| Chrome CDP 雙端實測截圖（R221 合規） | **達標** | 桌機 `1280×800`: `scrollW=1280, scrollH=800, headerH=44`；手機 `390×844`: Tab1 `scrollH=941, headerH=44`，Tab2 `scrollH=1187`；`file://offline.html` `v003` 實算一致 |
| 評審團 2.1 自評（實看 4 張截圖） | **93 / 100（0 P0/P1）** | R105/R110/R099/R053/R127/R203 全綠；保留 P2 觀察：桌機右欄底緣 `Progressive IPP brackets` 標題露出半截、無 Werkbonus 時兩列 RSZ 重複 |
