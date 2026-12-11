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

  const studyState = {
    selectedClassId: null,
    selectedSubjectId: null,
    selectedGoalId: null,
    selectedDeckId: null,
    cardIndex: 0,
    cardFlipped: false,
    selectedQuizId: null,
    quizQuestionIndex: 0,
    quizAnswers: [],
    lastQuizResult: null,
    draftCardsCount: 2,
  };

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function renderStudyScreens(screenId) {
    const state = StudyStore.getState();

    switch (screenId) {
      case 'timetable':
        return `
          <section data-screen="timetable">
            <div class="page-header">
              <div>
                <h1 class="page-title">Weekly Timetable</h1>
                <p class="page-desc">Monday through Saturday class schedule</p>
              </div>
              <div class="flex-row">
                <button type="button" class="btn btn-secondary btn-sm" onclick="App.navigate('today-classes')">Today's Classes</button>
                <button type="button" class="btn btn-primary btn-sm" onclick="App.navigate('add-class')">+ Add Class</button>
              </div>
            </div>
            <div class="grid-3">
              ${DAYS.map((day) => {
                const items = state.classes.filter((c) => c.day === day);
                return `
                  <div class="card">
                    <div class="flex-between mb-3">
                      <h2 style="margin:0;font-size:1rem;">${day}</h2>
                      <span class="pill">${items.length}</span>
                    </div>
                    <ul class="item-list">
                      ${items.map((c) => `
                        <li class="card-subtle">
                          <div style="font-weight:700;">${esc(c.subject)}</div>
                          <div class="text-xs text-muted">${esc(c.startTime)} - ${esc(c.endTime)} • ${esc(c.room)}</div>
                          <div class="text-xs text-secondary mt-2">${esc(c.instructor)}</div>
                          <div class="flex-row mt-2">
                            <button type="button" class="btn btn-secondary btn-sm" onclick="StudyHandlers.openEditClass('${c.id}')">Edit</button>
                            <button type="button" class="btn btn-danger btn-sm" onclick="StudyHandlers.deleteClass('${c.id}')">Remove</button>
                          </div>
                        </li>
                      `).join('') || '<li class="text-muted text-xs">No classes scheduled</li>'}
                    </ul>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        `;

      case 'add-class':
        return `
          <section data-screen="add-class">
            <div class="page-header">
              <div>
                <h1 class="page-title">Add Class</h1>
                <p class="page-desc">Schedule a lecture, lab, or tutorial</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('timetable')">← Timetable</button>
            </div>
            <div class="card" style="max-width:620px;">
              <form novalidate onsubmit="return StudyHandlers.handleAddClass(event)">
                <div id="add-class-error" class="error hidden" role="alert"></div>
                <div class="form-group">
                  <label class="form-label" for="class-subject">Subject / Course</label>
                  <input type="text" id="class-subject" class="input-field" placeholder="e.g. Algorithms Lab" />
                </div>
                <div class="grid-3">
                  <div class="form-group">
                    <label class="form-label" for="class-day">Day</label>
                    <select id="class-day" class="select-field">
                      ${DAYS.map((d) => `<option value="${d}">${d}</option>`).join('')}
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="class-start">Start Time</label>
                    <input type="time" id="class-start" class="input-field" value="10:00" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="class-end">End Time</label>
                    <input type="time" id="class-end" class="input-field" value="11:30" />
                  </div>
                </div>
                <div class="grid-2">
                  <div class="form-group">
                    <label class="form-label" for="class-room">Room / Building</label>
                    <input type="text" id="class-room" class="input-field" placeholder="CS-105" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="class-instructor">Instructor</label>
                    <input type="text" id="class-instructor" class="input-field" placeholder="Dr. Maya Chen" />
                  </div>
                </div>
                <button type="submit" class="btn btn-primary">Save Class</button>
              </form>
            </div>
          </section>
        `;

      case 'edit-class': {
        const cls = state.classes.find((c) => c.id === studyState.selectedClassId) || state.classes[0];
        if (!cls) return `<section class="card"><p>No class selected.</p><button class="btn btn-primary" onclick="App.navigate('timetable')">Back</button></section>`;
        studyState.selectedClassId = cls.id;
        return `
          <section data-screen="edit-class">
            <div class="page-header">
              <div>
                <h1 class="page-title">Edit Class</h1>
                <p class="page-desc">Modify timetable slot details</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('timetable')">← Timetable</button>
            </div>
            <div class="card" style="max-width:620px;">
              <form novalidate onsubmit="return StudyHandlers.handleEditClass(event, '${cls.id}')">
                <div id="edit-class-error" class="error hidden" role="alert"></div>
                <div class="form-group">
                  <label class="form-label" for="edit-class-subject">Subject</label>
                  <input type="text" id="edit-class-subject" class="input-field" value="${esc(cls.subject)}" />
                </div>
                <div class="grid-3">
                  <div class="form-group">
                    <label class="form-label" for="edit-class-day">Day</label>
                    <select id="edit-class-day" class="select-field">
                      ${DAYS.map((d) => `<option value="${d}" ${cls.day === d ? 'selected' : ''}>${d}</option>`).join('')}
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="edit-class-start">Start</label>
                    <input type="time" id="edit-class-start" class="input-field" value="${esc(cls.startTime)}" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="edit-class-end">End</label>
                    <input type="time" id="edit-class-end" class="input-field" value="${esc(cls.endTime)}" />
                  </div>
                </div>
                <div class="grid-2">
                  <div class="form-group">
                    <label class="form-label" for="edit-class-room">Room</label>
                    <input type="text" id="edit-class-room" class="input-field" value="${esc(cls.room)}" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="edit-class-instructor">Instructor</label>
                    <input type="text" id="edit-class-instructor" class="input-field" value="${esc(cls.instructor)}" />
                  </div>
                </div>
                <div class="flex-row">
                  <button type="submit" class="btn btn-primary">Update Class</button>
                  <button type="button" class="btn btn-secondary" onclick="App.navigate('timetable')">Cancel</button>
                </div>
              </form>
            </div>
          </section>
        `;
      }

      case 'today-classes': {
        const dayName = StudyStore.todayWeekday();
        const items = state.classes.filter((c) => c.day === dayName);
        return `
          <section data-screen="today-classes">
            <div class="page-header">
              <div>
                <h1 class="page-title">Today's Classes (${esc(dayName)})</h1>
                <p class="page-desc">${items.length} scheduled sessions today</p>
              </div>
              <div class="flex-row">
                <button type="button" class="btn btn-secondary btn-sm" onclick="App.navigate('timetable')">Weekly View</button>
                <button type="button" class="btn btn-primary btn-sm" onclick="App.navigate('add-class')">+ Add Class</button>
              </div>
            </div>
            <ul class="item-list">
              ${items.map((c) => `
                <li class="list-row">
                  <div>
                    <strong>${esc(c.subject)}</strong>
                    <div class="text-xs text-muted">${esc(c.startTime)} - ${esc(c.endTime)} • Room ${esc(c.room)} • ${esc(c.instructor)}</div>
                  </div>
                  <div class="flex-row">
                    <span class="pill ${c.attendedToday ? 'pill-success' : 'pill-accent'}">${c.attendedToday ? 'Attended' : 'Scheduled'}</span>
                    <button type="button" class="btn btn-primary btn-sm" onclick="StudyHandlers.markClassAttended('${c.id}')">${c.attendedToday ? '✓ Checked In' : 'Mark Attended'}</button>
                  </div>
                </li>
              `).join('') || '<li class="card text-center text-muted">No classes scheduled for today!</li>'}
            </ul>
          </section>
        `;
      }

      case 'subjects':
        return `
          <section data-screen="subjects">
            <div class="page-header">
              <div>
                <h1 class="page-title">Subjects</h1>
                <p class="page-desc">${state.subjects.length} enrolled courses</p>
              </div>
              <button type="button" class="btn btn-primary" onclick="App.navigate('add-subject')">+ Add Subject</button>
            </div>
            <div class="grid-3">
              ${state.subjects.map((s) => {
                const taskCount = state.tasks.filter((t) => t.subject === s.name && !t.completed).length;
                const noteCount = state.notes.filter((n) => n.subject === s.name).length;
                return `
                  <div class="card" style="border-top:4px solid ${esc(s.color)};">
                    <div class="flex-between mb-2">
                      <span class="pill">${esc(s.code)}</span>
                      <span class="pill pill-accent">${s.credits} Credits</span>
                    </div>
                    <h2 style="margin:0.35rem 0;font-size:1.1rem;">${esc(s.name)}</h2>
                    <p class="text-xs text-muted mb-3">${esc(s.instructor)} • Target: ${esc(s.targetGrade)}</p>
                    <div class="text-sm mb-3">${taskCount} open tasks • ${noteCount} notes</div>
                    <div class="flex-row">
                      <button type="button" class="btn btn-primary btn-sm" onclick="StudyHandlers.openSubjectDetails('${s.id}')">Details</button>
                      <button type="button" class="btn btn-danger btn-sm" onclick="StudyHandlers.deleteSubject('${s.id}')">Delete</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        `;

      case 'add-subject':
        return `
          <section data-screen="add-subject">
            <div class="page-header">
              <div>
                <h1 class="page-title">Add Subject</h1>
                <p class="page-desc">Add a new course to your semester</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('subjects')">← Subjects</button>
            </div>
            <div class="card" style="max-width:600px;">
              <form novalidate onsubmit="return StudyHandlers.handleAddSubject(event)">
                <div id="add-subject-error" class="error hidden" role="alert"></div>
                <div class="grid-2">
                  <div class="form-group">
                    <label class="form-label" for="sub-name">Subject Name</label>
                    <input type="text" id="sub-name" class="input-field" placeholder="e.g. Machine Learning" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="sub-code">Course Code</label>
                    <input type="text" id="sub-code" class="input-field" placeholder="e.g. CS410" />
                  </div>
                </div>
                <div class="grid-2">
                  <div class="form-group">
                    <label class="form-label" for="sub-instructor">Instructor</label>
                    <input type="text" id="sub-instructor" class="input-field" placeholder="Dr. Lin" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="sub-credits">Credits</label>
                    <input type="number" id="sub-credits" class="input-field" value="3" min="1" max="8" />
                  </div>
                </div>
                <div class="grid-2">
                  <div class="form-group">
                    <label class="form-label" for="sub-grade">Target Grade</label>
                    <input type="text" id="sub-grade" class="input-field" value="A" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="sub-color">Accent Color</label>
                    <input type="color" id="sub-color" class="input-field" value="#4f46e5" style="height:42px;padding:0.2rem;" />
                  </div>
                </div>
                <button type="submit" class="btn btn-primary">Add Subject</button>
              </form>
            </div>
          </section>
        `;

      case 'subject-details': {
        const sub = state.subjects.find((s) => s.id === studyState.selectedSubjectId) || state.subjects[0];
        if (!sub) return `<section class="card"><p>No subject selected.</p><button class="btn btn-primary" onclick="App.navigate('subjects')">Back</button></section>`;
        studyState.selectedSubjectId = sub.id;
        return `
          <section data-screen="subject-details">
            <div class="page-header">
              <div>
                <h1 class="page-title">${esc(sub.name)} (${esc(sub.code)})</h1>
                <p class="page-desc">${esc(sub.instructor)} • ${sub.credits} Credits • Target Grade: ${esc(sub.targetGrade)}</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('subjects')">← Subjects</button>
            </div>
            <div class="card">
              <h2 style="margin:0 0 0.75rem;font-size:1.05rem;">Syllabus Topics</h2>
              <form novalidate onsubmit="return StudyHandlers.addSyllabusTopic(event, '${sub.id}')" class="mb-3">
                <div id="syllabus-error" class="error hidden"></div>
                <div class="flex-row">
                  <input type="text" id="syllabus-topic-input" class="input-field" placeholder="Add syllabus topic..." />
                  <button type="submit" class="btn btn-primary btn-sm">Add Topic</button>
                </div>
              </form>
              <ul class="item-list">
                ${(sub.syllabus || []).map((sy) => `
                  <li class="list-row ${sy.done ? 'completed' : ''}">
                    <label class="flex-row" style="cursor:pointer;">
                      <input type="checkbox" ${sy.done ? 'checked' : ''} onchange="StudyHandlers.toggleSyllabus('${sub.id}','${sy.id}')" />
                      <span class="item-title">${esc(sy.topic)}</span>
                    </label>
                  </li>
                `).join('')}
              </ul>
            </div>
          </section>
        `;
      }

      case 'goals':
        return `
          <section data-screen="goals">
            <div class="page-header">
              <div>
                <h1 class="page-title">Academic & Study Goals</h1>
                <p class="page-desc">Track milestones and stay accountable</p>
              </div>
              <button type="button" class="btn btn-primary" onclick="App.navigate('add-goal')">+ Add Goal</button>
            </div>
            <div class="grid-2">
              ${state.goals.map((g) => {
                const pct = Math.min(100, Math.round((g.current / g.target) * 100));
                return `
                  <div class="card">
                    <div class="flex-between mb-2">
                      <span class="pill pill-accent">${esc(g.category)}</span>
                      <span class="text-xs text-muted">Due ${esc(g.deadline)}</span>
                    </div>
                    <h2 style="margin:0.3rem 0;font-size:1.1rem;">${esc(g.title)}</h2>
                    <p class="text-sm text-muted">${g.current} / ${g.target} ${esc(g.unit)} (${pct}%)</p>
                    <div class="progress-track mb-3"><div class="progress-fill" style="width:${pct}%"></div></div>
                    <div class="flex-row">
                      <button type="button" class="btn btn-primary btn-sm" onclick="StudyHandlers.bumpGoal('${g.id}', 1)">+1 Progress</button>
                      <button type="button" class="btn btn-secondary btn-sm" onclick="StudyHandlers.openGoalDetails('${g.id}')">Details</button>
                      <button type="button" class="btn btn-danger btn-sm" onclick="StudyHandlers.deleteGoal('${g.id}')">Delete</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        `;

      case 'add-goal':
        return `
          <section data-screen="add-goal">
            <div class="page-header">
              <div>
                <h1 class="page-title">Add Goal</h1>
                <p class="page-desc">Define a measurable study target</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('goals')">← Goals</button>
            </div>
            <div class="card" style="max-width:600px;">
              <form novalidate onsubmit="return StudyHandlers.handleAddGoal(event)">
                <div id="add-goal-error" class="error hidden" role="alert"></div>
                <div class="form-group">
                  <label class="form-label" for="goal-title">Goal Title</label>
                  <input type="text" id="goal-title" class="input-field" placeholder="e.g. Finish 12 Past Exam Papers" />
                </div>
                <div class="grid-3">
                  <div class="form-group">
                    <label class="form-label" for="goal-category">Category</label>
                    <select id="goal-category" class="select-field">
                      <option value="Academic">Academic</option>
                      <option value="Focus">Focus</option>
                      <option value="Reading">Reading</option>
                      <option value="Wellness">Wellness</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="goal-target">Target Amount</label>
                    <input type="number" id="goal-target" class="input-field" min="1" placeholder="12" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="goal-unit">Unit</label>
                    <input type="text" id="goal-unit" class="input-field" placeholder="papers" />
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="goal-deadline">Deadline</label>
                  <input type="date" id="goal-deadline" class="input-field" value="${StudyStore.isoDateOffset(10)}" />
                </div>
                <button type="submit" class="btn btn-primary">Create Goal</button>
              </form>
            </div>
          </section>
        `;

      case 'goal-details': {
        const g = state.goals.find((x) => x.id === studyState.selectedGoalId) || state.goals[0];
        if (!g) return `<section class="card"><p>No goal selected.</p><button class="btn btn-primary" onclick="App.navigate('goals')">Back</button></section>`;
        studyState.selectedGoalId = g.id;
        const pct = Math.min(100, Math.round((g.current / g.target) * 100));
        return `
          <section data-screen="goal-details">
            <div class="page-header">
              <div>
                <h1 class="page-title">${esc(g.title)}</h1>
                <p class="page-desc">${esc(g.category)} • Deadline ${esc(g.deadline)}</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('goals')">← Goals</button>
            </div>
            <div class="card mb-4">
              <div class="flex-between mb-2">
                <strong>Progress: ${g.current} / ${g.target} ${esc(g.unit)}</strong>
                <span class="pill pill-accent">${pct}%</span>
              </div>
              <div class="progress-track mb-4"><div class="progress-fill" style="width:${pct}%"></div></div>
              <div class="flex-row">
                <button type="button" class="btn btn-secondary btn-sm" onclick="StudyHandlers.bumpGoal('${g.id}', -1)">-1</button>
                <button type="button" class="btn btn-primary btn-sm" onclick="StudyHandlers.bumpGoal('${g.id}', 1)">+1 ${esc(g.unit)}</button>
              </div>
            </div>
            <div class="card">
              <h2 style="margin:0 0 0.75rem;font-size:1.05rem;">Milestones</h2>
              <ul class="item-list">
                ${(g.milestones || []).map((m) => `
                  <li class="list-row ${m.done ? 'completed' : ''}">
                    <label class="flex-row" style="cursor:pointer;">
                      <input type="checkbox" ${m.done ? 'checked' : ''} onchange="StudyHandlers.toggleMilestone('${g.id}','${m.id}')" />
                      <span class="item-title">${esc(m.text)}</span>
                    </label>
                  </li>
                `).join('') || '<li class="text-muted text-sm">No milestones added.</li>'}
              </ul>
            </div>
          </section>
        `;
      }

      case 'flashcards':
        return `
          <section data-screen="flashcards">
            <div class="page-header">
              <div>
                <h1 class="page-title">Flashcards Decks</h1>
                <p class="page-desc">Active recall spaced repetition decks</p>
              </div>
              <button type="button" class="btn btn-primary" onclick="App.navigate('create-deck')">+ Create Deck</button>
            </div>
            <div class="grid-2">
              ${state.decks.map((d) => {
                const mastered = d.cards.filter((c) => c.mastered).length;
                const pct = d.cards.length ? Math.round((mastered / d.cards.length) * 100) : 0;
                return `
                  <div class="card">
                    <div class="flex-between mb-2">
                      <span class="pill pill-accent">${esc(d.subject)}</span>
                      <span class="text-xs text-muted">${d.cards.length} cards</span>
                    </div>
                    <h2 style="margin:0.35rem 0;font-size:1.15rem;">${esc(d.title)}</h2>
                    <p class="text-sm text-muted">Mastery: ${mastered}/${d.cards.length} (${pct}%)</p>
                    <div class="progress-track mb-3"><div class="progress-fill" style="width:${pct}%"></div></div>
                    <div class="flex-row">
                      <button type="button" class="btn btn-primary btn-sm" onclick="StudyHandlers.startDeck('${d.id}')">Study Now</button>
                      <button type="button" class="btn btn-danger btn-sm" onclick="StudyHandlers.deleteDeck('${d.id}')">Delete</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        `;

      case 'create-deck':
        return `
          <section data-screen="create-deck">
            <div class="page-header">
              <div>
                <h1 class="page-title">Create Flashcard Deck</h1>
                <p class="page-desc">Build a custom question-and-answer deck</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('flashcards')">← Decks</button>
            </div>
            <div class="card" style="max-width:680px;">
              <form novalidate onsubmit="return StudyHandlers.handleCreateDeck(event)">
                <div id="create-deck-error" class="error hidden" role="alert"></div>
                <div class="grid-2">
                  <div class="form-group">
                    <label class="form-label" for="deck-title">Deck Title</label>
                    <input type="text" id="deck-title" class="input-field" placeholder="e.g. Sorting Algorithms" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="deck-subject">Subject</label>
                    <input type="text" id="deck-subject" class="input-field" placeholder="Data Structures" />
                  </div>
                </div>
                <div id="deck-cards-builder">
                  ${Array.from({ length: studyState.draftCardsCount }, (_, i) => `
                    <div class="card-subtle mb-3">
                      <div class="text-xs text-muted mb-2">Card #${i + 1}</div>
                      <div class="grid-2">
                        <input type="text" class="input-field deck-card-front" placeholder="Front (Question)" />
                        <input type="text" class="input-field deck-card-back" placeholder="Back (Answer)" />
                      </div>
                    </div>
                  `).join('')}
                </div>
                <div class="flex-row">
                  <button type="button" class="btn btn-secondary btn-sm" onclick="StudyHandlers.addDraftCardRow()">+ Add Card</button>
                  <button type="submit" class="btn btn-primary">Save Deck</button>
                </div>
              </form>
            </div>
          </section>
        `;

      case 'study-flashcards': {
        const deck = state.decks.find((d) => d.id === studyState.selectedDeckId) || state.decks[0];
        if (!deck || !deck.cards.length) {
          return `<section class="card"><p>No cards available.</p><button class="btn btn-primary" onclick="App.navigate('flashcards')">Back to Decks</button></section>`;
        }
        studyState.selectedDeckId = deck.id;
        const idx = studyState.cardIndex % deck.cards.length;
        const card = deck.cards[idx];
        return `
          <section data-screen="study-flashcards">
            <div class="page-header">
              <div>
                <h1 class="page-title">${esc(deck.title)}</h1>
                <p class="page-desc">Card ${idx + 1} of ${deck.cards.length} • Click card to flip</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('flashcards')">← All Decks</button>
            </div>
            <div class="flashcard-stage">
              <div id="flashcard-box" class="flashcard-box" onclick="StudyHandlers.flipCard()" role="button" tabindex="0">
                <span class="pill pill-accent mb-3">${studyState.cardFlipped ? 'ANSWER' : 'QUESTION'}</span>
                <div style="font-size:1.35rem;font-weight:700;">${esc(studyState.cardFlipped ? card.back : card.front)}</div>
                <div class="text-xs text-muted mt-4">Tap to flip</div>
              </div>
              <div class="flex-row mt-4" style="justify-content:center;flex-wrap:wrap;">
                <button type="button" class="btn btn-secondary" onclick="StudyHandlers.flipCard()">Flip Card</button>
                <button type="button" class="btn btn-warning" onclick="StudyHandlers.rateCard(false)">Review Again</button>
                <button type="button" class="btn btn-success" onclick="StudyHandlers.rateCard(true)">Got It ✓</button>
              </div>
            </div>
          </section>
        `;
      }

      case 'quizzes':
        return `
          <section data-screen="quizzes">
            <div class="page-header">
              <div>
                <h1 class="page-title">Practice Quizzes</h1>
                <p class="page-desc">Test your knowledge before exams</p>
              </div>
            </div>
            <div class="grid-2">
              ${state.quizzes.map((q) => `
                <div class="card">
                  <div class="flex-between mb-2">
                    <span class="pill pill-accent">${esc(q.subject)}</span>
                    <span class="pill pill-success">Best: ${q.bestScore}%</span>
                  </div>
                  <h2 style="margin:0.35rem 0;font-size:1.15rem;">${esc(q.title)}</h2>
                  <p class="text-sm text-muted">${q.questions.length} multiple-choice questions</p>
                  <button type="button" class="btn btn-primary btn-sm mt-2" onclick="StudyHandlers.startQuiz('${q.id}')">Start Quiz →</button>
                </div>
              `).join('')}
            </div>
          </section>
        `;

      case 'start-quiz': {
        const quiz = state.quizzes.find((q) => q.id === studyState.selectedQuizId) || state.quizzes[0];
        if (!quiz) return `<section class="card"><p>No quiz found.</p></section>`;
        studyState.selectedQuizId = quiz.id;
        const qi = studyState.quizQuestionIndex;
        const item = quiz.questions[qi];
        const chosen = studyState.quizAnswers[qi];
        return `
          <section data-screen="start-quiz">
            <div class="page-header">
              <div>
                <h1 class="page-title">${esc(quiz.title)}</h1>
                <p class="page-desc">Question ${qi + 1} of ${quiz.questions.length}</p>
              </div>
              <button type="button" class="btn btn-secondary" onclick="App.navigate('quizzes')">Exit Quiz</button>
            </div>
            <div class="card" style="max-width:680px;margin:0 auto;">
              <div id="quiz-error" class="error hidden" role="alert"></div>
              <h2 style="font-size:1.15rem;margin-top:0;">${esc(item.q)}</h2>
              <div class="item-list mt-4 mb-4">
                ${item.options.map((opt, idx) => `
                  <label class="list-row" style="cursor:pointer;${chosen === idx ? 'border-color:var(--accent);background:var(--accent-soft);' : ''}">
                    <span class="flex-row">
                      <input type="radio" name="quiz-opt" value="${idx}" ${chosen === idx ? 'checked' : ''} onchange="StudyHandlers.selectQuizAnswer(${idx})" />
                      <span>${esc(opt)}</span>
                    </span>
                  </label>
                `).join('')}
              </div>
              <div class="flex-between">
                <button type="button" class="btn btn-secondary" ${qi === 0 ? 'disabled' : ''} onclick="StudyHandlers.prevQuizQuestion()">← Previous</button>
                <button type="button" id="quiz-next-btn" class="btn btn-primary" onclick="StudyHandlers.nextQuizQuestion()">${qi === quiz.questions.length - 1 ? 'Submit Quiz' : 'Next Question →'}</button>
              </div>
            </div>
          </section>
        `;
      }

      case 'quiz-result': {
        const res = studyState.lastQuizResult || {
          title: state.quizzes[0]?.title || 'Practice Quiz',
          score: 100,
          correct: 3,
          total: 3,
          breakdown: [],
        };
        return `
          <section data-screen="quiz-result">
            <div class="card text-center mb-6" style="max-width:640px;margin:0 auto 1.5rem;">
              <div style="font-size:3rem;">🏆</div>
              <h1 class="page-title mt-2">${esc(res.title)} — Results</h1>
              <div style="font-size:2.6rem;font-weight:800;" class="text-accent mt-2">${res.score}%</div>
              <p class="text-muted">${res.correct} out of ${res.total} answers correct</p>
              <div class="flex-row mt-4" style="justify-content:center;">
                <button type="button" class="btn btn-primary" onclick="StudyHandlers.startQuiz('${studyState.selectedQuizId || state.quizzes[0]?.id}')">Retry Quiz</button>
                <button type="button" class="btn btn-secondary" onclick="App.navigate('quizzes')">All Quizzes</button>
              </div>
            </div>
            ${res.breakdown.length ? `
              <div class="card" style="max-width:640px;margin:0 auto;">
                <h2 style="margin:0 0 0.75rem;font-size:1.05rem;">Answer Review</h2>
                <ul class="item-list">
                  ${res.breakdown.map((b, i) => `
                    <li class="list-row">
                      <div>
                        <strong>Q${i + 1}: ${esc(b.question)}</strong>
                        <div class="text-xs text-muted">Your answer: ${esc(b.chosenText)} • Correct: ${esc(b.correctText)}</div>
                      </div>
                      <span class="pill ${b.isCorrect ? 'pill-success' : 'pill-danger'}">${b.isCorrect ? 'Correct' : 'Missed'}</span>
                    </li>
                  `).join('')}
                </ul>
              </div>
            ` : ''}
          </section>
        `;
      }

      default:
        return '';
    }
  }

  const StudyHandlers = {
    openEditClass(id) { studyState.selectedClassId = id; App.navigate('edit-class'); },
    deleteClass(id) {
      const state = StudyStore.getState();
      state.classes = state.classes.filter((c) => c.id !== id);
      StudyStore.saveState();
      App.toast('Class removed');
      App.render();
    },
    handleAddClass(e) {
      e.preventDefault();
      clearErr('add-class-error');
      const subject = (document.getElementById('class-subject')?.value || '').trim();
      const day = document.getElementById('class-day')?.value || 'Monday';
      const startTime = document.getElementById('class-start')?.value || '';
      const endTime = document.getElementById('class-end')?.value || '';
      const room = (document.getElementById('class-room')?.value || '').trim();
      const instructor = (document.getElementById('class-instructor')?.value || '').trim();
      if (!subject || !startTime || !endTime || !room) {
        showErr('add-class-error', 'Subject, start/end times, and room are required.');
        return false;
      }
      const state = StudyStore.getState();
      state.classes.push({ id: StudyStore.uid('c'), subject, day, startTime, endTime, room, instructor: instructor || 'Staff', attendedToday: false });
      StudyStore.saveState();
      App.toast('Class added to timetable!');
      App.navigate('timetable');
      return false;
    },
    handleEditClass(e, id) {
      e.preventDefault();
      clearErr('edit-class-error');
      const subject = (document.getElementById('edit-class-subject')?.value || '').trim();
      const day = document.getElementById('edit-class-day')?.value || 'Monday';
      const startTime = document.getElementById('edit-class-start')?.value || '';
      const endTime = document.getElementById('edit-class-end')?.value || '';
      const room = (document.getElementById('edit-class-room')?.value || '').trim();
      const instructor = (document.getElementById('edit-class-instructor')?.value || '').trim();
      if (!subject || !startTime || !endTime || !room) {
        showErr('edit-class-error', 'All class fields are required.');
        return false;
      }
      const state = StudyStore.getState();
      const cls = state.classes.find((c) => c.id === id);
      if (cls) Object.assign(cls, { subject, day, startTime, endTime, room, instructor });
      StudyStore.saveState();
      App.toast('Class updated!');
      App.navigate('timetable');
      return false;
    },
    markClassAttended(id) {
      const state = StudyStore.getState();
      const cls = state.classes.find((c) => c.id === id);
      if (cls && !cls.attendedToday) {
        cls.attendedToday = true;
        let att = state.attendance.find((a) => a.subject.toLowerCase() === cls.subject.toLowerCase());
        if (!att) {
          att = { id: StudyStore.uid('att'), subject: cls.subject, attended: 0, total: 0 };
          state.attendance.push(att);
        }
        att.attended += 1;
        att.total += 1;
        StudyStore.saveState();
        App.toast('Marked attended for ' + cls.subject);
        App.render();
      }
    },
    openSubjectDetails(id) { studyState.selectedSubjectId = id; App.navigate('subject-details'); },
    deleteSubject(id) {
      const state = StudyStore.getState();
      state.subjects = state.subjects.filter((s) => s.id !== id);
      StudyStore.saveState();
      App.render();
    },
    handleAddSubject(e) {
      e.preventDefault();
      clearErr('add-subject-error');
      const name = (document.getElementById('sub-name')?.value || '').trim();
      const code = (document.getElementById('sub-code')?.value || '').trim();
      const instructor = (document.getElementById('sub-instructor')?.value || '').trim();
      const credits = Number(document.getElementById('sub-credits')?.value || 0);
      const targetGrade = (document.getElementById('sub-grade')?.value || '').trim();
      const color = document.getElementById('sub-color')?.value || '#4f46e5';
      if (!name || !code || !instructor || credits <= 0) {
        showErr('add-subject-error', 'Subject name, code, instructor, and credits are required.');
        return false;
      }
      const state = StudyStore.getState();
      state.subjects.push({ id: StudyStore.uid('s'), name, code, instructor, credits, targetGrade: targetGrade || 'A', color, syllabus: [] });
      StudyStore.saveState();
      App.toast('Subject added!');
      App.navigate('subjects');
      return false;
    },
    addSyllabusTopic(e, subId) {
      e.preventDefault();
      clearErr('syllabus-error');
      const topic = (document.getElementById('syllabus-topic-input')?.value || '').trim();
      if (!topic) { showErr('syllabus-error', 'Please enter a syllabus topic.'); return false; }
      const state = StudyStore.getState();
      const sub = state.subjects.find((s) => s.id === subId);
      if (sub) { sub.syllabus.push({ id: StudyStore.uid('sy'), topic, done: false }); StudyStore.saveState(); App.render(); }
      return false;
    },
    toggleSyllabus(subId, syId) {
      const state = StudyStore.getState();
      const sy = state.subjects.find((s) => s.id === subId)?.syllabus.find((x) => x.id === syId);
      if (sy) { sy.done = !sy.done; StudyStore.saveState(); App.render(); }
    },
    openGoalDetails(id) { studyState.selectedGoalId = id; App.navigate('goal-details'); },
    deleteGoal(id) {
      const state = StudyStore.getState();
      state.goals = state.goals.filter((g) => g.id !== id);
      StudyStore.saveState();
      App.render();
    },
    bumpGoal(id, delta) {
      const state = StudyStore.getState();
      const g = state.goals.find((x) => x.id === id);
      if (g) {
        g.current = Math.max(0, Math.min(g.target, g.current + delta));
        StudyStore.saveState();
        App.render();
      }
    },
    toggleMilestone(gId, mId) {
      const state = StudyStore.getState();
      const m = state.goals.find((g) => g.id === gId)?.milestones?.find((x) => x.id === mId);
      if (m) { m.done = !m.done; StudyStore.saveState(); App.render(); }
    },
    handleAddGoal(e) {
      e.preventDefault();
      clearErr('add-goal-error');
      const title = (document.getElementById('goal-title')?.value || '').trim();
      const category = document.getElementById('goal-category')?.value || 'Academic';
      const target = Number(document.getElementById('goal-target')?.value || 0);
      const unit = (document.getElementById('goal-unit')?.value || '').trim();
      const deadline = document.getElementById('goal-deadline')?.value || '';
      if (!title || target <= 0 || !unit || !deadline) {
        showErr('add-goal-error', 'Goal title, target, unit, and deadline are required.');
        return false;
      }
      const state = StudyStore.getState();
      state.goals.unshift({ id: StudyStore.uid('g'), title, category, current: 0, target, unit, deadline, milestones: [] });
      StudyStore.saveState();
      App.toast('Goal created!');
      App.navigate('goals');
      return false;
    },
    startDeck(id) {
      studyState.selectedDeckId = id;
      studyState.cardIndex = 0;
      studyState.cardFlipped = false;
      App.navigate('study-flashcards');
    },
    deleteDeck(id) {
      const state = StudyStore.getState();
      state.decks = state.decks.filter((d) => d.id !== id);
      StudyStore.saveState();
      App.render();
    },
    addDraftCardRow() {
      studyState.draftCardsCount += 1;
      App.render();
    },
    handleCreateDeck(e) {
      e.preventDefault();
      clearErr('create-deck-error');
      const title = (document.getElementById('deck-title')?.value || '').trim();
      const subject = (document.getElementById('deck-subject')?.value || '').trim();
      const fronts = Array.from(document.querySelectorAll('.deck-card-front')).map((el) => el.value.trim());
      const backs = Array.from(document.querySelectorAll('.deck-card-back')).map((el) => el.value.trim());
      const cards = fronts.map((f, i) => ({ id: StudyStore.uid('fc'), front: f, back: backs[i] || '', mastered: false })).filter((c) => c.front && c.back);
      if (!title || !subject || !cards.length) {
        showErr('create-deck-error', 'Deck title, subject, and at least one front/back card are required.');
        return false;
      }
      const state = StudyStore.getState();
      state.decks.unshift({ id: StudyStore.uid('d'), title, subject, cards });
      studyState.draftCardsCount = 2;
      StudyStore.saveState();
      App.toast('Flashcard deck created!');
      App.navigate('flashcards');
      return false;
    },
    flipCard() {
      studyState.cardFlipped = !studyState.cardFlipped;
      App.render();
    },
    rateCard(mastered) {
      const state = StudyStore.getState();
      const deck = state.decks.find((d) => d.id === studyState.selectedDeckId);
      if (deck && deck.cards.length) {
        const idx = studyState.cardIndex % deck.cards.length;
        deck.cards[idx].mastered = mastered;
        StudyStore.saveState();
        studyState.cardIndex = (idx + 1) % deck.cards.length;
        studyState.cardFlipped = false;
        App.render();
      }
    },
    startQuiz(id) {
      studyState.selectedQuizId = id;
      studyState.quizQuestionIndex = 0;
      studyState.quizAnswers = [];
      App.navigate('start-quiz');
    },
    selectQuizAnswer(idx) {
      studyState.quizAnswers[studyState.quizQuestionIndex] = idx;
      App.render();
    },
    prevQuizQuestion() {
      if (studyState.quizQuestionIndex > 0) {
        studyState.quizQuestionIndex -= 1;
        App.render();
      }
    },
    nextQuizQuestion() {
      clearErr('quiz-error');
      const state = StudyStore.getState();
      const quiz = state.quizzes.find((q) => q.id === studyState.selectedQuizId);
      if (!quiz) return;
      const qi = studyState.quizQuestionIndex;
      if (studyState.quizAnswers[qi] === undefined) {
        showErr('quiz-error', 'Please select an answer before continuing.');
        return;
      }
      if (qi < quiz.questions.length - 1) {
        studyState.quizQuestionIndex += 1;
        App.render();
        return;
      }
      let correct = 0;
      const breakdown = quiz.questions.map((item, idx) => {
        const chosenIdx = studyState.quizAnswers[idx];
        const isCorrect = chosenIdx === item.answer;
        if (isCorrect) correct += 1;
        return {
          question: item.q,
          chosenText: item.options[chosenIdx],
          correctText: item.options[item.answer],
          isCorrect,
        };
      });
      const score = Math.round((correct / quiz.questions.length) * 100);
      if (score > quiz.bestScore) quiz.bestScore = score;
      StudyStore.saveState();
      studyState.lastQuizResult = { title: quiz.title, score, correct, total: quiz.questions.length, breakdown };
      App.navigate('quiz-result');
    },
  };

  global.ScreenStudy = { render: renderStudyScreens };
  global.StudyHandlers = StudyHandlers;
})(window);
