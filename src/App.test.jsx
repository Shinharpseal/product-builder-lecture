import { expect, test, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

test('creates a guided plan from a pasted AI response without calling an AI API', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  });

  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /사용해 보기/i }));

  fireEvent.change(screen.getByLabelText('나의 목표'), {
    target: { value: '포트폴리오 사이트 만들기' },
  });
  fireEvent.click(screen.getByRole('button', { name: /^다음/i }));

  expect(screen.getByRole('link', { name: /Gemini 새 탭에서 열기/i }).getAttribute('href')).toBe(
    'https://gemini.google.com/app',
  );
  expect(screen.getByLabelText('질문').value).toContain(
    '포트폴리오 사이트 만들기',
  );

  fireEvent.click(screen.getByRole('button', { name: '질문 복사' }));
  expect(writeText).toHaveBeenCalledOnce();
  await screen.findByText('프롬프트를 복사했어요. AI 앱에 붙여 넣어 주세요.');

  fireEvent.change(screen.getByLabelText('받은 답변'), {
    target: { value: '1. 필요한 내용을 정리해요.\n2. 첫 화면을 만들어요.' },
  });
  fireEvent.click(screen.getByRole('button', { name: /가이드 보기/i }));

  expect(
    screen.getByRole('heading', { name: '필요한 내용을 정리해요.' }),
  ).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: /다음 단계/i }));
  expect(
    screen.getByRole('heading', { name: '첫 화면을 만들어요.' }),
  ).toBeDefined();
});

test('does not continue until the user pastes a response', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /사용해 보기/i }));
  fireEvent.change(screen.getByLabelText('나의 목표'), {
    target: { value: '작은 목표' },
  });
  fireEvent.click(screen.getByRole('button', { name: /^다음/i }));

  expect(screen.getByRole('button', { name: /가이드 보기/i }).disabled).toBe(
    true,
  );
});
