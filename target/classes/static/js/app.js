// ===== CONFIG =====
const API = '';
let token = localStorage.getItem('tf_token');
let currentUser = JSON.parse(localStorage.getItem('tf_user') || 'null');
let allTasks = [];
let deleteTargetId = null;
let currentView = 'dashboard';

// ===== API HELPERS =====
async function apiFetch(path, method = 'GET', body = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const opts = { method, headers };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(API + path, opts);
    if (res.status === 401) { logout(); return null; }
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    updatePageDate();
    if (token && currentUser) {
        showApp();
    } else {
        showAuthScreen();
    }
});

function updatePageDate() {
    const el = document.getElementById('page-date');
    if (el) {
        el.textContent = new Date().toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
    }
}

// ===== AUTH =====
function showAuthScreen() {
    document.getElementById('auth-screen').classList.remove('hidden');
    document.getElementById('app-screen').classList.add('hidden');
}

function showApp() {
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('app-screen').classList.remove('hidden');
    if (currentUser) {
        document.getElementById('sidebar-username').textContent = currentUser.fullName || currentUser.username;
        document.getElementById('user-avatar').textContent = (currentUser.fullName || currentUser.username)[0].toUpperCase();
    }
    loadDashboard();
}

function showLogin() {
    document.getElementById('login-form').classList.remove('hidden');
    document.getElementById('register-form').classList.add('hidden');
    clearErrors();
}

function showRegister() {
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('register-form').classList.remove('hidden');
    clearErrors();
}

function clearErrors() {
    ['login-error', 'register-error', 'register-success'].forEach(id => {
        const el = document.getElementById(id);
        if (el) { el.classList.add('hidden'); el.textContent = ''; }
    });
}

async function handleLogin() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const errEl = document.getElementById('login-error');

    if (!username || !password) {
        showError(errEl, 'Please enter username and password');
        return;
    }
    try {
        const data = await apiFetch('/api/auth/login', 'POST', { username, password });
        token = data.token;
        currentUser = { username: data.username, email: data.email, fullName: data.fullName };
        localStorage.setItem('tf_token', token);
        localStorage.setItem('tf_user', JSON.stringify(currentUser));
        showApp();
    } catch (e) {
        showError(errEl, e.message);
    }
}

async function handleRegister() {
    const fullName = document.getElementById('reg-fullname').value.trim();
    const username = document.getElementById('reg-username').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const errEl = document.getElementById('register-error');
    const successEl = document.getElementById('register-success');

    if (!username || !email || !password) {
        showError(errEl, 'Please fill in all required fields');
        return;
    }
    try {
        await apiFetch('/api/auth/register', 'POST', { username, email, password, fullName });
        successEl.textContent = '✓ Account created! You can now sign in.';
        successEl.classList.remove('hidden');
        setTimeout(() => showLogin(), 2000);
    } catch (e) {
        showError(errEl, e.message);
    }
}

function showError(el, msg) {
    el.textContent = msg;
    el.classList.remove('hidden');
}

function logout() {
    token = null; currentUser = null; allTasks = [];
    localStorage.removeItem('tf_token');
    localStorage.removeItem('tf_user');
    showAuthScreen();
}

// ===== NAVIGATION =====
function showView(viewName) {
    currentView = viewName;
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const view = document.getElementById(`view-${viewName}`);
    if (view) view.classList.add('active');
    const navItem = document.querySelector(`[data-view="${viewName}"]`);
    if (navItem) navItem.classList.add('active');

    const titles = { dashboard: 'Dashboard', tasks: 'All Tasks', overdue: 'Overdue Tasks', 'due-soon': 'Due Soon' };
    document.getElementById('page-title').textContent = titles[viewName] || viewName;

    if (viewName === 'tasks') renderTasksList(applyCurrentFilters());
    if (viewName === 'overdue') loadOverdue();
    if (viewName === 'due-soon') loadDueSoon();
    if (viewName === 'dashboard') loadDashboard();
}

// ===== DASHBOARD =====
async function loadDashboard() {
    try {
        const stats = await apiFetch('/api/tasks/dashboard');
        if (!stats) return;
        allTasks = await apiFetch('/api/tasks') || [];

        // Stat cards
        document.getElementById('stat-total').textContent = stats.totalTasks;
        document.getElementById('stat-completed').textContent = stats.completedTasks;
        document.getElementById('stat-pending').textContent = stats.pendingTasks;
        document.getElementById('stat-overdue').textContent = stats.overdueTasks;
        document.getElementById('stat-inprogress').textContent = stats.inProgressTasks;
        document.getElementById('stat-critical').textContent = stats.criticalTasks;

        // Badges
        document.getElementById('total-badge').textContent = stats.totalTasks || '';
        document.getElementById('overdue-badge').textContent = stats.overdueTasks || '';
        document.getElementById('due-soon-badge').textContent = stats.dueSoonTasks || '';

        // Completion rate
        const pct = Math.round(stats.completionRate);
        document.getElementById('completion-pct').textContent = pct + '%';
        document.getElementById('completion-fill').style.width = pct + '%';

        // Lists
        renderMiniList('recent-tasks', stats.recentTasks);
        renderMiniList('overdue-tasks-dash', stats.overdueSummary);
        renderMiniList('due-soon-dash', stats.upcomingTasks);

        // Notification banner
        showNotificationBanner(stats);
    } catch (e) {
        console.error('Dashboard error:', e);
    }
}

function showNotificationBanner(stats) {
    const banner = document.getElementById('notification-banner');
    const parts = [];
    if (stats.overdueTasks > 0) parts.push(`⚠ ${stats.overdueTasks} overdue task${stats.overdueTasks > 1 ? 's' : ''}`);
    if (stats.dueSoonTasks > 0) parts.push(`⏱ ${stats.dueSoonTasks} due within 2 days`);
    if (stats.criticalTasks > 0) parts.push(`🔴 ${stats.criticalTasks} critical task${stats.criticalTasks > 1 ? 's' : ''} pending`);
    if (parts.length > 0) {
        banner.textContent = parts.join('  •  ');
        banner.classList.remove('hidden');
    } else {
        banner.classList.add('hidden');
    }
}

function renderMiniList(containerId, tasks) {
    const el = document.getElementById(containerId);
    if (!el) return;
    if (!tasks || tasks.length === 0) {
        el.innerHTML = '<div class="empty-state">Nothing here</div>';
        return;
    }
    el.innerHTML = tasks.slice(0, 5).map(t => `
        <div class="mini-task" onclick="openEditModal(${t.id})">
            <span class="badge badge-priority-${t.priority}">${t.priority[0]}</span>
            <span class="mini-task-title">${escHtml(t.title)}</span>
            <span class="mini-task-due">${t.dueDate ? formatDate(t.dueDate) : ''}</span>
        </div>
    `).join('');
}

// ===== TASKS =====
async function loadOverdue() {
    const tasks = await apiFetch('/api/tasks/overdue') || [];
    document.getElementById('overdue-list').innerHTML = renderTaskCards(tasks);
}

async function loadDueSoon() {
    const tasks = await apiFetch('/api/tasks/due-soon') || [];
    document.getElementById('due-soon-list').innerHTML = renderTaskCards(tasks);
}

function renderTasksList(tasks) {
    const el = document.getElementById('tasks-list');
    const label = document.getElementById('task-count-label');
    if (label) label.textContent = `${tasks.length} task${tasks.length !== 1 ? 's' : ''}`;
    if (el) el.innerHTML = renderTaskCards(tasks);
}

function renderTaskCards(tasks) {
    if (!tasks || tasks.length === 0) {
        return '<div class="empty-state" style="padding:3rem;text-align:center;color:var(--text-3)">No tasks found</div>';
    }
    return tasks.map(t => `
        <div class="task-card priority-${t.priority} ${t.status === 'COMPLETED' ? 'completed' : ''} ${t.overdue ? 'overdue-card' : ''}" id="task-${t.id}">
            <div class="task-check" onclick="quickComplete(${t.id})" title="Mark complete">
                ${t.status === 'COMPLETED' ? '✓' : ''}
            </div>
            <div class="task-body">
                <div class="task-title">${escHtml(t.title)}</div>
                ${t.description ? `<div class="task-desc">${escHtml(t.description)}</div>` : ''}
                <div class="task-meta">
                    <span class="badge badge-priority-${t.priority}">${t.priority}</span>
                    <span class="badge badge-status-${t.status}">${t.status.replace('_', ' ')}</span>
                    ${t.dueDate ? `<span class="badge badge-due ${t.overdue ? 'overdue' : t.dueSoon ? 'soon' : ''}">📅 ${formatDate(t.dueDate)}</span>` : ''}
                    ${t.category ? `<span class="badge badge-category">${escHtml(t.category)}</span>` : ''}
                </div>
            </div>
            <div class="task-actions">
                <button class="btn-icon btn-sm" onclick="openEditModal(${t.id})" title="Edit">✎</button>
                <button class="btn-icon btn-sm" onclick="openDeleteModal(${t.id}, '${escHtml(t.title)}')" title="Delete" style="color:var(--red)">🗑</button>
            </div>
        </div>
    `).join('');
}

// ===== FILTERS =====
function applyCurrentFilters() {
    const status = document.getElementById('filter-status')?.value || '';
    const priority = document.getElementById('filter-priority')?.value || '';
    return allTasks.filter(t => {
        if (status && t.status !== status) return false;
        if (priority && t.priority !== priority) return false;
        return true;
    });
}

function applyFilters() {
    renderTasksList(applyCurrentFilters());
}

async function handleSearch(keyword) {
    if (keyword.length === 0) {
        renderTasksList(allTasks);
        return;
    }
    if (keyword.length < 2) return;
    const results = await apiFetch(`/api/tasks/search?keyword=${encodeURIComponent(keyword)}`) || [];
    renderTasksList(results);
    showView('tasks');
}

// ===== TASK MODAL =====
function openTaskModal() {
    document.getElementById('modal-title').textContent = 'New Task';
    document.getElementById('task-id').value = '';
    document.getElementById('task-title').value = '';
    document.getElementById('task-description').value = '';
    document.getElementById('task-priority').value = 'MEDIUM';
    document.getElementById('task-status').value = 'PENDING';
    document.getElementById('task-due-date').value = '';
    document.getElementById('task-category').value = '';
    document.getElementById('task-tags').value = '';
    document.getElementById('task-modal').classList.remove('hidden');
}

async function openEditModal(taskId) {
    const task = allTasks.find(t => t.id === taskId) || await apiFetch(`/api/tasks/${taskId}`);
    if (!task) return;
    document.getElementById('modal-title').textContent = 'Edit Task';
    document.getElementById('task-id').value = task.id;
    document.getElementById('task-title').value = task.title || '';
    document.getElementById('task-description').value = task.description || '';
    document.getElementById('task-priority').value = task.priority || 'MEDIUM';
    document.getElementById('task-status').value = task.status || 'PENDING';
    document.getElementById('task-due-date').value = task.dueDate || '';
    document.getElementById('task-category').value = task.category || '';
    document.getElementById('task-tags').value = task.tags || '';
    document.getElementById('task-modal').classList.remove('hidden');
}

function closeTaskModal() {
    document.getElementById('task-modal').classList.add('hidden');
}

function closeModalOnBg(e) {
    if (e.target === e.currentTarget) closeTaskModal();
}

async function saveTask() {
    const id = document.getElementById('task-id').value;
    const title = document.getElementById('task-title').value.trim();
    if (!title) { alert('Task title is required'); return; }

    const payload = {
        title,
        description: document.getElementById('task-description').value.trim(),
        priority: document.getElementById('task-priority').value,
        status: document.getElementById('task-status').value,
        dueDate: document.getElementById('task-due-date').value || null,
        category: document.getElementById('task-category').value.trim(),
        tags: document.getElementById('task-tags').value.trim()
    };

    try {
        if (id) {
            await apiFetch(`/api/tasks/${id}`, 'PUT', payload);
        } else {
            await apiFetch('/api/tasks', 'POST', payload);
        }
        closeTaskModal();
        await refreshTasks();
    } catch (e) {
        alert('Error saving task: ' + e.message);
    }
}

async function quickComplete(taskId) {
    try {
        await apiFetch(`/api/tasks/${taskId}/complete`, 'PATCH');
        await refreshTasks();
    } catch (e) {
        console.error(e);
    }
}

// ===== DELETE MODAL =====
function openDeleteModal(taskId, taskTitle) {
    deleteTargetId = taskId;
    document.getElementById('delete-task-title').textContent = taskTitle;
    document.getElementById('delete-modal').classList.remove('hidden');
}

function closeDeleteModal(e) {
    if (!e || e.target === e.currentTarget) {
        document.getElementById('delete-modal').classList.add('hidden');
        deleteTargetId = null;
    }
}

async function confirmDelete() {
    if (!deleteTargetId) return;
    try {
        await apiFetch(`/api/tasks/${deleteTargetId}`, 'DELETE');
        closeDeleteModal();
        await refreshTasks();
    } catch (e) {
        alert('Error deleting task: ' + e.message);
    }
}

// ===== REFRESH =====
async function refreshTasks() {
    allTasks = await apiFetch('/api/tasks') || [];
    if (currentView === 'dashboard') loadDashboard();
    if (currentView === 'tasks') renderTasksList(applyCurrentFilters());
    if (currentView === 'overdue') loadOverdue();
    if (currentView === 'due-soon') loadDueSoon();

    // Update badges
    const overdue = allTasks.filter(t => t.overdue).length;
    const dueSoon = allTasks.filter(t => t.dueSoon).length;
    document.getElementById('total-badge').textContent = allTasks.length || '';
    document.getElementById('overdue-badge').textContent = overdue || '';
    document.getElementById('due-soon-badge').textContent = dueSoon || '';
}

// ===== UTILS =====
function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    const today = new Date();
    today.setHours(0,0,0,0);
    const diff = Math.round((d - today) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    if (diff === -1) return 'Yesterday';
    if (diff < 0) return `${Math.abs(diff)}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function escHtml(str) {
    if (!str) return '';
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// Allow Enter key on login
document.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        if (!document.getElementById('login-form').classList.contains('hidden')) handleLogin();
        else if (!document.getElementById('register-form').classList.contains('hidden')) handleRegister();
    }
});
