import { vi } from 'vitest';

// ─── Mock chrome API ─────────────────────────────────────────────────────────
global.chrome = {
  storage: {
    local: {
      get: vi.fn((keys, callback) => {
        if (typeof callback === 'function') callback({});
      }),
      set: vi.fn((data, callback) => {
        if (typeof callback === 'function') callback();
      }),
      remove: vi.fn((keys, callback) => {
        if (typeof callback === 'function') callback();
      })
    }
  },
  runtime: {
    lastError: null,
    onMessage: {
      addListener: vi.fn(),
      removeListener: vi.fn()
    },
    sendMessage: vi.fn()
  },
  tabs: {
    query: vi.fn((queryInfo, callback) => callback([{ id: 101, active: true }])),
    sendMessage: vi.fn((tabId, message, callback) => {
      if (typeof callback === 'function') callback({ success: true });
    })
  }
};

// ─── Mock localStorage ────────────────────────────────────────────────────────
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] ?? null,
    setItem: (key, value) => { store[key] = String(value); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; }
  };
})();

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true
});

// ─── Mock scrollIntoView (jsdom doesn't support it) ──────────────────────────
if (typeof Element !== 'undefined') {
  Element.prototype.scrollIntoView = vi.fn();
}

// ─── Mock window.location for isYouTubeWatchPage ─────────────────────────────
Object.defineProperty(globalThis, 'window', {
  value: {
    ...globalThis.window,
    location: {
      hostname: 'www.youtube.com',
      pathname: '/watch',
      href: 'https://www.youtube.com/watch?v=test123'
    }
  },
  writable: true
});
