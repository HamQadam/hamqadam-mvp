document.addEventListener('DOMContentLoaded', () => {

    // --- GLOBAL ELEMENTS ---
    const loadingView = document.getElementById('view-loading');
    const loginView = document.getElementById('view-login');
    const publicView = document.getElementById('view-public');
    const mainApp = document.getElementById('main-app');
    const contentArea = document.getElementById('content-area');
    const publicContentArea = document.getElementById('public-content-area');
    const modalContainer = document.getElementById('modal-container');
    const sidebarEl = document.getElementById('sidebar');
    const menuToggle = document.getElementById('menu-toggle');
    const mobileHeaderTitle = document.getElementById('mobile-header-title');
    const loginCard = document.getElementById('login-card');
    const htmlEl = document.documentElement;

    // --- API & AUTHENTICATION HELPERS ---
    const getToken = () => localStorage.getItem('jwt');
    const setToken = (token) => localStorage.setItem('jwt', token);


    // --- FIXED: apiFetch no longer auto-logs-out on permission errors (401/403) for actions.
    // It only logs out if the main /api/seed fetch fails.
    const apiFetch = async (endpoint, options = {}) => {
        const token = getToken();
        const headers = {'Content-Type': 'application/json', ...options.headers};
        if (token) headers['Authorization'] = `Bearer ${token}`;
        if (options.body instanceof FormData) delete headers['Content-Type'];

        try {
            const response = await fetch(`${API_URL}${endpoint}`, {...options, headers});
            if (!response.ok) {
                if ((response.status === 401 || response.status === 403) && endpoint.startsWith('/api/data')) {
                    logout(); // Only logout on critical seed fetch failure
                }
                const errorData = await response.json().catch(() => ({message: response.statusText}));
                const errorMessage = errorData.message || 'An unknown error occurred';
                // Don't alert here, let the caller handle it.
                throw new Error(errorMessage);
            }
            return response.status === 204 ? null : response.json();
        } catch (error) {
            console.error(`API Error on ${endpoint}:`, error);
            // Let the caller handle alerting the user.
            throw error;
        }
    };


    // --- TEMPLATES ---
    const getTemplate = (templateName, data = appData) => {
        return selectTemplate(templateName, data);
    }

    // --- RENDER & LOGIC FUNCTIONS ---
    const applyTheme = (theme) => {
        htmlEl.dataset.theme = theme;
        currentTheme = theme;
        localStorage.setItem('theme', theme);
        const themeIcon = document.getElementById('theme-icon');
        const themeText = document.getElementById('theme-text');
        if (themeIcon) {
            themeIcon.className = `fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'} fa-fw ${currentLang === 'fa' ? 'ml-3' : 'mr-3'}`;
            themeText.textContent = theme === 'dark' ? t('themeLight') : t('themeDark');
        }
        if (appData && (activeView === 'analysis' || document.getElementById('tasks-by-status-chart'))) {
            // Re-render charts on theme change
            setTimeout(() => renderAll(), 50);
        }
    };

    // --- FIXED: Language switching now more robustly triggers a full re-render ---
    const setLanguage = (lang) => {
        currentLang = lang;
        localStorage.setItem('lang', lang);
        htmlEl.lang = lang;
        htmlEl.dir = lang === 'fa' ? 'rtl' : 'ltr';
        if (document.querySelector('[data-translate="loadingText"]')) {
            document.querySelector('[data-translate="loadingText"]').textContent = t('loadingText');
        }

        const token = getToken();
        if (token) {
            initializeApp(true); // Force re-render on language change
        } else {
            initializePublicView(true); // Force re-render on language change
        }
    };

    const initLangAndTheme = () => {
        applyTheme(localStorage.getItem('theme') || 'dark');
        // Set language, but don't fetch seed yet. The main init functions will do that.
        currentLang = localStorage.getItem('lang') || 'fa';
        htmlEl.lang = currentLang;
        htmlEl.dir = currentLang === 'fa' ? 'rtl' : 'ltr';
        if(document.querySelector('[data-translate="loadingText"]')) {
            document.querySelector('[data-translate="loadingText"]').textContent = t('loadingText');
        }
    };

    const renderTodayMarker = () => {
        if (!appData || !appData.phases || appData.phases.length === 0) return;
        const marker = document.getElementById('today-marker');
        if (!marker) return;

        const today = new Date();
        const firstPhase = appData.phases[0];
        const lastPhase = appData.phases[appData.phases.length - 1];


        const projectStartDate = new Date(firstPhase.start_date);
        const projectEndDate = new Date(lastPhase.end_date);

        if (today < projectStartDate || today > projectEndDate) {
            marker.classList.add('hidden');
            return;
        }

        const totalProjectDuration = projectEndDate - projectStartDate;
        if (totalProjectDuration <= 0) return;
        const elapsedDuration = today - projectStartDate;

        const percentage = (elapsedDuration / totalProjectDuration) * 100;


        if (currentLang === 'fa') {
            marker.style.right = `${percentage}%`;
        } else {
            marker.style.left = `${percentage}%`;
        }

        const todayFormatted = today.toLocaleDateString(currentLang === 'fa' ? 'fa-IR' : 'en-CA');
        marker.dataset.tooltip = `${t('timelinePage.today')} (${todayFormatted})`;
        marker.classList.remove('hidden');
    };

    const renderAll = () => {
        if (!appData) return;
        if (appData.user) {
            sidebarEl.innerHTML = getTemplate('sidebar');
            switchView(activeView, true);
        } else {
            document.getElementById('public-header-title').textContent = t('appName', appData.content);
            document.getElementById('view-public-proposal').innerHTML = getTemplate('proposal', appData);
            document.getElementById('view-public-join').innerHTML = getTemplate('join', appData);
        }
    };

    const showView = (viewId, show) => {
        document.getElementById(viewId)?.classList.toggle('hidden', !show);
    };

    const initializePublicView = async (force = false) => {
        showView('view-loading', true);
        showView('main-app', false);
        showView('view-login', false);

        try {
            if (!appData || force) {
                // appData = await apiFetch('/api/public-data');
                appData = {}
                appData.user = null; // Ensure no user seed
            }
            document.title = t('appName');

            showView('view-loading', false);
            // showView('view-public', true);
            showView('view-public', false);
            showView('view-login', true);
            loginCard.innerHTML = getTemplate('login');
            renderAll();
        } catch (error) {
            loadingView.innerHTML = `Error loading public data. Please refresh.`;
        }
    }

    const selectProject = (projectId, changeView = true) => {
        if (!originalAppData.projects[projectId]) {
            localStorage.removeItem("current-project");
            return
        }
        currentProject = projectId;
        localStorage.setItem('current-project', projectId);
        document.querySelectorAll('.project-item-activation').forEach(item => item.classList.add('hidden'));
        document.getElementById('project-item-' + projectId)?.classList.remove('hidden');
        appData = {...originalAppData, ...originalAppData.projects[projectId]}
        sidebarEl.innerHTML = getTemplate('sidebar');
        document.title = t('appName', appData.content);
        if (!appData.settings.viewingPhaseId) {
            appData.settings.viewingPhaseId = appData.settings.activePhaseId;
        }
        if (changeView) switchView('proposal');
    }

    const initializeApp = async (force = false) => {
        showView('view-public', false);
        showView('view-login', false);
        showView('main-app', false);
        showView('view-loading', true);

        try {
            // Only re-fetch if seed is not present or a force update (like lang change) is requested
            if (!appData || force) {
                originalAppData = await apiFetch(`/api/data?lang=${currentLang}`);
                // --- MOCK DATA for dynamic sections for demonstration ---
// In your real backend, you would fetch this from the database.
//                 if (!originalAppData.sections) {
//                     originalAppData.sections = [{
//                         id: 'dyn_sec_1',
//                         page: 'proposal',
//                         order: 1,
//                         title_fa: 'چشم‌انداز محصول (تست)',
//                         title_en: 'Product Vision (Test)',
//                         content_fa: '<p>اینجا محتوای مربوط به چشم‌انداز محصول قرار می‌گیرد.</p><script>alert("XSS Vulnerability!")<\/script>',
//                         content_en: '<p>This is where the product vision content goes.</p>',
//                         files: [{
//                             id: 'f1', section_id: 'dyn_sec_1', name: 'diagram.pdf', url: '#', type: 'pdf', size: '1.2MB'
//                         }, {
//                             id: 'f2',
//                             section_id: 'dyn_sec_1',
//                             name: 'research.docx',
//                             url: '#',
//                             type: 'docx',
//                             size: '870KB'
//                         }]
//                     }, {
//                         id: 'dyn_sec_3',
//                         page: 'docs',
//                         order: 1,
//                         title_fa: 'معماری کلی (تست)',
//                         title_en: 'Overall Architecture (Test)',
//                         content_fa: '<h3>مقدمه</h3><p>این سند معماری پلتفرم را تشریح می‌کند.</p>',
//                         content_en: '<h3>Introduction</h3><p>This document describes the platform architecture.</p>',
//                         files: []
//                     }];
//                 }
                if (!originalAppData.messages) {
                    const currentUserId = originalAppData.user.id;
                    const otherUser = (originalAppData.team || []).find(u => u.id !== currentUserId);
                    // originalAppData.messages = [
                    //     {
                    //     id: 'msg1',
                    //     sender_id: otherUser?.id || 'user-2',
                    //     sender_name: otherUser?.name || 'سارا رضایی',
                    //     recipient_id: 'broadcast',
                    //     content: 'سلام به همه! لطفاً گزارش هفتگی خود را تا فردا ارسال کنید.',
                    //     files: [{name: 'Weekly-Report-Template.docx', size: '45KB', type: 'docx', url: '#'}],
                    //     timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
                    //     is_read: false
                    // }, {
                    //     id: 'msg2',
                    //     sender_id: otherUser?.id || 'user-2',
                    //     sender_name: otherUser?.name || 'سارا رضایی',
                    //     recipient_id: currentUserId,
                    //     content: 'فایل طراحی جدید رو برات فرستادم، لطفاً بررسی کن.',
                    //     files: [{name: 'New-Designs-Final.pdf', size: '2.4MB', type: 'pdf', url: '#'}],
                    //     timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                    //     is_read: false
                    // }, {
                    //     id: 'msg3',
                    //     sender_id: currentUserId,
                    //     sender_name: originalAppData.user.name,
                    //     recipient_id: otherUser?.id || 'user-2',
                    //     content: 'عالیه، ممنون. الان می‌بینم.',
                    //     files: [],
                    //     timestamp: new Date(Date.now() - 1.9 * 60 * 60 * 1000).toISOString(),
                    //     is_read: true
                    // },];
                }

                // داخل initializeApp
                if (!originalAppData.eventing) {
                    originalAppData.eventing = {
                        spaces: [{
                            id: 'space1', name: 'اتاق جلسات پروژه', type: 'physical', location: 'دفتر مرکزی، طبقه دوم'
                        }, {
                            id: 'space2',
                            name: 'لینک جلسه روزانه',
                            type: 'virtual',
                            location: 'https://meet.google.com/xyz-abc-def'
                        }], routines: [{
                            id: 'routine1',
                            title: 'جلسه استندآپ روزانه',
                            description: 'بررسی تسک‌های روزانه',
                            recurrence: {type: 'daily', days: []}
                        }, {
                            id: 'routine2',
                            title: 'مرور هفتگی کد',
                            description: 'بررسی کدهای نوشته شده در هفته',
                            recurrence: {type: 'weekly', days: [3]}
                        } // Wednesday
                        ], events: [{
                            id: 'evt1',
                            title: 'جلسه برنامه‌ریزی اسپرینت',
                            date: '2025-07-01T10:00:00',
                            space_id: 'space1',
                            description: 'برنامه‌ریزی برای دو هفته آینده',
                            files: [],
                            attendees: [{
                                user_id: originalAppData.user.id,
                                name: originalAppData.user.name,
                                avatar: originalAppData.user.avatar_url,
                                rsvp: 'going',
                                attended: false
                            }, {
                                user_id: 'user-2', name: 'سارا رضایی', avatar: null, rsvp: 'pending', attended: false
                            }]
                        }]
                    };
                }


                // originalAppData.phases = [{
                //     id: 'p1',
                //     title_fa: 'فاز اول: تحقیق و طراحی',
                //     title_en: 'Phase 1: Research & Design',
                //     goal_fa: 'هدف اصلی این فاز، شناخت کامل نیازمندی‌ها و طراحی اولیه پلتفرم است.',
                //     goal_en: 'Main goal is to understand requirements and create initial design.',
                //     start_date: '2025-06-01',
                //     end_date: '2025-06-30',
                //     features: [{
                //         id: 'f1',
                //         text_fa: 'تحقیق بازار',
                //         text_en: 'Market Research',
                //         is_completed: true
                //     }, {id: 'f2', text_fa: 'طراحی وایرفریم‌ها', text_en: 'Wireframe Design', is_completed: false},],
                //     scenarios: [{
                //         id: 's1', text_fa: 'ثبت‌نام کاربر جدید', text_en: 'New user registration', is_completed: true
                //     },],
                //     weeks: [{
                //         id: 'w1',
                //         week_num: 1,
                //         goal_fa: 'تکمیل تحقیقات',
                //         goal_en: 'Finalize research',
                //         is_completed: true
                //     }, {
                //         id: 'w2',
                //         week_num: 2,
                //         goal_fa: 'طراحی اولیه',
                //         goal_en: 'Initial design mockups',
                //         is_completed: true
                //     },]
                // }, {
                //     id: 'p2',
                //     title_fa: 'فاز دوم: توسعه',
                //     title_en: 'Phase 2: Development',
                //     goal_fa: 'توسعه قابلیت‌های اصلی سمت سرور و کلاینت.',
                //     goal_en: 'Develop core server-side and client-side features.',
                //     start_date: '2025-07-01',
                //     end_date: '2025-08-31',
                //     features: [],
                //     scenarios: [],
                //     weeks: []
                // }];
                // originalAppData.settings.viewingPhaseId = 'p1';
                // originalAppData.settings.activePhaseId = 'p1';
// --- END OF MOCK DATA ---

                if (currentProject || Object.values(originalAppData.projects)[0]) {
                    selectProject(currentProject || Object.values(originalAppData.projects)[0].projectInfo.id, false);
                    appData.settings.activePhaseId = ((appData.phases || []).find(p => p.is_active_phase)|| {id:null}).id;
                    if (!appData.settings.viewingPhaseId) {
                        appData.settings.viewingPhaseId = appData.settings.activePhaseId;
                    }
                } else {
                    appData = {...originalAppData}
                    // sidebarEl.innerHTML = getTemplate('sidebar');
                    document.title = t('appName');
                    appData.settings = {}
                    switchView('projects');
                }

            }

            document.title = t('appName');
            showView('view-loading', false);
            showView('main-app', true);
            renderAll();
        } catch (error) {
            // apiFetch will handle logout if it's a 401/403 on /api/seed
            console.error("Initialization failed.", error);
        }
    };

    const switchView = (viewName, forceRender = false) => {
        if (!viewName || (!forceRender && activeView === viewName)) return;
        activeView = viewName;
        // We don't use history API for now to keep it simple.
        // history.pushState({view: viewName}, '', `?view=${viewName}`);

        // داخل switchView
        activeConversationId = appData.settings.activeConversationId;

        document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
        document.querySelector(`.sidebar-link[data-view="${viewName}"]`)?.classList.add('active');
        mobileHeaderTitle.textContent = t(`sidebar.${viewName}`);

        document.querySelectorAll('#content-area .view-container').forEach(view => view.classList.add('hidden'));
        const targetView = document.getElementById(`view-${viewName}`);

        if (targetView) {
            if (appData) {
                activeCharts.forEach(chart => chart.destroy());
                activeCharts = [];
                targetView.innerHTML = getTemplate(viewName, appData);
                if (viewName === 'analysis') {
                    // --- FIXED: Delay chart rendering to prevent RTL issues ---
                    setTimeout(renderAnalysisCharts, 100);
                }
                if (viewName === 'timeline') {
                    // ... کد قبلی
                    setTimeout(() => {
                        renderTodayMarker(); // تابع جدید را اینجا فراخوانی کنید
                    }, 100);
                }
            }
            targetView.classList.remove('hidden');
        }
        contentArea.scrollTop = 0;

        // Hide sidebar on mobile after navigation
        if (window.innerWidth < 768) {
            sidebarEl.classList.add(currentLang === 'fa' ? 'translate-x-full' : '-translate-x-full');
            sidebarEl.classList.remove(currentLang === 'fa' ? '-translate-x-full' : 'translate-x-full');
        }
    };

    const renderAnalysisCharts = () => {
        if (!document.getElementById('tasks-by-status-chart')) return; // Exit if view is not ready
        const chartTextColor = getComputedStyle(document.body).getPropertyValue('--text-primary').trim();
        const fontFamily = currentLang === 'fa' ? 'Vazirmatn' : 'Inter';
        const chartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {legend: {position: 'bottom', labels: {color: chartTextColor, font: {family: fontFamily}}}},
            scales: {
                x: {ticks: {color: chartTextColor, font: {family: fontFamily}}, grid: {color: 'rgba(255,255,255,0.1)'}},
                y: {ticks: {color: chartTextColor, font: {family: fontFamily}}, grid: {color: 'rgba(255,255,255,0.1)'}}
            }
        };

        const tasksByStatusCtx = document.getElementById('tasks-by-status-chart')?.getContext('2d');
        if (tasksByStatusCtx) {
            const statusCounts = appData.tasks.reduce((acc, task) => {
                acc[task.status] = (acc[task.status] || 0) + 1;
                return acc;
            }, {});
            activeCharts.push(new Chart(tasksByStatusCtx, {
                type: 'doughnut', data: {
                    labels: t('analysisPage.statusLabels'), datasets: [{
                        data: [statusCounts.done || 0, statusCounts.doing || 0, statusCounts.todo || 0],
                        backgroundColor: ['#238636', '#58a6ff', '#7d8590'],
                        borderColor: getComputedStyle(document.body).getPropertyValue('--bg-tertiary').trim(),
                        borderWidth: 4
                    }]
                }, options: chartOptions
            }));
        }

        const tasksByTeamCtx = document.getElementById('tasks-by-team-chart')?.getContext('2d');
        if (tasksByTeamCtx) {
            const teamCounts = appData.tasks.reduce((acc, task) => {
                acc[task.team] = (acc[task.team] || 0) + 1;
                return acc;
            }, {});
            const teamOrder = ['backend', 'frontend', 'bot', 'design'];
            activeCharts.push(new Chart(tasksByTeamCtx, {
                type: 'bar', data: {
                    labels: t('analysisPage.teamLabels'), datasets: [{
                        label: t('analysisPage.taskCount'),
                        data: teamOrder.map(team => teamCounts[team] || 0),
                        backgroundColor: ['#34d399', '#60a5fa', '#f472b6', '#c084fc']
                    }]
                }, options: {...chartOptions, indexAxis: 'y'}
            }));
        }
    };

    const scrollChatToBottom = () => {
        const feed = document.getElementById('chat-message-feed');
        if (feed) {
            feed.scrollTop = feed.scrollHeight;
        }
    }

    const logout = () => {
        localStorage.removeItem('jwt');
        appData = null;
        // activeView = 'proposal'; // Reset view
        // showView('main-app', false);
        // showView('view-login', false);
        // showView('view-public', true);
        // initializePublicView(true);

        // window.location.href = ('file:///Users/mahdi/Workspace/hamqadam-project/panels/v1/index.html')
        window.location.replace(landingPage);
    };

    document.body.addEventListener('change', async (e) => {
        const target = e.target.closest('[data-action="toggle-item-status"]');
        if (!target) return;

        const {itemId, type} = target.dataset;
        const isCompleted = target.checked;

        // Optimistic UI Update
        const phase = appData.phases.find(p => p.id + '' === appData.settings.viewingPhaseId + '');
        if (phase) {

            const list = phase[type === 'feature' ? 'features' : (type === 'scenario' ? 'scenarios' : 'weeks')];
            const item = list.find(i => i.id + '' === itemId + '');
            if (item) {
                item.is_done = isCompleted;
                await apiFetch(`/api/${type}s/${itemId}`, {method: "PUT", body: JSON.stringify(item)});
                // Re-render only the timeline view
                switchView('timeline', true);
            }
        }
    });

    const loginDemo = async () => {
        const data = {
            username: DEMO_USERNAME,
            password: DEMO_PASSWORD,
        }
        const {accessToken} = await apiFetch('/api/login', {method: 'POST', body: JSON.stringify(data)});
        setToken(accessToken);
        appData = null; // force seed refresh after login
        activeView = 'projects'; // Set default view on login
        await initializeApp();
    }

    // --- Event Listeners for Eventing Page ---
    document.body.addEventListener('click', (e) => {
        const target = e.target.closest('[data-action]');
        if (!target) return;

        // --- This part is for the Eventing Page ---
        const eventingContainer = target.closest('#view-eventing');
        if (eventingContainer) {
            const {action, tab, id, type, day, rsvp} = target.dataset;

            switch (action) {
                case 'switch-event-tab':
                    appData.settings.activeEventingTab = tab;
                    switchView('eventing', true);
                    break;
                case 'change-month':
                    appData.settings.calendarMonth += parseInt(target.dataset.delta, 10);
                    if (appData.settings.calendarMonth < 0) {
                        appData.settings.calendarMonth = 11;
                        appData.settings.calendarYear--;
                    } else if (appData.settings.calendarMonth > 11) {
                        appData.settings.calendarMonth = 0;
                        appData.settings.calendarYear++;
                    }
                    switchView('eventing', true);
                    break;
                case 'open-modal': {
                    const item = id ? appData.eventing[type.replace('Detail', '').toLowerCase() + 's'].find(i => i.id === id) : null;
                    modalContainer.innerHTML = getTemplate(`${type}Modal`, {item});
                    break;
                }
                case 'close-modal':
                    modalContainer.innerHTML = '';
                    break;
                case 'rsvp': {
                    const event = appData.eventing.events.find(e => e.id === target.dataset.eventId);
                    const attendee = event.attendees.find(a => a.user_id === originalAppData.user.id);
                    if (attendee) attendee.rsvp = rsvp;
                    modalContainer.innerHTML = '';
                    alert(`پاسخ شما ثبت شد: ${t(`eventingPage.${rsvp}`)}`);
                    break;
                }
            }
        }
    });

    document.body.addEventListener('submit', (e) => {
        if (e.target.id !== 'eventing-form') return;
        e.preventDefault();
        const form = e.target;
        const {type, id} = form.dataset;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        if (type === 'event') {
            const invitedUserIds = formData.getAll('attendees');
            const attendees = appData.team
                .filter(m => invitedUserIds.includes(m.user_id + ''))
                .map(m => ({
                    user_id: m.user_id,
                    name: m.full_name,
                    avatar_url: m.avatar_url,
                    rsvp: m.user_id === originalAppData.user.id ? 'going' : 'pending',
                    attended: false
                }));

            const eventData = {...data, attendees, id: id || `evt_${Date.now()}`};
            eventData.date = new Date(`${data.date}T${data.time}`).toISOString();
            if (id) {
                const index = appData.eventing.events.findIndex(i => i.id + '' === id + '');
                appData.eventing.events[index] = {...appData.eventing.events[index], ...eventData};
            } else {
                appData.eventing.events.push(eventData);
            }
        }
        // Add logic for 'routine' and 'space' here

        modalContainer.innerHTML = '';
        switchView('eventing', true);
    });

    // --- EVENT LISTENERS ---
    document.body.addEventListener('click', async (e) => {
        const target = e.target.closest('[data-action]');
        if (!target) return;

        if (target.dataset.action === 'close-modal-overlay' && e.target !== target) return;

        const {
            action, view, taskId, memberId, requestId, phaseId, project, sectionId, page, itemId, type, id
        } = target.dataset;

        switch (action) {

            case 'demo-login':
                loginDemo().then();
                break
            case 'select-conversation': {
                const newId = id;
                if (appData.settings.activeConversationId !== newId) {
                    appData.settings.activeConversationId = newId;
                    for (const msg of appData.messages || []) {
                        const isBroadcastMsg = msg.is_broadcast;
                        const isPrivateToMe = msg.sender_id + '' === newId + '' && msg.recipient_id + '' === appData.user.id + '';
                        if (isBroadcastMsg || isPrivateToMe) {
                            await apiFetch(`/api/view-message/${msg.id}`, {method: 'PUT'})
                        }
                    }
                    switchView('communication', true);
                    setTimeout(scrollChatToBottom, 50);
                }
                break;
            }
            case 'open-new-chat-modal':
                modalContainer.innerHTML = getTemplate('newChatModal', appData);
                break;
            case 'start-new-chat': {
                const newId = id;
                if (!appData.messages.some(m => m.sender_id === newId || m.recipient_id === newId)) {
                    // This is a truly new chat, no need to add a message yet
                }
                appData.settings.activeConversationId = newId;
                modalContainer.innerHTML = '';
                switchView('communication', true);
                break;
            }
            case 'attach-file':
                document.getElementById('file-attachment-input').click();
                break;
            case 'remove-attachment': {
                const index = parseInt(target.dataset.index, 10);
                attachedFiles.splice(index, 1);
                const grid = document.getElementById('attachment-preview-grid');
                if (grid) {
                    grid.innerHTML = attachedFiles.map((file, index) => `<div class="attachment-preview-item"><span>${file.name.substring(0, 10)}...</span><button type="button" class="remove-btn" data-action="remove-attachment" data-index="${index}">&times;</button></div>`).join('');
                }
                break;
            }

            case 'load-new-messages':
                alert("در حال شبیه‌سازی دریافت پیام‌های جدید...");
                // In real app, call an API to fetch new messages and merge with appData.messages
                // Then call switchView('communication', true);
                break;

            // Timeline Actions
            case 'view-phase':
                if (appData) {
                    appData.settings.viewingPhaseId = phaseId;
                    renderAll();
                }
                break;
            case 'open-phase-modal':
                modalContainer.innerHTML = getTemplate('phaseModal', {phaseId, ...appData});
                break;
            case 'open-week-modal':
                modalContainer.innerHTML = getTemplate('weekModal', {phaseId, itemId, ...appData});
                break;
            case 'open-item-modal':
                modalContainer.innerHTML = getTemplate('itemModal', {phaseId, itemId, type, ...appData});
                break;
            // Dynamic Section Actions
            case 'open-section-modal': {
                const section = sectionId ? Object.values(appData[page === 'docs' ? 'document' : page]).map(item => item[currentLang]).filter(i => !!i).find(item => item.id + '' === sectionId) : null;
                modalContainer.innerHTML = getTemplate('sectionModal', {page, section});
                break;
            }
            case 'delete-item': {
                if (confirm(t('timelinePage.deleteConfirm'))) {
                    try {
                        await apiFetch(`/api/${type}s/${itemId}`, { method: 'DELETE' });

                        const phase = appData.phases.find(p => p.id + '' === appData.settings.viewingPhaseId + '');
                        if (type === 'scenario') {
                            phase.scenarios = phase.scenarios.filter((scenario) => scenario.id + '' !== itemId + '')
                        } else {
                            phase.features = phase.features.filter((feature) => feature.id + '' !== itemId + '')
                        }

                        renderAll();
                    } catch (err) {
                        alert(`Failed to delete section: ${err.message}`);
                    }
                }
                break;
            }
            case 'delete-section': {
                if (confirm(t('dynamicSection.deleteConfirm'))) {
                    try {
                        await apiFetch(`/api/sections/${sectionId}`, { method: 'DELETE' });

                        const items = {}

                        Object.values(appData[page === 'docs' ? 'document' : page]).forEach(item => {
                            if ( item[currentLang] && (item[currentLang].id + ''=== sectionId+ '')) return;
                            console.log(item, items.length)
                            items[items.length+1] = item
                        });
                        console.log(items);
                        appData[page === 'docs' ? 'document' : page] = items
                        renderAll();
                    } catch (err) {
                        alert(`Failed to delete section: ${err.message}`);
                    }
                }
                break;
            }
            case 'delete-file': {
                e.preventDefault(); // Prevent link navigation
                const sectionIdForFile = target.dataset.sectionId;
                const fileIdForFile = target.dataset.fileId;
                if (confirm(t('dynamicSection.deleteFileConfirm'))) {
                    try {
                        await apiFetch(`/api/sections_files/${fileIdForFile}/`, { method: 'DELETE' });

                        const section = Object.values(appData[activeView === 'docs' ? 'document' : activeView])
                            .map(item => item[currentLang]).filter(item => !!item).find(s => s.id + '' === sectionIdForFile + '');
                        if (section) {
                            section.files = section.files.filter(f => f.id + '' !== fileIdForFile + '');
                            renderAll();
                        }
                    } catch (err) {
                        alert(`Failed to delete file: ${err.message}`);
                    }
                }
                break;
            }

            case 'go-to-view':
                switchView(view);
                break;
            case 'go-to-public-view':
                document.querySelectorAll('#public-content-area .view-container').forEach(v => v.classList.add('hidden'));
                document.getElementById(`view-public-${view}`).classList.remove('hidden');
                break;
            case 'show-login':
                showView('view-public', false);
                showView('view-login', true);
                loginCard.innerHTML = getTemplate('login', appData);
                break;
            case 'close-modal':
            case 'close-modal-overlay':
                modalContainer.innerHTML = '';
                break;
            case 'logout':
                logout();
                break;
            case 'switch-theme':
                applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
                break;
            case 'switch-lang':
                setLanguage(currentLang === 'fa' ? 'en' : 'fa');
                break;
            case 'open-add-task-modal':
                modalContainer.innerHTML = getTemplate('addTaskModal', appData);
                break;
            case 'open-edit-task-modal':
                modalContainer.innerHTML = getTemplate('editTaskModal', {...appData, taskId});
                break;

            case 'open-create-project-modal':
                modalContainer.innerHTML = getTemplate('addProjectModal', appData);
                break;
            case 'open-edit-project-modal':
                modalContainer.innerHTML = getTemplate('editProjectModal', {...appData, editingProject: project});
                break;


            case 'open-member-modal':
                modalContainer.innerHTML = getTemplate('memberDetailModal', {...appData, memberId});
                break;
            case 'open-approve-request-modal':
                modalContainer.innerHTML = getTemplate('approveRequestModal', {...appData, requestId});
                break;
            case 'select-project':
                selectProject(project);
                break;
            case 'generate-password':
                const passInput = document.querySelector('input[name="password"]');
                if (passInput) passInput.value = Math.random().toString(36).slice(-8);
                break;
            case 'set-active-phase':
                try {
                    await apiFetch('/api/phases/active-phase', {method: 'PUT', body: JSON.stringify({phase_id: phaseId, project_id: currentProject})});
                    await initializeApp(true);
                } catch (err) {
                    alert(`Error: ${err.message}`)
                }
                break;
            case 'confirm-role':
                try {
                    await apiFetch(`/api/team-members/${memberId}/confirm`, {method: 'PUT'});
                    modalContainer.innerHTML = '';
                    await initializeApp(true);
                } catch (err) {
                    alert(`Error: ${err.message}`)
                }
                break;
            case 'reject-request':
                if (confirm('Are you sure you want to reject this request?')) {
                    try {
                        await apiFetch(`/api/join-requests/${requestId}`, {method: 'DELETE'});
                        await initializeApp(true);
                    } catch (err) {
                        alert(`Error: ${err.message}`)
                    }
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
                        key: el.dataset.key, value: el.innerHTML
                    });
                    el.setAttribute('contenteditable', 'false');
                });
                try {
                    await apiFetch('/api/content', {method: 'PUT', body: JSON.stringify({lang: currentLang, updates})});
                    target.classList.add('hidden');
                    document.querySelector(`[data-action="edit-content"][data-view="${view}"]`).classList.remove('hidden');
                    await initializeApp(true); // Refresh seed from server
                } catch (err) {
                    alert(`Failed to save content: ${err.message}`);
                }
                break;

            case 'define-phase':
                modalContainer.innerHTML = getTemplate('addPhaseModal', appData);
                break;
        }
    });

    document.body.addEventListener('change', async (e) => {
        const target = e.target.closest('[data-action="upload-avatar"]');
        if (!target || !target.files[0]) return;

        const memberId = target.dataset.memberId;
        const formData = new FormData();
        formData.append('avatar', target.files[0]);

        const uploadButton = document.querySelector(`label[for="avatar-input-${memberId}"]`);
        const originalText = uploadButton.textContent;
        uploadButton.textContent = t('memberModal.avatarUploading');

        try {
            await apiFetch(`/api/team-members/${memberId}/avatar`, {method: 'POST', body: formData});
            alert(t('memberModal.avatarUpdated'));
            modalContainer.innerHTML = '';
            await initializeApp(true);
        } catch (error) {
            alert(`Avatar Upload Failed: ${error.message}`);
            uploadButton.textContent = originalText;
        }
    });

    // Add this new event listener
    document.body.addEventListener('change', (e) => {
        // Handle timeline toggle status
        const toggleTarget = e.target.closest('[data-action="toggle-item-status"]');
        if (toggleTarget) {
            // ... (کد قبلی برای تاگل تایم‌لاین)
            return;
        }

        // Handle file attachments for communication
        if (e.target.id === 'file-attachment-input') {
            attachedFiles.push(...Array.from(e.target.files));
            const grid = document.getElementById('attachment-preview-grid');
            if (grid) {
                grid.innerHTML = attachedFiles.map((file, index) => `<div class="attachment-preview-item"><span>${file.name.substring(0, 10)}...</span><button type="button" class="remove-btn" data-action="remove-attachment" data-index="${index}">&times;</button></div>`).join('');
            }
            e.target.value = '';
        }
    });

    document.body.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const button = form.querySelector('button[type="submit"]');
        if (!button) return;


        const originalButtonHTML = button.innerHTML;
        button.disabled = true;
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        const formData = new FormData(form);

        try {
            if (form.id === 'login-form') {
                const data = Object.fromEntries(formData.entries());
                const {accessToken} = await apiFetch('/api/login', {method: 'POST', body: JSON.stringify(data)});
                setToken(accessToken);
                appData = null; // force seed refresh after login
                activeView = 'projects'; // Set default view on login
                await initializeApp();
                // On successful login, the view is replaced, so no need to reset the button.
            } else if (form.id === 'join-request-form') {
                const data = Object.fromEntries(formData.entries());
                data.project_id = currentProject
                await apiFetch('/api/join-requests', {method: 'POST', body: JSON.stringify(data)});
                alert(t('joinPage.requestSuccess'));
                form.reset();
                button.disabled = false;
                button.innerHTML = originalButtonHTML;
            } else if (form.id === 'approve-request-form') {
                // const roles = formData.getAll('role').map(tag => ({
                //     tag, title: t(`teamPage.synergy${tag.charAt(0).toUpperCase() + tag.slice(1)}`)
                // }));
                // Responsibilities are split by newline
                const teams = formData.get('team_name').split('\n').filter(line => line.trim() !== '');
                const responsibilities_fa = formData.get('responsibilities').split('\n').filter(line => line.trim() !== '');
                const body = {
                    username: formData.get('username'),
                    password: formData.get('password'),
                    confirmed: formData.get('confirmed') === 'on',
                    // roles,
                    teams,
                    projectId: currentProject,
                    responsibilities: {fa: responsibilities_fa, en: []} // For now, only FA is captured from UI
                };
                const {
                    username, password
                } = await apiFetch(`/api/join-requests/${form.dataset.requestId}/approve`, {
                    method: 'POST', body: JSON.stringify(body)
                });
                modalContainer.innerHTML = getTemplate('credentialsModal', {credentials: {username, password}});
                await initializeApp(true);
            } else if (form.id === 'add-task-form') {
                const data = Object.fromEntries(formData.entries());
                data.phaseId = appData.settings.activePhaseId;
                await apiFetch('/api/tasks', {method: 'POST', body: JSON.stringify(data)});
                modalContainer.innerHTML = '';
                await initializeApp(true);
            } else if (form.id === 'edit-task-form') {
                const data = Object.fromEntries(formData.entries());
                await apiFetch(`/api/tasks/${form.dataset.taskId}`, {method: 'PUT', body: JSON.stringify(data)});
                modalContainer.innerHTML = '';
                await initializeApp(true);
            } else if (form.id === 'add-phase-form') {
                const data = Object.fromEntries(formData.entries());
                data.phaseId = appData.settings.activePhaseId;
                data.projectId = currentProject;
                await apiFetch('/api/phases', {method: 'POST', body: JSON.stringify(data)});
                modalContainer.innerHTML = '';
                await initializeApp(true);
            } else if (form.id === 'edit-phase-form') {
                const data = Object.fromEntries(formData.entries());
                await apiFetch(`/api/phases/${form.dataset.phaseId}`, {method: 'PUT', body: JSON.stringify(data)});
                modalContainer.innerHTML = '';
                await initializeApp(true);
            } else if (form.id === 'add-project-form') {
                const data = Object.fromEntries(formData.entries());
                data.language = currentLang
                await apiFetch('/api/projects', {method: 'POST', body: JSON.stringify(data)});
                modalContainer.innerHTML = '';
                await initializeApp(true);
            } else if (form.id === 'edit-project-form') {
                const data = Object.fromEntries(formData.entries());
                data.active = data.active === 'on' ? 1 : 0;
                data.publish = data.publish === 'on' ? 1 : 0;
                data.language = currentLang
                await apiFetch(`/api/projects/${form.dataset.projectId}`, {method: 'PUT', body: JSON.stringify(data)});
                modalContainer.innerHTML = '';
                await initializeApp(true);
            } else if (form.id === 'section-form') {
                const button = form.querySelector('button[type="submit"]');
                button.disabled = true;
                button.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

                const isEditing = !!form.dataset.sectionId;
                const sectionId = form.dataset.sectionId;
                const orderIndex = form.dataset.orderIndex;
                let page = form.dataset.page;

                const body = {
                    page: page,
                    [`title`]: form.elements.title.value,
                    [`content`]: form.elements.content.value,
                    project_id: appData.projectInfo.id,
                    icon: ''
                };

                try {
                    page = form.dataset.page === 'docs' ? 'document' : form.dataset.page
                    if (isEditing) {
                        const index = Object.values(appData[page]).filter(i => !!i).findIndex(s => s[currentLang] && s[currentLang].id + '' === sectionId);
                        await apiFetch(`/api/sections/${sectionId}`, {method: 'PUT', body: JSON.stringify(body)});
                        const oldSection = appData[page][index][currentLang];
                        appData[page][index][currentLang] = {...oldSection, title: body.title, icon: body.icon, content: body.content};
                    } else {
                        body.language = currentLang
                        const result = await apiFetch(`/api/sections`, {method: 'POST', body: JSON.stringify(body)});
                        const newSection = {
                            ...result,
                            files: [],
                        };
                        if (!appData[page]) appData[page] = {};
                        appData[page][newSection.order_index] = {
                            [currentLang]: (newSection)
                        }
                    }
                    modalContainer.innerHTML = '';
                    renderAll();

                } catch (err) {
                    alert(`Failed to save section: ${err.message}`);
                    button.disabled = false;
                    button.innerHTML = t('dynamicSection.save');
                }
            } else if (form.id === 'item-form' || form.id === 'week-form') {
                const {phaseId, itemId} = form.dataset;
                // *** BUG FIX: Get type reliably from form id if dataset is missing ***
                const type = form.dataset.type || (form.id === 'week-form' ? 'week' : null);
                if (!type) return; // Should not happen

                const isEditing = !!itemId;
                const listName = type === 'week' ? 'weeks' : (type === 'feature' ? 'features' : 'scenarios');
                const textKey = type === 'week' ? 'description' : 'description';

                const body = {
                    id: isEditing ? itemId : '', is_done: false, // Default for new items
                    phase_id: phaseId
                };
                body[`${textKey}_${currentLang}`] = form.elements[textKey].value;

                let result
                if (isEditing) {
                    await apiFetch(`/api/${type}s/${itemId}`, {method:  'PUT', body: JSON.stringify(body)});
                } else {
                    result = await apiFetch(`/api/${type}s`, {method:  'POST', body: JSON.stringify(body)});
                }


                const phase = appData.phases.find(p => p.id + '' === phaseId + '');

                // *** BUG FIX: Ensure the list array exists before pushing ***
                if (!Array.isArray(phase[listName])) {
                    phase[listName] = [];
                }

                if (isEditing) {
                    const index = phase[listName].findIndex(i => i.id + '' === itemId + '');
                    phase[listName][index] = {...phase[listName][index], ...body};
                } else {
                    if (type === 'week') {
                        body.week_num = phase[listName].length + 1;
                    }
                    body.id = result.id
                    phase[listName].push(body);
                }

                modalContainer.innerHTML = '';
                switchView('timeline', true);
            } else if (form.id === 'phase-form') {
                const isEditing = !!form.dataset.phaseId;
                const phaseId = form.dataset.phaseId;
                const body = {
                    id: phaseId,
                    [`title_${currentLang}`]: form.elements.title.value,
                    [`goal_${currentLang}`]: form.elements.goal.value,
                    duration: form.elements.duration.value,
                };

                if (isEditing) {
                    const result = await apiFetch(`/api/phases/${phaseId}`, {method: 'PUT', body: JSON.stringify(body)});
                    const index = appData.phases.findIndex(p => p.id + '' === phaseId + '');
                    appData.phases[index] = {...appData.phases[index], ...body};
                } else {
                    body.project_id = currentProject;
                    const result = await apiFetch('/api/phases', {method: 'POST', body: JSON.stringify(body)});
                    result.features = [];
                    result.scenarios = [];
                    result.weeks = [];
                    appData.phases.push(result);
                }
                modalContainer.innerHTML = '';
                renderAll();
            } else if (form.id === 'message-form') {
                const content = form.elements.content.value;
                const activeConvoId = appData.settings.activeConversationId;
                if (!activeConvoId || (!content.trim() && attachedFiles.length === 0)) return;


                const formData = new FormData();
                formData.append('content', content);
                if (activeConvoId !== 'broadcast') {
                    formData.append('recipient_id', activeConvoId);
                }
                formData.append('file', attachedFiles[0])

                await apiFetch(`/api/messages/${currentProject}`, {method: 'POST', body: formData});

                const newMessage = {
                    id: `msg_${Date.now()}`,
                    sender_id: appData.user.id,
                    recipient_id: activeConvoId,
                    content: content,
                    files: attachedFiles.map(f => ({
                        name: f.name, size: `${(f.size / 1024).toFixed(1)}KB`, type: f.type.split('/')[1], url: '#'
                    })),
                    timestamp: new Date().toISOString(),
                    is_read: true
                };
                if (!appData.messages) appData.messages = [];
                appData.messages.push(newMessage);

                attachedFiles = [];
                form.reset();
                switchView('communication', true);
                setTimeout(scrollChatToBottom, 50);
            }


        } catch (error) {
            alert(`Operation failed: ${error.message}`);
            button.disabled = false;
            button.innerHTML = originalButtonHTML;
        }
    });

    // --- KANBAN DRAG & DROP ---
    let draggedSectionId = null;

    document.body.addEventListener('dragstart', e => {
        const card = e.target.closest('[data-task-id][draggable="true"]');
        if (card) {
            draggedTaskId = card.dataset.taskId;
            setTimeout(() => card.classList.add('dragging'), 0);
        }
    });

    document.body.addEventListener('dragend', e => {
        const card = e.target.closest('[data-task-id]');
        if (card) card.classList.remove('dragging');
    });

    document.body.addEventListener('dragover', e => {
        e.preventDefault();
        e.target.closest('.kanban-column')?.classList.add('drag-over');
    });

    document.body.addEventListener('dragleave', e => e.target.closest('.kanban-column')?.classList.remove('drag-over'));

    document.body.addEventListener('drop', async (e) => {
        e.preventDefault();
        const column = e.target.closest('.kanban-column');
        if (column) column.classList.remove('drag-over');
        if (column && draggedTaskId) {
            const newStatus = column.dataset.status;
            const task = appData.tasks.find(t => t.id === draggedTaskId);
            if (task && task.status !== newStatus) {
                const cardElement = document.querySelector(`[data-task-id="${draggedTaskId}"]`);
                try {
                    // Optimistic UI update: move the card visually first.
                    column.querySelector('.tasks-container').appendChild(cardElement);

                    await apiFetch(`/api/tasks/${draggedTaskId}/status`, {
                        method: 'PUT', body: JSON.stringify({status: newStatus})
                    });
                    // API was successful, re-sync with server state for consistency.
                    await initializeApp(true);
                } catch (err) {
                    alert(`Permission Denied: ${err.message}`);
                    // Revert to server state on failure.
                    await initializeApp(true);
                }
            }
            draggedTaskId = null;
        }
    });


    // --- DRAG & DROP for Dynamic Sections ---
    let draggedTaskId = null;

    document.body.addEventListener('dragstart', e => {
        const sectionCard = e.target.closest('.section-card[draggable="true"]');
        if (sectionCard) {
            draggedSectionId = sectionCard.dataset.sectionId;
            setTimeout(() => sectionCard.classList.add('dragging'), 0);
        }
    });

    document.body.addEventListener('dragend', e => {
        const sectionCard = e.target.closest('.section-card.dragging');
        if (sectionCard) sectionCard.classList.remove('dragging');
        draggedSectionId = null;
    });

    document.body.addEventListener('dragover', e => {
        const container = e.target.closest('.dynamic-sections-container');
        if (container && draggedSectionId) {
            e.preventDefault();
            const afterElement = getDragAfterElement(container, e.clientY);
            const draggable = document.querySelector('.dragging');
            if (draggable) {
                if (afterElement == null) {
                    container.appendChild(draggable);
                } else {
                    container.insertBefore(draggable, afterElement);
                }
            }
        }
    });

    document.body.addEventListener('drop', async e => {
        const container = e.target.closest('.dynamic-sections-container');
        if (container && draggedSectionId) {
            e.preventDefault();
            const sectionElements = [...container.querySelectorAll('.section-card')];
            const newOrder = sectionElements.map((el, index) => ({
                id: el.dataset.sectionId, order: index + 1
            }));

            try {
                newOrder.forEach(item => {
                    const section = Object.values(appData.proposal).find(s => s.id === item.id);
                    if (section) section.order = item.order;
                });
                const body = {sections: newOrder.map(item => item.id)}
                await apiFetch("/api/sections-orders", {method: 'PUT', body: JSON.stringify(body)});
            } catch (err) {
                alert(`Failed to reorder sections: ${err.message}`);
                renderAll();
            }
        }
    });

    function getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.section-card:not(.dragging)')];
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return {offset: offset, element: child};
            } else {
                return closest;
            }
        }, {offset: Number.NEGATIVE_INFINITY}).element;
    }

    // --- File Upload Handler ---
    document.body.addEventListener('change', async e => {
        const input = e.target.closest('input[type="file"][data-action="upload-file"]');
        if (!input || input.files.length === 0) return;
        const sectionId = input.dataset.sectionId;
        const files = Array.from(input.files);
        try {
            const results = await Promise.all( files.map(file => {
                const formData = new FormData();
                formData.append('title', file.name);
                formData.append('description', `${(file.size / 1024).toFixed(1)} KB`);
                formData.append('file', file)
                return apiFetch(`/api/sections/${sectionId}/files`, {method: 'POST', body: formData})
            }));
            const section = Object.values(appData[activeView === 'docs' ? 'document' : activeView])
                .map(item => item[currentLang]).filter(item => !!item).find(s => s.id + '' === sectionId + '');

            if (section) {
                results.forEach(file => {
                    if (!section.files) section.files = [];
                    section.files.push({
                        id: file.id,
                        section_id: sectionId,
                        name: file.name,
                        url: file.file_url,
                        title: file.title,
                        description: file.description,
                    });
                });
            }
            renderAll();
        } catch (err) {
            alert(`File upload failed: ${err.message}`);
        } finally {
            input.value = '';
        }
    });

    // menuToggle.addEventListener('click', () => {
    //   sidebarEl.classList.toggle('translate-x-0');
    // });

    // Mobile menu toggle
    menuToggle.addEventListener('click', () => {
        sidebarEl.classList.toggle(currentLang === 'fa' ? 'translate-x-full' : '-translate-x-full');
        // sidebarEl.classList.toggle(currentLang === 'fa' ? 'translate-x-0' : '-translate-x-0');
    });

    // Sidebar visibility on resize
    const handleResize = () => {
        const isDesktop = window.innerWidth >= 768; // Tailwind 'md' breakpoint
        if (isDesktop) {
            // On desktop, always show the sidebar by removing transform classes
            sidebarEl.classList.remove('translate-x-full', '-translate-x-full', 'translate-x-0');
        } else {
            // On mobile, ensure the sidebar is initially hidden off-screen
            sidebarEl.classList.add(currentLang === 'fa' ? 'translate-x-full' : '-translate-x-full');
            sidebarEl.classList.remove(currentLang === 'fa' ? '-translate-x-full' : 'translate-x-full', 'translate-x-0');
        }
    };

    window.addEventListener('resize', handleResize);

    // --- APP INITIALIZATION ---
    initLangAndTheme();
    if (getToken()) {
        initializeApp();
    } else {
        initializePublicView();
    }
});
