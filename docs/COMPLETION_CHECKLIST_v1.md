# Group14 completion checklist (checkpoint e952ce0)

依據：Software Testing Term Project(1).pdf、Final project presentation and report guidelines(1).pdf、Group14_proposal(4).pdf。下面區分題目要求、proposal 承諾與已驗證事實。

| 項目 | 依據 | 狀態／必要證據 |
|---|---|---|
| 五個端點、明確 API 契約 | Proposal | 已有實作與契約 |
| 系統性測試、等價分割與邊界 | 題目／Proposal | 測試已做，需求－風險－案例對照表待整理成 Test Strategy |
| Baseline/enhanced 相同實作與 mutant 集合 | Proposal | 三階段已核對，同一 270 mutants；baseline 檔案與 tag 相同 |
| 相鄰預約規則追溯 | Proposal | IDs 137/140 已對照到實際殺死測試 |
| 存活、NoCoverage、Timeout 分析 | Proposal | 原分析與 follow-up 實驗已有；保留等價候選的限定語 |
| Postman HTTP workflow | Proposal | 8 requests / 24 assertions Windows run 已保存 |
| 程式碼 coverage | Proposal | 28/128/135 的紀錄已有；follow-up HTML/JSON 被 ignore，待補提交 |
| Runtime 比較 | Proposal 條件式承諾 | 若要主張效能差異，需各五次 median/range；目前只報單次耗時，不作速度結論 |
| GitHub repository + code/test/docs | 題目 | 尚無 remote，待建立；Public 或邀請 TA/老師 |
| Issues／PR | 題目 | 尚待實際建立，單人可 self-review；不補造歷史 |
| CI / GitHub Actions | Proposal | 此包提供 workflow，需實際 push/PR 後確認 Windows、Ubuntu 通過 |
| Consistent commits / progress logs | 題目／Proposal | 有35筆真實本機commits，集中11/30與12/07；不得假稱每週均有開發證據 |
| TDD journey graph | Category 3 規範 | 此包提供35個revision資料與PNG/PDF圖，13組實際Red/Green |
| Safe refactoring example | Category 3 規範 | 尚未完成獨立純重構與前後驗證；不能把新功能標成重構 |
| AI Process Statement | 全隊必交 | 工具、1–2個prompt例、採用與驗證、修正／限制須整理；不要把Linux驗證寫成Windows結果 |
| Final report PDF | 題目／報告規範 | 尚待製作；A4單行，通常10–15頁，依封面／摘要／問題／Test Strategy／技術工作／AI／反思架構 |
| Presentation | 簡報規範 | 尚待製作；12分鐘簡報+3分鐘QA，建議8–10張 |
| Live demo + backup video | 簡報規範 | 尚待錄製；Category3示範真實失敗、修正、通過，使用隔離工作副本 |
| README install/run | 繳交清單 | 此包提供；GitHub URL與CI結果待正式建立後補 |
| 命名／上傳核對 | 繳交清單 | Group_ID_FinalReport.pdf、Group_ID_Slides.pdf，GitHub連結；依實際Group14命名，確認平台要求 |
| 日期 | 後續老師公告 | 原始PDF是[Date]樣板；使用者先前選12/15報告，需最後對照最新公告，不能把未核對截止寫成確定 |

目前資料足以開始撰寫方法與結果章節，但整份報告不得標為最終完成；GitHub/CI/重構/示範證據仍需補上。
