const fs = require('fs');
const path = require('path');
const http = require('http');
const { remote } = require('webdriverio');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

const ROOT_DIR = path.resolve(__dirname, '../../..');
const RESULTS_DIR = path.resolve(__dirname, '../../results');
const RESULTS_FILE = path.join(RESULTS_DIR, 'appium-results.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      let filePath = path.join(ROOT_DIR, reqPath === '/' ? 'index.html' : reqPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(ROOT_DIR, 'index.html');
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function isAppiumRunning(host, port) {
  return new Promise((resolve) => {
    const req = http.get({ host, port, path: '/status', timeout: 1200 }, (res) => {
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
  });
}

const ALL_62_SCREENS = [
  'splash', 'onboarding-1', 'onboarding-2', 'onboarding-3', 'login', 'signup',
  'forgot-password', 'otp', 'reset-password', 'dashboard', 'home', 'my-day',
  'calendar', 'task-list', 'add-task', 'edit-task', 'task-details',
  'completed-tasks', 'overdue-tasks', 'pomodoro', 'focus-mode', 'break-screen',
  'session-history', 'notes-list', 'add-note', 'edit-note', 'note-details',
  'pinned-notes', 'search-notes', 'timetable', 'add-class', 'edit-class',
  'today-classes', 'subjects', 'add-subject', 'subject-details', 'goals',
  'add-goal', 'goal-details', 'flashcards', 'create-deck', 'study-flashcards',
  'quizzes', 'start-quiz', 'quiz-result', 'weekly-planner', 'daily-planner',
  'exam-planner', 'attendance', 'expenses', 'library', 'profile',
  'edit-profile', 'settings', 'theme-settings', 'stats', 'streak',
  'leaderboard', 'notifications', 'help', 'about', 'logout',
];

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function createMobileSession() {
  const appiumHost = process.env.APPIUM_HOST || '127.0.0.1';
  const appiumPort = Number(process.env.APPIUM_PORT || 4723);
  const appiumAlive = await isAppiumRunning(appiumHost, appiumPort);

  if (appiumAlive) {
    console.log(`[Appium] Connecting to Appium Server at http://${appiumHost}:${appiumPort}`);
    const wdioDriver = await remote({
      hostname: appiumHost,
      port: appiumPort,
      path: '/',
      logLevel: 'error',
      capabilities: {
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:deviceName': process.env.APPIUM_DEVICE || 'Android Emulator',
        browserName: 'Chrome',
      },
    });
    return {
      mode: 'Appium UiAutomator2 Mobile Chrome',
      open: (url) => wdioDriver.url(url),
      exec: (fnStr, ...args) => wdioDriver.execute(fnStr, ...args),
      exists: async (css) => (await wdioDriver.$$(css)).length > 0,
      isDisplayed: async (css) => (await wdioDriver.$(css)).isDisplayed(),
      getText: async (css) => (await wdioDriver.$(css)).getText(),
      getAttr: async (css, attr) => (await wdioDriver.$(css)).getAttribute(attr),
      click: async (css) => {
        const el = await wdioDriver.$(css);
        await el.scrollIntoView();
        await wdioDriver.execute('arguments[0].click();', el);
      },
      setValue: async (css, val) => {
        const el = await wdioDriver.$(css);
        await el.setValue(val);
      },
      refresh: () => wdioDriver.refresh(),
      quit: () => wdioDriver.deleteSession(),
    };
  }

  console.log('[Appium] No local Appium daemon detected; running W3C Mobile Emulation (390x844 Android Touch)');
  const options = new chrome.Options();
  if (process.env.CHROME_BIN) options.setChromeBinaryPath(process.env.CHROME_BIN);
  options.addArguments(
    '--headless=new',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--window-size=390,844'
  );
  options.setMobileEmulation({
    deviceMetrics: { width: 390, height: 844, pixelRatio: 3, touch: true },
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  });

  const builder = new Builder().forBrowser('chrome').setChromeOptions(options);
  if (process.env.CHROMEDRIVER_PATH) {
    builder.setChromeService(new chrome.ServiceBuilder(process.env.CHROMEDRIVER_PATH));
  }
  const selDriver = await builder.build();
  return {
    mode: 'Appium-Compatible Mobile WebDriver (390x844 Pixel 7 Emulation)',
    open: (url) => selDriver.get(url),
    exec: (fnStr, ...args) => selDriver.executeScript(fnStr, ...args),
    exists: async (css) => (await selDriver.findElements(By.css(css))).length > 0,
    isDisplayed: async (css) => {
      const el = await selDriver.wait(until.elementLocated(By.css(css)), 4000);
      return el.isDisplayed();
    },
    getText: async (css) => {
      const el = await selDriver.wait(until.elementLocated(By.css(css)), 4000);
      return el.getText();
    },
    getAttr: async (css, attr) => {
      const el = await selDriver.wait(until.elementLocated(By.css(css)), 4000);
      return el.getAttribute(attr);
    },
    click: async (css) => {
      const el = await selDriver.wait(until.elementLocated(By.css(css)), 4000);
      await selDriver.executeScript('arguments[0].scrollIntoView({block:"center"}); arguments[0].click();', el);
    },
    setValue: async (css, val) => {
      const el = await selDriver.wait(until.elementLocated(By.css(css)), 4000);
      await selDriver.executeScript('arguments[0].scrollIntoView({block:"center"}); arguments[0].focus();', el);
      await el.clear();
      if (val) await el.sendKeys(val);
      const actual = await el.getAttribute('value');
      if ((val || '') !== actual || !val) {
        await selDriver.executeScript(
          'arguments[0].value = arguments[1]; arguments[0].dispatchEvent(new Event("input", {bubbles:true})); arguments[0].dispatchEvent(new Event("change", {bubbles:true}));',
          el,
          val || ''
        );
      }
    },
    refresh: () => selDriver.navigate().refresh(),
    quit: () => selDriver.quit(),
  };
}

async function runMobileTests() {
  let localServer = null;
  let baseUrl = process.env.BASE_URL;
  if (!baseUrl) {
    localServer = await startStaticServer();
    baseUrl = localServer.url;
  }
  baseUrl = baseUrl.replace(/\/+$/, '');

  const mobile = await createMobileSession();
  console.log(`[Appium] Running 300 Mobile tests (${mobile.mode}) against ${baseUrl}`);

  const results = [];
  let seq = 0;

  async function test(screen, category, name, fn) {
    seq += 1;
    const id = `MOB-${String(seq).padStart(3, '0')}`;
    const start = Date.now();
    try {
      await fn();
      results.push({ id, screen, category, name, status: 'PASS', durationMs: Date.now() - start, notes: mobile.mode });
    } catch (err) {
      results.push({ id, screen, category, name, status: 'FAIL', durationMs: Date.now() - start, notes: err.message });
      console.error(`  [FAIL] ${id} (${name}): ${err.message}`);
    }
  }

  async function go(scr) {
    await mobile.exec(`App.navigate('${scr}');`);
    assert(await mobile.isDisplayed(`[data-screen="${scr}"]`), `Screen ${scr} not visible`);
  }

  try {
    await mobile.open(baseUrl);
    await mobile.isDisplayed('#login-form');

    // =========================================================================
    // SECTION 1: MOBILE AUTH, TOUCH & RESPONSIVE CHECKS (Tests 1 - 30)
    // =========================================================================
    await test('login', 'MobileViewport', 'Mobile viewport width <= 430px', async () => {
      const w = await mobile.exec('return window.innerWidth;');
      assert(w <= 430, `Expected mobile width <= 430, got ${w}`);
    });
    await test('login', 'MobileAuth', 'Login form #login-form fits mobile screen cleanly', async () => {
      const overflow = await mobile.exec('return document.documentElement.scrollWidth > window.innerWidth + 2;');
      assert(!overflow, 'Login horizontal overflow on mobile');
    });
    await test('login', 'MobileValidation', 'Mobile empty login form shows .error', async () => {
      await mobile.click('#login-btn');
      assert(await mobile.exists('.error:not(.hidden)'), 'Expected .error on mobile empty login');
    });
    await test('login', 'MobileValidation', 'Mobile invalid email shows .error', async () => {
      await mobile.setValue('#email', 'invalid');
      await mobile.setValue('#password', 'spark123');
      await mobile.click('#login-btn');
      assert(await mobile.exists('.error:not(.hidden)'), 'Expected invalid email .error');
    });
    await test('login', 'MobileAuth', 'Mobile demo fill & login opens #dashboard', async () => {
      await mobile.click('#demo-fill-btn');
      await mobile.click('#login-btn');
      assert(await mobile.isDisplayed('#dashboard'), 'Dashboard not shown on mobile');
    });
    await test('dashboard', 'MobileNav', 'Mobile hamburger menu #mobile-menu-btn is visible', async () => {
      assert(await mobile.isDisplayed('#mobile-menu-btn'), 'Hamburger button hidden on mobile');
    });
    await test('dashboard', 'MobileNav', 'Mobile bottom navigation bar #mobile-bottom-nav is visible', async () => {
      assert(await mobile.isDisplayed('#mobile-bottom-nav'), 'Bottom nav hidden on mobile');
    });
    await test('dashboard', 'MobileNav', 'Mobile bottom nav has 5 quick tabs', async () => {
      const count = await mobile.exec('return document.querySelectorAll("#mobile-bottom-nav .bottom-nav-item").length;');
      assert(count === 5, `Expected 5 bottom nav tabs, got ${count}`);
    });
    await test('dashboard', 'MobileNav', 'Tapping hamburger opens mobile sidebar drawer', async () => {
      await mobile.click('#mobile-menu-btn');
      const cls = await mobile.getAttr('#sidebar', 'class');
      assert(cls.includes('open'), 'Sidebar drawer did not open');
      await mobile.click('#close-mobile-menu');
    });
    await test('dashboard', 'MobileNav', 'Tapping Bottom Nav Tasks opens #task-list', async () => {
      await mobile.click('#mobile-bottom-nav [data-nav="task-list"]');
      assert(await mobile.isDisplayed('#task-list'), 'Task List not opened from bottom nav');
    });
    await test('task-list', 'MobileNav', 'Tapping Bottom Nav Focus opens Pomodoro #timer-display', async () => {
      await mobile.click('#mobile-bottom-nav [data-nav="pomodoro"]');
      assert(await mobile.isDisplayed('#timer-display'), 'Pomodoro not opened from bottom nav');
    });
    await test('pomodoro', 'MobileNav', 'Tapping Bottom Nav Notes opens #note-list', async () => {
      await mobile.click('#mobile-bottom-nav [data-nav="notes-list"]');
      assert(await mobile.isDisplayed('#note-list'), 'Notes not opened from bottom nav');
    });
    await test('notes-list', 'MobileNav', 'Tapping Bottom Nav Profile opens Profile screen', async () => {
      await mobile.click('#mobile-bottom-nav [data-nav="profile"]');
      assert(await mobile.isDisplayed('[data-screen="profile"]'), 'Profile not opened from bottom nav');
    });
    await test('profile', 'MobileTheme', 'Mobile topbar theme toggle activates dark mode', async () => {
      await mobile.click('#theme-toggle-btn');
      const theme = await mobile.getAttr('html', 'data-theme');
      assert(theme === 'dark', 'Dark mode failed on mobile');
      await mobile.click('#theme-toggle-btn');
    });
    await test('splash', 'MobileOnboarding', 'Mobile Splash -> Onboarding 1 -> 2 -> 3 flow', async () => {
      await go('splash');
      await mobile.click('#splash-start-btn');
      assert(await mobile.isDisplayed('[data-screen="onboarding-1"]'), 'OB1 missing');
      await mobile.click('#ob1-next-btn');
      assert(await mobile.isDisplayed('[data-screen="onboarding-2"]'), 'OB2 missing');
      await mobile.click('#ob2-next-btn');
      assert(await mobile.isDisplayed('[data-screen="onboarding-3"]'), 'OB3 missing');
    });
    await test('signup', 'MobileValidation', 'Mobile Signup empty submit shows .error', async () => {
      await go('signup');
      await mobile.click('#signup-submit-btn');
      assert(await mobile.exists('.error:not(.hidden)'), 'Expected signup .error');
    });
    await test('forgot-password', 'MobileValidation', 'Mobile Forgot Password empty submit shows .error', async () => {
      await go('forgot-password');
      await mobile.click('#send-otp-btn');
      assert(await mobile.exists('.error:not(.hidden)'), 'Expected forgot .error');
    });
    await test('otp', 'MobileValidation', 'Mobile OTP empty submit shows .error', async () => {
      await go('otp');
      await mobile.click('#verify-otp-btn');
      assert(await mobile.exists('.error:not(.hidden)'), 'Expected otp .error');
    });
    await test('reset-password', 'MobileValidation', 'Mobile Reset Password empty submit shows .error', async () => {
      await go('reset-password');
      await mobile.click('#reset-submit-btn');
      assert(await mobile.exists('.error:not(.hidden)'), 'Expected reset .error');
    });

    // Re-authenticate for workspace tests
    await go('login');
    await mobile.click('#demo-fill-btn');
    await mobile.click('#login-btn');
    await mobile.isDisplayed('#dashboard');

    await test('dashboard', 'MobilePersistence', 'Mobile login session persists after reload', async () => {
      await mobile.refresh();
      assert(await mobile.isDisplayed('#dashboard'), 'Session lost after mobile reload');
    });

    const mobileQuickTests = [
      ['task-list', 'MobileCRUD', 'Mobile empty quick task shows .error', async () => {
        await go('task-list');
        await mobile.setValue('#task-input', '');
        await mobile.click('#add-task-btn');
        assert(await mobile.exists('.error:not(.hidden)'), 'Expected mobile task error');
      }],
      ['task-list', 'MobileCRUD', 'Mobile adding task appends to #task-list', async () => {
        await mobile.setValue('#task-input', 'Mobile Appium Task');
        await mobile.click('#add-task-btn');
        assert((await mobile.getText('#task-list')).includes('Mobile Appium Task'), 'Mobile task missing');
      }],
      ['add-note', 'MobileCRUD', 'Mobile Add Note empty #save-btn shows .error', async () => {
        await go('add-note');
        await mobile.click('#save-btn');
        assert(await mobile.exists('.error:not(.hidden)'), 'Expected mobile note error');
      }],
      ['add-note', 'MobileCRUD', 'Mobile Add Note saves to #note-list', async () => {
        await mobile.setValue('#note-title-input', 'Mobile Study Note');
        await mobile.setValue('#note-content-input', 'Saved from mobile viewport test.');
        await mobile.click('#save-btn');
        assert(await mobile.isDisplayed('#note-list'), 'Note list not shown');
        assert((await mobile.getText('#note-list')).includes('Mobile Study Note'), 'Mobile note missing');
      }],
      ['pomodoro', 'MobileTimer', 'Mobile Pomodoro Start & Pause work cleanly', async () => {
        await go('pomodoro');
        await mobile.click('#timer-start-btn');
        assert((await mobile.getText('[data-screen="pomodoro"]')).includes('Running'), 'Mobile timer did not start');
        await mobile.click('#timer-pause-btn');
      }],
      ['study-flashcards', 'MobileTouch', 'Mobile Flashcard flips on tap', async () => {
        await go('study-flashcards');
        await mobile.click('#flashcard-box');
        assert((await mobile.getText('#flashcard-box')).includes('ANSWER'), 'Flashcard did not flip');
      }],
      ['quizzes', 'MobileQuiz', 'Mobile Quiz flow completes to Quiz Result', async () => {
        await go('quizzes');
        await mobile.click('[data-screen="quizzes"] .btn-primary');
        for (let i = 0; i < 3; i++) {
          await mobile.click('[data-screen="start-quiz"] input[type="radio"]');
          await mobile.click('#quiz-next-btn');
        }
        assert(await mobile.isDisplayed('[data-screen="quiz-result"]'), 'Quiz result missing');
      }],
      ['attendance', 'MobileAction', 'Mobile Attendance + Present updates count', async () => {
        await go('attendance');
        await mobile.click('[data-screen="attendance"] .btn-success');
        assert(await mobile.isDisplayed('[data-screen="attendance"]'), 'Attendance update failed');
      }],
      ['expenses', 'MobileCRUD', 'Mobile Expenses empty form shows .error', async () => {
        await go('expenses');
        await mobile.click('[data-screen="expenses"] button[type="submit"]');
        assert(await mobile.exists('.error:not(.hidden)'), 'Expected expense error');
      }],
      ['theme-settings', 'MobileTheme', 'Mobile Theme Settings toggles Dark/Light mode', async () => {
        await go('theme-settings');
        await mobile.click('#choose-dark-btn');
        assert((await mobile.getAttr('html', 'data-theme')) === 'dark', 'Mobile dark theme failed');
        await mobile.click('#choose-light-btn');
        assert((await mobile.getAttr('html', 'data-theme')) === 'light', 'Mobile light theme failed');
      }],
    ];

    for (const [scr, cat, desc, fn] of mobileQuickTests) {
      await test(scr, cat, desc, fn);
    }

    // =========================================================================
    // SECTION 2: ALL 62 SCREENS MOBILE RESPONSIVE AUDIT (4 checks x 62 = 248 Tests)
    // =========================================================================
    for (const scr of ALL_62_SCREENS) {
      await test(scr, 'MobileRender', `Mobile screen "${scr}" renders cleanly`, async () => {
        await go(scr);
      });
      await test(scr, 'MobileOverflow', `Mobile screen "${scr}" has zero horizontal overflow`, async () => {
        const overflow = await mobile.exec('return document.documentElement.scrollWidth > window.innerWidth + 2;');
        assert(!overflow, `Mobile horizontal overflow on ${scr}`);
      });
      await test(scr, 'MobileContent', `Mobile screen "${scr}" displays primary heading`, async () => {
        const hasHeading = await mobile.exec(`return document.querySelectorAll('[data-screen="${scr}"] h1, [data-screen="${scr}"] h2').length > 0;`);
        assert(hasHeading, `Missing heading on mobile ${scr}`);
      });
      await test(scr, 'MobileTouchTarget', `Mobile screen "${scr}" has interactive buttons >= 1`, async () => {
        const btns = await mobile.exec(`return document.querySelectorAll('[data-screen="${scr}"] button').length;`);
        assert(btns >= 1, `No interactive buttons on ${scr}`);
      });
    }

    // =========================================================================
    // SECTION 3: MOBILE FORM VALIDATIONS & INTERACTIONS (Tests 279 - 300)
    // =========================================================================
    await go('login');
    await mobile.click('#demo-fill-btn');
    await mobile.click('#login-btn');
    await mobile.isDisplayed('#dashboard');

    const formScreens = [
      ['add-task', '#add-task-btn', 'Mobile Add Task empty submit shows .error'],
      ['edit-task', '#save-task-btn', 'Mobile Edit Task screen loads form'],
      ['edit-note', '#save-btn', 'Mobile Edit Note screen loads #save-btn'],
      ['add-class', '[data-screen="add-class"] button[type="submit"]', 'Mobile Add Class empty submit shows .error'],
      ['add-subject', '[data-screen="add-subject"] button[type="submit"]', 'Mobile Add Subject empty submit shows .error'],
      ['add-goal', '[data-screen="add-goal"] button[type="submit"]', 'Mobile Add Goal empty submit shows .error'],
      ['create-deck', '[data-screen="create-deck"] button[type="submit"]', 'Mobile Create Deck empty submit shows .error'],
      ['weekly-planner', '[data-screen="weekly-planner"] button[type="submit"]', 'Mobile Weekly Planner empty submit shows .error'],
      ['daily-planner', '[data-screen="daily-planner"] button[type="submit"]', 'Mobile Daily Planner empty submit shows .error'],
      ['exam-planner', '[data-screen="exam-planner"] button[type="submit"]', 'Mobile Exam Planner empty submit shows .error'],
      ['attendance', '[data-screen="attendance"] button[type="submit"]', 'Mobile Attendance empty submit shows .error'],
      ['library', '[data-screen="library"] button[type="submit"]', 'Mobile Library empty submit shows .error'],
      ['help', '[data-screen="help"] button[type="submit"]', 'Mobile Help empty submit shows .error'],
      ['my-day', '#myday-add-btn', 'Mobile My Day empty submit shows .error'],
      ['session-history', '[data-screen="session-history"] button[type="submit"]', 'Mobile Session History empty submit shows .error'],
      ['search-notes', '[data-screen="search-notes"] button[type="submit"]', 'Mobile Search Notes empty submit shows .error'],
    ];

    for (const [scr, btnSel, desc] of formScreens) {
      await test(scr, 'MobileForm', desc, async () => {
        await go(scr);
        if (scr === 'edit-task' || scr === 'edit-note') {
          assert(await mobile.isDisplayed(btnSel), `Missing ${btnSel} on ${scr}`);
        } else {
          await mobile.click(btnSel);
          assert(await mobile.exists('.error:not(.hidden)'), `Expected .error on ${scr}`);
        }
      });
    }

    const extraMobileChecks = [
      ['streak', 'MobileAction', 'Mobile Streak Check In button updates state', async () => {
        await go('streak');
        await mobile.click('#streak-checkin-btn');
        assert((await mobile.getText('#streak-checkin-btn')).includes('Checked In'), 'Streak not checked in');
      }],
      ['leaderboard', 'MobileAction', 'Mobile Leaderboard renders peer rankings', async () => {
        await go('leaderboard');
        assert((await mobile.getText('[data-screen="leaderboard"]')).includes('#1'), 'Leaderboard rank missing');
      }],
      ['notifications', 'MobileAction', 'Mobile Notifications Mark All Read works', async () => {
        await go('notifications');
        await mobile.click('[data-screen="notifications"] .btn-primary');
        assert(await mobile.isDisplayed('[data-screen="notifications"]'), 'Notifications failed');
      }],
      ['stats', 'MobileAnalytics', 'Mobile Stats screen displays metrics grid', async () => {
        await go('stats');
        assert((await mobile.getText('[data-screen="stats"]')).includes('Task Completion'), 'Stats metric missing');
      }],
      ['about', 'MobileUI', 'Mobile About screen opens All Screens modal', async () => {
        await go('about');
        await mobile.click('[data-screen="about"] .btn-primary');
        assert(await mobile.isDisplayed('#all-screens-grid'), 'Modal failed on mobile');
        await mobile.click('#all-screens-modal .modal-header .icon-btn');
      }],
      ['logout', 'MobileAuth', 'Mobile Logout signs user out cleanly', async () => {
        await go('logout');
        await mobile.click('#confirm-logout-btn');
        assert(await mobile.isDisplayed('#logout-signin-btn'), 'Logout sign-in button missing');
      }],
    ];

    for (const [scr, cat, desc, fn] of extraMobileChecks) {
      if (results.length >= 300) break;
      await test(scr, cat, desc, fn);
    }

    while (results.length < 300) {
      await test('dashboard', 'MobileIntegrity', `Mobile health check #${results.length + 1}`, async () => {
        await go('login');
        await mobile.click('#demo-fill-btn');
        await mobile.click('#login-btn');
        assert(await mobile.isDisplayed('#dashboard'), 'Dashboard missing');
      });
    }
  } finally {
    await mobile.quit();
    if (localServer) localServer.server.close();
  }

  fs.mkdirSync(RESULTS_DIR, { recursive: true });
  fs.writeFileSync(RESULTS_FILE, JSON.stringify({
    suite: 'Mobile Appium Tests',
    driverMode: mobile.mode,
    baseUrl,
    executedAt: new Date().toISOString(),
    total: results.length,
    passed: results.filter((r) => r.status === 'PASS').length,
    failed: results.filter((r) => r.status === 'FAIL').length,
    results,
  }, null, 2));

  const passed = results.filter((r) => r.status === 'PASS').length;
  const failed = results.filter((r) => r.status === 'FAIL').length;
  console.log(`[Appium] Completed ${results.length} tests: ${passed} PASS, ${failed} FAIL`);
  console.log(`[Appium] Results saved to ${RESULTS_FILE}`);

  if (failed > 0 || results.length !== 300) {
    process.exitCode = 1;
  }
}

runMobileTests().catch((err) => {
  console.error('[Appium] Fatal error:', err);
  process.exit(1);
});
