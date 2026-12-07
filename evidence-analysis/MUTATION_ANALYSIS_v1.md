# Group14 mutation comparison and follow-up analysis v1

分析日期：2026-12-07。來源為使用者提供的 Group14-analysis-snapshot-20261207-112751-151.zip。保留原始 28／128 tests 比較結果；本分析與新增測試均為後續工作，不回寫過去的 TDD 歷程。

## 1. 實驗可比性

已讀取兩份 mutation.json，逐檔核對 source，並以檔名、mutant ID、mutatorName、完整 location 與 replacement 比較集合。三份 source 逐字相同，270 個 mutants 集合完全相同。JSON 陣列排序不同，故採集合比較，不以陣列索引配對。

兩份報告的 config 差異僅為 Jest testMatch、HTML 輸出路徑、JSON 輸出路徑。相同設定包括 concurrency=1、coverageAnalysis=perTest、timeoutMS=10000、timeoutFactor=1.5、incremental=false、testRunner=jest。版本由上傳 package-lock.json 與報告對照：Stryker core/jest-runner 10.1.1、Jest 30.5.2、Express 5.3.0、Supertest 7.3.2。

原始碼字串 SHA-256，包含報告原本的換行字元：

| 檔案 | SHA-256 |
|---|---|
| app.js | 92baa46d8023ca92c5517eace663168105c96f7d6e1e42b1e1b3077d3c947148 |
| http-errors.js | 0c9ae48b78d622169853d9093ef107d34dc98386974aefcbf8d146488d88a4dc |
| timestamp.js | 600c3d5e498832b2e0177ec2ee833a5f6bed3fbf60fa80ddab0e6bc1a2d48571 |

注意：snapshot 沒有 .git，所以目前不能獨立核對 baseline 七個測試檔是否與 tag 的內容逐字相同。需另由 git diff 核對，不能只憑檔名聲稱已完成此項。

## 2. Windows 正式實驗結果

| 指標 | Baseline | Enhanced |
|---|---:|---:|
| Dry run 測試數 | 28 | 128 |
| Mutants | 270 | 270 |
| Killed | 147 | 243 |
| Timeout | 12 | 14 |
| Survived | 49 | 12 |
| NoCoverage | 62 | 1 |
| Errors | 0 | 0 |
| Stryker score，包含 Timeout | 58.89% | 95.19% |
| Killed / 全部 mutants | 54.44% | 90.00% |

Stryker score = (Killed + Timeout) / (Killed + Timeout + Survived + NoCoverage)。本次無 Error。分數提升 36.30 個百分點；純 Killed 比例提升 35.56 個百分點。Timeout 必須獨立列出，不寫成全部由斷言殺死。

Coverage 依保存的兩份 coverage-summary.json／測試紀錄：

| 指標 | Baseline | Enhanced |
|---|---:|---:|
| Statements | 81.72% | 98.92% |
| Branches | 65.57% | 98.36% |
| Functions | 81.25% | 100% |
| Lines | 81.72% | 98.92% |

Baseline 執行耗時 7 分 42 秒，Enhanced 16 分 44 秒，只作單次執行紀錄，不主張穩定效能差異。Proposal 要求如比較 runtime，應在相同條件下各跑五次並報 median/range；目前未完成此項，因此不作速度優劣結論。

## 3. 逐一配對結果

| Baseline 狀態 | Enhanced 狀態 | 數量 |
|---|---|---:|
| Killed | Killed | 147 |
| Survived | Killed | 41 |
| NoCoverage | Killed | 55 |
| Timeout | Timeout | 12 |
| Survived | Survived | 8 |
| NoCoverage | Survived | 4 |
| NoCoverage | Timeout | 2 |
| NoCoverage | NoCoverage | 1 |

沒有 baseline Killed 退回 Survived 的案例。不能將 Survived 數量少 37 說成只有 37 個 mutants 被新測試殺死；實際有 41 個 Survived 和 55 個 NoCoverage 轉為 Killed。全部 270 列配對見 mutant-transitions.csv。killedBy 欄為 Enhanced 報告的測試 ID，並非跨報告穩定 ID。

## 4. 相鄰預約的完整追溯案例

合約規定半開區間：newStart < existingEnd 且 newEnd > existingStart。兩個預約只在端點相接時允許建立。

| Mutant ID | 位置 | 突變 | Baseline | Enhanced | 報告記載的殺死測試 |
|---|---|---|---|---|---|
| 137 | app.js:87 | newStart < existingEnd 改成 <= | NoCoverage | Killed | bookings-overlap.test.js 的 user1 accepts adjacent after，測試 ID 8 |
| 140 | app.js:88 | newEnd > existingStart 改成 >= | NoCoverage | Killed | bookings-overlap.test.js 的 user1 accepts adjacent before，測試 ID 7 |

Baseline 的正常建立案例未在已有預約後建立相鄰預約。Enhanced 使邊界真的到達、影響判斷，並由 201 成功與狀態相關斷言觀察差異。這是規則、baseline 缺口、邊界輸入、斷言與實測 mutant 結果的連結，適合放進簡報。

## 5. 12 個 Survived 與 1 個 NoCoverage 分析

以下區分確定可被反例辨識的測試缺口，以及限定範圍的等價候選。沒有刪除 mutants、改動分母或宣稱已獲得「調整後完美分數」。

| ID | 位置／突變 | 判斷及依據 | 後續 |
|---|---|---|---|
| 16 | app.js:22 空 bookings 改為含一個字串 | HTTP 可觀察行為的等價候選：合法 userId 下，字串的 userId/status/id 都是 undefined，無法進入清單、衝突或依 ID 取得。仍增加內部元素，不能聲稱內部狀態完全相同。 | 保留原始 score；限定於目前五端點、無內部儲存觀察的範圍說明。 |
| 55 | app.js:51 移除 typeof body === object | JSON 輸入範圍的等價候選：null 先被排除、array 另被排除，其他 JSON primitive 無法同時具有三個指定 own keys。 | 不為了殺死它暴露內部路由或改變 API。 |
| 61 | app.js:54 every 改成 some | 確認的 HTTP 測試缺口。原案例缺欄位時數量少於三；多欄位時數量多於三，先被長度檢查擋下。剛好三欄但替換一個名稱會產生錯誤的錯誤碼。 | 新增三個 substituted-key 案例，斷言 INVALID_BODY、空清單與下一個 ID b1。 |
| 209 | http-errors.js:2 無 Content-Type 的 fallback 空字串改成非 JSON 字串 | HTTP 行為的等價候選：兩種 fallback 最後都不等於 application/json，均回 415，且不改狀態。 | 不把 fallback 的字面值本身當產品要求。 |
| 211 | http-errors.js:3 移除 trim | 確認的相容性測試缺口。application/json ; charset=utf-8 原實作回 201，突變回 415。 | 新增 media type 大小寫／參數及分號前空白案例；屬既有正規化行為驗證。 |
| 226 | http-errors.js:17 錯誤類型判斷改成 true | 確認的 helper 測試缺口：目前 HTTP 測試只送 parse error，沒有直接驗證其他錯誤的轉交。 | 直接呼叫 jsonErrorHandler，要求 next 收到同一 err，res 不被寫入。 |
| 233 | http-errors.js:21 移除 next(err)，NoCoverage | 與 226 相同的責任缺口，原本完全未走到其他錯誤分支。 | 同一直接 helper test 可觀察未呼叫 next。 |
| 254 | timestamp.js:5 非字串判斷改成 false | 在 JSON wire input 範圍可能受其他檢查遮蔽，但不是 exported helper 的全域等價突變。new String(validTimestamp) 是物件，突變會接受。 | 新增 boxed String 的 helper test，明確與 HTTP 測試區分。 |
| 257 | timestamp.js:5 移除非字串 return 區塊 | 與 254 相同，boxed String 是可辨識反例。 | 同一 helper test 可殺死。 |
| 260 | timestamp.js:9 跳過 regex 條件 | 目前 primitive-string 範圍的等價候選：後續仍要求有限 Date 與 toISOString() 嚴格等於 canonical；canonical 僅允許整秒補 .000Z 或原字串，限制接受格式。 | 保留分數；保留 regex 作清楚的輸入防線，不因 coverage 變更實作。 |
| 261 | timestamp.js:9 移除 regex 拒絕區塊 | 與 260 同樣受到最終 canonical equality 限制。 | 同上；不聲稱已做完所有字串的窮舉。 |
| 235 | timestamp.js:2 regex 移除起始錨點 | 等價候選：額外前綴即使通過較寬 regex，仍不能符合完整 ISO canonical equality。 | 限定目前 parser 與 primitive-string 輸入，保留原始 score。 |
| 236 | timestamp.js:2 regex 移除結束錨點 | 等價候選：額外後綴不能符合完整 canonical equality。 | 同上。 |

等價候選是依實作與輸入範圍的推論，不能當成全部經自動證明的事實。新增 boxed String unit case 不代表 JSON HTTP 用戶能送出 boxed object，也不代表修改 API 合約。

## 6. Timeout 分析

Enhanced 的 14 個 Timeout mutants 均為移除 middleware／route handler 區塊，或移除 next／最終送出回應的呼叫。這符合「請求未被完成」的程式層原因，仍需要實際診斷，不能直接當成環境太慢。

在本次 Linux 副本額外逐一套用這 14 個突變，對對應端點使用 Supertest response=500ms、deadline=1000ms 的診斷。14 個都得到 ECONNABORTED 與 Response timeout of 500ms exceeded。GET/cancel 已存在預約的案例先建立 b1。結果見 linux-timeout-diagnostics.json。此診斷支持失去回應的解釋，但不是用新設定重跑的正式 Stryker 分數，也不覆寫 Windows 原始結果。

| ID | 位置 | 被移除的責任 |
|---|---|---|
| 0 | app.js:9 | requireUser 整個 body |
| 14 | app.js:17 | requireUser 的 next() |
| 28 | app.js:32 | GET /bookings handler body |
| 34 | app.js:37 | GET /bookings 回應 |
| 39 | app.js:45 | POST /bookings handler body |
| 152 | app.js:107 | POST /bookings 回應 |
| 155 | app.js:111 | GET /bookings/:id handler body |
| 172 | app.js:124 | GET /bookings/:id 回應 |
| 175 | app.js:127 | cancel handler body |
| 200 | app.js:146 | cancel 回應 |
| 204 | http-errors.js:1 | requireJsonContentType body |
| 220 | http-errors.js:9 | requireJsonContentType 的 next() |
| 221 | http-errors.js:12 | 404 handler body |
| 225 | http-errors.js:16 | JSON error handler body |

## 7. 本次新增測試與 Linux 驗證結果

新增 mutation-followup.test.js，共 7 tests：3 個替換欄位名稱、2 個 Content-Type 格式、1 個 boxed String、1 個非 parse error 轉交。沒有改動 app.js、timestamp.js、http-errors.js 或既有十四個測試檔。

Linux 副本環境：Node v24.22.3、npm 11.19.1，使用上傳 lockfile 執行 npm ci --ignore-scripts --no-audit --no-fund。這與使用者 Windows 的 Node/npm 版本不同，故分別標示。

實測：十五個 suites、135 tests 全通過。另逐一手動套用報告中的六個具體突變，僅執行新測試檔：61、211、254、257、226、233 全部因預期的斷言差異而失敗，非語法或模組載入失敗。各 mutant 原碼均在驗證後還原，原始附件未修改。紀錄見 linux-mutant-*-followup.log 與 linux-targeted-mutant-results.json。

這是「mutation-guided follow-up」，不是重建過去的 TDD Red-Green。未在 Linux 重跑完整 Stryker，因此不能將 135 tests 的正式 mutation score 填成預估值。需要使用者 Windows 驗證新增測試，並另存 follow-up mutation 報告。原有 28 vs 128 比較必須保留。

## 8. 尚未完成與限制

1. Windows 上執行新增 7 tests，再量測 135 tests 的 follow-up coverage／mutation，獨立保存，不取代 enhanced 128 的原始報告。
2. 核對 baseline tag 測試檔內容、保存兩組實驗設定與 dependency lockfile、提交尚未提交的 evidence。
3. GitHub repository、Issues、PR、CI 與 README 需依題目要求完成；不補造過去活動。
4. 由 git history 整理 tests vs code 圖，確認安全重構範例並保存前後測試證據。
5. 完成 Test Strategy、AI process statement、期末報告、簡報與示範備援影片。
6. 當前 128 tests 主要為 HTTP integration；新增檔才含兩個直接 helper unit tests。不要把所有測試都稱為 unit tests。
7. 無正式 concurrency、持久化或 production authentication 保證；這些是 proposal 已明列排除的範圍。
