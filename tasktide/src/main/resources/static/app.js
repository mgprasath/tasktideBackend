const API_BASE = window.location.origin;

// Global application state
const state = {
    token: localStorage.getItem('tasktide_token') || null,
    username: localStorage.getItem('tasktide_username') || null,
    role: localStorage.getItem('tasktide_role') || null,
    userId: localStorage.getItem('tasktide_user_id') || null,
    activeTab: 'dashboard',
    projects: [],
    tasks: [],
    sprints: [],
    teams: [],
    users: [],
    dashboardData: null
};

// SVG Icon definitions for dynamic rendering
const Icons = {
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z"></path></svg>`,
    delete: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>`,
    view: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
    attachment: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>`
};

// Initial setup
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    setupAuthListeners();
    setupTabListeners();
    setupSearchListeners();
    
    if (state.token) {
        showDashboard();
    } else {
        showAuth();
    }
}

// Toast Notifications
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 20px; height: 20px;">
            ${type === 'success' ? '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>' : '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>'}
        </svg>
        <span>${message}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Fetch helper with token handling
async function apiFetch(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    if (state.token) {
        headers['Authorization'] = `Bearer ${state.token}`;
    }
    
    const config = {
        ...options,
        headers
    };
    
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, config);
        
        if (response.status === 401 || response.status === 403) {
            if (endpoint !== '/api/users' && endpoint !== '/api/teams') {
                // If it's a main endpoint and unauthorized, log out
                logout();
                showToast('Session expired or unauthorized. Please login again.', 'error');
                return null;
            }
        }
        
        // Handle delete which returns string response
        const contentType = response.headers.get('content-type');
        if (response.ok) {
            if (contentType && contentType.includes('application/json')) {
                return await response.json();
            } else {
                return await response.text();
            }
        } else {
            const errorText = await response.text();
            throw new Error(errorText || `Request failed with status ${response.status}`);
        }
    } catch (err) {
        console.error(`API Error for ${endpoint}:`, err);
        showToast(err.message, 'error');
        throw err;
    }
}

// Auth Handlers
function showAuth() {
    document.getElementById('auth-section').style.display = 'flex';
    document.getElementById('app-section').style.display = 'none';
}

function showDashboard() {
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('app-section').style.display = 'flex';
    
    // Set user info
    document.getElementById('profile-name-text').textContent = state.username;
    document.getElementById('profile-role-text').textContent = state.role || 'User';
    document.getElementById('profile-avatar-char').textContent = (state.username || 'U').charAt(0).toUpperCase();
    
    // Toggle Admin sidebar links
    const adminElements = document.querySelectorAll('.admin-only');
    adminElements.forEach(el => {
        el.style.display = state.role === 'ADMIN' ? 'block' : 'none';
    });
    
    // Load default tab
    switchTab('dashboard');
}

function setupAuthListeners() {
    const loginTabBtn = document.getElementById('btn-login-tab');
    const registerTabBtn = document.getElementById('btn-register-tab');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    loginTabBtn.addEventListener('click', () => {
        loginTabBtn.classList.add('active');
        registerTabBtn.classList.remove('active');
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
    });
    
    registerTabBtn.addEventListener('click', () => {
        registerTabBtn.classList.add('active');
        loginTabBtn.classList.remove('active');
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
    });
    
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        
        try {
            const data = await apiFetch('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify({ username, password })
            });
            
            if (data && data.token) {
                state.token = data.token;
                state.username = username;
                localStorage.setItem('tasktide_token', data.token);
                localStorage.setItem('tasktide_username', username);
                
                // Decode token to check metadata if any, then verify admin role
                await determineUserRole();
                
                showToast(`Welcome back, ${username}!`);
                showDashboard();
            }
        } catch (err) {
            // Error toast handled by apiFetch
        }
    });
    
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('reg-username').value;
        const password = document.getElementById('reg-password').value;
        const fullName = document.getElementById('reg-fullname').value;
        const email = document.getElementById('reg-email').value;
        const age = parseInt(document.getElementById('reg-age').value);
        const salary = parseFloat(document.getElementById('reg-salary').value);
        const role = document.getElementById('reg-role').value;
        
        try {
            const responseText = await apiFetch('/api/auth/register', {
                method: 'POST',
                body: JSON.stringify({
                    username,
                    password,
                    fullName,
                    email,
                    age,
                    salary,
                    active: true,
                    role
                })
            });
            
            showToast(responseText || 'Registered successfully! Please sign in.');
            loginTabBtn.click();
            registerForm.reset();
        } catch (err) {
            // Error toast handled by apiFetch
        }
    });
    
    document.getElementById('btn-logout').addEventListener('click', () => {
        logout();
        showToast('Signed out successfully.');
    });
}

function logout() {
    state.token = null;
    state.username = null;
    state.role = null;
    state.userId = null;
    localStorage.removeItem('tasktide_token');
    localStorage.removeItem('tasktide_username');
    localStorage.removeItem('tasktide_role');
    localStorage.removeItem('tasktide_user_id');
    showAuth();
}

async function determineUserRole() {
    try {
        // Try calling users API which is admin-only. If it fails, user is normal user
        const usersList = await apiFetch('/api/users');
        state.role = 'ADMIN';
        localStorage.setItem('tasktide_role', 'ADMIN');
        
        // Find our userId in the list of users
        const me = usersList.find(u => u.username === state.username);
        if (me) {
            state.userId = me.id;
            localStorage.setItem('tasktide_user_id', me.id);
        }
    } catch (err) {
        state.role = 'USER';
        localStorage.setItem('tasktide_role', 'USER');
    }
}

// Sidebar and Navigation
function setupTabListeners() {
    const menuLinks = document.querySelectorAll('.menu-link');
    menuLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tabName = link.getAttribute('data-tab');
            switchTab(tabName);
        });
    });
}

function switchTab(tabName) {
    state.activeTab = tabName;
    
    // Update sidebar active state
    document.querySelectorAll('.menu-link').forEach(link => {
        if (link.getAttribute('data-tab') === tabName) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
    
    // Show active section HTML
    document.querySelectorAll('.app-section').forEach(sec => {
        sec.classList.remove('active');
    });
    
    const targetSection = document.getElementById(`${tabName}-view`);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update Titles
    const titles = {
        dashboard: { main: 'Dashboard', sub: 'Welcome back to TaskTide' },
        projects: { main: 'Projects Management', sub: 'Oversee project timelines, budgets, and team allocations' },
        tasks: { main: 'Tasks Backlog', sub: 'Create, prioritize, and track actionable tasks' },
        sprints: { main: 'Sprint Management', sub: 'Track active sprints, schedules, and deliverables' },
        teams: { main: 'Teams & Departments', sub: 'Manage team capacities and lead assignments' },
        users: { main: 'System Users', sub: 'Manage user credentials, salaries, and system access' },
        reports: { main: 'Executive Reports', sub: 'Visualize completion statistics, productivity metrics, and budgets' },
        comments: { main: 'Comments Board', sub: 'View and manage user comments across all tasks' },
        attachments: { main: 'Attachments Repository', sub: 'Manage task attachments, resources, and shared documents' }
    };
    
    document.getElementById('page-main-title').textContent = titles[tabName].main;
    document.getElementById('page-subtitle').textContent = titles[tabName].sub;
    
    // Load content dynamically
    loadTabContent(tabName);
}

// Load Content for Specific Tab
async function loadTabContent(tabName) {
    try {
        if (tabName === 'dashboard') {
            await fetchDashboardData();
        } else if (tabName === 'projects') {
            await fetchProjects();
        } else if (tabName === 'tasks') {
            await fetchTasks();
        } else if (tabName === 'sprints') {
            await fetchSprints();
        } else if (tabName === 'teams') {
            await fetchTeams();
        } else if (tabName === 'users') {
            await fetchUsers();
        } else if (tabName === 'reports') {
            await fetchReportsData();
        } else if (tabName === 'comments') {
            await fetchCommentsData();
        } else if (tabName === 'attachments') {
            await fetchAttachmentsData();
        }
    } catch (err) {
        console.error(`Error loading data for tab ${tabName}:`, err);
    }
}

// Search Inputs setup
function setupSearchListeners() {
    const setFilter = (inputId, tableBodyId, textIndex) => {
        const input = document.getElementById(inputId);
        if (!input) return;
        
        input.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const rows = document.getElementById(tableBodyId).getElementsByTagName('tr');
            
            for (let row of rows) {
                const cellText = row.cells[textIndex] ? row.cells[textIndex].textContent.toLowerCase() : '';
                if (cellText.includes(query)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            }
        });
    };
    
    setFilter('search-projects', 'projects-table-body', 0);
    setFilter('search-tasks', 'tasks-table-body', 0);
    setFilter('search-sprints', 'sprints-table-body', 0);
    setFilter('search-teams', 'teams-table-body', 0);
    setFilter('search-users', 'users-table-body', 0);
    setFilter('search-comments', 'comments-table-body', 0);
    setFilter('search-attachments', 'attachments-table-body', 0);
}

// API fetches & rendering
async function fetchDashboardData() {
    try {
        const data = await apiFetch('/api/dashboard');
        if (data) {
            state.dashboardData = data;
            document.getElementById('stat-total-projects').textContent = data.totalProjects;
            document.getElementById('stat-total-tasks').textContent = data.totalTasks;
            document.getElementById('stat-completed-tasks').textContent = data.completedTasks;
            document.getElementById('stat-pending-tasks').textContent = data.pendingTasks;
            document.getElementById('rep-total-teams').textContent = data.totalTeams;
            document.getElementById('rep-total-users').textContent = data.totalUsers;
        }
        
        // Fetch productivity report
        const prod = await apiFetch('/api/reports/productivity');
        if (prod) {
            document.getElementById('rep-completion-rate').textContent = prod.averageCompletionRate;
            document.getElementById('rep-active-user').textContent = prod.mostActiveUser;
            document.getElementById('rep-weekly-growth').textContent = prod.weeklyGrowth;
        }
        
        // Check health status
        const health = await apiFetch('/api/reports/status');
        if (health) {
            document.getElementById('rep-service-health').textContent = 'Healthy';
            document.getElementById('rep-service-health').style.color = 'var(--success)';
        }
    } catch (err) {
        document.getElementById('rep-service-health').textContent = 'Offline';
        document.getElementById('rep-service-health').style.color = 'var(--danger)';
    }
}

async function fetchProjects() {
    const list = await apiFetch('/api/projects');
    if (list) {
        state.projects = list;
        renderProjects(list);
    }
}

function renderProjects(projects) {
    const body = document.getElementById('projects-table-body');
    body.innerHTML = '';
    
    projects.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight:600; color:var(--gold-light);">${escapeHtml(p.projectName)}</td>
            <td>${escapeHtml(p.clientName)}</td>
            <td style="font-family: monospace;">$${p.budget.toLocaleString()}</td>
            <td><span class="badge ${p.status === 'Completed' ? 'badge-success' : 'badge-gold'}">${escapeHtml(p.status)}</span></td>
            <td>${p.startDate}</td>
            <td>
                <span class="badge ${p.completed ? 'badge-success' : 'badge-danger'}">
                    ${p.completed ? 'Completed' : 'Active'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-edit" title="View details" onclick="app.showDetails('project', ${p.id})">
                        ${Icons.view}
                    </button>
                    <button class="btn-icon btn-edit" title="Edit" onclick="app.showEditForm('project', ${p.id})">
                        ${Icons.edit}
                    </button>
                    <button class="btn-icon btn-delete" title="Delete" onclick="app.deleteEntity('project', ${p.id})">
                        ${Icons.delete}
                    </button>
                </div>
            </td>
        `;
        body.appendChild(tr);
    });
}

async function fetchTasks() {
    const list = await apiFetch('/api/tasks');
    if (list) {
        state.tasks = list;
        renderTasks(list);
    }
}

function renderTasks(tasks) {
    const body = document.getElementById('tasks-table-body');
    body.innerHTML = '';
    
    tasks.forEach(t => {
        const priorityClass = t.priority === 'High' ? 'badge-danger' : (t.priority === 'Medium' ? 'badge-warning' : 'badge-gold');
        const statusClass = t.status === 'Done' ? 'badge-success' : 'badge-gold';
        const projectTitle = t.project ? t.project.projectName : 'Unassigned';
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight:600; color:var(--gold-light);">${escapeHtml(t.taskName)}</td>
            <td>${escapeHtml(projectTitle)}</td>
            <td><span class="badge ${priorityClass}">${escapeHtml(t.priority)}</span></td>
            <td><span class="badge ${statusClass}">${escapeHtml(t.status)}</span></td>
            <td>${t.dueDate}</td>
            <td>
                <span class="badge ${t.completed ? 'badge-success' : 'badge-danger'}">
                    ${t.completed ? 'Yes' : 'No'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-edit" title="Comments & Attachments" onclick="app.showDetails('task', ${t.id})">
                        ${Icons.view}
                    </button>
                    <button class="btn-icon btn-edit" title="Edit" onclick="app.showEditForm('task', ${t.id})">
                        ${Icons.edit}
                    </button>
                    <button class="btn-icon btn-delete" title="Delete" onclick="app.deleteEntity('task', ${t.id})">
                        ${Icons.delete}
                    </button>
                </div>
            </td>
        `;
        body.appendChild(tr);
    });
}

async function fetchSprints() {
    const list = await apiFetch('/api/sprints');
    if (list) {
        state.sprints = list;
        renderSprints(list);
    }
}

function renderSprints(sprints) {
    const body = document.getElementById('sprints-table-body');
    body.innerHTML = '';
    
    sprints.forEach(s => {
        const projectTitle = s.project ? s.project.projectName : 'Unassigned';
        const statusClass = s.status === 'Completed' ? 'badge-success' : (s.status === 'Active' ? 'badge-warning' : 'badge-gold');
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight:600; color:var(--gold-light);">${escapeHtml(s.sprintName)}</td>
            <td>${escapeHtml(projectTitle)}</td>
            <td>${escapeHtml(s.sprintGoal)}</td>
            <td>${s.startDate}</td>
            <td>${s.endDate}</td>
            <td><span class="badge ${statusClass}">${escapeHtml(s.status)}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-edit" title="View Details" onclick="app.showDetails('sprint', ${s.id})">
                        ${Icons.view}
                    </button>
                    <button class="btn-icon btn-edit" title="Edit" onclick="app.showEditForm('sprint', ${s.id})">
                        ${Icons.edit}
                    </button>
                    <button class="btn-icon btn-delete" title="Delete" onclick="app.deleteEntity('sprint', ${s.id})">
                        ${Icons.delete}
                    </button>
                </div>
            </td>
        `;
        body.appendChild(tr);
    });
}

async function fetchTeams() {
    if (state.role !== 'ADMIN') return;
    const list = await apiFetch('/api/teams');
    if (list) {
        state.teams = list;
        renderTeams(list);
    }
}

function renderTeams(teams) {
    const body = document.getElementById('teams-table-body');
    body.innerHTML = '';
    
    teams.forEach(t => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight:600; color:var(--gold-light);">${escapeHtml(t.teamName)}</td>
            <td>${escapeHtml(t.teamLead)}</td>
            <td>${t.memberCount} members</td>
            <td style="font-family: monospace;">$${t.projectBudget.toLocaleString()}</td>
            <td>${t.createdDate}</td>
            <td>
                <span class="badge ${t.active ? 'badge-success' : 'badge-danger'}">
                    ${t.active ? 'Active' : 'Inactive'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-edit" title="View details" onclick="app.showDetails('team', ${t.id})">
                        ${Icons.view}
                    </button>
                    <button class="btn-icon btn-edit" title="Edit" onclick="app.showEditForm('team', ${t.id})">
                        ${Icons.edit}
                    </button>
                    <button class="btn-icon btn-delete" title="Delete" onclick="app.deleteEntity('team', ${t.id})">
                        ${Icons.delete}
                    </button>
                </div>
            </td>
        `;
        body.appendChild(tr);
    });
}

async function fetchUsers() {
    if (state.role !== 'ADMIN') return;
    const list = await apiFetch('/api/users');
    if (list) {
        state.users = list;
        renderUsers(list);
    }
}

function renderUsers(users) {
    const body = document.getElementById('users-table-body');
    body.innerHTML = '';
    
    users.forEach(u => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight:600; color:var(--gold-light);">${escapeHtml(u.username)}</td>
            <td>${escapeHtml(u.fullName)}</td>
            <td>${escapeHtml(u.email)}</td>
            <td>${u.age} yrs</td>
            <td style="font-family: monospace;">$${u.salary.toLocaleString()}</td>
            <td><span class="badge badge-gold">${escapeHtml(u.role)}</span></td>
            <td>
                <span class="badge ${u.active ? 'badge-success' : 'badge-danger'}">
                    ${u.active ? 'Active' : 'Disabled'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-edit" title="View details" onclick="app.showDetails('user', ${u.id})">
                        ${Icons.view}
                    </button>
                    <button class="btn-icon btn-edit" title="Edit" onclick="app.showEditForm('user', ${u.id})">
                        ${Icons.edit}
                    </button>
                    <button class="btn-icon btn-delete" title="Delete" onclick="app.deleteEntity('user', ${u.id})">
                        ${Icons.delete}
                    </button>
                </div>
            </td>
        `;
        body.appendChild(tr);
    });
}

// Dynamic Modals (CRUD Forms)
async function showCreateForm(type) {
    document.getElementById('form-modal-title').textContent = `Add New ${type.toUpperCase()}`;
    document.getElementById('form-entity-type').value = type;
    document.getElementById('form-entity-id').value = '';
    
    const container = document.getElementById('form-fields-container');
    container.innerHTML = '';
    
    await generateFormFields(type, null);
    openModal('form-modal');
}

async function showEditForm(type, id) {
    document.getElementById('form-modal-title').textContent = `Edit ${type.toUpperCase()} #${id}`;
    document.getElementById('form-entity-type').value = type;
    document.getElementById('form-entity-id').value = id;
    
    const container = document.getElementById('form-fields-container');
    container.innerHTML = 'Loading fields...';
    
    try {
        const item = await apiFetch(`/api/${type}s/${id}`);
        container.innerHTML = '';
        await generateFormFields(type, item);
        openModal('form-modal');
    } catch (err) {
        closeModal('form-modal');
    }
}

async function generateFormFields(type, item = null) {
    const container = document.getElementById('form-fields-container');
    
    const val = (field, def = '') => (item ? (item[field] !== undefined ? item[field] : def) : def);
    
    if (type === 'project') {
        // Fetch Teams for linking
        let teamsOptions = '<option value="">-- Assign a Team --</option>';
        try {
            // Need teams dropdown. Note: standard users might get 403 on teams, so we handle gracefully
            const teamsList = await apiFetch('/api/teams').catch(() => []);
            teamsList.forEach(t => {
                const selected = item && item.team && item.team.id === t.id ? 'selected' : '';
                teamsOptions += `<option value="${t.id}" ${selected}>${escapeHtml(t.teamName)}</option>`;
            });
        } catch (err) {}

        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">Project Name</label>
                <input type="text" id="proj-name" class="form-input" value="${escapeHtml(val('projectName'))}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Client Name</label>
                <input type="text" id="proj-client" class="form-input" value="${escapeHtml(val('clientName'))}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Description</label>
                <textarea id="proj-desc" class="form-textarea" rows="3" required>${escapeHtml(val('description'))}</textarea>
            </div>
            <div class="form-group">
                <label class="form-label">Budget ($)</label>
                <input type="number" id="proj-budget" class="form-input" min="1" value="${val('budget')}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Status</label>
                <select id="proj-status" class="form-select">
                    <option value="Planning" ${val('status') === 'Planning' ? 'selected' : ''}>Planning</option>
                    <option value="In Progress" ${val('status') === 'In Progress' ? 'selected' : ''}>In Progress</option>
                    <option value="On Hold" ${val('status') === 'On Hold' ? 'selected' : ''}>On Hold</option>
                    <option value="Completed" ${val('status') === 'Completed' ? 'selected' : ''}>Completed</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Start Date</label>
                <input type="date" id="proj-startdate" class="form-input" value="${val('startDate')}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Is Project Completed?</label>
                <select id="proj-completed" class="form-select">
                    <option value="false" ${val('completed') === false ? 'selected' : ''}>No (Active)</option>
                    <option value="true" ${val('completed') === true ? 'selected' : ''}>Yes (Finished)</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Assigned Team</label>
                <select id="proj-team-id" class="form-select">
                    ${teamsOptions}
                </select>
            </div>
        `;
    } else if (type === 'task') {
        // Fetch Projects for linking
        let projectOptions = '<option value="">-- Link to Project --</option>';
        try {
            const projectsList = await apiFetch('/api/projects').catch(() => []);
            projectsList.forEach(p => {
                const selected = item && item.project && item.project.id === p.id ? 'selected' : '';
                projectOptions += `<option value="${p.id}" ${selected}>${escapeHtml(p.projectName)}</option>`;
            });
        } catch (err) {}

        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">Task Name</label>
                <input type="text" id="task-name" class="form-input" value="${escapeHtml(val('taskName'))}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Description</label>
                <textarea id="task-desc" class="form-textarea" rows="3" required>${escapeHtml(val('description'))}</textarea>
            </div>
            <div class="form-group">
                <label class="form-label">Priority</label>
                <select id="task-priority" class="form-select">
                    <option value="Low" ${val('priority') === 'Low' ? 'selected' : ''}>Low</option>
                    <option value="Medium" ${val('priority') === 'Medium' ? 'selected' : ''}>Medium</option>
                    <option value="High" ${val('priority') === 'High' ? 'selected' : ''}>High</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Status</label>
                <select id="task-status" class="form-select">
                    <option value="To Do" ${val('status') === 'To Do' ? 'selected' : ''}>To Do</option>
                    <option value="In Progress" ${val('status') === 'In Progress' ? 'selected' : ''}>In Progress</option>
                    <option value="Review" ${val('status') === 'Review' ? 'selected' : ''}>Review</option>
                    <option value="Done" ${val('status') === 'Done' ? 'selected' : ''}>Done</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Due Date</label>
                <input type="date" id="task-duedate" class="form-input" value="${val('dueDate')}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Completed</label>
                <select id="task-completed" class="form-select">
                    <option value="false" ${val('completed') === false ? 'selected' : ''}>No</option>
                    <option value="true" ${val('completed') === true ? 'selected' : ''}>Yes</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Belongs to Project</label>
                <select id="task-project-id" class="form-select" required>
                    ${projectOptions}
                </select>
            </div>
        `;
    } else if (type === 'sprint') {
        // Fetch Projects for linking
        let projectOptions = '<option value="">-- Link to Project --</option>';
        try {
            const projectsList = await apiFetch('/api/projects').catch(() => []);
            projectsList.forEach(p => {
                const selected = item && item.project && item.project.id === p.id ? 'selected' : '';
                projectOptions += `<option value="${p.id}" ${selected}>${escapeHtml(p.projectName)}</option>`;
            });
        } catch (err) {}

        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">Sprint Name</label>
                <input type="text" id="sprint-name" class="form-input" value="${escapeHtml(val('sprintName'))}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Sprint Goal</label>
                <input type="text" id="sprint-goal" class="form-input" value="${escapeHtml(val('sprintGoal'))}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Start Date</label>
                <input type="date" id="sprint-start" class="form-input" value="${val('startDate')}" required>
            </div>
            <div class="form-group">
                <label class="form-label">End Date</label>
                <input type="date" id="sprint-end" class="form-input" value="${val('endDate')}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Status</label>
                <select id="sprint-status" class="form-select">
                    <option value="Planned" ${val('status') === 'Planned' ? 'selected' : ''}>Planned</option>
                    <option value="Active" ${val('status') === 'Active' ? 'selected' : ''}>Active</option>
                    <option value="Completed" ${val('status') === 'Completed' ? 'selected' : ''}>Completed</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Project Link</label>
                <select id="sprint-project-id" class="form-select" required>
                    ${projectOptions}
                </select>
            </div>
        `;
    } else if (type === 'team') {
        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">Team Name</label>
                <input type="text" id="team-name" class="form-input" value="${escapeHtml(val('teamName'))}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Description</label>
                <textarea id="team-desc" class="form-textarea" rows="3" required>${escapeHtml(val('description'))}</textarea>
            </div>
            <div class="form-group">
                <label class="form-label">Team Lead</label>
                <input type="text" id="team-lead" class="form-input" value="${escapeHtml(val('teamLead'))}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Member Count</label>
                <input type="number" id="team-count" class="form-input" min="1" value="${val('memberCount', 1)}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Team Budget ($)</label>
                <input type="number" id="team-budget" class="form-input" min="1" value="${val('projectBudget')}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Active Status</label>
                <select id="team-active" class="form-select">
                    <option value="true" ${val('active') === true ? 'selected' : ''}>Active</option>
                    <option value="false" ${val('active') === false ? 'selected' : ''}>Inactive</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Created Date</label>
                <input type="date" id="team-created" class="form-input" value="${val('createdDate')}" required>
            </div>
        `;
    } else if (type === 'user') {
        const isEditing = !!item;
        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">Username</label>
                <input type="text" id="user-uname" class="form-input" value="${escapeHtml(val('username'))}" ${isEditing ? 'readonly' : ''} required>
            </div>
            ${!isEditing ? `
            <div class="form-group">
                <label class="form-label">Password</label>
                <input type="password" id="user-password" class="form-input" required>
            </div>
            ` : ''}
            <div class="form-group">
                <label class="form-label">Full Name</label>
                <input type="text" id="user-fullname" class="form-input" value="${escapeHtml(val('fullName'))}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Email</label>
                <input type="email" id="user-email" class="form-input" value="${escapeHtml(val('email'))}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Age</label>
                <input type="number" id="user-age" class="form-input" min="18" value="${val('age')}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Salary ($)</label>
                <input type="number" id="user-salary" class="form-input" min="1" value="${val('salary')}" required>
            </div>
            <div class="form-group">
                <label class="form-label">System Role</label>
                <select id="user-role" class="form-select">
                    <option value="ROLE_USER" ${val('role') === 'ROLE_USER' ? 'selected' : ''}>ROLE_USER</option>
                    <option value="ROLE_ADMIN" ${val('role') === 'ROLE_ADMIN' ? 'selected' : ''}>ROLE_ADMIN</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Account Active Status</label>
            </div>
        `;
    } else if (type === 'comment') {
        let taskOptions = '<option value="">-- Select a Task --</option>';
        try {
            const tasksList = await apiFetch('/api/tasks').catch(() => []);
            tasksList.forEach(t => {
                const selected = item && item.task && item.task.id === t.id ? 'selected' : '';
                taskOptions += `<option value="${t.id}" ${selected}>${escapeHtml(t.taskName)}</option>`;
            });
        } catch (err) {}

        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">Comment Content</label>
                <textarea id="comment-text-field" class="form-textarea" rows="3" required>${escapeHtml(val('comment'))}</textarea>
            </div>
            <div class="form-group">
                <label class="form-label">Associated Task</label>
                <select id="comment-task-id" class="form-select" required>
                    ${taskOptions}
                </select>
            </div>
        `;
    } else if (type === 'attachment') {
        let taskOptions = '<option value="">-- Select a Task --</option>';
        try {
            const tasksList = await apiFetch('/api/tasks').catch(() => []);
            tasksList.forEach(t => {
                const selected = item && item.task && item.task.id === t.id ? 'selected' : '';
                taskOptions += `<option value="${t.id}" ${selected}>${escapeHtml(t.taskName)}</option>`;
            });
        } catch (err) {}

        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">File Name (e.g. design_draft.pdf)</label>
                <input type="text" id="attach-filename" class="form-input" value="${escapeHtml(val('fileName'))}" required>
            </div>
            <div class="form-group">
                <label class="form-label">File Type (e.g. PDF, Image, Word)</label>
                <input type="text" id="attach-filetype" class="form-input" value="${escapeHtml(val('fileType'))}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Associated Task</label>
                <select id="attach-task-id" class="form-select" required>
                    ${taskOptions}
                </select>
            </div>
        `;
    }
}

// Dynamic form submission
document.getElementById('dynamic-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const type = document.getElementById('form-entity-type').value;
    const id = document.getElementById('form-entity-id').value;
    const isEdit = !!id;
    
    const endpoint = isEdit ? `/api/${type}s/${id}` : `/api/${type}s`;
    const method = isEdit ? 'PUT' : 'POST';
    
    let payload = {};
    
    if (type === 'project') {
        const teamId = document.getElementById('proj-team-id').value;
        payload = {
            projectName: document.getElementById('proj-name').value,
            clientName: document.getElementById('proj-client').value,
            description: document.getElementById('proj-desc').value,
            budget: parseFloat(document.getElementById('proj-budget').value),
            status: document.getElementById('proj-status').value,
            startDate: document.getElementById('proj-startdate').value,
            completed: document.getElementById('proj-completed').value === 'true',
            team: teamId ? { id: parseInt(teamId) } : null
        };
        if (isEdit) payload.id = parseInt(id);
    } else if (type === 'task') {
        const projectId = document.getElementById('task-project-id').value;
        payload = {
            taskName: document.getElementById('task-name').value,
            description: document.getElementById('task-desc').value,
            priority: document.getElementById('task-priority').value,
            status: document.getElementById('task-status').value,
            dueDate: document.getElementById('task-duedate').value,
            completed: document.getElementById('task-completed').value === 'true',
            project: { id: parseInt(projectId) }
        };
        if (isEdit) payload.id = parseInt(id);
    } else if (type === 'sprint') {
        const projectId = document.getElementById('sprint-project-id').value;
        payload = {
            sprintName: document.getElementById('sprint-name').value,
            sprintGoal: document.getElementById('sprint-goal').value,
            startDate: document.getElementById('sprint-start').value,
            endDate: document.getElementById('sprint-end').value,
            status: document.getElementById('sprint-status').value,
            project: { id: parseInt(projectId) }
        };
        if (isEdit) payload.id = parseInt(id);
    } else if (type === 'team') {
        payload = {
            teamName: document.getElementById('team-name').value,
            description: document.getElementById('team-desc').value,
            teamLead: document.getElementById('team-lead').value,
            memberCount: parseInt(document.getElementById('team-count').value),
            projectBudget: parseFloat(document.getElementById('team-budget').value),
            active: document.getElementById('team-active').value === 'true',
            createdDate: document.getElementById('team-created').value
        };
        if (isEdit) payload.id = parseInt(id);
    } else if (type === 'user') {
        payload = {
            username: document.getElementById('user-uname').value,
            fullName: document.getElementById('user-fullname').value,
            email: document.getElementById('user-email').value,
            age: parseInt(document.getElementById('user-age').value),
            salary: parseFloat(document.getElementById('user-salary').value),
            role: document.getElementById('user-role').value,
            active: document.getElementById('user-active').value === 'true'
        };
        if (isEdit) {
            payload.id = parseInt(id);
        } else {
            payload.password = document.getElementById('user-password').value;
        }
    } else if (type === 'comment') {
        const taskId = document.getElementById('comment-task-id').value;
        payload = {
            comment: document.getElementById('comment-text-field').value,
            task: { id: parseInt(taskId) }
        };
        if (state.userId) {
            payload.user = { id: parseInt(state.userId) };
        }
        if (isEdit) payload.id = parseInt(id);
    } else if (type === 'attachment') {
        const taskId = document.getElementById('attach-task-id').value;
        const fileName = document.getElementById('attach-filename').value;
        const fileType = document.getElementById('attach-filetype').value;
        const simulatedSize = Math.floor(Math.random() * 5000000) + 1000;
        const simulatedPath = `/attachments/${fileName.toLowerCase().replace(/\s+/g, '_')}`;
        payload = {
            fileName,
            fileType,
            filePath: simulatedPath,
            fileSize: simulatedSize,
            task: { id: parseInt(taskId) }
        };
        if (isEdit) payload.id = parseInt(id);
    }
    
    try {
        await apiFetch(endpoint, {
            method,
            body: JSON.stringify(payload)
        });
        showToast(`${type.toUpperCase()} saved successfully!`);
        closeModal('form-modal');
        loadTabContent(state.activeTab);
    } catch (err) {
        // Error toast handled by apiFetch
    }
});

// Delete handler
async function deleteEntity(type, id) {
    if (!confirm(`Are you sure you want to delete this ${type}?`)) return;
    
    try {
        const endpoint = `/api/${type}s/${id}`;
        await apiFetch(endpoint, { method: 'DELETE' });
        showToast(`${type.toUpperCase()} deleted successfully!`);
        loadTabContent(state.activeTab);
    } catch (err) {
        // Error handled by apiFetch
    }
}

// Show Detailed view (especially comments and attachments on Task)
async function showDetails(type, id) {
    document.getElementById('detail-modal-title').textContent = `${type.toUpperCase()} Details (#${id})`;
    const contentArea = document.getElementById('detail-content-area');
    contentArea.innerHTML = 'Loading details...';
    
    // Hide task-specific items by default
    document.getElementById('task-comments-container').style.display = 'none';
    document.getElementById('task-attachments-container').style.display = 'none';
    
    try {
        const item = await apiFetch(`/api/${type}s/${id}`);
        if (!item) return;
        
        let html = '<div class="detail-meta-grid">';
        
        if (type === 'project') {
            const teamName = item.team ? item.team.teamName : 'None';
            html += `
                <div class="detail-meta-item"><div class="detail-meta-label">Project Name</div><div class="detail-meta-value">${escapeHtml(item.projectName)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Client</div><div class="detail-meta-value">${escapeHtml(item.clientName)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Budget</div><div class="detail-meta-value">$${item.budget.toLocaleString()}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Status</div><div class="detail-meta-value">${escapeHtml(item.status)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Start Date</div><div class="detail-meta-value">${item.startDate}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Completed</div><div class="detail-meta-value">${item.completed ? 'Yes' : 'No'}</div></div>
                <div class="detail-meta-item" style="grid-column: span 2;"><div class="detail-meta-label">Description</div><div class="detail-meta-value">${escapeHtml(item.description)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Linked Team</div><div class="detail-meta-value">${escapeHtml(teamName)}</div></div>
            `;
        } else if (type === 'task') {
            const projName = item.project ? item.project.projectName : 'None';
            html += `
                <div class="detail-meta-item"><div class="detail-meta-label">Task Name</div><div class="detail-meta-value">${escapeHtml(item.taskName)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Project</div><div class="detail-meta-value">${escapeHtml(projName)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Priority</div><div class="detail-meta-value">${escapeHtml(item.priority)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Status</div><div class="detail-meta-value">${escapeHtml(item.status)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Due Date</div><div class="detail-meta-value">${item.dueDate}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Completed</div><div class="detail-meta-value">${item.completed ? 'Yes' : 'No'}</div></div>
                <div class="detail-meta-item" style="grid-column: span 2;"><div class="detail-meta-label">Description</div><div class="detail-meta-value">${escapeHtml(item.description)}</div></div>
            `;
            
            // Set up comments & attachments form fields for the task
            state.activeTaskId = id;
            document.getElementById('task-comments-container').style.display = 'block';
            document.getElementById('task-attachments-container').style.display = 'block';
            
            // Load Comments & Attachments for this task
            loadTaskComments(id);
            loadTaskAttachments(id);
        } else if (type === 'sprint') {
            const projName = item.project ? item.project.projectName : 'None';
            html += `
                <div class="detail-meta-item"><div class="detail-meta-label">Sprint Name</div><div class="detail-meta-value">${escapeHtml(item.sprintName)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Project</div><div class="detail-meta-value">${escapeHtml(projName)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Start Date</div><div class="detail-meta-value">${item.startDate}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">End Date</div><div class="detail-meta-value">${item.endDate}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Status</div><div class="detail-meta-value">${escapeHtml(item.status)}</div></div>
                <div class="detail-meta-item" style="grid-column: span 2;"><div class="detail-meta-label">Goal</div><div class="detail-meta-value">${escapeHtml(item.sprintGoal)}</div></div>
            `;
        } else if (type === 'team') {
            html += `
                <div class="detail-meta-item"><div class="detail-meta-label">Team Name</div><div class="detail-meta-value">${escapeHtml(item.teamName)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Lead</div><div class="detail-meta-value">${escapeHtml(item.teamLead)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Members</div><div class="detail-meta-value">${item.memberCount} members</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Budget</div><div class="detail-meta-value">$${item.projectBudget.toLocaleString()}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Status</div><div class="detail-meta-value">${item.active ? 'Active' : 'Inactive'}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Created Date</div><div class="detail-meta-value">${item.createdDate}</div></div>
                <div class="detail-meta-item" style="grid-column: span 2;"><div class="detail-meta-label">Description</div><div class="detail-meta-value">${escapeHtml(item.description)}</div></div>
            `;
        } else if (type === 'user') {
            html += `
                <div class="detail-meta-item"><div class="detail-meta-label">Username</div><div class="detail-meta-value">${escapeHtml(item.username)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Full Name</div><div class="detail-meta-value">${escapeHtml(item.fullName)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Email</div><div class="detail-meta-value">${escapeHtml(item.email)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Age</div><div class="detail-meta-value">${item.age} years</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Salary</div><div class="detail-meta-value">$${item.salary.toLocaleString()}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Role</div><div class="detail-meta-value">${escapeHtml(item.role)}</div></div>
                <div class="detail-meta-item"><div class="detail-meta-label">Status</div><div class="detail-meta-value">${item.active ? 'Active' : 'Disabled'}</div></div>
            `;
        }
        
        html += '</div>';
        contentArea.innerHTML = html;
        openModal('detail-modal');
    } catch (err) {
        contentArea.innerHTML = '<span style="color:var(--danger)">Failed to load details.</span>';
    }
}

// Comments implementation
async function loadTaskComments(taskId) {
    const list = document.getElementById('task-comments-list');
    list.innerHTML = 'Loading comments...';
    
    try {
        const comments = await apiFetch('/api/comments');
        if (comments) {
            // Filter comments that belong to this task ID
            const taskComments = comments.filter(c => c.task && c.task.id === taskId);
            list.innerHTML = '';
            
            if (taskComments.length === 0) {
                list.innerHTML = '<div style="font-size:13px; color:var(--text-muted); text-align:center; padding: 10px;">No comments yet.</div>';
                return;
            }
            
            taskComments.forEach(c => {
                const author = c.user ? c.user.username : 'Anonymous';
                const createdDate = c.createdAt ? new Date(c.createdAt).toLocaleString() : 'N/A';
                
                const card = document.createElement('div');
                card.className = 'comment-card';
                card.innerHTML = `
                    <div class="comment-header">
                        <span class="comment-author">${escapeHtml(author)}</span>
                        <span class="comment-time">${createdDate}</span>
                    </div>
                    <div class="comment-text">${escapeHtml(c.comment)}</div>
                `;
                list.appendChild(card);
            });
            // Scroll comments to bottom
            list.scrollTop = list.scrollHeight;
        }
    } catch (err) {
        list.innerHTML = '<span style="color:var(--danger)">Failed to load comments</span>';
    }
}

document.getElementById('add-comment-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('new-comment-text');
    const commentText = input.value.trim();
    if (!commentText || !state.activeTaskId) return;
    
    const payload = {
        comment: commentText,
        task: { id: state.activeTaskId }
    };
    
    // If we have our user ID loaded, set it
    if (state.userId) {
        payload.user = { id: parseInt(state.userId) };
    }
    
    try {
        await apiFetch('/api/comments', {
            method: 'POST',
            body: JSON.stringify(payload)
        });
        input.value = '';
        loadTaskComments(state.activeTaskId);
        showToast('Comment added!');
    } catch (err) {
        // Error toast handled by apiFetch
    }
});

// Attachments implementation
async function loadTaskAttachments(taskId) {
    const list = document.getElementById('task-attachments-list');
    list.innerHTML = 'Loading attachments...';
    
    try {
        const attachments = await apiFetch('/api/attachments');
        if (attachments) {
            // Filter attachments that belong to this task
            const taskAttach = attachments.filter(a => a.task && a.task.id === taskId);
            list.innerHTML = '';
            
            if (taskAttach.length === 0) {
                list.innerHTML = '<div style="font-size:13px; color:var(--text-muted); text-align:center; padding: 10px; grid-column: span 12;">No attachments yet.</div>';
                return;
            }
            
            taskAttach.forEach(a => {
                const chip = document.createElement('div');
                chip.className = 'attachment-chip';
                chip.innerHTML = `
                    <div class="attachment-icon">📁</div>
                    <div class="attachment-name" title="${escapeHtml(a.fileName)}">${escapeHtml(a.fileName)}</div>
                    <div class="attachment-size">${formatBytes(a.fileSize)}</div>
                    <div class="attachment-actions">
                        <a href="#" class="attachment-btn" onclick="alert('Downloading simulated: ${escapeHtml(a.filePath)}')">Download</a>
                        <span class="attachment-btn-del" onclick="app.deleteAttachment(${a.id})">&times; Delete</span>
                    </div>
                `;
                list.appendChild(chip);
            });
        }
    } catch (err) {
        list.innerHTML = '<span style="color:var(--danger)">Failed to load attachments</span>';
    }
}

document.getElementById('add-attachment-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('new-attach-name');
    const typeInput = document.getElementById('new-attach-type');
    
    const fileName = nameInput.value.trim();
    const fileType = typeInput.value.trim();
    if (!fileName || !fileType || !state.activeTaskId) return;
    
    // Simulate size and paths
    const simulatedSize = Math.floor(Math.random() * 5000000) + 1000;
    const simulatedPath = `/attachments/${fileName.toLowerCase().replace(/\s+/g, '_')}`;
    
    const payload = {
        fileName,
        fileType,
        filePath: simulatedPath,
        fileSize: simulatedSize,
        task: { id: state.activeTaskId }
    };
    
    try {
        await apiFetch('/api/attachments', {
            method: 'POST',
            body: JSON.stringify(payload)
        });
        nameInput.value = '';
        typeInput.value = '';
        loadTaskAttachments(state.activeTaskId);
        showToast('Attachment simulated and saved!');
    } catch (err) {
        // Error toast handled by apiFetch
    }
});

}

async function fetchCommentsData() {
    const body = document.getElementById('comments-table-body');
    body.innerHTML = '<tr><td colspan="5" style="text-align:center;">Loading comments...</td></tr>';
    
    try {
        const list = await apiFetch('/api/comments');
        if (list) {
            body.innerHTML = '';
            if (list.length === 0) {
                body.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No comments found.</td></tr>';
                return;
            }
            list.forEach(c => {
                const author = c.user ? c.user.username : 'Anonymous';
                const createdDate = c.createdAt ? new Date(c.createdAt).toLocaleString() : 'N/A';
                const taskName = c.task ? c.task.taskName : 'Unassigned';
                const taskIdAttr = c.task ? `style="cursor:pointer; text-decoration:underline; color:var(--gold-light);" onclick="app.showDetails('task', ${c.task.id})"` : '';
                
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td style="color:var(--text-primary); max-width:300px; word-break:break-all;">${escapeHtml(c.comment)}</td>
                    <td>${escapeHtml(author)}</td>
                    <td ${taskIdAttr}>${escapeHtml(taskName)}</td>
                    <td>${createdDate}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-icon btn-edit" title="Edit" onclick="app.showEditForm('comment', ${c.id})">
                                ${Icons.edit}
                            </button>
                            <button class="btn-icon btn-delete" title="Delete" onclick="app.deleteEntity('comment', ${c.id})">
                                ${Icons.delete}
                            </button>
                        </div>
                    </td>
                `;
                body.appendChild(tr);
            });
        }
    } catch (err) {
        body.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--danger);">Failed to load comments.</td></tr>';
    }
}

async function fetchAttachmentsData() {
    const body = document.getElementById('attachments-table-body');
    body.innerHTML = '<tr><td colspan="5" style="text-align:center;">Loading attachments...</td></tr>';
    
    try {
        const list = await apiFetch('/api/attachments');
        if (list) {
            body.innerHTML = '';
            if (list.length === 0) {
                body.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No attachments found.</td></tr>';
                return;
            }
            list.forEach(a => {
                const sizeText = formatBytes(a.fileSize || 0);
                const taskName = a.task ? a.task.taskName : 'Unassigned';
                const taskIdAttr = a.task ? `style="cursor:pointer; text-decoration:underline; color:var(--gold-light);" onclick="app.showDetails('task', ${a.task.id})"` : '';
                
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td style="font-weight:600; color:var(--gold-light);">${escapeHtml(a.fileName)}</td>
                    <td>${escapeHtml(a.fileType)}</td>
                    <td>${sizeText}</td>
                    <td ${taskIdAttr}>${escapeHtml(taskName)}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-icon btn-edit" title="Download" onclick="alert('Downloading simulated: ${escapeHtml(a.filePath)}')">
                                ${Icons.view}
                            </button>
                            <button class="btn-icon btn-edit" title="Edit" onclick="app.showEditForm('attachment', ${a.id})">
                                ${Icons.edit}
                            </button>
                            <button class="btn-icon btn-delete" title="Delete" onclick="app.deleteEntity('attachment', ${a.id})">
                                ${Icons.delete}
                            </button>
                        </div>
                    </td>
                `;
                body.appendChild(tr);
            });
        }
    } catch (err) {
        body.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--danger);">Failed to load attachments.</td></tr>';
    }
}

async function fetchReportsData() {
    try {
        const data = await apiFetch('/api/dashboard');
        const tasks = await apiFetch('/api/tasks').catch(() => []);
        const projects = await apiFetch('/api/projects').catch(() => []);
        const sprints = await apiFetch('/api/sprints').catch(() => []);
        
        let completedCount = 0;
        let totalCount = tasks.length || (data ? data.totalTasks : 0) || 0;
        if (tasks && tasks.length > 0) {
            completedCount = tasks.filter(t => t.completed).length;
        } else if (data) {
            completedCount = data.completedTasks;
        }
        
        const taskRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
        
        document.getElementById('rep-task-completion-percent').textContent = `${completedCount} / ${totalCount} Tasks`;
        document.getElementById('rep-completion-rate-badge').textContent = `${taskRate}%`;
        document.getElementById('rep-completion-progress').style.width = `${taskRate}%`;
        
        let totalBudget = 0;
        projects.forEach(p => {
            totalBudget += p.budget || 0;
        });
        document.getElementById('rep-total-budget').textContent = `$${totalBudget.toLocaleString()}`;
        
        const activeOrCompletedSprints = sprints.filter(s => s.status === 'Active' || s.status === 'Done');
        const sprintsCount = sprints.length;
        const sprintsRate = sprintsCount > 0 ? Math.round((activeOrCompletedSprints.length / sprintsCount) * 100) : 0;
        document.getElementById('rep-sprints-count').textContent = `${activeOrCompletedSprints.length} / ${sprintsCount} Sprints`;
        document.getElementById('rep-sprint-completion-badge').textContent = `${sprintsRate}%`;
        document.getElementById('rep-sprint-progress').style.width = `${sprintsRate}%`;
        
        const chartContainer = document.getElementById('rep-budget-chart-container');
        chartContainer.innerHTML = '';
        if (projects.length === 0) {
            chartContainer.innerHTML = '<div style="font-size:13px; color:var(--text-muted);">No projects for budget chart.</div>';
        } else {
            const budgets = projects.map(p => p.budget || 0);
            const maxBudget = Math.max(...budgets, 1000);
            
            projects.forEach(p => {
                const heightPercent = Math.min(Math.round(((p.budget || 0) / maxBudget) * 100), 100);
                
                const wrapper = document.createElement('div');
                wrapper.className = 'chart-bar-wrapper';
                wrapper.innerHTML = `
                    <div class="chart-bar" style="height: ${heightPercent}%;" title="${escapeHtml(p.projectName)}: $${(p.budget || 0).toLocaleString()}">
                        <span class="chart-bar-value">$${Math.round((p.budget || 0) / 1000)}k</span>
                    </div>
                    <span class="chart-bar-label">${escapeHtml(p.projectName)}</span>
                `;
                chartContainer.appendChild(wrapper);
            });
        }
        
        const breakdownList = document.getElementById('rep-productivity-breakdown-list');
        breakdownList.innerHTML = '';
        
        const prod = await apiFetch('/api/reports/productivity').catch(() => null);
        if (prod) {
            breakdownList.innerHTML += `
                <div class="prod-item">
                    <span class="prod-label" style="font-weight:600;">Average Completion Rate</span>
                    <span class="prod-value" style="color:var(--success); font-weight:600;">${prod.averageCompletionRate}</span>
                </div>
                <div class="prod-item">
                    <span class="prod-label" style="font-weight:600;">Most Active User</span>
                    <span class="prod-value" style="color:var(--gold-light); font-weight:600;">${prod.mostActiveUser}</span>
                </div>
                <div class="prod-item">
                    <span class="prod-label" style="font-weight:600;">Weekly Growth</span>
                    <span class="prod-value" style="color:var(--gold-light); font-weight:600;">${prod.weeklyGrowth}</span>
                </div>
            `;
        }
        
        projects.forEach(p => {
            const projectTasks = tasks.filter(t => t.project && t.project.id === p.id);
            const compTasks = projectTasks.filter(t => t.completed).length;
            const rate = projectTasks.length > 0 ? Math.round((compTasks / projectTasks.length) * 100) : 0;
            breakdownList.innerHTML += `
                <div class="prod-item" style="border-top:1px solid rgba(255,255,255,0.05); padding-top:10px;">
                    <span class="prod-label">${escapeHtml(p.projectName)} Progress</span>
                    <span class="prod-value">${rate}% (${compTasks}/${projectTasks.length})</span>
                </div>
            `;
        });
        
    } catch (err) {
        console.error('Error generating reports data:', err);
    }
}

function downloadSystemReport() {
    const reportWindow = window.open('', '_blank');
    
    const projectsHtml = state.projects ? state.projects.map(p => `
        <tr>
            <td>${escapeHtml(p.projectName)}</td>
            <td>${escapeHtml(p.clientName)}</td>
            <td>$${(p.budget || 0).toLocaleString()}</td>
            <td>${escapeHtml(p.status)}</td>
            <td>${p.completed ? 'Yes' : 'No'}</td>
        </tr>
    `).join('') : '<tr><td colspan="5">No projects loaded.</td></tr>';

    const tasksHtml = state.tasks ? state.tasks.map(t => `
        <tr>
            <td>${escapeHtml(t.taskName)}</td>
            <td>${t.project ? escapeHtml(t.project.projectName) : 'None'}</td>
            <td>${escapeHtml(t.priority)}</td>
            <td>${escapeHtml(t.status)}</td>
            <td>${t.completed ? 'Yes' : 'No'}</td>
        </tr>
    `).join('') : '<tr><td colspan="5">No tasks loaded.</td></tr>';
    
    reportWindow.document.write(`
        <html>
        <head>
            <title>TaskTide System Report</title>
            <style>
                body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; }
                h1 { color: #d4af37; border-bottom: 2px solid #d4af37; padding-bottom: 10px; margin-bottom: 30px; }
                h2 { color: #555; margin-top: 30px; }
                table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
                th { background-color: #f8f8f8; font-weight: bold; }
                .meta-box { background-color: #fcf8e3; border: 1px solid #fbeed5; padding: 15px; border-radius: 4px; margin-bottom: 20px; }
                .meta-box p { margin: 5px 0; }
                @media print {
                    button { display: none; }
                }
            </style>
        </head>
        <body>
            <h1>TaskTide Executive Summary Report</h1>
            <div class="meta-box">
                <p><strong>Generated On:</strong> ${new Date().toLocaleString()}</p>
                <p><strong>User Role:</strong> ${state.role || 'USER'}</p>
            </div>
            
            <h2>Projects Breakdown</h2>
            <table>
                <thead>
                    <tr>
                        <th>Project Name</th>
                        <th>Client</th>
                        <th>Budget</th>
                        <th>Status</th>
                        <th>Completed</th>
                    </tr>
                </thead>
                <tbody>
                    ${projectsHtml}
                </tbody>
            </table>
            
            <h2>Tasks Breakdown</h2>
            <table>
                <thead>
                    <tr>
                        <th>Task Name</th>
                        <th>Project</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Completed</th>
                    </tr>
                </thead>
                <tbody>
                    ${tasksHtml}
                </tbody>
            </table>
            
            <div style="margin-top:40px;">
                <button onclick="window.print()" style="padding:10px 20px; background:#d4af37; color:#fff; border:none; border-radius:4px; font-weight:bold; cursor:pointer;">Print Report</button>
            </div>
        </body>
        </html>
    `);
    reportWindow.document.close();
}

async function showAddCommentModal() {
    await showCreateForm('comment');
}

async function showAddAttachmentModal() {
    await showCreateForm('attachment');
}

// Modal Toggle utilities
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

// Utilities
function escapeHtml(str) {
    if (!str) return '';
    return str.toString()
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Export for onclick inline handlers
window.app = {
    showCreateForm,
    showEditForm,
    deleteEntity,
    showDetails,
    closeModal,
    deleteAttachment,
    showAddCommentModal,
    showAddAttachmentModal,
    downloadSystemReport
};
