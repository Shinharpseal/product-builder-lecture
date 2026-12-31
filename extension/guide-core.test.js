import { describe, expect, it } from 'vitest';
import { makePrompt, makeScreenPrompt, parseSteps } from './guide-core.js';

describe('manual AI handoff content', () => {
  it('creates a user-directed prompt without asking for API setup', () => {
    const prompt = makePrompt('팀 회의 예약');

    expect(prompt).toContain('팀 회의 예약');
    expect(prompt).toContain('사용자가 직접 확인하며 진행');
    expect(prompt).not.toContain('API 키를 입력');
  });

  it('turns numbered and bulleted response lines into steps', () => {
    expect(parseSteps('1. 첫 번째 단계\n\n- 다음 단계\n• 마무리')).toEqual([
      '첫 번째 단계',
      '다음 단계',
      '마무리',
    ]);
  });

  it('asks for a next action without requesting automatic data transfer', () => {
    const prompt = makeScreenPrompt('회의 예약', '날짜를 선택해요');

    expect(prompt).toContain('회의 예약');
    expect(prompt).toContain('날짜를 선택해요');
    expect(prompt).toContain('민감한 정보는 반복하지 마세요');
  });
});
