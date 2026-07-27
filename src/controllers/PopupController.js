import { SettingsModel } from '../models/SettingsModel.js';
import { TemplateModel } from '../models/TemplateModel.js';
import { PopupView } from '../views/popup/PopupView.js';
import { HumanTyperService } from '../services/HumanTyperService.js';

export class PopupController {
  constructor() {
    this.settingsModel = new SettingsModel();
    this.templateModel = new TemplateModel();
    this.view = new PopupView();
    this.typerService = new HumanTyperService();
    this.testAreaElement = null;

    this.init();
  }

  async init() {
    await this.settingsModel.load();
    await this.templateModel.load();

    this.view.setLanguageUI(this.settingsModel.language);
    this.view.setSpeedUI(this.settingsModel.wpm);
    this.view.setTyposUI(this.settingsModel.enableTypos);
    this.view.renderTemplates(this.templateModel.getAll());

    this.testAreaElement = document.getElementById('test-textarea');

    this.bindViewEvents();
  }

  bindViewEvents() {
    this.view.onLangChange = async (lang) => {
      await this.settingsModel.update({ language: lang });
      this.view.setLanguageUI(lang);
      this.sendToContentScript({ action: 'UPDATE_SETTINGS', settings: this.settingsModel.get() });
    };

    this.view.onSpeedChange = async (wpm) => {
      await this.settingsModel.update({ wpm });
      this.view.setSpeedUI(wpm);
      this.sendToContentScript({ action: 'UPDATE_SETTINGS', settings: this.settingsModel.get() });
    };

    this.view.onTyposChange = async (enableTypos) => {
      await this.settingsModel.update({ enableTypos });
      this.view.setTyposUI(enableTypos);
      this.sendToContentScript({ action: 'UPDATE_SETTINGS', settings: this.settingsModel.get() });
    };

    this.view.onTestType = async (text) => {
      if (!this.testAreaElement || !text) return;
      this.testAreaElement.value = '';
      this.view.setStatus('typing', 'status_typing');

      this.typerService.setConfig({
        wpm: this.settingsModel.wpm,
        enableTypos: this.settingsModel.enableTypos,
        typoProbability: this.settingsModel.typoProbability
      });

      const finished = await this.typerService.typeIntoElement(this.testAreaElement, text);
      if (finished) {
        this.view.setStatus('done', 'status_done');
      } else {
        this.view.setStatus('ready', 'status_ready');
      }
    };

    this.view.onStopType = () => {
      this.typerService.stop();
      this.view.setStatus('ready', 'status_ready');
    };

    this.view.onAddTemplate = async (title, content) => {
      await this.templateModel.add({ title, content });
      this.view.renderTemplates(this.templateModel.getAll());
      this.sendToContentScript({ action: 'UPDATE_TEMPLATES', templates: this.templateModel.getAll() });
    };

    this.view.onDeleteTemplate = async (id) => {
      await this.templateModel.delete(id);
      this.view.renderTemplates(this.templateModel.getAll());
      this.sendToContentScript({ action: 'UPDATE_TEMPLATES', templates: this.templateModel.getAll() });
    };

    this.view.onUseTemplate = (template) => {
      this.sendToContentScript({ action: 'TYPE_TEXT', text: template.content, settings: this.settingsModel.get() });
    };
  }

  async sendToContentScript(message) {
    if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.query) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs && tabs[0] && tabs[0].id) {
          chrome.tabs.sendMessage(tabs[0].id, message, (response) => {
            if (chrome.runtime && chrome.runtime.lastError) {
              // Not on a YouTube page or script not loaded
            }
          });
        }
      });
    }
  }
}

// Auto init when running in browser/popup
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    new PopupController();
  });
}
