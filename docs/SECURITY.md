# EverydayKit — Security Architecture

## Threat Model & Controls
1. **XSS Prevention**:
   - Never pass user input or URL parameters into `innerHTML`, `outerHTML`, `insertAdjacentHTML`, or `document.write`.
   - Use `textContent` and explicit `document.createElement` builders (`js/utils/dom.js`).
   - Regex Tester highlighting builds DOM nodes (`<span>` / `<mark>`) from substring slices rather than HTML string concatenation.
2. **Code Injection Prevention**:
   - No `eval()`, no `new Function()`, no `setTimeout("string")`.
   - Basic Calculator evaluates expressions via a custom safe shunting-yard / recursive-descent parser (`js/logic/calculators.js`).
3. **Content Security Policy (CSP)**:
   - Meta CSP on every page:
     `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';`
   - Zero inline scripts and zero inline event handlers (`onclick`, etc.).
4. **Cryptographic Randomness**:
   - Password Generator, UUID v4 Generator, and Random Number Generator exclusively use `window.crypto.getRandomValues()` (with rejection sampling to eliminate modulo bias).
5. **ReDoS Protection**:
   - Regex Tester enforces a maximum test input length (50,000 chars), warns on nested quantifier patterns (e.g., `(a+)+`), and limits match iteration count.
6. **External Links & Donations**:
   - All external links include `target="_blank" rel="noopener noreferrer"`.
   - Donation redirects validate configured URLs (`https:` or `upi:` schemes only) and never collect card/bank credentials on-site.
