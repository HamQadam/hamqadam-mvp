// frontend/public/js/main.js

import { initializePublicView, initializeApp } from './ui/render.js';
import { getToken, initLangAndTheme } from './auth.js';
import { initializeEventListeners } from './ui/events.js';

// This is the main entry point for the frontend application.

// 1. Initialize language and theme from localStorage
initLangAndTheme();

// 2. Initialize all event listeners for the application
// This is done once, and uses event delegation on the body.
initializeEventListeners();

// 3. Check for a token to decide which view to load
if (getToken()) {
    // If token exists, user is likely logged in.
    // Initialize the main application view.
    initializeApp();
} else {
    // If no token, show the public-facing view.
    initializePublicView();
}
