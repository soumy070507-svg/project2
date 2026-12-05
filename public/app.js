import { TactileFeedback } from '/sound.js';

const feedback = new TactileFeedback();

const PIN_CYCLE = ['', 'L', 'M', 'H'];

const state = {
  run: null,
  conceptCard: null,
  loading: false,
  pendingSubmission: null, // { message, intent } retained for safe retry without consuming turns
  pins: new Array(9).fill(''),
  toastTimer: null
};

const els = {
  aiStatusPill: document.getElementById('ai-status-pill'),
  aiStatusText: document.getElementById('ai-status-text'),
  soundToggleBtn: document.getElementById('sound-toggle-btn'),
  soundIcon: document.getElementById('sound-icon'),
  soundLabel: document.getElementById('sound-label'),
  learningPathSteps: document.getElementById('learning-path-steps'),
  arrayCells: document.getElementById('array-cells'),
  clearPinsBtn: document.getElementById('clear-pins-btn'),
  taskItemsList: document.getElementById('task-items-list'),
  conceptDetails: document.getElementById('concept-details'),
  conceptObjective: document.getElementById('concept-objective'),
  conceptOverview: document.getElementById('concept-overview'),
  conceptSteps: document.getElementById('concept-steps'),
  conceptPoints: document.getElementById('concept-points'),
  turnCounterText: document.getElementById('turn-counter-text'),
  turnPips: document.getElementById('turn-pips'),
  hintCounterBadge: document.getElementById('hint-counter-badge'),
  clarifyStatusBadge: document.getElementById('clarify-status-badge'),
  conversationLog: document.getElementById('conversation-log'),
  summarySection: document.getElementById('summary-section'),
  errorBanner: document.getElementById('error-banner'),
  errorBannerTitle: document.getElementById('error-banner-title'),
  errorBannerMessage: document.getElementById('error-banner-message'),
  retryAiBtn: document.getElementById('retry-ai-btn'),
  useFallbackBtn: document.getElementById('use-fallback-btn'),
  answerForm: document.getElementById('answer-form'),
  answerInput: document.getElementById('answer-input'),
  insertTemplateBtn: document.getElementById('insert-template-btn'),
  showSolutionBtn: document.getElementById('show-solution-btn'),
  submitAnswerBtn: document.getElementById('submit-answer-btn'),
  submitBtnText: document.getElementById('submit-btn-text'),
  toast: document.getElementById('visual-feedback-toast')
};

init();

async function init() {
  bindEvents();
  renderSoundToggle();

  // Collapse reference notes by default on narrow phones so the array and composer fit together
  if (window.matchMedia && window.matchMedia('(max-width: 720px)').matches) {
    els.conceptDetails.open = false;
  }

  try {
    const [healthRes, startRes] = await Promise.all([
      fetch('/api/health'),
      fetch('/api/run/start', { method: 'POST' })
    ]);

    const health = await healthRes.json();
    const startData = await startRes.json();

    state.conceptCard = health.conceptCard;
    state.run = startData.run;

    renderAIStatus(health);
    renderConceptCard(health.conceptCard);
    renderRun();
  } catch {
    showErrorBanner({
      title: 'Unable to connect to the tutoring server',
      message: 'Please ensure the server is running and reload the page.',
      showActions: false
    });
  }
}

function bindEvents() {
  els.soundToggleBtn.addEventListener('click', () => {
    feedback.setEnabled(!feedback.isEnabled());
    renderSoundToggle();
    showToast(feedback.isEnabled() ? 'Touch sound enabled' : 'Touch sound muted');
  });

  els.clearPinsBtn.addEventListener('click', () => {
    state.pins.fill('');
    renderArrayCells();
    feedback.notify('pin');
  });

  els.insertTemplateBtn.addEventListener('click', () => {
    if (els.answerInput.disabled) return;
    const starter =
      'low = , high = \nIteration 1: mid = , array[mid] = , so \nIteration 2: mid = , array[mid] = , so \nIteration 3: mid = , array[mid] = \nFinal index: , middle elements inspected: ';
    if (!els.answerInput.value.trim()) {
      els.answerInput.value = starter;
    } else {
      els.answerInput.value = `${els.answerInput.value.trimEnd()}\n\n${starter}`;
    }
    els.answerInput.focus();
    feedback.notify('pin');
    showToast('Starter template added');
  });

  els.answerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    submitTurn({ message: els.answerInput.value, intent: 'submit', allowFallback: false });
  });

  els.answerInput.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      submitTurn({ message: els.answerInput.value, intent: 'submit', allowFallback: false });
    }
  });

  els.showSolutionBtn.addEventListener('click', () => {
    submitTurn({ message: 'Show Solution', intent: 'show_solution', allowFallback: false });
  });

  els.retryAiBtn.addEventListener('click', () => {
    if (!state.pendingSubmission || state.loading) return;
    submitTurn({ ...state.pendingSubmission, allowFallback: false });
  });

  els.useFallbackBtn.addEventListener('click', () => {
    if (!state.pendingSubmission || state.loading) return;
    submitTurn({ ...state.pendingSubmission, allowFallback: true });
  });
}

function renderSoundToggle() {
  const on = feedback.isEnabled();
  els.soundToggleBtn.setAttribute('aria-pressed', String(on));
  els.soundLabel.textContent = on ? 'Sound: On' : 'Sound: Off';
  els.soundIcon.innerHTML = on
    ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M11 5L6 9H2v6h4l5 4V5Zm4.5 3.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M11 5L6 9H2v6h4l5 4V5Zm11 4-6 6m0-6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

function renderAIStatus(health) {
  els.aiStatusPill.classList.remove('is-ready', 'is-unconfigured');
  if (health.aiConfigured) {
    els.aiStatusPill.classList.add('is-ready');
    els.aiStatusText.textContent = `AI Tutor Ready (${health.provider})`;
  } else {
    els.aiStatusPill.classList.add('is-unconfigured');
    els.aiStatusText.textContent = 'AI Provider Not Configured';
  }
}

function renderConceptCard(card) {
  if (!card) return;
  els.conceptObjective.textContent = card.learningObjective;
  els.conceptOverview.textContent = card.overview;

  els.taskItemsList.innerHTML = '';
  for (const item of card.practiceProblem.taskItems) {
    const li = document.createElement('li');
    li.textContent = item;
    els.taskItemsList.appendChild(li);
  }

  els.conceptSteps.innerHTML = '';
  for (const step of card.algorithmSteps) {
    const li = document.createElement('li');
    li.textContent = step;
    els.conceptSteps.appendChild(li);
  }

  els.conceptPoints.innerHTML = '';
  for (const point of card.importantPoints) {
    const li = document.createElement('li');
    li.textContent = point;
    els.conceptPoints.appendChild(li);
  }

  renderArrayCells();
}

function renderArrayCells() {
  if (!state.conceptCard) return;
  const arr = state.conceptCard.practiceProblem.array;
  els.arrayCells.innerHTML = '';

  let hasAnyPin = false;
  arr.forEach((value, idx) => {
    const pin = state.pins[idx] || '';
    if (pin) hasAnyPin = true;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'array-cell-btn';
    if (pin) btn.dataset.pin = pin;
    btn.setAttribute(
      'aria-label',
      `Index ${idx}, value ${value}${pin ? `, scratchpad pin ${pin}` : ''}. Tap to toggle L, M, or H pin.`
    );

    const pinSpan = document.createElement('span');
    pinSpan.className = 'cell-pin';
    pinSpan.textContent = pin || '\u00A0';

    const valSpan = document.createElement('span');
    valSpan.className = 'cell-val';
    valSpan.textContent = String(value);

    const idxSpan = document.createElement('span');
    idxSpan.className = 'cell-idx';
    idxSpan.textContent = String(idx);

    btn.append(pinSpan, valSpan, idxSpan);
    btn.addEventListener('click', () => {
      const currentIdx = PIN_CYCLE.indexOf(state.pins[idx]);
      state.pins[idx] = PIN_CYCLE[(currentIdx + 1) % PIN_CYCLE.length];
      renderArrayCells();
      feedback.notify('pin');
    });

    els.arrayCells.appendChild(btn);
  });

  els.clearPinsBtn.hidden = !hasAnyPin;
}

function renderRun() {
  const run = state.run;
  if (!run) return;

  const isCompleted = run.status === 'completed';
  const displayTurn = isCompleted ? run.turnCount : Math.min(run.turnCount + 1, run.maxTurns);

  els.turnCounterText.textContent = isCompleted
    ? `Completed in ${run.turnCount} of ${run.maxTurns} turns`
    : `Turn ${displayTurn} of ${run.maxTurns}`;

  const pips = els.turnPips.querySelectorAll('.pip');
  pips.forEach((pip, index) => {
    pip.classList.remove('is-used', 'is-done');
    if (index < run.turnCount) {
      pip.classList.add(isCompleted ? 'is-done' : 'is-used');
    }
  });

  els.hintCounterBadge.textContent = `Hints: ${run.hintCount} of ${run.maxHints}`;
  els.clarifyStatusBadge.textContent = run.clarificationUsed
    ? 'Clarification: Used'
    : run.turnCount >= 1
      ? 'Clarification: Not needed'
      : 'Clarification: Ready';

  updateLearningPath(run);
  renderConversation(run);
  renderSummary(run);
  updateComposerAvailability(run);
}

function updateLearningPath(run) {
  const stages = els.learningPathSteps.querySelectorAll('.path-step');
  let activeStage = 'read';
  if (run.status === 'completed') {
    activeStage = 'reflect';
  } else if (run.hintCount > 0 || run.clarificationUsed) {
    activeStage = 'hint';
  } else if (run.turnCount > 0) {
    activeStage = 'think';
  }

  const order = ['read', 'think', 'hint', 'reflect'];
  const activeIdx = order.indexOf(activeStage);

  stages.forEach((el) => {
    const stage = el.dataset.stage;
    const idx = order.indexOf(stage);
    el.classList.remove('is-active', 'is-complete');
    el.removeAttribute('aria-current');

    if (idx < activeIdx || (run.status === 'completed' && stage === 'reflect')) {
      el.classList.add('is-complete');
    }
    if (stage === activeStage) {
      el.classList.add('is-active');
      el.setAttribute('aria-current', 'step');
    }
  });
}

function renderConversation(run) {
  els.conversationLog.innerHTML = '';

  const welcome = document.createElement('article');
  welcome.className = 'msg-card msg-welcome';
  welcome.innerHTML = `
    <div class="msg-header">
      <span class="msg-badge">Ready to Begin</span>
    </div>
    <p class="msg-body">Walk through how Binary Search finds <strong>31</strong> in the sorted array shown here. Partial thinking is welcome—you have up to <strong>3 turns</strong>, and I’ll guide you with questions or progressive hints rather than giving away the answer right away.</p>
  `;
  els.conversationLog.appendChild(welcome);

  for (const entry of run.history) {
    const card = document.createElement('article');
    card.className = 'msg-card';

    let badgeLabel = '';
    if (entry.role === 'learner') {
      card.classList.add('msg-learner');
      badgeLabel =
        entry.kind === 'show_solution'
          ? `Action · Turn ${entry.turn}`
          : `Your Attempt · Turn ${entry.turn}`;
    } else if (entry.kind === 'hint') {
      card.classList.add('msg-tutor-hint');
      badgeLabel = `Hint ${entry.hintNumber || 1} of ${run.maxHints} · Turn ${entry.turn}`;
    } else if (entry.kind === 'clarify') {
      card.classList.add('msg-tutor-clarify');
      badgeLabel = `Clarifying Question · Turn ${entry.turn}`;
    } else if (entry.kind === 'redirect') {
      card.classList.add('msg-tutor-redirect');
      badgeLabel = `Redirect to Exercise · Turn ${entry.turn}`;
    } else if (entry.kind === 'solution') {
      card.classList.add('msg-tutor-solution');
      badgeLabel = `Worked Reference Solution · Turn ${entry.turn}`;
    } else {
      card.classList.add('msg-tutor-summary');
      badgeLabel = `Evaluation · Turn ${entry.turn}`;
    }

    const header = document.createElement('div');
    header.className = 'msg-header';

    const badge = document.createElement('span');
    badge.className = 'msg-badge';
    badge.textContent = badgeLabel;
    header.appendChild(badge);

    if (entry.isFallback && entry.fallbackLabel) {
      const fb = document.createElement('span');
      fb.className = 'fallback-pill';
      fb.textContent = entry.fallbackLabel;
      header.appendChild(fb);
    }

    const body = document.createElement('p');
    body.className = 'msg-body';
    body.textContent = entry.text;

    card.append(header, body);

    if (entry.kind === 'solution' && run.solutionTrace) {
      card.appendChild(buildSolutionTable(run.solutionTrace));
    }

    els.conversationLog.appendChild(card);
  }
}

function buildSolutionTable(trace) {
  const wrap = document.createElement('div');
  wrap.className = 'trace-table-wrap';

  const table = document.createElement('table');
  table.className = 'trace-table';
  table.innerHTML = `
    <thead>
      <tr>
        <th scope="col">Iteration</th>
        <th scope="col">low</th>
        <th scope="col">high</th>
        <th scope="col">mid</th>
        <th scope="col">array[mid]</th>
        <th scope="col">Decision</th>
      </tr>
    </thead>
  `;

  const tbody = document.createElement('tbody');
  for (const row of trace.iterations) {
    const tr = document.createElement('tr');
    for (const val of [row.iteration, row.low, row.high, row.mid, row.value, row.decision]) {
      const td = document.createElement('td');
      td.textContent = String(val);
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  wrap.appendChild(table);
  return wrap;
}

function renderSummary(run) {
  if (run.status !== 'completed' || !run.summary) {
    els.summarySection.hidden = true;
    els.summarySection.innerHTML = '';
    return;
  }

  const { label, evidence, nextStep, isFallback, fallbackLabel } = run.summary;
  els.summarySection.hidden = false;
  els.summarySection.className = 'summary-panel';

  if (label === 'Demonstrated Understanding') {
    els.summarySection.classList.add('label-demonstrated');
  } else if (label === 'Developing') {
    els.summarySection.classList.add('label-developing');
  } else {
    els.summarySection.classList.add('label-started');
  }

  els.summarySection.innerHTML = '';

  const top = document.createElement('div');
  top.className = 'summary-top';

  const headingWrap = document.createElement('div');
  const ey = document.createElement('span');
  ey.className = 'eyebrow';
  ey.textContent = 'Understanding Summary';
  const h2 = document.createElement('h2');
  h2.id = 'summary-heading';
  h2.className = 'card-title';
  h2.textContent = 'Run Complete';
  headingWrap.append(ey, h2);

  const badge = document.createElement('div');
  badge.className = 'understanding-badge';
  badge.textContent = label;

  top.append(headingWrap, badge);

  if (isFallback && fallbackLabel) {
    const fb = document.createElement('span');
    fb.className = 'fallback-pill';
    fb.textContent = fallbackLabel;
    top.appendChild(fb);
  }

  const grid = document.createElement('div');
  grid.className = 'summary-grid';

  const evBlock = document.createElement('div');
  const evTitle = document.createElement('div');
  evTitle.className = 'summary-block-label';
  evTitle.textContent = 'Observed Evidence';
  const evText = document.createElement('p');
  evText.className = 'msg-body';
  evText.textContent = evidence;
  evBlock.append(evTitle, evText);

  const nextBlock = document.createElement('div');
  const nextTitle = document.createElement('div');
  nextTitle.className = 'summary-block-label';
  nextTitle.textContent = 'Recommended Next Step';
  const nextText = document.createElement('p');
  nextText.className = 'msg-body';
  nextText.textContent = nextStep;
  nextBlock.append(nextTitle, nextText);

  grid.append(evBlock, nextBlock);

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.id = 'start-new-run-btn';
  resetBtn.className = 'btn btn-primary';
  resetBtn.textContent = 'Start New Run';
  resetBtn.addEventListener('click', handleStartNewRun);

  els.summarySection.append(top, grid, resetBtn);
}

function updateComposerAvailability(run) {
  const completed = run.status === 'completed';
  els.answerForm.hidden = completed;
  els.answerInput.disabled = completed || state.loading;
  els.submitAnswerBtn.disabled = completed || state.loading;
  els.showSolutionBtn.disabled = completed || state.loading;
  els.insertTemplateBtn.disabled = completed || state.loading;
}

async function submitTurn({ message, intent, allowFallback }) {
  if (!state.run || state.run.status === 'completed' || state.loading) {
    return;
  }

  state.loading = true;
  state.pendingSubmission = { message, intent };
  hideErrorBanner();
  updateLoadingUI(true, intent);
  feedback.notify('send');

  try {
    const res = await fetch('/api/run/turn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        runId: state.run.runId,
        message,
        intent,
        allowFallback
      })
    });

    const data = await res.json();

    if (!res.ok) {
      feedback.notify('error');
      showErrorBanner({
        title: 'AI Tutor Unavailable — Turn Not Used',
        message: data.error || 'The AI tutor could not complete this request. You can retry or use fallback guidance.',
        showActions: Boolean(data.retryable || data.fallbackAvailable)
      });
      return;
    }

    state.run = data.run;
    state.pendingSubmission = null;
    els.answerInput.value = '';
    renderRun();

    const latest = data.latestTutorEntry;
    if (state.run.status === 'completed') {
      feedback.notify('complete');
      showToast(`Run complete: ${state.run.summary?.label || 'Summary ready'}`);
    } else if (latest?.kind === 'hint') {
      feedback.notify('hint');
      showToast(`Hint ${latest.hintNumber} received`);
    } else if (latest?.kind === 'clarify') {
      feedback.notify('clarify');
      showToast('Clarifying question received');
    } else {
      showToast('Response received');
    }

    if (state.run.status === 'completed') {
      document.getElementById('start-new-run-btn')?.focus();
    } else {
      els.answerInput.focus();
    }
  } catch {
    feedback.notify('error');
    showErrorBanner({
      title: 'Network Error — Turn Not Used',
      message: 'Could not reach the server. Check your connection and retry.',
      showActions: true
    });
  } finally {
    state.loading = false;
    updateLoadingUI(false, intent);
    if (state.run) {
      updateComposerAvailability(state.run);
    }
  }
}

async function handleStartNewRun() {
  if (state.loading) return;
  state.loading = true;
  hideErrorBanner();

  try {
    const res = await fetch('/api/run/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ previousRunId: state.run?.runId })
    });
    const data = await res.json();
    state.run = data.run;
    state.pendingSubmission = null;
    state.pins.fill('');
    els.answerInput.value = '';
    renderArrayCells();
    renderRun();
    feedback.notify('send');
    showToast('Started a fresh run');
    els.answerInput.focus();
  } catch {
    showErrorBanner({
      title: 'Could not reset run',
      message: 'Please try clicking Start New Run again.',
      showActions: false
    });
  } finally {
    state.loading = false;
    if (state.run) updateComposerAvailability(state.run);
  }
}

function updateLoadingUI(isLoading, intent) {
  if (state.run) {
    updateComposerAvailability(state.run);
  }
  if (isLoading) {
    els.submitBtnText.textContent =
      intent === 'show_solution' ? 'Loading Solution…' : 'Evaluating…';
  } else {
    els.submitBtnText.textContent = 'Submit Answer';
  }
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
  }, 2400);
}
