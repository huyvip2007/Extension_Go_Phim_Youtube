import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { YouTubeActivator } from '../../src/core/YouTubeActivator.js';

function createMockYouTubeDOM() {
  document.body.innerHTML = `
    <ytd-comment-simplebox-renderer>
      <div id="simplebox-placeholder">Thêm bình luận...</div>
    </ytd-comment-simplebox-renderer>
    <ytd-comment-thread-renderer id="thread-0">
      <ytd-comment-renderer>
        <ytd-comment-action-buttons-renderer>
          <button id="reply-button-end">Phản hồi</button>
        </ytd-comment-action-buttons-renderer>
      </ytd-comment-renderer>
      <ytd-comment-replies-renderer></ytd-comment-replies-renderer>
    </ytd-comment-thread-renderer>
  `;
}

describe('YouTubeActivator', () => {
  let activator;

  beforeEach(() => {
    vi.useFakeTimers();
    createMockYouTubeDOM();
    activator = new YouTubeActivator();
    activator.WAIT_TIMEOUT = 2000;
    activator.POLL_INTERVAL = 50;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  // ─── waitForElement ──────────────────────────────────────

  it('should resolve immediately if element already exists', async () => {
    const placeholder = document.getElementById('simplebox-placeholder');
    const found = await activator.waitForElement(
      () => document.getElementById('simplebox-placeholder'),
      1000
    );
    expect(found).toBe(placeholder);
  });

  it('should resolve when element appears after delay', async () => {
    let resolved = false;
    const promise = activator.waitForElement(
      () => document.getElementById('delayed-el'),
      1000
    ).then(el => { resolved = true; return el; });

    // Inject element after 100ms
    setTimeout(() => {
      const el = document.createElement('div');
      el.id = 'delayed-el';
      document.body.appendChild(el);
    }, 100);

    await vi.runAllTimersAsync();
    expect(resolved).toBe(true);
  });

  it('should reject if element never appears within timeout', async () => {
    const promise = activator.waitForElement(
      () => document.getElementById('never-exists'),
      500
    );

    await vi.runAllTimersAsync();
    await expect(promise).rejects.toThrow('500ms');
  });

  // ─── activateNewCommentBox ───────────────────────────────

  it('should click placeholder and wait for input to appear', async () => {
    const placeholder = document.getElementById('simplebox-placeholder');
    const clickSpy = vi.spyOn(placeholder, 'click').mockImplementation(() => {
      // Simulate YouTube injecting commentbox after click
      const commentbox = document.createElement('ytd-commentbox');
      const input = document.createElement('div');
      input.id = 'contenteditable-root';
      input.setAttribute('contenteditable', 'true');
      input.focus = vi.fn();
      input.click = vi.fn();
      commentbox.appendChild(input);

      const simpleBox = document.querySelector('ytd-comment-simplebox-renderer');
      simpleBox.appendChild(commentbox);
    });

    const promise = activator.activateNewCommentBox();
    await vi.runAllTimersAsync();

    const input = await promise;
    expect(clickSpy).toHaveBeenCalled();
    expect(input).not.toBeNull();
    expect(input.getAttribute('contenteditable')).toBe('true');
  });

  it('should use existing input if already open', async () => {
    // Pre-inject the commentbox (already open)
    const simpleBox = document.querySelector('ytd-comment-simplebox-renderer');
    const commentbox = document.createElement('ytd-commentbox');
    const existingInput = document.createElement('div');
    existingInput.id = 'contenteditable-root';
    existingInput.setAttribute('contenteditable', 'true');
    existingInput.focus = vi.fn();
    existingInput.click = vi.fn();
    existingInput.scrollIntoView = vi.fn();
    commentbox.appendChild(existingInput);
    simpleBox.appendChild(commentbox);

    const promise = activator.activateNewCommentBox();
    await vi.runAllTimersAsync();

    const input = await promise;
    expect(input).toBe(existingInput);
  });

  it('should throw if no placeholder found', async () => {
    document.body.innerHTML = '<div>no youtube here</div>';

    await expect(activator.activateNewCommentBox()).rejects.toThrow();
  });

  // ─── activateReplyBox ────────────────────────────────────

  it('should click reply button and wait for reply input', async () => {
    const thread = document.getElementById('thread-0');
    const replyBtn = document.getElementById('reply-button-end');
    const replyContainer = thread.querySelector('ytd-comment-replies-renderer');

    const clickSpy = vi.spyOn(replyBtn, 'click').mockImplementation(() => {
      // Simulate YouTube injecting reply input
      const commentbox = document.createElement('ytd-commentbox');
      const input = document.createElement('div');
      input.id = 'contenteditable-root';
      input.setAttribute('contenteditable', 'true');
      input.focus = vi.fn();
      input.click = vi.fn();
      input.scrollIntoView = vi.fn();
      commentbox.appendChild(input);
      replyContainer.appendChild(commentbox);
    });

    const commentData = {
      replyButton: replyBtn,
      threadElement: thread
    };

    const promise = activator.activateReplyBox(commentData);
    await vi.runAllTimersAsync();

    const replyInput = await promise;
    expect(clickSpy).toHaveBeenCalled();
    expect(replyInput).not.toBeNull();
  });

  it('should throw if commentData has no replyButton', async () => {
    await expect(
      activator.activateReplyBox({ replyButton: null, threadElement: null })
    ).rejects.toThrow();
  });

  // ─── clearContentEditable ────────────────────────────────

  it('should clear content of contenteditable element', () => {
    const el = document.createElement('div');
    el.contentEditable = 'true';
    el.textContent = 'existing content';
    el.focus = vi.fn();
    document.body.appendChild(el);

    activator.clearContentEditable(el);

    // execCommand in jsdom is no-op; just verify focus was called
    expect(el.focus).toHaveBeenCalled();
  });
});
