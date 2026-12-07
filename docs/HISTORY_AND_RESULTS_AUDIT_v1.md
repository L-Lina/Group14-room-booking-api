# Group14 歷程與三階段結果核對 v1

來源：Group14-history-20261207-133611-179.bundle。分析基準為 e952ce091df6712c19c932d0b731e08b3ce4320b，共 35 commits。此文件是 2026-12-07 的事後核對，不是補造早期活動。

## 已驗證的事實

1. baseline-suite-v1 指向 8ba0ace。七個 baseline 測試檔自該 tag 至 e952ce0 沒有任何 diff。
2. 三階段 mutation.json 的 app.js、timestamp.js、http-errors.js source 逐字相同；以 ID、mutatorName、location、replacement 核對的 270 個 mutant 集合完全相同。
3. follow-up JSON 的 source 與 e952ce0 的三份實作相同，考慮 Windows CRLF 與 Git LF 正規化。
4. 13 組 Red/Green logs 都有實際 Jest 摘要。Rooms Red 是預期 200、實際 404 的行為失敗，不只是安裝或模組載入錯誤。其 log 同時有 PowerShell stderr 包裝訊息，應原樣保留，不能只憑 NativeCommandError 誤認測試無效。
5. rebooking 是新增後就通過的驗證，不能聲稱有 Red。mutation follow-up 也不是原始 TDD 週期。
6. 未發現獨立的既有 refactor commit，不能把新功能、timestamp 驗證或抽檔同時新增功能直接說成已完成「純重構」要求。
7. 本機 git remote -v 的使用者輸出為空，尚未證明已有 GitHub repository／Issues／PR／雲端 CI。

## 13 組有紀錄的 Red/Green

| 功能 | Red commit | Red failed / total | Green commit | Green passed / total |
|---|---|---:|---|---:|
| rooms | 08da2fa | 1 / 1 | 3646347 | 1 / 1 |
| authentication | c430f9d | 8 / 9 | f76f899 | 9 / 9 |
| empty list | ecc0dd3 | 2 / 11 | 91676a8 | 11 / 11 |
| create | 8390cb1 | 1 / 12 | dba6c3c | 12 / 12 |
| ownership list | 1fc51fe | 2 / 14 | 3b3ba60 | 14 / 14 |
| retrieve | f1c90af | 6 / 20 | 62e63e9 | 20 / 20 |
| cancel | fb1b57c | 8 / 28 | 8ba0ace | 28 / 28 |
| body | 9de0a6d | 8 / 36 | a8f6bc2 | 36 / 36 |
| room | 7fe4310 | 9 / 45 | 23a8296 | 45 / 45 |
| timestamp | 2d3104d | 30 / 78 | 58628f2 | 78 / 78 |
| duration | 0fb7dac | 6 / 89 | c8b7286 | 89 / 89 |
| overlap | eb39d12 | 14 / 113 | df8143f | 113 / 113 |
| HTTP errors | 25a1c47 | 10 / 128 | ed01f6d | 128 / 128 |

部分新測試在 Red 時已通過，故新增案例數不一定等於 failed 數。這是實測結果，不能更改數字去符合整組全紅的敘事。以上 commit 時間集中在 11/30；12/07 完成 coverage、mutation 和 follow-up。不聲稱存在未提供的每週開發紀錄。

## 歷程圖的定義

- docs/tdd-history.csv：逐一檢查 35 個 revision 的真實 tree。
- recorded_tests：該 revision 已提交根目錄測試 log 中的最大 Tests total。本歷程沒有刪除測試的情況；這是保存紀錄，不是重新執行每個舊 revision。
- api_source_nonblank_lines：app.js、timestamp.js、http-errors.js、server.js 當時存在者的非空實體行數。不含測試、套件或報告。
- test_source_nonblank_lines：根目錄 *.test.js 的非空實體行數。
- 圖中橫軸是 commit 次序，時間間距不等；用兩個面板避免將「案例數」與「程式碼行數」當成同單位。
- e952ce0：135 recorded tests、174 API/server 非空行、895 test 非空行、15 test files。

PNG 可放簡報，PDF 可放書面報告。這張圖只支持套件與程式碼成長的歷程描述，不能單靠線數證明程式品質。

## 三階段正式結果

| 指標 | Baseline | Enhanced | Follow-up |
|---|---:|---:|---:|
| Tests | 28 | 128 | 135 |
| Statements | 81.72% | 98.92% | 100% |
| Branches | 65.57% | 98.36% | 100% |
| Functions | 81.25% | 100% | 100% |
| Lines | 81.72% | 98.92% | 100% |
| Killed | 147 | 243 | 249 |
| Timeout | 12 | 14 | 14 |
| Survived | 49 | 12 | 7 |
| NoCoverage | 62 | 1 | 0 |
| Errors | 0 | 0 | 0 |
| Stryker mutation score | 58.89% | 95.19% | 97.41% |

Follow-up 的六個目標 mutants 61、211、226、233、254、257 已全轉為 Killed，實際 Windows Stryker 結果與 Linux 的定點驗證相符。剩下 16、55、209、235、236、260、261 是原分析所列的限定範圍等價候選，未刪除、未調整分母。原始與後續實驗均保留。

## Coverage 附件漏存

`.gitignore` 的 `coverage/` 規則會忽略任意深度同名資料夾，所以 follow-up coverage-run.log 與 mutation JSON 已提交，但 `evidence/mutation-followup-20261207-114004-235/coverage/` 下的 HTML/JSON 不在 bundle。不能宣稱 bundle 已含該份 coverage-summary.json。

使用者當時的輸出確認四項皆為 100%，coverage-run.log 也保存該結果。應用 git add -f 只加入這份證據目錄，保留一般 coverage 暫存忽略規則。不要重新產生並冒充原始附件；若原始資料夾已不在，需以新 run 保存並標示。

## 原始基準與 follow-up 的保存點

- 8ba0ace：baseline tag；原始七份測試。
- ed01f6d：128 tests 與三份最終實驗用實作已存在。
- daee11c：Postman workflow 和三張通過截圖。
- c9aa8b4：128 tests coverage 證據。
- dfa825d：Stryker 套件與設定、原始比較、7 個 follow-up tests、分析檔。
- e952ce0：135 tests coverage 執行紀錄、follow-up mutation HTML/JSON/log。

原始14個測試檔自 ed01f6d 至 e952ce0 亦未修改，新增的是 mutation-followup.test.js。新增 stryker.reproduce.cjs 可固定選擇七、十四、十五個檔案，避免 enhanced selector 會隨新檔增加而改變測試數的問題。這是重現輔助設定，不改寫當時使用的 stryker.config.cjs。

## 下一階段待完成

1. 補存被忽略的原始 follow-up coverage 附件。
2. 建立 GitHub repository，push 真實 commits 和 tag；不 backdate Issues/PR。
3. 建立目前工作的 Issues，透過 feature branch 與 PR self-review 提交 CI/文件，實際觀察 Ubuntu／Windows checks。
4. 完成可被測試保護的純重構範例，記錄變更前後行為與結果；不得把修 bug 當成純重構。
5. Test Strategy、AI Process Statement、完整報告、簡報、12分鐘示範安排及備援影片。
6. 原始指南沒有在 PDF 內填入實際繳交日期，需以老師後續公告核對；不能從樣板的 [Date] 推定。
