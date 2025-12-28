// frontend/public/js/ui/templates.js
// این ماژول مسئول تولید تمام کدهای HTML برای بخش‌های مختلف برنامه است.

import { state, t } from '../state.js';

// یک تابع کمکی برای تولید آواتار پیش‌فرض
const getAvatar = (url, name) => {
    if (url) return url;
    const firstLetter = name ? name.charAt(0).toUpperCase() : '؟';
    // رنگ‌های مختلف برای آواتارهای پیش‌فرض
    const colors = ['e3b341', '34d399', 'f472b6', '60a5fa', 'c084fc', 'f87171'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    return `https://placehold.co/80x80/161b22/${color}?text=${encodeURIComponent(firstLetter)}`;
}

/**
 * تابع اصلی برای گرفتن قالب‌های HTML
 * @param {string} templateName - نام قالب مورد نظر
 * @param {object} data - داده‌های مورد نیاز برای رندر قالب (معمولا state.appData)
 * @returns {string} - رشته HTML تولید شده
 */
export function getTemplate(templateName, data = state.appData) {
    if (!data) return `<div>${t('loadingText')}</div>`;
    const iconMargin = state.currentLang === 'fa' ? 'ml-3' : 'mr-3';
    const userRole = data.user?.role;

    switch (templateName) {
        case 'login':
            return `
                <div class="text-center">
                    <i class="fas fa-rocket text-5xl" style="color: var(--accent-primary)"></i>
                    <h1 class="text-4xl font-black mt-4">${t('appName', data.content)}</h1>
                    <p class="mt-2" style="color: var(--text-secondary);">${t('appDescription', data.content)}</p>
                </div>
                <form id="login-form" class="space-y-6">
                    <input name="username" type="text" required value="demo" class="input-field w-full" placeholder="${t('usernamePlaceholder')}">
                    <input name="password" type="password" required value="1234" class="input-field w-full" placeholder="${t('passwordPlaceholder')}">
                    <button type="submit" class="w-full py-3 px-4 text-lg font-bold primary-btn">${t('loginButton')}</button>
                </form>`;

        case 'sidebar':
            return `
                <div class="text-center mb-10 p-4">
                    <i class="fas fa-rocket text-4xl" style="color: var(--accent-primary)"></i>
                    <h1 class="text-2xl font-bold mt-2">${t('appName', data.content)}</h1>
                </div>
                <nav class="flex-grow space-y-2">
                    ${['proposal', 'team', 'timeline', 'board', 'analysis', 'join', 'docs'].map(view => `
                    <a class="sidebar-link" data-action="go-to-view" data-view="${view}">
                        <i class="fas ${{'proposal':'fa-file-alt', 'team':'fa-users', 'timeline':'fa-stream', 'board':'fa-th-large', 'analysis':'fa-chart-line', 'join':'fa-user-plus', 'docs':'fa-book'}[view]} fa-fw ${iconMargin}"></i>
                        ${t(`sidebar.${view}`)}
                    </a>`).join('')}
                </nav>
                <div class="mt-auto pt-4 border-t" style="border-color: var(--border-color)">
                    <div class="p-2 text-center text-sm" style="color: var(--text-secondary)">${data.user.username} (${data.user.role})</div>
                    <button data-action="switch-lang" class="sidebar-link w-full">
                        <i class="fas fa-globe fa-fw ${iconMargin}"></i>
                        ${t('switchToLang')}
                    </button>
                    <button data-action="switch-theme" class="sidebar-link w-full">
                        <i id="theme-icon" class="fas ${state.currentTheme === 'dark' ? 'fa-sun' : 'fa-moon'} fa-fw ${iconMargin}"></i>
                        <span id="theme-text">${state.currentTheme === 'dark' ? t('themeLight') : t('themeDark')}</span>
                    </button>
                    <button data-action="logout" class="sidebar-link w-full text-red-400 hover:!bg-red-500/10">
                        <i class="fas fa-sign-out-alt fa-fw ${iconMargin}"></i>
                        ${t('logoutButton')}
                    </button>
                </div>`;

        // ... تمام case های دیگر از getTemplate در فایل اصلی اینجا کپی می‌شوند ...
        // case 'proposal': return `...`;
        // case 'team': return `...`;
        // case 'timeline': return `...`;
        // case 'board': return `...`;
        // case 'analysis': return `...`;
        // case 'docs': return `...`;
        // case 'join': return `...`;
        // case 'memberDetailModal': return `...`;
        // case 'approveRequestModal': return `...`;
        // case 'credentialsModal': return `...`;
        // case 'addTaskModal': return `...`;
        // case 'editTaskModal': return `...`;


        default:
            return `<div class="text-center p-8">Template [${templateName}] not found.</div>`;
    }
}
