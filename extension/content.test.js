import { afterEach, describe, expect, it, vi } from 'vitest';

describe('page guide overlay', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('intercepts a target-selection click and reports its viewport rectangle', async () => {
    document.body.innerHTML = '<button id="target">Save</button>';
    window.__aiNavigatorContentLoaded = false;
    const addListener = vi.fn();
    const sendMessage = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('chrome', {
      runtime: { onMessage: { addListener }, sendMessage },
    });
    vi.resetModules();

    await import('./content.js');
    const target = document.getElementById('target');
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
      x: 20,
      y: 30,
      left: 20,
      top: 30,
      right: 120,
      bottom: 60,
      width: 100,
      height: 30,
    });
    addListener.mock.calls[0][0]({
      type: 'NAVIGATOR_PICK_TARGET',
      step: '저장 버튼을 누르세요.',
      index: 0,
      total: 1,
    });

    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    target.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(sendMessage).toHaveBeenCalledWith({
      type: 'NAVIGATOR_TARGET_PICKED',
      rect: { x: 20, y: 30, width: 100, height: 30 },
    });
  });
});
