// ============================================================
//  api.js  –  Frontend API Client for EduPlay
//  All fetch() calls to the backend live here.
//  This file replaces localStorage with real API calls.
// ============================================================

// Base URL of our backend server
const API_BASE = 'http://localhost:5000/api';

// ============================================================
//  TOKEN HELPERS  –  Store/retrieve JWT token
// ============================================================

/** Save the JWT token to localStorage after login */
const saveToken = (token) => localStorage.setItem('eduplay_token', token);

/** Get the token (to send with every API request) */
const getToken = () => localStorage.getItem('eduplay_token');

/** Remove the token on logout */
const removeToken = () => localStorage.removeItem('eduplay_token');

/** Check if user is logged in */
const isLoggedIn = () => !!getToken();

// ============================================================
//  FETCH HELPER  –  Makes HTTP requests with the JWT token
// ============================================================

/**
 * apiRequest(endpoint, method, body)
 *  - endpoint: e.g. '/auth/login'
 *  - method: 'GET' | 'POST' | 'PUT' | 'DELETE'
 *  - body: JS object (will be converted to JSON)
 */
const apiRequest = async (endpoint, method = 'GET', body = null) => {
  const headers = {
    'Content-Type': 'application/json',
  };

  // Attach JWT token if we have one
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options = { method, headers };

  // Add body for POST/PUT requests
  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, options);
  const data = await response.json();

  // If server says token is invalid (401), force logout
  if (response.status === 401) {
    removeToken();
    localStorage.removeItem('eduplay_user');
    window.location.reload();
  }

  return { ok: response.ok, status: response.status, data };
};

// ============================================================
//  AUTH API CALLS
// ============================================================

const Auth = {
  /** Register a new account */
  register: async (username, email, password, classLevel, avatar) => {
    return apiRequest('/auth/register', 'POST', {
      username, email, password, classLevel, avatar,
    });
  },

  /** Login with email + password */
  login: async (email, password) => {
    return apiRequest('/auth/login', 'POST', { email, password });
  },

  /** Get current user profile */
  getMe: async () => {
    return apiRequest('/auth/me');
  },

  /** Logout (clears token from localStorage) */
  logout: async () => {
    await apiRequest('/auth/logout', 'POST');
    removeToken();
    localStorage.removeItem('eduplay_user');
  },
};

// ============================================================
//  QUIZ API CALLS
// ============================================================

const QuizAPI = {
  /** Get questions filtered by subject, classLevel, and limit */
  getQuestions: async (subject, classLevel, limit = 10) => {
    return apiRequest(`/quiz?subject=${subject}&classLevel=${classLevel}&limit=${limit}`);
  },
};

// ============================================================
//  SCORE API CALLS
// ============================================================

const ScoreAPI = {
  /** Save a completed game session */
  save: async (subject, classLevel, gameMode, score, totalQuestions, correctAnswers, timeTaken) => {
    return apiRequest('/scores', 'POST', {
      subject, classLevel, gameMode, score, totalQuestions, correctAnswers, timeTaken,
    });
  },

  /** Get my game history */
  getMyScores: async () => {
    return apiRequest('/scores/me');
  },

  /** Get the leaderboard */
  getLeaderboard: async (subject = null) => {
    const url = subject ? `/scores/leaderboard?subject=${subject}` : '/scores/leaderboard';
    return apiRequest(url);
  },
};

// ============================================================
//  USER API CALLS
// ============================================================

const UserAPI = {
  /** Get full progress breakdown */
  getProgress: async () => {
    return apiRequest('/users/progress');
  },

  /** Update profile (username, avatar, classLevel) */
  updateProfile: async (updates) => {
    return apiRequest('/users/profile', 'PUT', updates);
  },
};

// ============================================================
//  SESSION HELPERS  –  Sync user data with localStorage
// ============================================================

/** Save user object to localStorage (for quick access) */
const saveUser = (user) => localStorage.setItem('eduplay_user', JSON.stringify(user));

/** Get user from localStorage */
const getUser = () => {
  const raw = localStorage.getItem('eduplay_user');
  return raw ? JSON.parse(raw) : null;
};

// ============================================================
//  AUTH UI CONTROLLER  –  Shows/hides login modal
// ============================================================

const AuthUI = {
  /** Show the login/register modal */
  showModal: (tab = 'login') => {
    const modal = document.getElementById('auth-modal');
    if (modal) {
      modal.classList.add('active');
      AuthUI.switchTab(tab);
    }
  },

  /** Hide the modal */
  hideModal: () => {
    const modal = document.getElementById('auth-modal');
    if (modal) modal.classList.remove('active');
  },

  /** Switch between Login and Register tabs */
  switchTab: (tab) => {
    document.querySelectorAll('.auth-tab').forEach((t) => t.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach((f) => f.classList.remove('active'));
    document.querySelector(`[data-tab="${tab}"]`)?.classList.add('active');
    document.getElementById(`${tab}-form`)?.classList.add('active');
  },

  /** Update the navbar to show logged-in state */
  updateNavbar: (user) => {
    const guestNav = document.getElementById('guest-nav');
    const userNav = document.getElementById('user-nav');
    const usernameDisplay = document.getElementById('nav-username');
    const xpDisplay = document.getElementById('nav-xp');

    if (user) {
      if (guestNav) guestNav.style.display = 'none';
      if (userNav) userNav.style.display = 'flex';
      if (usernameDisplay) usernameDisplay.textContent = user.username;
      if (xpDisplay) xpDisplay.textContent = `⚡ ${user.totalXP} XP`;
    } else {
      if (guestNav) guestNav.style.display = 'flex';
      if (userNav) userNav.style.display = 'none';
    }
  },

  /** Handle registration form submit */
  handleRegister: async (e) => {
    e.preventDefault();
    const username = document.getElementById('reg-username').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const classLevel = parseInt(document.getElementById('reg-class').value);

    AuthUI.setLoading('register-btn', true);

    const { ok, data } = await Auth.register(username, email, password, classLevel);

    AuthUI.setLoading('register-btn', false);

    if (ok) {
      saveToken(data.token);
      saveUser(data.user);
      AuthUI.hideModal();
      AuthUI.updateNavbar(data.user);
      AuthUI.showToast(`Welcome to EduPlay, ${data.user.username}! 🎉`, 'success');
      // Sync progress from API to the game data
      if (typeof syncProgressFromAPI === 'function') syncProgressFromAPI(data.user);
    } else {
      AuthUI.showToast(data.message || 'Registration failed.', 'error');
    }
  },

  /** Handle login form submit */
  handleLogin: async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    AuthUI.setLoading('login-btn', true);

    const { ok, data } = await Auth.login(email, password);

    AuthUI.setLoading('login-btn', false);

    if (ok) {
      saveToken(data.token);
      saveUser(data.user);
      AuthUI.hideModal();
      AuthUI.updateNavbar(data.user);
      AuthUI.showToast(`Welcome back, ${data.user.username}! 🔥`, 'success');
      if (typeof syncProgressFromAPI === 'function') syncProgressFromAPI(data.user);
    } else {
      AuthUI.showToast(data.message || 'Login failed.', 'error');
    }
  },

  /** Handle logout */
  handleLogout: async () => {
    await Auth.logout();
    AuthUI.updateNavbar(null);
    AuthUI.showToast('Logged out. See you soon! 👋', 'success');
    window.location.reload();
  },

  /** Show/hide loading state on buttons */
  setLoading: (btnId, loading) => {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    btn.disabled = loading;
    btn.textContent = loading ? 'Please wait...' : btn.dataset.defaultText;
  },

  /** Show a toast notification */
  showToast: (message, type = 'info') => {
    // Use existing showNotification if available, else create one
    if (typeof showNotification === 'function') {
      showNotification(message, type);
      return;
    }
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
      position:fixed; bottom:20px; right:20px; z-index:9999;
      background:${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#6366f1'};
      color:#fff; padding:12px 20px; border-radius:8px;
      font-family:inherit; font-size:14px; box-shadow:0 4px 12px rgba(0,0,0,0.3);
      animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  },
};

// ============================================================
//  AUTO-INIT  –  Runs when the page loads
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  // Check if user is already logged in (token in localStorage)
  const user = getUser();
  if (isLoggedIn() && user) {
    AuthUI.updateNavbar(user);
  }

  // Wire up the auth modal close button
  document.getElementById('close-auth-modal')?.addEventListener('click', AuthUI.hideModal);

  // Close modal if user clicks outside it
  document.getElementById('auth-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'auth-modal') AuthUI.hideModal();
  });

  // Wire up Login/Register tab switching
  document.querySelectorAll('.auth-tab').forEach((tab) => {
    tab.addEventListener('click', () => AuthUI.switchTab(tab.dataset.tab));
  });

  // Wire up form submissions
  document.getElementById('login-form')?.addEventListener('submit', AuthUI.handleLogin);
  document.getElementById('register-form')?.addEventListener('submit', AuthUI.handleRegister);

  // Wire up navbar buttons
  document.getElementById('nav-login-btn')?.addEventListener('click', () => AuthUI.showModal('login'));
  document.getElementById('nav-register-btn')?.addEventListener('click', () => AuthUI.showModal('register'));
  document.getElementById('nav-logout-btn')?.addEventListener('click', AuthUI.handleLogout);

  // Store default button texts
  document.querySelectorAll('button[id$="-btn"]').forEach((btn) => {
    btn.dataset.defaultText = btn.textContent;
  });
});
