// This script should be included on every page to manage theme and language persistence.

const themeManager = {
    init() {
        // Load preferences from localStorage or set defaults
        const savedLang = localStorage.getItem('appLanguage') || 'fa';
        const savedTheme = localStorage.getItem('appTheme') || 'dark';

        // Set global settings in appData if it exists
        if (window.appData && window.appData.settings) {
            window.appData.settings.language = savedLang;
            window.appData.settings.theme = savedTheme;
        }

        this.applyTheme(savedTheme);
        this.applyLanguage(savedLang);
    },

    setLanguage(lang, callback) {
        localStorage.setItem('appLanguage', lang);
        if (window.appData && window.appData.settings) {
            window.appData.settings.language = lang;
        }
        this.applyLanguage(lang);
        if (callback) callback();
    },

    applyLanguage(lang) {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
        document.body.classList.remove('lang-fa', 'lang-en');
        document.body.classList.add(`lang-${lang}`);
        const langToggle = document.getElementById('lang-toggle');
        if (langToggle) {
            langToggle.textContent = lang === 'fa' ? 'EN' : 'FA';
        }
        this.translateAll();
    },

    setTheme(theme, callback) {
        localStorage.setItem('appTheme', theme);
        if (window.appData && window.appData.settings) {
            window.appData.settings.theme = theme;
        }
        this.applyTheme(theme);
        if (callback) callback();
    },

    applyTheme(theme) {
        document.body.classList.remove('dark', 'light');
        document.body.classList.add(theme);
        const themeIcon = document.querySelector('#theme-toggle i');
        if (themeIcon) {
            themeIcon.className = `fas fa-${theme === 'dark' ? 'sun' : 'moon'}`;
        }
    },

    t(key) {
        const lang = (window.appData && window.appData.settings.language) || 'fa';
        return translations[lang][key] || key;
    },

    translateAll() {
        document.querySelectorAll('[seed-translate]').forEach(el => {
            el.textContent = this.t(el.dataset.translate);
        });
        document.querySelectorAll('[seed-translate-placeholder]').forEach(el => {
            el.placeholder = this.t(el.dataset.translatePlaceholder);
        });
        document.title = this.t(document.title) || 'هم‌قدم';
    }
};

// Initialize on page load
themeManager.init();
