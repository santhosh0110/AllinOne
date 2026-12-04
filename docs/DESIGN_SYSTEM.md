# EverydayKit — Design System

## Color Tokens
Defined in `css/variables.css` and `css/themes.css`:
- **Primary**: `#4F46E5` (Indigo 600) — hover `#4338CA`
- **Secondary**: `#7C3AED` (Violet 600)
- **Accent**: `#06B6D4` (Cyan 500)
- **Light Mode**: Background `#F8FAFC`, Surface `#FFFFFF`, Elevated `#F1F5F9`, Border `#E2E8F0`, Text Primary `#0F172A`, Text Secondary `#64748B`
- **Dark Mode**: Background `#0B1020`, Surface `#151D32`, Elevated `#1E293B`, Border `#293548`, Text Primary `#F8FAFC`, Text Secondary `#94A3B8`
- **Semantic States**: Success `#10B981`, Warning `#F59E0B`, Error `#EF4444`, Info `#0EA5E9`

## Typography
- Primary font stack: `'Inter', 'Manrope', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
- Monospace stack (developer tools, calculator outputs): `'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
- Fluid scale via `clamp()`:
  - Display H1: `clamp(2rem, 4vw + 1rem, 3.5rem)`
  - Section H2: `clamp(1.5rem, 2.5vw + 0.75rem, 2.25rem)`
  - Card H3: `clamp(1.0625rem, 1vw + 0.75rem, 1.25rem)`
  - Body: `1rem` (16px base, `line-height: 1.6`)

## Spacing, Radii, Elevation & Motion
- 4px/8px spacing scale (`--space-1` = 0.25rem through `--space-16` = 4rem).
- Radii: `--radius-sm` (8px), `--radius-md` (12px), `--radius-lg` (16px), `--radius-xl` (24px), `--radius-pill` (9999px).
- Glassmorphism header: semi-transparent surface with `backdrop-filter: blur(12px)`.
- Motion: `150ms–250ms cubic-bezier(0.22, 1, 0.36, 1)`; disabled or reduced to instant opacity fades under `@media (prefers-reduced-motion: reduce)`.
