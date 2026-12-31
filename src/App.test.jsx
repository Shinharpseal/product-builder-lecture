import { expect, test } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

test('introduces the extension and points visitors to its real installation instructions', () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: /복잡한 작업도/ })).toBeDefined();
  expect(screen.getAllByRole('link', { name: /확장 프로그램 설치/ })).toHaveLength(2);
  expect(screen.getByRole('link', { name: /저장소 ZIP 다운로드/ }).getAttribute('href')).toContain(
    'product-builder-lecture/archive/refs/heads/main.zip',
  );
  expect(screen.queryByLabelText('나의 목표')).toBeNull();
  expect(screen.getByText(/자동 AI 분석·응답 수집/)).toBeDefined();
});

test('the interactive guide supports step navigation, autoplay pause, and restart', () => {
  render(<App />);

  expect(screen.getByRole('progressbar', { name: '가이드 진행률' }).getAttribute('aria-valuenow')).toBe('11');
  fireEvent.click(screen.getByRole('button', { name: '다음 가이드 단계' }));
  expect(screen.getByRole('heading', { name: '사이드 패널 열기' })).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: '다음 가이드 단계' }));
  expect(screen.getByRole('heading', { name: '목표 적기' })).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: '자동 재생' }));
  expect(screen.getByRole('button', { name: '일시정지' })).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: '일시정지' }));
  expect(screen.getByRole('button', { name: '자동 재생' })).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: '처음부터 보기' }));
  expect(screen.getByRole('heading', { name: '개발용 확장 프로그램 설치' })).toBeDefined();
});

test('moving to the next step keeps the selected target until the user picks another', () => {
  render(<App />);
  const next = screen.getByRole('button', { name: '다음 가이드 단계' });
  for (let index = 0; index < 5; index += 1) fireEvent.click(next);

  const inviteButton = screen.getByRole('button', { name: '+ 일정 만들기' });
  expect(inviteButton.className).toContain('is-target');
  fireEvent.click(next);
  expect(screen.getByRole('heading', { name: '다음 단계로 이동하기' })).toBeDefined();
  expect(inviteButton.className).toContain('is-target');

  fireEvent.click(screen.getByRole('button', { name: /다른 예시 위치 다시 선택/ }));
  expect(screen.getByRole('button', { name: '팀 캘린더' }).className).toContain('is-target');
});

test('positions the simulated guide box and callout against the selected page element', () => {
  render(<App />);
  const next = screen.getByRole('button', { name: '다음 가이드 단계' });
  for (let index = 0; index < 5; index += 1) fireEvent.click(next);

  const page = document.querySelector('.tour-webpage');
  const target = screen.getByRole('button', { name: '+ 일정 만들기' });
  const highlight = document.querySelector('.tour-highlight');
  const callout = document.querySelector('.tour-callout');
  const main = document.querySelector('.tour-page-main');
  Object.defineProperties(page, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 460 },
  });
  Object.defineProperties(main, {
    offsetLeft: { configurable: true, value: 40 },
    offsetTop: { configurable: true, value: 60 },
    offsetParent: { configurable: true, get: () => page },
  });
  Object.defineProperties(target, {
    offsetLeft: { configurable: true, value: 260 },
    offsetTop: { configurable: true, value: 120 },
    offsetWidth: { configurable: true, value: 130 },
    offsetHeight: { configurable: true, value: 40 },
    offsetParent: { configurable: true, get: () => main },
  });
  Object.defineProperties(callout, {
    offsetWidth: { configurable: true, value: 200 },
    offsetHeight: { configurable: true, value: 80 },
  });

  fireEvent.resize(window);

  expect(highlight.style.left).toBe('296px');
  expect(highlight.style.top).toBe('176px');
  expect(highlight.style.width).toBe('138px');
  expect(highlight.style.height).toBe('48px');
  expect(callout.style.left).toBe('300px');
  expect(callout.style.top).toBe('232px');

  Object.defineProperty(page, 'clientHeight', { configurable: true, value: 260 });
  fireEvent.resize(window);
  expect(callout.style.top).toBe('88px');
  expect(callout.className).toContain('is-above');
});
