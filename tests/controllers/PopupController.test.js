import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PopupController } from '../../src/controllers/PopupController.js';

describe('PopupController', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <h1 id="title-text"></h1>
      <button id="btn-lang-vi"></button>
      <button id="btn-lang-en"></button>
      <label id="label-speed"></label>
      <button class="speed-btn" data-wpm="100" id="btn-speed-fast"></button>
      <button class="speed-btn" data-wpm="60" id="btn-speed-normal"></button>
      <button class="speed-btn" data-wpm="30" id="btn-speed-slow"></button>
      <label id="label-typos"></label>
      <input type="checkbox" id="check-typos" checked>
      <span id="typos-status-text"></span>
      <label id="label-test-area"></label>
      <textarea id="test-textarea"></textarea>
      <button id="btn-test-type"><span id="btn-test-text"></span></button>
      <button id="btn-stop-type"><span id="btn-stop-text"></span></button>
      <div id="status-bar"><span class="status-indicator"></span><span id="status-text"></span></div>
      <label id="label-queue"></label>
      <button id="btn-add-template"></button>
      <div id="template-list"><p id="empty-queue-text"></p></div>
    `;
    vi.clearAllMocks();
  });

  it('should initialize models and view properly', async () => {
    const controller = new PopupController();
    await controller.init();

    expect(controller.settingsModel).toBeDefined();
    expect(controller.templateModel).toBeDefined();
    expect(controller.view).toBeDefined();
  });

  it('should update language and notify content script when language button clicked', async () => {
    const controller = new PopupController();
    await controller.init();

    const sendSpy = vi.spyOn(controller, 'sendToContentScript').mockImplementation(() => {});

    await controller.view.onLangChange('en');

    expect(controller.settingsModel.language).toBe('en');
    expect(sendSpy).toHaveBeenCalledWith({
      action: 'UPDATE_SETTINGS',
      settings: expect.objectContaining({ language: 'en' })
    });
  });

  it('should update WPM speed and notify content script when speed button clicked', async () => {
    const controller = new PopupController();
    await controller.init();

    const sendSpy = vi.spyOn(controller, 'sendToContentScript').mockImplementation(() => {});

    await controller.view.onSpeedChange(100);

    expect(controller.settingsModel.wpm).toBe(100);
    expect(sendSpy).toHaveBeenCalledWith({
      action: 'UPDATE_SETTINGS',
      settings: expect.objectContaining({ wpm: 100 })
    });
  });
});
