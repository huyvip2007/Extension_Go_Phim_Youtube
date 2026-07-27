import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ContentController } from '../../src/controllers/ContentController.js';

describe('ContentController', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <ytd-commentbox>
        <div id="contenteditable-root" contenteditable="true"></div>
      </ytd-commentbox>
    `;
    vi.clearAllMocks();
  });

  it('should initialize settings, templates and inject floating bar', async () => {
    const controller = new ContentController();
    await controller.init();

    expect(document.getElementById('ai-human-typer-bar')).not.toBeNull();
    expect(controller.view.barElement).not.toBeNull();
  });

  it('should start typing when type button is triggered with preset text', async () => {
    const controller = new ContentController();
    await controller.init();

    const typeSpy = vi.spyOn(controller.typerService, 'typeIntoElement').mockResolvedValue(true);

    await controller.view.onTypeClick('Hello YouTube');

    const inputEl = document.querySelector('#contenteditable-root');
    expect(typeSpy).toHaveBeenCalledWith(inputEl, 'Hello YouTube');
  });

  it('should stop typing when stop button is triggered', async () => {
    const controller = new ContentController();
    await controller.init();

    const stopSpy = vi.spyOn(controller.typerService, 'stop');
    controller.view.onStopClick();

    expect(stopSpy).toHaveBeenCalled();
    expect(controller.view.barElement.classList.contains('typing-active')).toBe(false);
  });
});
