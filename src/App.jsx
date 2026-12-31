import { useState } from 'react';
import './App.css';
import InteractiveGuide from './InteractiveGuide';

const faqItems = [
  {
    question: 'AI Navigator가 AI API를 호출하나요?',
    answer: '아니요. API 키나 유료 AI API를 사용하지 않습니다. 사용자가 Gemini 또는 ChatGPT 웹사이트를 직접 열어 질문을 보내고 답변을 복사합니다.',
  },
  {
    question: '확장 프로그램이 대신 클릭하거나 입력하나요?',
    answer: '아니요. 사용자가 고른 페이지 요소를 강조하고 안내 문구를 보여줄 뿐입니다. 실제 클릭과 입력은 사용자가 직접 합니다.',
  },
  {
    question: 'AI가 화면을 자동으로 분석하나요?',
    answer: '아직 자동 분석은 지원하지 않습니다. 화면을 캡처한 뒤 사용자가 마스킹하고, 직접 AI 앱에 첨부해 질문과 답변을 옮기는 방식입니다.',
  },
  {
    question: '페이지가 바뀌거나 위치가 달라지면 자동으로 다시 찾나요?',
    answer: '아니요. 현재는 의미를 이해해 요소를 자동으로 다시 찾지 않습니다. 화면이 달라지면 사이드 패널에서 위치를 다시 지정해 주세요.',
  },
  {
    question: '캡처 이미지와 진행 상황은 어디에 저장되나요?',
    answer: '캡처 이미지는 브라우저 안에서 편집하고 사용자가 다운로드합니다. 가이드 목표와 진행 단계는 Chrome의 로컬 확장 프로그램 저장소에 저장됩니다. 이미지를 외부 AI 앱에 올릴지는 사용자가 직접 결정합니다.',
  },
  {
    question: 'Chrome 웹 스토어에서 설치할 수 있나요?',
    answer: '아직 스토어에 등록되지 않았습니다. 현재는 저장소 ZIP을 내려받아 개발자 모드에서 압축해제된 확장 프로그램으로 설치하는 미리보기 버전입니다.',
  },
  {
    question: '지원되지 않는 페이지도 있나요?',
    answer: '네. Chrome 내부 페이지, 웹 스토어, 일부 보호된 페이지에서는 확장 프로그램이 실행되지 않을 수 있습니다. 일반 웹페이지에서도 사이트 구조에 따라 선택이 어려울 수 있습니다.',
  },
  {
    question: '작업이 끝났는지 자동으로 확인하나요?',
    answer: '아니요. 완료 여부를 자동으로 판정하지 않습니다. 사용자가 작업 결과를 확인하고 직접 가이드를 마칩니다.',
  },
];

function App() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <main className="marketing-page">
      <header className="site-header">
        <a className="wordmark" href="#top">navigator<span>.</span></a>
        <nav className="main-nav" aria-label="주 메뉴">
          <a href="#flow">작동 원리</a>
          <a href="#how">사용 방법</a>
          <a href="#features">주요 기능</a>
          <a href="#privacy">개인정보</a>
        </nav>
        <a className="header-cta" href="#install">확장 프로그램 설치 <span aria-hidden="true">↗</span></a>
      </header>

      <section className="hero-section" id="top">
        <div className="hero-copy">
          <p className="kicker"><span className="kicker-line" /> Chrome 확장 프로그램</p>
          <h1>복잡한 작업도,<br />다음 한 걸음을<br /><span>화면 위에서.</span></h1>
          <p className="hero-description">
            기존에 이용하는 AI 앱에 직접 질문하고, 붙여 넣은 답변을 한 단계씩 따라가세요.
            확장 프로그램은 사용자가 고른 위치를 작업 중인 웹페이지 위에 표시합니다.
          </p>
          <div className="hero-actions">
            <a className="blue-button" href="#install">확장 프로그램 설치 안내 <span aria-hidden="true">→</span></a>
            <a className="quiet-link" href="#how">시뮬레이션 체험 ↓</a>
          </div>
          <div className="plain-proof">
            <span className="proof-dot" /> 자체 AI API 없음 <span className="proof-separator">·</span>
            질문과 응답은 직접 복사
          </div>
        </div>
        <div className="hero-visual" aria-label="Chrome 확장 프로그램 화면 예시">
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
              <div className="mock-callout"><span className="callout-step">STEP 2 OF 4</span><strong>초대 버튼을 찾아보세요.</strong><p>선택한 위치를 직접 확인한 뒤 작업하세요.</p><button>다음 단계 <b>→</b></button></div>
            </div>
          </div>
          <div className="visual-note"><span>화면 예시</span> 실제 확장 프로그램의 안내 형태</div>
        </div>
      </section>

      <div className="principle-strip">
        <span>사용 흐름</span>
        <p>AI 서비스는 사용자가 직접 선택</p>
        <p>화면 캡처는 요청할 때만</p>
        <p>실제 클릭은 사용자가 직접</p>
      </div>

      <section className="flow-section" id="flow">
        <div className="section-heading">
          <p className="kicker">역할은 분명하게</p>
          <h2>AI 앱과 확장 프로그램,<br />각자 맡은 일을 합니다.</h2>
          <p>AI Navigator는 AI를 대신 실행하는 서비스가 아닙니다. 사용자가 기존 AI 앱과 작업 페이지를 오가며 직접 연결합니다.</p>
        </div>
        <div className="flow-roles">
          <article className="flow-role">
            <span className="flow-role-number">01 · 사용자</span>
            <h3>목표와 확인은 내가</h3>
            <ul>
              <li>목표 입력</li>
              <li>AI 앱에 질문·답변 직접 전달</li>
              <li>페이지 요소 선택 및 작업 진행</li>
            </ul>
          </article>
          <span className="flow-arrow" aria-hidden="true">→</span>
          <article className="flow-role">
            <span className="flow-role-number">02 · Gemini / ChatGPT</span>
            <h3>사용 중인 AI 웹사이트</h3>
            <ul>
              <li>사용자가 로그인한 AI 서비스 이용</li>
              <li>질문에 답해 작업 순서 제안</li>
              <li>계정·사용량 조건은 각 서비스 기준</li>
            </ul>
          </article>
          <span className="flow-arrow" aria-hidden="true">→</span>
          <article className="flow-role">
            <span className="flow-role-number">03 · AI Navigator</span>
            <h3>페이지 위에 단계 안내</h3>
            <ul>
              <li>붙여 넣은 답변을 단계로 표시</li>
              <li>사용자가 선택한 요소를 강조</li>
              <li>필요하면 로컬 캡처와 수동 가리기</li>
            </ul>
          </article>
        </div>
        <p className="flow-footnote">AI 웹사이트 자동 입력, 응답 자동 수집, 자동 요소 탐색은 구현되어 있지 않습니다.</p>
      </section>

      <section className="section how-section" id="how">
        <div className="section-heading">
          <p className="kicker">설치 전 미리 체험</p>
          <h2>확장 프로그램의 흐름을<br />직접 눌러 살펴보세요.</h2>
          <p>아래 브라우저와 패널은 설명용 시뮬레이션입니다. 실제 AI 요청이나 웹페이지 조작은 일어나지 않습니다.</p>
        </div>
        <InteractiveGuide />
      </section>

      <section className="features-section" id="features">
        <div className="section-heading">
          <p className="kicker">현재 구현된 기능</p>
          <h2>설치하면 할 수 있는 일</h2>
          <p>미리보기 단계에서 실제로 동작하는 것과 아직 지원하지 않는 것을 구분해 안내합니다.</p>
        </div>
        <div className="feature-grid">
          <article className="feature-item">
            <span>01</span><h3>목표로 질문 준비</h3>
            <p>입력한 목표를 기존 AI 앱에 가져갈 프롬프트로 정리합니다. 질문 제출은 사용자가 직접 합니다.</p>
          </article>
          <article className="feature-item">
            <span>02</span><h3>붙여 넣은 답변을 단계화</h3>
            <p>AI 앱에서 복사한 답변의 줄을 단계 목록으로 보여주고 진행률을 관리합니다.</p>
          </article>
          <article className="feature-item">
            <span>03</span><h3>선택한 위치 강조</h3>
            <p>작업 페이지에서 요소를 직접 고르면 파란 점선 상자와 설명을 표시합니다.</p>
          </article>
          <article className="feature-item">
            <span>04</span><h3>단계와 진행 상황 저장</h3>
            <p>가이드의 목표와 단계 진행 정보를 Chrome 로컬 저장소에 보관합니다. 선택한 페이지 위치는 다시 지정해야 할 수 있습니다.</p>
          </article>
          <article className="feature-item">
            <span>05</span><h3>요청 시 캡처·수동 가리기</h3>
            <p>화면을 직접 캡처하고 사각형이나 붓으로 민감한 부분을 불투명하게 가린 뒤 다운로드합니다.</p>
          </article>
          <article className="feature-item">
            <span>06</span><h3>화면 질문은 직접 연결</h3>
            <p>가린 이미지를 사용자가 AI 앱에 첨부하고, 응답을 직접 복사해 현재 단계에 반영할 수 있습니다.</p>
          </article>
        </div>
        <div className="not-yet-box">
          <strong>아직 지원하지 않아요</strong>
          <p>자동 AI 분석·응답 수집, 좌표로 요소 자동 찾기, 작업 완료 판정, 화면 변경 자동 재분석, 자동 개인정보 감지, 튜토리얼 공유는 구현되어 있지 않습니다.</p>
        </div>
      </section>

      <section className="extension-section" id="extension">
        <div className="extension-copy">
          <p className="kicker">실제 서비스의 중심</p>
          <h2>작업하는 페이지 옆에서<br />가이드를 확인하세요.</h2>
          <p>Chrome 사이드 패널에서 목표와 단계를 보고, 현재 페이지에서 안내할 위치를 직접 고릅니다. 안내는 지원되는 일반 웹페이지에서만 동작합니다.</p>
          <a className="text-link" href="#install">설치 방법 보기 ↓</a>
        </div>
        <div className="extension-preview" aria-label="확장 프로그램 사이드 패널 화면 예시">
          <div className="preview-page">
            <div className="preview-page-header"><span>EXAMPLE / SETTINGS</span><b>Team members</b></div>
            <div className="preview-lines"><i /><i /><i /></div>
            <div className="preview-target">Invite a teammate</div>
            <div className="preview-lines short"><i /><i /></div>
          </div>
          <div className="preview-panel">
            <div className="panel-title"><span className="panel-mark">N</span> Navigator <span className="panel-more">···</span></div>
            <span className="panel-progress">STEP 1 <span>/ 3</span></span>
            <h3>팀원 초대 버튼을 찾아보세요.</h3>
            <p>위치는 사용자가 직접 선택합니다.</p>
            <button type="button" disabled>다음 단계 →</button>
            <div className="panel-rule" />
            <span className="panel-foot">UI 미리보기</span>
          </div>
        </div>
      </section>

      <section className="install-section" id="install">
        <div className="install-title">
          <p className="kicker">Chrome 데스크톱 미리보기</p>
          <h2>확장 프로그램을<br />직접 설치해 보세요.</h2>
          <p>아직 Chrome 웹 스토어에 등록되지 않았습니다. 저장소 ZIP으로 개발용 버전을 설치합니다.</p>
          <a className="blue-button install-download" href="https://github.com/Shinharpseal/product-builder-lecture/archive/refs/heads/main.zip">
            저장소 ZIP 다운로드 ↗
          </a>
        </div>
        <ol className="install-steps">
          <li><span>1</span><div><strong>ZIP을 내려받아 압축 해제</strong><p>압축을 풀고 안의 <code>extension</code> 폴더를 찾습니다.</p></div></li>
          <li><span>2</span><div><strong>Chrome 확장 프로그램 페이지 열기</strong><p>주소창에 <code>chrome://extensions</code>를 입력하고 개발자 모드를 켭니다.</p></div></li>
          <li><span>3</span><div><strong>압축해제된 확장 프로그램 로드</strong><p><code>extension</code> 폴더를 선택합니다. Chrome 114 이상이 필요합니다.</p></div></li>
          <li><span>4</span><div><strong>일반 웹페이지에서 패널 열기</strong><p>사이트를 새로고침한 뒤 도구 모음의 Navigator 아이콘을 누릅니다.</p></div></li>
        </ol>
      </section>

      <section className="support-section" id="support">
        <div className="section-heading">
          <p className="kicker">지원 환경과 문제 해결</p>
          <h2>작동하지 않을 때 확인할 것</h2>
        </div>
        <div className="support-grid">
          <article><span>지원 환경</span><p>Chrome 114 이상 데스크톱 브라우저. Chrome 내부 페이지와 웹 스토어 등 보호된 페이지에서는 사용할 수 없습니다.</p></article>
          <article><span>패널이나 오버레이가 안 보일 때</span><p>일반 웹페이지인지 확인하고 확장 프로그램을 다시 로드한 뒤 탭을 새로고침하세요. 사이트에 따라 선택 가능한 요소가 다를 수 있습니다.</p></article>
          <article><span>화면이나 위치가 달라졌을 때</span><p>현재 위치를 자동으로 다시 찾지 않습니다. 사이드 패널에서 위치 지정을 다시 눌러 새 요소를 선택하세요.</p></article>
          <article><span>설치나 기능 제안</span><p>문제를 재현하는 단계와 Chrome 버전을 함께 남겨 주세요. 계정 정보나 마스킹하지 않은 화면은 공유하지 마세요.</p><a href="https://github.com/Shinharpseal/product-builder-lecture/issues/new">GitHub 이슈 남기기 ↗</a></article>
        </div>
      </section>

      <section className="privacy-section" id="privacy">
        <div>
          <p className="kicker">데이터 처리 방식</p>
          <h2>화면 공유는<br />사용자가 결정합니다.</h2>
          <p className="privacy-summary">이 안내는 현재 미리보기 구현의 동작을 설명합니다. 이 웹사이트는 화면을 업로드하지 않습니다.</p>
        </div>
        <div className="privacy-list">
          <article><span>01</span><div><h3>자동 화면 감시 없음</h3><p>확장 프로그램은 캡처 버튼을 눌렀을 때만 현재 탭을 가져옵니다.</p></div></article>
          <article><span>02</span><div><h3>수동 마스킹</h3><p>사각형과 붓으로 불투명하게 가립니다. 자동 민감정보 탐지는 제공하지 않습니다.</p></div></article>
          <article><span>03</span><div><h3>AI 서비스로 직접 전달</h3><p>가린 이미지를 AI 앱에 올리는 과정은 사용자가 직접 합니다. 해당 앱의 이용 조건이 적용됩니다.</p></div></article>
          <article><span>04</span><div><h3>로컬 진행 상태</h3><p>목표와 가이드 진행 정보는 Chrome 로컬 저장소에 기록합니다. 이 앱은 AI 서버를 운영하지 않습니다.</p></div></article>
        </div>
      </section>

      <section className="faq-section" id="faq">
        <div className="faq-heading"><p className="kicker">자주 묻는 질문</p><h2>시작하기 전에</h2></div>
        <div className="faq-list">
          {faqItems.map(({ question, answer }, index) => (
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
        <p className="kicker">설치 전 흐름을 확인했다면</p>
        <h2>Chrome 확장 프로그램을<br />직접 설치해 보세요.</h2>
        <a className="blue-button" href="#install">설치 안내로 이동 →</a>
      </section>

      <footer className="site-footer">
        <a className="wordmark" href="#top">navigator<span>.</span></a>
        <span>AI Navigator · 사용자 주도 브라우저 가이드</span>
        <a href="#privacy">데이터 처리 안내</a>
        <a href="https://github.com/Shinharpseal/product-builder-lecture/issues/new">문의 및 오류 제보</a>
      </footer>
    </main>
  );
}

export default App;
