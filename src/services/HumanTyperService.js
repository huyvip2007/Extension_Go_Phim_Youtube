/**
 * HumanTyperService.js (V2 - YouTube Compatible)
 * Giả lập gõ phím người thật vào YouTube's contenteditable div.
 *
 * QUAN TRỌNG: YouTube dùng Polymer/LitElement, không nhận textContent = "..."
 * Phải dùng document.execCommand('insertText') để Polymer nhận diện input.
 *
 * Kiến trúc: Service Layer
 */
export class HumanTyperService {
  constructor() {
    this.isTyping = false;
    this.shouldStop = false;
    this.wpm = 60;
    this.enableTypos = true;
    this.typoProbability = 0.02;
    this.onProgress = null; // callback(current, total)

    // Bàn phím QWERTY - phím lân cận (dùng cho typo simulation)
    this.QWERTY_NEIGHBORS = {
      'a': ['q', 's', 'z'], 'b': ['v', 'g', 'h', 'n'], 'c': ['x', 'd', 'f', 'v'],
      'd': ['s', 'e', 'r', 'f', 'x', 'c'], 'e': ['w', 's', 'd', 'r'],
      'f': ['d', 'r', 't', 'g', 'c', 'v'], 'g': ['f', 't', 'y', 'h', 'v', 'b'],
      'h': ['g', 'y', 'u', 'j', 'b', 'n'], 'i': ['u', 'j', 'k', 'o'],
      'j': ['h', 'u', 'i', 'k', 'n', 'm'], 'k': ['j', 'i', 'o', 'l', 'm'],
      'l': ['k', 'o', 'p'], 'm': ['n', 'j', 'k'], 'n': ['b', 'h', 'j', 'm'],
      'o': ['i', 'k', 'l', 'p'], 'p': ['o', 'l'],
      'q': ['w', 'a'], 'r': ['e', 'd', 'f', 't'], 's': ['a', 'w', 'e', 'd', 'x', 'z'],
      't': ['r', 'f', 'g', 'y'], 'u': ['y', 'h', 'j', 'i'], 'v': ['c', 'f', 'g', 'b'],
      'w': ['q', 'a', 's', 'e'], 'x': ['z', 's', 'd', 'c'],
      'y': ['t', 'g', 'h', 'u'], 'z': ['a', 's', 'x']
    };
  }

  /**
   * Cập nhật cấu hình
   * @param {object} config - { wpm, enableTypos, typoProbability }
   */
  setConfig({ wpm = 60, enableTypos = true, typoProbability = 0.02 } = {}) {
    this.wpm = wpm;
    this.enableTypos = enableTypos;
    this.typoProbability = typoProbability;
  }

  /**
   * Dừng gõ phím
   */
  stop() {
    this.shouldStop = true;
    this.isTyping = false;
  }

  /**
   * Tính delay giữa mỗi ký tự theo WPM + random variance
   * @returns {number} ms
   */
  getCharDelay() {
    // 1 từ = 5 ký tự, delay/char = 60000 / (wpm * 5) ms
    const base = 60000 / (this.wpm * 5);
    // Thêm random ±40% để tự nhiên hơn
    const variance = base * 0.4 * (Math.random() - 0.5) * 2;
    return Math.max(30, Math.round(base + variance));
  }

  /**
   * Lấy phím lân cận ngẫu nhiên (dùng cho typo simulation)
   * @param {string} char
   * @returns {string|null}
   */
  getNeighborKey(char) {
    const key = char.toLowerCase();
    const neighbors = this.QWERTY_NEIGHBORS[key];
    if (!neighbors || neighbors.length === 0) return null;
    const typo = neighbors[Math.floor(Math.random() * neighbors.length)];
    // Giữ nguyên case
    return char === char.toUpperCase() ? typo.toUpperCase() : typo;
  }

  /**
   * Gõ một ký tự vào YouTube contenteditable element.
   * YouTube cần document.execCommand('insertText') để nhận diện input.
   * @param {Element} el - contenteditable element
   * @param {string} char - ký tự cần gõ
   */
  typeChar(el, char) {
    // Phát keydown
    el.dispatchEvent(new KeyboardEvent('keydown', {
      key: char,
      code: `Key${char.toUpperCase()}`,
      bubbles: true,
      cancelable: true
    }));

    // YouTube Polymer cần InputEvent beforeinput trước
    el.dispatchEvent(new InputEvent('beforeinput', {
      inputType: 'insertText',
      data: char,
      bubbles: true,
      cancelable: true
    }));

    // QUAN TRỌNG: execCommand là cách duy nhất YouTube nhận input đúng
    const success = document.execCommand('insertText', false, char);

    if (!success) {
      // Fallback nếu execCommand không hoạt động (jsdom test environment)
      if (el.isContentEditable) {
        el.textContent = (el.textContent || '') + char;
      } else if ('value' in el) {
        el.value = (el.value || '') + char;
      }
    }

    // Phát input event để Polymer/Angular cập nhật state
    el.dispatchEvent(new InputEvent('input', {
      inputType: 'insertText',
      data: char,
      bubbles: true,
      cancelable: false
    }));

    // Phát keyup
    el.dispatchEvent(new KeyboardEvent('keyup', {
      key: char,
      bubbles: true,
      cancelable: true
    }));
  }

  /**
   * Xóa một ký tự (Backspace) trong YouTube contenteditable
   * @param {Element} el
   */
  typeBackspace(el) {
    el.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Backspace', code: 'Backspace', keyCode: 8,
      bubbles: true, cancelable: true
    }));

    el.dispatchEvent(new InputEvent('beforeinput', {
      inputType: 'deleteContentBackward',
      bubbles: true, cancelable: true
    }));

    const success = document.execCommand('delete', false, null);
    if (!success) {
      // Fallback
      if (el.isContentEditable) {
        el.textContent = (el.textContent || '').slice(0, -1);
      } else if ('value' in el) {
        el.value = (el.value || '').slice(0, -1);
      }
    }

    el.dispatchEvent(new InputEvent('input', {
      inputType: 'deleteContentBackward',
      bubbles: true, cancelable: false
    }));

    el.dispatchEvent(new KeyboardEvent('keyup', {
      key: 'Backspace', code: 'Backspace', keyCode: 8,
      bubbles: true, cancelable: true
    }));
  }

  /**
   * Gõ toàn bộ một chuỗi text vào element, giả lập như người thật.
   * @param {Element} element - contenteditable div của YouTube
   * @param {string} text - nội dung cần gõ
   * @returns {Promise<boolean>} true nếu gõ xong, false nếu bị dừng
   */
  async typeIntoElement(element, text) {
    if (!element || !text) return false;

    this.isTyping = true;
    this.shouldStop = false;
    element.focus();

    for (let i = 0; i < text.length; i++) {
      if (this.shouldStop) {
        this.isTyping = false;
        return false;
      }

      const char = text[i];

      // Simulate typo (2% xác suất)
      if (this.enableTypos && Math.random() < this.typoProbability) {
        const wrongChar = this.getNeighborKey(char);
        if (wrongChar) {
          // Gõ sai
          this.typeChar(element, wrongChar);
          await this._sleep(this.getCharDelay() * 1.8); // Dừng lâu hơn chút

          if (this.shouldStop) break;

          // Ngập ngừng rồi backspace
          await this._sleep(120 + Math.random() * 150);
          this.typeBackspace(element);
          await this._sleep(this.getCharDelay());
        }
      }

      if (this.shouldStop) break;

      // Gõ ký tự thật
      this.typeChar(element, char);

      if (this.onProgress) {
        this.onProgress(i + 1, text.length);
      }

      await this._sleep(this.getCharDelay());
    }

    this.isTyping = false;
    return !this.shouldStop;
  }

  /**
   * Helper sleep
   * @param {number} ms
   */
  _sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
