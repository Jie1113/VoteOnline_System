// API 基礎 URL - 使用相對路徑，適應不同部署環境
const API_BASE_URL = 'https://localhost:7033/api';

// DOM 元素
let voteItemsContainer;
let voteForm;
let errorMessage;
let successMessage;
let submitButton;

// 投票項目資料
let voteItems = [];

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    voteItemsContainer = document.getElementById('vote-items-container');
    voteForm = document.getElementById('vote-form');
    errorMessage = document.getElementById('error-message');
    successMessage = document.getElementById('success-message');
    submitButton = document.getElementById('submit-button');

    loadVoteItems();
    voteForm.addEventListener('submit', handleSubmit);
});

/**
 * 載入所有投票項目
 */
async function loadVoteItems() {
    try {
        showLoading();
        hideMessages();

        const response = await fetch(`${API_BASE_URL}/VoteItems`);

        if (!response.ok) {
            throw new Error(`HTTP 錯誤！狀態碼: ${response.status}`);
        }

        voteItems = await response.json();
        renderVoteItems();
    } catch (error) {
        console.error('載入投票項目失敗:', error);
        showError('無法載入投票項目，請稍後再試。');
        voteItemsContainer.innerHTML = '<p class="loading">載入失敗</p>';
    }
}

/**
 * 渲染投票項目列表
 */
function renderVoteItems() {
    if (!voteItems || voteItems.length === 0) {
        voteItemsContainer.innerHTML = '<p class="loading">目前沒有可投票的項目</p>';
        submitButton.disabled = true;
        return;
    }

    voteItemsContainer.innerHTML = '';
    submitButton.disabled = false;

    voteItems.forEach(item => {
        const voteItemDiv = createVoteItemElement(item);
        voteItemsContainer.appendChild(voteItemDiv);
    });
}

/**
 * 創建投票項目元素
 */
function createVoteItemElement(item) {
    const div = document.createElement('div');
    div.className = 'vote-item';
    div.dataset.id = item.id;

    const header = document.createElement('div');
    header.className = 'vote-item-header';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `vote-${item.id}`;
    checkbox.name = 'voteItems';
    checkbox.value = item.id;
    checkbox.addEventListener('change', () => {
        div.classList.toggle('selected', checkbox.checked);
    });

    const content = document.createElement('div');
    content.className = 'vote-item-content';

    const label = document.createElement('label');
    label.htmlFor = `vote-${item.id}`;
    label.style.cursor = 'pointer';
    label.style.flex = '1';

    const name = document.createElement('div');
    name.className = 'vote-item-name';
    name.textContent = item.name;

    const description = document.createElement('div');
    description.className = 'vote-item-description';
    description.textContent = item.description || '無描述';

    const count = document.createElement('span');
    count.className = 'vote-item-count';
    count.id = `count-${item.id}`;
    count.textContent = `目前票數: ${item.voteCount}`;

    label.appendChild(name);
    label.appendChild(description);
    label.appendChild(count);

    content.appendChild(label);
    header.appendChild(checkbox);
    header.appendChild(content);
    div.appendChild(header);

    // 點擊整個卡片也能選擇（排除已有事件的子元素）
    div.addEventListener('click', (e) => {
        if (e.target !== checkbox && e.target.tagName !== 'LABEL') {
            checkbox.checked = !checkbox.checked;
            div.classList.toggle('selected', checkbox.checked);
        }
    });

    return div;
}

/**
 * 處理表單提交
 */
async function handleSubmit(event) {
    event.preventDefault();

    hideMessages();

    const selectedCheckboxes = document.querySelectorAll('input[name="voteItems"]:checked');

    if (selectedCheckboxes.length === 0) {
        showError('請至少選擇一個投票項目！');
        return;
    }

    const voteItemIds = Array.from(selectedCheckboxes).map(cb => parseInt(cb.value));

    try {
        submitButton.disabled = true;
        submitButton.textContent = '提交中...';

        const response = await fetch(`${API_BASE_URL}/votes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ voteItemIds })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.message || `HTTP 錯誤！狀態碼: ${response.status}`);
        }

        const result = await response.json();

        showSuccess('投票成功！感謝您的參與。');

        // 修正：優先用回傳資料更新票數，避免不必要的重新載入
        if (result.updatedItems && Array.isArray(result.updatedItems) && result.updatedItems.length > 0 && typeof result.updatedItems[0] === 'object') {
            updateVoteCounts(result.updatedItems);
        } else {
            // 無法就地更新時才重新載入，但保留已勾選狀態不清除
            await loadVoteItems();
        }

        // 清除勾選狀態
        selectedCheckboxes.forEach(cb => {
            cb.checked = false;
            const voteItem = cb.closest('.vote-item');
            if (voteItem) voteItem.classList.remove('selected');
        });

    } catch (error) {
        console.error('提交投票失敗:', error);
        showError(error.message || '提交投票失敗，請稍後再試。');
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = '提交投票';
    }
}

/**
 * 就地更新票數顯示（不重新渲染整個列表）
 */
function updateVoteCounts(updatedItems) {
    updatedItems.forEach(item => {
        const countElement = document.getElementById(`count-${item.id}`);
        if (countElement) {
            countElement.textContent = `目前票數: ${item.voteCount}`;
            // 觸發動畫
            countElement.classList.remove('count-updated');
            void countElement.offsetWidth; // reflow
            countElement.classList.add('count-updated');
        }
    });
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
    voteItemsContainer.innerHTML = '<p class="loading">載入中...</p>';
}