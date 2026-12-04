# EverydayKit Manual QA Checklist

## 1. Responsive Breakpoints (Zero Horizontal Overflow)
- [ ] 320px (Small mobile)
- [ ] 375px (iPhone SE / standard mobile)
- [ ] 430px (Large mobile)
- [ ] 768px (Tablet portrait)
- [ ] 1024px (Laptop / Tablet landscape)
- [ ] 1440px (Desktop)
- [ ] 1920px (Large monitor)

## 2. Accessibility (WCAG 2.2 AA)
- [ ] Skip-to-main-content link appears on Tab
- [ ] All header links, mobile menu, search modal (`Ctrl+K`, `Escape`), and buttons are keyboard-operable
- [ ] Visible `:focus-visible` ring on all interactive controls
- [ ] Light and Dark theme contrast meets 4.5:1+
- [ ] `prefers-reduced-motion: reduce` disables WebGL hero & GSAP animations cleanly

## 3. Navigation & Routing
- [ ] Direct URLs to `index.html`, `pages/*.html`, and `tools/<cat>/<tool>.html` load directly and survive refresh
- [ ] Browser Back / Forward buttons navigate cleanly
- [ ] Unknown route triggers `404.html`

## 4. End-to-End Tool Spot Checks
- [ ] Three.js hero renders on homepage and falls back cleanly if WebGL disabled
- [ ] QR Code Generator produces PNG & SVG downloads
- [ ] Pomodoro & Countdown timers trigger completion alerts cleanly
- [ ] To-do List and Daily Notes persist across page reloads and clear cleanly
- [ ] Support Us page displays optional suggested amounts (₹10, ₹50, ₹100, ₹250, Custom) and configurable placeholders
