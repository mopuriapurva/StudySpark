(function (global) {
  const SCREENS = [
    // Onboarding & Auth (9)
    { id: 'splash', title: 'Splash', group: 'Auth & Onboarding', icon: '✨', auth: true },
    { id: 'onboarding-1', title: 'Onboarding 1', group: 'Auth & Onboarding', icon: '1️⃣', auth: true },
    { id: 'onboarding-2', title: 'Onboarding 2', group: 'Auth & Onboarding', icon: '2️⃣', auth: true },
    { id: 'onboarding-3', title: 'Onboarding 3', group: 'Auth & Onboarding', icon: '3️⃣', auth: true },
    { id: 'login', title: 'Login', group: 'Auth & Onboarding', icon: '🔐', auth: true },
    { id: 'signup', title: 'Signup', group: 'Auth & Onboarding', icon: '📝', auth: true },
    { id: 'forgot-password', title: 'Forgot Password', group: 'Auth & Onboarding', icon: '❓', auth: true },
    { id: 'otp', title: 'OTP', group: 'Auth & Onboarding', icon: '🔢', auth: true },
    { id: 'reset-password', title: 'Reset Password', group: 'Auth & Onboarding', icon: '🔑', auth: true },

    // Core & Tasks (10)
    { id: 'dashboard', title: 'Dashboard', group: 'Workspace', icon: '📊' },
    { id: 'home', title: 'Home', group: 'Workspace', icon: '🏠' },
    { id: 'my-day', title: 'My Day', group: 'Workspace', icon: '☀️' },
    { id: 'calendar', title: 'Calendar', group: 'Workspace', icon: '📅' },
    { id: 'task-list', title: 'Task List', group: 'Tasks', icon: '✅' },
    { id: 'add-task', title: 'Add Task', group: 'Tasks', icon: '➕' },
    { id: 'edit-task', title: 'Edit Task', group: 'Tasks', icon: '✏️' },
    { id: 'task-details', title: 'Task Details', group: 'Tasks', icon: '🔎' },
    { id: 'completed-tasks', title: 'Completed Tasks', group: 'Tasks', icon: '☑️' },
    { id: 'overdue-tasks', title: 'Overdue Tasks', group: 'Tasks', icon: '⚠️' },

    // Focus & Pomodoro (4)
    { id: 'pomodoro', title: 'Pomodoro Timer', group: 'Focus', icon: '⏱️' },
    { id: 'focus-mode', title: 'Focus Mode', group: 'Focus', icon: '🧘' },
    { id: 'break-screen', title: 'Break Screen', group: 'Focus', icon: '☕' },
    { id: 'session-history', title: 'Session History', group: 'Focus', icon: '📜' },

    // Notes (6)
    { id: 'notes-list', title: 'Notes List', group: 'Notes', icon: '📒' },
    { id: 'add-note', title: 'Add Note', group: 'Notes', icon: '🆕' },
    { id: 'edit-note', title: 'Edit Note', group: 'Notes', icon: '🖊️' },
    { id: 'note-details', title: 'Note Details', group: 'Notes', icon: '📄' },
    { id: 'pinned-notes', title: 'Pinned Notes', group: 'Notes', icon: '📌' },
    { id: 'search-notes', title: 'Search Notes', group: 'Notes', icon: '🔍' },

    // Timetable & Subjects (7)
    { id: 'timetable', title: 'Timetable Weekly', group: 'Academics', icon: '🗓️' },
    { id: 'add-class', title: 'Add Class', group: 'Academics', icon: '➕' },
    { id: 'edit-class', title: 'Edit Class', group: 'Academics', icon: '✏️' },
    { id: 'today-classes', title: 'Today Classes', group: 'Academics', icon: '🎓' },
    { id: 'subjects', title: 'Subject List', group: 'Academics', icon: '📚' },
    { id: 'add-subject', title: 'Add Subject', group: 'Academics', icon: '➕' },
    { id: 'subject-details', title: 'Subject Details', group: 'Academics', icon: '📖' },

    // Goals, Flashcards & Quizzes (9)
    { id: 'goals', title: 'Goals List', group: 'Study Tools', icon: '🎯' },
    { id: 'add-goal', title: 'Add Goal', group: 'Study Tools', icon: '➕' },
    { id: 'goal-details', title: 'Goal Details', group: 'Study Tools', icon: '📈' },
    { id: 'flashcards', title: 'Flashcards Deck List', group: 'Study Tools', icon: '🃏' },
    { id: 'create-deck', title: 'Create Deck', group: 'Study Tools', icon: '🗂️' },
    { id: 'study-flashcards', title: 'Study Flashcards', group: 'Study Tools', icon: '💡' },
    { id: 'quizzes', title: 'Quiz List', group: 'Study Tools', icon: '🧠' },
    { id: 'start-quiz', title: 'Start Quiz', group: 'Study Tools', icon: '📝' },
    { id: 'quiz-result', title: 'Quiz Result', group: 'Study Tools', icon: '🏆' },

    // Planners & Student Life (6)
    { id: 'weekly-planner', title: 'Weekly Planner', group: 'Planners & Life', icon: '📆' },
    { id: 'daily-planner', title: 'Daily Planner', group: 'Planners & Life', icon: '🕒' },
    { id: 'exam-planner', title: 'Exam Planner', group: 'Planners & Life', icon: '📝' },
    { id: 'attendance', title: 'Attendance', group: 'Planners & Life', icon: '📋' },
    { id: 'expenses', title: 'Expenses', group: 'Planners & Life', icon: '💰' },
    { id: 'library', title: 'Library', group: 'Planners & Life', icon: '🏛️' },

    // Account, Analytics & Support (11)
    { id: 'profile', title: 'Profile', group: 'Account & Stats', icon: '👤' },
    { id: 'edit-profile', title: 'Edit Profile', group: 'Account & Stats', icon: '🪪' },
    { id: 'settings', title: 'Settings', group: 'Account & Stats', icon: '⚙️' },
    { id: 'theme-settings', title: 'Dark/Light Theme', group: 'Account & Stats', icon: '🌗' },
    { id: 'stats', title: 'Stats', group: 'Account & Stats', icon: '📊' },
    { id: 'streak', title: 'Streak', group: 'Account & Stats', icon: '🔥' },
    { id: 'leaderboard', title: 'Leaderboard', group: 'Account & Stats', icon: '🥇' },
    { id: 'notifications', title: 'Notifications', group: 'Account & Stats', icon: '🔔' },
    { id: 'help', title: 'Help', group: 'Account & Stats', icon: '❓' },
    { id: 'about', title: 'About', group: 'Account & Stats', icon: 'ℹ️' },
    { id: 'logout', title: 'Logout', group: 'Auth & Onboarding', icon: '🚪', auth: true },
  ];

  const AUTH_SCREEN_IDS = new Set(SCREENS.filter((s) => s.auth).map((s) => s.id));
  const VALID_SCREEN_IDS = new Set(SCREENS.map((s) => s.id));

  let currentScreen = 'login';
  let sidebarFilter = '';

  const timer = {
    mode: 'Focus',
    subject: 'Data Structures',
    durationMinutes: 25,
    remainingSeconds: 25 * 60,
    running: false,
    intervalId: null,
  };

  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function updateTimerUI() {
    const disp = document.getElementById('timer-display');
    if (disp) disp.textContent = formatTime(timer.remainingSeconds);
    const badge = document.getElementById('mini-timer-badge');
    if (badge) badge.textContent = formatTime(timer.remainingSeconds);
  }

  function startTimer() {
    if (timer.running) return;
    timer.running = true;
    timer.intervalId = setInterval(() => {
      if (timer.remainingSeconds > 0) {
        timer.remainingSeconds -= 1;
        updateTimerUI();
      } else {
        completeTimerSession();
      }
    }, 1000);
    render();
  }

  function pauseTimer() {
    timer.running = false;
    if (timer.intervalId) {
      clearInterval(timer.intervalId);
      timer.intervalId = null;
    }
    render();
  }

  function resetTimer() {
    pauseTimer();
    timer.remainingSeconds = timer.durationMinutes * 60;
    updateTimerUI();
  }

  function setTimerMode(mode, minutes) {
    pauseTimer();
    timer.mode = mode;
    timer.durationMinutes = minutes;
    timer.remainingSeconds = minutes * 60;
    updateTimerUI();
  }

  function completeTimerSession() {
    pauseTimer();
    const state = StudyStore.getState();
    state.sessions.unshift({
      id: StudyStore.uid('ses'),
      subject: timer.subject,
      minutes: timer.durationMinutes,
      mode: timer.mode,
      date: StudyStore.isoDateOffset(0),
      score: '100%',
    });
    const user = StudyStore.getCurrentUser();
    user.xp = (user.xp || 0) + 40;
    StudyStore.saveState();
    toast(`${timer.mode} session logged! +40 XP`);
    resetTimer();
  }

  function getInitials(name) {
    return String(name || 'AS').trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('') || 'AS';
  }

  function applyTheme() {
    const state = StudyStore.getState();
    const theme = state.settings.theme === 'dark' ? 'dark' : 'light';
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-accent', state.settings.accent || 'indigo');

    const topIcon = document.getElementById('topbar-theme-icon');
    const sideIcon = document.getElementById('sidebar-theme-icon');
    const sideLabel = document.getElementById('sidebar-theme-label');
    if (topIcon) topIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    if (sideIcon) sideIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    if (sideLabel) sideLabel.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
  }

  function toggleTheme() {
    const state = StudyStore.getState();
    state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
    StudyStore.saveState();
    applyTheme();
    if (currentScreen === 'theme-settings') render();
  }

  function setTheme(theme) {
    const state = StudyStore.getState();
    state.settings.theme = theme === 'dark' ? 'dark' : 'light';
    StudyStore.saveState();
    applyTheme();
    render();
  }

  function setAccent(accent) {
    const state = StudyStore.getState();
    state.settings.accent = accent;
    StudyStore.saveState();
    applyTheme();
    render();
  }

  function toast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => { el.remove(); }, 2800);
  }

  function toggleMobileMenu(open) {
    const sb = document.getElementById('sidebar');
    const bd = document.getElementById('sidebar-backdrop');
    if (!sb || !bd) return;
    if (open) {
      sb.classList.add('open');
      bd.classList.remove('hidden');
    } else {
      sb.classList.remove('open');
      bd.classList.add('hidden');
    }
  }

  function toggleAllScreensModal(open) {
    const modal = document.getElementById('all-screens-modal');
    if (!modal) return;
    if (open) {
      modal.classList.remove('hidden');
      renderAllScreensGrid('');
    } else {
      modal.classList.add('hidden');
    }
  }

  function renderAllScreensGrid(query) {
    const grid = document.getElementById('all-screens-grid');
    if (!grid) return;
    const q = (query || '').trim().toLowerCase();
    const list = q ? SCREENS.filter((s) => s.title.toLowerCase().includes(q) || s.id.includes(q) || s.group.toLowerCase().includes(q)) : SCREENS;
    grid.innerHTML = list.map((s) => `
      <button type="button" class="btn ${s.id === currentScreen ? 'btn-primary' : 'btn-secondary'} btn-sm" style="justify-content:flex-start;" onclick="App.navigate('${s.id}'); App.toggleAllScreensModal(false);">
        <span>${s.icon}</span>
        <span>${s.title}</span>
      </button>
    `).join('');
  }

  function renderSidebar() {
    const nav = document.getElementById('sidebar-nav');
    if (!nav) return;
    const q = sidebarFilter.trim().toLowerCase();
    const groups = [];
    const seen = new Set();
    SCREENS.forEach((s) => {
      if (!seen.has(s.group)) {
        seen.add(s.group);
        groups.push(s.group);
      }
    });

    nav.innerHTML = groups.map((g) => {
      const items = SCREENS.filter((s) => s.group === g && (!q || s.title.toLowerCase().includes(q) || s.id.includes(q)));
      if (!items.length) return '';
      return `
        <div class="nav-group-label">${g}</div>
        ${items.map((s) => `
          <button type="button" class="nav-item ${s.id === currentScreen ? 'active' : ''}" data-screen-link="${s.id}" onclick="App.navigate('${s.id}')">
            <span>${s.icon}</span>
            <span>${s.title}</span>
          </button>
        `).join('')}
      `;
    }).join('');
  }

  function filterSidebar(val) {
    sidebarFilter = val;
    renderSidebar();
  }

  function navigate(screenId) {
    if (!VALID_SCREEN_IDS.has(screenId)) screenId = 'dashboard';
    currentScreen = screenId;
    if (window.location.hash !== '#/' + screenId) {
      window.location.hash = '#/' + screenId;
    }
    toggleMobileMenu(false);
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function resolveInitialScreen() {
    const hash = window.location.hash.replace(/^#\/?/, '').trim();
    if (hash && VALID_SCREEN_IDS.has(hash)) {
      currentScreen = hash;
      return;
    }
    const state = StudyStore.getState();
    currentScreen = state.session.isLoggedIn ? 'dashboard' : 'login';
  }

  function render() {
    const state = StudyStore.getState();
    const user = StudyStore.getCurrentUser();
    const shell = document.getElementById('app-shell');
    const container = document.getElementById('screen-container');
    const screenMeta = SCREENS.find((s) => s.id === currentScreen) || SCREENS[0];

    const isAuthView = AUTH_SCREEN_IDS.has(currentScreen);
    if (shell) {
      if (isAuthView) shell.classList.add('auth-mode');
      else shell.classList.remove('auth-mode');
    }

    const topTitle = document.getElementById('topbar-title');
    const topSub = document.getElementById('topbar-subtitle');
    const avatar = document.getElementById('topbar-avatar');
    const notifBadge = document.getElementById('notif-badge');

    if (topTitle) topTitle.textContent = screenMeta.title;
    if (topSub) topSub.textContent = screenMeta.group + ' • StudySpark';
    if (avatar) avatar.textContent = getInitials(user.name);
    if (notifBadge) {
      const unread = state.notifications.filter((n) => !n.read).length;
      notifBadge.textContent = String(unread);
      notifBadge.classList.toggle('hidden', unread === 0);
    }

    document.querySelectorAll('.bottom-nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-nav') === currentScreen);
    });

    renderSidebar();
    applyTheme();
    updateTimerUI();

    let html = ScreenAuth.render(currentScreen);
    if (!html) html = ScreenCore.render(currentScreen);
    if (!html) html = ScreenStudy.render(currentScreen);
    if (!html) html = ScreenLife.render(currentScreen);

    if (container) container.innerHTML = html;
  }

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace(/^#\/?/, '').trim();
    if (hash && VALID_SCREEN_IDS.has(hash) && hash !== currentScreen) {
      currentScreen = hash;
      render();
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    const state = StudyStore.getState();
    timer.durationMinutes = state.settings.focusMinutes || 25;
    timer.remainingSeconds = timer.durationMinutes * 60;
    resolveInitialScreen();
    render();
  });

  global.App = {
    SCREENS,
    navigate,
    render,
    toggleTheme,
    setTheme,
    setAccent,
    toast,
    toggleMobileMenu,
    toggleAllScreensModal,
    renderAllScreensGrid,
    filterSidebar,
    getInitials,
    timer,
    formatTime,
    startTimer,
    pauseTimer,
    resetTimer,
    setTimerMode,
    completeTimerSession,
    getCurrentScreen: () => currentScreen,
  };
})(window);
