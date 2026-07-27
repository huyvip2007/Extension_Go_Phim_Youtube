export class ConfigModel {
  constructor() {
    this.storageKey = 'youtube_human_typer_config';
    this.defaultConfig = {
      language: 'vi',
      theme: 'light',
      autoFocus: true
    };
    this.memoryStorage = { ...this.defaultConfig };
  }

  async load() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      return new Promise((resolve) => {
        chrome.storage.local.get([this.storageKey], (result) => {
          const config = result[this.storageKey] || this.defaultConfig;
          this.memoryStorage = { ...this.defaultConfig, ...config };
          resolve(this.memoryStorage);
        });
      });
    }
    return Promise.resolve({ ...this.memoryStorage });
  }

  async save(newConfig) {
    this.memoryStorage = { ...this.memoryStorage, ...newConfig };
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ [this.storageKey]: this.memoryStorage }, () => {
          resolve(this.memoryStorage);
        });
      });
    }
    return Promise.resolve(this.memoryStorage);
  }

  get(key) {
    return this.memoryStorage[key] !== undefined ? this.memoryStorage[key] : this.defaultConfig[key];
  }
}
