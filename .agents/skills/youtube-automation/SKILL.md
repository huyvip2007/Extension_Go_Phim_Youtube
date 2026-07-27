---
name: youtube-automation
description: "Patterns for interacting with YouTube DOM, comment box (contenteditable), and automation workflows."
risk: safe
source: community
date_added: "2026-02-27"
---

# YouTube DOM & Comment Automation

## Interacting with YouTube Comment Box
Modern YouTube uses Polymer and Web Components (`ytd-commentbox`, `ytd-comment-simplebox-renderer`).
The text input area is an element with `contenteditable="true"` and ID `contenteditable-root` or `#contenteditable-root`.

### How to Simulate Human Typing into YouTube Comment Box
1. **Focus the Element**:
   ```javascript
   const commentBox = document.querySelector('ytd-comment-simplebox-renderer #contenteditable-root');
   if (commentBox) commentBox.focus();
   ```
2. **Dispatch Keyboard Events & Update Content**:
   When typing character by character, you must dispatch `keydown`, `keypress`, `input`, and `keyup` events.
   To make YouTube recognize text input and enable the "Submit" (Bình luận) button:
   ```javascript
   // Insert text using document.execCommand or textContent update + input event
   document.execCommand('insertText', false, char);
   commentBox.dispatchEvent(new Event('input', { bubbles: true }));
   commentBox.dispatchEvent(new Event('change', { bubbles: true }));
   ```
3. **Handle Submit Button**:
   The submit button is located inside `ytd-commentbox #submit-button` or `#submit-button button`.
