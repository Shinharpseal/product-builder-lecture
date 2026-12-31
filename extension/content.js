(() => {
  if (window.__aiNavigatorContentLoaded) return;
  window.__aiNavigatorContentLoaded = true;

  let selectedElement = null;
  let selecting = false;
  let stepText = '';
  let stepIndex = 0;
  let stepTotal = 1;

  const host = document.createElement('div');
  host.id = 'ai-navigator-host';
  host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;';
  const shadow = host.attachShadow({ mode: 'closed' });
  shadow.innerHTML = `
    <style>
      * { box-sizing: border-box; }
      .target { position: fixed; display: none; border: 3px dashed #1760d1; background: rgba(36, 102, 207, .08); pointer-events: none; }
      .card { position: fixed; display: none; width: min(290px, calc(100vw - 24px)); padding: 14px; border: 1px solid #dce2e8; border-radius: 5px; background: #fff; color: #252b32; box-shadow: 0 8px 26px rgba(27, 38, 51, .18); font: 13px/1.5 Arial, sans-serif; pointer-events: auto; }
      .step { display: block; margin-bottom: 7px; color: #1b5fc9; font-size: 9px; font-weight: 700; letter-spacing: .5px; }
      .text { margin: 0; font-size: 13px; font-weight: 600; }
      .hint { margin: 7px 0 0; color: #727c86; font-size: 10px; }
      .selecting { position: fixed; top: 12px; left: 50%; transform: translateX(-50%); display: none; padding: 8px 12px; border: 1px solid #dce2e8; border-radius: 4px; background: #fff; color: #39434e; box-shadow: 0 3px 12px rgba(27, 38, 51, .12); font: 11px Arial, sans-serif; pointer-events: none; white-space: nowrap; }
    </style>
    <div class="target"></div>
    <div class="card"><span class="step"></span><p class="text"></p><p class="hint">Navigator에서 다음 단계를 선택하세요.</p></div>
    <div class="selecting">안내할 위치를 클릭하세요 · Esc 취소</div>
  `;
  document.documentElement.append(host);

  const targetBox = shadow.querySelector('.target');
  const card = shadow.querySelector('.card');
  const stepLabel = shadow.querySelector('.step');
  const stepBody = shadow.querySelector('.text');
  const selectingBanner = shadow.querySelector('.selecting');

  function draw() {
    if (!selectedElement?.isConnected) {
      targetBox.style.display = 'none';
      card.style.display = 'none';
      return;
    }
    const rect = selectedElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const targetLeft = Math.max(0, rect.left - 4);
    const targetTop = Math.max(0, rect.top - 4);
    const right = Math.min(window.innerWidth, rect.right + 4);
    const bottom = Math.min(window.innerHeight, rect.bottom + 4);
    targetBox.style.display = 'block';
    targetBox.style.left = `${targetLeft}px`;
    targetBox.style.top = `${targetTop}px`;
    targetBox.style.width = `${Math.max(0, right - targetLeft)}px`;
    targetBox.style.height = `${Math.max(0, bottom - targetTop)}px`;
    card.style.display = 'block';
    const cardWidth = Math.min(290, window.innerWidth - 24);
    const cardLeft = Math.max(12, Math.min(rect.left, window.innerWidth - cardWidth - 12));
    const below = rect.bottom + 12;
    const top = below + 100 < window.innerHeight ? below : Math.max(12, rect.top - 100);
    card.style.left = `${cardLeft}px`;
    card.style.top = `${top}px`;
  }

  function showStep(message) {
    stepText = message.step || stepText;
    stepIndex = message.index ?? stepIndex;
    stepTotal = message.total ?? stepTotal;
    stepLabel.textContent = `STEP ${String(stepIndex + 1).padStart(2, '0')} / ${String(stepTotal).padStart(2, '0')}`;
    stepBody.textContent = stepText;
    selectingBanner.style.display = 'none';
    draw();
  }

  function onPick(event) {
    if (!selecting || host.contains(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    selecting = false;
    document.documentElement.style.cursor = '';
    selectedElement = event.target instanceof Element ? event.target : event.target.parentElement;
    showStep({});
    const rect = selectedElement.getBoundingClientRect();
    chrome.runtime.sendMessage({
      type: 'NAVIGATOR_TARGET_PICKED',
      rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
    }).catch((error) => console.warn('선택 위치를 사이드 패널에 전달하지 못했습니다.', error));
  }

  function onKeydown(event) {
    if (!selecting || event.key !== 'Escape') return;
    selecting = false;
    selectingBanner.style.display = 'none';
    document.documentElement.style.cursor = '';
  }

  document.addEventListener('click', onPick, true);
  document.addEventListener('keydown', onKeydown, true);
  window.addEventListener('resize', draw);
  window.addEventListener('scroll', draw, true);

  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'NAVIGATOR_PICK_TARGET') {
      stepText = message.step || '';
      stepIndex = message.index || 0;
      stepTotal = message.total || 1;
      selecting = true;
      selectingBanner.style.display = 'block';
      card.style.display = 'none';
      document.documentElement.style.cursor = 'crosshair';
    } else if (message.type === 'NAVIGATOR_SHOW_STEP') {
      showStep(message);
    } else if (message.type === 'NAVIGATOR_HIDE') {
      selecting = false;
      selectingBanner.style.display = 'none';
      targetBox.style.display = 'none';
      card.style.display = 'none';
      document.documentElement.style.cursor = '';
    }
  });
})();
