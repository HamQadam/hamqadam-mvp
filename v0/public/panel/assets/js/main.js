/**
 * Main application script for global functionalities.
 * Handles theme, language, and modal operations.
 */

// --- Global Helpers ---
const App = {
    settings: {
        lang: 'fa',
        theme: 'theme-dark',
    },

    init() {
        // Load settings from localStorage or use defaults
        this.settings.lang = localStorage.getItem('app_lang') || 'fa';
        this.settings.theme = localStorage.getItem('app_theme') || 'theme-dark';

        this.applyLanguage();
        this.applyTheme();
        this.setupEventListeners();
    },

    applyLanguage() {
        document.documentElement.lang = this.settings.lang;
        document.documentElement.dir = this.settings.lang === 'fa' ? 'rtl' : 'ltr';
        document.body.classList.remove('lang-fa', 'lang-en');
        document.body.classList.add(`lang-${this.settings.lang}`);
        // Add translation logic here if needed
    },

    applyTheme() {
        // Remove any existing theme classes before adding the new one
        const themeClasses = ['theme-dark', 'theme-light', 'theme-cactus', 'theme-sky'];
        document.body.classList.remove(...themeClasses);
        document.body.classList.add(this.settings.theme);

        // Toggle visibility of the animated background
        const bgWrap = document.getElementById('background-wrap');
        if (bgWrap) {
            // Show background only for themes that are designed with it
            if (this.settings.theme === 'theme-dark' || this.settings.theme === 'theme-showcase') {
                bgWrap.style.display = 'block';
            } else {
                bgWrap.style.display = 'none';
            }
        }
    },

    toggleTheme() {
        this.settings.theme = this.settings.theme === 'theme-dark' ? 'theme-light' : 'theme-dark';
        localStorage.setItem('app_theme', this.settings.theme);
        this.applyTheme();
    },

    toggleLanguage() {
        this.settings.lang = this.settings.lang === 'fa' ? 'en' : 'fa';
        localStorage.setItem('app_lang', this.settings.lang);
        window.location.reload(); // Easiest way to re-render all content with new lang
    },

    // --- MODAL FACTORY ---
    showModal(title, contentHtml) {
        const modalContainer = document.getElementById('modal-container');
        if (!modalContainer) return;

        const modal = `
            <div class="modal-overlay active" data-action="close-modal-overlay">
                <div class="modal-content">
                    <button data-action="close-modal" class="absolute top-4 end-4 text-2xl text-secondary hover:text-primary">&times;</button>
                    <h2 class="text-2xl font-bold mb-4">${title}</h2>
                    ${contentHtml}
                </div>
            </div>`;

        modalContainer.innerHTML = modal;
    },

    hideModal() {
        const modalContainer = document.getElementById('modal-container');
        if (modalContainer) modalContainer.innerHTML = '';
    },

    setupEventListeners() {
        document.body.addEventListener('click', (e) => {
            const target = e.target.closest('[seed-action]');
            if (!target) return;

            const action = target.dataset.action;

            if (action === 'close-modal' || (action === 'close-modal-overlay' && e.target.classList.contains('modal-overlay'))) {
                this.hideModal();
            }
        });
    }
};
const API_URL = '';

const apiFetch = async (endpoint, options = {}) => {
    const headers = {'Content-Type': 'application/json', ...options.headers};
    if (options.body instanceof FormData) delete headers['Content-Type'];

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {...options, headers});
        if (!response.ok) {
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
var projects;
document.addEventListener('DOMContentLoaded', async () => {


    App.init();

});

