import { TactileFeedback } from '/sound.js';

const feedback = new TactileFeedback();
const THEME_KEY = 'cc_theme';

const state = {
  run: null,
  catalog: null,
  selectedProblemId: 'two-sum',
  selectedLanguage: 'javascript',
  selectedCategoryFilter: 'all',
  selectedCompanyFilter: 'all',
  searchQuery: '',
  activeLeftTab: 'description',
  activeTestCaseIdx: 0,
  testResults: null,
  testsPassedForCode: false,
  codeDrafts: {},
  customTitle: '',
  customCompany: '',
  customPrompt: '',
  visFrames: [],
  visIndex: 0,
  visTimer: null,
  loading: false,
  pendingSubmission: null,
  toastTimer: null
};

const els = {
  browserTabStrip: document.getElementById('browser-tab-strip'),
  aiStatusPill: document.getElementById('ai-status-pill'),
  aiStatusText: document.getElementById('ai-status-text'),
  themeToggleBtn: document.getElementById('theme-toggle-btn'),
  themeIcon: document.getElementById('theme-icon'),
  themeLabel: document.getElementById('theme-label'),
  soundToggleBtn: document.getElementById('sound-toggle-btn'),
  soundIcon: document.getElementById('sound-icon'),
  soundLabel: document.getElementById('sound-label'),
  helpBotToggleBtn: document.getElementById('help-bot-toggle-btn'),
  questionSearchInput: document.getElementById('question-search-input'),
  categoryFilterSelect: document.getElementById('category-filter-select'),
  companyFilterSelect: document.getElementById('company-filter-select'),
  turnCounterText: document.getElementById('turn-counter-text'),
  hintCounterBadge: document.getElementById('hint-counter-badge'),
  tutorMsgCount: document.getElementById('tutor-msg-count'),
  leftTabs: document.querySelectorAll('[data-left-tab]'),
  leftPanels: {
    description: document.getElementById('left-panel-description'),
    companies: document.getElementById('left-panel-companies'),
    visualizer: document.getElementById('left-panel-visualizer'),
    tutor: document.getElementById('left-panel-tutor')
  },
  problemHeading: document.getElementById('problem-heading'),
  problemDiffBadge: document.getElementById('problem-diff-badge'),
  problemCatBadge: document.getElementById('problem-cat-badge'),
  mostAskedBadge: document.getElementById('most-asked-badge'),
  problemCompanyPills: document.getElementById('problem-company-pills'),
  problemOverview: document.getElementById('problem-overview'),
  customProblemPanel: document.getElementById('custom-problem-panel'),
  customTitleInput: document.getElementById('custom-title-input'),
  customCompanyInput: document.getElementById('custom-company-input'),
  customPromptInput: document.getElementById('custom-prompt-input'),
  examplesBoard: document.getElementById('examples-board'),
  constraintsList: document.getElementById('constraints-list'),
  taskItemsList: document.getElementById('task-items-list'),
  companiesDirectory: document.getElementById('companies-directory'),
  companyProblemList: document.getElementById('company-problem-list'),
  visPrevBtn: document.getElementById('vis-prev-btn'),
  visPlayBtn: document.getElementById('vis-play-btn'),
  visNextBtn: document.getElementById('vis-next-btn'),
  visResetBtn: document.getElementById('vis-reset-btn'),
  visSpeedSelect: document.getElementById('vis-speed-select'),
  visProgressFill: document.getElementById('vis-progress-fill'),
  visStepBadge: document.getElementById('vis-step-badge'),
  visStepTitle: document.getElementById('vis-step-title'),
  visArrayTrack: document.getElementById('vis-array-track'),
  visStateVars: document.getElementById('vis-state-vars'),
  visStepNote: document.getElementById('vis-step-note'),
  conversationLog: document.getElementById('conversation-log'),
  summarySection: document.getElementById('summary-section'),
  languagePills: document.getElementById('language-pills'),
  resetCodeBtn: document.getElementById('reset-code-btn'),
  showSolutionBtn: document.getElementById('show-solution-btn'),
  codeInput: document.getElementById('code-input'),
  answerInput: document.getElementById('answer-input'),
  errorBanner: document.getElementById('error-banner'),
  errorBannerTitle: document.getElementById('error-banner-title'),
  errorBannerMessage: document.getElementById('error-banner-message'),
  retryAiBtn: document.getElementById('retry-ai-btn'),
  useFallbackBtn: document.getElementById('use-fallback-btn'),
  testGateStatus: document.getElementById('test-gate-status'),
  testGateText: document.getElementById('test-gate-text'),
  runTestsBtn: document.getElementById('run-tests-btn'),
  submitAnswerBtn: document.getElementById('submit-answer-btn'),
  submitBtnText: document.getElementById('submit-btn-text'),
  consoleSummaryPill: document.getElementById('console-summary-pill'),
  testcaseTabs: document.getElementById('testcase-tabs'),
  testcaseDetail: document.getElementById('testcase-detail'),
  helpChatbotDrawer: document.getElementById('help-chatbot-drawer'),
  closeChatbotBtn: document.getElementById('close-chatbot-btn'),
  chatbotMessages: document.getElementById('chatbot-messages'),
  chatbotForm: document.getElementById('chatbot-form'),
  chatbotInput: document.getElementById('chatbot-input'),
  toast: document.getElementById('visual-feedback-toast')
};

init();

async function init() {
  initTheme();
  bindEvents();
  renderSoundToggle();

  try {
    const [healthRes, startRes] = await Promise.all([
      fetch('/api/health'),
      fetch('/api/run/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemId: 'two-sum', language: 'javascript' })
      })
    ]);

    const health = await healthRes.json();
    const startData = await startRes.json();

    state.catalog = health.catalog;
    state.run = startData.run;
    state.selectedProblemId = startData.run.problemId;
    state.selectedLanguage = startData.run.language;

    renderAIStatus(health);
    populateCategoryFilter();
    populateCompanyFilter();
    renderBrowserTabs();
    renderLanguagePills();
    renderDescriptionPane();
    renderCompaniesDirectory();
    syncEditorCode();
    renderTestCasesConsole();
    await loadVisualizerFrames();
    renderRun();
  } catch {
    showErrorBanner({
      title: 'Server unreachable',
      message: 'Start the Node server and reload this page.',
      showActions: false
    });
  }
}

function initTheme() {
  let saved = 'light';
  try {
    saved = window.localStorage.getItem(THEME_KEY) || 'light';
  } catch {
    saved = 'light';
  }
  applyTheme(saved === 'dark' ? 'dark' : 'light');
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const isDark = theme === 'dark';
  els.themeToggleBtn.setAttribute('aria-pressed', String(isDark));
  els.themeIcon.textContent = isDark ? '🌙' : '☀️';
  els.themeLabel.textContent = isDark ? 'Dark' : 'Bright';
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

function bindEvents() {
  els.themeToggleBtn.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    applyTheme(cur === 'dark' ? 'light' : 'dark');
    feedback.notify('pin');
  });

  els.soundToggleBtn.addEventListener('click', () => {
    feedback.setEnabled(!feedback.isEnabled());
    renderSoundToggle();
    showToast(feedback.isEnabled() ? 'Touch sound ON (Loud tactile click)' : 'Touch sound OFF');
  });

  els.helpBotToggleBtn.addEventListener('click', () => {
    const open = els.helpChatbotDrawer.hidden;
    els.helpChatbotDrawer.hidden = !open;
    els.helpBotToggleBtn.setAttribute('aria-expanded', String(open));
    feedback.notify('tap');
    if (open) els.chatbotInput.focus();
  });

  els.closeChatbotBtn.addEventListener('click', () => {
    els.helpChatbotDrawer.hidden = true;
    els.helpBotToggleBtn.setAttribute('aria-expanded', 'false');
    feedback.notify('tap');
  });

  els.leftTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      feedback.notify('tap');
      switchLeftTab(tab.dataset.leftTab);
    });
  });

  els.questionSearchInput.addEventListener('input', () => {
    state.searchQuery = els.questionSearchInput.value.trim().toLowerCase();
    renderBrowserTabs();
    renderCompaniesDirectory();
  });

  els.categoryFilterSelect.addEventListener('change', () => {
    feedback.notify('tap');
    state.selectedCategoryFilter = els.categoryFilterSelect.value;
    renderBrowserTabs();
    renderCompaniesDirectory();
  });

  els.companyFilterSelect.addEventListener('change', () => {
    feedback.notify('tap');
    state.selectedCompanyFilter = els.companyFilterSelect.value;
    renderBrowserTabs();
    renderCompaniesDirectory();
  });

  els.codeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = els.codeInput.selectionStart;
      const end = els.codeInput.selectionEnd;
      els.codeInput.value = `${els.codeInput.value.slice(0, s)}  ${els.codeInput.value.slice(end)}`;
      els.codeInput.selectionStart = els.codeInput.selectionEnd = s + 2;
      onCodeChanged();
    }
  });

  els.codeInput.addEventListener('input', onCodeChanged);

  els.resetCodeBtn.addEventListener('click', () => {
    const prob = getActiveProblem();
    const starter = prob?.starterCode?.[state.selectedLanguage] || '';
    state.codeDrafts[`${state.selectedProblemId}:${state.selectedLanguage}`] = starter;
    els.codeInput.value = starter;
    invalidateTestGate();
    showToast('Starter code restored');
  });

  els.customTitleInput.addEventListener('input', () => {
    state.customTitle = els.customTitleInput.value;
  });
  els.customCompanyInput.addEventListener('input', () => {
    state.customCompany = els.customCompanyInput.value;
  });
  els.customPromptInput.addEventListener('input', () => {
    state.customPrompt = els.customPromptInput.value;
  });

  els.runTestsBtn.addEventListener('click', handleRunTests);
  els.submitAnswerBtn.addEventListener('click', () => {
    submitTurn({
      message: els.answerInput.value,
      code: els.codeInput.value,
      intent: 'submit',
      allowFallback: false
    });
  });

  els.showSolutionBtn.addEventListener('click', () => {
    submitTurn({
      message: 'Show Solution',
      code: els.codeInput.value,
      intent: 'show_solution',
      allowFallback: false
    });
  });

  els.retryAiBtn.addEventListener('click', () => {
    if (!state.pendingSubmission) return;
    submitTurn({ ...state.pendingSubmission, allowFallback: false });
  });

  els.useFallbackBtn.addEventListener('click', () => {
    if (!state.pendingSubmission) return;
    submitTurn({ ...state.pendingSubmission, allowFallback: true });
  });

  // Visualizer controls
  els.visPrevBtn.addEventListener('click', () => {
    feedback.notify('tap');
    stepVisualizer(-1);
  });
  els.visNextBtn.addEventListener('click', () => {
    feedback.notify('tap');
    stepVisualizer(1);
  });
  els.visResetBtn.addEventListener('click', () => {
    feedback.notify('tap');
    stopVisPlay();
    state.visIndex = 0;
    renderVisualizer();
  });
  els.visPlayBtn.addEventListener('click', () => {
    feedback.notify('tap');
    toggleVisPlay();
  });

  // Help Chatbot
  document.querySelectorAll('.chat-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      feedback.notify('send');
      sendHelpChat(chip.dataset.chatQ);
    });
  });
  els.chatbotForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = els.chatbotInput.value.trim();
    if (!q) return;
    feedback.notify('send');
    els.chatbotInput.value = '';
    sendHelpChat(q);
  });
}

function onCodeChanged() {
  state.codeDrafts[`${state.selectedProblemId}:${state.selectedLanguage}`] = els.codeInput.value;
  invalidateTestGate();
}

function invalidateTestGate() {
  state.testsPassedForCode = false;
  state.testResults = null;
  els.submitAnswerBtn.disabled = true;
  els.testGateStatus.classList.remove('is-unlocked');
  els.testGateText.textContent = 'Run all test cases to unlock Submit';
  els.consoleSummaryPill.textContent = 'Edited — Run Tests';
  renderTestCasesConsole();
}

function switchLeftTab(tabId) {
  state.activeLeftTab = tabId;
  els.leftTabs.forEach((btn) => {
    const active = btn.dataset.leftTab === tabId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  Object.entries(els.leftPanels).forEach(([key, panel]) => {
    panel.hidden = key !== tabId;
  });
}

function getActiveProblem() {
  return state.catalog?.problems?.find((p) => p.id === state.selectedProblemId) || null;
}

function getFilteredProblems() {
  if (!state.catalog) return [];
  return state.catalog.problems.filter((p) => {
    const matchesCategory =
      state.selectedCategoryFilter === 'all' ||
      p.id === 'custom' ||
      p.category === state.selectedCategoryFilter;
    const matchesCompany =
      state.selectedCompanyFilter === 'all' ||
      p.id === 'custom' ||
      (p.askedCompanies || []).includes(state.selectedCompanyFilter);
    const q = state.searchQuery;
    const matchesQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.askedCompanies || []).some((c) => c.toLowerCase().includes(q));
    return matchesCategory && matchesCompany && matchesQuery;
  });
}

function populateCategoryFilter() {
  if (!state.catalog) return;
  els.categoryFilterSelect.innerHTML = '<option value="all">All Topics</option>';
  for (const cat of state.catalog.categories || []) {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    els.categoryFilterSelect.appendChild(opt);
  }
}

function populateCompanyFilter() {
  if (!state.catalog) return;
  els.companyFilterSelect.innerHTML = '<option value="all">All Companies</option>';
  for (const c of state.catalog.askedCompanies || []) {
    const opt = document.createElement('option');
    opt.value = c.name;
    opt.textContent = `${c.name} (${c.count})`;
    els.companyFilterSelect.appendChild(opt);
  }
}

function renderBrowserTabs() {
  const problems = getFilteredProblems();
  els.browserTabStrip.innerHTML = '';

  for (const p of problems) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.className = 'browser-tab';
    const isActive = p.id === state.selectedProblemId;
    if (isActive) btn.classList.add('is-active');
    btn.setAttribute('aria-selected', String(isActive));

    if (p.mostAsked) {
      const star = document.createElement('span');
      star.className = 'tab-star';
      star.textContent = '★';
      star.title = 'Most asked by top companies';
      btn.appendChild(star);
    }

    const label = document.createElement('span');
    label.textContent = p.id === 'custom' ? '+ Custom' : `${p.number}. ${p.title}`;
    btn.appendChild(label);
    btn.addEventListener('click', () => switchProblem(p.id));
    els.browserTabStrip.appendChild(btn);
  }
}

function renderLanguagePills() {
  if (!state.catalog) return;
  els.languagePills.innerHTML = '';
  for (const lang of state.catalog.languages) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lang-pill';
    if (lang.id === state.selectedLanguage) btn.classList.add('is-selected');
    btn.textContent = lang.shortLabel;
    btn.title = lang.label;
    btn.addEventListener('click', () => switchLanguage(lang.id));
    els.languagePills.appendChild(btn);
  }
}

async function switchProblem(problemId) {
  if (state.loading || problemId === state.selectedProblemId) return;
  feedback.notify('tap');
  stopVisPlay();
  state.selectedProblemId = problemId;
  state.activeTestCaseIdx = 0;
  state.testResults = null;
  state.testsPassedForCode = false;

  renderBrowserTabs();
  renderDescriptionPane();
  syncEditorCode();
  invalidateTestGate();
  await loadVisualizerFrames();
  await resetRunForCurrentSelection();
}

async function switchLanguage(langId) {
  if (state.loading || langId === state.selectedLanguage) return;
  feedback.notify('tap');
  state.codeDrafts[`${state.selectedProblemId}:${state.selectedLanguage}`] = els.codeInput.value;
  state.selectedLanguage = langId;
  renderLanguagePills();
  syncEditorCode();
  invalidateTestGate();

  if (state.run && state.run.status === 'active') {
    const langRes = await fetch('/api/run/language', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        runId: state.run.runId,
        stateToken: state.run.stateToken,
        language: langId
      })
    }).catch(() => null);
    if (langRes && langRes.ok) {
      const langData = await langRes.json().catch(() => null);
      if (langData?.run) state.run = langData.run;
    }
  }
  showToast(`Switched to ${langId}`);
}

function renderDescriptionPane() {
  const prob = getActiveProblem();
  if (!prob) return;

  els.problemHeading.textContent =
    prob.id === 'custom' ? 'Custom Coding Question' : `${prob.number}. ${prob.title}`;

  els.problemDiffBadge.textContent = prob.difficulty;
  els.problemDiffBadge.className = `diff-badge ${
    prob.difficulty === 'Medium' ? 'diff-medium' : 'diff-easy'
  }`;
  els.problemCatBadge.textContent = prob.category;
  els.mostAskedBadge.hidden = !prob.mostAsked;

  els.problemCompanyPills.innerHTML = '';
  for (const company of prob.askedCompanies || []) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'company-pill';
    chip.textContent = company;
    chip.addEventListener('click', () => {
      if (prob.id !== 'custom') {
        state.selectedCompanyFilter = company;
        els.companyFilterSelect.value = company;
        renderCompaniesDirectory();
        switchLeftTab('companies');
      }
    });
    els.problemCompanyPills.appendChild(chip);
  }

  els.problemOverview.textContent = prob.overview;
  els.customProblemPanel.hidden = prob.id !== 'custom';

  els.examplesBoard.innerHTML = '';
  for (const ex of prob.examples || []) {
    const div = document.createElement('div');
    div.className = 'example-card';
    div.innerHTML = `<div class="example-line"><strong>Input:</strong> ${escapeHtml(ex.input)}</div>
      <div class="example-line"><strong>Output:</strong> ${escapeHtml(ex.output)}</div>
      ${ex.note ? `<div class="example-note">${escapeHtml(ex.note)}</div>` : ''}`;
    els.examplesBoard.appendChild(div);
  }

  els.constraintsList.innerHTML = '';
  for (const c of prob.constraints || []) {
    const li = document.createElement('li');
    li.textContent = c;
    els.constraintsList.appendChild(li);
  }

  els.taskItemsList.innerHTML = '';
  for (const t of prob.taskItems || []) {
    const li = document.createElement('li');
    li.textContent = t;
    els.taskItemsList.appendChild(li);
  }
}

function renderCompaniesDirectory() {
  if (!state.catalog) return;
  els.companiesDirectory.innerHTML = '';

  const allBtn = document.createElement('button');
  allBtn.type = 'button';
  allBtn.className = `company-dir-btn ${state.selectedCompanyFilter === 'all' ? 'is-selected' : ''}`;
  allBtn.textContent = 'All Companies';
  allBtn.addEventListener('click', () => {
    state.selectedCompanyFilter = 'all';
    els.companyFilterSelect.value = 'all';
    renderBrowserTabs();
    renderCompaniesDirectory();
  });
  els.companiesDirectory.appendChild(allBtn);

  for (const c of state.catalog.askedCompanies || []) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `company-dir-btn ${state.selectedCompanyFilter === c.name ? 'is-selected' : ''}`;
    btn.textContent = `${c.name} (${c.count})`;
    btn.addEventListener('click', () => {
      state.selectedCompanyFilter = c.name;
      els.companyFilterSelect.value = c.name;
      renderBrowserTabs();
      renderCompaniesDirectory();
    });
    els.companiesDirectory.appendChild(btn);
  }

  els.companyProblemList.innerHTML = '';
  for (const prob of getFilteredProblems()) {
    if (prob.id === 'custom') continue;
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'company-prob-item';
    item.innerHTML = `<span><strong>${prob.number}. ${escapeHtml(prob.title)}</strong> ${
      prob.mostAsked ? '· ★ Most Asked' : ''
    }<br><span class="muted-sm">${escapeHtml(prob.askedCompanies.join(', '))}</span></span>
      <span class="diff-badge ${prob.difficulty === 'Medium' ? 'diff-medium' : 'diff-easy'}">${prob.difficulty}</span>`;
    item.addEventListener('click', async () => {
      await switchProblem(prob.id);
      switchLeftTab('description');
    });
    els.companyProblemList.appendChild(item);
  }
}

function syncEditorCode() {
  const prob = getActiveProblem();
  const key = `${state.selectedProblemId}:${state.selectedLanguage}`;
  if (state.codeDrafts[key] === undefined) {
    state.codeDrafts[key] = prob?.starterCode?.[state.selectedLanguage] || '';
  }
  els.codeInput.value = state.codeDrafts[key];
}

/* Code Visualizer */
async function loadVisualizerFrames() {
  try {
    const res = await fetch(`/api/visualizer?problemId=${encodeURIComponent(state.selectedProblemId)}`);
    const data = await res.json();
    state.visFrames = data.frames || [];
    state.visIndex = 0;
    renderVisualizer();
  } catch {
    state.visFrames = [];
  }
}

function stepVisualizer(delta) {
  if (!state.visFrames.length) return;
  state.visIndex = Math.max(0, Math.min(state.visFrames.length - 1, state.visIndex + delta));
  renderVisualizer();
}

function toggleVisPlay() {
  if (state.visTimer) {
    stopVisPlay();
    return;
  }
  if (state.visIndex >= state.visFrames.length - 1) {
    state.visIndex = 0;
  }
  els.visPlayBtn.textContent = '⏸ Pause';
  const delay = Number.parseInt(els.visSpeedSelect?.value || '950', 10) || 950;
  state.visTimer = setInterval(() => {
    if (state.visIndex >= state.visFrames.length - 1) {
      stopVisPlay();
      feedback.notify('complete');
      return;
    }
    state.visIndex += 1;
    feedback.notify('tap');
    renderVisualizer();
  }, delay);
}

function stopVisPlay() {
  if (state.visTimer) {
    clearInterval(state.visTimer);
    state.visTimer = null;
  }
  els.visPlayBtn.textContent = '▶ Play';
}

function renderVisualizer() {
  const frame = state.visFrames[state.visIndex];
  if (!frame) return;

  const pct = state.visFrames.length > 1
    ? Math.round(((state.visIndex + 1) / state.visFrames.length) * 100)
    : 100;
  if (els.visProgressFill) {
    els.visProgressFill.style.width = `${pct}%`;
  }

  els.visStepBadge.textContent = `Step ${frame.step} / ${state.visFrames.length}`;
  els.visStepTitle.textContent = frame.title;
  els.visStepNote.textContent = frame.note;

  els.visArrayTrack.innerHTML = '';
  const activeSet = new Set(frame.activeIndices || []);
  const arr = frame.array || [];
  const numericVals = arr.filter((v) => typeof v === 'number' && Number.isFinite(v));
  const maxAbs = numericVals.length ? Math.max(...numericVals.map((v) => Math.abs(v)), 1) : 1;

  arr.forEach((val, idx) => {
    const cell = document.createElement('div');
    cell.className = `vis-cell ${activeSet.has(idx) ? 'is-active' : ''}`;
    const ptrText = frame.pointerLabels?.[idx] || '';
    const ptrHtml = ptrText
      ? `<span class="vis-ptr"><span class="vis-ptr-pill">▲ ${escapeHtml(ptrText)}</span></span>`
      : '<span class="vis-ptr"></span>';

    const barHtml =
      typeof val === 'number' && Number.isFinite(val)
        ? `<div class="vis-bar" style="height:${Math.max(8, Math.round((Math.abs(val) / maxAbs) * 34))}px"></div>`
        : '';

    cell.innerHTML = `${ptrHtml}
      ${barHtml}
      <span class="vis-val">${escapeHtml(String(val))}</span>
      <span class="vis-idx">${idx}</span>`;
    els.visArrayTrack.appendChild(cell);
  });

  els.visStateVars.innerHTML = '';
  for (const [k, v] of Object.entries(frame.statePanel || {})) {
    const box = document.createElement('div');
    box.className = 'vis-var-box';
    box.innerHTML = `<strong>${escapeHtml(k)}:</strong> ${escapeHtml(String(v))}`;
    els.visStateVars.appendChild(box);
  }
}

/* Test Execution & Strict Submit Gate */
async function handleRunTests() {
  if (!state.run || state.loading) return;
  const prob = getActiveProblem();
  const code = els.codeInput.value;
  hideErrorBanner();
  els.runTestsBtn.disabled = true;
  els.runTestsBtn.textContent = 'Running…';
  feedback.notify('send');

  try {
    let clientResults = null;
    if (state.selectedLanguage === 'javascript' && (prob?.testCases?.length || 0) > 0) {
      clientResults = await executeJsInWorker({
        code,
        entryFunction: prob.entryFunction,
        testCases: prob.testCases
      });
    }

    const res = await fetch('/api/run/verify-tests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        runId: state.run.runId,
        stateToken: state.run.stateToken,
        code,
        language: state.selectedLanguage,
        customProblem:
          state.selectedProblemId === 'custom'
            ? {
                title: state.customTitle,
                company: state.customCompany,
                prompt: state.customPrompt
              }
            : undefined,
        clientResults
      })
    });
    const data = await res.json();
    state.run = data.run;
    state.testResults = data.verification;
    state.testsPassedForCode = Boolean(data.verification?.allPassed);

    renderTestCasesConsole();
    updateTestGateUI();

    if (state.testsPassedForCode) {
      feedback.notify('complete');
      showToast('All test cases passed! Submit unlocked.');
    } else {
      feedback.notify('error');
      showToast('Some test cases failed — fix before submitting.');
    }
  } catch {
    feedback.notify('error');
    showErrorBanner({
      title: 'Test Runner Error',
      message: 'Could not run verification right now.',
      showActions: false
    });
  } finally {
    els.runTestsBtn.disabled = false;
    els.runTestsBtn.textContent = '▶ Run Tests';
  }
}

function executeJsInWorker({ code, entryFunction, testCases }) {
  return new Promise((resolve) => {
    const worker = new Worker('/testWorker.js');
    const timer = setTimeout(() => {
      worker.terminate();
      resolve(
        testCases.map((tc) => ({
          id: tc.id,
          passed: false,
          actual: 'Time Limit Exceeded (possible infinite loop)'
        }))
      );
    }, 1500);

    worker.onmessage = (e) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(e.data?.results || []);
    };
    worker.onerror = (err) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(
        testCases.map((tc) => ({
          id: tc.id,
          passed: false,
          actual: `Worker Error: ${err?.message || 'Execution error'}`
        }))
      );
    };
    worker.postMessage({ code, entryFunction, testCases });
  });
}

function updateTestGateUI() {
  const completed = state.run?.status === 'completed';
  const unlocked = state.testsPassedForCode && !completed;
  els.submitAnswerBtn.disabled = !unlocked || state.loading;
  els.testGateStatus.classList.toggle('is-unlocked', unlocked);
  if (completed) {
    els.testGateText.textContent = 'Run completed — start a new run to submit again';
  } else if (unlocked) {
    els.testGateText.textContent = 'All test cases passed — Submit unlocked';
  } else if (state.testResults) {
    els.testGateText.textContent = `${state.testResults.passedCount}/${state.testResults.totalCount} passed — all test cases must pass to Submit`;
  } else {
    els.testGateText.textContent = 'Run all test cases to unlock Submit';
  }
}

function renderTestCasesConsole() {
  const prob = getActiveProblem();
  const baseCases = prob?.testCases || [];
  const results = state.testResults?.results || [];
  const items = results.length
    ? results
    : baseCases.map((tc) => ({
        id: tc.id,
        label: tc.label,
        input: JSON.stringify(tc.args),
        expected: JSON.stringify(tc.expected),
        actual: 'Not run yet',
        passed: null
      }));

  if (state.testResults) {
    const { passedCount, totalCount, runtime } = state.testResults;
    els.consoleSummaryPill.textContent = `${passedCount}/${totalCount} Passed (${runtime})`;
  } else {
    els.consoleSummaryPill.textContent = items.length ? `${items.length} Test Cases` : 'Custom Check';
  }

  els.testcaseTabs.innerHTML = '';
  items.forEach((tc, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tc-tab';
    if (idx === state.activeTestCaseIdx) btn.classList.add('is-active');
    if (tc.passed === true) btn.classList.add('is-pass');
    if (tc.passed === false) btn.classList.add('is-fail');
    const mark = tc.passed === true ? '✓ ' : tc.passed === false ? '✗ ' : '';
    btn.textContent = `${mark}Case ${tc.id}`;
    btn.addEventListener('click', () => {
      feedback.notify('tap');
      state.activeTestCaseIdx = idx;
      renderTestCasesConsole();
    });
    els.testcaseTabs.appendChild(btn);
  });

  const active = items[state.activeTestCaseIdx] || items[0];
  if (!active) {
    els.testcaseDetail.innerHTML =
      '<div>Custom problem mode: write your solution and click <strong>Run Tests</strong> to verify before submitting.</div>';
    return;
  }

  els.testcaseDetail.innerHTML = `
    <div><strong>Case:</strong> ${escapeHtml(active.label || `Case ${active.id}`)}</div>
    <div><strong>Input:</strong> ${escapeHtml(active.input)}</div>
    <div><strong>Expected:</strong> ${escapeHtml(active.expected)}</div>
    <div><strong>Output:</strong> ${escapeHtml(active.actual)}</div>
  `;
}

/* Socratic Submission & Tutor Tab */
async function submitTurn({ message, code, intent, allowFallback }) {
  if (!state.run || state.run.status === 'completed' || state.loading) return;

  if (intent !== 'show_solution' && !state.testsPassedForCode) {
    showErrorBanner({
      title: 'Submit Locked',
      message: 'All test cases must pass before submitting. Click Run Tests first.',
      showActions: false
    });
    return;
  }

  state.loading = true;
  state.pendingSubmission = { message, code, intent };
  hideErrorBanner();
  updateTestGateUI();
  feedback.notify('send');

  try {
    const res = await fetch('/api/run/turn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        runId: state.run.runId,
        stateToken: state.run.stateToken,
        message,
        code,
        language: state.selectedLanguage,
        customProblem:
          state.selectedProblemId === 'custom'
            ? {
                title: state.customTitle,
                company: state.customCompany,
                prompt: state.customPrompt
              }
            : undefined,
        intent,
        allowFallback
      })
    });
    const data = await res.json();
    if (!res.ok) {
      feedback.notify('error');
      showErrorBanner({
        title: data.code === 'TESTS_NOT_PASSED' ? 'All Test Cases Must Pass' : 'AI Tutor Unavailable',
        message: data.error || 'Could not evaluate submission.',
        showActions: Boolean(data.retryable || data.fallbackAvailable)
      });
      return;
    }

    state.run = data.run;
    state.pendingSubmission = null;
    els.answerInput.value = '';
    renderRun();
    switchLeftTab('tutor');
    feedback.notify(state.run.status === 'completed' ? 'complete' : 'hint');
  } catch {
    feedback.notify('error');
    showErrorBanner({
      title: 'Network Error',
      message: 'Could not reach the server.',
      showActions: true
    });
  } finally {
    state.loading = false;
    updateTestGateUI();
  }
}

async function resetRunForCurrentSelection() {
  const res = await fetch('/api/run/reset', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      previousRunId: state.run?.runId,
      problemId: state.selectedProblemId,
      language: state.selectedLanguage,
      customProblem:
        state.selectedProblemId === 'custom'
          ? { title: state.customTitle, company: state.customCompany, prompt: state.customPrompt }
          : undefined
    })
  });
  const data = await res.json();
  state.run = data.run;
  state.testsPassedForCode = false;
  state.testResults = null;
  renderRun();
  updateTestGateUI();
}

function renderRun() {
  const run = state.run;
  if (!run) return;
  const completed = run.status === 'completed';
  const displayTurn = completed ? run.turnCount : Math.min(run.turnCount + 1, run.maxTurns);
  els.turnCounterText.textContent = completed
    ? `Done (${run.turnCount}/${run.maxTurns})`
    : `Turn ${displayTurn} / ${run.maxTurns}`;
  els.hintCounterBadge.textContent = `Hints: ${run.hintCount} / ${run.maxHints}`;
  els.tutorMsgCount.textContent = String(run.history.length);

  els.conversationLog.innerHTML = '';
  if (run.history.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'msg-card';
    empty.textContent =
      'Pass all test cases in the editor and click Submit Solution (or Show Solution) to see AI feedback and your understanding summary here.';
    els.conversationLog.appendChild(empty);
  }

  for (const entry of run.history) {
    const card = document.createElement('article');
    card.className = 'msg-card';
    const header = document.createElement('div');
    header.className = 'msg-header';
    header.textContent =
      entry.role === 'learner'
        ? `Your Attempt · Turn ${entry.turn}`
        : `${entry.kind.toUpperCase()} · Turn ${entry.turn}`;

    if (entry.isFallback && entry.fallbackLabel) {
      const fb = document.createElement('span');
      fb.className = 'fallback-pill';
      fb.textContent = entry.fallbackLabel;
      header.appendChild(fb);
    }

    card.appendChild(header);
    const body = document.createElement('div');
    body.className = 'msg-body';
    body.textContent = entry.text;
    card.appendChild(body);
    els.conversationLog.appendChild(card);
  }

  if (completed && run.summary) {
    els.summarySection.hidden = false;
    els.summarySection.innerHTML = `
      <strong>Understanding: ${escapeHtml(run.summary.label)}</strong>
      <p class="msg-body">${escapeHtml(run.summary.evidence)}</p>
      <p class="muted-sm"><strong>Next Step:</strong> ${escapeHtml(run.summary.nextStep)}</p>
      <button type="button" id="start-new-run-btn" class="btn btn-primary">Start New Run</button>
    `;
    document.getElementById('start-new-run-btn')?.addEventListener('click', () => {
      resetRunForCurrentSelection();
      showToast('Started fresh run');
    });
  } else {
    els.summarySection.hidden = true;
  }
  updateTestGateUI();
}

/* Coding-Only Help Chatbot */
async function sendHelpChat(question) {
  appendChatBubble(question, 'user');
  try {
    const res = await fetch('/api/chat/help', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question,
        problemId: state.selectedProblemId,
        language: state.selectedLanguage,
        customProblem:
          state.selectedProblemId === 'custom'
            ? { title: state.customTitle, prompt: state.customPrompt }
            : undefined
      })
    });
    const data = await res.json();
    appendChatBubble(data.reply || 'Invalid question', data.isInvalid ? 'invalid' : 'bot');
    feedback.notify(data.isInvalid ? 'error' : 'clarify');
  } catch {
    appendChatBubble('Could not reach Help Assistant right now.', 'invalid');
  }
}

function appendChatBubble(text, role) {
  const div = document.createElement('div');
  div.className = `chat-msg ${
    role === 'user' ? 'chat-user' : role === 'invalid' ? 'chat-bot chat-invalid' : 'chat-bot'
  }`;
  div.textContent = text;
  els.chatbotMessages.appendChild(div);
  els.chatbotMessages.scrollTop = els.chatbotMessages.scrollHeight;
}

function renderAIStatus(health) {
  els.aiStatusText.textContent = health.aiConfigured
    ? `AI Ready (${health.provider})`
    : 'AI Optional · Fallback Ready';
}

function renderSoundToggle() {
  const on = feedback.isEnabled();
  els.soundToggleBtn.setAttribute('aria-pressed', String(on));
  els.soundIcon.textContent = on ? '🔊' : '🔇';
  els.soundLabel.textContent = on ? 'Sound: On' : 'Sound: Off';
}

function showErrorBanner({ title, message, showActions }) {
  els.errorBannerTitle.textContent = title;
  els.errorBannerMessage.textContent = message;
  els.retryAiBtn.hidden = !showActions;
  els.useFallbackBtn.hidden = !showActions;
  els.errorBanner.hidden = false;
}

function hideErrorBanner() {
  els.errorBanner.hidden = true;
}

function showToast(text) {
  if (state.toastTimer) clearTimeout(state.toastTimer);
  els.toast.textContent = text;
  els.toast.hidden = false;
  state.toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2200);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
