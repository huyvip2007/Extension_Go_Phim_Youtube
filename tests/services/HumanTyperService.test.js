import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { HumanTyperService } from '../../src/services/HumanTyperService.js';

describe('HumanTyperService V2', () => {
  let service;
  let mockInput;

  beforeEach(() => {
    service = new HumanTyperService();
    // Speed up sleep to near-zero for fast tests
    service._sleep = vi.fn().mockResolvedValue(undefined);

    mockInput = {
      value: '',
      textContent: '',
      isContentEditable: false,
      focus: vi.fn(),
      dispatchEvent: vi.fn(),
      click: vi.fn()
    };

    // Mock document.execCommand
    vi.stubGlobal('document', {
      ...document,
      execCommand: vi.fn().mockReturnValue(true)
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  // ─── setConfig ────────────────────────────────────────────

  it('should set wpm, enableTypos and typoProbability', () => {
    service.setConfig({ wpm: 100, enableTypos: false, typoProbability: 0.05 });
    expect(service.wpm).toBe(100);
    expect(service.enableTypos).toBe(false);
    expect(service.typoProbability).toBe(0.05);
  });

  // ─── getCharDelay ─────────────────────────────────────────

  it('should compute delay in valid range for 60 wpm', () => {
    service.wpm = 60;
    const delay = service.getCharDelay();
    // base = 60000 / (60 * 5) = 200ms, ±40% → [120, 280]
    expect(delay).toBeGreaterThanOrEqual(30); // min clamp
    expect(delay).toBeLessThanOrEqual(400);
  });

  it('should return shorter delay for higher wpm', () => {
    service.wpm = 100;
    const fast = service.getCharDelay();
    service.wpm = 30;
    const slow = service.getCharDelay();
    // fast WPM should produce lower BASE delay (but random so we test many samples)
    let fastSum = 0, slowSum = 0;
    for (let i = 0; i < 100; i++) {
      service.wpm = 100; fastSum += service.getCharDelay();
      service.wpm = 30;  slowSum += service.getCharDelay();
    }
    expect(fastSum).toBeLessThan(slowSum);
  });

  // ─── getNeighborKey ───────────────────────────────────────

  it('should return a neighbor key for known characters', () => {
    const neighbor = service.getNeighborKey('a');
    expect(['q', 's', 'z']).toContain(neighbor);
  });

  it('should preserve uppercase for uppercase input', () => {
    const neighbor = service.getNeighborKey('A');
    expect(neighbor).toBe(neighbor.toUpperCase());
  });

  it('should return null for characters not in neighbor map', () => {
    const neighbor = service.getNeighborKey('1');
    expect(neighbor).toBeNull();
  });

  // ─── stop ─────────────────────────────────────────────────

  it('should set shouldStop and isTyping=false when stop is called', () => {
    service.isTyping = true;
    service.shouldStop = false;
    service.stop();
    expect(service.shouldStop).toBe(true);
    expect(service.isTyping).toBe(false);
  });

  // ─── typeChar ─────────────────────────────────────────────

  it('should call dispatchEvent for keydown, beforeinput, input, keyup', () => {
    service.typeChar(mockInput, 'h');
    // keydown, beforeinput (InputEvent), execCommand, input (InputEvent), keyup
    expect(mockInput.dispatchEvent).toHaveBeenCalledTimes(4);
    const eventTypes = mockInput.dispatchEvent.mock.calls.map(c => c[0].type);
    expect(eventTypes).toContain('keydown');
    expect(eventTypes).toContain('beforeinput');
    expect(eventTypes).toContain('input');
    expect(eventTypes).toContain('keyup');
  });

  it('should call document.execCommand with insertText', () => {
    service.typeChar(mockInput, 'x');
    expect(document.execCommand).toHaveBeenCalledWith('insertText', false, 'x');
  });

  it('should fallback to textContent if execCommand returns false (contenteditable)', () => {
    document.execCommand = vi.fn().mockReturnValue(false);
    const editableInput = {
      textContent: 'Hi',
      isContentEditable: true,
      focus: vi.fn(),
      dispatchEvent: vi.fn()
    };
    service.typeChar(editableInput, '!');
    expect(editableInput.textContent).toBe('Hi!');
  });

  it('should fallback to value if execCommand returns false (input element)', () => {
    document.execCommand = vi.fn().mockReturnValue(false);
    const inputEl = {
      value: 'Hi',
      isContentEditable: false,
      focus: vi.fn(),
      dispatchEvent: vi.fn()
    };
    service.typeChar(inputEl, '!');
    expect(inputEl.value).toBe('Hi!');
  });

  // ─── typeBackspace ────────────────────────────────────────

  it('should call execCommand with delete for backspace', () => {
    service.typeBackspace(mockInput);
    expect(document.execCommand).toHaveBeenCalledWith('delete', false, null);
  });

  it('should dispatch Backspace keydown and keyup events', () => {
    service.typeBackspace(mockInput);
    const events = mockInput.dispatchEvent.mock.calls.map(c => c[0]);
    const backspaceDown = events.find(e => e.type === 'keydown' && e.key === 'Backspace');
    const backspaceUp = events.find(e => e.type === 'keyup' && e.key === 'Backspace');
    expect(backspaceDown).toBeDefined();
    expect(backspaceUp).toBeDefined();
  });

  // ─── typeIntoElement ─────────────────────────────────────

  it('should type all characters and return true when finished', async () => {
    service.setConfig({ wpm: 200, enableTypos: false });
    const result = await service.typeIntoElement(mockInput, 'abc');
    expect(result).toBe(true);
    // 4 events per char * 3 chars = 12 dispatchEvent calls
    expect(mockInput.dispatchEvent.mock.calls.length).toBe(12);
    expect(mockInput.focus).toHaveBeenCalled();
  });

  it('should call onProgress callback with correct values', async () => {
    service.setConfig({ wpm: 200, enableTypos: false });
    const progressCalls = [];
    service.onProgress = (cur, tot) => progressCalls.push({ cur, tot });

    await service.typeIntoElement(mockInput, 'ab');
    expect(progressCalls).toEqual([
      { cur: 1, tot: 2 },
      { cur: 2, tot: 2 }
    ]);
  });

  it('should stop typing and return false when stop() called', async () => {
    service.setConfig({ wpm: 200, enableTypos: false });

    // Stop after first char
    let callCount = 0;
    service._sleep = vi.fn().mockImplementation(async () => {
      callCount++;
      if (callCount >= 1) service.stop();
    });

    const result = await service.typeIntoElement(mockInput, 'hello world');
    expect(result).toBe(false);
    expect(service.isTyping).toBe(false);
  });

  it('should simulate typo (wrong char + backspace) when probability is 100%', async () => {
    service.setConfig({ wpm: 200, enableTypos: true, typoProbability: 1.0 });
    // 'a' has neighbors, so typo will trigger
    await service.typeIntoElement(mockInput, 'a');

    const calls = mockInput.dispatchEvent.mock.calls.map(c => c[0]);
    // Should have at least one Backspace event
    const hasBackspace = calls.some(e => e.key === 'Backspace');
    expect(hasBackspace).toBe(true);
  });

  it('should NOT simulate typo when enableTypos is false', async () => {
    service.setConfig({ wpm: 200, enableTypos: false });
    await service.typeIntoElement(mockInput, 'a');

    const calls = mockInput.dispatchEvent.mock.calls.map(c => c[0]);
    const hasBackspace = calls.some(e => e.key === 'Backspace');
    expect(hasBackspace).toBe(false);
  });

  it('should return false immediately if text is empty', async () => {
    const result = await service.typeIntoElement(mockInput, '');
    expect(result).toBe(false);
  });

  it('should return false immediately if element is null', async () => {
    const result = await service.typeIntoElement(null, 'test');
    expect(result).toBe(false);
  });
});
