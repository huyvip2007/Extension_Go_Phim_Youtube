---
name: i18n-localization
description: "Internationalization and localization patterns. Managing translations, locale files, fallback handling for vi/en."
risk: safe
source: community
date_added: "2026-02-27"
---

# i18n & Localization (vi/en Focus)

> Internationalization (i18n) and Localization (L10n) best practices for browser extensions.

## Core Concepts
- Always use translation keys, never hardcode strings in Views or Controllers.
- Support Vietnamese (`vi`) and English (`en`) as primary languages.
- Use `chrome.i18n.getMessage` for extension manifest metadata and static HTML strings.
- Implement an internal `i18n` Manager for dynamic DOM injections and reactive language switching without page reload.

## File Structure
```
_locales/
├── vi/
│   └── messages.json
└── en/
    └── messages.json
locales/
├── vi/
│   └── messages.json
└── en/
    └── messages.json
```
