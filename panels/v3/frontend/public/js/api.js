/* eslint-disable no-unused-vars */
// frontend/public/js/api.js
// This module handles all communication with the backend API.

import { state } from './state.js';
import { logout } from './auth.js';

const API_URL = 'http://localhost:3000/api'; // Note the /api base path

/**
 * A wrapper for the fetch API to handle authentication and errors.
 * @param {string} endpoint - The API endpoint to call (e.g., '/tasks').
 * @param {object} options - Fetch options (method, body, headers).
 * @returns {Promise<any>} - The JSON response from the API.
 */
export async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem('jwt');
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    // For FormData, the browser sets the Content-Type header automatically.
    if (options.body instanceof FormData) {
        delete headers['Content-Type'];
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
        if (!response.ok) {
            // Only log out automatically if the main seed fetch fails.
            if ((response.status === 401 || response.status === 403) && endpoint === '/seed') {
                logout();
            }
            const errorData = await response.json().catch(() => ({ message: response.statusText }));
            const errorMessage = errorData.message || 'An unknown error occurred';
            throw new Error(errorMessage);
        }
        // Handle 204 No Content response
        return response.status === 204 ? null : response.json();
    } catch (error) {
        console.error(`API Error on ${endpoint}:`, error);
        // Let the calling function handle displaying the error to the user.
        throw error;
    }
}
