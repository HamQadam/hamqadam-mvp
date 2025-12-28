document.addEventListener('DOMContentLoaded', () => {
    // Check login status
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'login.html';
        return;
    }

    // --- GLOBAL ELEMENTS & STATE ---
    const { body } = document;
    const mainApp = document.getElementById('main-app');
    const contentArea = document.getElementById('content-area');
    const modalContainer = document.getElementById('modal-container');
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.getElementById('menu-toggle');
    const mobileHeaderTitle = document.getElementById('mobile-header-title');
    let activeCharts = [];

    // Get the current project seed for the dashboard
    const currentProject = appData.projects[appData.settings.currentProjectId];

    // --- TRANSLATION & THEME HELPERS ---
    const t = (key) => themeManager.t(key);
    const d = (obj) => obj[appData.settings.language] || obj['fa'];

    // --- TEMPLATES ---
    const templates = {
        proposal: () => `
            <h1 class="text-4xl font-black mb-8"><span data-translate="proposal_header"></span><span class="gradient-text">${currentProject.name}</span></h1>
            <div class="section-card">
                <h2 class="text-3xl font-bold mb-4 flex items-center"><i class="fas fa-eye text-violet-400"></i><span class="ms-3">${t('vision')}</span></h2>
                <p class="text-lg text-secondary leading-relaxed">${currentProject.proposal.vision}</p>
            </div>
             <div class="section-card">
                <h2 class="text-3xl font-bold mb-4 flex items-center"><i class="fas fa-bullseye text-violet-400"></i><span class="ms-3">${t('mission')}</span></h2>
                <p class="text-lg text-secondary leading-relaxed">${currentProject.proposal.mission}</p>
            </div>`,
        team: () => `
             <h1 class="text-4xl font-bold mb-8" data-translate="team_management_header"></h1>
            <div class="section-card">
                <h2 class="text-2xl font-bold mb-6 text-center" data-translate="key_members"></h2>
                <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                ${currentProject.team.map(m => `
                    <div class="member-card" data-action="open-member-modal" data-member-id="${m.id}">
                        <img src="${m.avatar}" alt="Avatar" class="member-avatar">
                        <h4 class="font-bold text-xl">${m.name}</h4>
                        <div class="mt-3 flex flex-wrap justify-center gap-2">
                            ${m.roles.map(r => `<span class="role-tag">${r.title}</span>`).join('')}
                        </div>
                    </div>`).join('')}
                </div>
            </div>`,
        timeline: () => {
            const viewingPhase = currentProject.phases.find(p => p.id === appData.settings.viewingPhaseId);
            const totalDuration = currentProject.phases.reduce((sum, p) => sum + p.duration, 0);
            return `
                <h1 class="text-4xl font-bold mb-8" data-translate="timeline_header"></h1>
                <div class="section-card">
                    <div class="p-4">
                        <div class="timeline-track">
                            ${currentProject.phases.map(p => `<div class="timeline-progress-segment phase-${p.id} ${appData.settings.activePhaseId === p.id ? 'ring-2 ring-white/50' : ''}" style="width: ${(p.duration / totalDuration) * 100}%" data-action="view-phase" data-phase-id="${p.id}" title="${d(p.title)}: ${p.startDate} - ${p.endDate}"></div>`).join('')}
                        </div>
                        <div class="timeline-labels">
                             ${currentProject.phases.map(p => `<div class="timeline-label ${appData.settings.viewingPhaseId === p.id ? 'active-label' : ''}" style="width: ${(p.duration / totalDuration) * 100}%">${d(p.title).split(':')[0]}</div>`).join('')}
                        </div>
                    </div>
                    <div class="mt-8 pt-8 border-t border-color">
                        <div class="flex flex-wrap justify-between items-center gap-4 mb-6">
                            <div><h2 class="text-3xl font-black">${d(viewingPhase.title)}</h2><p class="text-sm text-secondary font-mono">${viewingPhase.startDate} - ${viewingPhase.endDate}</p></div>
                            ${viewingPhase.id === appData.settings.activePhaseId ? `<div class="font-bold text-green-400 bg-green-500/10 px-4 py-2 rounded-lg flex items-center gap-2"><i class="fas fa-check-circle"></i><span data-translate="active_phase"></span></div>` : `<button data-action="set-active-phase" data-phase-id="${viewingPhase.id}" class="primary-btn py-2 px-4 font-bold" data-translate="activate_phase"></button>`}
                        </div>
                        <div class="grid md:grid-cols-1 lg:grid-cols-2 gap-6 text-start">
                             <div class="phase-info-card"><h3><i class="fas fa-bullseye text-violet-400"></i><span class="ms-2">${t('phase_goal')}</span></h3><p class="text-secondary text-sm leading-relaxed">${d(viewingPhase.goal)}</p></div>
                             <div class="phase-info-card"><h3><i class="fas fa-box-open text-violet-400"></i><span class="ms-2">${t('phase_deliverables')}</span></h3><ul class="space-y-2 text-sm">${d(viewingPhase.features).map(f => `<li>${f}</li>`).join('')}</ul></div>
                             <div class="phase-info-card lg:col-span-2"><h3><i class="fas fa-calendar-week text-violet-400"></i><span class="ms-2">${t('weekly_schedule')}</span></h3><div class="week-grid">${viewingPhase.weeks.map(w => `<div class="week-box">${t('week')} ${w}</div>`).join('')}</div></div>
                        </div>
                    </div>
                </div>`
        },
        board: () => `
            <div class="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div><h1 class="text-3xl md:text-4xl font-bold" data-translate="board_header"></h1><p class="text-secondary mt-2">${t('board_active_phase')} <span class="font-bold">${d(currentProject.phases.find(p=>p.id===appData.settings.activePhaseId).title)}</span></p></div>
                <button data-action="open-modal" data-modal="addTaskModal" class="primary-btn font-bold py-2 px-4 flex items-center gap-2"><i class="fas fa-plus"></i><span data-translate="new_task"></span></button>
            </div>
            <div class="kanban-board">
            ${['todo', 'doing', 'done'].map(status => `<div class="kanban-column" data-status="${status}"><h3 class="font-bold text-center mb-4 text-secondary">${t(status)} (${currentProject.tasks.filter(t => t.status === status).length})</h3><div class="tasks-container min-h-[300px] space-y-4">${currentProject.tasks.filter(t => t.status === status).map(t => `<div class="kanban-card card-${t.team}" draggable="true" data-task-id="${t.id}"><p class="font-bold">${t.title}</p><span class="text-sm text-secondary">${t.assignee}</span></div>`).join('') || `<p class="text-xs text-secondary text-center p-4">${t('no_tasks')}</p>`}</div></div>`).join('')}
            </div>`,
        analysis: () => `
             <h1 class="text-4xl font-bold mb-8" data-translate="analysis_header"></h1>
             <div class="grid grid-cols-1 lg:grid-cols-2 gap-8"><div class="section-card"><h2 class="text-2xl font-bold mb-4 text-center" data-translate="tasks_by_status"></h2><canvas id="tasks-by-status-chart"></canvas></div><div class="section-card"><h2 class="text-2xl font-bold mb-4 text-center" data-translate="tasks_by_team"></h2><canvas id="tasks-by-team-chart"></canvas></div></div>`,
        join: () => `
            <div class="max-w-4xl mx-auto"><div class="section-card"><h2 class="text-2xl font-bold mb-6 text-center" data-translate="join_form_header"></h2><form id="join-request-form" class="space-y-6"><div class="grid md:grid-cols-2 gap-6"><div><label class="block mb-2" data-translate="your_name"></label><input type="text" name="name" required class="input-field w-full"></div><div><label class="block mb-2" data-translate="contact_info"></label><input type="text" name="contact" required class="input-field w-full"></div></div><div><label class="block mb-2" data-translate="your_skills"></label><input type="text" name="skills" required class="input-field w-full"></div><div><label class="block mb-2" data-translate="your_message"></label><textarea name="message" rows="4" class="input-field w-full"></textarea></div><button type="submit" class="w-full primary-btn py-3 text-lg font-bold" data-translate="send_request"></button></form></div><div class="section-card"><h2 class="text-2xl font-bold mb-6" data-translate="pending_requests"></h2><div class="space-y-4">${currentProject.joinRequests.map(r => `<div class="bg-primary p-4 rounded-lg flex justify-between items-center"><div><p class="font-bold">${r.name}</p><p class="text-sm text-violet-400">${r.skills}</p></div><div class="flex gap-2"><button data-action="approve-request" data-request-id="${r.id}" class="bg-green-600 hover:bg-green-700 text-white p-2 rounded-lg"><i class="fas fa-check"></i></button><button data-action="reject-request" data-request-id="${r.id}" class="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg"><i class="fas fa-times"></i></button></div></div>`).join('') || `<p class="text-center text-secondary">${t('no_requests')}</p>`}</div></div></div>`,
        docs: () => `<h1 class="text-4xl font-bold mb-8" data-translate="docs_header"></h1><div class="section-card"><h2 class="text-2xl font-bold mb-4" data-translate="architecture"></h2><p class="text-secondary">محتوای کامل معماری اینجا قرار می‌گیرد...</p></div>`,
        memberDetailModal: (memberId) => {
            const member = currentProject.team.find(m => m.id === memberId);
            if (!member) return '';
            return `<div class="modal-overlay active" data-action="close-modal-overlay"><div class="modal-content relative"><button data-action="close-modal" class="absolute top-4 end-4 text-2xl text-secondary hover:text-primary">&times;</button><div class="text-center"><div class="relative w-24 h-24 mx-auto"><img src="${member.avatar}" alt="Avatar" class="w-24 h-24 rounded-full border-4 border-violet-500 -mt-12"><label for="avatar-upload" class="absolute bottom-0 end-0 bg-gray-800 rounded-full p-2 cursor-pointer hover:bg-gray-700"><i class="fas fa-camera text-white"></i><input type="file" id="avatar-upload" class="hidden" accept="image/*" data-action="upload-avatar" data-member-id="${member.id}"></label></div><h2 class="text-3xl font-bold mt-4">${member.name}</h2><div class="mt-3 flex flex-wrap justify-center gap-2">${member.roles.map(r => `<span class="role-tag">${r.title}</span>`).join('')}</div></div><div class="mt-8 text-start"><p class="text-secondary text-center mb-4">${member.bio}</p><h3 class="font-bold text-xl mb-4"><span data-translate="member_responsibilities"></span></h3><ul class="space-y-3">${member.responsibilities.map(resp => `<li class="flex items-start"><i class="fas fa-check-double text-violet-400 mt-1"></i><span class="ms-3 text-secondary">${resp}</span></li>`).join('')}</ul></div><div class="mt-8">${!member.confirmed ? `<button data-action="confirm-role" data-member-id="${member.id}" class="w-full primary-btn font-bold py-2" data-translate="confirm_role"></button>` : `<p class="text-center font-bold text-green-400"><i class="fas fa-shield-alt"></i> <span data-translate="role_confirmed"></span></p>`}</div></div></div>`;
        },
        addTaskModal: () => `<div class="modal-overlay active" data-action="close-modal-overlay"><div class="modal-content"><h2 class="text-2xl font-bold mb-4">${t('new_task')}</h2><form id="add-task-form" class="space-y-4"><input type="text" name="title" required class="input-field w-full" placeholder="${t('new_task')}"><select name="assignee" class="input-field w-full">${currentProject.team.map(m => `<option>${m.name}</option>`).join('')}</select><select name="team" class="input-field w-full"><option value="backend">${t('backend')}</option><option value="frontend">${t('frontend')}</option><option value="bot">${t('bot')}</option></select><button type="submit" class="w-full primary-btn py-2" data-translate="send_request"></button></form></div></div>`,
    };

    // --- RENDER FUNCTION ---
    const renderView = (viewName) => {
        if (!contentArea) return;
        activeCharts.forEach(chart => chart.destroy());
        activeCharts = [];
        contentArea.innerHTML = templates[viewName]();
        if (viewName === 'analysis') renderAnalysisCharts();
        themeManager.translateAll();
    };

    // --- CHART RENDERING ---
    const renderAnalysisCharts = () => {
        const statusCounts = currentProject.tasks.reduce((acc, task) => { acc[task.status] = (acc[task.status] || 0) + 1; return acc; }, {});
        const teamCounts = currentProject.tasks.reduce((acc, task) => { acc[task.team] = (acc[task.team] || 0) + 1; return acc; }, {});

        const chartOptions = (isDoughnut = false) => ({
            responsive: true,
            plugins: { legend: { labels: { color: 'var(--text-primary)' } } },
            scales: isDoughnut ? {} : {
                y: { ticks: { color: 'var(--text-secondary)' }, grid: { color: 'var(--border-color-soft)' } },
                x: { ticks: { color: 'var(--text-secondary)' }, grid: { color: 'transparent' } }
            }
        });

        activeCharts.push(new Chart(document.getElementById('tasks-by-status-chart').getContext('2d'), {
            type: 'doughnut',
            data: { labels: [t('done'), t('doing'), t('todo')], datasets: [{ label: t('task_count'), data: [statusCounts.done || 0, statusCounts.doing || 0, statusCounts.todo || 0], backgroundColor: ['#238636', '#58a6ff', '#7d8590'], borderColor: 'var(--bg-tertiary)' }] },
            options: chartOptions(true)
        }));
        activeCharts.push(new Chart(document.getElementById('tasks-by-team-chart').getContext('2d'), {
            type: 'bar',
            data: { labels: Object.keys(teamCounts).map(k => t(k)), datasets: [{ label: t('task_count'), data: Object.values(teamCounts), backgroundColor: ['#238636', '#d2a8ff', '#58a6ff', '#db61a2'] }] },
            options: chartOptions()
        }));
    };

    // --- APP INITIALIZATION ---
    let currentView = 'proposal';
    const navLinks = document.querySelectorAll('.sidebar-link');

    const switchView = (viewName) => {
        currentView = viewName;
        if(viewName === 'timeline') appData.settings.viewingPhaseId = appData.settings.activePhaseId;
        const activeLink = document.querySelector(`.sidebar-link[data-view="${viewName}"]`);
        if (activeLink) mobileHeaderTitle.textContent = t(`view_${viewName}`);
        navLinks.forEach(link => link.classList.toggle('active', link.dataset.view === viewName));
        renderView(viewName);
        if (window.innerWidth < 767) sidebar.classList.add('-translate-x-full'); else sidebar.classList.remove('-translate-x-full');
    };

    navLinks.forEach(link => link.addEventListener('click', (e) => switchView(e.currentTarget.dataset.view)));
    menuToggle.addEventListener('click', () => sidebar.classList.toggle('-translate-x-full'));
    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('isLoggedIn');
        window.location.href = 'index.html';
    });

    document.getElementById('theme-toggle').addEventListener('click', () => {
        const newTheme = body.classList.contains('dark') ? 'light' : 'dark';
        themeManager.setTheme(newTheme, () => renderView(currentView));
    });

    document.getElementById('lang-toggle').addEventListener('click', () => {
        const newLang = body.classList.contains('lang-fa') ? 'en' : 'fa';
        themeManager.setLanguage(newLang, () => switchView(currentView));
    });

    // --- EVENT DELEGATION ---
    document.body.addEventListener('click', e => {
        const target = e.target.closest('[seed-action]');
        if (!target) return;
        const { action, phaseId, memberId, requestId } = target.dataset;
        const actions = {
            'view-phase': () => { appData.settings.viewingPhaseId = phaseId; renderView('timeline'); },
            'set-active-phase': () => { appData.settings.activePhaseId = phaseId; appData.settings.viewingPhaseId = phaseId; renderView('timeline'); },
            'open-member-modal': () => modalContainer.innerHTML = templates.memberDetailModal(memberId),
            'open-modal': (e) => modalContainer.innerHTML = templates[e.currentTarget.dataset.modal](),
            'close-modal': () => modalContainer.innerHTML = '',
            'close-modal-overlay': e => { if (e.target.classList.contains('modal-overlay')) modalContainer.innerHTML = ''; }
        };
        if (actions[action]) actions[action](e);
        themeManager.translateAll();
    });

    // Form Submissions
    document.body.addEventListener('submit', e => {
        e.preventDefault();
        const form = e.target;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        if (form.id === 'add-task-form') { currentProject.tasks.push({ id: `t${Date.now()}`, status: 'todo', phaseId: appData.settings.activePhaseId, ...data }); modalContainer.innerHTML = ''; renderView('board'); }
    });

    // Drag and Drop
    let draggedTaskId = null;
    document.body.addEventListener('dragstart', e => { if (e.target.classList.contains('kanban-card')) { draggedTaskId = e.target.dataset.taskId; e.target.classList.add('dragging'); } });
    document.body.addEventListener('dragend', e => { if (e.target.classList.contains('kanban-card')) e.target.classList.remove('dragging'); });
    document.body.addEventListener('dragover', e => { e.preventDefault(); const column = e.target.closest('.kanban-column'); if (column) column.classList.add('drag-over'); });
    document.body.addEventListener('dragleave', e => { const column = e.target.closest('.kanban-column'); if (column) column.classList.remove('drag-over'); });
    document.body.addEventListener('drop', e => { e.preventDefault(); const column = e.target.closest('.kanban-column'); if (column && draggedTaskId) { const task = currentProject.tasks.find(t => t.id === draggedTaskId); if (task) { task.status = column.dataset.status; renderView('board'); } } document.querySelectorAll('.kanban-column').forEach(c => c.classList.remove('drag-over')); });

    // Avatar Upload
    document.body.addEventListener('change', e => {
        const target = e.target.closest('[seed-action="upload-avatar"]');
        if (target && e.target.files && e.target.files[0]) {
            const memberId = target.dataset.memberId;
            const member = currentProject.team.find(m => m.id === memberId);
            if (member) {
                const reader = new FileReader();
                reader.onload = (ev) => { member.avatar = ev.target.result; modalContainer.innerHTML = templates.memberDetailModal(memberId); themeManager.translateAll(); }
                reader.readAsDataURL(e.target.files[0]);
            }
        }
    });

    // Initial Load
    switchView('proposal');
});
