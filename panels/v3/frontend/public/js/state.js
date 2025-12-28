// frontend/public/js/state.js
// This module manages the global state of the application.

export const state = {
    appData: null,
    currentLang: 'fa',
    currentTheme: 'dark',
    activeView: 'proposal',
    activeCharts: [],
    // Static translations are kept here as a fallback
    // In a larger app, these would come from JSON files.
    staticTranslations: {
        fa: { loadingText: "در حال بارگذاری اطلاعات...", /* ... other static keys */ },
        en: { loadingText: "Loading seed...", /* ... other static keys */ },
    },
};

export function setAppData(data) {
    state.appData = data;
}

export function setActiveView(view) {
    state.activeView = view;
}

export function setCurrentLang(lang) {
    state.currentLang = lang;
}

export function setCurrentTheme(theme) {
    state.currentTheme = theme;
}

/**
 * A helper function for translation.
 * It first checks for dynamic content from the API, then falls back to static translations.
 * @param {string} key - The translation key (e.g., 'sidebar.team' or 'proposal_vision_title').
 * @param {object} dynamicData - Optional seed source, defaults to state.appData.content.
 * @returns {string} The translated string.
 */
export function t(key, dynamicData = null) {
    const data = dynamicData || state.appData?.content;
    // Check for dynamic content first (from DB)
    if (data) {
        const langData = data[state.currentLang] || {};
        if (Object.prototype.hasOwnProperty.call(langData, key)) {
            let value = langData[key];
            try {
                // Try to parse if it's a JSON string (like for lists)
                const parsed = JSON.parse(value);
                return Array.isArray(parsed) ? parsed : value;
            } catch (e) {
                return value; // Return as is if not valid JSON
            }
        }
    }
    // Fallback to static UI translations
    const keys = key.split('.');
    let result = state.staticTranslations[state.currentLang];
    for (const k of keys) {
        if (result === undefined) return key; // Return key if not found
        result = result[k];
    }
    return result === undefined ? key : result;
}
