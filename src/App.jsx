import { useState } from 'react';
import './App.css';
import { AI_SERVICES, makePrompt, parseSteps } from './guide';

function App() {
  const [view, setView] = useState('home');
  const [openFaq, setOpenFaq] = useState(0);
  const [goal, setGoal] = useState('');
  const [service, setService] = useState('Gemini');
  const [response, setResponse] = useState('');
  const [steps, setSteps] = useState([]);
  const [activeStep, setActiveStep] = useState(0);
  const [stage, setStage] = useState('goal');
  const [copyMessage, setCopyMessage] = useState('');

  const prompt = makePrompt(goal);

  function showDemo() {
    setView('demo');
    setStage('goal');
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }

  function showHome() {
    setView('home');
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }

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

  if (view === 'demo') {
    return (
      <main className="demo-page">
        <header className="site-header demo-header">
          <a className="wordmark" href="#home" onClick={showHome}>navigator<span>.</span></a>
          <button className="text-button" onClick={showHome}>← 사이트로</button>
        </header>
        <section className="demo-layout">
          <div className="demo-rail">
            <p className="rail-caption">가이드 만들기</p>
            {['목표 적기', 'AI와 계획하기', '단계 따라가기'].map((item, index) => (
              <div className={`rail-item ${['goal', 'connect', 'guide'][index] === stage ? 'active' : ''}`} key={item}>
                <span>{String(index + 1).padStart(2, '0')}</span>{item}
              </div>
            ))}
            <p className="rail-footnote">AI에 직접 연결하지 않아요.<br />사용자가 복사하고 붙여 넣습니다.</p>
          </div>
          <div className="demo-main">
            {stage === 'goal' && (
              <section className="demo-card">
                <p className="kicker">먼저, 하고 싶은 일을 정해요</p>
                <h1>무엇을 해내고<br />싶으신가요?</h1>
                <p className="body-copy">목표를 한 문장으로 적어 주세요. 쓰고 있는 AI 앱에 가져갈 질문을 함께 준비해요.</p>
                <label htmlFor="goal" className="input-label">나의 목표</label>
                <textarea
                  id="goal"
                  className="text-area"
                  value={goal}
                  onChange={(event) => setGoal(event.target.value)}
                  placeholder="예: 캘린더에 팀 회의를 예약하고 싶어"
                  rows={3}
                />
                <div className="card-actions">
                  <span className="microcopy">목표는 이 브라우저 안에서만 사용됩니다.</span>
                  <button className="blue-button" onClick={() => goal.trim() && setStage('connect')} disabled={!goal.trim()}>
                    다음 <span aria-hidden="true">→</span>
                  </button>
                </div>
              </section>
            )}
            {stage === 'connect' && (
              <section className="demo-card">
                <button className="back-link" onClick={() => setStage('goal')}>← 목표 수정</button>
                <p className="kicker">두 번째, 내 AI 앱에서 계획을 받아요</p>
                <h1>복사해서 묻고,<br />답변을 가져오세요.</h1>
                <p className="body-copy">AI 앱은 새 탭에서 직접 열립니다. 로그인과 답변 전송은 사용자가 직접 합니다.</p>
                <div className="provider-row">
                  {Object.keys(AI_SERVICES).map((name) => (
                    <button className={`provider ${service === name ? 'chosen' : ''}`} key={name} onClick={() => setService(name)} aria-pressed={service === name}>
                      <span className="provider-mark">{name === 'Gemini' ? 'G' : 'C'}</span>
                      <span>{name}</span>
                      <span className="provider-radio" />
                    </button>
                  ))}
                </div>
                <div className="prompt-label-row">
                  <label htmlFor="prompt" className="input-label">질문</label>
                  <button className="small-button" onClick={copyPrompt}>질문 복사</button>
                </div>
                <textarea id="prompt" className="text-area prompt-area" value={prompt} readOnly rows={5} />
                <p className="inline-status" role="status">{copyMessage}</p>
                <div className="handoff-row">
                  <a className="text-link" href={AI_SERVICES[service]} target="_blank" rel="noreferrer">{service} 새 탭에서 열기 ↗</a>
                  <span className="microcopy">답변을 아래 칸에 붙여 넣으세요.</span>
                </div>
                <label htmlFor="ai-response" className="input-label response-label">받은 답변</label>
                <textarea id="ai-response" className="text-area" value={response} onChange={(event) => setResponse(event.target.value)} placeholder={'1. 첫 번째 할 일을 해요.\n2. 결과를 확인해요.'} rows={4} />
                <div className="card-actions">
                  <span className="microcopy">붙여 넣은 답변은 서버로 전송되지 않습니다.</span>
                  <button className="blue-button" onClick={startGuide} disabled={!response.trim()}>가이드 보기 →</button>
                </div>
              </section>
            )}
            {stage === 'guide' && (
              <section className="demo-card">
                <button className="back-link" onClick={() => setStage('connect')}>← 계획으로</button>
                <p className="kicker">지금은 한 단계만 보면 돼요</p>
                <h1>작게 나눠서<br />하나씩 해봐요.</h1>
                <div className="goal-strip"><span>목표</span>{goal}</div>
                <div className="guide-progress">
                  <span>단계 {activeStep + 1} / {steps.length}</span>
                  <span>{Math.round(((activeStep + 1) / steps.length) * 100)}%</span>
                </div>
                <div className="progress-line"><span style={{ width: `${((activeStep + 1) / steps.length) * 100}%` }} /></div>
                <article className="current-step">
                  <span className="step-index">STEP {String(activeStep + 1).padStart(2, '0')}</span>
                  <h2>{steps[activeStep]}</h2>
                  <p>끝났다면 다음 단계로 넘어가세요. 아직이면 이 화면에 머물러도 괜찮아요.</p>
                </article>
                <ol className="demo-step-list">
                  {steps.map((step, index) => (
                    <li key={`${step}-${index}`} className={index === activeStep ? 'selected-step' : index < activeStep ? 'done-step' : ''}>
                      <button onClick={() => setActiveStep(index)}><span>{index < activeStep ? '✓' : String(index + 1).padStart(2, '0')}</span>{step}</button>
                    </li>
                  ))}
                </ol>
                <div className="guide-controls">
                  <button className="plain-button" onClick={() => setActiveStep(Math.max(0, activeStep - 1))} disabled={activeStep === 0}>← 이전</button>
                  {activeStep < steps.length - 1 ? (
                    <button className="blue-button" onClick={() => setActiveStep(activeStep + 1)}>다음 단계 →</button>
                  ) : (
                    <button className="blue-button" onClick={() => { reset(); showHome(); }}>마치기 ✓</button>
                  )}
                </div>
              </section>
            )}
            <p className="demo-disclaimer">웹 데모는 외부 사이트에 오버레이를 띄우지 않습니다. 그 기능은 확장 프로그램에서 제공합니다.</p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="marketing-page">
      <header className="site-header">
        <a className="wordmark" href="#top" onClick={(event) => { event.preventDefault(); showHome(); }}>navigator<span>.</span></a>
        <nav className="main-nav" aria-label="주 메뉴">
          <a href="#how">작동 방식</a>
          <a href="#extension">확장 프로그램</a>
          <a href="#privacy">개인정보</a>
        </nav>
        <button className="header-cta" onClick={showDemo}>가이드 체험 <span aria-hidden="true">↗</span></button>
      </header>

      <section className="hero-section" id="top">
        <div className="hero-copy">
          <p className="kicker"><span className="kicker-line" /> 화면을 보며 따라가는 작업 안내</p>
          <h1>막히는 순간,<br />다음 한 걸음을<br /><span>함께 찾습니다.</span></h1>
          <p className="hero-description">복잡한 웹 작업을 작은 단계로 나눠 보세요. 내가 쓰는 AI 앱과 브라우저 확장 프로그램이 옆에서 차근차근 안내합니다.</p>
          <div className="hero-actions">
            <button className="blue-button" onClick={showDemo}>사용해 보기 <span aria-hidden="true">→</span></button>
            <a className="quiet-link" href="#how">어떻게 작동하나요? ↓</a>
          </div>
          <div className="plain-proof"><span className="proof-dot" /> API 키 없음 <span className="proof-separator">·</span> 화면은 승인 전 공유되지 않음</div>
        </div>
        <div className="hero-visual" aria-label="웹사이트와 사이드 패널 가이드 미리보기">
          <div className="browser-window">
            <div className="browser-chrome">
              <div className="browser-dots"><i /><i /><i /></div>
              <div className="address-bar">app.example.com/settings</div>
              <span className="browser-menu">···</span>
            </div>
            <div className="browser-body">
              <aside className="mock-sidebar">
                <strong>Workspace</strong>
                <span>⌂ &nbsp; Overview</span>
                <span className="mock-active">⚙ &nbsp; Settings</span>
                <span>▤ &nbsp; Members</span>
                <span>▱ &nbsp; Billing</span>
              </aside>
              <div className="mock-page">
                <p className="mock-overline">WORKSPACE SETTINGS</p>
                <h2>Manage your team</h2>
                <p className="mock-muted">Invite people to collaborate in your workspace.</p>
                <div className="mock-toolbar"><span>Members</span><button>Invite a member</button></div>
                <div className="mock-table">
                  <span>Name</span><span>Role</span>
                  <span className="mock-person"><i /> Taylor Morgan</span><span>Admin</span>
                  <span className="mock-person"><i /> Alex Kim</span><span>Editor</span>
                </div>
              </div>
              <div className="mock-highlight" />
              <div className="mock-callout"><span className="callout-step">STEP 2 OF 4</span><strong>초대 버튼을 찾아보세요.</strong><p>팀원을 추가하려면 이 버튼을 누르세요.</p><button>다음 단계 <b>→</b></button></div>
            </div>
          </div>
          <div className="visual-note"><span>01</span> 실제 작업 화면 위에 표시되는 안내</div>
        </div>
      </section>

      <div className="principle-strip">
        <span>우리가 지키는 방식</span>
        <p>AI는 사용자가 직접 선택합니다.</p>
        <p>화면 캡처는 사용자가 요청할 때만 합니다.</p>
        <p>가이드는 브라우저 안에서 작동합니다.</p>
      </div>

      <section className="section how-section" id="how">
        <div className="section-heading">
          <p className="kicker">간단한 세 단계</p>
          <h2>새로운 도구를 배울 때,<br />옆에서 짚어 드려요.</h2>
          <p>자동으로 대신 클릭하지 않습니다. 이해하고 직접 해볼 수 있도록 다음 행동만 보여 드립니다.</p>
        </div>
        <div className="how-grid">
          <article className="how-card">
            <span className="card-number">01</span>
            <h3>하고 싶은 일을 적어요</h3>
            <p>결과를 말해 주세요. “프로필을 바꾸고 싶어”처럼 평소 말투 그대로면 충분해요.</p>
            <div className="example-note">예: 예약 페이지를 만들고 싶어요</div>
          </article>
          <article className="how-card">
            <span className="card-number">02</span>
            <h3>내 AI 앱에서 계획을 받아요</h3>
            <p>Gemini나 ChatGPT를 직접 열어 질문을 붙여 넣고, 답변을 Navigator로 가져옵니다.</p>
            <div className="example-note">복사 → 직접 붙여넣기 → 다시 복사</div>
          </article>
          <article className="how-card">
            <span className="card-number">03</span>
            <h3>화면에서 한 단계씩 진행해요</h3>
            <p>확장 프로그램이 현재 페이지에서 선택한 요소를 표시해 줍니다. 다음 단계는 내가 눌러요.</p>
            <div className="example-note">사용자 주도 · 언제든 멈출 수 있어요</div>
          </article>
        </div>
      </section>

      <section className="extension-section" id="extension">
        <div className="extension-copy">
          <p className="kicker">브라우저 확장 프로그램</p>
          <h2>작업하는 페이지를<br />떠나지 않아도 돼요.</h2>
          <p>사이드 패널에서 목표와 단계를 보고, 현재 페이지에서 안내할 위치를 직접 고르세요. 사이트마다 작동 여부는 다를 수 있습니다.</p>
          <a className="text-link" href="#install">설치 방법 보기 ↓</a>
        </div>
        <div className="extension-preview">
          <div className="preview-page">
            <div className="preview-page-header"><span>ACME / SETTINGS</span><b>Team members</b></div>
            <div className="preview-lines"><i /><i /><i /></div>
            <div className="preview-target">Invite a teammate</div>
            <div className="preview-lines short"><i /><i /></div>
          </div>
          <div className="preview-panel">
            <div className="panel-title"><span className="panel-mark">N</span> Navigator <span className="panel-more">···</span></div>
            <span className="panel-progress">STEP 2 <span>/ 4</span></span>
            <h3>팀원 초대 버튼을 찾아보세요.</h3>
            <p>선택한 위치가 맞는지 확인한 뒤 직접 클릭하세요.</p>
            <button>다음 단계 →</button>
            <div className="panel-rule" />
            <span className="panel-foot">이 탭에서만 가이드 표시 중</span>
          </div>
        </div>
      </section>

      <section className="install-section" id="install">
        <div className="install-title">
          <p className="kicker">직접 설치해 보기</p>
          <h2>개발 중인 확장 프로그램을<br />Chrome에서 열어 보세요.</h2>
          <p>아직 Chrome 웹 스토어에 등록되지 않은 개발용 빌드입니다.</p>
        </div>
        <ol className="install-steps">
          <li><span>1</span><div><strong>확장 프로그램 페이지 열기</strong><p>Chrome 주소창에 <code>chrome://extensions</code> 입력</p></div></li>
          <li><span>2</span><div><strong>개발자 모드 켜기</strong><p>페이지 오른쪽 위의 개발자 모드를 활성화</p></div></li>
          <li><span>3</span><div><strong>압축해제된 확장 프로그램 로드</strong><p>저장소 ZIP을 풀고 <code>extension</code> 폴더를 선택하세요. <a className="inline-download" href="https://github.com/Shinharpseal/product-builder-lecture/archive/refs/heads/main.zip">저장소 ZIP 다운로드 ↗</a></p></div></li>
        </ol>
      </section>

      <section className="privacy-section" id="privacy">
        <div>
          <p className="kicker">처음부터 정한 원칙</p>
          <h2>당신의 화면은<br />당신이 결정해요.</h2>
        </div>
        <div className="privacy-list">
          <article><span>01</span><div><h3>자동 화면 감시 없음</h3><p>화면은 캡처 버튼을 눌렀을 때만 가져옵니다.</p></div></article>
          <article><span>02</span><div><h3>외부 전송 전 확인</h3><p>가림 처리를 확인하고, 외부 AI 앱에 올릴지는 사용자가 정합니다.</p></div></article>
          <article><span>03</span><div><h3>API 키와 AI 서버 없음</h3><p>기존 AI 웹사이트로 직접 이동합니다. 이 서비스가 AI 요청을 대신 보내지 않습니다.</p></div></article>
        </div>
      </section>

      <section className="faq-section">
        <div className="faq-heading"><p className="kicker">자주 묻는 질문</p><h2>시작하기 전에</h2></div>
        <div className="faq-list">
          {[
            ['이 서비스가 AI API를 호출하나요?', '아니요. API 키를 받거나 AI 요청을 대신 전송하지 않습니다. 사용자가 Gemini 또는 ChatGPT 웹사이트를 직접 이용합니다.'],
            ['모든 사이트에서 작동하나요?', '아니요. Chrome이 확장 프로그램 실행을 허용하는 페이지에서만 동작하며, 사이트별 DOM과 UI에 따라 안내 방식이 달라질 수 있습니다.'],
            ['캡처 화면은 자동으로 업로드되나요?', '아니요. 캡처와 마스킹은 브라우저 안에서 처리합니다. 외부 AI 앱으로 이미지를 가져가는 단계는 사용자가 직접 수행합니다.'],
          ].map(([question, answer], index) => (
            <article className="faq-item" key={question}>
              <button onClick={() => setOpenFaq(openFaq === index ? -1 : index)} aria-expanded={openFaq === index}>
                {question}<span>{openFaq === index ? '−' : '+'}</span>
              </button>
              {openFaq === index && <p>{answer}</p>}
            </article>
          ))}
        </div>
      </section>

      <section className="final-cta">
        <p className="kicker">작은 단계부터 시작해요</p>
        <h2>지금 해보고 싶은 일을<br />한 문장으로 적어 보세요.</h2>
        <button className="blue-button" onClick={showDemo}>가이드 체험하기 →</button>
      </section>

      <footer className="site-footer">
        <a className="wordmark" href="#top" onClick={(event) => { event.preventDefault(); showHome(); }}>navigator<span>.</span></a>
        <span>AI Navigator · 사용자 주도 브라우저 가이드</span>
        <a href="#privacy">개인정보 원칙</a>
      </footer>
    </main>
  );
}

export default App;
