# EverydayKit 2.0 — Design Tokens & Layout System

## 1. Layout & Container System
| Token / Rule | Value | Scope & Purpose |
| :--- | :--- | :--- |
| `--container-max` | `1400px` | Global desktop container max width (`1200px–1440px` range) |
| `.container` inline padding | `clamp(12px, 2.5vw, 32px)` | Fluid edge gutters across `320px–1920px+` |
| `--header-height` | `60px` | Sticky top navbar height (`--z-header: 50`) |
| Mobile bottom quick bar | `62px` height (`< 768px`) | Fixed mobile quick nav (`z-index: 60`) with `66px` body bottom clearance |

## 2. Spacing Scale (`css/variables.css`)
Strict 4px/8px-aligned spacing tokens:
- `--space-1`: `4px`
- `--space-2`: `8px`
- `--space-3`: `16px`
- `--space-4`: `16px`
- `--space-5`: `24px`
- `--space-6`: `24px`
- `--space-8`: `32px`
- `--space-10`: `40px`
- `--space-12`: `48px`
- `--space-16`: `64px`
- `--space-20`: `80px`

## 3. Typography (`css/fonts.css`, `css/variables.css`)
- **Headings (`--font-heading`)**: `'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` (weights `600`, `700`, `800`).
- **Body (`--font-sans`)**: `'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` (weights `400`, `500`, `600`, `700`).
- **Monospace (`--font-mono`)**: `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` (weights `400`, `500`, `600`, used with `font-variant-numeric: tabular-nums`).
- **Type Scale**:
  - `--text-xs`: `0.75rem` (`12px`)
  - `--text-sm`: `0.875rem` (`14px`)
  - `--text-base`: `0.9375rem` (`15px`)
  - `--text-lg`: `1.0625rem` (`17px`)
  - `--text-xl`: `clamp(1.1875rem, 1.1rem + 0.35vw, 1.375rem)`
  - `--text-2xl`: `clamp(1.375rem, 1.2rem + 0.7vw, 1.75rem)`
  - `--text-hero`: `clamp(2rem, 1.45rem + 2vw, 3rem)`

## 4. Radii, Motion & Z-Index Layers
- **Radii**: `--radius-xs: 8px`, `--radius-sm: 10px`, `--radius-md: 14px`, `--radius-lg: 16px`, `--radius-xl: 18px`, `--radius-pill: 9999px` (`12px/14px/18px` Studio variants in `css/themes.css`).
- **Motion**: `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`, `--duration-fast: 140ms`, `--duration-base: 220ms`, `--duration-slow: 360ms` (all transitions/animations gated cleanly under `@media (prefers-reduced-motion: reduce)`).
- **Z-Index Layers**: `--z-base: 1`, `--z-header: 50`, `guide-target-ring: 54`, `guide-dock-root: 55`, `mobile-bottom-bar: 60`, `compact-search-suggest: 65`, `compact-dd-panel: 70`, `--z-drawer: 80`, `donation-corner-popup: 85`, `guide-assistant-panel: 95`, `--z-modal: 100`, `pwa-update-banner: 105`, `pwa-modal-backdrop: 110`, `--z-toast: 120`.

## 5. Dual Color System (`css/themes.css`)

### Midnight Aurora (Default)
| Token | Dark Mode (Default) | Light Mode |
| :--- | :--- | :--- |
| `--bg-page` | `#111318` | `#F7F8FA` |
| `--bg-rail` | `#171A21` | `#F0F2F7` |
| `--bg-surface` | `#242731` | `#FFFFFF` |
| `--bg-elevated` | `#1C1F27` | `#F1F3F8` |
| `--color-primary` | `#8B72F8` | `#8B72F8` (`--color-primary-ink: #6D51F2`) |
| `--color-accent` | `#53D6C5` | `#0F8F80` |
| `--text-primary` | `#F5F5F7` | `#111318` |
| `--text-secondary` | `#9CA3AF` | `#5B6372` |

### Emerald Sky Studio (Selectable via Settings Screen)
| Token | Dark Mode | Light Mode |
| :--- | :--- | :--- |
| `--bg-page` | `#0B1220` | `#F0F7FA` |
| `--bg-rail` | `#080E1A` | `#E2EEF4` |
| `--bg-surface` | `#121C2F` | `#FFFFFF` |
| `--bg-elevated` | `#152136` | `#F5FAFC` |
| `--color-primary` | `#10B981` (`--color-on-primary: #052E16`) | `#059669` (`--color-on-primary: #FFFFFF`) |
| `--color-accent` | `#38BDF8` | `#0284C7` |
| `--color-highlight` | `#F59E0B` | `#D97706` |
| `--text-primary` | `#F1F5F9` | `#0F172A` |
| `--text-secondary` | `#94A3B8` | `#475569` |

## 6. Responsive Breakpoints (`css/responsive.css` & Component CSS)
- `<= 359px`: Hide `.header-fav-count` pill (`320px` fit)
- `<= 419px`: Compact mobile header controls (`34px` buttons, `4px` gap) & 1-col doc toolbar
- `>= 480px`: `grid-2` activates (`2` columns)
- `< 640px`: Stacked tool forms & full-width inset donation prompt
- `>= 640px`: `tool-form-grid` 2 columns, `quick-actions-grid` 3 columns
- `>= 768px`: Tablet `grid-3`/`grid-4` (`2` columns), desktop footer `4` columns, hide `.mobile-bottom-bar`
- `>= 960px`: `grid-3` (`3` columns), `.compact-search-bar` single-row flex enforcement
- `>= 1024px`: Split `.hero-grid`, sticky two-panel `.doc-two-panel`, `.quick-actions-grid` 6 columns
- `>= 1200px`: Horizontal desktop `.nav-desktop` replaces hamburger trigger
- `>= 1360px`: Full `4`-column `.grid-4` tool & category cards
- `>= 1480px`: Show `Ctrl+K` hint badge on header search button
