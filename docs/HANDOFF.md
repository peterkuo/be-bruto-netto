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
