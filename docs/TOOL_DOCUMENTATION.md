# EverydayKit — Tool Documentation (34 Tools)

Every tool separates pure calculation/processing logic (`js/logic/<category>.js`) from DOM event handling (`js/tools/<category>/<tool-id>.js`), enabling fast unit testing and clean maintenance.

## 1. Calculators (`js/logic/calculators.js`)
| # | Tool ID | Name | Key Capabilities & Validations |
|---|---|---|---|
| 1 | `basic-calculator` | Basic Calculator | Shunting-yard expression parser (`+`, `-`, `*`, `/`, parentheses, decimals, unary `+/-`), keyboard support, division-by-zero error. |
| 2 | `percentage-calculator` | Percentage Calculator | Percentage of number, % increase, % decrease, % difference. |
| 3 | `age-calculator` | Age Calculator | Years, months, days, total weeks/days; leap-year aware; rejects future/invalid dates. |
| 4 | `date-difference-calculator` | Date Difference Calculator | Total days, weeks + days, calendar span, inclusive/exclusive toggle. |
| 5 | `discount-calculator` | Discount Calculator | Savings amount and final price; validates non-negative price and 0–100% discount. |

## 2. Finance & Money (`js/logic/finance.js`)
> **Disclaimer:** Financial outputs are illustrative estimates only and do not constitute official financial or tax advice.

| # | Tool ID | Name | Key Capabilities & Validations |
|---|---|---|---|
| 6 | `loan-emi-calculator` | Loan EMI Calculator | Monthly EMI, total interest, total payment, amortization schedule + CSV download, 0% interest support. |
| 7 | `gst-calculator` | GST Calculator | Add GST (exclusive -> inclusive) or remove GST (inclusive -> exclusive), quick tax rate chips. |
| 8 | `salary-calculator` | Salary Calculator | Monthly/annual gross conversion, percentage & fixed deductions, estimated take-home. |
| 9 | `savings-calculator` | Savings Calculator | Initial deposit + monthly contributions, optional annual interest rate, total contributed vs. interest earned. |
| 10 | `tip-calculator` | Tip Calculator | Bill amount, tip presets/custom %, split across people. |

## 3. Text & Writing (`js/logic/text.js`)
| # | Tool ID | Name | Key Capabilities & Validations |
|---|---|---|---|
| 11 | `word-counter` | Word Counter | Live words, characters, chars without spaces, sentences, paragraphs. |
| 12 | `character-counter` | Character Counter | Live character count with/without spaces, line count, optional max-length limit indicator. |
| 13 | `case-converter` | Case Converter | UPPERCASE, lowercase, Title Case, Sentence case, tOGGLE cASE + copy & `.txt` download. |
| 14 | `remove-duplicate-lines` | Remove Duplicate Lines | Preserves first occurrence, optional trim/ignore-case, reports removed count. |
| 15 | `text-formatter` | Text Formatter | Trim whitespace, collapse extra spaces, remove empty lines, sort A–Z, reverse lines. |

## 4. QR & Generators (`js/logic/generators.js`)
| # | Tool ID | Name | Key Capabilities & Validations |
|---|---|---|---|
| 16 | `qr-code-generator` | QR Code Generator | URL, plain text, email, phone, Wi-Fi (escaped); live preview, PNG & SVG downloads via `qrcode`. |
| 17 | `password-generator` | Password Generator | Length 4–128, character class guarantees, strength/entropy meter, `crypto.getRandomValues()`, never stored. |
| 18 | `uuid-generator` | UUID/GUID Generator | Bulk RFC 4122 v4 UUIDs (1–100), uppercase/braces options, `.txt` download. |
| 19 | `random-number-generator` | Random Number Generator | Min/max validation, unbiased integers or fixed-precision decimals via Web Crypto APIs. |

## 5. Developer Tools (`js/logic/developer.js`)
| # | Tool ID | Name | Key Capabilities & Validations |
|---|---|---|---|
| 20 | `json-formatter` | JSON Formatter & Validator | Format (2 spaces), minify, validate with syntax error reporting, `.json` download. |
| 21 | `base64-encoder-decoder` | Base64 Encoder/Decoder | Full UTF-8 encode/decode via `TextEncoder`/`TextDecoder`, invalid Base64 error handling. |
| 22 | `url-encoder-decoder` | URL Encoder/Decoder | Safe `encodeURIComponent` / `decodeURIComponent` with malformed escape handling. |
| 23 | `timestamp-converter` | Timestamp Converter | Unix seconds/ms <-> UTC ISO 8601 & local date/time. |
| 24 | `regex-tester` | Regex Tester | Flags (`g`, `i`, `m`, `s`), safe DOM `<mark>` highlighting, nested-quantifier ReDoS warning, 50k-char cap. |

## 6. Travel & Conversion (`js/logic/conversion.js`)
| # | Tool ID | Name | Key Capabilities & Validations |
|---|---|---|---|
| 25 | `fuel-cost-calculator` | Fuel Cost Calculator | Distance, mileage, fuel price, optional round-trip × 2 calculation. |
| 26 | `distance-converter` | Distance Converter | Simultaneous km, miles, meters, feet, yards conversions. |
| 27 | `weight-converter` | Weight Converter | Simultaneous kg, grams, pounds, ounces conversions. |
| 28 | `temperature-converter` | Temperature Converter | Celsius, Fahrenheit, Kelvin with absolute-zero (`< -273.15 °C`) guard. |
| 29 | `length-converter` | Length Converter | Simultaneous mm, cm, m, km, inches, feet, yards, miles conversions. |

## 7. Productivity (`js/logic/productivity.js`)
| # | Tool ID | Name | Key Capabilities & Validations |
|---|---|---|---|
| 30 | `todo-list` | To-do List | Add, inline edit, toggle complete, delete, clear completed, local persistence, `.txt` export. |
| 31 | `pomodoro-timer` | Pomodoro Timer | Customizable Work/Short Break/Long Break intervals, Web Audio chime, persisted preferences. |
| 32 | `stopwatch` | Stopwatch | Millisecond precision, Start/Pause/Reset, Lap split tracking & copy. |
| 33 | `countdown-timer` | Countdown Timer | Hours/minutes/seconds input, Start/Pause/Reset, completion banner & audio chime. |
| 34 | `daily-notes` | Daily Notes | Create, edit, delete, instant local auto-save, `.txt` download, 2-step confirmed Clear All. |
