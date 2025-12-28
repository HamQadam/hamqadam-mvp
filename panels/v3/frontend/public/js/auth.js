// frontend/public/js/auth.js
// This module handles authentication-related functions.
import { initializePublicView, initializeApp } from './ui/render.js';
import { state, setAppData, setActiveView } from './state.js';

export const getToken = () => localStorage.getItem('jwt');
export const setToken = (token) => localStorage.setItem('jwt', token);

export function logout() {
    localStorage.removeItem('jwt');
    setAppData(null);
    setActiveView('proposal');
    document.getElementById('main-app')?.classList.add('hidden');
    document.getElementById('view-login')?.classList.add('hidden');
    document.getElementById('view-public')?.classList.remove('hidden');
    initializePublicView(true); // Force re-render of public view
}

export function initLangAndTheme() {
    const theme = localStorage.getItem('theme') || 'dark';
    const lang = localStorage.getItem('lang') || 'fa';

    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';

    state.currentTheme = theme;
    state.currentLang = lang;

    // Update the static loading text
    const loadingTextEl = document.querySelector('[seed-translate="loadingText"]');
    if (loadingTextEl) {
        loadingTextEl.textContent = state.staticTranslations[lang].loadingText;
    }
}
