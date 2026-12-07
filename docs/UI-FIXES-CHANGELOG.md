# EverydayKit 2.0 — UI Fixes Changelog

## Stylesheets Modified
- **`css/variables.css`**: Updated `--container-max` from `1680px` to `1400px` for optimal `1200px–1440px` readable desktop framing.
- **`css/layout.css`**: Adjusted `.container` inline padding (`clamp(12px, 2.5vw, 32px)`), changed `.nav-link[aria-current="page"]` border to `var(--border-strong)`, set `.nav-desktop { flex: 1 1 auto; }` & `.nav-item-wrap { flex-shrink: 0; }`, and added `.grid > * { min-width: 0; }`.
- **`css/responsive.css`**: Added mobile narrow-phone navbar rules (`<= 419px` and `<= 359px`) for `320px–414px` fit; tuned `>= 1200px`, `>= 1360px`, and `>= 1480px` `.nav-link` padding/font sizes and `Ctrl+K` hint threshold so all 9 nav links never touch `.header-actions` through `1920px`.
- **`css/components.css`**: Standardized `.tool-card-top` height alignment, clamped `.tool-card-title` cleanly to 2 lines, anchored `.tool-card-meta` with `margin-top: auto`, updated hover border to `var(--color-primary)`, and relocated `.toast-region` to `bottom-left` on desktop and above `.mobile-bottom-bar` on `< 768px`.
- **`css/components/compact-search.css`**: Fixed invalid `var(--font-body)` -> `var(--font-sans)`; scoped mobile dropdown panels (`< 960px`) to full container width (`left: 0; right: 0;`) inside `.compact-dd-group` while keeping compact right-anchored menus at `>= 960px`.
- **`css/components/document-engine.css`**: Added `min-width: 0` across `.doc-two-panel > *`, `.doc-form-panel > *`, `.doc-preview-panel`, and `.doc-preview-scroll`; styled `.doc-preview-bar`, `.doc-toolbar-range`, `.doc-zoom-select`, and CSP-safe `.doc-zoom-50`..`100` classes (auto-reset to `zoom: 1` for `@media print`); refined `.doc-toolbar-controls` mobile grid (`1fr` `<= 419px`, `2fr` `420px–767px`).
- **`css/components/donation-popup.css`**: Standardized `top: 72px; right: 16px;` edge clearance on desktop and `top: 68px; left: 12px; right: 12px;` framing on `< 640px`.
- **`css/components/guide-assistant.css`**: Bounded `.guide-assistant-panel` vertical height (`calc(100vh - 200px)`) to stay clear of the top-right donation popup on desktop and framed it cleanly inset above `.mobile-bottom-bar` on `< 768px`.
- **`css/components/pwa-modal.css`**: Kept `.install-app-btn` icon-compact in top header across desktop resolutions (`>= 480px`) to prevent `1920px` navbar crowding while full install labels remain in the Settings screen & mobile drawer.
- **`css/components/studio-widgets.css`**: Removed unused `.look-toggle-btn` / `.header-local-pill` expansion rules and tightened `.mobile-bottom-bar` height/padding/typography (`62px` bar height, `66px` body bottom padding).
- **`css/pages/tool.css`**: Added `min-width: 0` and file input containment (`max-width: 100%; overflow: hidden`) to `.tool-workspace` and `.tool-form-grid`; centered `.calc-keypad` workspace at `max-width: 560px`; replaced hardcoded theme colors (`#A5B4FC`, `#111318`) with theme-aware tokens (`var(--color-on-primary)`, `[data-look="aurora"]` / `[data-theme="light"]`).

## Markup & JavaScript Components Modified
- **`shared/document-engine/document-workspace.js`**: Added labeled `Pages` prefix for page range input plus live preview bar (`A4 · Portrait` badge and responsive `Fit Width` / `65%`–`100%` CSP-safe zoom class controller synced on render & resize).
- **`js/components/header.js`**: Added stable element IDs (`#theme-toggle-btn`, `#mobile-menu-btn`) for accessibility and verification targeting.
- **`js/components/footer.js`**: Added links for `PDF Tools`, `Image Tools`, and `Settings, Theme & Install`.
- **`js/components/compact-search.js`**: Replaced static `"446 tools"` search placeholder with live `${PUBLIC_TOOLS.length}`.
- **`index.html`, `pages/all-tools.html`, `owner/index.html`**: Synchronized live count strings (`446` -> `550`) and Owner subcategory table label (`40` -> `56 Subcategories`).
