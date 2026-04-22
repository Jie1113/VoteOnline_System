# 線上投票系統 (Online Voting System)

一個功能完整的線上投票系統，採用前後端分離架構，支援複選投票、即時票數更新與後台管理功能。

## 專案特色

- 前後端分離架構
- RESTful API 設計
- 三層式架構（Controller → Service → Repository）
- 支援複選投票
- 即時票數更新
- 完整的後台管理介面
- 資料驗證與錯誤處理
- 交易處理確保資料一致性

## 技術架構

### 後端
- **框架**: ASP.NET Core 8.0 Web API
- **資料庫**: SQL Server
- **ORM**: Entity Framework Core
- **架構模式**: 三層式架構（Controller、Service、Repository）

### 前端
- **技術**: HTML5、CSS3、原生 JavaScript
- **API 通訊**: Fetch API
- **UI 設計**: 響應式設計、現代化介面

### 資料庫結構
```sql
VoteItems
├── Id (INT, PRIMARY KEY)
├── Name (NVARCHAR(200), NOT NULL)
├── Description (NVARCHAR(1000))
├── VoteCount (INT, DEFAULT 0)
├── CreatedAt (DATETIME2)
└── UpdatedAt (DATETIME2)
```

## 功能說明

### 前台投票介面 (index.html)
- 顯示所有投票項目與當前票數
- 支援複選投票（可同時選擇多個項目）
- 即時更新票數顯示
- 投票驗證（至少選擇一項）
- 友善的錯誤提示

### 後台管理介面 (admin.html)
- 新增投票項目
- 編輯現有項目（名稱、描述）
- 刪除投票項目（含確認對話框）
- 即時顯示票數統計
- 字數統計與限制提示

## API 端點

| 方法 | 路由 | 說明 |
|------|------|------|
| GET | `/api/voteitems` | 取得所有投票項目 |
| POST | `/api/voteitems` | 新增投票項目 |
| PUT | `/api/voteitems/{id}` | 更新投票項目 |
| DELETE | `/api/voteitems/{id}` | 刪除投票項目 |
| POST | `/api/votes` | 提交投票 |

### API 請求範例

**新增投票項目**
```json
POST /api/voteitems
{
  "name": "選項 A",
  "description": "這是選項 A 的描述"
}
```

**提交投票**
```json
POST /api/votes
{
  "voteItemIds": [1, 2, 3]
}
```

**更新投票項目**
```json
PUT /api/voteitems/1
{
  "name": "更新後的選項 A",
  "description": "更新後的描述"
}
```

## 快速開始

### 環境需求
- .NET 8.0 SDK
- SQL Server (LocalDB 或完整版)
- 現代瀏覽器（Chrome、Firefox、Edge）

### 後端設定

1. 進入後端專案目錄
```bash
cd VoteService/VoteService
```

2. 更新資料庫連線字串（appsettings.json）
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=VotingDB;Trusted_Connection=true;TrustServerCertificate=true"
  }
}
```

3. 執行資料庫遷移
```bash
dotnet ef database update
```

4. 啟動後端服務
```bash
dotnet run
```

後端預設運行於 `https://localhost:7033`

### 前端設定

1. 更新 API 基礎 URL（如需要）
   - 編輯 `js/script.js` 和 `js/admin-script.js`
   - 修改 `API_BASE_URL` 常數

2. 使用瀏覽器開啟
   - 投票頁面: `index.html`
   - 管理頁面: `admin.html`

或使用本地伺服器（推薦）
```bash
# 使用 Python
python -m http.server 8000

# 使用 Node.js (http-server)
npx http-server -p 8000
```

然後訪問 `http://localhost:8000`

## 專案結構

```
online-voting-system/
├── VoteService/                    # 後端專案
│   └── VoteService/
│       ├── Controllers/            # API 控制器
│       │   ├── VoteItemsController.cs
│       │   └── VotesController.cs
│       ├── Services/               # 業務邏輯層
│       │   ├── IVotingService.cs
│       │   └── VotingService.cs
│       ├── Repositories/           # 資料存取層
│       │   ├── IVoteItemRepository.cs
│       │   └── VoteItemRepository.cs
│       ├── Models/                 # 資料模型與 DTOs
│       │   ├── VoteItem.cs
│       │   └── VoteItemDto.cs
│       ├── Data/                   # 資料庫上下文
│       │   └── VotingContext.cs
│       └── Migrations/             # EF Core 遷移檔案
├── css/                            # 前端樣式
│   ├── style.css
│   └── admin-style.css
├── js/                             # 前端腳本
│   ├── script.js
│   └── admin-script.js
├── index.html                      # 投票頁面
├── admin.html                      # 管理頁面
├── specs/                          # 需求與設計文件
│   └── online-voting-system/
│       ├── requirements.md
│       └── design.md
└── README.md
```

## 資料驗證規則

### 投票項目
- 名稱: 必填，不可只含空格，最多 200 字元
- 描述: 選填，最多 1000 字元
- 票數: 自動初始化為 0，不可為負數

### 投票提交
- 至少選擇一個項目
- 所選項目 ID 必須存在於資料庫
- 使用交易確保所有票數同時更新或全部回滾

## 錯誤處理

系統提供統一的錯誤回應格式：

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "項目名稱不能為空"
  }
}
```

### HTTP 狀態碼
- `200 OK`: 成功取得資源
- `201 Created`: 成功建立資源
- `204 No Content`: 成功更新/刪除資源
- `400 Bad Request`: 請求驗證失敗
- `404 Not Found`: 資源不存在
- `500 Internal Server Error`: 伺服器錯誤

## 安全性考量

- CORS 設定（開發環境允許所有來源，生產環境需限制）
- SQL Injection 防護（使用 EF Core 參數化查詢）
- 資料庫約束（CHECK CONSTRAINT）
- 輸入驗證（前後端雙重驗證）

## 開發指南

### 新增 API 端點
1. 在 `Controllers` 新增控制器方法
2. 在 `Services` 實作業務邏輯
3. 在 `Repositories` 新增資料存取方法
4. 更新前端 JavaScript 呼叫新端點

### 資料庫遷移
```bash
# 新增遷移
dotnet ef migrations add MigrationName

# 更新資料庫
dotnet ef database update

# 回滾遷移
dotnet ef database update PreviousMigrationName
```

### 功能測試
- 新增項目（正常、空名稱、超長名稱）
- 編輯項目（正常、不存在的 ID）
- 刪除項目（正常、不存在的 ID）
- 投票（單選、複選、未選、不存在的 ID）
- 票數正確性（投票後票數 +1）

### 邊界測試
- 名稱長度 200 字元
- 描述長度 1000 字元
- 同時投票多個項目
- 票數不會變成負數
