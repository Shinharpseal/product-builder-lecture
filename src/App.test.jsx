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
