/**
 * Script for the authenticated dashboard area.
 * Handles all logic for a stable, functional system.
 */
document.addEventListener('DOMContentLoaded', () => {
    // const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const currentPage = 'join-requests.html';
    const project = AppData.projects.hamqadam;
    let activeCharts = [];

    // --- TEMPLATE INJECTION & SIDEBAR LOGIC ---
    function initBaseLayout() {
        const sidebarContainer = document.getElementById('sidebar-container');
        const headerContainer = document.getElementById('header-container');

        if (sidebarContainer) {
            sidebarContainer.innerHTML = `
                <aside id="sidebar" class="sidebar w-64 p-4 flex-shrink-0 flex flex-col z-50 fixed md:relative h-full border-e bg-secondary-translucent backdrop-blur-md">
                    <div class="text-center mb-10 p-4">
                        <i class="fas fa-rocket text-4xl text-accent-primary"></i>
                        <h1 class="text-2xl font-bold mt-2">${project.name}</h1>
                    </div>
                    <nav class="flex-grow space-y-2">
                        <a href="index.html" class="sidebar-link ${currentPage === 'index.html' ? 'active' : ''}"><i class="fas fa-file-alt fa-fw me-3"></i><span>پروپوزال</span></a>
                        <a href="team.html" class="sidebar-link ${currentPage === 'team.html' ? 'active' : ''}"><i class="fas fa-users fa-fw me-3"></i><span>تیم</span></a>
                        <a href="timeline.html" class="sidebar-link ${currentPage === 'timeline.html' ? 'active' : ''}"><i class="fas fa-stream fa-fw me-3"></i><span>تایم‌لاین</span></a>
                        <a href="board.html" class="sidebar-link ${currentPage === 'board.html' ? 'active' : ''}"><i class="fas fa-th-large fa-fw me-3"></i><span>بورد</span></a>
                        <a href="analysis.html" class="sidebar-link ${currentPage === 'analysis.html' ? 'active' : ''}"><i class="fas fa-chart-line fa-fw me-3"></i><span>تحلیل</span></a>
                        <a href="join-requests.html" class="sidebar-link ${currentPage === 'join-requests.html' ? 'active' : ''}"><i class="fas fa-user-plus fa-fw me-3"></i><span>درخواست‌ها</span></a>
                        <a href="docs.html" class="sidebar-link ${currentPage === 'docs.html' ? 'active' : ''}"><i class="fas fa-book fa-fw me-3"></i><span>اسناد</span></a>
                    </nav>
                    <div class="mt-auto pt-4 border-t border-border-color">
                        <div class="flex justify-around items-center">
                            <button id="theme-toggle-btn" class="text-xl p-2 text-secondary hover:text-primary"><i class="fas fa-sun"></i></button>
                            <button id="lang-toggle-btn" class="font-bold text-lg p-2 text-secondary hover:text-primary">EN</button>
                        </div>
                    </div>
                </aside>
            `;
        }
        if (headerContainer) {
            headerContainer.innerHTML = `
                <div class="md:hidden p-4 flex justify-between items-center">
                    <h1 class="text-lg font-bold">${document.title.split('-')[0]}</h1>
                    <button id="menu-toggle-btn" class="text-xl p-2"><i class="fas fa-bars"></i></button>
                </div>
            `;
        }
    }

    // --- PAGE-SPECIFIC RENDERERS ---

    function renderBoardPage() {
        const kanbanBoard = document.getElementById('kanban-board');
        if (!kanbanBoard) return;
        const statuses = { todo: 'برای انجام', doing: 'در حال انجام', done: 'انجام شده' };
        kanbanBoard.innerHTML = Object.keys(statuses).map(status => {
            const tasksInStatus = project.tasks.filter(t => t.status === status);
            return `
                <div class="kanban-column" data-status="${status}">
                    <h3 class="font-bold text-center mb-4 text-secondary">${statuses[status]} (${tasksInStatus.length})</h3>
                    <div class="tasks-container min-h-[300px] space-y-4">
                        ${tasksInStatus.map(t => `<div class="kanban-card card-${t.team}" draggable="true" data-task-id="${t.id}"><p class="font-bold">${t.title}</p><span class="text-sm text-secondary">${t.assignee}</span></div>`).join('') || `<p class="text-xs text-secondary text-center p-4">هیچ تسکی نیست.</p>`}
                    </div>
                </div>
            `;
        }).join('');
    }

    function renderJoinRequestsPage() {
        const container = document.getElementById('requests-container');
        if (!container) return;
        if (project.joinRequests.length === 0) {
            container.innerHTML = '<p class="text-center text-secondary">در حال حاضر هیچ درخواست جدیدی وجود ندارد.</p>';
            return;
        }
        container.innerHTML = `
            <div class="space-y-4">
            ${project.joinRequests.map(r => `
                <div class="bg-tertiary p-4 rounded-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <p class="font-bold text-lg">${r.name} <span class="text-sm text-accent-primary font-mono">(${r.contact})</span></p>
                        <p class="text-secondary text-sm my-1"><strong>مهارت‌ها:</strong> ${r.skills}</p>
                        <p class="text-secondary text-sm italic">"${r.message}"</p>
                    </div>
                    <div class="flex gap-2 flex-shrink-0">
                        <button data-action="approve-request" data-request-id="${r.id}" class="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-3 rounded-lg"><i class="fas fa-check"></i></button>
                        <button data-action="reject-request" data-request-id="${r.id}" class="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-3 rounded-lg"><i class="fas fa-times"></i></button>
                    </div>
                </div>
            `).join('')}
            </div>
        `;
    }

    // ... Other renderers for timeline, analysis, etc. go here ...

    // --- MODAL FACTORY & LOGIC ---

    function showTaskModal(taskId = null) {
        const task = taskId ? project.tasks.find(t => t.id === taskId) : null;
        const title = taskId ? 'ویرایش تسک' : 'افزودن تسک جدید';
        const formHtml = `
            <form id="task-form" data-task-id="${taskId || ''}" class="space-y-4">
                <input type="text" name="title" required class="input-field w-full" placeholder="عنوان تسک" value="${task?.title || ''}">
                <select name="assignee" class="input-field w-full">
                    ${project.team.map(m => `<option ${task?.assignee === m.name ? 'selected' : ''}>${m.name}</option>`).join('')}
                </select>
                <select name="team" class="input-field w-full">
                    <option value="frontend" ${task?.team === 'frontend' ? 'selected' : ''}>فرانت‌اند</option>
                    <option value="backend" ${task?.team === 'backend' ? 'selected' : ''}>بک‌اند</option>
                    <option value="design" ${task?.team === 'design' ? 'selected' : ''}>طراحی</option>
                    <option value="bot" ${task?.team === 'bot' ? 'selected' : ''}>ربات</option>
                </select>
                <button type="submit" class="w-full primary-btn py-2">${title}</button>
            </form>`;
        App.showModal(title, formHtml);
    }

    function showMemberModal(memberId) {
        const member = project.team.find(m => m.id === memberId);
        if (!member) return;
        const modalHtml = `
            <div class="text-center -mt-16">
                 <img src="${member.avatar}" alt="Avatar" class="w-24 h-24 rounded-full border-4 border-accent-primary mx-auto">
                 <h2 class="text-3xl font-bold mt-4">${member.name}</h2>
                 <p class="text-accent-primary">${member.roles.map(r => r.title).join(' / ')}</p>
            </div>
            <div class="mt-8 text-start space-y-4">
                <p class="text-secondary text-center">${member.bio}</p>
                <div>
                    <h3 class="font-bold text-xl mb-2">حوزه مسئولیت‌ها</h3>
                    <ul class="space-y-2 list-disc list-inside text-secondary">${member.responsibilities.map(r => `<li>${r}</li>`).join('')}</ul>
                </div>
                 <div class="mt-6 text-center">${member.confirmed ? `<p class="font-bold text-green-400"><i class="fas fa-shield-alt"></i> عضویت تایید شده</p>` : `<button data-action="confirm-role" data-member-id="${member.id}" class="primary-btn">تایید عضویت و قبول مسئولیت</button>`}</div>
            </div>
        `;
        App.showModal('جزئیات عضو تیم', modalHtml);
    }

    // --- EVENT HANDLERS ---

    function handleFormSubmissions(e) {
        if (e.target.id === 'task-form') {
            e.preventDefault();
            const formData = new FormData(e.target);
            const taskId = e.target.dataset.taskId;
            const data = Object.fromEntries(formData.entries());
            if (taskId) { // Edit
                const taskIndex = project.tasks.findIndex(t => t.id === taskId);
                project.tasks[taskIndex] = { ...project.tasks[taskIndex], ...data };
            } else { // Add
                project.tasks.push({ id: `t${Date.now()}`, status: 'todo', ...data });
            }
            App.hideModal();
            renderBoardPage();
        }
    }

    function handleDashboardClicks(e) {
        const target = e.target.closest('[seed-action]');
        if (!target) return;
        const { action, taskId, memberId, requestId } = target.dataset;

        switch (action) {
            case 'add-task':
                showTaskModal();
                break;
            case 'edit-task':
                showTaskModal(taskId);
                break;
            case 'open-member-modal':
                showMemberModal(memberId);
                break;
            case 'approve-request': {
                const req = project.joinRequests.find(r => r.id === requestId);
                if (req) {
                    project.team.push({ id: `m${Date.now()}`, name: req.name, confirmed: false, avatar: `https://placehold.co/100x100/161b22/7d8590?text=${req.name.charAt(0)}`, roles: [{title: "عضو جدید"}], bio: `عضو جدید با مهارت ${req.skills}`, responsibilities: ["همکاری در توسعه"] });
                    project.joinRequests = project.joinRequests.filter(r => r.id !== requestId);
                    renderJoinRequestsPage();
                }
                break;
            }
            case 'reject-request':
                project.joinRequests = project.joinRequests.filter(r => r.id !== requestId);
                renderJoinRequestsPage();
                break;
            case 'confirm-role': {
                const member = project.team.find(m => m.id === memberId);
                if(member) member.confirmed = true;
                App.hideModal();
                // Optionally re-render team page if on it
                break;
            }
        }
    }

    function setupKanbanDragDrop() {
        let draggedTaskId = null;
        document.body.addEventListener('dragstart', e => { if (e.target.classList.contains('kanban-card')) { draggedTaskId = e.target.dataset.taskId; e.target.classList.add('dragging'); } });
        document.body.addEventListener('dragend', e => { if (e.target.classList.contains('kanban-card')) e.target.classList.remove('dragging'); });
        document.body.addEventListener('dragover', e => { e.preventDefault(); const column = e.target.closest('.kanban-column'); if (column) column.classList.add('drag-over'); });
        document.body.addEventListener('dragleave', e => { const column = e.target.closest('.kanban-column'); if (column) column.classList.remove('drag-over'); });
        document.body.addEventListener('drop', e => {
            e.preventDefault();
            const column = e.target.closest('.kanban-column');
            if (column && draggedTaskId) {
                const task = project.tasks.find(t => t.id === draggedTaskId);
                if (task) {
                    task.status = column.dataset.status;
                    renderBoardPage();
                }
            }
            document.querySelectorAll('.kanban-column').forEach(c => c.classList.remove('drag-over'));
        });
    }

    // --- INITIALIZATION ---
    function init() {
        initBaseLayout();

        // Call page-specific renderers
        if (currentPage === 'board.html') renderBoardPage();
        if (currentPage === 'join-requests.html') renderJoinRequestsPage();
        // ... Other renderers for timeline, analysis would be here ...

        // Setup event listeners
        const menuToggle = document.getElementById('menu-toggle-btn');
        const sidebar = document.getElementById('sidebar');
        if (menuToggle && sidebar) {
            menuToggle.addEventListener('click', () => {
                sidebar.classList.toggle('open');
            });
        }
        document.getElementById('theme-toggle-btn')?.addEventListener('click', () => App.toggleTheme());
        document.getElementById('lang-toggle-btn')?.addEventListener('click', () => App.toggleLanguage());
        document.body.addEventListener('submit', handleFormSubmissions);
        document.body.addEventListener('click', handleDashboardClicks);
        document.getElementById('add-task-btn')?.addEventListener('click', () => showTaskModal());
        document.querySelectorAll('.kanban-card').forEach(card => card.addEventListener('dblclick', (e) => showTaskModal(e.currentTarget.dataset.taskId)));
        document.querySelectorAll('.member-card').forEach(card => card.addEventListener('click', (e) => showMemberModal(e.currentTarget.dataset.memberId)));

        if (currentPage === 'board.html') setupKanbanDragDrop();
    }

    init();
});
