(function (global) {
  const STORAGE_KEY = 'studyspark_state_v1';
  const THEME_KEY = 'studyspark_theme';

  function isoDateOffset(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function todayWeekday() {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const name = days[new Date().getDay()];
    return name === 'Sunday' ? 'Monday' : name;
  }

  function getDefaultState() {
    const today = isoDateOffset(0);
    const tomorrow = isoDateOffset(1);
    const yesterday = isoDateOffset(-1);
    const twoDaysAgo = isoDateOffset(-2);
    const nextWeek = isoDateOffset(6);
    const inTwoWeeks = isoDateOffset(14);
    const currentDay = todayWeekday();

    return {
      session: {
        isLoggedIn: false,
        currentUserEmail: 'student@studyspark.edu',
        pendingResetEmail: '',
        generatedOtp: '123456',
        otpVerified: false,
      },
      users: [
        {
          name: 'Alex Rivera',
          email: 'student@studyspark.edu',
          password: 'spark123',
          university: 'Pacific Tech University',
          major: 'Computer Science',
          semester: 'Semester 5',
          bio: 'Building strong study habits, acing algorithms, and keeping a 14-day focus streak.',
          dailyGoalHours: 4,
          xp: 1480,
        },
      ],
      settings: {
        theme: localStorage.getItem(THEME_KEY) || 'light',
        accent: 'indigo',
        fontSize: 'medium',
        focusMinutes: 25,
        shortBreakMinutes: 5,
        longBreakMinutes: 15,
        soundEnabled: true,
        notificationsEnabled: true,
      },
      tasks: [
        { id: 't1', title: 'Complete Binary Trees Lab Assignment', subject: 'Data Structures', dueDate: today, priority: 'High', completed: false, myDay: true, notes: 'Implement AVL rotation edge cases', subtasks: [{ id: 'st1', text: 'Left-right rotation test', done: true }, { id: 'st2', text: 'Submit ZIP on portal', done: false }] },
        { id: 't2', title: 'Review Calculus II Integration Notes', subject: 'Calculus II', dueDate: today, priority: 'Medium', completed: false, myDay: true, notes: 'Focus on improper integrals', subtasks: [{ id: 'st3', text: 'Practice 10 problems', done: false }] },
        { id: 't3', title: 'Read OS Chapter 5: CPU Scheduling', subject: 'Operating Systems', dueDate: tomorrow, priority: 'Medium', completed: false, myDay: false, notes: 'Compare SJF and Round Robin', subtasks: [] },
        { id: 't4', title: 'Submit Physics Optics Pre-Lab', subject: 'Physics', dueDate: yesterday, priority: 'High', completed: false, myDay: false, notes: 'Overdue lab worksheet', subtasks: [] },
        { id: 't5', title: 'Draft Research Literature Summary', subject: 'Software Engineering', dueDate: twoDaysAgo, priority: 'Low', completed: false, myDay: false, notes: 'Need 3 citations', subtasks: [] },
        { id: 't6', title: 'Setup GitHub Repository & CI Checks', subject: 'Software Engineering', dueDate: today, priority: 'Low', completed: true, myDay: true, notes: 'Automated tests configured', subtasks: [] },
      ],
      notes: [
        { id: 'n1', title: 'Graph Algorithms Cheat Sheet', subject: 'Data Structures', tags: 'graphs,bfs,dijkstra', content: 'BFS uses a Queue (O(V+E)). DFS uses a Stack/Recursion. Dijkstra finds shortest path for non-negative weights using a Min-Heap.', pinned: true, updatedAt: today },
        { id: 'n2', title: 'Integration by Parts Formula', subject: 'Calculus II', tags: 'calculus,integrals', content: '∫ u dv = uv - ∫ v du. Use LIATE rule to pick u: Logarithmic, Inverse trig, Algebraic, Trigonometric, Exponential.', pinned: true, updatedAt: today },
        { id: 'n3', title: 'Process vs Thread Memory Layout', subject: 'Operating Systems', tags: 'os,threads', content: 'Threads share heap, code, and open files within a process, while each thread keeps its own stack and registers.', pinned: false, updatedAt: yesterday },
      ],
      classes: [
        { id: 'c1', subject: 'Data Structures', day: currentDay, startTime: '09:00', endTime: '10:30', room: 'CS-204', instructor: 'Dr. Maya Chen', attendedToday: false },
        { id: 'c2', subject: 'Calculus II', day: currentDay, startTime: '11:00', endTime: '12:15', room: 'MATH-108', instructor: 'Prof. Alan Brooks', attendedToday: false },
        { id: 'c3', subject: 'Operating Systems', day: 'Tuesday', startTime: '14:00', endTime: '15:30', room: 'CS-301', instructor: 'Dr. Priya Nair', attendedToday: false },
        { id: 'c4', subject: 'Physics', day: 'Wednesday', startTime: '10:00', endTime: '11:30', room: 'PHY-112', instructor: 'Dr. Omar Hassan', attendedToday: false },
        { id: 'c5', subject: 'Software Engineering', day: 'Thursday', startTime: '13:00', endTime: '14:30', room: 'ENG-210', instructor: 'Prof. Elena Vance', attendedToday: false },
      ],
      subjects: [
        { id: 's1', name: 'Data Structures', code: 'CS201', instructor: 'Dr. Maya Chen', credits: 4, targetGrade: 'A', color: '#4f46e5', syllabus: [{ id: 'sy1', topic: 'Trees & AVL', done: true }, { id: 'sy2', topic: 'Graphs & Shortest Path', done: false }] },
        { id: 's2', name: 'Calculus II', code: 'MATH202', instructor: 'Prof. Alan Brooks', credits: 4, targetGrade: 'A-', color: '#059669', syllabus: [{ id: 'sy3', topic: 'Integration Techniques', done: true }, { id: 'sy4', topic: 'Taylor Series', done: false }] },
        { id: 's3', name: 'Operating Systems', code: 'CS304', instructor: 'Dr. Priya Nair', credits: 3, targetGrade: 'A', color: '#7c3aed', syllabus: [{ id: 'sy5', topic: 'Processes & Threads', done: true }, { id: 'sy6', topic: 'Virtual Memory', done: false }] },
        { id: 's4', name: 'Physics', code: 'PHY150', instructor: 'Dr. Omar Hassan', credits: 3, targetGrade: 'B+', color: '#d97706', syllabus: [{ id: 'sy7', topic: 'Wave Optics', done: false }] },
        { id: 's5', name: 'Software Engineering', code: 'SE210', instructor: 'Prof. Elena Vance', credits: 3, targetGrade: 'A', color: '#e11d48', syllabus: [{ id: 'sy8', topic: 'Agile & Testing', done: true }] },
      ],
      goals: [
        { id: 'g1', title: 'Complete 25 Hours of Deep Study', category: 'Focus', current: 16, target: 25, unit: 'hours', deadline: nextWeek, milestones: [{ id: 'gm1', text: 'Finish Week 1 target (10h)', done: true }, { id: 'gm2', text: 'Reach 20h milestone', done: false }] },
        { id: 'g2', title: 'Solve 50 Algorithm Problems', category: 'Academic', current: 32, target: 50, unit: 'problems', deadline: inTwoWeeks, milestones: [{ id: 'gm3', text: '20 Array & String problems', done: true }, { id: 'gm4', text: '15 Graph problems', done: false }] },
      ],
      decks: [
        {
          id: 'd1',
          title: 'Big-O Time Complexities',
          subject: 'Data Structures',
          cards: [
            { id: 'fc1', front: 'Binary Search worst-case time complexity?', back: 'O(log n)', mastered: true },
            { id: 'fc2', front: 'Merge Sort worst-case time complexity?', back: 'O(n log n)', mastered: false },
            { id: 'fc3', front: 'Hash Table average lookup complexity?', back: 'O(1)', mastered: true },
          ],
        },
        {
          id: 'd2',
          title: 'OS Scheduling & Deadlocks',
          subject: 'Operating Systems',
          cards: [
            { id: 'fc4', front: 'Four Coffman conditions for deadlock?', back: 'Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait', mastered: false },
            { id: 'fc5', front: 'Which scheduling algorithm avoids starvation using aging?', back: 'Priority Scheduling with Aging', mastered: false },
          ],
        },
      ],
      quizzes: [
        {
          id: 'q1',
          title: 'Data Structures Mastery Quiz',
          subject: 'Data Structures',
          bestScore: 80,
          questions: [
            { q: 'Which data structure is used for Breadth-First Search (BFS)?', options: ['Stack', 'Queue', 'Min-Heap', 'Trie'], answer: 1 },
            { q: 'What is the height of a balanced binary tree with n nodes?', options: ['O(n)', 'O(log n)', 'O(n^2)', 'O(1)'], answer: 1 },
            { q: 'Which traversal of a BST yields elements in sorted order?', options: ['Preorder', 'Postorder', 'Inorder', 'Level-order'], answer: 2 },
          ],
        },
        {
          id: 'q2',
          title: 'Operating Systems Fundamentals',
          subject: 'Operating Systems',
          bestScore: 67,
          questions: [
            { q: 'Which memory segment is shared among threads of the same process?', options: ['Stack', 'Registers', 'Heap', 'Program Counter'], answer: 2 },
            { q: 'What problem does a TLB solve?', options: ['Disk fragmentation', 'Fast virtual-to-physical address translation', 'Deadlock detection', 'Process spawning'], answer: 1 },
            { q: 'Round Robin CPU scheduling relies heavily on:', options: ['Time Quantum', 'Burst Prediction', 'Shortest Job', 'Page Faults'], answer: 0 },
          ],
        },
      ],
      sessions: [
        { id: 'ses1', subject: 'Data Structures', minutes: 25, mode: 'Focus', date: today, score: '95%' },
        { id: 'ses2', subject: 'Calculus II', minutes: 50, mode: 'Deep Focus', date: yesterday, score: '92%' },
      ],
      weeklyPlan: {
        Monday: ['Finish DS Lab', '30m Flashcards'],
        Tuesday: ['Calculus problem set', 'OS reading'],
        Wednesday: ['Physics Lab Prep', 'Group sync'],
        Thursday: ['SE sprint review', 'Quiz practice'],
        Friday: ['Weekly review & cleanup'],
        Saturday: ['Mock Exam Practice'],
        Sunday: ['Plan next week'],
      },
      dailyBlocks: [
        { id: 'db1', time: '09:00', title: 'Data Structures Lecture', done: true },
        { id: 'db2', time: '14:00', title: 'Pomodoro Deep Focus: Binary Trees', done: false },
        { id: 'db3', time: '17:00', title: 'Review Flashcards & Quiz', done: false },
      ],
      exams: [
        { id: 'ex1', subject: 'Data Structures', title: 'Midterm Exam', date: nextWeek, room: 'Main Hall A', syllabus: 'Trees, Heaps, Graphs', readiness: 75, prepared: false },
        { id: 'ex2', subject: 'Calculus II', title: 'Unit 3 Test', date: inTwoWeeks, room: 'MATH-200', syllabus: 'Series & Polar Coords', readiness: 60, prepared: false },
      ],
      attendance: [
        { id: 'att1', subject: 'Data Structures', attended: 18, total: 20 },
        { id: 'att2', subject: 'Calculus II', attended: 15, total: 18 },
        { id: 'att3', subject: 'Operating Systems', attended: 10, total: 15 },
      ],
      budgetLimit: 400,
      expenses: [
        { id: 'exp1', title: 'Algorithms Textbook Rental', amount: 42.50, category: 'Books', date: today },
        { id: 'exp2', title: 'Campus Coffee & Lunch', amount: 14.75, category: 'Food', date: today },
        { id: 'exp3', title: 'Monthly Transit Pass', amount: 35.00, category: 'Transport', date: yesterday },
      ],
      library: [
        { id: 'lib1', title: 'Introduction to Algorithms (CLRS)', author: 'Cormen et al.', type: 'Book', status: 'Reading', link: 'https://mitpress.mit.edu' },
        { id: 'lib2', title: 'Operating Systems: Three Easy Pieces', author: 'Remzi Arpaci-Dusseau', type: 'PDF', status: 'Reading', link: 'https://ostep.org' },
        { id: 'lib3', title: 'Essence of Calculus Series', author: '3Blue1Brown', type: 'Video', status: 'Completed', link: 'https://youtube.com' },
      ],
      notifications: [
        { id: 'not1', title: 'Overdue Task Alert', message: 'Physics Optics Pre-Lab was due yesterday.', time: '10m ago', read: false, screen: 'overdue-tasks' },
        { id: 'not2', title: '14-Day Streak Active!', message: 'Complete 1 focus session today to keep your streak.', time: '1h ago', read: false, screen: 'streak' },
        { id: 'not3', title: 'Midterm in 6 Days', message: 'Data Structures Midterm syllabus readiness is at 75%.', time: '3h ago', read: false, screen: 'exam-planner' },
      ],
      streak: {
        current: 14,
        longest: 21,
        checkedInToday: false,
        history: Array.from({ length: 30 }, (_, i) => (i % 5 === 0 ? 1 : i % 3 === 0 ? 3 : 2)),
      },
      leaderboard: [
        { id: 'lb1', name: 'Sofia Lin', major: 'Computer Science', xp: 1820, streak: 19, cheered: false },
        { id: 'lb2', name: 'Marcus Vance', major: 'Electrical Eng.', xp: 1610, streak: 15, cheered: false },
        { id: 'lb3', name: 'Priya Sharma', major: 'Data Science', xp: 1410, streak: 11, cheered: false },
        { id: 'lb4', name: 'Liam O’Connor', major: 'Mathematics', xp: 1290, streak: 9, cheered: false },
      ],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const def = getDefaultState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
        return def;
      }
      const parsed = JSON.parse(raw);
      const def = getDefaultState();
      return Object.assign({}, def, parsed, {
        session: Object.assign({}, def.session, parsed.session || {}),
        settings: Object.assign({}, def.settings, parsed.settings || {}),
        streak: Object.assign({}, def.streak, parsed.streak || {}),
      });
    } catch (e) {
      const def = getDefaultState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
      return def;
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.setItem(THEME_KEY, state.settings.theme);
    } catch (e) {
      console.error('Failed saving state:', e);
    }
  }

  function getCurrentUser() {
    const email = state.session.currentUserEmail;
    return state.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase()) || state.users[0];
  }

  function uid(prefix) {
    return prefix + '_' + Math.random().toString(36).slice(2, 9);
  }

  function resetDemoData() {
    state = getDefaultState();
    state.session.isLoggedIn = true;
    saveState();
    return state;
  }

  global.StudyStore = {
    getState: () => state,
    saveState,
    getCurrentUser,
    uid,
    isoDateOffset,
    todayWeekday,
    resetDemoData,
  };
})(window);
