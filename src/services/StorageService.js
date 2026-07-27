export class StorageService {
  constructor() {
    this.isChrome = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  }

  async get(key, defaultValue = null) {
    if (this.isChrome) {
      return new Promise((resolve) => {
        chrome.storage.local.get([key], (result) => {
          if (chrome.runtime && chrome.runtime.lastError) {
            console.error('Storage get error:', chrome.runtime.lastError);
            resolve(defaultValue);
            return;
          }
          resolve(result[key] !== undefined ? result[key] : defaultValue);
        });
      });
    } else if (typeof localStorage !== 'undefined') {
      const val = localStorage.getItem(key);
      if (val === null) return defaultValue;
      try {
        return JSON.parse(val);
      } catch (e) {
        return val;
      }
    }
    return defaultValue;
  }

  async set(key, value) {
    if (this.isChrome) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ [key]: value }, () => {
          resolve(true);
        });
      });
    } else if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        localStorage.setItem(key, value);
      }
      return true;
    }
    return false;
  }

  async remove(key) {
    if (this.isChrome) {
      return new Promise((resolve) => {
        chrome.storage.local.remove([key], () => {
          resolve(true);
        });
      });
    } else if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
      return true;
    }
    return false;
  }
}

export const storageService = new StorageService();
