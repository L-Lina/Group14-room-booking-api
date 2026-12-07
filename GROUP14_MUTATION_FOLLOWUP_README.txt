Group14 mutation follow-up package v1

這是新增檔案套件，不含原始 API 的覆寫版本。

將本 ZIP 先解壓到一個新資料夾。要加入專案的檔案：
1. mutation-followup.test.js 複製到 Group14-room-booking-api 根目錄。
2. evidence-analysis 整個資料夾複製到專案根目錄，保存本次分析與 Linux 驗證紀錄。

接著在 Windows 專案 PowerShell 執行：
node --check .\mutation-followup.test.js
npm test -- --no-color

預期測試數為 135，這是 Linux 副本已測結果；Windows 結果仍需實際執行確認。
這次不需要修改 API、舊測試或 stryker.config.cjs。
請保留先前 28 vs 128 tests 的 coverage/mutation 報告。

MUTATION_ANALYSIS_v1.md 詳列 270 個 mutant 配對、12 個 survived、1 個 no coverage、14 個 timeouts 的分析。
原始分數 58.89% 與 95.19% 都含 Timeout。
135 tests 的正式 Windows mutation score 尚未量測，不可填入推估值。
