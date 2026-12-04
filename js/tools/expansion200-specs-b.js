import * as oed from '../logic/expansion200/office-email-design.js';
import * as fr from '../logic/expansion200/forms-and-research.js';

const ta = (name, label, defaultValue = '', mono = true) => ({ name, label, type: 'textarea', fullWidth: true, mono, defaultValue });
const tx = (name, label, defaultValue = '', fullWidth = false) => ({ name, label, type: 'text', defaultValue, fullWidth });
const nm = (name, label, defaultValue = '10') => ({ name, label, type: 'number', defaultValue });
const sel = (name, label, defaultValue, options) => ({ name, label, type: 'select', defaultValue, options });
const chk = (name, label, defaultValue = true) => ({ name, label, type: 'checkbox', defaultValue });

export const SPECS_B = {
  // Spreadsheet & Office (12)
  'csv-duplicate-row-remover': { run: oed.dedupeCsvRows, fields: [nm('keyColIndex', 'Key Column Index (-1 = entire row)', '0'), ta('csvText', 'CSV Data', 'email,name\nalex@x.com,Alex\nalex@x.com,Alex\nsam@x.com,Sam')] },
  'csv-column-reorganizer': { run: oed.reorganizeCsvColumns, fields: [tx('keepColumnsText', 'Keep Column Indices (e.g. 2, 0)', '2, 0'), ta('csvText', 'CSV Data', 'id,temp,name\n1,skip,Laptop\n2,skip,Monitor')] },
  'csv-group-pivot-aggregator': { run: oed.pivotGroupCsv, fields: [nm('groupCol', 'Group Column Index', '0'), nm('valueCol', 'Numeric Value Column Index', '1'), ta('csvText', 'CSV Data', 'Category,Spend\nCloud,120\nSoftware,45\nCloud,80')] },
  'mail-merge-text-renderer': { run: oed.renderMailMerge, fields: [tx('template', 'Message Template ({{column}})', 'Hi {{name}}, your invoice {{id}} is attached.', true), ta('csvText', 'CSV Rows', 'name,id\nAsha,INV-01\nRohan,INV-02')] },
  'spreadsheet-stats-summary': { run: oed.summarizeNumericColumn, fields: [ta('numbersText', 'Numbers (comma, space, or line separated)', '12, 18, 22, 25, 30, 44')] },
  'delimiter-sniffer-converter': { run: oed.autoNormalizeDelimiter, fields: [ta('rawText', 'Delimited Text (;, |, Tab, or ,)', 'Name;City;Score\nMeera;Pune;94\nKiran;Delhi;89')] },
  'fixed-width-to-csv': { run: oed.fixedWidthToCsv, fields: [tx('widthsCsv', 'Column Widths (comma-separated)', '6,10,5'), ta('rawText', 'Fixed-Width Rows', '1001  Alex      95   \n1002  Priya     88   ')] },
  'inventory-csv-validator': { run: oed.validateInventoryCsv, fields: [ta('csvText', 'Inventory CSV (sku,stock)', 'sku,stock\nSKU-01,25\nSKU-02,0')] },
  'attendance-sheet-csv-builder': { run: oed.buildAttendanceSheetCsv, fields: [nm('days', 'Number of Days (1-31)', '5'), ta('namesText', 'Names (1 per line)', 'Ananya\nVikram\nRohan')] },
  'expense-sheet-summarizer': { run: oed.summarizeExpenseCsv, fields: [ta('csvText', 'Expense CSV (date,category,amount)', 'date,category,amount\n2026-12-01,Travel,450\n2026-12-02,Meals,180\n2026-12-03,Travel,250')] },
  'vlookup-csv-matcher': { run: oed.vlookupMatchCsv, fields: [ta('primaryCsv', 'Primary Table CSV (first col = key)', 'id,item\n101,Pen\n102,Notebook'), ta('lookupCsv', 'Lookup Table CSV (first col = key)', 'id,price\n101,20\n102,80')] },
  'json-array-to-markdown-grid': { run: oed.jsonArrayToSpreadsheet, fields: [ta('jsonText', 'JSON Array', '[{"tool":"Merge PDF","free":true},{"tool":"Compress PDF","free":true}]')] },

  // Email & Communication (12)
  'email-signature-generator': { run: oed.buildEmailSignature, fields: [tx('fullName', 'Full Name', 'Ananya Krishnan'), tx('role', 'Role', 'Product Lead'), tx('company', 'Company', 'EverydayKit'), tx('email', 'Email', 'ananya@example.com'), tx('phone', 'Phone', '+91 98450 11223'), tx('website', 'Website', 'https://everydaykit.example')] },
  'email-header-spf-analyzer': { run: oed.analyzeEmailHeaders, fields: [ta('rawHeaders', 'Paste Raw Email Headers', 'Received: from mail.example.com\nAuthentication-Results: spf=pass dkim=pass dmarc=pass')] },
  'cold-outreach-template-builder': { run: oed.buildOutreachTemplate, fields: [tx('recipient', 'Recipient Name', 'Alex'), tx('company', 'Company', 'Acme Corp'), tx('valueProp', 'Value Proposition', 'We cut manual invoicing time by 50%.', true), tx('sender', 'Your Name', 'Santhosh')] },
  'mailto-link-builder': { run: oed.buildMailtoLink, fields: [tx('to', 'To Email', 'hello@example.com'), tx('cc', 'CC (optional)', ''), tx('subject', 'Subject', 'Quick question'), ta('body', 'Body Text', 'Hi team,\nFollowing up on our project.', false)] },
  'spam-trigger-word-checker': { run: oed.checkEmailSpamTriggers, fields: [ta('text', 'Email Subject + Draft Copy', 'Quick update on your scheduled consultation next Tuesday.', false)] },
  'newsletter-html-boilerplate': { run: oed.buildNewsletterCtaSnippet, fields: [tx('heading', 'Banner Heading', '200 New Free Utilities Live'), tx('ctaLabel', 'CTA Text', 'Explore EverydayKit'), tx('ctaUrl', 'CTA URL', 'https://everydaykit.example/')] },
  'outreach-reply-rate-calculator': { run: oed.calcEmailCampaignMetrics, fields: [nm('sent', 'Total Sent', '1000'), nm('delivered', 'Delivered', '980'), nm('opens', 'Unique Opens', '350'), nm('clicks', 'Unique Clicks', '70'), nm('replies', 'Replies', '18')] },
  'announcement-memo-generator': { run: oed.draftAnnouncementMemo, fields: [tx('headline', 'Headline', 'Updated PDF Workspace Live'), tx('effectiveDate', 'Effective Date', '2026-12-04'), tx('tldr', 'TL;DR', 'All PDF edits now run locally with zero uploads.', true), ta('details', 'Details', 'Visit Document Tools or PDF Tools in the top bar.', false)] },
  'plain-text-email-wrapper': { run: oed.wrapEmail72Chars, fields: [ta('text', 'Long Email Paragraphs', 'This paragraph contains long lines that will automatically wrap cleanly at 72 characters for classic RFC plain-text email compatibility across any client.')] },
  'slack-teams-status-formatter': { run: oed.formatStandupUpdate, fields: [tx('yesterday', 'Yesterday', 'Shipped PDF engine tests', true), tx('today', 'Today', 'Wire compact single-row search bar', true), tx('blockers', 'Blockers', 'None', true)] },
  'follow-up-schedule-planner': { run: oed.planFollowUpCadence, fields: [tx('startDate', 'Initial Outreach Date (YYYY-MM-DD)', '2026-12-04'), tx('offsets', 'Follow-Up Day Offsets', '2, 5, 10, 21')] },
  'unsubscribe-footer-compliance-helper': { run: oed.buildComplianceFooter, fields: [tx('companyName', 'Company Name', 'EverydayKit'), tx('address', 'Physical Address', 'Bengaluru, India'), tx('unsubscribeUrl', 'Preference / Unsubscribe URL', 'https://everydaykit.example/unsubscribe')] },

  // Design & Branding (12)
  'brand-color-scale-generator': { run: oed.generateBrandColorScale, fields: [tx('baseHex', 'Base Brand HEX (#RRGGBB)', '#8B72F8')] },
  'modular-type-scale-generator': { run: oed.buildFluidTypeScale, fields: [nm('minRoot', 'Min Body Size (px)', '15'), nm('maxRoot', 'Max Body Size (px)', '18'), nm('ratio', 'Type Scale Ratio (e.g. 1.25)', '1.25')] },
  'spacing-radius-token-builder': { run: oed.buildSpacingRadiusTokens, fields: [nm('baseUnit', 'Base Grid Increment (px)', '8'), nm('cardRadius', 'Card Radius (px)', '16')] },
  'css-border-shadow-builder': { run: oed.buildBorderShadowCss, fields: [tx('borderColor', 'Border Color', 'rgba(255,255,255,0.08)'), nm('radiusPx', 'Radius (px)', '16')] },
  'wcag-contrast-matrix-checker': { run: oed.checkWcagContrastMatrix, fields: [tx('fgHex', 'Foreground HEX', '#F5F5F7'), tx('bgHex', 'Background HEX', '#111318')] },
  'css-gradient-token-builder': { run: oed.buildCssGradient, fields: [nm('angle', 'Angle (degrees)', '135'), tx('colorA', 'Start Color', '#8B72F8'), tx('colorB', 'End Color', '#53D6C5')] },
  'golden-ratio-layout-calculator': { run: oed.calcGoldenRatioColumns, fields: [nm('totalWidth', 'Container Width (px)', '1200'), nm('gutter', 'Gutter (px)', '24')] },
  'svg-wave-divider-generator': { run: oed.buildSvgWaveDivider, fields: [tx('fillHex', 'Wave Fill HEX', '#242731'), nm('height', 'Height (px)', '80')] },
  'brand-voice-style-guide-builder': { run: oed.buildBrandStyleGuide, fields: [tx('brandName', 'Brand Name', 'EverydayKit'), tx('primaryHex', 'Primary Color HEX', '#8B72F8'), tx('headingFont', 'Heading Font', 'Plus Jakarta Sans'), tx('bodyFont', 'Body Font', 'Inter'), ta('voiceNote', 'Voice & Tone Principles', 'Clear, fast, privacy-first, and human-friendly.', false)] },
  'responsive-breakpoint-previewer': { run: oed.convertPxToRemBatch, fields: [tx('pxListText', 'Pixel Values (comma-separated)', '12, 14, 16, 20, 24, 32, 48', true), nm('rootPx', 'Root Font Size (px)', '16')] },
  'social-og-preview-card-builder': { run: oed.planSocialOgDimensions, fields: [nm('width', 'Card Width (px)', '1200'), nm('height', 'Card Height (px)', '630')] },
  'dark-light-theme-token-mapper': { run: oed.generateDarkLightTokenPair, fields: [tx('darkBg', 'Dark Page Bg', '#111318'), tx('darkSurface', 'Dark Card Surface', '#242731'), tx('lightBg', 'Light Page Bg', '#F7F8FA'), tx('lightSurface', 'Light Card Surface', '#FFFFFF')] },

  // Forms & Data Collection (12)
  'json-form-schema-designer': { run: fr.buildFormJsonSchema, fields: [tx('title', 'Form Title', 'Customer Onboarding'), ta('fieldsLines', 'Fields ("name:type:required", 1 per line)', 'fullName:text:required\nworkEmail:email:required\nteamSize:number')] },
  'feedback-survey-builder': { run: fr.buildSurveyOutline, fields: [tx('topic', 'Survey Topic', 'Workspace Experience'), tx('audience', 'Audience', 'Daily Tool Users'), ta('questionsText', 'Questions (1 per line)', 'How fast did the tool load?\nWhich utility do you use most?\nWhat should we add next?', false)] },
  'quiz-answer-key-grader': { run: fr.gradeQuizAnswers, fields: [tx('answerKey', 'Answer Key (comma-separated)', 'A, B, C, D', true), ta('submissionsText', 'Submissions ("Name: A, B, C, D")', 'Aarav: A, B, C, D\nDiya: A, C, C, D')] },
  'poll-response-tally-counter': { run: fr.tallyPollResponses, fields: [ta('votesText', 'Poll Votes (1 selection per line)', 'Midnight Aurora\nLight Mode\nMidnight Aurora\nMidnight Aurora')] },
  'nps-survey-score-analyzer': { run: fr.analyzeNpsScores, fields: [ta('scoresText', 'NPS Scores (0–10 separated by commas or spaces)', '10, 9, 9, 8, 10, 6, 9, 10')] },
  'likert-scale-summarizer': { run: fr.summarizeLikertScale, fields: [ta('ratingsText', '1–5 Likert Ratings', '5, 4, 5, 5, 3, 4, 5')] },
  'html-contact-form-generator': { run: fr.buildAccessibleHtmlForm, fields: [tx('formTitle', 'Form Heading', 'Send Feedback'), tx('actionUrl', 'Action Endpoint / #', '#'), chk('includeMessage', 'Include Message textarea', true)] },
  'event-rsvp-csv-cleaner': { run: fr.dedupeRsvpList, fields: [ta('csvText', 'RSVP CSV (Name, Email)', 'Name,Email\nAnanya,ananya@x.com\nAnanya K,ananya@x.com\nRohan,rohan@x.com')] },
  'consent-privacy-checkbox-builder': { run: fr.buildConsentNotice, fields: [tx('orgName', 'Organization', 'EverydayKit'), tx('purpose', 'Data Purpose', 'responding to your inquiry', true), nm('retentionDays', 'Retention (Days)', '30')] },
  'intake-checklist-validator': { run: fr.validateIntakeCsvCompleteness, fields: [nm('requiredCount', 'Minimum Non-Empty Columns per Row', '3'), ta('csvText', 'Submitted CSV', 'name,email,topic\nSam,sam@x.com,PDF\nAlex,,Tools')] },
  'workshop-registration-exporter': { run: fr.formatWorkshopBadgesCsv, fields: [ta('csvText', 'Registrations CSV (Full Name, Org)', 'Full Name,Org\nMeera Patel,Apex Studio\nVikram Nair,Vertex Systems')] },
  'anonymous-id-token-mapper': { run: fr.assignAnonymousStudyIds, fields: [tx('prefix', 'Study ID Prefix', 'PARTICIPANT'), ta('csvText', 'Participant List CSV', 'Email\nalice@uni.edu\nbob@uni.edu')] },

  // Education & Research (12)
  'bibtex-ris-citation-converter': { run: fr.convertBibtexCitation, fields: [sel('format', 'Target Format', 'apa', [{ value: 'apa', label: 'APA Reference' }, { value: 'ris', label: 'RIS Citation File' }]), ta('bibtexText', 'BibTeX Entry', '@article{doe2026,\n  author={Jane Doe},\n  year={2026},\n  title={Client-Side Web Utilities},\n  journal={Journal of Web Systems}\n}')] },
  'ab-sample-size-calculator': { run: fr.calcResearchSampleSize, fields: [nm('population', 'Population Size', '10000'), nm('zScore', 'Confidence Z-Score (1.96 = 95%)', '1.96'), nm('marginError', 'Margin of Error (e.g. 0.05 = 5%)', '0.05')] },
  'z-score-percentile-solver': { run: fr.solveZScoreDistribution, fields: [ta('numbersText', 'Dataset Values (comma/space separated)', '72, 78, 84, 90, 96')] },
  'cornell-notes-sheet-generator': { run: fr.buildCornellNotesSheet, fields: [tx('topic', 'Lecture / Chapter Topic', 'Web Cryptography API'), ta('cuesText', 'Cues & Questions', 'How does subtle.digest avoid main-thread blocking?', false), ta('notesText', 'Detailed Notes', 'crypto.subtle operates asynchronously over ArrayBuffer inputs.', false), ta('summary', 'One-Sentence Summary', 'Web Crypto provides FIPS-aligned hashing natively in browsers.', false)] },
  'flashcard-csv-anki-builder': { run: fr.buildFlashcardsCsv, fields: [ta('linesText', 'Cards ("Front :: Back", 1 per line)', 'HTTP 200 :: OK Success\nHTTP 404 :: Resource Not Found\nHTTP 401 :: Authentication Required')] },
  'cloze-fill-blank-generator': { run: fr.generateClozeWorksheet, fields: [ta('passageText', 'Passage (wrap target words in [brackets])', 'In browser security, [CSP] prevents inline scripts, while [crypto.getRandomValues] provides secure randomness.', false)] },
  'lab-report-structure-builder': { run: fr.buildLabReport, fields: [tx('title', 'Experiment Title', 'Acid-Base Titration'), ta('hypothesis', 'Hypothesis', 'NaOH neutralizes HCl stoichiometrically.', false), ta('materials', 'Materials', 'Burette, pipette, phenolphthalein indicator', false), ta('procedure', 'Procedure', '1. Measure 25mL HCl. 2. Titrate until pale pink endpoint.', false), ta('observation', 'Observations', 'Endpoint reached at 24.8 mL.', false), ta('conclusion', 'Conclusion', 'Molarity matched expected 0.1M.', false)] },
  'hypothesis-matrix-outliner': { run: fr.buildHypothesisMatrix, fields: [tx('iv', 'Independent Variable (IV)', 'Page Load Speed'), tx('dv', 'Dependent Variable (DV)', 'Completion Rate'), tx('controls', 'Controlled Variables', 'Device viewport, network throttling'), tx('nullHyp', 'Null Hypothesis (H0)', 'Load time does not affect completion.'), tx('altHyp', 'Alternative Hypothesis (H1)', 'Sub-1s load improves completion.')] },
  'source-credibility-craap-scorer': { run: fr.scoreSourceCraap, fields: [nm('currency', 'Currency (0-5)', '5'), nm('relevance', 'Relevance (0-5)', '5'), nm('authority', 'Authority (0-5)', '4'), nm('accuracy', 'Accuracy (0-5)', '5'), nm('purpose', 'Purpose/Objectivity (0-5)', '4')] },
  'peer-review-rubric-builder': { run: fr.buildPeerReviewRubric, fields: [tx('paperTitle', 'Paper / Project Title', 'Zero-Backend Utility Platforms'), nm('clarity', 'Clarity (1-5)', '5'), nm('methodology', 'Methodology (1-5)', '4'), nm('evidence', 'Evidence (1-5)', '5'), ta('comments', 'Constructive Comments', 'Strong empirical benchmarks across desktop & mobile.', false)] },
  'exam-question-shuffler': { run: fr.shuffleExamQuestions, fields: [ta('questionsText', 'Questions (1 per line)', '1. Explain HTTP caching headers.\n2. Compare CGST+SGST vs. IGST.\n3. What is Web Crypto SHA-256?')] },
  'literature-matrix-csv-builder': { run: fr.buildLiteratureMatrix, fields: [ta('entriesText', 'Studies ("Author (Year) | Method | Findings", 1 per line)', 'Smith (2024) | Field Study | Local tools cut latency 62%\nLee (2025) | Benchmark | Web Workers prevent frame drops')] }
};
