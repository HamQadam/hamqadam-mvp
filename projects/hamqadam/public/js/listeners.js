



document.addEventListener('DOMContentLoaded', () => {

    // --- CONFIGURATION ---
    // From config.js

    // --- I18N (STATIC UI LABELS ONLY) ---
    // From 118n.js

    // --- APP'S CORE STATE ---
    // From state.js

    // --- GLOBAL ELEMENTS ---
    // From elements.js

    // --- API & AUTHENTICATION HELPERS ---
    // From utility.js

    // --- FIXED: apiFetch no longer auto-logs-out on permission errors (401/403) for actions.
    // It only logs out if the main /api/seed fetch fails.
    // From utility.js

    // --- FIXED: Implemented user's requested avatar placeholder function ---
    // From utility.js

    // --- TEMPLATES ---
    // From templates.js

    // --- RENDER & LOGIC FUNCTIONS ---
    // From utility.js


    // --- FIXED: Language switching now more robustly triggers a full re-render ---
    // From utility.js


    // --- EVENT LISTENERS ---
    // From listeners.js

    // --- KANBAN DRAG & DROP ---
    // From listeners.js

    // Mobile menu toggle
    // From listeners.js

    // --- EVENT LISTENERS ---
    document.body.addEventListener('click', async (e) => {
        const target = e.target.closest('[seed-action]');
        if (!target) return;

        if (target.dataset.action === 'close-modal-overlay' && e.target !== target) return;

        const { action, view, taskId, memberId, requestId, phaseId } = target.dataset;

        switch(action) {
            case 'go-to-view': switchView(view); break;
            case 'go-to-public-view':
                document.querySelectorAll('#public-content-area .view-container').forEach(v => v.classList.add('hidden'));
                document.getElementById(`view-public-${view}`).classList.remove('hidden');
                break;
            case 'show-login':
                showView('view-public', false);
                showView('view-login', true);
                loginCard().innerHTML = getTemplate('login', appData);
                break;
            case 'close-modal': case 'close-modal-overlay': modalContainer().innerHTML = ''; break;
            case 'logout': logout(); break;
            case 'switch-theme': applyTheme(currentTheme === 'dark' ? 'light' : 'dark'); break;
            case 'switch-lang': setLanguage(currentLang === 'fa' ? 'en' : 'fa'); break;
            case 'view-phase': if(appData) { appData.settings.viewingPhaseId = phaseId; renderAll(); } break;
            case 'open-add-task-modal': modalContainer().innerHTML = getTemplate('addTaskModal', appData); break;
            case 'open-edit-task-modal': modalContainer().innerHTML = getTemplate('editTaskModal', { ...appData, taskId }); break;
            case 'open-member-modal': modalContainer().innerHTML = getTemplate('memberDetailModal', { ...appData, memberId }); break;
            case 'open-approve-request-modal': modalContainer().innerHTML = getTemplate('approveRequestModal', { ...appData, requestId }); break;
            case 'generate-password':
                const passInput = document.querySelector('input[name="password"]');
                if (passInput) passInput.value = Math.random().toString(36).slice(-8);
                break;
            case 'set-active-phase':
                try {
                    await apiFetch('/api/settings/active-phase', { method: 'PUT', body: JSON.stringify({ phaseId }) });
                    await initializeApp(true);
                } catch(err) { alert(`Error: ${err.message}`) }
                break;
            case 'confirm-role':
                try {
                    await apiFetch(`/api/team-members/${memberId}/confirm`, { method: 'PUT' });
                    modalContainer().innerHTML = '';
                    await initializeApp(true);
                } catch(err) { alert(`Error: ${err.message}`) }
                break;
            case 'reject-request':
                if (confirm('Are you sure you want to reject this request?')) {
                    try {
                        await apiFetch(`/api/join-requests/${requestId}`, { method: 'DELETE' });
                        await initializeApp(true);
                    } catch(err) { alert(`Error: ${err.message}`) }
                }
                break;
            // --- CMS ACTIONS ---
            case 'edit-content':
                document.querySelectorAll(`#view-${view} .content-block`).forEach(el => el.setAttribute('contenteditable', 'true'));
                target.classList.add('hidden');
                document.querySelector(`[data-action="save-content"][data-view="${view}"]`).classList.remove('hidden');
                break;
            case 'save-content':
                const updates = [];
                document.querySelectorAll(`#view-${view} .content-block`).forEach(el => {
                    updates.push({
                        key: el.dataset.key,
                        value: el.innerHTML
                    });
                    el.setAttribute('contenteditable', 'false');
                });
                try {
                    await apiFetch('/api/content', { method: 'PUT', body: JSON.stringify({ lang: currentLang, updates }) });
                    target.classList.add('hidden');
                    document.querySelector(`[data-action="edit-content"][data-view="${view}"]`).classList.remove('hidden');
                    await initializeApp(true); // Refresh seed from server
                } catch (err) {
                    alert(`Failed to save content: ${err.message}`);
                }
                break;
        }
    });

    document.body.addEventListener('change', async (e) => {
        const target = e.target.closest('[seed-action="upload-avatar"]');
        if (!target || !target.files[0]) return;

        const memberId = target.dataset.memberId;
        const formData = new FormData();
        formData.append('avatar', target.files[0]);

        const uploadButton = document.querySelector(`label[for="avatar-input-${memberId}"]`);
        const originalText = uploadButton.textContent;
        uploadButton.textContent = t('memberModal.avatarUploading');

        try {
            await apiFetch(`/api/team-members/${memberId}/avatar`, { method: 'POST', body: formData });
            alert(t('memberModal.avatarUpdated'));
            modalContainer().innerHTML = '';
            await initializeApp(true);
        } catch (error) {
            alert(`Avatar Upload Failed: ${error.message}`);
            uploadButton.textContent = originalText;
        }
    });

    document.body.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const button = form.querySelector('button[type="submit"]');
        if(!button) return;

        const originalButtonHTML = button.innerHTML;
        button.disabled = true;
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        const formData = new FormData(form);

        try {
            if (form.id === 'login-form') {
                const data = Object.fromEntries(formData.entries());
                const { accessToken } = await apiFetch('/api/login', { method: 'POST', body: JSON.stringify(data) });
                setToken(accessToken);
                appData = null; // force seed refresh after login
                activeView = 'proposal'; // Set default view on login
                await initializeApp();
                // On successful login, the view is replaced, so no need to reset the button.
            } else if (form.id === 'join-request-form') {
                const data = Object.fromEntries(formData.entries());
                await apiFetch('/api/join-requests', { method: 'POST', body: JSON.stringify(data) });
                alert(t('joinPage.requestSuccess'));
                form.reset();
                button.disabled = false;
                button.innerHTML = originalButtonHTML;
            } else if (form.id === 'approve-request-form') {
                const roles = formData.getAll('role').map(tag => ({ tag, title: t(`teamPage.synergy${tag.charAt(0).toUpperCase() + tag.slice(1)}`) }));
                // Responsibilities are split by newline
                const responsibilities_fa = formData.get('responsibilities').split('\n').filter(line => line.trim() !== '');
                const body = {
                    username: formData.get('username'),
                    password: formData.get('password'),
                    confirmed: formData.get('confirmed') === 'on',
                    roles,
                    responsibilities: { fa: responsibilities_fa, en: [] } // For now, only FA is captured from UI
                };
                const {username, password} = await apiFetch(`/api/join-requests/${form.dataset.requestId}/approve`, { method: 'POST', body: JSON.stringify(body) });
                modalContainer().innerHTML = getTemplate('credentialsModal', {credentials: {username, password}});
                await initializeApp(true);
            } else if (form.id === 'add-task-form') {
                const data = Object.fromEntries(formData.entries());
                data.phaseId = appData.settings.activePhaseId;
                await apiFetch('/api/tasks', { method: 'POST', body: JSON.stringify(data) });
                modalContainer().innerHTML = '';
                await initializeApp(true);
            } else if (form.id === 'edit-task-form') {
                const data = Object.fromEntries(formData.entries());
                await apiFetch(`/api/tasks/${form.dataset.taskId}`, { method: 'PUT', body: JSON.stringify(data) });
                modalContainer().innerHTML = '';
                await initializeApp(true);
            }
        } catch (error) {
            alert(`Operation failed: ${error.message}`);
            button.disabled = false;
            button.innerHTML = originalButtonHTML;
        }
    });

// --- KANBAN DRAG & DROP ---
    let draggedTaskId = null;
    document.body.addEventListener('dragstart', e => {
        const card = e.target.closest('[seed-task-id][draggable="true"]');
        if (card) { draggedTaskId = card.dataset.taskId; setTimeout(() => card.classList.add('dragging'), 0); }
    });
    document.body.addEventListener('dragend', e => {
        const card = e.target.closest('[seed-task-id]');
        if(card) card.classList.remove('dragging');
    });
    document.body.addEventListener('dragover', e => { e.preventDefault(); e.target.closest('.kanban-column')?.classList.add('drag-over'); });
    document.body.addEventListener('dragleave', e => e.target.closest('.kanban-column')?.classList.remove('drag-over'));
    document.body.addEventListener('drop', async (e) => {
        e.preventDefault();
        const column = e.target.closest('.kanban-column');
        if(column) column.classList.remove('drag-over');
        if (column && draggedTaskId) {
            const newStatus = column.dataset.status;
            const task = appData.tasks.find(t => t.id === draggedTaskId);
            if (task && task.status !== newStatus) {
                const cardElement = document.querySelector(`[data-task-id="${draggedTaskId}"]`);
                try {
                    // Optimistic UI update: move the card visually first.
                    column.querySelector('.tasks-container').appendChild(cardElement);

                    await apiFetch(`/api/tasks/${draggedTaskId}/status`, { method: 'PUT', body: JSON.stringify({ status: newStatus }) });
                    // API was successful, re-sync with server state for consistency.
                    await initializeApp(true);
                } catch(err) {
                    alert(`Permission Denied: ${err.message}`);
                    // Revert to server state on failure.
                    await initializeApp(true);
                }
            }
            draggedTaskId = null;
        }
    });

// menuToggle.addEventListener('click', () => {
//   sidebarEl.classList.toggle('translate-x-0');
// });

// Mobile menu toggle
    menuToggle().addEventListener('click', () => {
        sidebarEl().classList.toggle(currentLang === 'fa' ? 'translate-x-full' : '-translate-x-full');
        sidebarEl().classList.toggle(currentLang === 'fa' ? 'translate-x-0' : 'translate-x-0');
    });

    window.addEventListener('resize', handleResize);

    // --- APP INITIALIZATION ---
    initLangAndTheme();
    if (getToken()) {
        initializeApp();
    } else {
        initializePublicView();
    }
});