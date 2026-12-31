import { AI_SERVICES, makePrompt, makeScreenPrompt, parseSteps } from './guide-core.js';

const elements = Object.fromEntries(
  [
    'goal-view',
    'plan-view',
    'guide-view',
    'capture-view',
    'goal',
    'prepare-button',
    'edit-goal',
    'service-picker',
    'prompt',
    'copy-prompt',
    'copy-prompt-inline',
    'open-service',
    'response',
    'make-guide',
    'edit-plan',
    'guide-goal',
    'step-count',
    'progress-percent',
    'progress-fill',
    'step-index',
    'step-text',
    'step-list',
    'previous-step',
    'next-step',
    'pick-target',
    'target-status',
    'capture-button',
    'close-capture',
    'capture-canvas',
    'mask-mode',
    'brush-mode',
    'undo-mask',
    'clear-masks',
    'mask-status',
    'download-capture',
    'copy-analysis-prompt',
    'open-analysis-service',
    'analysis-response',
    'apply-analysis-response',
    'status',
  ].map((id) => [id, document.getElementById(id)]),
);

const state = {
  goal: '',
  response: '',
  steps: [],
  activeStep: 0,
  service: 'Gemini',
  targetTabId: null,
  selectedTarget: null,
  screenshot: null,
  screenshotImage: null,
  masks: [],
  maskMode: null,
  maskDraft: null,
};

function setStatus(message) {
  elements.status.textContent = message;
}

function showView(name) {
  for (const [viewName, element] of [
    ['goal', elements['goal-view']],
    ['plan', elements['plan-view']],
    ['guide', elements['guide-view']],
  ]) {
    element.hidden = viewName !== name;
  }
  elements['capture-view'].hidden = true;
}

function saveState() {
  return chrome.storage.local
    .set({
      navigatorGoal: state.goal,
      navigatorResponse: state.response,
      navigatorSteps: state.steps,
      navigatorActiveStep: state.activeStep,
      navigatorService: state.service,
      navigatorTargetTabId: state.targetTabId,
    })
    .catch((error) => {
      setStatus(`진행 내용을 저장하지 못했습니다: ${error.message}`);
    });
}

function updatePrompt() {
  elements.prompt.value = makePrompt(state.goal);
  elements['open-service'].textContent = `${state.service} 새 탭에서 열기 ↗`;
}

function renderSteps() {
  const total = state.steps.length;
  const step = state.steps[state.activeStep];
  if (!step) return;

  elements['guide-goal'].textContent = state.goal;
  elements['step-count'].textContent = `단계 ${state.activeStep + 1} / ${total}`;
  elements['progress-percent'].textContent = `${Math.round(((state.activeStep + 1) / total) * 100)}%`;
  elements['progress-fill'].style.width = `${((state.activeStep + 1) / total) * 100}%`;
  elements['step-index'].textContent = `STEP ${String(state.activeStep + 1).padStart(2, '0')}`;
  elements['step-text'].textContent = step;
  elements['previous-step'].disabled = state.activeStep === 0;
  elements['next-step'].textContent = state.activeStep === total - 1 ? '가이드 마치기 ✓' : '다음 단계 →';
  elements['step-list'].replaceChildren(
    ...state.steps.map((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = [
        index === state.activeStep ? 'current' : '',
        index < state.activeStep ? 'done' : '',
      ].filter(Boolean).join(' ');
      const number = document.createElement('span');
      number.textContent = index < state.activeStep ? '✓' : String(index + 1).padStart(2, '0');
      const text = document.createElement('span');
      text.textContent = item;
      button.append(number, text);
      button.addEventListener('click', () => setActiveStep(index));
      return button;
    }),
  );
}

function setActiveStep(index) {
  state.activeStep = index;
  renderSteps();
  void saveState();
  if (state.selectedTarget) {
    void sendToTarget({
      type: 'NAVIGATOR_SHOW_STEP',
      step: state.steps[index],
      index,
      total: state.steps.length,
    });
  }
}

async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(elements.prompt.value);
    setStatus('질문을 복사했습니다. AI 앱에 직접 붙여 넣으세요.');
  } catch (error) {
    setStatus(`복사할 수 없습니다: ${error.message}`);
  }
}

async function sendToTarget(message) {
  if (state.targetTabId === null) {
    setStatus('먼저 작업할 웹페이지에서 확장 프로그램을 열어 주세요.');
    return false;
  }
  try {
    await chrome.tabs.sendMessage(state.targetTabId, message);
    return true;
  } catch (error) {
    setStatus(`작업 탭에 연결하지 못했습니다. 페이지를 새로고침해 주세요. (${error.message})`);
    return false;
  }
}

async function injectContentScript() {
  if (state.targetTabId === null) {
    setStatus('작업할 웹페이지에서 확장 프로그램을 다시 열어 주세요.');
    return false;
  }
  try {
    await chrome.scripting.executeScript({
      target: { tabId: state.targetTabId },
      files: ['content.js'],
    });
    return true;
  } catch (error) {
    setStatus(`이 페이지에서는 가이드를 표시할 수 없습니다. 일반 웹페이지에서 다시 시도해 주세요. (${error.message})`);
    return false;
  }
}

async function pickTarget() {
  const injected = await injectContentScript();
  if (!injected) return;
  const sent = await sendToTarget({
    type: 'NAVIGATOR_PICK_TARGET',
    step: state.steps[state.activeStep],
    index: state.activeStep,
    total: state.steps.length,
  });
  if (sent) {
    elements['target-status'].textContent = '작업 페이지에서 안내할 요소를 클릭하세요. 선택 중에는 클릭 동작이 실행되지 않습니다.';
  }
}

function canvasPoint(event) {
  const bounds = elements['capture-canvas'].getBoundingClientRect();
  const scaleX = elements['capture-canvas'].width / bounds.width;
  const scaleY = elements['capture-canvas'].height / bounds.height;
  return {
    x: Math.max(0, Math.min(elements['capture-canvas'].width, (event.clientX - bounds.left) * scaleX)),
    y: Math.max(0, Math.min(elements['capture-canvas'].height, (event.clientY - bounds.top) * scaleY)),
  };
}

function drawScreenshot() {
  if (!state.screenshot) return;
  const canvas = elements['capture-canvas'];
  const context = canvas.getContext('2d');
  if (!state.screenshotImage) {
    const image = new Image();
    image.onload = () => {
      state.screenshotImage = image;
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      drawScreenshot();
    };
    image.onerror = () => setStatus('캡처 이미지를 불러오지 못했습니다.');
    image.src = state.screenshot;
    return;
  }
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.drawImage(state.screenshotImage, 0, 0);
  context.fillStyle = '#17212b';
  for (const mask of [...state.masks, ...(state.maskDraft ? [state.maskDraft] : [])]) {
    if (mask.type === 'brush') {
      const points = mask.points;
      if (points.length === 1) {
        context.beginPath();
        context.arc(points[0].x, points[0].y, mask.width / 2, 0, Math.PI * 2);
        context.fill();
      } else {
        context.beginPath();
        context.moveTo(points[0].x, points[0].y);
        for (const point of points.slice(1)) context.lineTo(point.x, point.y);
        context.lineWidth = mask.width;
        context.lineCap = 'round';
        context.lineJoin = 'round';
        context.strokeStyle = '#17212b';
        context.stroke();
      }
    } else {
      const start = mask.start;
      const end = mask.end;
      context.fillRect(
        Math.min(start.x, end.x),
        Math.min(start.y, end.y),
        Math.abs(end.x - start.x),
        Math.abs(end.y - start.y),
      );
    }
  }
  elements['mask-status'].textContent = state.masks.length
    ? `${state.masks.length}개 영역을 불투명하게 가렸습니다.`
    : '캡처된 화면을 확인하고 가릴 영역을 지정하세요.';
}

async function captureTab() {
  if (state.targetTabId === null) return;
  try {
    const activeTab = (await chrome.tabs.query({ active: true, lastFocusedWindow: true }))[0];
    if (!activeTab || activeTab.id !== state.targetTabId) {
      setStatus('캡처할 작업 탭으로 돌아온 뒤 다시 눌러 주세요.');
      return;
    }
    await sendToTarget({ type: 'NAVIGATOR_HIDE' });
    state.screenshot = await chrome.tabs.captureVisibleTab(activeTab.windowId, { format: 'png' });
    state.screenshotImage = null;
    state.masks = [];
    state.maskDraft = null;
    elements['capture-view'].hidden = false;
    elements['guide-view'].hidden = true;
    drawScreenshot();
    if (state.selectedTarget) {
      await sendToTarget({
        type: 'NAVIGATOR_SHOW_STEP',
        step: state.steps[state.activeStep],
        index: state.activeStep,
        total: state.steps.length,
      });
    }
  } catch (error) {
    setStatus(`화면을 캡처하지 못했습니다: ${error.message}`);
  }
}

elements.goal.addEventListener('input', () => {
  state.goal = elements.goal.value.trim();
  elements['prepare-button'].disabled = !state.goal;
});

elements['prepare-button'].addEventListener('click', () => {
  state.goal = elements.goal.value.trim();
  if (!state.goal) return;
  updatePrompt();
  showView('plan');
  void saveState();
});

elements['edit-goal'].addEventListener('click', () => showView('goal'));
elements['edit-plan'].addEventListener('click', () => showView('plan'));
elements['copy-prompt'].addEventListener('click', copyPrompt);
elements['copy-prompt-inline'].addEventListener('click', copyPrompt);
elements['open-service'].addEventListener('click', () => {
  chrome.tabs.create({ url: AI_SERVICES[state.service] }).catch((error) => {
    setStatus(`AI 앱을 열지 못했습니다: ${error.message}`);
  });
});

elements['service-picker'].addEventListener('click', (event) => {
  const button = event.target.closest('button[data-service]');
  if (!button) return;
  state.service = button.dataset.service;
  for (const option of elements['service-picker'].querySelectorAll('button')) {
    option.setAttribute('aria-pressed', String(option === button));
  }
  updatePrompt();
  void saveState();
});

elements.response.addEventListener('input', () => {
  state.response = elements.response.value;
  elements['make-guide'].disabled = !state.response.trim();
});

elements['make-guide'].addEventListener('click', () => {
  const steps = parseSteps(elements.response.value);
  if (steps.length === 0) {
    setStatus('답변에서 단계 내용을 찾지 못했습니다. 줄마다 행동 하나씩 붙여 넣어 주세요.');
    return;
  }
  state.response = elements.response.value;
  state.steps = steps;
  state.activeStep = 0;
  renderSteps();
  showView('guide');
  void saveState();
});

elements['pick-target'].addEventListener('click', pickTarget);
elements['previous-step'].addEventListener('click', () => {
  if (state.activeStep > 0) setActiveStep(state.activeStep - 1);
});
elements['next-step'].addEventListener('click', () => {
  if (state.activeStep < state.steps.length - 1) {
    setActiveStep(state.activeStep + 1);
  } else {
    void sendToTarget({ type: 'NAVIGATOR_HIDE' });
    state.selectedTarget = null;
    setStatus('가이드를 마쳤습니다. 새 목표를 시작할 수 있어요.');
    state.steps = [];
    state.activeStep = 0;
    showView('goal');
    void saveState();
  }
});

elements['capture-button'].addEventListener('click', captureTab);
elements['close-capture'].addEventListener('click', () => {
  elements['capture-view'].hidden = true;
  elements['guide-view'].hidden = false;
});

function selectMaskMode(mode) {
  state.maskMode = state.maskMode === mode ? null : mode;
  elements['mask-mode'].setAttribute('aria-pressed', String(state.maskMode === 'rectangle'));
  elements['brush-mode'].setAttribute('aria-pressed', String(state.maskMode === 'brush'));
  elements['capture-canvas'].classList.toggle('masking', Boolean(state.maskMode));
  elements['mask-status'].textContent = state.maskMode
    ? '가릴 영역을 드래그하세요. 검은색으로 영구 적용됩니다.'
    : '캡처된 화면을 확인하고 가릴 영역을 지정하세요.';
}

elements['mask-mode'].addEventListener('click', () => selectMaskMode('rectangle'));
elements['brush-mode'].addEventListener('click', () => selectMaskMode('brush'));

elements['capture-canvas'].addEventListener('pointerdown', (event) => {
  if (!state.maskMode || !state.screenshotImage) return;
  const point = canvasPoint(event);
  state.maskDraft = state.maskMode === 'brush'
    ? { type: 'brush', points: [point], width: Math.max(18, elements['capture-canvas'].width / 60) }
    : { type: 'rectangle', start: point, end: point };
  elements['capture-canvas'].setPointerCapture(event.pointerId);
});

elements['capture-canvas'].addEventListener('pointermove', (event) => {
  if (!state.maskDraft) return;
  const point = canvasPoint(event);
  if (state.maskDraft.type === 'brush') {
    state.maskDraft.points.push(point);
  } else {
    state.maskDraft.end = point;
  }
  drawScreenshot();
});

elements['capture-canvas'].addEventListener('pointerup', (event) => {
  if (!state.maskDraft) return;
  const point = canvasPoint(event);
  if (state.maskDraft.type === 'brush') {
    state.maskDraft.points.push(point);
  } else {
    state.maskDraft.end = point;
  }
  if (state.maskDraft.type === 'brush' || (
    Math.abs(state.maskDraft.end.x - state.maskDraft.start.x) >= 5
    && Math.abs(state.maskDraft.end.y - state.maskDraft.start.y) >= 5
  )) {
    state.masks.push(state.maskDraft);
  }
  state.maskDraft = null;
  drawScreenshot();
});

elements['capture-canvas'].addEventListener('pointercancel', () => {
  state.maskDraft = null;
  drawScreenshot();
});

elements['undo-mask'].addEventListener('click', () => {
  state.masks.pop();
  drawScreenshot();
});

elements['clear-masks'].addEventListener('click', () => {
  state.masks = [];
  drawScreenshot();
});

elements['download-capture'].addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = elements['capture-canvas'].toDataURL('image/png');
  link.download = 'ai-navigator-redacted.png';
  link.click();
  elements['mask-status'].textContent = '가린 이미지를 다운로드했습니다. 외부 AI 앱에 올릴지는 직접 결정하세요.';
});

elements['copy-analysis-prompt'].addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(
      makeScreenPrompt(state.goal, state.steps[state.activeStep]),
    );
    setStatus('화면 질문을 복사했습니다. 가린 이미지를 AI 앱에 직접 첨부하세요.');
  } catch (error) {
    setStatus(`질문을 복사하지 못했습니다: ${error.message}`);
  }
});

elements['open-analysis-service'].addEventListener('click', () => {
  chrome.tabs.create({ url: AI_SERVICES[state.service] }).catch((error) => {
    setStatus(`AI 앱을 열지 못했습니다: ${error.message}`);
  });
});

elements['analysis-response'].addEventListener('input', () => {
  elements['apply-analysis-response'].disabled = !elements['analysis-response'].value.trim();
});

elements['apply-analysis-response'].addEventListener('click', () => {
  const updatedStep = elements['analysis-response'].value.trim();
  if (!updatedStep || state.steps.length === 0) return;
  state.steps[state.activeStep] = updatedStep;
  elements['analysis-response'].value = '';
  elements['apply-analysis-response'].disabled = true;
  renderSteps();
  if (state.selectedTarget) {
    void sendToTarget({
      type: 'NAVIGATOR_SHOW_STEP',
      step: updatedStep,
      index: state.activeStep,
      total: state.steps.length,
    });
  }
  void saveState();
  setStatus('현재 단계 설명을 업데이트했습니다.');
});

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message.type !== 'NAVIGATOR_TARGET_PICKED') return;
  if (sender.tab?.id !== state.targetTabId) return;
  state.selectedTarget = message.rect;
  elements['target-status'].textContent = '위치를 선택했습니다. 강조 표시를 확인하고 직접 진행하세요.';
});

async function initialize() {
  try {
    const [activeTab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    state.targetTabId = activeTab?.id ?? null;
    const saved = await chrome.storage.local.get([
      'navigatorGoal',
      'navigatorResponse',
      'navigatorSteps',
      'navigatorActiveStep',
      'navigatorService',
    ]);
    state.goal = saved.navigatorGoal || '';
    state.response = saved.navigatorResponse || '';
    state.steps = Array.isArray(saved.navigatorSteps) ? saved.navigatorSteps : [];
    state.activeStep = Math.min(saved.navigatorActiveStep || 0, Math.max(state.steps.length - 1, 0));
    state.service = AI_SERVICES[saved.navigatorService] ? saved.navigatorService : 'Gemini';
    elements.goal.value = state.goal;
    elements.response.value = state.response;
    elements['prepare-button'].disabled = !state.goal;
    elements['make-guide'].disabled = !state.response.trim();
    updatePrompt();
    for (const option of elements['service-picker'].querySelectorAll('button')) {
      option.setAttribute('aria-pressed', String(option.dataset.service === state.service));
    }
    if (state.steps.length > 0) {
      renderSteps();
      showView('guide');
    } else if (state.goal) {
      showView('plan');
    }
  } catch (error) {
    setStatus(`확장 프로그램을 초기화하지 못했습니다: ${error.message}`);
  }
}

void initialize();
