// --- API & AUTHENTICATION HELPERS ---
const getToken = () => localStorage.getItem('jwt');
const setToken = (token) => localStorage.setItem('jwt', token);

// --- FIXED: apiFetch no longer auto-logs-out on permission errors (401/403) for actions.
// It only logs out if the main /api/seed fetch fails.
const apiFetch = async (endpoint, options = {}) => {
    const token = getToken();
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (options.body instanceof FormData) delete headers['Content-Type'];

    try {
        const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
        if (!response.ok) {
            if ((response.status === 401 || response.status === 403) && endpoint.startsWith('/api/seed')) {
                logout(); // Only logout on critical seed fetch failure
            }
            const errorData = await response.json().catch(() => ({ message: response.statusText }));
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

// --- FIXED: Implemented user's requested avatar placeholder function ---
const getAvatar = (url, name) => {
    if (url) return url;
    const firstLetter = name ? name.charAt(0).toUpperCase() : '؟';
    const colors = ['e3b341', '34d399', 'f472b6', '60a5fa', 'c084fc', 'f87171'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    return `https://placehold.co/80x80/161b22/${color}?text=${encodeURIComponent(firstLetter)}`;
}


// --- RENDER & LOGIC FUNCTIONS ---
const applyTheme = (theme) => {
    htmlEl().dataset.theme = theme;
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
    htmlEl().lang = lang;
    htmlEl().dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.querySelector('[seed-translate="loadingText"]').textContent = t('loadingText');

    const token = getToken();
    if(token) {
        initializeApp(true); // Force re-render on language change
    } else {
        initializePublicView(true); // Force re-render on language change
    }
};

const initLangAndTheme = () => {
    applyTheme(localStorage.getItem('theme') || 'dark');
    // Set language, but don't fetch seed yet. The main init functions will do that.
    currentLang = localStorage.getItem('lang') || 'fa';
    htmlEl().lang = currentLang;
    htmlEl().dir = currentLang === 'fa' ? 'rtl' : 'ltr';
    document.querySelector('[seed-translate="loadingText"]').textContent = t('loadingText');
};



// View

const renderAll = () => {
    if (!appData) return;
    if(appData.user) {
        sidebarEl().innerHTML = getTemplate('sidebar');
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
            appData = await apiFetch('/api/public-seed');
            appData.user = null; // Ensure no user seed
        }
        document.title = t('appName', appData.content);

        showView('view-loading', false);
        showView('view-public', true);
        showView('view-public', false);
        showView('view-login', true);
        loginCard().innerHTML = getTemplate('login', appData);
        renderAll();
    } catch(error) {
        loadingView().innerHTML = `Error loading public data. Please refresh.`;
    }
}

const initializeApp = async (force = false) => {
    showView('view-public', false);
    showView('view-login', false);
    showView('main-app', false);
    showView('view-loading', true);

    try {
        // Only re-fetch if seed is not present or a force update (like lang change) is requested
        if (!appData || force) {
            appData = await apiFetch(`/api/data?lang=${currentLang}`);
            if (!appData.settings.viewingPhaseId) {
                appData.settings.viewingPhaseId = appData.settings.activePhaseId;
            }
        }

        document.title = t('appName', appData.content);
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

    document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
    document.querySelector(`.sidebar-link[data-view="${viewName}"]`)?.classList.add('active');
    mobileHeaderTitle().textContent = t(`sidebar.${viewName}`);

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
        }
        targetView.classList.remove('hidden');
    }
    contentArea().scrollTop = 0;

    // Hide sidebar on mobile after navigation
    if (window.innerWidth < 768) {
        sidebarEl().classList.add(currentLang === 'fa' ? 'translate-x-full' : '-translate-x-full');
        sidebarEl().classList.remove(currentLang === 'fa' ? '-translate-x-full' : 'translate-x-full');
    }
};

const renderAnalysisCharts = () => {
    if(!document.getElementById('tasks-by-status-chart')) return; // Exit if view is not ready
    const chartTextColor = getComputedStyle(document.body).getPropertyValue('--text-primary').trim();
    const fontFamily = currentLang === 'fa' ? 'Vazirmatn' : 'Inter';
    const chartOptions = {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { color: chartTextColor, font: { family: fontFamily } } } },
        scales: {
            x: { ticks: { color: chartTextColor, font: { family: fontFamily } }, grid: { color: 'rgba(255,255,255,0.1)' } },
            y: { ticks: { color: chartTextColor, font: { family: fontFamily } }, grid: { color: 'rgba(255,255,255,0.1)' } }
        }
    };

    const tasksByStatusCtx = document.getElementById('tasks-by-status-chart')?.getContext('2d');
    if (tasksByStatusCtx) {
        const statusCounts = appData.tasks.reduce((acc, task) => { acc[task.status] = (acc[task.status] || 0) + 1; return acc; }, {});
        activeCharts.push(new Chart(tasksByStatusCtx, {
            type: 'doughnut',
            data: { labels: t('analysisPage.statusLabels'), datasets: [{ data: [statusCounts.done || 0, statusCounts.doing || 0, statusCounts.todo || 0], backgroundColor: ['#238636', '#58a6ff', '#7d8590'], borderColor: getComputedStyle(document.body).getPropertyValue('--bg-tertiary').trim(), borderWidth: 4 }] },
            options: chartOptions
        }));
    }

    const tasksByTeamCtx = document.getElementById('tasks-by-team-chart')?.getContext('2d');
    if (tasksByTeamCtx) {
        const teamCounts = appData.tasks.reduce((acc, task) => { acc[task.team] = (acc[task.team] || 0) + 1; return acc; }, {});
        const teamOrder = ['backend', 'frontend', 'bot', 'design'];
        activeCharts.push(new Chart(tasksByTeamCtx, {
            type: 'bar',
            data: {
                labels: t('analysisPage.teamLabels'),
                datasets: [{
                    label: t('analysisPage.taskCount'),
                    data: teamOrder.map(team => teamCounts[team] || 0),
                    backgroundColor: ['#34d399', '#60a5fa', '#f472b6', '#c084fc']
                }]
            },
            options: {...chartOptions, indexAxis: 'y' }
        }));
    }
};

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

// Sidebar visibility on resize
const handleResize = () => {
    const isDesktop = window.innerWidth >= 768; // Tailwind 'md' breakpoint
    if (isDesktop) {
        // On desktop, always show the sidebar by removing transform classes
        sidebarEl().classList.remove('translate-x-full', '-translate-x-full', 'translate-x-0');
    } else {
        // On mobile, ensure the sidebar is initially hidden off-screen
        sidebarEl().classList.add(currentLang === 'fa' ? 'translate-x-full' : '-translate-x-full');
        sidebarEl().classList.remove(currentLang === 'fa' ? '-translate-x-full' : 'translate-x-full', 'translate-x-0');
    }
};