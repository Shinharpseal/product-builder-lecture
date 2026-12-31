import { useState } from 'react';
import './App.css';

const AI_SERVICES = {
  Gemini: 'https://gemini.google.com/app',
  ChatGPT: 'https://chatgpt.com/',
};

function makePrompt(goal) {
  return `나는 다음 목표를 달성하고 싶어요: "${goal}".

초보자도 따라 할 수 있도록 한국어로 실행 단계를 작성해 주세요.
각 단계는 한 가지 행동만 담고, 짧고 구체적으로 번호를 붙여 주세요.
불필요한 설명이나 API 사용 안내는 제외해 주세요.`;
}

function parseSteps(response) {
  return response
    .split('\n')
    .map((line) => line.replace(/^\s*(?:(?:\d+[.)]|[-*•])\s*)/, '').trim())
    .filter(Boolean);
}

function App() {
  const [goal, setGoal] = useState('');
  const [service, setService] = useState('Gemini');
  const [response, setResponse] = useState('');
  const [steps, setSteps] = useState([]);
  const [activeStep, setActiveStep] = useState(0);
  const [stage, setStage] = useState('goal');
  const [copyMessage, setCopyMessage] = useState('');

  const prompt = makePrompt(goal);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyMessage('프롬프트를 복사했어요. AI 앱에 붙여 넣어 주세요.');
    } catch {
      setCopyMessage('복사할 수 없어요. 아래 프롬프트를 직접 선택해 복사해 주세요.');
    }
  }

  function startGuide(event) {
    event.preventDefault();
    const parsedSteps = parseSteps(response);
    if (parsedSteps.length === 0) return;
    setSteps(parsedSteps);
    setActiveStep(0);
    setStage('guide');
  }

  function reset() {
    setGoal('');
    setResponse('');
    setSteps([]);
    setActiveStep(0);
    setCopyMessage('');
    setStage('goal');
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" onClick={reset} aria-label="AI Navigator 홈">
          <span className="brand-mark" aria-hidden="true">✳</span>
          <span>navigator<span className="brand-dot">.</span></span>
        </a>
        <div className="privacy-pill">
          <span className="privacy-dot" />
          API 키 없이, 내 AI 앱으로
        </div>
      </header>

      <section className="workspace" aria-live="polite">
        <aside className="sidebar">
          <div className="sidebar-label">YOUR WORKSPACE</div>
          <div className={`nav-item ${stage === 'goal' ? 'is-active' : ''}`}>
            <span className="nav-number">01</span>
            <span>목표 설정</span>
            {stage !== 'goal' && <span className="nav-check" aria-label="완료">✓</span>}
          </div>
          <div className={`nav-item ${stage === 'connect' ? 'is-active' : ''}`}>
            <span className="nav-number">02</span>
            <span>AI와 계획하기</span>
            {stage === 'guide' && <span className="nav-check" aria-label="완료">✓</span>}
          </div>
          <div className={`nav-item ${stage === 'guide' ? 'is-active' : ''}`}>
            <span className="nav-number">03</span>
            <span>한 단계씩 실행</span>
          </div>
          <div className="sidebar-note">
            <span className="note-icon" aria-hidden="true">♡</span>
            <p>AI는 이미 쓰고 있는 앱에서. 우리는 실행을 더 쉽게.</p>
          </div>
        </aside>

        <div className="main-panel">
          {stage === 'goal' && (
            <div className="content-card goal-card">
              <div className="eyebrow"><span /> SMALL STEPS, REAL PROGRESS</div>
              <h1>하고 싶은 일을<br /><em>시작할 수 있게.</em></h1>
              <p className="intro">
                목표를 적으면 AI 앱에 전달할 프롬프트를 준비해 드려요.
                답변을 가져오면 실행 단계를 하나씩 따라갈 수 있어요.
              </p>
              <form onSubmit={(event) => {
                event.preventDefault();
                if (goal.trim()) setStage('connect');
              }}>
                <label htmlFor="goal" className="field-label">지금 이루고 싶은 목표</label>
                <textarea
                  id="goal"
                  className="goal-input"
                  value={goal}
                  onChange={(event) => setGoal(event.target.value)}
                  placeholder="예: 포트폴리오 웹사이트를 만들고 싶어"
                  rows={3}
                  required
                />
                <div className="form-footer">
                  <span className="helper-text">작고 구체적인 목표일수록 좋아요.</span>
                  <button className="primary-button" type="submit" disabled={!goal.trim()}>
                    계획 시작하기 <span aria-hidden="true">↗</span>
                  </button>
                </div>
              </form>
              <div className="how-it-works">
                <div><span className="how-icon">01</span><strong>목표 입력</strong><small>하고 싶은 일을 적어요</small></div>
                <span className="how-arrow" aria-hidden="true">→</span>
                <div><span className="how-icon">02</span><strong>AI 앱에 전달</strong><small>직접 열고 답변을 받아요</small></div>
                <span className="how-arrow" aria-hidden="true">→</span>
                <div><span className="how-icon">03</span><strong>한 단계씩 실행</strong><small>내 속도로 진행해요</small></div>
              </div>
            </div>
          )}

          {stage === 'connect' && (
            <div className="content-card connect-card">
              <button className="back-button" onClick={() => setStage('goal')}>← 목표 수정</button>
              <div className="eyebrow"><span /> YOUR AI, YOUR CHOICE</div>
              <h1>자주 쓰는 AI에게<br /><em>계획을 부탁해요.</em></h1>
              <p className="intro">아래 프롬프트를 복사해 AI 앱에 붙여 넣고, 답변을 다시 가져와 주세요.</p>
              <div className="service-picker" role="group" aria-label="AI 서비스 선택">
                {Object.keys(AI_SERVICES).map((name) => (
                  <button
                    className={`service-option ${service === name ? 'selected' : ''}`}
                    key={name}
                    onClick={() => setService(name)}
                    aria-pressed={service === name}
                  >
                    <span className={`service-logo ${name.toLowerCase()}`}>{name === 'Gemini' ? '✦' : '◎'}</span>
                    <span>{name}</span>
                    <span className="radio-dot" />
                  </button>
                ))}
              </div>
              <a className="open-ai-button" href={AI_SERVICES[service]} target="_blank" rel="noreferrer">
                {service} 열기 <span aria-hidden="true">↗</span>
              </a>
              <div className="prompt-heading">
                <label htmlFor="prompt">복사할 프롬프트</label>
                <button className="copy-button" onClick={copyPrompt}>복사하기</button>
              </div>
              <textarea id="prompt" className="prompt-box" value={prompt} readOnly rows={5} />
              <p className="copy-message" role="status">{copyMessage}</p>
              <label htmlFor="ai-response" className="field-label response-label">AI의 답변 붙여 넣기</label>
              <textarea
                id="ai-response"
                className="response-input"
                value={response}
                onChange={(event) => setResponse(event.target.value)}
                placeholder={'예:\n1. 먼저 필요한 내용을 정리해요.\n2. 첫 번째 화면을 만들어 봐요.'}
                rows={4}
              />
              <div className="form-footer">
                <span className="helper-text">답변은 이 브라우저 안에서 단계로 정리돼요.</span>
                <button className="primary-button" onClick={startGuide} disabled={!response.trim()}>
                  단계 확인하기 <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          )}

          {stage === 'guide' && (
            <div className="content-card guide-card">
              <button className="back-button" onClick={() => setStage('connect')}>← 계획으로</button>
              <div className="eyebrow"><span /> YOUR ACTION PLAN</div>
              <h1>천천히, 하나씩.<br /><em>지금은 이것만 해요.</em></h1>
              <div className="guide-meta">
                <span className="meta-label">나의 목표</span>
                <span>{goal}</span>
              </div>
              <div className="progress-row">
                <span>STEP {String(activeStep + 1).padStart(2, '0')} <span className="progress-total">/ {String(steps.length).padStart(2, '0')}</span></span>
                <span>{Math.round(((activeStep + 1) / steps.length) * 100)}% 완료</span>
              </div>
              <div className="progress-track"><span style={{ width: `${((activeStep + 1) / steps.length) * 100}%` }} /></div>
              <article className="step-card">
                <div className="step-badge">STEP {String(activeStep + 1).padStart(2, '0')}</div>
                <h2>{steps[activeStep]}</h2>
                <p>이 단계를 마쳤다면 다음으로 넘어가세요. 서두르지 않아도 괜찮아요.</p>
              </article>
              <div className="step-list" aria-label="전체 단계">
                {steps.map((step, index) => (
                  <button
                    key={`${step}-${index}`}
                    className={`step-list-item ${index === activeStep ? 'current' : ''} ${index < activeStep ? 'completed' : ''}`}
                    onClick={() => setActiveStep(index)}
                  >
                    <span>{index < activeStep ? '✓' : String(index + 1).padStart(2, '0')}</span>
                    <span>{step}</span>
                  </button>
                ))}
              </div>
              <div className="guide-actions">
                <button className="secondary-button" onClick={() => setActiveStep(Math.max(0, activeStep - 1))} disabled={activeStep === 0}>
                  ← 이전
                </button>
                {activeStep < steps.length - 1 ? (
                  <button className="primary-button" onClick={() => setActiveStep(activeStep + 1)}>
                    다음 단계 <span aria-hidden="true">→</span>
                  </button>
                ) : (
                  <button className="primary-button" onClick={reset}>
                    목표 완료 <span aria-hidden="true">✓</span>
                  </button>
                )}
              </div>
            </div>
          )}
          <footer className="page-footer">
            <span>AI Navigator</span>
            <span>AI 응답은 외부 AI 앱에서 직접 확인해 주세요.</span>
          </footer>
        </div>
      </section>
    </main>
  );
}

export default App;
