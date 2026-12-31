import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './InteractiveGuide.css';

function getOffsetRect(element, ancestor) {
  let left = 0;
  let top = 0;
  let current = element;

  while (current && current !== ancestor) {
    left += current.offsetLeft;
    top += current.offsetTop;
    current = current.offsetParent;
  }

  if (current !== ancestor) return null;

  return {
    left,
    top,
    width: element.offsetWidth,
    height: element.offsetHeight,
  };
}

const steps = [
  {
    id: 'install',
    title: '개발용 확장 프로그램 설치',
    description: '아직 Chrome 웹 스토어에 없습니다. 저장소 ZIP을 풀어 Chrome 개발자 모드에서 extension 폴더를 로드합니다.',
  },
  {
    id: 'open',
    title: '사이드 패널 열기',
    description: 'Chrome 도구 모음에서 Navigator 아이콘을 눌러 사이드 패널을 엽니다.',
  },
  {
    id: 'goal',
    title: '목표 적기',
    description: '하고 싶은 일을 적으면 AI 앱에 직접 가져갈 질문을 준비합니다.',
  },
  {
    id: 'handoff',
    title: 'AI 앱에 직접 질문하기',
    description: '질문을 복사해 Gemini나 ChatGPT에 직접 붙여 넣고, 받은 답변을 가져옵니다.',
  },
  {
    id: 'plan',
    title: '붙여 넣은 답변을 단계로 보기',
    description: '확장 프로그램은 답변의 줄을 단계로 정리합니다. AI 요청이나 응답 읽기는 자동으로 하지 않습니다.',
  },
  {
    id: 'target',
    title: '안내할 위치 직접 고르기',
    description: '작업 페이지에서 요소를 직접 선택하면 그 위치에 파란 점선 상자와 설명이 표시됩니다.',
  },
  {
    id: 'next',
    title: '다음 단계로 이동하기',
    description: '다음 단계 버튼은 설명을 바꾸지만, 하이라이트 위치는 자동으로 이동하지 않습니다. 다른 요소는 다시 직접 선택해야 합니다.',
  },
  {
    id: 'capture',
    title: '캡처하고 직접 가리기',
    description: '원할 때만 화면을 캡처하고, 사각형이나 붓으로 가릴 영역을 직접 지정합니다. 자동 개인정보 탐지는 하지 않습니다.',
  },
  {
    id: 'finish',
    title: '결과 확인은 사용자가 직접',
    description: '사용자가 목표 달성을 확인한 뒤 가이드를 마칩니다. 작업 완료 여부를 자동 판정하지 않습니다.',
  },
];

const demoSteps = [
  '캘린더를 열어요.',
  '새 일정 만들기를 눌러요.',
  '회의 정보를 입력해요.',
];

function InteractiveGuide() {
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState('invite');
  const [maskVisible, setMaskVisible] = useState(false);
  const [highlightLayout, setHighlightLayout] = useState(null);
  const pageRef = useRef(null);
  const inviteRef = useRef(null);
  const membersRef = useRef(null);
  const calloutRef = useRef(null);
  const step = steps[activeStep];
  const panelOpen = activeStep >= 2;
  const canShowTarget = step.id === 'target' || step.id === 'next';
  const targetStepIndex = step.id === 'next' ? 1 : 0;

  useLayoutEffect(() => {
    if (!canShowTarget) {
      setHighlightLayout(null);
      return undefined;
    }

    const page = pageRef.current;
    const target = selectedTarget === 'invite' ? inviteRef.current : membersRef.current;
    const callout = calloutRef.current;
    if (!page || !target || !callout) return undefined;

    const measure = () => {
      const rect = getOffsetRect(target, page);
      if (!rect || rect.width <= 0 || rect.height <= 0) return;

      const pageWidth = page.clientWidth;
      const pageHeight = page.clientHeight;
      const cardWidth = callout.offsetWidth;
      const cardHeight = callout.offsetHeight;
      const left = Math.max(12, Math.min(rect.left, pageWidth - cardWidth - 12));
      const below = rect.top + rect.height + 12;
      const maxTop = Math.max(12, pageHeight - cardHeight - 12);
      const hasRoomBelow = below + cardHeight <= pageHeight - 12;
      const top = Math.min(hasRoomBelow ? below : Math.max(12, rect.top - cardHeight - 12), maxTop);

      setHighlightLayout({
        box: {
          left: Math.max(0, rect.left - 4),
          top: Math.max(0, rect.top - 4),
          width: rect.width + 8,
          height: rect.height + 8,
        },
        card: {
          left,
          top,
          above: !hasRoomBelow,
          arrowLeft: Math.max(14, Math.min(cardWidth - 24, rect.left + rect.width / 2 - left - 5)),
        },
      });
    };

    measure();
    window.addEventListener('resize', measure);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(page);
    observer?.observe(target);
    observer?.observe(callout);
    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, [activeStep, canShowTarget, selectedTarget]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = window.setTimeout(() => {
      if (activeStep === steps.length - 1) {
        setIsPlaying(false);
      } else {
        setActiveStep((current) => current + 1);
      }
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [activeStep, isPlaying]);

  function goToStep(index) {
    setActiveStep(Math.max(0, Math.min(steps.length - 1, index)));
    setIsPlaying(false);
  }

  function restart() {
    setActiveStep(0);
    setIsPlaying(false);
    setSelectedTarget('invite');
    setMaskVisible(false);
  }

  return (
    <div className="interactive-guide" aria-label="AI Navigator 사용 흐름 시뮬레이션">
      <div className="tour-stage-heading">
        <div>
          <span className="tour-demo-label"><i /> 화면 미리보기</span>
          <p>아래 화면은 실제 기능을 설명하는 시뮬레이션입니다.</p>
        </div>
        <span className="tour-shortcut">실제 동작은 Chrome 확장 프로그램에서 제공</span>
      </div>

      <div className={`tour-browser tour-stage-${step.id}`}>
        <div className="tour-browser-bar">
          <div className="tour-browser-dots"><i /><i /><i /></div>
          <div className="tour-address">{step.id === 'install' ? 'chrome://extensions' : 'calendar.example.com'}</div>
          <button
            className={`tour-extension-icon ${step.id === 'open' ? 'is-highlighted' : ''}`}
            onClick={() => goToStep(2)}
            disabled={step.id === 'install'}
            aria-label="시뮬레이션: Navigator 확장 프로그램 열기"
            title="Navigator 열기 시뮬레이션"
          >
            N
          </button>
        </div>

        <div className={`tour-browser-content ${panelOpen ? 'with-panel' : ''}`}>
          <div ref={pageRef} className={`tour-webpage ${step.id === 'install' ? 'is-install-page' : ''} ${step.id === 'handoff' ? 'is-ai-page' : ''} ${step.id === 'capture' ? 'is-capture-page' : ''} ${step.id === 'finish' ? 'is-finish-page' : ''}`}>
            {step.id === 'install' ? (
              <div className="tour-install-screen">
                <span>CHROME EXTENSIONS</span>
                <h3>개발용 확장 프로그램</h3>
                <div className="tour-install-card">
                  <span className="tour-panel-mark">N</span>
                  <div><strong>AI Navigator</strong><p>개발자 모드에서 압축해제된 폴더를 로드합니다.</p></div>
                </div>
                <ol><li>개발자 모드 켜기</li><li>압축해제된 확장 프로그램 로드</li><li>extension 폴더 선택</li></ol>
                <p className="tour-install-note">Chrome 웹 스토어 설치는 아직 제공하지 않습니다.</p>
              </div>
            ) : step.id === 'handoff' ? (
              <div className="tour-ai-tab">
                <span className="tour-ai-mark">G</span>
                <div>
                  <strong>Gemini / ChatGPT</strong>
                  <p>새 탭에서 직접 열고, 복사한 질문을 붙여 넣습니다.</p>
                  <div className="tour-ai-prompt">캘린더에 팀 회의를 예약하는 방법을 단계로 정리해 주세요.</div>
                  <div className="tour-ai-user-note">답변 전송과 복사는 사용자가 직접 합니다.</div>
                </div>
              </div>
            ) : step.id === 'capture' ? (
              <div className="tour-screenshot">
                <div className="tour-screenshot-top"><span>캡처 미리보기</span><span>기기 안에서 편집</span></div>
                <div className="tour-screenshot-row">
                  <span>이메일</span><b>alex@example.com</b>
                  {maskVisible && <div className="tour-opaque-mask" aria-label="사용자가 직접 적용한 불투명 가리기" />}
                </div>
                <div className="tour-screenshot-row"><span>회의</span><b>주간 팀 미팅</b></div>
                <button
                  className="tour-mask-toggle"
                  aria-pressed={maskVisible}
                  onClick={() => setMaskVisible((visible) => !visible)}
                >
                  {maskVisible ? '가리기 예시 해제' : '예시 영역 가리기'}
                </button>
              </div>
            ) : step.id === 'finish' ? (
              <div className="tour-finish-screen">
                <span>가이드 진행 예시</span>
                <h3>작업 결과는 직접 확인해요.</h3>
                <p>AI Navigator는 목표가 달성됐는지 자동으로 판단하지 않습니다.</p>
              </div>
            ) : (
              <>
                <div className="tour-page-sidebar">
                  <strong>Calendar</strong>
                  <button
                    ref={membersRef}
                    className={selectedTarget === 'members' && canShowTarget ? 'is-target' : ''}
                    aria-pressed={selectedTarget === 'members' && canShowTarget}
                    onClick={() => canShowTarget && setSelectedTarget('members')}
                  >
                    팀 캘린더
                  </button>
                  <span>내 일정</span>
                  <span>설정</span>
                </div>
                <div className="tour-page-main">
                  <span className="tour-page-eyebrow">MY CALENDAR</span>
                  <h3>이번 주 일정</h3>
                  <p>회의를 만들고 팀원과 공유하세요.</p>
                  <div className="tour-calendar-toolbar">
                    <span>6월 10일 – 16일</span>
                    <button
                      ref={inviteRef}
                      className={selectedTarget === 'invite' && canShowTarget ? 'is-target' : ''}
                      aria-pressed={selectedTarget === 'invite' && canShowTarget}
                      onClick={() => canShowTarget && setSelectedTarget('invite')}
                    >
                      + 일정 만들기
                    </button>
                  </div>
                  <div className="tour-calendar-grid">
                    <span>09:00</span><i /><span>10:00</span><i /><span>11:00</span><i />
                    <div className="tour-calendar-event">팀 미팅</div>
                  </div>
                  {canShowTarget && (
                    <>
                      <div
                        className="tour-highlight"
                        aria-hidden="true"
                        style={{
                          visibility: highlightLayout ? 'visible' : 'hidden',
                          ...(highlightLayout ? {
                            left: `${highlightLayout.box.left}px`,
                            top: `${highlightLayout.box.top}px`,
                            width: `${highlightLayout.box.width}px`,
                            height: `${highlightLayout.box.height}px`,
                          } : {}),
                        }}
                      />
                      <div
                        ref={calloutRef}
                        className={`tour-callout ${highlightLayout?.card.above ? 'is-above' : ''}`}
                        aria-hidden={!highlightLayout}
                        style={{
                          visibility: highlightLayout ? 'visible' : 'hidden',
                          ...(highlightLayout ? {
                            left: `${highlightLayout.card.left}px`,
                            top: `${highlightLayout.card.top}px`,
                            '--tour-arrow-left': `${highlightLayout.card.arrowLeft}px`,
                          } : {}),
                        }}
                      >
                        <span>STEP {step.id === 'next' ? '02' : '01'} / 03</span>
                        <strong>
                          {step.id === 'next'
                            ? '선택한 위치는 그대로예요.'
                            : selectedTarget === 'invite' ? '일정 만들기 버튼' : '팀 캘린더'}
                        </strong>
                        <p>
                          {step.id === 'next'
                            ? '다른 요소는 사용자가 다시 선택해야 합니다.'
                            : '이 위치는 사용자가 직접 선택한 예시입니다.'}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          <aside className={`tour-panel ${panelOpen ? 'is-open' : ''}`} aria-label="시뮬레이션 사이드 패널">
            <div className="tour-panel-head">
              <span className="tour-panel-mark">N</span>
              <strong>navigator<span>.</span></strong>
              <small>시뮬레이션</small>
            </div>
            <div className="tour-panel-body">
              {step.id === 'goal' && (
                <>
                  <span className="tour-panel-kicker">새 가이드</span>
                  <strong className="tour-panel-title">무엇을 해볼까요?</strong>
                  <span className="tour-field-label">목표</span>
                  <div className="tour-input"><span className="tour-typed">캘린더에 팀 회의를 예약하고 싶어</span><i /></div>
                  <span className="tour-panel-note">목표로 AI 앱에 가져갈 질문을 준비합니다.</span>
                </>
              )}
              {step.id === 'handoff' && (
                <>
                  <span className="tour-panel-kicker">AI 앱에 직접 질문하기</span>
                  <strong className="tour-panel-title">질문을 가져가세요.</strong>
                  <div className="tour-prompt-card">
                    <span>복사할 질문</span>
                    <p>캘린더에 팀 회의를 예약하는 방법을 단계별로 알려 주세요.</p>
                    <span className="tour-copy-state">질문 복사 · 시뮬레이션</span>
                  </div>
                  <span className="tour-panel-note">AI 사이트를 직접 열고 질문을 붙여 넣습니다.</span>
                </>
              )}
              {step.id === 'plan' && (
                <>
                  <span className="tour-panel-kicker">붙여 넣은 답변</span>
                  <strong className="tour-panel-title">단계가 정리됐어요.</strong>
                  <div className="tour-step-progress"><span>단계 1 / 3</span><span>33%</span></div>
                  <div className="tour-progress-line"><i /></div>
                  <ol className="tour-guide-steps">
                    {demoSteps.map((item, index) => (
                      <li className={index === 0 ? 'is-current' : ''} key={item}>
                        <span>{String(index + 1).padStart(2, '0')}</span>{item}
                      </li>
                    ))}
                  </ol>
                  <span className="tour-panel-note">예시 답변의 줄을 단계로 보여주는 화면입니다.</span>
                </>
              )}
              {(step.id === 'target' || step.id === 'next') && (
                <>
                  <span className="tour-panel-kicker">진행 중 · 단계 {targetStepIndex + 1} / 3</span>
                  <strong className="tour-panel-title">{demoSteps[targetStepIndex]}</strong>
                  <div className="tour-step-progress"><span>{step.id === 'target' ? '위치를 직접 선택' : '다음 단계로 이동'}</span><span>{step.id === 'target' ? '33%' : '67%'}</span></div>
                  <div className="tour-progress-line"><i style={{ width: step.id === 'target' ? '33%' : '67%' }} /></div>
                  <span className="tour-panel-note">
                    {step.id === 'target' ? '페이지에서 안내할 요소를 선택해 보세요.' : '다음 단계는 설명만 바뀌고, 위치는 그대로 유지됩니다.'}
                  </span>
                  {step.id === 'next' && (
                    <button className="tour-reselect" onClick={() => setSelectedTarget((target) => target === 'invite' ? 'members' : 'invite')}>
                      다른 예시 위치 다시 선택 ↗
                    </button>
                  )}
                </>
              )}
              {step.id === 'capture' && (
                <>
                  <span className="tour-panel-kicker">사용자가 눌렀을 때만 캡처</span>
                  <strong className="tour-panel-title">공유 전 직접 가리기</strong>
                  <div className="tour-mask-tools"><span>▱ 사각형</span><span>〰 붓</span><span>↶ 취소</span></div>
                  <span className="tour-panel-note">검은색으로 불투명하게 가립니다. 자동 탐지는 하지 않습니다.</span>
                  <span className="tour-panel-note">다운로드 후 외부 AI 앱에 첨부할지는 사용자가 결정합니다.</span>
                </>
              )}
              {step.id === 'finish' && (
                <>
                  <span className="tour-panel-kicker">가이드 마무리</span>
                  <strong className="tour-panel-title">목표를 직접 확인하세요.</strong>
                  <span className="tour-panel-note">작업 완료는 자동으로 확인하지 않습니다.</span>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>

      <div className="tour-caption" aria-live="polite">
        <div>
          <span className="tour-caption-step">STEP {String(activeStep + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}</span>
          <h3>{step.title}</h3>
          <p>{step.description}</p>
        </div>
        <div className="tour-controls">
          <div className="tour-progress-label">
            <span>진행률</span><span>{Math.round(((activeStep + 1) / steps.length) * 100)}%</span>
          </div>
          <div className="tour-progress-track" role="progressbar" aria-label="가이드 진행률" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(((activeStep + 1) / steps.length) * 100)}>
            <span style={{ width: `${((activeStep + 1) / steps.length) * 100}%` }} />
          </div>
          <div className="tour-control-buttons">
            <button onClick={restart} aria-label="처음부터 보기">처음부터</button>
            <button
              onClick={() => {
                if (!isPlaying && activeStep === steps.length - 1) {
                  setActiveStep(0);
                  setIsPlaying(true);
                } else {
                  setIsPlaying((playing) => !playing);
                }
              }}
              aria-label={isPlaying ? '일시정지' : '자동 재생'}
              aria-pressed={isPlaying}
            >
              {isPlaying ? 'Ⅱ 일시정지' : '▶ 재생'}
            </button>
            <div className="tour-control-spacer" />
            <button onClick={() => goToStep(activeStep - 1)} disabled={activeStep === 0} aria-label="이전 가이드 단계">← 이전</button>
            <button className="tour-next" onClick={() => goToStep(activeStep + 1)} disabled={activeStep === steps.length - 1} aria-label="다음 가이드 단계">
              다음 →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InteractiveGuide;
