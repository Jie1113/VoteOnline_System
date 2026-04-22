# Design Document: 線上投票系統

## 系統概覽

前後端分離架構。後端使用 C# ASP.NET Core 8.0 Web API，前端使用 HTML/CSS/JavaScript，資料庫使用 SQL Server
---

## 架構圖

```
前端 (HTML/CSS/JS)
    ├── index.html (投票介面)
    ├── admin.html (管理介面)
    ├── css/
    │   ├── style.css (投票頁面樣式)
    │   └── admin-style.css (管理頁面樣式)
    └── js/
        ├── script.js (投票邏輯)
        └── admin-script.js (管理邏輯)
    ↓ REST API (JSON over HTTPS)
ASP.NET Core Web API
    ├── Controllers  (展示層 - HTTP 請求處理)
    │   ├── VoteItemsController.cs
    │   │   ├── GET /api/voteitems (取得所有項目)
    │   │   ├── POST /api/voteitems (新增項目)
    │   │   ├── PUT /api/voteitems/{id} (更新項目)
    │   │   └── DELETE /api/voteitems/{id} (刪除項目)
    │   └── VotesController.cs
    │       └── POST /api/votes (提交投票)
    ├── Services (業務邏輯層)
    │   ├── IVotingService.cs (介面)
    │   └── VotingService.cs (投票邏輯、交易處理)
    ├── Repositories (資料存取層)
    │   ├── IVoteItemRepository.cs (介面)
    │   └── VoteItemRepository.cs (EF Core 資料庫操作)
    ├── Models (共用層 - 實體與 DTOs)
    │   ├── VoteItem.cs (資料庫實體)
    │   └── VoteItemDto.cs (所有 DTOs)
    │       ├── VoteItemDto (回傳用)
    │       ├── CreateVoteItemDto (新增用)
    │       ├── UpdateVoteItemDto (更新用)
    │       ├── SubmitVotesDto (投票用)
    │       ├── VoteResultDto (投票結果)
    │       └── ErrorResponse/ErrorDetail (錯誤回應)
    └── Data
        └── VotingContext.cs (EF Core DbContext)
    ↓ Entity Framework Core
SQL Server
    └── VoteItems 資料表
        ├── Id (INT, PRIMARY KEY, IDENTITY)
        ├── Name (NVARCHAR(200), NOT NULL)
        ├── Description (NVARCHAR(1000), NULL)
        ├── VoteCount (INT, NOT NULL, DEFAULT 0)
        ├── CreatedAt (DATETIME2, NOT NULL)
        ├── UpdatedAt (DATETIME2, NOT NULL)
        └── CONSTRAINTS
            ├── CK_Name_NotEmpty (名稱不可為空)
            └── CK_VoteCount_NonNeg (票數不可為負)
```

---

## API 端點規格

### 1. 取得所有投票項目
```
GET /api/voteitems
回應: 200 OK
[
  {
    "id": 1,
    "name": "選項 A",
    "description": "描述",
    "voteCount": 10
  }
]
```
**實作狀態**: ✅ 已實作 (VoteItemsController.GetAll)

### 2. 新增投票項目
```
POST /api/voteitems
請求 Body:
{
  "name": "選項 A",
  "description": "描述"
}

成功回應: 201 Created
失敗回應: 400 Bad Request (名稱為空或超長)
```
**實作狀態**: ✅ 已實作 (VoteItemsController.Create)
**驗證規則**:
- 名稱不可為空或只含空格
- 名稱最多 200 字元
- 描述最多 1000 字元（選填）

### 3. 更新投票項目
```
PUT /api/voteitems/{id}
請求 Body:
{
  "name": "更新後的名稱",
  "description": "更新後的描述"
}

成功回應: 204 No Content
失敗回應: 
  - 400 Bad Request (驗證失敗)
  - 404 Not Found (項目不存在)
```
**實作狀態**: ✅ 已實作 (VoteItemsController.Update)
**驗證規則**: 同新增項目

### 4. 刪除投票項目
```
DELETE /api/voteitems/{id}
成功回應: 204 No Content
```
**實作狀態**: ✅ 已實作 (VoteItemsController.Delete)
**注意**: 即使項目不存在也回傳 204（冪等性設計）

### 5. 提交投票
```
POST /api/votes
請求 Body:
{
  "voteItemIds": [1, 2, 3]
}

成功回應: 200 OK
{
  "success": true,
  "message": "投票成功",
  "updatedItems": [
    { "id": 1, "name": "選項 A", "voteCount": 11 },
    { "id": 2, "name": "選項 B", "voteCount": 8 }
  ]
}

失敗回應: 400 Bad Request
{
  "success": false,
  "message": "未選擇任何項目" 或 "部分項目不存在"
}
```
**實作狀態**: ✅ 已實作 (VotesController.Submit + VotingService)
**特性**:
- 支援複選（可同時投票給多個項目）
- 使用資料庫交易確保原子性
- 驗證所有 ID 必須存在，否則整筆拒絕
- 回傳更新後的票數供前端即時顯示

---

## 資料模型

### VoteItem 實體 (資料庫映射)
```csharp
public class VoteItem
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int VoteCount { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
```

### DTOs (資料傳輸物件)

**VoteItemDto** - 回傳給前端
```csharp
public class VoteItemDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int VoteCount { get; set; }
}
```

**CreateVoteItemDto** - 新增項目
```csharp
public class CreateVoteItemDto
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}
```

**UpdateVoteItemDto** - 更新項目
```csharp
public class UpdateVoteItemDto
{
    public string Name { get; set; }
    public string Description { get; set; }
}
```

**SubmitVotesDto** - 提交投票
```csharp
public class SubmitVotesDto
{
    public List<int> VoteItemIds { get; set; } = new();
}
```

**VoteResultDto** - 投票結果
```csharp
public class VoteResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public List<VoteItemDto> UpdatedItems { get; set; } = new();
}
```

**ErrorResponse** - 錯誤回應
```csharp
public class ErrorResponse
{
    public bool Success { get; set; } = false;
    public ErrorDetail Error { get; set; }
}

public class ErrorDetail
{
    public string Code { get; set; }
    public string Message { get; set; }
}
```

---

## 資料庫 Schema

```sql
CREATE TABLE VoteItems (
    Id          INT PRIMARY KEY IDENTITY(1,1),
    Name        NVARCHAR(200)  NOT NULL,
    Description NVARCHAR(1000) NULL,
    VoteCount   INT NOT NULL DEFAULT 0,
    CreatedAt   DATETIME2 NOT NULL DEFAULT GETDATE(),
    UpdatedAt   DATETIME2 NOT NULL DEFAULT GETDATE(),
    
    -- 約束條件
    CONSTRAINT CK_Name_NotEmpty CHECK (LEN(TRIM(Name)) > 0),
    CONSTRAINT CK_VoteCount_NonNeg CHECK (VoteCount >= 0)
);
```

**實作方式**: 使用 EF Core Code First + Migrations
- `VotingContext.OnModelCreating` 設定約束
- Migrations 資料夾包含所有遷移記錄

---

## 三層架構實作細節

### Controller 層 (展示層)
**職責**:
- 接收 HTTP 請求
- 資料驗證（名稱非空、長度限制）
- 呼叫 Service/Repository
- 格式化 HTTP 回應

**實作檔案**:
- `VoteItemsController.cs`: CRUD 操作
- `VotesController.cs`: 投票提交

**設計原則**:
- 不直接操作 DbContext
- 統一錯誤回應格式
- 使用 async/await

### Service 層 (業務邏輯層)
**職責**:
- 投票業務邏輯
- 交易管理
- 複雜驗證（如檢查所有 ID 是否存在）

**實作檔案**:
- `IVotingService.cs`: 介面定義
- `VotingService.cs`: 投票邏輯實作

### Repository 層 (資料存取層)
**職責**:
- 封裝 EF Core 資料庫操作
- 提供 CRUD 介面

**實作檔案**:
- `IVoteItemRepository.cs`: 介面定義
- `VoteItemRepository.cs`: EF Core 實作

**介面方法**:
```csharp
Task<IEnumerable<VoteItem>> GetAllAsync();
Task<VoteItem?> GetByIdAsync(int id);
Task AddAsync(VoteItem item);
Task UpdateAsync(VoteItem item);
Task DeleteAsync(int id);
Task<bool> ExistsAsync(int id);
Task SaveChangesAsync();
```

---

## 資料驗證策略

### 後端驗證 (Controller 層)
```csharp
// 名稱驗證
if (string.IsNullOrWhiteSpace(dto.Name))
    return BadRequest(new ErrorResponse { 
        Error = new ErrorDetail { 
            Code = "VALIDATION_ERROR", 
            Message = "項目名稱不能為空或只包含空格。" 
        }
    });

if (dto.Name.Length > 200)
    return BadRequest(new ErrorResponse { 
        Error = new ErrorDetail { 
            Code = "VALIDATION_ERROR", 
            Message = "項目名稱最多 200 字。" 
        }
    });
```

### 前端驗證 (JavaScript)
- HTML5 `required` 屬性
- `maxlength` 屬性限制輸入
- 即時字數統計顯示
- 提交前檢查至少選一項

### 資料庫約束
- `CHECK (LEN(TRIM(Name)) > 0)`: 確保名稱非空
- `CHECK (VoteCount >= 0)`: 確保票數非負

---

## 錯誤處理機制

### HTTP 狀態碼對應

| 狀態碼 | 情況 | 範例 |
|--------|------|------|
| 200 OK | 成功取得資源 | GET /api/voteitems |
| 201 Created | 成功建立資源 | POST /api/voteitems |
| 204 No Content | 成功更新/刪除 | PUT/DELETE /api/voteitems/{id} |
| 400 Bad Request | 驗證失敗 | 名稱為空、未選項目 |
| 404 Not Found | 資源不存在 | 更新不存在的項目 |
| 500 Internal Server Error | 伺服器錯誤 | 資料庫連線失敗 |

### 統一錯誤格式
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "項目名稱不能為空"
  }
}
```

**錯誤代碼**:
- `VALIDATION_ERROR`: 資料驗證失敗
- `NOT_FOUND`: 資源不存在
- `SERVER_ERROR`: 伺服器內部錯誤

### 前端錯誤顯示
- 頁面頂部顯示錯誤訊息（紅色背景）
- 成功訊息 3 秒後自動消失
- 錯誤訊息需手動關閉或執行新操作

---

## 前端實作細節

### index.html (投票介面)
**功能**:
- 顯示所有投票項目
- 複選框選擇（支援多選）
- 顯示當前票數
- 提交投票按鈕

**關鍵實作** (script.js):
```javascript
// 載入項目
async function loadVoteItems() {
    const response = await fetch(`${API_BASE_URL}/VoteItems`);
    voteItems = await response.json();
    renderVoteItems();
}

// 提交投票
async function handleSubmit(event) {
    event.preventDefault();
    const selectedCheckboxes = document.querySelectorAll('input[name="voteItems"]:checked');
    
    if (selectedCheckboxes.length === 0) {
        showError('請至少選擇一個投票項目！');
        return;
    }
    
    const voteItemIds = Array.from(selectedCheckboxes).map(cb => parseInt(cb.value));
    
    const response = await fetch(`${API_BASE_URL}/votes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voteItemIds })
    });
    
    const result = await response.json();
    updateVoteCounts(result.updatedItems); // 即時更新票數
}
```

### admin.html (管理介面)
**功能**:
- 新增項目表單
- 項目列表顯示
- 編輯模態框
- 刪除確認對話框
- 字數統計

**關鍵實作** (admin-script.js):
```javascript
// 新增項目
async function handleAddSubmit(event) {
    event.preventDefault();
    const name = addNameInput.value.trim();
    const description = addDescriptionInput.value.trim();
    
    const response = await fetch(`${API_BASE_URL}/voteitems`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description })
    });
    
    await loadVoteItems(); // 重新載入列表
}

// 更新項目
async function handleEditSubmit(event) {
    event.preventDefault();
    const id = parseInt(editIdInput.value);
    const name = editNameInput.value.trim();
    const description = editDescriptionInput.value.trim();
    
    const response = await fetch(`${API_BASE_URL}/voteitems/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description })
    });
    
    closeEditModal();
    await loadVoteItems();
}
```

---

## 安全性與最佳實踐

### CORS 設定
```csharp
// Program.cs
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});
```
**注意**: 生產環境限制特定網域

### SQL Injection 防護
- 使用 EF Core 參數化查詢
- 不使用字串拼接 SQL

### 輸入驗證
- 前後端雙重驗證
- 資料庫約束作為最後防線

### 交易處理
- 投票操作使用 `BeginTransactionAsync`
- 確保所有票數同時更新或全部回滾

---

## 部署考量

### 開發環境
- API: `https://localhost:7033`
- 前端: 直接開啟 HTML 或使用 `http-server`

### 生產環境
1. **後端**:
   - 部署到 Azure App Service / IIS
   - 設定正式的連線字串
   - 限制 CORS 來源
   - 啟用 HTTPS

2. **前端**:
   - 部署到靜態網站託管（Azure Static Web Apps、GitHub Pages）
   - 更新 `API_BASE_URL` 為正式 API 網址
   - 啟用 CDN 加速

3. **資料庫**:
   - 使用 Azure SQL Database 或正式 SQL Server
   - 設定備份策略
   - 監控效能

---

## 未來擴充

1. **身份驗證**: 加入使用者登入，限制每人投票次數
2. **投票期限**: 設定投票開始/結束時間
3. **結果視覺化**: 圖表顯示投票結果
4. **即時更新**: 使用 SignalR 推送票數變化
5. **投票類別**: 支援多個投票活動同時進行
6. **審計日誌**: 記錄所有操作歷史

---

