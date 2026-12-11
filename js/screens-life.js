(function (global) {
  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function showErr(id, msg) {
    const el = document.getElementById(id);
    if (el) { el.textContent = msg; el.classList.remove('hidden'); }
  }

  function clearErr(id) {
    const el = document.getElementById(id);
    if (el) { el.textContent = ''; el.classList.add('hidden'); }
  }

  const lifeState = {
    notifFilter: 'all',
    faqQuery: '',
    libraryFilter: 'All',
  };

  function renderLifeScreens(screenId) {
    const state = StudyStore.getState();
    const user = StudyStore.getCurrentUser();
    const today = StudyStore.isoDateOffset(0);

    switch (screenId) {
      case 'weekly-planner': {
        const days = Object.keys(state.weeklyPlan);
        return `
          <section data-screen="weekly-planner">
            <div class="page-header">
              <div>
                <h1 class="page-title">Weekly Planner</h1>
                <p class="page-desc">Map out key priorities for all 7 days</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('daily-planner')">Daily Planner</button>
            </div>
            <div class="card mb-4">
              <form novalidate onsubmit="return LifeHandlers.addWeeklyItem(event)">
                <div id="weekly-error" class="error hidden" role="alert"></div>
                <div class="flex-row flex-wrap">
                  <select id="weekly-day-select" class="select-field" style="width:160px;">
                    ${days.map((d) => `<option value="${d}">${d}</option>`).join('')}
                  </select>
                  <input type="text" id="weekly-item-input" class="input-field" style="flex:1;min-width:200px;" placeholder="Add weekly focus goal..." />
                  <button type="submit" class="btn btn-primary">Add to Week</button>
                </div>
              </form>
            </div>
            <div class="grid-3">
              ${days.map((d) => `
                <div class="card">
                  <h2 style="margin:0 0 0.65rem;font-size:1rem;">${d}</h2>
                  <ul class="item-list">
                    ${state.weeklyPlan[d].map((item, idx) => `
                      <li class="list-row" style="padding:0.55rem 0.75rem;">
                        <span class="text-sm">${esc(item)}</span>
                        <button type="button" class="btn btn-ghost btn-sm" onclick="LifeHandlers.removeWeeklyItem('${d}', ${idx})">✕</button>
                      </li>
                    `).join('') || '<li class="text-xs text-muted">Open day</li>'}
                  </ul>
                </div>
              `).join('')}
            </div>
          </section>
        `;
      }

      case 'daily-planner':
        return `
          <section data-screen="daily-planner">
            <div class="page-header">
              <div>
                <h1 class="page-title">Daily Time-Blocking Planner</h1>
                <p class="page-desc">Structure today hour by hour</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('weekly-planner')">Weekly View</button>
            </div>
            <div class="card mb-4">
              <form novalidate onsubmit="return LifeHandlers.addDailyBlock(event)">
                <div id="daily-error" class="error hidden" role="alert"></div>
                <div class="flex-row flex-wrap">
                  <input type="time" id="daily-time-input" class="input-field" style="width:140px;" value="15:00" />
                  <input type="text" id="daily-title-input" class="input-field" style="flex:1;min-width:220px;" placeholder="Time block activity..." />
                  <button type="submit" class="btn btn-primary">Add Block</button>
                </div>
              </form>
            </div>
            <ul class="item-list">
              ${state.dailyBlocks.slice().sort((a, b) => a.time.localeCompare(b.time)).map((b) => `
                <li class="list-row ${b.done ? 'completed' : ''}">
                  <label class="flex-row" style="cursor:pointer;flex:1;">
                    <input type="checkbox" ${b.done ? 'checked' : ''} onchange="LifeHandlers.toggleDailyBlock('${b.id}')" />
                    <span class="pill font-mono">${esc(b.time)}</span>
                    <span class="item-title" style="font-weight:600;">${esc(b.title)}</span>
                  </label>
                  <button type="button" class="btn btn-danger btn-sm" onclick="LifeHandlers.deleteDailyBlock('${b.id}')">Remove</button>
                </li>
              `).join('')}
            </ul>
          </section>
        `;

      case 'exam-planner':
        return `
          <section data-screen="exam-planner">
            <div class="page-header">
              <div>
                <h1 class="page-title">Exam Planner</h1>
                <p class="page-desc">Countdown timers, rooms, and syllabus readiness</p>
              </div>
            </div>
            <div class="card mb-4">
              <h2 style="margin:0 0 0.75rem;font-size:1rem;">Add Upcoming Exam</h2>
              <form novalidate onsubmit="return LifeHandlers.addExam(event)">
                <div id="exam-error" class="error hidden" role="alert"></div>
                <div class="grid-3">
                  <input type="text" id="exam-subject" class="input-field" placeholder="Subject (e.g. Calculus II)" />
                  <input type="text" id="exam-title" class="input-field" placeholder="Exam Title (e.g. Final Exam)" />
                  <input type="date" id="exam-date" class="input-field" value="${StudyStore.isoDateOffset(7)}" />
                </div>
                <div class="grid-2 mt-3">
                  <input type="text" id="exam-room" class="input-field" placeholder="Room / Hall" />
                  <input type="text" id="exam-syllabus" class="input-field" placeholder="Key syllabus topics" />
                </div>
                <button type="submit" class="btn btn-primary mt-3">Schedule Exam</button>
              </form>
            </div>
            <div class="grid-2">
              ${state.exams.map((ex) => {
                const diffDays = Math.max(0, Math.ceil((new Date(ex.date) - new Date(today)) / 86400000));
                return `
                  <div class="card">
                    <div class="flex-between mb-2">
                      <span class="pill pill-danger">${diffDays} days left</span>
                      <span class="text-xs text-muted">${esc(ex.date)} • ${esc(ex.room)}</span>
                    </div>
                    <h2 style="margin:0.3rem 0;font-size:1.1rem;">${esc(ex.subject)} — ${esc(ex.title)}</h2>
                    <p class="text-xs text-muted mb-3">Syllabus: ${esc(ex.syllabus)}</p>
                    <div class="flex-between text-xs mb-2"><span>Readiness</span><strong>${ex.readiness}%</strong></div>
                    <div class="progress-track mb-3"><div class="progress-fill" style="width:${ex.readiness}%"></div></div>
                    <div class="flex-row">
                      <button type="button" class="btn btn-primary btn-sm" onclick="LifeHandlers.boostExamReadiness('${ex.id}')">+10% Prep</button>
                      <button type="button" class="btn btn-danger btn-sm" onclick="LifeHandlers.deleteExam('${ex.id}')">Remove</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        `;

      case 'attendance':
        return `
          <section data-screen="attendance">
            <div class="page-header">
              <div>
                <h1 class="page-title">Attendance Tracker</h1>
                <p class="page-desc">Stay safely above the 75% minimum threshold</p>
              </div>
            </div>
            <div class="card mb-4">
              <form novalidate onsubmit="return LifeHandlers.addAttendanceSubject(event)">
                <div id="attendance-error" class="error hidden" role="alert"></div>
                <div class="flex-row flex-wrap">
                  <input type="text" id="att-subject-input" class="input-field" style="flex:1;min-width:200px;" placeholder="Add subject to track attendance..." />
                  <button type="submit" class="btn btn-primary">Add Subject</button>
                </div>
              </form>
            </div>
            <div class="grid-3">
              ${state.attendance.map((a) => {
                const pct = a.total ? Math.round((a.attended / a.total) * 100) : 100;
                const safe = pct >= 75;
                return `
                  <div class="card">
                    <div class="flex-between mb-2">
                      <strong>${esc(a.subject)}</strong>
                      <span class="pill ${safe ? 'pill-success' : 'pill-danger'}">${pct}%</span>
                    </div>
                    <p class="text-sm text-muted">${a.attended} / ${a.total} classes attended</p>
                    <div class="progress-track mb-3"><div class="progress-fill" style="width:${pct}%"></div></div>
                    <div class="flex-row">
                      <button type="button" class="btn btn-success btn-sm" onclick="LifeHandlers.recordAttendance('${a.id}', true)">+ Present</button>
                      <button type="button" class="btn btn-danger btn-sm" onclick="LifeHandlers.recordAttendance('${a.id}', false)">+ Absent</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        `;

      case 'expenses': {
        const spent = state.expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
        const remaining = Math.max(0, state.budgetLimit - spent);
        return `
          <section data-screen="expenses">
            <div class="page-header">
              <div>
                <h1 class="page-title">Student Expenses & Budget</h1>
                <p class="page-desc">Track textbooks, meals, transit, and monthly budget</p>
              </div>
            </div>
            <div class="grid-3 mb-4">
              <div class="card"><div class="text-xs text-muted">Monthly Budget</div><div style="font-size:1.6rem;font-weight:800;">$${state.budgetLimit.toFixed(2)}</div></div>
              <div class="card"><div class="text-xs text-muted">Total Spent</div><div style="font-size:1.6rem;font-weight:800;" class="text-danger">$${spent.toFixed(2)}</div></div>
              <div class="card"><div class="text-xs text-muted">Remaining</div><div style="font-size:1.6rem;font-weight:800;" class="text-success">$${remaining.toFixed(2)}</div></div>
            </div>
            <div class="card mb-4">
              <form novalidate onsubmit="return LifeHandlers.addExpense(event)">
                <div id="expense-error" class="error hidden" role="alert"></div>
                <div class="flex-row flex-wrap">
                  <input type="text" id="exp-title" class="input-field" style="flex:1;min-width:180px;" placeholder="Expense item (e.g. Lab Notebook)" />
                  <input type="number" id="exp-amount" class="input-field" style="width:130px;" step="0.01" min="0.01" placeholder="Amount $" />
                  <select id="exp-category" class="select-field" style="width:150px;">
                    <option value="Books">Books</option>
                    <option value="Food">Food</option>
                    <option value="Transport">Transport</option>
                    <option value="Supplies">Supplies</option>
                  </select>
                  <button type="submit" class="btn btn-primary">Add Expense</button>
                </div>
              </form>
            </div>
            <ul class="item-list">
              ${state.expenses.map((ex) => `
                <li class="list-row">
                  <div>
                    <strong>${esc(ex.title)}</strong>
                    <div class="text-xs text-muted">${esc(ex.category)} • ${esc(ex.date)}</div>
                  </div>
                  <div class="flex-row">
                    <strong>$${Number(ex.amount).toFixed(2)}</strong>
                    <button type="button" class="btn btn-danger btn-sm" onclick="LifeHandlers.deleteExpense('${ex.id}')">Delete</button>
                  </div>
                </li>
              `).join('')}
            </ul>
          </section>
        `;
      }

      case 'library': {
        const items = lifeState.libraryFilter === 'All'
          ? state.library
          : state.library.filter((r) => r.status === lifeState.libraryFilter);
        return `
          <section data-screen="library">
            <div class="page-header">
              <div>
                <h1 class="page-title">Digital Study Library</h1>
                <p class="page-desc">Books, research PDFs, and lecture video bookmarks</p>
              </div>
              <div class="flex-row">
                ${['All', 'To Read', 'Reading', 'Completed'].map((st) => `
                  <button type="button" class="btn btn-sm ${lifeState.libraryFilter === st ? 'btn-primary' : 'btn-secondary'}" onclick="LifeHandlers.setLibraryFilter('${st}')">${st}</button>
                `).join('')}
              </div>
            </div>
            <div class="card mb-4">
              <form novalidate onsubmit="return LifeHandlers.addLibraryResource(event)">
                <div id="library-error" class="error hidden" role="alert"></div>
                <div class="flex-row flex-wrap">
                  <input type="text" id="lib-title" class="input-field" style="flex:1;min-width:180px;" placeholder="Resource title..." />
                  <input type="text" id="lib-author" class="input-field" style="flex:1;min-width:150px;" placeholder="Author / Source..." />
                  <select id="lib-type" class="select-field" style="width:120px;">
                    <option value="Book">Book</option>
                    <option value="PDF">PDF</option>
                    <option value="Video">Video</option>
                    <option value="Article">Article</option>
                  </select>
                  <button type="submit" class="btn btn-primary">Add Resource</button>
                </div>
              </form>
            </div>
            <ul class="item-list">
              ${items.map((r) => `
                <li class="list-row">
                  <div>
                    <strong>${esc(r.title)}</strong>
                    <div class="text-xs text-muted">${esc(r.author)} • ${esc(r.type)}</div>
                  </div>
                  <div class="flex-row">
                    <span class="pill pill-accent">${esc(r.status)}</span>
                    <button type="button" class="btn btn-secondary btn-sm" onclick="LifeHandlers.cycleLibraryStatus('${r.id}')">Next Status</button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="LifeHandlers.deleteLibraryItem('${r.id}')">Remove</button>
                  </div>
                </li>
              `).join('')}
            </ul>
          </section>
        `;
      }

      case 'profile':
        return `
          <section data-screen="profile">
            <div class="page-header">
              <div>
                <h1 class="page-title">Student Profile</h1>
                <p class="page-desc">Your academic identity and achievements</p>
              </div>
              <div class="flex-row">
                <button type="button" class="btn btn-primary" onclick="App.navigate('edit-profile')">Edit Profile</button>
                <button type="button" class="btn btn-danger" onclick="App.navigate('logout')">Logout</button>
              </div>
            </div>
            <div class="card mb-4">
              <div class="flex-row flex-wrap">
                <div style="width:68px;height:68px;border-radius:999px;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.5rem;font-weight:800;">
                  ${esc(App.getInitials(user.name))}
                </div>
                <div>
                  <h2 style="margin:0;">${esc(user.name)}</h2>
                  <div class="text-sm text-muted">${esc(user.email)}</div>
                  <div class="flex-row mt-2">
                    <span class="pill pill-accent">${esc(user.major)}</span>
                    <span class="pill">${esc(user.semester)}</span>
                    <span class="pill pill-success">${user.xp || 0} XP</span>
                  </div>
                </div>
              </div>
              <p class="mt-4 text-secondary">${esc(user.bio)}</p>
            </div>
            <div class="grid-3">
              <div class="card"><div class="text-xs text-muted">University</div><strong>${esc(user.university)}</strong></div>
              <div class="card"><div class="text-xs text-muted">Daily Goal</div><strong>${user.dailyGoalHours} hrs / day</strong></div>
              <div class="card"><div class="text-xs text-muted">Current Streak</div><strong>🔥 ${state.streak.current} Days</strong></div>
            </div>
          </section>
        `;

      case 'edit-profile':
        return `
          <section data-screen="edit-profile">
            <div class="page-header">
              <div>
                <h1 class="page-title">Edit Profile</h1>
                <p class="page-desc">Update your student information</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('profile')">← Profile</button>
            </div>
            <div class="card" style="max-width:640px;">
              <form novalidate onsubmit="return LifeHandlers.handleEditProfile(event)">
                <div id="edit-profile-error" class="error hidden" role="alert"></div>
                <div class="grid-2">
                  <div class="form-group">
                    <label class="form-label" for="prof-name">Full Name</label>
                    <input type="text" id="prof-name" class="input-field" value="${esc(user.name)}" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="prof-email">Email</label>
                    <input type="email" id="prof-email" class="input-field" value="${esc(user.email)}" />
                  </div>
                </div>
                <div class="grid-3">
                  <div class="form-group">
                    <label class="form-label" for="prof-uni">University</label>
                    <input type="text" id="prof-uni" class="input-field" value="${esc(user.university)}" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="prof-major">Major</label>
                    <input type="text" id="prof-major" class="input-field" value="${esc(user.major)}" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="prof-goal">Daily Goal (hrs)</label>
                    <input type="number" id="prof-goal" class="input-field" value="${user.dailyGoalHours}" min="1" max="16" />
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="prof-bio">Bio</label>
                  <textarea id="prof-bio" class="textarea-field">${esc(user.bio)}</textarea>
                </div>
                <button type="submit" id="save-btn" class="btn btn-primary">Save Profile</button>
              </form>
            </div>
          </section>
        `;

      case 'settings':
        return `
          <section data-screen="settings">
            <div class="page-header">
              <div>
                <h1 class="page-title">Settings</h1>
                <p class="page-desc">Customize Pomodoro durations, alerts, and local data</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('theme-settings')">🎨 Appearance & Theme</button>
            </div>
            <div class="card mb-4" style="max-width:680px;">
              <form novalidate onsubmit="return LifeHandlers.saveSettings(event)">
                <div id="settings-error" class="error hidden" role="alert"></div>
                <div class="grid-3">
                  <div class="form-group">
                    <label class="form-label" for="set-focus">Focus (min)</label>
                    <input type="number" id="set-focus" class="input-field" value="${state.settings.focusMinutes}" min="1" max="120" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="set-short">Short Break (min)</label>
                    <input type="number" id="set-short" class="input-field" value="${state.settings.shortBreakMinutes}" min="1" max="60" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="set-long">Long Break (min)</label>
                    <input type="number" id="set-long" class="input-field" value="${state.settings.longBreakMinutes}" min="1" max="60" />
                  </div>
                </div>
                <label class="flex-row mb-2" style="cursor:pointer;">
                  <input type="checkbox" id="set-sound" ${state.settings.soundEnabled ? 'checked' : ''} />
                  <span>Enable timer completion sound cues</span>
                </label>
                <label class="flex-row mb-4" style="cursor:pointer;">
                  <input type="checkbox" id="set-notifs" ${state.settings.notificationsEnabled ? 'checked' : ''} />
                  <span>Enable study reminders & streak notifications</span>
                </label>
                <div class="flex-row flex-wrap">
                  <button type="submit" class="btn btn-primary">Save Preferences</button>
                  <button type="button" class="btn btn-secondary" onclick="LifeHandlers.exportJson()">Export Data JSON</button>
                  <button type="button" class="btn btn-danger" onclick="LifeHandlers.resetDemo()">Reset Demo Data</button>
                </div>
              </form>
            </div>
          </section>
        `;

      case 'theme-settings':
        return `
          <section data-screen="theme-settings">
            <div class="page-header">
              <div>
                <h1 class="page-title">Dark / Light Theme</h1>
                <p class="page-desc">Switch modes and accent palettes with instant live preview</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('settings')">← Settings</button>
            </div>
            <div class="grid-2 mb-4">
              <div class="card" style="border-width:2px;border-color:${state.settings.theme === 'light' ? 'var(--accent)' : 'var(--border-color)'};">
                <h3>☀️ Light Mode</h3>
                <p class="text-sm text-muted">High-clarity bright workspace for daytime study.</p>
                <button type="button" id="choose-light-btn" class="btn ${state.settings.theme === 'light' ? 'btn-primary' : 'btn-secondary'}" onclick="App.setTheme('light')">Activate Light Mode</button>
              </div>
              <div class="card" style="border-width:2px;border-color:${state.settings.theme === 'dark' ? 'var(--accent)' : 'var(--border-color)'};">
                <h3>🌙 Dark Mode</h3>
                <p class="text-sm text-muted">Low-glare midnight palette for late-night sessions.</p>
                <button type="button" id="choose-dark-btn" class="btn ${state.settings.theme === 'dark' ? 'btn-primary' : 'btn-secondary'}" onclick="App.setTheme('dark')">Activate Dark Mode</button>
              </div>
            </div>
            <div class="card">
              <h2 style="margin:0 0 0.75rem;font-size:1.05rem;">Accent Color</h2>
              <div class="flex-row flex-wrap">
                ${['indigo', 'emerald', 'violet', 'amber', 'rose'].map((acc) => `
                  <button type="button" class="btn ${state.settings.accent === acc ? 'btn-primary' : 'btn-secondary'}" onclick="App.setAccent('${acc}')">${acc.toUpperCase()}</button>
                `).join('')}
              </div>
            </div>
          </section>
        `;

      case 'stats': {
        const doneCount = state.tasks.filter((t) => t.completed).length;
        const totalTasks = state.tasks.length || 1;
        const completionRate = Math.round((doneCount / totalTasks) * 100);
        const totalFocusMins = state.sessions.reduce((s, x) => s + Number(x.minutes || 0), 0);
        const avgQuiz = state.quizzes.length ? Math.round(state.quizzes.reduce((s, q) => s + q.bestScore, 0) / state.quizzes.length) : 0;
        const weeklyBars = [
          { day: 'Mon', hrs: 2.5 }, { day: 'Tue', hrs: 3.2 }, { day: 'Wed', hrs: 1.8 },
          { day: 'Thu', hrs: 4.0 }, { day: 'Fri', hrs: 3.5 }, { day: 'Sat', hrs: 2.0 }, { day: 'Sun', hrs: 1.5 },
        ];
        return `
          <section data-screen="stats">
            <div class="page-header">
              <div>
                <h1 class="page-title">Productivity Analytics</h1>
                <p class="page-desc">Measure study consistency, task velocity, and quiz scores</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('streak')">View Streak</button>
            </div>
            <div class="grid-4 mb-6">
              <div class="card"><div class="text-xs text-muted">Task Completion</div><div style="font-size:1.8rem;font-weight:800;">${completionRate}%</div></div>
              <div class="card"><div class="text-xs text-muted">Total Focus Time</div><div style="font-size:1.8rem;font-weight:800;" class="text-accent">${totalFocusMins}m</div></div>
              <div class="card"><div class="text-xs text-muted">Avg Quiz Score</div><div style="font-size:1.8rem;font-weight:800;" class="text-success">${avgQuiz}%</div></div>
              <div class="card"><div class="text-xs text-muted">Total XP Earned</div><div style="font-size:1.8rem;font-weight:800;" class="text-warning">${user.xp || 0}</div></div>
            </div>
            <div class="card">
              <h2 style="margin:0 0 1rem;font-size:1.05rem;">Weekly Study Hours Breakdown</h2>
              <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:0.75rem;align-items:end;height:180px;">
                ${weeklyBars.map((b) => `
                  <div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;">
                    <span class="text-xs text-muted mb-2">${b.hrs}h</span>
                    <div style="width:100%;max-width:44px;height:${b.hrs * 30}px;background:var(--accent);border-radius:8px 8px 0 0;"></div>
                    <strong class="text-xs mt-2">${b.day}</strong>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>
        `;
      }

      case 'streak':
        return `
          <section data-screen="streak">
            <div class="page-header">
              <div>
                <h1 class="page-title">Study Streak</h1>
                <p class="page-desc">Build daily momentum across the semester</p>
              </div>
              <button type="button" id="streak-checkin-btn" class="btn btn-primary" onclick="LifeHandlers.checkInStreak()">
                ${state.streak.checkedInToday ? '✓ Checked In Today' : '🔥 Check In Today (+50 XP)'}
              </button>
            </div>
            <div class="grid-2 mb-6">
              <div class="card text-center">
                <div style="font-size:3rem;">🔥</div>
                <div style="font-size:2.4rem;font-weight:800;">${state.streak.current} Days</div>
                <div class="text-muted text-sm">Current Active Streak</div>
              </div>
              <div class="card text-center">
                <div style="font-size:3rem;">🏅</div>
                <div style="font-size:2.4rem;font-weight:800;">${state.streak.longest} Days</div>
                <div class="text-muted text-sm">Personal Best Streak</div>
              </div>
            </div>
            <div class="card">
              <h2 style="margin:0 0 0.75rem;font-size:1.05rem;">30-Day Activity Heatmap</h2>
              <div class="heatmap-grid">
                ${state.streak.history.map((lvl, idx) => `<div class="heatmap-cell lvl-${lvl}" title="Day ${idx + 1}: Level ${lvl}"></div>`).join('')}
              </div>
            </div>
          </section>
        `;

      case 'leaderboard': {
        const all = state.leaderboard.concat([{ id: 'self', name: user.name + ' (You)', major: user.major, xp: user.xp || 0, streak: state.streak.current, isSelf: true }])
          .sort((a, b) => b.xp - a.xp);
        return `
          <section data-screen="leaderboard">
            <div class="page-header">
              <div>
                <h1 class="page-title">Study Leaderboard</h1>
                <p class="page-desc">Friendly weekly XP competition with peers</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('stats')">My Stats</button>
            </div>
            <ul class="item-list">
              ${all.map((p, idx) => `
                <li class="list-row" style="${p.isSelf ? 'border-color:var(--accent);background:var(--accent-soft);' : ''}">
                  <div class="flex-row">
                    <span class="pill ${idx === 0 ? 'pill-warning' : 'pill-accent'}">#${idx + 1}</span>
                    <div>
                      <strong>${esc(p.name)}</strong>
                      <div class="text-xs text-muted">${esc(p.major)} • 🔥 ${p.streak}d streak</div>
                    </div>
                  </div>
                  <div class="flex-row">
                    <strong>${p.xp} XP</strong>
                    ${!p.isSelf ? `<button type="button" class="btn btn-secondary btn-sm" onclick="LifeHandlers.cheerPeer('${p.id}')">${p.cheered ? '👏 Cheered' : '👏 Cheer'}</button>` : ''}
                  </div>
                </li>
              `).join('')}
            </ul>
          </section>
        `;
      }

      case 'notifications': {
        const list = lifeState.notifFilter === 'unread'
          ? state.notifications.filter((n) => !n.read)
          : state.notifications;
        return `
          <section data-screen="notifications">
            <div class="page-header">
              <div>
                <h1 class="page-title">Notifications</h1>
                <p class="page-desc">${state.notifications.filter((n) => !n.read).length} unread alerts</p>
              </div>
              <div class="flex-row">
                <button type="button" class="btn btn-secondary btn-sm" onclick="LifeHandlers.setNotifFilter('all')">All</button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="LifeHandlers.setNotifFilter('unread')">Unread</button>
                <button type="button" class="btn btn-primary btn-sm" onclick="LifeHandlers.markAllRead()">Mark All Read</button>
              </div>
            </div>
            <ul class="item-list">
              ${list.map((n) => `
                <li class="list-row" style="${!n.read ? 'border-left:4px solid var(--accent);' : ''}">
                  <div>
                    <strong>${esc(n.title)}</strong>
                    <div class="text-sm text-secondary">${esc(n.message)}</div>
                    <div class="text-xs text-muted mt-2">${esc(n.time)}</div>
                  </div>
                  <div class="flex-row">
                    <button type="button" class="btn btn-secondary btn-sm" onclick="App.navigate('${esc(n.screen)}')">Open</button>
                    <button type="button" class="btn btn-ghost btn-sm" onclick="LifeHandlers.toggleNotifRead('${n.id}')">${n.read ? 'Unread' : 'Read'}</button>
                  </div>
                </li>
              `).join('') || '<li class="card text-center text-muted">No notifications to display.</li>'}
            </ul>
          </section>
        `;
      }

      case 'help':
        return `
          <section data-screen="help">
            <div class="page-header">
              <div>
                <h1 class="page-title">Help & Support</h1>
                <p class="page-desc">Frequently asked questions and support request form</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('about')">About StudySpark</button>
            </div>
            <div class="grid-2">
              <div class="card">
                <h2 style="margin:0 0 0.75rem;font-size:1.05rem;">FAQs</h2>
                <div class="card-subtle mb-3">
                  <strong>Where is my data stored?</strong>
                  <p class="text-sm text-muted mb-0 mt-2">All tasks, notes, flashcards, and settings are stored locally in browser LocalStorage.</p>
                </div>
                <div class="card-subtle mb-3">
                  <strong>How does the 75% attendance alert work?</strong>
                  <p class="text-sm text-muted mb-0 mt-2">Subjects below 75% display a red badge so you know which classes to prioritize.</p>
                </div>
                <div class="card-subtle">
                  <strong>Can I export my study data?</strong>
                  <p class="text-sm text-muted mb-0 mt-2">Yes! Open Settings and click "Export Data JSON" anytime.</p>
                </div>
              </div>
              <div class="card">
                <h2 style="margin:0 0 0.75rem;font-size:1.05rem;">Send Feedback / Support Ticket</h2>
                <form novalidate onsubmit="return LifeHandlers.submitSupport(event)">
                  <div id="help-error" class="error hidden" role="alert"></div>
                  <div class="form-group">
                    <label class="form-label" for="help-subject">Topic / Subject</label>
                    <input type="text" id="help-subject" class="input-field" placeholder="How can we help?" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="help-message">Message</label>
                    <textarea id="help-message" class="textarea-field" placeholder="Describe your question or suggestion..."></textarea>
                  </div>
                  <button type="submit" class="btn btn-primary">Send Message</button>
                </form>
              </div>
            </div>
          </section>
        `;

      case 'about':
        return `
          <section data-screen="about">
            <div class="page-header">
              <div>
                <h1 class="page-title">About StudySpark</h1>
                <p class="page-desc">Smart Student Productivity Application • Version 2.4.0</p>
              </div>
              <button type="button" class="btn btn-primary" onclick="App.toggleAllScreensModal(true)">Explore All 62 Screens</button>
            </div>
            <div class="card mb-4">
              <h2 style="margin-top:0;">Built for Modern Students</h2>
              <p class="text-secondary">StudySpark combines task management, Pomodoro deep focus, lecture notes, weekly timetables, spaced-repetition flashcards, quizzes, attendance tracking, and budget planning in one fast local-first web application.</p>
              <div class="flex-row flex-wrap mt-3">
                <span class="pill pill-accent">HTML5 + CSS3</span>
                <span class="pill pill-accent">Tailwind CSS</span>
                <span class="pill pill-accent">Vanilla JavaScript</span>
                <span class="pill pill-success">LocalStorage Sync</span>
                <span class="pill pill-warning">62 Responsive Screens</span>
              </div>
            </div>
          </section>
        `;

      default:
        return '';
    }
  }

  const LifeHandlers = {
    addWeeklyItem(e) {
      e.preventDefault();
      clearErr('weekly-error');
      const day = document.getElementById('weekly-day-select')?.value || 'Monday';
      const item = (document.getElementById('weekly-item-input')?.value || '').trim();
      if (!item) { showErr('weekly-error', 'Please enter a weekly goal item.'); return false; }
      const state = StudyStore.getState();
      state.weeklyPlan[day].push(item);
      StudyStore.saveState();
      App.render();
      return false;
    },
    removeWeeklyItem(day, idx) {
      const state = StudyStore.getState();
      state.weeklyPlan[day].splice(idx, 1);
      StudyStore.saveState();
      App.render();
    },
    addDailyBlock(e) {
      e.preventDefault();
      clearErr('daily-error');
      const time = document.getElementById('daily-time-input')?.value || '';
      const title = (document.getElementById('daily-title-input')?.value || '').trim();
      if (!time || !title) { showErr('daily-error', 'Time and activity title are required.'); return false; }
      const state = StudyStore.getState();
      state.dailyBlocks.push({ id: StudyStore.uid('db'), time, title, done: false });
      StudyStore.saveState();
      App.render();
      return false;
    },
    toggleDailyBlock(id) {
      const state = StudyStore.getState();
      const b = state.dailyBlocks.find((x) => x.id === id);
      if (b) { b.done = !b.done; StudyStore.saveState(); App.render(); }
    },
    deleteDailyBlock(id) {
      const state = StudyStore.getState();
      state.dailyBlocks = state.dailyBlocks.filter((x) => x.id !== id);
      StudyStore.saveState();
      App.render();
    },
    addExam(e) {
      e.preventDefault();
      clearErr('exam-error');
      const subject = (document.getElementById('exam-subject')?.value || '').trim();
      const title = (document.getElementById('exam-title')?.value || '').trim();
      const date = document.getElementById('exam-date')?.value || '';
      const room = (document.getElementById('exam-room')?.value || '').trim();
      const syllabus = (document.getElementById('exam-syllabus')?.value || '').trim();
      if (!subject || !title || !date) { showErr('exam-error', 'Subject, exam title, and date are required.'); return false; }
      const state = StudyStore.getState();
      state.exams.push({ id: StudyStore.uid('ex'), subject, title, date, room: room || 'TBD', syllabus: syllabus || 'Full course', readiness: 50, prepared: false });
      StudyStore.saveState();
      App.toast('Exam scheduled!');
      App.render();
      return false;
    },
    boostExamReadiness(id) {
      const state = StudyStore.getState();
      const ex = state.exams.find((x) => x.id === id);
      if (ex) { ex.readiness = Math.min(100, ex.readiness + 10); StudyStore.saveState(); App.render(); }
    },
    deleteExam(id) {
      const state = StudyStore.getState();
      state.exams = state.exams.filter((x) => x.id !== id);
      StudyStore.saveState();
      App.render();
    },
    addAttendanceSubject(e) {
      e.preventDefault();
      clearErr('attendance-error');
      const subject = (document.getElementById('att-subject-input')?.value || '').trim();
      if (!subject) { showErr('attendance-error', 'Please enter a subject name.'); return false; }
      const state = StudyStore.getState();
      state.attendance.push({ id: StudyStore.uid('att'), subject, attended: 1, total: 1 });
      StudyStore.saveState();
      App.render();
      return false;
    },
    recordAttendance(id, present) {
      const state = StudyStore.getState();
      const a = state.attendance.find((x) => x.id === id);
      if (a) {
        a.total += 1;
        if (present) a.attended += 1;
        StudyStore.saveState();
        App.render();
      }
    },
    addExpense(e) {
      e.preventDefault();
      clearErr('expense-error');
      const title = (document.getElementById('exp-title')?.value || '').trim();
      const amount = Number(document.getElementById('exp-amount')?.value || 0);
      const category = document.getElementById('exp-category')?.value || 'Supplies';
      if (!title || amount <= 0) { showErr('expense-error', 'Expense title and positive amount are required.'); return false; }
      const state = StudyStore.getState();
      state.expenses.unshift({ id: StudyStore.uid('exp'), title, amount, category, date: StudyStore.isoDateOffset(0) });
      StudyStore.saveState();
      App.render();
      return false;
    },
    deleteExpense(id) {
      const state = StudyStore.getState();
      state.expenses = state.expenses.filter((x) => x.id !== id);
      StudyStore.saveState();
      App.render();
    },
    setLibraryFilter(st) { lifeState.libraryFilter = st; App.render(); },
    addLibraryResource(e) {
      e.preventDefault();
      clearErr('library-error');
      const title = (document.getElementById('lib-title')?.value || '').trim();
      const author = (document.getElementById('lib-author')?.value || '').trim();
      const type = document.getElementById('lib-type')?.value || 'Book';
      if (!title || !author) { showErr('library-error', 'Resource title and author/source are required.'); return false; }
      const state = StudyStore.getState();
      state.library.unshift({ id: StudyStore.uid('lib'), title, author, type, status: 'To Read', link: '#' });
      StudyStore.saveState();
      App.render();
      return false;
    },
    cycleLibraryStatus(id) {
      const order = ['To Read', 'Reading', 'Completed'];
      const state = StudyStore.getState();
      const r = state.library.find((x) => x.id === id);
      if (r) {
        r.status = order[(order.indexOf(r.status) + 1) % order.length];
        StudyStore.saveState();
        App.render();
      }
    },
    deleteLibraryItem(id) {
      const state = StudyStore.getState();
      state.library = state.library.filter((x) => x.id !== id);
      StudyStore.saveState();
      App.render();
    },
    handleEditProfile(e) {
      e.preventDefault();
      clearErr('edit-profile-error');
      const name = (document.getElementById('prof-name')?.value || '').trim();
      const email = (document.getElementById('prof-email')?.value || '').trim();
      const university = (document.getElementById('prof-uni')?.value || '').trim();
      const major = (document.getElementById('prof-major')?.value || '').trim();
      const dailyGoalHours = Number(document.getElementById('prof-goal')?.value || 0);
      const bio = (document.getElementById('prof-bio')?.value || '').trim();
      if (!name || !email || !major || dailyGoalHours <= 0) {
        showErr('edit-profile-error', 'Name, email, major, and daily goal hours are required.');
        return false;
      }
      const user = StudyStore.getCurrentUser();
      const state = StudyStore.getState();
      Object.assign(user, { name, email, university, major, dailyGoalHours, bio });
      state.session.currentUserEmail = email;
      StudyStore.saveState();
      App.toast('Profile updated!');
      App.navigate('profile');
      return false;
    },
    saveSettings(e) {
      e.preventDefault();
      clearErr('settings-error');
      const focusMinutes = Number(document.getElementById('set-focus')?.value || 0);
      const shortBreakMinutes = Number(document.getElementById('set-short')?.value || 0);
      const longBreakMinutes = Number(document.getElementById('set-long')?.value || 0);
      if (focusMinutes <= 0 || shortBreakMinutes <= 0 || longBreakMinutes <= 0) {
        showErr('settings-error', 'All timer durations must be positive numbers.');
        return false;
      }
      const state = StudyStore.getState();
      state.settings.focusMinutes = focusMinutes;
      state.settings.shortBreakMinutes = shortBreakMinutes;
      state.settings.longBreakMinutes = longBreakMinutes;
      state.settings.soundEnabled = Boolean(document.getElementById('set-sound')?.checked);
      state.settings.notificationsEnabled = Boolean(document.getElementById('set-notifs')?.checked);
      StudyStore.saveState();
      App.setTimerMode('Focus', focusMinutes);
      App.toast('Settings saved!');
      return false;
    },
    exportJson() {
      const data = JSON.stringify(StudyStore.getState(), null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'studyspark-backup.json';
      a.click();
      URL.revokeObjectURL(url);
      App.toast('Backup downloaded!');
    },
    resetDemo() {
      StudyStore.resetDemoData();
      App.toast('Demo data restored!');
      App.render();
    },
    checkInStreak() {
      const state = StudyStore.getState();
      if (!state.streak.checkedInToday) {
        state.streak.checkedInToday = true;
        state.streak.current += 1;
        state.streak.longest = Math.max(state.streak.longest, state.streak.current);
        state.streak.history.shift();
        state.streak.history.push(3);
        const user = StudyStore.getCurrentUser();
        user.xp = (user.xp || 0) + 50;
        StudyStore.saveState();
        App.toast('Streak checked in! +50 XP');
        App.render();
      }
    },
    cheerPeer(id) {
      const state = StudyStore.getState();
      const peer = state.leaderboard.find((p) => p.id === id);
      if (peer && !peer.cheered) {
        peer.cheered = true;
        peer.xp += 10;
        StudyStore.saveState();
        App.toast('Cheered ' + peer.name + '!');
        App.render();
      }
    },
    setNotifFilter(f) { lifeState.notifFilter = f; App.render(); },
    markAllRead() {
      const state = StudyStore.getState();
      state.notifications.forEach((n) => { n.read = true; });
      StudyStore.saveState();
      App.render();
    },
    toggleNotifRead(id) {
      const state = StudyStore.getState();
      const n = state.notifications.find((x) => x.id === id);
      if (n) { n.read = !n.read; StudyStore.saveState(); App.render(); }
    },
    submitSupport(e) {
      e.preventDefault();
      clearErr('help-error');
      const subject = (document.getElementById('help-subject')?.value || '').trim();
      const message = (document.getElementById('help-message')?.value || '').trim();
      if (!subject || !message) {
        showErr('help-error', 'Please enter both a subject and a message.');
        return false;
      }
      App.toast('Support message received! Ticket #' + Math.floor(1000 + Math.random() * 9000));
      document.getElementById('help-subject').value = '';
      document.getElementById('help-message').value = '';
      return false;
    },
  };

  global.ScreenLife = { render: renderLifeScreens };
  global.LifeHandlers = LifeHandlers;
})(window);
