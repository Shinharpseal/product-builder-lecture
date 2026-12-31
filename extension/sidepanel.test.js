import { fireEvent, waitFor } from '@testing-library/dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

describe('extension side panel', () => {
  let chromeMock;

  beforeEach(async () => {
    const html = readFileSync('extension/sidepanel.html', 'utf8');
    document.body.innerHTML = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)[1];

    chromeMock = {
      runtime: { onMessage: { addListener: vi.fn() } },
      storage: {
        local: {
          get: vi.fn().mockResolvedValue({}),
          set: vi.fn().mockResolvedValue(undefined),
        },
      },
      tabs: {
        query: vi.fn().mockResolvedValue([{ id: 8, windowId: 1, url: 'https://example.com' }]),
        sendMessage: vi.fn().mockResolvedValue(undefined),
        create: vi.fn().mockResolvedValue({ id: 9 }),
        captureVisibleTab: vi.fn().mockResolvedValue('data:image/png;base64,test'),
      },
      scripting: { executeScript: vi.fn().mockResolvedValue([]) },
    };
    vi.stubGlobal('chrome', chromeMock);
    vi.resetModules();
    await import('./sidepanel.js');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('creates steps from a manually pasted response and requests a page target only on demand', async () => {
    await waitFor(() => expect(chromeMock.storage.local.get).toHaveBeenCalledOnce());

    const goal = document.getElementById('goal');
    goal.value = '팀 회의를 예약하기';
    fireEvent.input(goal);
    fireEvent.click(document.getElementById('prepare-button'));

    expect(document.getElementById('plan-view').hidden).toBe(false);
    expect(document.getElementById('prompt').value).toContain('팀 회의를 예약하기');

    const response = document.getElementById('response');
    response.value = '1. 날짜를 선택해요.\n2. 초대장을 확인해요.';
    fireEvent.input(response);
    fireEvent.click(document.getElementById('make-guide'));

    expect(document.getElementById('step-text').textContent).toBe('날짜를 선택해요.');
    expect(document.getElementById('step-list').children).toHaveLength(2);

    fireEvent.click(document.getElementById('pick-target'));
    await waitFor(() => {
      expect(chromeMock.scripting.executeScript).toHaveBeenCalledOnce();
      expect(chromeMock.tabs.sendMessage).toHaveBeenCalledOnce();
    });
    expect(chromeMock.tabs.sendMessage).toHaveBeenCalledWith(8, {
      type: 'NAVIGATOR_PICK_TARGET',
      step: '날짜를 선택해요.',
      index: 0,
      total: 2,
    });
  });

  it('lets the user choose a local masking tool without capturing automatically', async () => {
    await waitFor(() => expect(chromeMock.storage.local.get).toHaveBeenCalledOnce());

    const rectangle = document.getElementById('mask-mode');
    const brush = document.getElementById('brush-mode');
    fireEvent.click(rectangle);
    expect(rectangle.getAttribute('aria-pressed')).toBe('true');
    expect(brush.getAttribute('aria-pressed')).toBe('false');

    fireEvent.click(brush);
    expect(rectangle.getAttribute('aria-pressed')).toBe('false');
    expect(brush.getAttribute('aria-pressed')).toBe('true');
    expect(chromeMock.tabs.captureVisibleTab).not.toHaveBeenCalled();
  });
});
