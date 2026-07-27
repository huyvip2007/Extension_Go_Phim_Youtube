---
name: browser-extension-builder
description: "Expert in building browser extensions that solve real problems. Covers extension architecture, content scripts, popup UIs."
risk: safe
source: community
date_added: "2026-02-27"
---

# Browser Extension Builder & MVC Architecture

## MVC Project Structure
```
src/
├── models/        # Data, storage management, business state
├── views/         # UI rendering, DOM injection, popup HTML/CSS
├── controllers/   # Event handlers, message passing, typing simulation
├── background/    # Manifest V3 service worker
└── content/       # Content scripts running inside YouTube web page
```

## Best Practices
- Never mix DOM manipulation directly inside Model classes.
- Models should only deal with data and chrome.storage.
- Views render UI and trigger Controller methods on user action.
- Controllers orchestrate communication between View and Model.
