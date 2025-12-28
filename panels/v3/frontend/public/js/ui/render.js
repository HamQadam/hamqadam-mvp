// frontend/public/js/ui/render.js
// این ماژول مسئول تمام عملیات مربوط به رندر کردن و نمایش نماها در UI است.

import { apiFetch } from '../api.js';
import { state, setAppData, t, setActiveView } from '../state.js';
import { getTemplate } from './templates.js';
import { renderAnalysisCharts, destroyCharts } from './charts.js';

// --- ELEMENT SELECTORS ---
const loadingView = document.getElementById('view-loading');
const loginView = document.getElementById('view-login');
const publicView = document.getElementById('view-public');
const mainApp = document.getElementById('main-app');
const contentArea = document.getElementById('content-area');
const modalContainer = document.getElementById('modal-container');
const sidebarEl = document.getElementById('sidebar');
const mobileHeaderTitle = document.getElementById('mobile-header-title');
const loginCard = document.getElementById('login-card');


/**
 * نمایش یا مخفی کردن یک المان با شناسه مشخص
 * @param {string} viewId - شناسه المان
 * @param {boolean} show - اگر true باشد، المان نمایش داده می‌شود
 */
function showElement(elementId, show) {
    document.getElementById(elementId)?.classList.toggle('hidden', !show);
}

/**
 * رندر کردن تمام بخش‌های اصلی برنامه بر اساس state.appData
 */
export function renderAll() {
    if (!state.appData) return;
    if (state.appData.user) { // کاربر لاگین کرده است
        sidebarEl.innerHTML = getTemplate('sidebar');
        switchView(state.activeView, true);
    } else { // کاربر مهمان است
        document.getElementById('public-header-title').textContent = t('appName', state.appData.content);
        document.getElementById('view-public-proposal').innerHTML = getTemplate('proposal', state.appData);
        document.getElementById('view-public-join').innerHTML = getTemplate('join', state.appData);
    }
}

/**
 * راه‌اندازی و نمایش نمای عمومی (برای کاربران لاگین نکرده)
 * @param {boolean} force - اگر true باشد، داده‌ها دوباره از سرور خوانده می‌شوند
 */
export async function initializePublicView(force = false) {
    showElement('view-loading', true);
    showElement('main-app', false);
    showElement('view-login', false);

    try {
        if (!state.appData || force) {
            const data = await apiFetch('/public-seed');
            data.user = null; // اطمینان از عدم وجود داده کاربر
            setAppData(data);
        }
        document.title = t('appName', state.appData.content);

        showElement('view-loading', false);
        showElement('view-public', true);
        renderAll();
    } catch (error) {
        loadingView.innerHTML = `Error loading public data. Please refresh.`;
    }
}

/**
 * راه‌اندازی برنامه اصلی (برای کاربران لاگین کرده)
 * @param {boolean} force - اگر true باشد، داده‌ها دوباره از سرور خوانده می‌شوند
 */
export async function initializeApp(force = false) {
    showElement('view-public', false);
    showElement('view-login', false);
    showElement('main-app', false);
    showElement('view-loading', true);

    try {
        if (!state.appData || force) {
            const data = await apiFetch(`/data?lang=${state.currentLang}`);
            if (!data.settings.viewingPhaseId) {
                data.settings.viewingPhaseId = data.settings.activePhaseId;
            }
            setAppData(data);
        }

        document.title = t('appName', state.appData.content);
        showElement('view-loading', false);
        showElement('main-app', true);
        renderAll();
    } catch (error) {
        // apiFetch خودش در صورت خطای 401/403 کاربر را logout می‌کند
        console.error("Initialization failed.", error);
    }
}

/**
 * تغییر نمای فعال در بخش اصلی محتوا
 * @param {string} viewName - نام نمای جدید
 * @param {boolean} forceRender - اگر true باشد، محتوا دوباره رندر می‌شود
 */
export function switchView(viewName, forceRender = false) {
    if (!viewName || (!forceRender && state.activeView === viewName)) return;

    setActiveView(viewName);

    // به‌روزرسانی نوار کناری
    document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
    document.querySelector(`.sidebar-link[data-view="${viewName}"]`)?.classList.add('active');
    mobileHeaderTitle.textContent = t(`sidebar.${viewName}`);

    // مخفی کردن تمام نماها و نمایش نمای هدف
    document.querySelectorAll('#content-area .view-container').forEach(view => view.classList.add('hidden'));
    const targetView = document.getElementById(`view-${viewName}`);

    if (targetView) {
        // پاک کردن چارت‌های قبلی
        destroyCharts();
        targetView.innerHTML = getTemplate(viewName, state.appData);

        // اگر نمای جدید تحلیل باشد، چارت‌ها را رندر کن
        if (viewName === 'analysis') {
            setTimeout(renderAnalysisCharts, 100);
        }
        targetView.classList.remove('hidden');
    }
    contentArea.scrollTop = 0; // اسکرول به بالای صفحه
}
