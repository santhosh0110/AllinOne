# EverydayKit 2.0 — Side Navigation Specification

Implemented in [js/components/sidebar.js](file:///s:/AllinOne/AllinOne/js/components/sidebar.js) and styled in [css/components/sidebar.css](file:///s:/AllinOne/AllinOne/css/components/sidebar.css).

## Structure
- **Discover**: All Tools, Popular Tools, Trending Tools, Recently Used, My Favorites (with live counts).
- **40 Main Sectors**: Expandable/collapsible list with Lucide icons, live tool counts, and nested subcategories (7 core subcategories + 20 new everyday-life subcategories + 13 specialized subcategories).
- **Platform**: About EverydayKit, Feedback (`pages/contact.html`).

## Implemented Behaviors
1. **Desktop Collapse / Expand Rail**: Persisted via `everydaykit_sidebar_collapsed` in `safeStorage`.
2. **Mobile Drawer**: Triggered from the header sector button (`.sidebar-mobile-trigger`) with backdrop overlay and `Escape` key dismissal.
3. **No-Reload Filtering**: Clicking a view, sector, or subcategory on `index.html` or `pages/all-tools.html` dispatches `everydaykit:sidebar-select`, updates `history.replaceState` URL parameters, and filters the grid live without reloading the page.
4. **GSAP Animations**: Smooth height/opacity transitions when toggling nested subcategories, automatically disabled when `prefers-reduced-motion: reduce` is active.
5. **Sidebar Quick Search**: Built-in `Filter 40 sectors...` input filters sectors and matching subcategories in real time.
