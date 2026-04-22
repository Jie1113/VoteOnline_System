# Requirements: 線上投票系統

## 術語

| 術語 | 說明 |
|------|------|
| Vote_Item | 投票項目 |
| Admin_Panel | 後台管理介面 |
| Voting_Interface | 前台投票介面 |
| Backend_API | 後端 RESTful API |

---

## 功能需求

### 1. 後台管理（Admin_Panel）

- 顯示所有投票項目列表
- 可新增、編輯、刪除投票項目
- 名稱為空時拒絕操作並顯示錯誤訊息

### 2. 前台投票（Voting_Interface）

- 顯示所有投票項目與當前票數
- 支援複選（可同時投票給多個項目）
- 投票成功後即時更新票數
- 未選任何項目時拒絕提交

### 3. RESTful API

- GET / POST / PUT / DELETE 操作 Vote_Item
- POST 端點提交投票
- 成功回傳 200/201，失敗回傳 400/404/500 + 錯誤訊息

### 4. 三層式架構

```
Controller（展示層）→ Service（業務邏輯層）→ Repository（資料層）
                              ↕
                        Common Layer（Models, DTOs）
```

- 各層單向依賴（上層依賴下層）
- Controller 不直接操作資料庫

### 5. 資料驗證

- 項目名稱：不可為空、不可只含空格、最多 200 字
- 投票請求：至少選一項、所選 ID 必須存在

### 6. 資料持久化

- 使用關聯式資料庫（SQL Server / MySQL / PostgreSQL）
- 儲存欄位：Id、Name、Description、VoteCount
- 投票操作使用交易確保一致性

### 7. 錯誤處理

- 後端：記錄錯誤日誌，回傳友善錯誤訊息
- 前端：顯示具體錯誤訊息給使用者