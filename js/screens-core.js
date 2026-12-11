(function (global) {
  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function showErr(id, msg) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = msg;
      el.classList.remove('hidden');
    }
  }

  function clearErr(id) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = '';
      el.classList.add('hidden');
    }
  }

  const uiState = {
    taskFilter: 'all',
    taskSearch: '',
    selectedTaskId: null,
    selectedNoteId: null,
    noteSearchQuery: '',
    calendarDate: new Date(),
    selectedCalDay: StudyStore.isoDateOffset(0),
    waterCups: 4,
    ambientSound: 'Lo-Fi Beats',
  };

  function getOverdueTasks(tasks) {
    const today = StudyStore.isoDateOffset(0);
    return tasks.filter((t) => !t.completed && t.dueDate && t.dueDate < today);
  }

  function renderCoreScreens(screenId) {
    const state = StudyStore.getState();
    const user = StudyStore.getCurrentUser();
    const today = StudyStore.isoDateOffset(0);
    const pendingTasks = state.tasks.filter((t) => !t.completed);
    const completedTasks = state.tasks.filter((t) => t.completed);
    const overdueTasks = getOverdueTasks(state.tasks);

    switch (screenId) {
      case 'dashboard': {
        const todayClasses = state.classes.filter((c) => c.day === StudyStore.todayWeekday());
        const focusMins = state.sessions.reduce((acc, s) => acc + Number(s.minutes || 0), 0);
        return `
          <section id="dashboard" data-screen="dashboard">
            <div class="page-header">
              <div>
                <h1 class="page-title">Welcome back, ${esc(user.name)} 👋</h1>
                <p class="page-desc">${new Date().toDateString()} • ${esc(user.major)} (${esc(user.semester)})</p>
              </div>
              <div class="flex-row flex-wrap">
                <button type="button" class="btn btn-primary" onclick="App.navigate('task-list')">+ Quick Task</button>
                <button type="button" class="btn btn-secondary" onclick="App.navigate('pomodoro')">⏱️ Start Focus</button>
                <button type="button" class="btn btn-secondary" onclick="App.navigate('add-note')">📝 New Note</button>
              </div>
            </div>

            <div class="grid-4 mb-6">
              <div class="card">
                <div class="text-xs text-muted">Pending Tasks</div>
                <div style="font-size:1.9rem;font-weight:800;" class="mt-2">${pendingTasks.length}</div>
                <button type="button" class="btn btn-ghost btn-sm mt-2" style="padding-left:0;" onclick="App.navigate('task-list')">View Tasks →</button>
              </div>
              <div class="card">
                <div class="text-xs text-muted">Focus Minutes</div>
                <div style="font-size:1.9rem;font-weight:800;" class="mt-2 text-accent">${focusMins}m</div>
                <button type="button" class="btn btn-ghost btn-sm mt-2" style="padding-left:0;" onclick="App.navigate('session-history')">Session History →</button>
              </div>
              <div class="card">
                <div class="text-xs text-muted">Study Streak</div>
                <div style="font-size:1.9rem;font-weight:800;" class="mt-2 text-warning">🔥 ${state.streak.current}d</div>
                <button type="button" class="btn btn-ghost btn-sm mt-2" style="padding-left:0;" onclick="App.navigate('streak')">View Streak →</button>
              </div>
              <div class="card">
                <div class="text-xs text-muted">Overdue Alerts</div>
                <div style="font-size:1.9rem;font-weight:800;" class="mt-2 text-danger">${overdueTasks.length}</div>
                <button type="button" class="btn btn-ghost btn-sm mt-2" style="padding-left:0;" onclick="App.navigate('overdue-tasks')">Resolve Now →</button>
              </div>
            </div>

            <div class="grid-2 mb-6">
              <div class="card">
                <div class="flex-between mb-3">
                  <h2 style="margin:0;font-size:1.05rem;font-weight:700;">Today's Priority Tasks</h2>
                  <button type="button" class="btn btn-ghost btn-sm" onclick="App.navigate('my-day')">My Day →</button>
                </div>
                <ul class="item-list">
                  ${pendingTasks.slice(0, 4).map((t) => `
                    <li class="list-row">
                      <label class="flex-row" style="cursor:pointer;flex:1;">
                        <input type="checkbox" ${t.completed ? 'checked' : ''} onchange="CoreHandlers.toggleTask('${t.id}')" />
                        <span class="item-title" style="font-weight:600;">${esc(t.title)}</span>
                      </label>
                      <span class="pill ${t.priority === 'High' ? 'pill-danger' : 'pill-accent'}">${esc(t.priority)}</span>
                    </li>
                  `).join('') || '<li class="text-muted text-sm">All caught up!</li>'}
                </ul>
              </div>

              <div class="card">
                <div class="flex-between mb-3">
                  <h2 style="margin:0;font-size:1.05rem;font-weight:700;">Today's Classes (${esc(StudyStore.todayWeekday())})</h2>
                  <button type="button" class="btn btn-ghost btn-sm" onclick="App.navigate('today-classes')">See All →</button>
                </div>
                <ul class="item-list">
                  ${todayClasses.map((c) => `
                    <li class="list-row">
                      <div>
                        <div style="font-weight:700;">${esc(c.subject)}</div>
                        <div class="text-xs text-muted">${esc(c.startTime)} - ${esc(c.endTime)} • ${esc(c.room)}</div>
                      </div>
                      <button type="button" class="btn btn-secondary btn-sm" onclick="App.navigate('timetable')">Timetable</button>
                    </li>
                  `).join('') || '<li class="text-muted text-sm">No classes scheduled today.</li>'}
                </ul>
              </div>
            </div>

            <div class="grid-2">
              <div class="card">
                <div class="flex-between mb-3">
                  <h2 style="margin:0;font-size:1.05rem;font-weight:700;">Active Goals</h2>
                  <button type="button" class="btn btn-ghost btn-sm" onclick="App.navigate('goals')">All Goals →</button>
                </div>
                ${state.goals.map((g) => {
                  const pct = Math.min(100, Math.round((g.current / g.target) * 100));
                  return `
                    <div class="mb-3">
                      <div class="flex-between text-sm mb-2">
                        <strong>${esc(g.title)}</strong>
                        <span>${g.current}/${g.target} ${esc(g.unit)} (${pct}%)</span>
                      </div>
                      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="card">
                <div class="flex-between mb-3">
                  <h2 style="margin:0;font-size:1.05rem;font-weight:700;">Quick Study Modules</h2>
                  <button type="button" class="btn btn-ghost btn-sm" onclick="App.toggleAllScreensModal(true)">62 Screens</button>
                </div>
                <div class="grid-2">
                  <button type="button" class="btn btn-secondary" onclick="App.navigate('flashcards')">🃏 Flashcards</button>
                  <button type="button" class="btn btn-secondary" onclick="App.navigate('quizzes')">🧠 Quizzes</button>
                  <button type="button" class="btn btn-secondary" onclick="App.navigate('exam-planner')">🎓 Exam Planner</button>
                  <button type="button" class="btn btn-secondary" onclick="App.navigate('attendance')">📋 Attendance</button>
                  <button type="button" class="btn btn-secondary" onclick="App.navigate('expenses')">💰 Expenses</button>
                  <button type="button" class="btn btn-secondary" onclick="App.navigate('stats')">📈 Analytics</button>
                </div>
              </div>
            </div>
          </section>
        `;
      }

      case 'home':
        return `
          <section data-screen="home">
            <div class="page-header">
              <div>
                <h1 class="page-title">Student Home Hub</h1>
                <p class="page-desc">Your daily motivation, shortcuts, and academic pulse</p>
              </div>
              <button type="button" class="btn btn-primary" onclick="App.navigate('my-day')">Open My Day</button>
            </div>
            <div class="card mb-6" style="background:linear-gradient(135deg,var(--accent),#7c3aed);color:#fff;">
              <div class="text-xs" style="opacity:0.85;text-transform:uppercase;letter-spacing:0.06em;">Quote of the Day</div>
              <p style="font-size:1.25rem;font-weight:700;margin:0.5rem 0;">"Success is the sum of small efforts, repeated day in and day out."</p>
              <div class="flex-row mt-3">
                <button type="button" class="btn btn-sm" style="background:rgba(255,255,255,0.2);color:#fff;" onclick="App.navigate('pomodoro')">Start 25m Sprint</button>
                <button type="button" class="btn btn-sm" style="background:rgba(255,255,255,0.2);color:#fff;" onclick="App.navigate('streak')">Check In Streak</button>
              </div>
            </div>
            <div class="grid-3 mb-6">
              <div class="card">
                <h3>✅ Tasks</h3>
                <p class="text-sm text-muted">${pendingTasks.length} pending • ${completedTasks.length} done</p>
                <button type="button" class="btn btn-secondary btn-sm mt-2" onclick="App.navigate('task-list')">Manage Tasks</button>
              </div>
              <div class="card">
                <h3>📝 Notes</h3>
                <p class="text-sm text-muted">${state.notes.length} notes saved • ${state.notes.filter((n) => n.pinned).length} pinned</p>
                <button type="button" class="btn btn-secondary btn-sm mt-2" onclick="App.navigate('notes-list')">Open Notes</button>
              </div>
              <div class="card">
                <h3>🃏 Flashcards & Quizzes</h3>
                <p class="text-sm text-muted">${state.decks.length} decks • ${state.quizzes.length} quizzes</p>
                <button type="button" class="btn btn-secondary btn-sm mt-2" onclick="App.navigate('flashcards')">Practice Now</button>
              </div>
            </div>
            <div class="card">
              <h2 style="margin:0 0 0.75rem;font-size:1.05rem;">Recent Pinned Notes</h2>
              <div class="grid-2">
                ${state.notes.filter((n) => n.pinned).map((n) => `
                  <div class="card-subtle">
                    <strong>${esc(n.title)}</strong>
                    <p class="text-sm text-muted mt-2">${esc(n.content.slice(0, 110))}...</p>
                    <button type="button" class="btn btn-ghost btn-sm" onclick="CoreHandlers.openNoteDetails('${n.id}')">Read Note →</button>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>
        `;

      case 'my-day': {
        const myDayTasks = state.tasks.filter((t) => t.myDay || t.dueDate === today);
        return `
          <section data-screen="my-day">
            <div class="page-header">
              <div>
                <h1 class="page-title">My Day</h1>
                <p class="page-desc">Focus only on what matters today (${today})</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('daily-planner')">Hourly Planner</button>
            </div>
            <div class="grid-2 mb-6">
              <div class="card">
                <h2 style="margin:0 0 0.75rem;font-size:1.05rem;">Add to My Day</h2>
                <form novalidate onsubmit="return CoreHandlers.handleMyDayAdd(event)">
                  <div id="myday-error" class="error hidden"></div>
                  <div class="flex-row">
                    <input type="text" id="myday-input" class="input-field" placeholder="What must get done today?" />
                    <button type="submit" id="myday-add-btn" class="btn btn-primary">Add</button>
                  </div>
                </form>
                <ul class="item-list mt-4">
                  ${myDayTasks.map((t) => `
                    <li class="list-row ${t.completed ? 'completed' : ''}">
                      <label class="flex-row" style="cursor:pointer;flex:1;">
                        <input type="checkbox" ${t.completed ? 'checked' : ''} onchange="CoreHandlers.toggleTask('${t.id}')" />
                        <span class="item-title">${esc(t.title)}</span>
                      </label>
                      <button type="button" class="btn btn-ghost btn-sm" onclick="CoreHandlers.openTaskDetails('${t.id}')">Details</button>
                    </li>
                  `).join('')}
                </ul>
              </div>
              <div class="card">
                <h2 style="margin:0 0 0.75rem;font-size:1.05rem;">Daily Wellness & Focus Check-In</h2>
                <p class="text-sm text-muted mb-3">Hydration tracker: <strong>${uiState.waterCups} / 8 cups</strong></p>
                <div class="progress-track mb-3"><div class="progress-fill" style="width:${Math.min(100, uiState.waterCups * 12.5)}%"></div></div>
                <div class="flex-row mb-4">
                  <button type="button" class="btn btn-secondary btn-sm" onclick="CoreHandlers.addWater(-1)">-1 Cup</button>
                  <button type="button" class="btn btn-primary btn-sm" onclick="CoreHandlers.addWater(1)">+1 Cup Water</button>
                </div>
                <div class="card-subtle">
                  <strong>Recommended Next Action</strong>
                  <p class="text-sm text-muted mt-2">Complete one 25-minute Pomodoro sprint on your top priority task.</p>
                  <button type="button" class="btn btn-primary btn-sm mt-2" onclick="App.navigate('pomodoro')">Launch Timer</button>
                </div>
              </div>
            </div>
          </section>
        `;
      }

      case 'calendar': {
        const cal = uiState.calendarDate;
        const year = cal.getFullYear();
        const month = cal.getMonth();
        const monthName = cal.toLocaleString('default', { month: 'long', year: 'numeric' });
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const selected = uiState.selectedCalDay;
        const dayTasks = state.tasks.filter((t) => t.dueDate === selected);
        const dayExams = state.exams.filter((e) => e.date === selected);

        let cells = '';
        for (let i = 0; i < firstDay; i++) cells += '<div></div>';
        for (let d = 1; d <= daysInMonth; d++) {
          const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const count = state.tasks.filter((t) => t.dueDate === iso).length + state.exams.filter((e) => e.date === iso).length;
          cells += `
            <button type="button" class="calendar-cell ${iso === selected ? 'selected' : ''} ${iso === today ? 'today' : ''}" onclick="CoreHandlers.selectCalendarDay('${iso}')">
              <strong style="font-size:0.85rem;">${d}</strong>
              ${count ? `<span class="pill pill-accent" style="font-size:0.65rem;padding:0.1rem 0.35rem;">${count}</span>` : ''}
            </button>
          `;
        }

        return `
          <section data-screen="calendar">
            <div class="page-header">
              <div>
                <h1 class="page-title">Academic Calendar</h1>
                <p class="page-desc">View tasks and exam deadlines across the month</p>
              </div>
              <div class="flex-row">
                <button type="button" class="btn btn-secondary btn-sm" onclick="CoreHandlers.shiftCalendarMonth(-1)">← Prev</button>
                <strong style="min-width:140px;text-align:center;">${esc(monthName)}</strong>
                <button type="button" class="btn btn-secondary btn-sm" onclick="CoreHandlers.shiftCalendarMonth(1)">Next →</button>
              </div>
            </div>
            <div class="card mb-4">
              <div class="calendar-grid mb-2 text-xs text-muted" style="text-align:center;font-weight:700;">
                <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
              </div>
              <div class="calendar-grid">${cells}</div>
            </div>
            <div class="card">
              <div class="flex-between mb-3">
                <h2 style="margin:0;font-size:1.05rem;">Schedule for ${esc(selected)}</h2>
                <button type="button" class="btn btn-primary btn-sm" onclick="App.navigate('add-task')">+ Add Task</button>
              </div>
              <ul class="item-list">
                ${dayTasks.map((t) => `<li class="list-row"><span>✅ ${esc(t.title)}</span><span class="pill">${esc(t.subject)}</span></li>`).join('')}
                ${dayExams.map((e) => `<li class="list-row"><span>🎓 Exam: ${esc(e.subject)} (${esc(e.title)})</span><span class="pill pill-danger">${esc(e.room)}</span></li>`).join('')}
                ${!dayTasks.length && !dayExams.length ? '<li class="text-muted text-sm">No tasks or exams on this date.</li>' : ''}
              </ul>
            </div>
          </section>
        `;
      }

      case 'task-list': {
        let filtered = state.tasks.slice();
        if (uiState.taskFilter === 'pending') filtered = filtered.filter((t) => !t.completed);
        if (uiState.taskFilter === 'completed') filtered = filtered.filter((t) => t.completed);
        if (uiState.taskFilter === 'high') filtered = filtered.filter((t) => t.priority === 'High');
        if (uiState.taskFilter === 'overdue') filtered = getOverdueTasks(filtered);
        if (uiState.taskSearch) {
          const q = uiState.taskSearch.toLowerCase();
          filtered = filtered.filter((t) => t.title.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q));
        }

        return `
          <section data-screen="task-list">
            <div class="page-header">
              <div>
                <h1 class="page-title">Task List</h1>
                <p class="page-desc">${pendingTasks.length} active • ${completedTasks.length} completed</p>
              </div>
              <div class="flex-row flex-wrap">
                <button type="button" class="btn btn-secondary btn-sm" onclick="App.navigate('completed-tasks')">Completed (${completedTasks.length})</button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="App.navigate('overdue-tasks')">Overdue (${overdueTasks.length})</button>
                <button type="button" class="btn btn-primary btn-sm" onclick="App.navigate('add-task')">+ Detailed Task</button>
              </div>
            </div>

            <div class="card mb-4">
              <form id="quick-task-form" novalidate onsubmit="return CoreHandlers.handleQuickAddTask(event)">
                <div id="task-error" class="error hidden" role="alert"></div>
                <div class="flex-row flex-wrap">
                  <input type="text" id="task-input" class="input-field" style="flex:1;min-width:220px;" placeholder="Add a new study task (e.g. Finish Calculus Worksheet)..." />
                  <select id="task-quick-priority" class="select-field" style="width:140px;">
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Low">Low</option>
                  </select>
                  <button type="submit" id="add-task-btn" class="btn btn-primary">Add Task</button>
                </div>
              </form>
            </div>

            <div class="flex-between mb-4">
              <div class="flex-row flex-wrap">
                ${['all', 'pending', 'high', 'completed', 'overdue'].map((f) => `
                  <button type="button" data-task-filter="${f}" class="btn btn-sm ${uiState.taskFilter === f ? 'btn-primary' : 'btn-secondary'}" onclick="CoreHandlers.setTaskFilter('${f}')">${f.toUpperCase()}</button>
                `).join('')}
              </div>
              <input type="text" id="task-search-input" class="input-field input-sm" style="max-width:240px;" placeholder="Filter tasks..." value="${esc(uiState.taskSearch)}" oninput="CoreHandlers.setTaskSearch(this.value)" />
            </div>

            <ul id="task-list" class="item-list">
              ${filtered.map((t) => `
                <li class="list-row ${t.completed ? 'completed' : ''}" data-task-id="${t.id}">
                  <div class="flex-row" style="flex:1;min-width:0;">
                    <input type="checkbox" ${t.completed ? 'checked' : ''} onchange="CoreHandlers.toggleTask('${t.id}')" aria-label="Toggle ${esc(t.title)}" />
                    <div style="min-width:0;">
                      <div class="item-title" style="font-weight:700;">${esc(t.title)}</div>
                      <div class="text-xs text-muted">${esc(t.subject)} • Due ${esc(t.dueDate)}</div>
                    </div>
                  </div>
                  <div class="flex-row flex-wrap">
                    <span class="pill ${t.priority === 'High' ? 'pill-danger' : t.priority === 'Low' ? 'pill-success' : 'pill-accent'}">${esc(t.priority)}</span>
                    <button type="button" class="btn btn-ghost btn-sm" onclick="CoreHandlers.openTaskDetails('${t.id}')">View</button>
                    <button type="button" class="btn btn-secondary btn-sm" onclick="CoreHandlers.openEditTask('${t.id}')">Edit</button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="CoreHandlers.deleteTask('${t.id}')">Delete</button>
                  </div>
                </li>
              `).join('') || '<li class="card text-center text-muted">No tasks match the current filter.</li>'}
            </ul>
          </section>
        `;
      }

      case 'add-task':
        return `
          <section data-screen="add-task">
            <div class="page-header">
              <div>
                <h1 class="page-title">Add New Task</h1>
                <p class="page-desc">Create a detailed task with subject, due date, and priority</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('task-list')">← Back to Tasks</button>
            </div>
            <div class="card" style="max-width:640px;">
              <form id="add-task-form" novalidate onsubmit="return CoreHandlers.handleFullAddTask(event)">
                <div id="add-task-error" class="error hidden" role="alert"></div>
                <div class="form-group">
                  <label class="form-label" for="task-input">Task Title</label>
                  <input type="text" id="task-input" class="input-field" placeholder="e.g. Solve 15 Graph Problems" />
                </div>
                <div class="grid-2">
                  <div class="form-group">
                    <label class="form-label" for="add-task-subject">Subject</label>
                    <select id="add-task-subject" class="select-field">
                      ${state.subjects.map((s) => `<option value="${esc(s.name)}">${esc(s.name)}</option>`).join('')}
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="add-task-due">Due Date</label>
                    <input type="date" id="add-task-due" class="input-field" value="${today}" />
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="add-task-priority">Priority</label>
                  <select id="add-task-priority" class="select-field">
                    <option value="High">High</option>
                    <option value="Medium" selected>Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="add-task-notes">Notes / Instructions</label>
                  <textarea id="add-task-notes" class="textarea-field" placeholder="Add helpful details..."></textarea>
                </div>
                <label class="flex-row mb-4" style="cursor:pointer;">
                  <input type="checkbox" id="add-task-myday" checked />
                  <span class="text-sm">Include in My Day</span>
                </label>
                <div class="flex-row">
                  <button type="submit" id="add-task-btn" class="btn btn-primary">Create Task</button>
                  <button type="button" class="btn btn-secondary" onclick="App.navigate('task-list')">Cancel</button>
                </div>
              </form>
            </div>
          </section>
        `;

      case 'edit-task': {
        const task = state.tasks.find((t) => t.id === uiState.selectedTaskId) || state.tasks[0];
        if (!task) return `<section class="card"><p>No task selected.</p><button class="btn btn-primary" onclick="App.navigate('task-list')">Back</button></section>`;
        uiState.selectedTaskId = task.id;
        return `
          <section data-screen="edit-task">
            <div class="page-header">
              <div>
                <h1 class="page-title">Edit Task</h1>
                <p class="page-desc">Update task details and deadline</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('task-list')">← Back</button>
            </div>
            <div class="card" style="max-width:640px;">
              <form id="edit-task-form" novalidate onsubmit="return CoreHandlers.handleEditTask(event, '${task.id}')">
                <div id="edit-task-error" class="error hidden" role="alert"></div>
                <div class="form-group">
                  <label class="form-label" for="edit-task-title">Task Title</label>
                  <input type="text" id="edit-task-title" class="input-field" value="${esc(task.title)}" />
                </div>
                <div class="grid-2">
                  <div class="form-group">
                    <label class="form-label" for="edit-task-subject">Subject</label>
                    <input type="text" id="edit-task-subject" class="input-field" value="${esc(task.subject)}" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="edit-task-due">Due Date</label>
                    <input type="date" id="edit-task-due" class="input-field" value="${esc(task.dueDate)}" />
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="edit-task-priority">Priority</label>
                  <select id="edit-task-priority" class="select-field">
                    ${['High', 'Medium', 'Low'].map((p) => `<option value="${p}" ${task.priority === p ? 'selected' : ''}>${p}</option>`).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="edit-task-notes">Notes</label>
                  <textarea id="edit-task-notes" class="textarea-field">${esc(task.notes)}</textarea>
                </div>
                <div class="flex-row">
                  <button type="submit" id="save-task-btn" class="btn btn-primary">Save Changes</button>
                  <button type="button" class="btn btn-secondary" onclick="App.navigate('task-list')">Cancel</button>
                </div>
              </form>
            </div>
          </section>
        `;
      }

      case 'task-details': {
        const task = state.tasks.find((t) => t.id === uiState.selectedTaskId) || state.tasks[0];
        if (!task) return `<section class="card"><p>No task found.</p><button class="btn btn-primary" onclick="App.navigate('task-list')">Back</button></section>`;
        uiState.selectedTaskId = task.id;
        return `
          <section data-screen="task-details">
            <div class="page-header">
              <div>
                <h1 class="page-title">${esc(task.title)}</h1>
                <p class="page-desc">${esc(task.subject)} • Due ${esc(task.dueDate)} • Priority: ${esc(task.priority)}</p>
              </div>
              <div class="flex-row">
                <button type="button" class="btn btn-secondary" onclick="CoreHandlers.openEditTask('${task.id}')">Edit</button>
                <button type="button" class="btn btn-secondary" onclick="App.navigate('task-list')">← Back</button>
              </div>
            </div>
            <div class="card mb-4">
              <div class="flex-between mb-3">
                <span class="pill ${task.completed ? 'pill-success' : 'pill-warning'}">${task.completed ? 'Completed' : 'In Progress'}</span>
                <button type="button" class="btn btn-primary btn-sm" onclick="CoreHandlers.toggleTask('${task.id}')">${task.completed ? 'Mark Incomplete' : 'Mark Complete'}</button>
              </div>
              <p class="text-secondary">${esc(task.notes || 'No extra notes provided.')}</p>
            </div>
            <div class="card">
              <h2 style="margin:0 0 0.75rem;font-size:1.05rem;">Subtasks</h2>
              <form novalidate onsubmit="return CoreHandlers.addSubtask(event, '${task.id}')" class="mb-3">
                <div id="subtask-error" class="error hidden"></div>
                <div class="flex-row">
                  <input type="text" id="subtask-input" class="input-field" placeholder="Add a subtask step..." />
                  <button type="submit" class="btn btn-primary btn-sm">Add Step</button>
                </div>
              </form>
              <ul class="item-list">
                ${(task.subtasks || []).map((st) => `
                  <li class="list-row ${st.done ? 'completed' : ''}">
                    <label class="flex-row" style="cursor:pointer;">
                      <input type="checkbox" ${st.done ? 'checked' : ''} onchange="CoreHandlers.toggleSubtask('${task.id}','${st.id}')" />
                      <span class="item-title">${esc(st.text)}</span>
                    </label>
                  </li>
                `).join('') || '<li class="text-muted text-sm">No subtasks yet.</li>'}
              </ul>
            </div>
          </section>
        `;
      }

      case 'completed-tasks':
        return `
          <section data-screen="completed-tasks">
            <div class="page-header">
              <div>
                <h1 class="page-title">Completed Tasks</h1>
                <p class="page-desc">${completedTasks.length} tasks finished</p>
              </div>
              <div class="flex-row">
                <button type="button" class="btn btn-danger btn-sm" onclick="CoreHandlers.clearCompleted()">Clear Completed</button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="App.navigate('task-list')">All Tasks</button>
              </div>
            </div>
            <ul class="item-list">
              ${completedTasks.map((t) => `
                <li class="list-row completed">
                  <div>
                    <div class="item-title" style="font-weight:700;">${esc(t.title)}</div>
                    <div class="text-xs text-muted">${esc(t.subject)} • ${esc(t.dueDate)}</div>
                  </div>
                  <button type="button" class="btn btn-secondary btn-sm" onclick="CoreHandlers.toggleTask('${t.id}')">Restore</button>
                </li>
              `).join('') || '<li class="card text-center text-muted">No completed tasks yet.</li>'}
            </ul>
          </section>
        `;

      case 'overdue-tasks':
        return `
          <section data-screen="overdue-tasks">
            <div class="page-header">
              <div>
                <h1 class="page-title">Overdue Tasks</h1>
                <p class="page-desc">${overdueTasks.length} tasks past due date</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('task-list')">← Back to Task List</button>
            </div>
            <ul class="item-list">
              ${overdueTasks.map((t) => `
                <li class="list-row">
                  <div>
                    <div style="font-weight:700;" class="text-danger">${esc(t.title)}</div>
                    <div class="text-xs text-muted">${esc(t.subject)} • Was due ${esc(t.dueDate)}</div>
                  </div>
                  <div class="flex-row">
                    <button type="button" class="btn btn-primary btn-sm" onclick="CoreHandlers.rescheduleToday('${t.id}')">Move to Today</button>
                    <button type="button" class="btn btn-success btn-sm" onclick="CoreHandlers.toggleTask('${t.id}')">Complete</button>
                  </div>
                </li>
              `).join('') || '<li class="card text-center text-success">Zero overdue tasks! Great job!</li>'}
            </ul>
          </section>
        `;

      case 'pomodoro':
        return `
          <section data-screen="pomodoro">
            <div class="page-header">
              <div>
                <h1 class="page-title">Pomodoro Timer</h1>
                <p class="page-desc">Structured focus intervals to prevent burnout</p>
              </div>
              <div class="flex-row">
                <button type="button" class="btn btn-secondary btn-sm" onclick="App.navigate('focus-mode')">🧘 Focus Mode</button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="App.navigate('break-screen')">☕ Break Screen</button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="App.navigate('session-history')">📜 History</button>
              </div>
            </div>
            <div class="card text-center" style="max-width:560px;margin:0 auto;">
              <div class="flex-row" style="justify-content:center;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm ${App.timer.mode === 'Focus' ? 'btn-primary' : 'btn-secondary'}" onclick="App.setTimerMode('Focus', ${state.settings.focusMinutes})">Focus (${state.settings.focusMinutes}m)</button>
                <button type="button" class="btn btn-sm ${App.timer.mode === 'Short Break' ? 'btn-primary' : 'btn-secondary'}" onclick="App.setTimerMode('Short Break', ${state.settings.shortBreakMinutes})">Short Break (${state.settings.shortBreakMinutes}m)</button>
                <button type="button" class="btn btn-sm ${App.timer.mode === 'Long Break' ? 'btn-primary' : 'btn-secondary'}" onclick="App.setTimerMode('Long Break', ${state.settings.longBreakMinutes})">Long Break (${state.settings.longBreakMinutes}m)</button>
              </div>

              <div class="timer-ring">
                <div class="text-xs text-muted">${esc(App.timer.mode)}</div>
                <div id="timer-display" class="timer-value">${App.formatTime(App.timer.remainingSeconds)}</div>
                <div class="text-xs text-accent">${App.timer.running ? 'Running' : 'Paused'}</div>
              </div>

              <div class="form-group" style="max-width:280px;margin:0 auto 1rem;">
                <label class="form-label" for="pomo-subject">Focus Subject</label>
                <select id="pomo-subject" class="select-field" onchange="App.timer.subject = this.value">
                  ${state.subjects.map((s) => `<option value="${esc(s.name)}" ${App.timer.subject === s.name ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
                </select>
              </div>

              <div class="flex-row" style="justify-content:center;flex-wrap:wrap;">
                <button type="button" id="timer-start-btn" class="btn btn-primary" onclick="App.startTimer()">▶ Start</button>
                <button type="button" id="timer-pause-btn" class="btn btn-secondary" onclick="App.pauseTimer()">⏸ Pause</button>
                <button type="button" id="timer-reset-btn" class="btn btn-secondary" onclick="App.resetTimer()">↺ Reset</button>
                <button type="button" id="timer-complete-btn" class="btn btn-success" onclick="App.completeTimerSession()">✓ Log Session</button>
              </div>
            </div>
          </section>
        `;

      case 'focus-mode':
        return `
          <section data-screen="focus-mode">
            <div class="card text-center" style="max-width:680px;margin:1rem auto;padding:2.5rem 1.5rem;">
              <span class="pill pill-accent mb-3">Distraction-Free Focus Mode</span>
              <h1 class="page-title">${esc(App.timer.subject)}</h1>
              <div class="timer-ring">
                <div id="timer-display" class="timer-value">${App.formatTime(App.timer.remainingSeconds)}</div>
                <div class="text-xs text-muted">${esc(uiState.ambientSound)}</div>
              </div>
              <div class="flex-row mb-4" style="justify-content:center;flex-wrap:wrap;">
                ${['Lo-Fi Beats', 'Rainforest', 'Library Silence', 'Coffee Shop'].map((snd) => `
                  <button type="button" class="btn btn-sm ${uiState.ambientSound === snd ? 'btn-primary' : 'btn-secondary'}" onclick="CoreHandlers.setAmbient('${snd}')">${snd}</button>
                `).join('')}
              </div>
              <div class="flex-row" style="justify-content:center;flex-wrap:wrap;">
                <button type="button" class="btn btn-primary" onclick="App.startTimer()">Start Focus</button>
                <button type="button" class="btn btn-secondary" onclick="App.pauseTimer()">Pause</button>
                <button type="button" class="btn btn-secondary" onclick="App.navigate('pomodoro')">Exit Zen Mode</button>
              </div>
            </div>
          </section>
        `;

      case 'break-screen':
        return `
          <section data-screen="break-screen">
            <div class="page-header">
              <div>
                <h1 class="page-title">Guided Break Screen</h1>
                <p class="page-desc">Recharge your mind before the next deep study sprint</p>
              </div>
              <button type="button" class="btn btn-primary" onclick="App.navigate('pomodoro')">Back to Pomodoro</button>
            </div>
            <div class="grid-2">
              <div class="card text-center">
                <div style="font-size:3rem;">🌿</div>
                <h2>Box Breathing (4-4-4-4)</h2>
                <p class="text-muted text-sm mb-4">Inhale 4 seconds • Hold 4 seconds • Exhale 4 seconds • Hold 4 seconds</p>
                <div id="timer-display" class="font-mono mb-4" style="font-size:2.4rem;font-weight:800;">${App.formatTime(App.timer.remainingSeconds)}</div>
                <button type="button" class="btn btn-success" onclick="App.setTimerMode('Short Break', 5); App.startTimer();">Start 5m Break</button>
              </div>
              <div class="card">
                <h2>Quick Recharge Checklist</h2>
                <ul class="item-list mt-3">
                  <li class="list-row"><label class="flex-row"><input type="checkbox" /> <span>Stand up and stretch shoulders</span></label></li>
                  <li class="list-row"><label class="flex-row"><input type="checkbox" /> <span>Drink a glass of water</span></label></li>
                  <li class="list-row"><label class="flex-row"><input type="checkbox" /> <span>Look 20ft away for 20 seconds</span></label></li>
                </ul>
              </div>
            </div>
          </section>
        `;

      case 'session-history':
        return `
          <section data-screen="session-history">
            <div class="page-header">
              <div>
                <h1 class="page-title">Focus Session History</h1>
                <p class="page-desc">${state.sessions.length} logged study sessions</p>
              </div>
              <button type="button" class="btn btn-primary" onclick="App.navigate('pomodoro')">New Pomodoro</button>
            </div>
            <div class="card mb-4">
              <h2 style="margin:0 0 0.75rem;font-size:1rem;">Log Manual Study Session</h2>
              <form novalidate onsubmit="return CoreHandlers.handleLogSession(event)">
                <div id="session-error" class="error hidden"></div>
                <div class="flex-row flex-wrap">
                  <input type="text" id="session-subject" class="input-field" style="flex:1;min-width:180px;" placeholder="Subject studied" />
                  <input type="number" id="session-minutes" class="input-field" style="width:140px;" placeholder="Minutes" min="1" />
                  <button type="submit" class="btn btn-primary">Log Session</button>
                </div>
              </form>
            </div>
            <ul class="item-list">
              ${state.sessions.map((s) => `
                <li class="list-row">
                  <div>
                    <strong>${esc(s.subject)}</strong>
                    <div class="text-xs text-muted">${esc(s.mode)} • ${esc(s.date)}</div>
                  </div>
                  <span class="pill pill-accent">${s.minutes} mins (${esc(s.score)})</span>
                </li>
              `).join('')}
            </ul>
          </section>
        `;

      case 'notes-list':
        return `
          <section data-screen="notes-list">
            <div class="page-header">
              <div>
                <h1 class="page-title">Notes Library</h1>
                <p class="page-desc">${state.notes.length} study notes saved locally</p>
              </div>
              <div class="flex-row flex-wrap">
                <button type="button" class="btn btn-secondary btn-sm" onclick="App.navigate('pinned-notes')">📌 Pinned</button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="App.navigate('search-notes')">🔍 Search</button>
                <button type="button" id="goto-add-note-btn" class="btn btn-primary btn-sm" onclick="App.navigate('add-note')">+ New Note</button>
              </div>
            </div>
            <ul id="note-list" class="item-list">
              ${state.notes.map((n) => `
                <li class="list-row" data-note-id="${n.id}">
                  <div style="flex:1;min-width:0;">
                    <div class="flex-row">
                      <strong>${esc(n.title)}</strong>
                      ${n.pinned ? '<span class="pill pill-warning">📌 Pinned</span>' : ''}
                      <span class="pill">${esc(n.subject)}</span>
                    </div>
                    <p class="text-sm text-muted mt-2" style="margin-bottom:0;">${esc(n.content.slice(0, 120))}</p>
                  </div>
                  <div class="flex-row flex-wrap">
                    <button type="button" class="btn btn-ghost btn-sm" onclick="CoreHandlers.openNoteDetails('${n.id}')">View</button>
                    <button type="button" class="btn btn-secondary btn-sm" onclick="CoreHandlers.openEditNote('${n.id}')">Edit</button>
                    <button type="button" class="btn btn-secondary btn-sm" onclick="CoreHandlers.togglePinNote('${n.id}')">${n.pinned ? 'Unpin' : 'Pin'}</button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="CoreHandlers.deleteNote('${n.id}')">Delete</button>
                  </div>
                </li>
              `).join('') || '<li class="card text-center text-muted">No notes yet. Click "+ New Note" to create one.</li>'}
            </ul>
          </section>
        `;

      case 'add-note':
        return `
          <section data-screen="add-note">
            <div class="page-header">
              <div>
                <h1 class="page-title">Add Note</h1>
                <p class="page-desc">Capture lecture summaries, formulas, and key takeaways</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('notes-list')">← Back to Notes</button>
            </div>
            <div class="card" style="max-width:720px;">
              <form id="add-note-form" novalidate onsubmit="return CoreHandlers.handleAddNote(event)">
                <div id="note-error" class="error hidden" role="alert"></div>
                <div class="form-group">
                  <label class="form-label" for="note-title-input">Note Title</label>
                  <input type="text" id="note-title-input" class="input-field" placeholder="e.g. Dynamic Programming Patterns" />
                </div>
                <div class="grid-2">
                  <div class="form-group">
                    <label class="form-label" for="note-subject-input">Subject</label>
                    <select id="note-subject-input" class="select-field">
                      ${state.subjects.map((s) => `<option value="${esc(s.name)}">${esc(s.name)}</option>`).join('')}
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="note-tags-input">Tags (comma separated)</label>
                    <input type="text" id="note-tags-input" class="input-field" placeholder="algorithms, dp, exam" />
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="note-content-input">Note Content</label>
                  <textarea id="note-content-input" class="textarea-field" style="min-height:170px;" placeholder="Write your study notes here..."></textarea>
                </div>
                <label class="flex-row mb-4" style="cursor:pointer;">
                  <input type="checkbox" id="note-pinned-input" />
                  <span class="text-sm">Pin this note to top</span>
                </label>
                <div class="flex-row">
                  <button type="submit" id="save-btn" class="btn btn-primary">Save Note</button>
                  <button type="button" class="btn btn-secondary" onclick="App.navigate('notes-list')">Cancel</button>
                </div>
              </form>
            </div>
          </section>
        `;

      case 'edit-note': {
        const note = state.notes.find((n) => n.id === uiState.selectedNoteId) || state.notes[0];
        if (!note) return `<section class="card"><p>No note selected.</p><button class="btn btn-primary" onclick="App.navigate('notes-list')">Back</button></section>`;
        uiState.selectedNoteId = note.id;
        return `
          <section data-screen="edit-note">
            <div class="page-header">
              <div>
                <h1 class="page-title">Edit Note</h1>
                <p class="page-desc">Refine your study material</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('notes-list')">← Back</button>
            </div>
            <div class="card" style="max-width:720px;">
              <form id="edit-note-form" novalidate onsubmit="return CoreHandlers.handleEditNote(event, '${note.id}')">
                <div id="edit-note-error" class="error hidden" role="alert"></div>
                <div class="form-group">
                  <label class="form-label" for="edit-note-title">Note Title</label>
                  <input type="text" id="edit-note-title" class="input-field" value="${esc(note.title)}" />
                </div>
                <div class="grid-2">
                  <div class="form-group">
                    <label class="form-label" for="edit-note-subject">Subject</label>
                    <input type="text" id="edit-note-subject" class="input-field" value="${esc(note.subject)}" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="edit-note-tags">Tags</label>
                    <input type="text" id="edit-note-tags" class="input-field" value="${esc(note.tags)}" />
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="edit-note-content">Content</label>
                  <textarea id="edit-note-content" class="textarea-field" style="min-height:170px;">${esc(note.content)}</textarea>
                </div>
                <div class="flex-row">
                  <button type="submit" id="save-btn" class="btn btn-primary">Save Note</button>
                  <button type="button" class="btn btn-secondary" onclick="App.navigate('notes-list')">Cancel</button>
                </div>
              </form>
            </div>
          </section>
        `;
      }

      case 'note-details': {
        const note = state.notes.find((n) => n.id === uiState.selectedNoteId) || state.notes[0];
        if (!note) return `<section class="card"><p>No note found.</p><button class="btn btn-primary" onclick="App.navigate('notes-list')">Back</button></section>`;
        uiState.selectedNoteId = note.id;
        return `
          <section data-screen="note-details">
            <div class="page-header">
              <div>
                <h1 class="page-title">${esc(note.title)}</h1>
                <p class="page-desc">${esc(note.subject)} • Updated ${esc(note.updatedAt)}</p>
              </div>
              <div class="flex-row">
                <button type="button" class="btn btn-secondary btn-sm" onclick="CoreHandlers.openEditNote('${note.id}')">Edit</button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="App.navigate('notes-list')">← Back</button>
              </div>
            </div>
            <div class="card">
              <div class="flex-between mb-4">
                <div class="flex-row">
                  <span class="pill pill-accent">${esc(note.subject)}</span>
                  ${note.tags ? `<span class="pill">#${esc(note.tags)}</span>` : ''}
                </div>
                <button type="button" class="btn btn-secondary btn-sm" onclick="CoreHandlers.togglePinNote('${note.id}')">${note.pinned ? '📌 Pinned' : 'Pin Note'}</button>
              </div>
              <div style="white-space:pre-wrap;line-height:1.65;">${esc(note.content)}</div>
            </div>
          </section>
        `;
      }

      case 'pinned-notes': {
        const pinned = state.notes.filter((n) => n.pinned);
        return `
          <section data-screen="pinned-notes">
            <div class="page-header">
              <div>
                <h1 class="page-title">Pinned Notes</h1>
                <p class="page-desc">${pinned.length} high-priority notes pinned</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('notes-list')">All Notes</button>
            </div>
            <ul id="note-list" class="item-list">
              ${pinned.map((n) => `
                <li class="list-row">
                  <div>
                    <strong>📌 ${esc(n.title)}</strong>
                    <div class="text-xs text-muted">${esc(n.subject)}</div>
                    <p class="text-sm text-secondary mt-2" style="margin-bottom:0;">${esc(n.content.slice(0, 120))}</p>
                  </div>
                  <div class="flex-row">
                    <button type="button" class="btn btn-ghost btn-sm" onclick="CoreHandlers.openNoteDetails('${n.id}')">Open</button>
                    <button type="button" class="btn btn-secondary btn-sm" onclick="CoreHandlers.togglePinNote('${n.id}')">Unpin</button>
                  </div>
                </li>
              `).join('') || '<li class="card text-center text-muted">No pinned notes yet.</li>'}
            </ul>
          </section>
        `;
      }

      case 'search-notes': {
        const q = uiState.noteSearchQuery.trim().toLowerCase();
        const matches = q
          ? state.notes.filter((n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q) || n.subject.toLowerCase().includes(q) || (n.tags || '').toLowerCase().includes(q))
          : state.notes;
        return `
          <section data-screen="search-notes">
            <div class="page-header">
              <div>
                <h1 class="page-title">Search Notes</h1>
                <p class="page-desc">Search across titles, tags, subjects, and content</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('notes-list')">All Notes</button>
            </div>
            <div class="card mb-4">
              <form novalidate onsubmit="return CoreHandlers.handleSearchNotes(event)">
                <div id="search-note-error" class="error hidden"></div>
                <div class="flex-row">
                  <input type="text" id="search-note-input" class="input-field" placeholder="Search keyword (e.g. Dijkstra, integral, thread)..." value="${esc(uiState.noteSearchQuery)}" oninput="CoreHandlers.liveSearchNotes(this.value)" />
                  <button type="submit" class="btn btn-primary">Search</button>
                </div>
              </form>
            </div>
            <ul id="note-list" class="item-list">
              ${matches.map((n) => `
                <li class="list-row">
                  <div>
                    <strong>${esc(n.title)}</strong>
                    <div class="text-xs text-muted">${esc(n.subject)} • ${esc(n.tags)}</div>
                  </div>
                  <button type="button" class="btn btn-secondary btn-sm" onclick="CoreHandlers.openNoteDetails('${n.id}')">View</button>
                </li>
              `).join('') || '<li class="card text-center text-muted">No matching notes found.</li>'}
            </ul>
          </section>
        `;
      }

      default:
        return '';
    }
  }

  const CoreHandlers = {
    handleQuickAddTask(e) {
      e.preventDefault();
      clearErr('task-error');
      const input = document.getElementById('task-input');
      const priority = document.getElementById('task-quick-priority')?.value || 'Medium';
      const title = (input?.value || '').trim();
      if (!title) {
        showErr('task-error', 'Please enter a task title before adding.');
        return false;
      }
      const state = StudyStore.getState();
      state.tasks.unshift({
        id: StudyStore.uid('t'),
        title,
        subject: state.subjects[0]?.name || 'General',
        dueDate: StudyStore.isoDateOffset(0),
        priority,
        completed: false,
        myDay: true,
        notes: '',
        subtasks: [],
      });
      StudyStore.saveState();
      App.toast('Task added!');
      App.render();
      return false;
    },

    handleFullAddTask(e) {
      e.preventDefault();
      clearErr('add-task-error');
      const title = (document.getElementById('task-input')?.value || '').trim();
      const subject = document.getElementById('add-task-subject')?.value || 'General';
      const dueDate = document.getElementById('add-task-due')?.value || '';
      const priority = document.getElementById('add-task-priority')?.value || 'Medium';
      const notes = (document.getElementById('add-task-notes')?.value || '').trim();
      const myDay = Boolean(document.getElementById('add-task-myday')?.checked);

      if (!title) {
        showErr('add-task-error', 'Task title is required.');
        return false;
      }
      if (!dueDate) {
        showErr('add-task-error', 'Due date is required.');
        return false;
      }
      const state = StudyStore.getState();
      state.tasks.unshift({
        id: StudyStore.uid('t'),
        title,
        subject,
        dueDate,
        priority,
        completed: false,
        myDay,
        notes,
        subtasks: [],
      });
      StudyStore.saveState();
      App.toast('Task created!');
      App.navigate('task-list');
      return false;
    },

    handleEditTask(e, taskId) {
      e.preventDefault();
      clearErr('edit-task-error');
      const title = (document.getElementById('edit-task-title')?.value || '').trim();
      const subject = (document.getElementById('edit-task-subject')?.value || '').trim();
      const dueDate = document.getElementById('edit-task-due')?.value || '';
      const priority = document.getElementById('edit-task-priority')?.value || 'Medium';
      const notes = (document.getElementById('edit-task-notes')?.value || '').trim();
      if (!title || !subject || !dueDate) {
        showErr('edit-task-error', 'Title, subject, and due date are required.');
        return false;
      }
      const state = StudyStore.getState();
      const task = state.tasks.find((t) => t.id === taskId);
      if (task) {
        Object.assign(task, { title, subject, dueDate, priority, notes });
        StudyStore.saveState();
      }
      App.toast('Task updated!');
      App.navigate('task-list');
      return false;
    },

    toggleTask(taskId) {
      const state = StudyStore.getState();
      const task = state.tasks.find((t) => t.id === taskId);
      if (task) {
        task.completed = !task.completed;
        if (task.completed) {
          const user = StudyStore.getCurrentUser();
          user.xp = (user.xp || 0) + 25;
        }
        StudyStore.saveState();
        App.render();
      }
    },

    deleteTask(taskId) {
      const state = StudyStore.getState();
      state.tasks = state.tasks.filter((t) => t.id !== taskId);
      StudyStore.saveState();
      App.toast('Task deleted');
      App.render();
    },

    setTaskFilter(f) {
      uiState.taskFilter = f;
      uiState.taskSearch = '';
      App.render();
    },

    setTaskSearch(val) {
      uiState.taskSearch = val;
      const query = val.trim().toLowerCase();
      document.querySelectorAll('#task-list .list-row').forEach((row) => {
        row.style.display = !query || row.textContent.toLowerCase().includes(query) ? '' : 'none';
      });
    },

    openTaskDetails(id) {
      uiState.selectedTaskId = id;
      App.navigate('task-details');
    },

    openEditTask(id) {
      uiState.selectedTaskId = id;
      App.navigate('edit-task');
    },

    addSubtask(e, taskId) {
      e.preventDefault();
      clearErr('subtask-error');
      const text = (document.getElementById('subtask-input')?.value || '').trim();
      if (!text) {
        showErr('subtask-error', 'Subtask description cannot be empty.');
        return false;
      }
      const state = StudyStore.getState();
      const task = state.tasks.find((t) => t.id === taskId);
      if (task) {
        task.subtasks = task.subtasks || [];
        task.subtasks.push({ id: StudyStore.uid('st'), text, done: false });
        StudyStore.saveState();
        App.render();
      }
      return false;
    },

    toggleSubtask(taskId, stId) {
      const state = StudyStore.getState();
      const task = state.tasks.find((t) => t.id === taskId);
      const st = task?.subtasks?.find((s) => s.id === stId);
      if (st) {
        st.done = !st.done;
        StudyStore.saveState();
        App.render();
      }
    },

    clearCompleted() {
      const state = StudyStore.getState();
      state.tasks = state.tasks.filter((t) => !t.completed);
      StudyStore.saveState();
      App.toast('Completed tasks cleared');
      App.render();
    },

    rescheduleToday(taskId) {
      const state = StudyStore.getState();
      const task = state.tasks.find((t) => t.id === taskId);
      if (task) {
        task.dueDate = StudyStore.isoDateOffset(0);
        task.myDay = true;
        StudyStore.saveState();
        App.toast('Rescheduled to today');
        App.render();
      }
    },

    handleMyDayAdd(e) {
      e.preventDefault();
      clearErr('myday-error');
      const title = (document.getElementById('myday-input')?.value || '').trim();
      if (!title) {
        showErr('myday-error', 'Please enter a task for My Day.');
        return false;
      }
      const state = StudyStore.getState();
      state.tasks.unshift({
        id: StudyStore.uid('t'),
        title,
        subject: state.subjects[0]?.name || 'General',
        dueDate: StudyStore.isoDateOffset(0),
        priority: 'High',
        completed: false,
        myDay: true,
        notes: '',
        subtasks: [],
      });
      StudyStore.saveState();
      App.render();
      return false;
    },

    addWater(delta) {
      uiState.waterCups = Math.max(0, Math.min(12, uiState.waterCups + delta));
      App.render();
    },

    selectCalendarDay(iso) {
      uiState.selectedCalDay = iso;
      App.render();
    },

    shiftCalendarMonth(delta) {
      const d = new Date(uiState.calendarDate);
      d.setMonth(d.getMonth() + delta);
      uiState.calendarDate = d;
      App.render();
    },

    setAmbient(snd) {
      uiState.ambientSound = snd;
      App.toast('Ambient sound: ' + snd);
      App.render();
    },

    handleLogSession(e) {
      e.preventDefault();
      clearErr('session-error');
      const subject = (document.getElementById('session-subject')?.value || '').trim();
      const minutes = Number(document.getElementById('session-minutes')?.value || 0);
      if (!subject || minutes <= 0) {
        showErr('session-error', 'Please enter a subject and valid duration in minutes.');
        return false;
      }
      const state = StudyStore.getState();
      state.sessions.unshift({
        id: StudyStore.uid('ses'),
        subject,
        minutes,
        mode: 'Manual Log',
        date: StudyStore.isoDateOffset(0),
        score: '100%',
      });
      StudyStore.saveState();
      App.toast('Focus session logged!');
      App.render();
      return false;
    },

    handleAddNote(e) {
      e.preventDefault();
      clearErr('note-error');
      const title = (document.getElementById('note-title-input')?.value || '').trim();
      const subject = document.getElementById('note-subject-input')?.value || 'General';
      const tags = (document.getElementById('note-tags-input')?.value || '').trim();
      const content = (document.getElementById('note-content-input')?.value || '').trim();
      const pinned = Boolean(document.getElementById('note-pinned-input')?.checked);

      if (!title || !content) {
        showErr('note-error', 'Note title and content are both required.');
        return false;
      }
      const state = StudyStore.getState();
      state.notes.unshift({
        id: StudyStore.uid('n'),
        title,
        subject,
        tags,
        content,
        pinned,
        updatedAt: StudyStore.isoDateOffset(0),
      });
      StudyStore.saveState();
      App.toast('Note saved!');
      App.navigate('notes-list');
      return false;
    },

    handleEditNote(e, noteId) {
      e.preventDefault();
      clearErr('edit-note-error');
      const title = (document.getElementById('edit-note-title')?.value || '').trim();
      const subject = (document.getElementById('edit-note-subject')?.value || '').trim();
      const tags = (document.getElementById('edit-note-tags')?.value || '').trim();
      const content = (document.getElementById('edit-note-content')?.value || '').trim();
      if (!title || !content) {
        showErr('edit-note-error', 'Note title and content cannot be empty.');
        return false;
      }
      const state = StudyStore.getState();
      const note = state.notes.find((n) => n.id === noteId);
      if (note) {
        Object.assign(note, { title, subject, tags, content, updatedAt: StudyStore.isoDateOffset(0) });
        StudyStore.saveState();
      }
      App.toast('Note updated!');
      App.navigate('notes-list');
      return false;
    },

    openNoteDetails(id) {
      uiState.selectedNoteId = id;
      App.navigate('note-details');
    },

    openEditNote(id) {
      uiState.selectedNoteId = id;
      App.navigate('edit-note');
    },

    togglePinNote(id) {
      const state = StudyStore.getState();
      const note = state.notes.find((n) => n.id === id);
      if (note) {
        note.pinned = !note.pinned;
        StudyStore.saveState();
        App.render();
      }
    },

    deleteNote(id) {
      const state = StudyStore.getState();
      state.notes = state.notes.filter((n) => n.id !== id);
      StudyStore.saveState();
      App.toast('Note deleted');
      App.render();
    },

    liveSearchNotes(val) {
      uiState.noteSearchQuery = val;
      const query = val.trim().toLowerCase();
      document.querySelectorAll('#note-list .list-row').forEach((row) => {
        row.style.display = !query || row.textContent.toLowerCase().includes(query) ? '' : 'none';
      });
    },

    handleSearchNotes(e) {
      e.preventDefault();
      clearErr('search-note-error');
      const q = (document.getElementById('search-note-input')?.value || '').trim();
      if (!q) {
        showErr('search-note-error', 'Please enter a search keyword.');
        return false;
      }
      uiState.noteSearchQuery = q;
      App.render();
      return false;
    },
  };

  global.ScreenCore = { render: renderCoreScreens };
  global.CoreHandlers = CoreHandlers;
})(window);
