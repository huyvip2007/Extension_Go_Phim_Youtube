export class TypingSettingsModel {
  constructor() {
    this.storageKey = 'youtube_human_typer_speed';
    // Speeds in Words Per Minute (WPM): 1 word ~= 5 chars
    // 60 WPM = 300 chars/min = 5 chars/sec => ~200ms per character delay
    this.defaultSettings = {
      wpm: 60,
      typosEnabled: true,
      typoChance: 0.02, // 2% chance per character
      minDelayMs: 60,
      maxDelayMs: 180,
      punctuationPauseMs: 400
    };
    this.settings = { ...this.defaultSettings };
  }

  async load() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      return new Promise((resolve) => {
        chrome.storage.local.get([this.storageKey], (result) => {
          this.settings = { ...this.defaultSettings, ...(result[this.storageKey] || {}) };
          resolve(this.settings);
        });
      });
    }
    return Promise.resolve(this.settings);
  }

  async save(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
    this.updateDelaysFromWpm();
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ [this.storageKey]: this.settings }, () => {
          resolve(this.settings);
        });
      });
    }
    return Promise.resolve(this.settings);
  }

  updateDelaysFromWpm() {
    const wpm = this.settings.wpm || 60;
    // Base delay per char in ms: (60 sec / (wpm * 5 chars)) * 1000 ms
    const baseDelay = (60 / (wpm * 5)) * 1000;
    this.settings.minDelayMs = Math.max(20, Math.round(baseDelay * 0.6));
    this.settings.maxDelayMs = Math.round(baseDelay * 1.4);
    this.settings.punctuationPauseMs = Math.round(baseDelay * 2.5);
  }

  getCharDelay(char) {
    const isPunctuation = /[.,!?;:\n]/.test(char);
    if (isPunctuation) {
      return this.settings.punctuationPauseMs + Math.floor(Math.random() * 150);
    }
    const min = this.settings.minDelayMs;
    const max = this.settings.maxDelayMs;
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  shouldSimulateTypo() {
    if (!this.settings.typosEnabled) return false;
    return Math.random() < this.settings.typoChance;
  }

  getAdjacentChar(char) {
    // Adjacent keys on QWERTY keyboard for realistic typo simulation
    const kbMap = {
      'a': ['q', 'w', 's', 'z'], 'b': ['v', 'g', 'h', 'n'], 'c': ['x', 'd', 'f', 'v'],
      'd': ['s', 'e', 'r', 'f', 'c', 'x'], 'e': ['w', 's', 'd', 'r'], 'f': ['d', 'r', 't', 'g', 'v', 'c'],
      'g': ['f', 't', 'y', 'h', 'b', 'v'], 'h': ['g', 'y', 'u', 'j', 'n', 'b'], 'i': ['u', 'j', 'k', 'o'],
      'j': ['h', 'u', 'i', 'k', 'm', 'n'], 'k': ['j', 'i', 'o', 'l', 'm'], 'l': ['k', 'o', 'p'],
      'm': ['n', 'j', 'k'], 'n': ['b', 'h', 'j', 'm'], 'o': ['i', 'k', 'l', 'p'],
      'p': ['o', 'l'], 'q': ['w', 'a'], 'r': ['e', 'd', 'f', 't'], 's': ['a', 'w', 'e', 'd', 'x', 'z'],
      't': ['r', 'f', 'g', 'y'], 'u': ['y', 'h', 'j', 'i'], 'v': ['c', 'f', 'g', 'b'],
      'w': ['q', 'a', 's', 'e'], 'x': ['z', 's', 'd', 'c'], 'y': ['t', 'g', 'h', 'u'], 'z': ['a', 's', 'x']
    };
    const lower = char.toLowerCase();
    const adjacent = kbMap[lower];
    if (adjacent && adjacent.length > 0) {
      const wrong = adjacent[Math.floor(Math.random() * adjacent.length)];
      return char === char.toUpperCase() ? wrong.toUpperCase() : wrong;
    }
    return 'x'; // Default fallback typo
  }
}
