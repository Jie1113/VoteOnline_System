// API 基礎 URL - 使用相對路徑，適應不同部署環境
const API_BASE_URL = 'https://localhost:7033/api';

// DOM 元素
let itemsContainer;
let addForm;
let editForm;
let editModal;
let deleteModal;
let errorMessage;
let successMessage;

// 表單輸入元素
let addNameInput, addDescriptionInput;
let editIdInput, editNameInput, editDescriptionInput;

// 字數統計元素
let addNameCount, addDescriptionCount;
let editNameCount, editDescriptionCount;

// 刪除相關
let deleteItemId = null;
let deleteItemName = '';
let isDeleting = false; // 防止重複提交

// 投票項目資料
let voteItems = [];

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    itemsContainer = document.getElementById('items-container');
    addForm = document.getElementById('add-form');
    editForm = document.getElementById('edit-form');
    editModal = document.getElementById('edit-modal');
    deleteModal = document.getElementById('delete-modal');
    errorMessage = document.getElementById('error-message');
    successMessage = document.getElementById('success-message');

    addNameInput = document.getElementById('add-name');
    addDescriptionInput = document.getElementById('add-description');
    editIdInput = document.getElementById('edit-id');
    editNameInput = document.getElementById('edit-name');
    editDescriptionInput = document.getElementById('edit-description');

    addNameCount = document.getElementById('add-name-count');
    addDescriptionCount = document.getElementById('add-description-count');
    editNameCount = document.getElementById('edit-name-count');
    editDescriptionCount = document.getElementById('edit-description-count');

    loadVoteItems();

    addForm.addEventListener('submit', handleAddSubmit);
    editForm.addEventListener('submit', handleEditSubmit);

    addNameInput.addEventListener('input', () => updateCharCount(addNameInput, addNameCount, 200));
    addDescriptionInput.addEventListener('input', () => updateCharCount(addDescriptionInput, addDescriptionCount, 1000));
    editNameInput.addEventListener('input', () => updateCharCount(editNameInput, editNameCount, 200));
    editDescriptionInput.addEventListener('input', () => updateCharCount(editDescriptionInput, editDescriptionCount, 1000));

    document.getElementById('close-edit-modal').addEventListener('click', closeEditModal);
    document.getElementById('cancel-edit').addEventListener('click', closeEditModal);
    document.getElementById('close-delete-modal').addEventListener('click', closeDeleteModal);
    document.getElementById('cancel-delete').addEventListener('click', closeDeleteModal);
    document.getElementById('confirm-delete').addEventListener('click', handleDeleteConfirm);

    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) closeEditModal();
    });
    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) closeDeleteModal();
    });
});

/**
 * 載入所有投票項目
 */
async function loadVoteItems() {
    try {
        showLoading();
        hideMessages();

        const response = await fetch(`${API_BASE_URL}/voteitems`);

        if (!response.ok) {
            throw new Error(`HTTP 錯誤！狀態碼: ${response.status}`);
        }

        voteItems = await response.json();
        renderVoteItems();
    } catch (error) {
        console.error('載入投票項目失敗:', error);
        showError('無法載入投票項目，請稍後再試。');
        itemsContainer.innerHTML = '<p class="loading">載入失敗</p>';
    }
}

/**
 * 渲染投票項目列表
 */
function renderVoteItems() {
    if (!voteItems || voteItems.length === 0) {
        itemsContainer.innerHTML = '<p class="loading">目前沒有投票項目</p>';
        return;
    }

    itemsContainer.innerHTML = '';
    voteItems.forEach(item => {
        itemsContainer.appendChild(createItemCard(item));
    });
}

/**
 * 創建項目卡片元素
 */
function createItemCard(item) {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.dataset.id = item.id;

    const header = document.createElement('div');
    header.className = 'item-header';

    const info = document.createElement('div');
    info.className = 'item-info';

    const name = document.createElement('div');
    name.className = 'item-name';
    name.textContent = item.name;

    const description = document.createElement('div');
    description.className = 'item-description';
    description.textContent = item.description || '無描述';

    const meta = document.createElement('div');
    meta.className = 'item-meta';

    const count = document.createElement('span');
    count.className = 'item-count';
    count.textContent = `票數: ${item.voteCount}`;
    meta.appendChild(count);

    info.appendChild(name);
    info.appendChild(description);
    info.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'item-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn btn-small btn-edit';
    editBtn.type = 'button';
    editBtn.innerHTML = '<span class="btn-icon">✏️</span> 編輯';
    editBtn.addEventListener('click', () => openEditModal(item));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn btn-small btn-delete';
    deleteBtn.type = 'button';
    deleteBtn.innerHTML = '<span class="btn-icon">🗑</span> 刪除';
    deleteBtn.addEventListener('click', () => openDeleteModal(item));

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    header.appendChild(info);
    header.appendChild(actions);
    card.appendChild(header);

    return card;
}

/**
 * 處理新增表單提交
 */
async function handleAddSubmit(event) {
    event.preventDefault();
    hideMessages();

    const name = addNameInput.value.trim();
    const description = addDescriptionInput.value.trim();

    if (!validateName(name)) return;

    const submitButton = addForm.querySelector('button[type="submit"]');

    try {
        submitButton.disabled = true;
        submitButton.textContent = '新增中...';

        const response = await fetch(`${API_BASE_URL}/voteitems`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, description })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.message || errorData?.error?.message || `HTTP 錯誤！狀態碼: ${response.status}`);
        }

        showSuccess('投票項目新增成功！');
        addForm.reset();
        updateCharCount(addNameInput, addNameCount, 200);
        updateCharCount(addDescriptionInput, addDescriptionCount, 1000);
        await loadVoteItems();

    } catch (error) {
        console.error('新增投票項目失敗:', error);
        showError(error.message || '新增投票項目失敗，請稍後再試。');
    } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = '<span class="btn-icon">+</span> 新增項目';
    }
}

/**
 * 打開編輯模態框
 */
function openEditModal(item) {
    editIdInput.value = item.id;
    editNameInput.value = item.name;
    editDescriptionInput.value = item.description || '';

    updateCharCount(editNameInput, editNameCount, 200);
    updateCharCount(editDescriptionInput, editDescriptionCount, 1000);

    editModal.classList.remove('hidden');
    editNameInput.focus();
}

/**
 * 關閉編輯模態框
 */
function closeEditModal() {
    editModal.classList.add('hidden');
    editForm.reset();
}

/**
 * 處理編輯表單提交
 */
async function handleEditSubmit(event) {
    event.preventDefault();
    hideMessages();

    const id = parseInt(editIdInput.value);
    const name = editNameInput.value.trim();
    const description = editDescriptionInput.value.trim();

    if (!validateName(name)) return;

    const submitButton = editForm.querySelector('button[type="submit"]');

    try {
        submitButton.disabled = true;
        submitButton.textContent = '儲存中...';

        const response = await fetch(`${API_BASE_URL}/voteitems/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, description })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.message || errorData?.error?.message || `HTTP 錯誤！狀態碼: ${response.status}`);
        }

        showSuccess('投票項目更新成功！');
        closeEditModal();
        await loadVoteItems();

    } catch (error) {
        console.error('更新投票項目失敗:', error);
        showError(error.message || '更新投票項目失敗，請稍後再試。');
    } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = '<span class="btn-icon">✓</span> 儲存變更';
    }
}

/**
 * 打開刪除確認模態框
 */
function openDeleteModal(item) {
    deleteItemId = item.id;
    deleteItemName = item.name;
    document.getElementById('delete-item-name').textContent = item.name;
    deleteModal.classList.remove('hidden');
}

/**
 * 關閉刪除確認模態框
 */
function closeDeleteModal() {
    deleteModal.classList.add('hidden');
    deleteItemId = null;
    deleteItemName = '';
}

/**
 * 處理刪除確認（含防重複提交保護）
 */
async function handleDeleteConfirm() {
    if (!deleteItemId || isDeleting) return;

    hideMessages();
    isDeleting = true;

    const confirmButton = document.getElementById('confirm-delete');

    try {
        confirmButton.disabled = true;
        confirmButton.textContent = '刪除中...';

        const response = await fetch(`${API_BASE_URL}/voteitems/${deleteItemId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.message || errorData?.error?.message || `HTTP 錯誤！狀態碼: ${response.status}`);
        }

        showSuccess(`投票項目「${deleteItemName}」已刪除。`);
        await loadVoteItems();

    } catch (error) {
        console.error('刪除投票項目失敗:', error);
        showError(error.message || '刪除投票項目失敗，請稍後再試。');
    } finally {
        isDeleting = false;
        confirmButton.disabled = false;
        confirmButton.innerHTML = '<span class="btn-icon">🗑</span> 確認刪除';
         if (!errorMessage.classList.contains('hidden')) {
            // 如果有錯誤訊息，不關閉模態框(讓用戶看到錯誤）
            return;
        }
        closeDeleteModal();
    }
}

/**
 * 驗證項目名稱
 * 修正：合併重複判斷（.trim() 已在呼叫前處理，空字串判斷即可）
 */
function validateName(name) {
    if (!name || name.length === 0) {
        showError('項目名稱不能為空，或不能只包含空格！');
        return false;
    }
    if (name.length > 200) {
        showError('項目名稱不能超過 200 個字元！');
        return false;
    }
    return true;
}

/**
 * 更新字數統計
 */
function updateCharCount(input, countElement, maxLength) {
    const currentLength = input.value.length;
    countElement.textContent = `${currentLength}/${maxLength}`;
    countElement.style.color = currentLength > maxLength * 0.9 ? '#dc3545' : '#999';
}

/** 顯示錯誤訊息 */
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
    successMessage.classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/** 顯示成功訊息（3 秒後自動隱藏） */
function showSuccess(message) {
    successMessage.textContent = message;
    successMessage.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => successMessage.classList.add('hidden'), 3000);
}

/** 隱藏所有訊息 */
function hideMessages() {
    errorMessage.classList.add('hidden');
    successMessage.classList.add('hidden');
}

/** 顯示載入中 */
function showLoading() {
    itemsContainer.innerHTML = '<p class="loading">載入中...</p>';
}