(function (global) {
  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function renderAuthScreens(screenId, ctx) {
    const state = StudyStore.getState();

    switch (screenId) {
      case 'splash':
        return `
          <section data-screen="splash" class="auth-card text-center">
            <div style="width:72px;height:72px;margin:0 auto 1rem;border-radius:20px;background:linear-gradient(135deg,#4f46e5,#7c3aed);display:flex;align-items:center;justify-content:center;font-size:2rem;color:#fff;">⚡</div>
            <h1 class="page-title">StudySpark</h1>
            <p class="page-desc mb-6">Smart Student Productivity OS — Tasks, Focus, Notes, Timetable & Exam Mastery.</p>
            <div class="progress-track mb-4"><div class="progress-fill" style="width:100%"></div></div>
            <div class="flex-row" style="justify-content:center;flex-wrap:wrap;">
              <button type="button" id="splash-start-btn" class="btn btn-primary btn-lg" onclick="App.navigate('onboarding-1')">Start Guided Tour</button>
              <button type="button" id="splash-login-btn" class="btn btn-secondary btn-lg" onclick="App.navigate('login')">Skip to Login</button>
            </div>
          </section>
        `;

      case 'onboarding-1':
        return `
          <section data-screen="onboarding-1" class="auth-card">
            <div class="flex-between mb-4">
              <span class="pill pill-accent">Step 1 of 3</span>
              <button type="button" class="btn btn-ghost btn-sm" onclick="App.navigate('login')">Skip</button>
            </div>
            <div style="font-size:3rem;text-align:center;margin:1rem 0;">✅</div>
            <h2 class="page-title text-center">Smart Task & Day Planning</h2>
            <p class="page-desc text-center mb-6">Organize assignments, prioritize My Day, track overdue items, and stay ahead of deadlines effortlessly.</p>
            <div class="flex-between">
              <button type="button" class="btn btn-secondary" onclick="App.navigate('splash')">Back</button>
              <button type="button" id="ob1-next-btn" class="btn btn-primary" onclick="App.navigate('onboarding-2')">Next →</button>
            </div>
          </section>
        `;

      case 'onboarding-2':
        return `
          <section data-screen="onboarding-2" class="auth-card">
            <div class="flex-between mb-4">
              <span class="pill pill-accent">Step 2 of 3</span>
              <button type="button" class="btn btn-ghost btn-sm" onclick="App.navigate('login')">Skip</button>
            </div>
            <div style="font-size:3rem;text-align:center;margin:1rem 0;">⏱️</div>
            <h2 class="page-title text-center">Deep Focus & Active Recall</h2>
            <p class="page-desc text-center mb-6">Use the Pomodoro Timer, Focus Mode, Flashcard decks, and Practice Quizzes built for retention.</p>
            <div class="flex-between">
              <button type="button" class="btn btn-secondary" onclick="App.navigate('onboarding-1')">← Back</button>
              <button type="button" id="ob2-next-btn" class="btn btn-primary" onclick="App.navigate('onboarding-3')">Next →</button>
            </div>
          </section>
        `;

      case 'onboarding-3':
        return `
          <section data-screen="onboarding-3" class="auth-card">
            <div class="flex-between mb-4">
              <span class="pill pill-accent">Step 3 of 3</span>
              <button type="button" class="btn btn-ghost btn-sm" onclick="App.navigate('login')">Login</button>
            </div>
            <div style="font-size:3rem;text-align:center;margin:1rem 0;">🔥</div>
            <h2 class="page-title text-center">Track Streaks, Attendance & Exams</h2>
            <p class="page-desc text-center mb-6">Keep your study streak alive, protect your 75% attendance target, and ace every exam.</p>
            <div class="flex-between">
              <button type="button" class="btn btn-secondary" onclick="App.navigate('onboarding-2')">← Back</button>
              <button type="button" id="ob3-finish-btn" class="btn btn-primary" onclick="App.navigate('signup')">Get Started</button>
            </div>
          </section>
        `;

      case 'login':
        return `
          <section data-screen="login" class="auth-split">
            <div class="auth-hero">
              <div>
                <div class="flex-row mb-4">
                  <span style="width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,0.2);display:inline-flex;align-items:center;justify-content:center;font-size:1.4rem;">⚡</span>
                  <div>
                    <strong style="font-size:1.3rem;">StudySpark</strong>
                    <div style="font-size:0.8rem;opacity:0.85;">Smart Student Productivity</div>
                  </div>
                </div>
                <h2 style="font-size:1.85rem;font-weight:800;line-height:1.2;margin:1rem 0 0.75rem;">Focus deeper, plan smarter, ace every semester.</h2>
                <p style="opacity:0.9;font-size:0.95rem;line-height:1.5;">62 integrated productivity screens with LocalStorage persistence, Pomodoro focus timer, flashcards, quizzes, timetable & analytics.</p>
              </div>
              <div class="mt-4">
                <div class="flex-row flex-wrap">
                  <button type="button" id="view-splash-btn" class="btn btn-sm" style="background:rgba(255,255,255,0.18);color:#fff;" onclick="App.navigate('splash')">✨ Splash</button>
                  <button type="button" id="view-onboarding-btn" class="btn btn-sm" style="background:rgba(255,255,255,0.18);color:#fff;" onclick="App.navigate('onboarding-1')">🧭 Tour</button>
                  <button type="button" id="login-theme-toggle" class="btn btn-sm" style="background:rgba(255,255,255,0.18);color:#fff;" onclick="App.toggleTheme()">🌗 Theme</button>
                </div>
                <p style="font-size:0.78rem;opacity:0.8;margin-top:0.8rem;">Demo account: <strong>student@studyspark.edu</strong> / <strong>spark123</strong></p>
              </div>
            </div>

            <div class="auth-form-pane">
              <h1 class="page-title mb-2">Welcome Back</h1>
              <p class="page-desc mb-4">Sign in to continue your study streak</p>

              <form id="login-form" novalidate onsubmit="return AuthHandlers.handleLogin(event)">
                <div id="login-error" class="error hidden" role="alert"></div>

                <div class="form-group">
                  <label class="form-label" for="email">Email Address</label>
                  <input type="email" id="email" name="email" class="input-field" placeholder="student@studyspark.edu" autocomplete="email" />
                </div>

                <div class="form-group">
                  <div class="flex-between">
                    <label class="form-label" for="password">Password</label>
                    <button type="button" class="btn btn-ghost btn-sm" style="padding:0;" onclick="App.navigate('forgot-password')">Forgot Password?</button>
                  </div>
                  <div class="flex-row">
                    <input type="password" id="password" name="password" class="input-field" placeholder="Enter your password" autocomplete="current-password" />
                    <button type="button" id="toggle-pwd-btn" class="icon-btn" onclick="AuthHandlers.togglePasswordVisibility('password')" aria-label="Toggle password visibility">👁️</button>
                  </div>
                </div>

                <button type="submit" id="login-btn" class="btn btn-primary w-full btn-lg mt-2">Sign In to StudySpark</button>
              </form>

              <div class="mt-3 flex-between">
                <button type="button" id="demo-fill-btn" class="btn btn-secondary btn-sm" onclick="AuthHandlers.fillDemoLogin()">Fill Demo Credentials</button>
                <button type="button" id="goto-signup-btn" class="btn btn-ghost btn-sm" onclick="App.navigate('signup')">Create Account →</button>
              </div>
            </div>
          </section>
        `;

      case 'signup':
        return `
          <section data-screen="signup" class="auth-card">
            <h1 class="page-title mb-2">Create Student Account</h1>
            <p class="page-desc mb-4">Start organizing your semester with StudySpark</p>

            <form id="signup-form" novalidate onsubmit="return AuthHandlers.handleSignup(event)">
              <div id="signup-error" class="error hidden" role="alert"></div>
              <div class="form-group">
                <label class="form-label" for="signup-name">Full Name</label>
                <input type="text" id="signup-name" class="input-field" placeholder="Alex Rivera" />
              </div>
              <div class="form-group">
                <label class="form-label" for="signup-email">Student Email</label>
                <input type="email" id="signup-email" class="input-field" placeholder="alex@university.edu" />
              </div>
              <div class="form-group">
                <label class="form-label" for="signup-major">Course / Major</label>
                <input type="text" id="signup-major" class="input-field" placeholder="Computer Science" />
              </div>
              <div class="form-group">
                <label class="form-label" for="signup-password">Password</label>
                <input type="password" id="signup-password" class="input-field" placeholder="Minimum 4 characters" />
              </div>
              <div class="form-group">
                <label class="form-label" for="signup-confirm">Confirm Password</label>
                <input type="password" id="signup-confirm" class="input-field" placeholder="Re-enter password" />
              </div>
              <button type="submit" id="signup-submit-btn" class="btn btn-primary w-full">Create Account</button>
            </form>
            <div class="mt-4 text-center">
              <button type="button" class="btn btn-ghost btn-sm" onclick="App.navigate('login')">Already have an account? Sign In</button>
            </div>
          </section>
        `;

      case 'forgot-password':
        return `
          <section data-screen="forgot-password" class="auth-card">
            <h1 class="page-title mb-2">Forgot Password</h1>
            <p class="page-desc mb-4">Enter your email to receive a 6-digit verification OTP.</p>
            <form id="forgot-form" novalidate onsubmit="return AuthHandlers.handleForgotPassword(event)">
              <div id="forgot-error" class="error hidden" role="alert"></div>
              <div class="form-group">
                <label class="form-label" for="forgot-email">Registered Email</label>
                <input type="email" id="forgot-email" class="input-field" placeholder="student@studyspark.edu" value="${esc(state.session.pendingResetEmail)}" />
              </div>
              <button type="submit" id="send-otp-btn" class="btn btn-primary w-full">Send OTP Code</button>
            </form>
            <div class="mt-4 text-center">
              <button type="button" class="btn btn-ghost btn-sm" onclick="App.navigate('login')">← Back to Login</button>
            </div>
          </section>
        `;

      case 'otp':
        return `
          <section data-screen="otp" class="auth-card">
            <h1 class="page-title mb-2">Verify OTP</h1>
            <p class="page-desc mb-3">Enter the 6-digit code sent to <strong>${esc(state.session.pendingResetEmail || 'your email')}</strong>.</p>
            <div class="card-subtle mb-4 text-sm">
              Demo OTP Code: <strong id="demo-otp-hint" class="font-mono text-accent">${esc(state.session.generatedOtp)}</strong>
            </div>
            <form id="otp-form" novalidate onsubmit="return AuthHandlers.handleVerifyOtp(event)">
              <div id="otp-error" class="error hidden" role="alert"></div>
              <div class="form-group">
                <label class="form-label" for="otp-input">6-Digit OTP</label>
                <input type="text" id="otp-input" class="input-field font-mono" maxlength="6" placeholder="123456" />
              </div>
              <button type="submit" id="verify-otp-btn" class="btn btn-primary w-full">Verify OTP</button>
            </form>
            <div class="mt-3 flex-between">
              <button type="button" id="resend-otp-btn" class="btn btn-secondary btn-sm" onclick="AuthHandlers.resendOtp()">Resend OTP</button>
              <button type="button" class="btn btn-ghost btn-sm" onclick="App.navigate('forgot-password')">Change Email</button>
            </div>
          </section>
        `;

      case 'reset-password':
        return `
          <section data-screen="reset-password" class="auth-card">
            <h1 class="page-title mb-2">Reset Password</h1>
            <p class="page-desc mb-4">Choose a strong new password for your StudySpark account.</p>
            <form id="reset-form" novalidate onsubmit="return AuthHandlers.handleResetPassword(event)">
              <div id="reset-error" class="error hidden" role="alert"></div>
              <div class="form-group">
                <label class="form-label" for="reset-new-password">New Password</label>
                <input type="password" id="reset-new-password" class="input-field" placeholder="Minimum 4 characters" />
              </div>
              <div class="form-group">
                <label class="form-label" for="reset-confirm-password">Confirm New Password</label>
                <input type="password" id="reset-confirm-password" class="input-field" placeholder="Confirm password" />
              </div>
              <button type="submit" id="reset-submit-btn" class="btn btn-primary w-full">Update Password</button>
            </form>
          </section>
        `;

      case 'logout':
        return `
          <section data-screen="logout" class="auth-card text-center">
            <div style="font-size:3rem;margin-bottom:0.75rem;">👋</div>
            <h1 class="page-title mb-2">${state.session.isLoggedIn ? 'Sign Out of StudySpark?' : 'You are Signed Out'}</h1>
            <p class="page-desc mb-6">${state.session.isLoggedIn ? 'Your tasks, notes, and streaks remain safely stored in LocalStorage.' : 'Sign back in anytime to resume your study session.'}</p>
            <div class="flex-row" style="justify-content:center;flex-wrap:wrap;">
              ${state.session.isLoggedIn ? `
                <button type="button" id="confirm-logout-btn" class="btn btn-danger" onclick="AuthHandlers.confirmLogout()">Confirm Logout</button>
                <button type="button" class="btn btn-secondary" onclick="App.navigate('dashboard')">Stay Signed In</button>
              ` : `
                <button type="button" id="logout-signin-btn" class="btn btn-primary" onclick="App.navigate('login')">Sign Back In</button>
                <button type="button" class="btn btn-secondary" onclick="App.navigate('signup')">Create New Account</button>
              `}
            </div>
          </section>
        `;

      default:
        return '';
    }
  }

  function showError(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
  }

  function clearError(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = '';
    el.classList.add('hidden');
  }

  const AuthHandlers = {
    togglePasswordVisibility(inputId) {
      const inp = document.getElementById(inputId);
      if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
    },

    fillDemoLogin() {
      const emailEl = document.getElementById('email');
      const pwdEl = document.getElementById('password');
      if (emailEl) emailEl.value = 'student@studyspark.edu';
      if (pwdEl) pwdEl.value = 'spark123';
      clearError('login-error');
    },

    handleLogin(e) {
      e.preventDefault();
      clearError('login-error');
      const email = (document.getElementById('email')?.value || '').trim();
      const password = (document.getElementById('password')?.value || '').trim();

      if (!email && !password) {
        showError('login-error', 'Email and password are required.');
        return false;
      }
      if (!email) {
        showError('login-error', 'Please enter your email address.');
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError('login-error', 'Please enter a valid email address.');
        return false;
      }
      if (!password) {
        showError('login-error', 'Please enter your password.');
        return false;
      }
      if (password.length < 4) {
        showError('login-error', 'Password must be at least 4 characters.');
        return false;
      }

      const state = StudyStore.getState();
      const existing = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (existing && existing.password !== password) {
        showError('login-error', 'Incorrect password for this account.');
        return false;
      }

      if (!existing) {
        const nameGuess = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
        state.users.push({
          name: nameGuess || 'Student User',
          email,
          password,
          university: 'StudySpark Academy',
          major: 'General Studies',
          semester: 'Semester 1',
          bio: 'Focused learner using StudySpark.',
          dailyGoalHours: 4,
          xp: 1200,
        });
      }

      state.session.isLoggedIn = true;
      state.session.currentUserEmail = email;
      StudyStore.saveState();
      App.toast('Signed in successfully!');
      App.navigate('dashboard');
      return false;
    },

    handleSignup(e) {
      e.preventDefault();
      clearError('signup-error');
      const name = (document.getElementById('signup-name')?.value || '').trim();
      const email = (document.getElementById('signup-email')?.value || '').trim();
      const major = (document.getElementById('signup-major')?.value || '').trim();
      const password = (document.getElementById('signup-password')?.value || '').trim();
      const confirm = (document.getElementById('signup-confirm')?.value || '').trim();

      if (!name || !email || !major || !password || !confirm) {
        showError('signup-error', 'All registration fields are required.');
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError('signup-error', 'Please provide a valid email address.');
        return false;
      }
      if (password.length < 4) {
        showError('signup-error', 'Password must be at least 4 characters.');
        return false;
      }
      if (password !== confirm) {
        showError('signup-error', 'Passwords do not match.');
        return false;
      }

      const state = StudyStore.getState();
      const idx = state.users.findIndex((u) => u.email.toLowerCase() === email.toLowerCase());
      const userObj = {
        name,
        email,
        password,
        university: 'Pacific Tech University',
        major,
        semester: 'Semester 1',
        bio: 'New StudySpark scholar!',
        dailyGoalHours: 3,
        xp: 500,
      };
      if (idx >= 0) state.users[idx] = userObj;
      else state.users.push(userObj);

      state.session.isLoggedIn = true;
      state.session.currentUserEmail = email;
      StudyStore.saveState();
      App.toast('Account created! Welcome to StudySpark.');
      App.navigate('dashboard');
      return false;
    },

    handleForgotPassword(e) {
      e.preventDefault();
      clearError('forgot-error');
      const email = (document.getElementById('forgot-email')?.value || '').trim();
      if (!email) {
        showError('forgot-error', 'Please enter your email address.');
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError('forgot-error', 'Please enter a valid email address.');
        return false;
      }
      const state = StudyStore.getState();
      state.session.pendingResetEmail = email;
      state.session.generatedOtp = '123456';
      state.session.otpVerified = false;
      StudyStore.saveState();
      App.toast('OTP sent to ' + email);
      App.navigate('otp');
      return false;
    },

    resendOtp() {
      const state = StudyStore.getState();
      state.session.generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
      StudyStore.saveState();
      const hint = document.getElementById('demo-otp-hint');
      if (hint) hint.textContent = state.session.generatedOtp;
      App.toast('New OTP generated: ' + state.session.generatedOtp);
    },

    handleVerifyOtp(e) {
      e.preventDefault();
      clearError('otp-error');
      const otp = (document.getElementById('otp-input')?.value || '').trim();
      if (!otp) {
        showError('otp-error', 'Please enter the 6-digit OTP code.');
        return false;
      }
      const state = StudyStore.getState();
      if (otp !== state.session.generatedOtp) {
        showError('otp-error', 'Invalid OTP code. Check the hint above and try again.');
        return false;
      }
      state.session.otpVerified = true;
      StudyStore.saveState();
      App.toast('OTP verified!');
      App.navigate('reset-password');
      return false;
    },

    handleResetPassword(e) {
      e.preventDefault();
      clearError('reset-error');
      const pwd = (document.getElementById('reset-new-password')?.value || '').trim();
      const confirm = (document.getElementById('reset-confirm-password')?.value || '').trim();
      if (!pwd || !confirm) {
        showError('reset-error', 'Please fill in both password fields.');
        return false;
      }
      if (pwd.length < 4) {
        showError('reset-error', 'Password must be at least 4 characters.');
        return false;
      }
      if (pwd !== confirm) {
        showError('reset-error', 'Passwords do not match.');
        return false;
      }
      const state = StudyStore.getState();
      const targetEmail = state.session.pendingResetEmail || 'student@studyspark.edu';
      const user = state.users.find((u) => u.email.toLowerCase() === targetEmail.toLowerCase());
      if (user) user.password = pwd;
      StudyStore.saveState();
      App.toast('Password updated! Please sign in.');
      App.navigate('login');
      return false;
    },

    confirmLogout() {
      const state = StudyStore.getState();
      state.session.isLoggedIn = false;
      StudyStore.saveState();
      App.toast('Signed out successfully.');
      App.render();
    },
  };

  global.ScreenAuth = { render: renderAuthScreens };
  global.AuthHandlers = AuthHandlers;
})(window);
