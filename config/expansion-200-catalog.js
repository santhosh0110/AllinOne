/**
 * EverydayKit 2.0 — 200 Additional Unique Tools across 15 Utility Groups
 * Brings catalogue target from 1,200 -> 1,400 unique registered tools.
 * Status starts as 'In Development' and is promoted to 'Tested' only after
 * engine, UI workspace, and unit tests pass for each group.
 */

const CREATED = '2026-12-04';
const UPDATED = '2026-12-04';

export const EXPANSION_15_GROUPS = Object.freeze([
  { id: 'doc-writing', sectorId: 'communication-writing', name: 'Documentation & Writing', icon: 'FileText', filterGroup: 'Documentation' },
  { id: 'pdf-tools', sectorId: 'small-business-retail', name: 'PDF Tools', icon: 'FileSpreadsheet', filterGroup: 'PDF' },
  { id: 'file-conversion', sectorId: 'conversion', name: 'File Conversion', icon: 'ArrowLeftRight', filterGroup: 'File Conversion' },
  { id: 'image-tools', sectorId: 'design-color', name: 'Image Tools', icon: 'Image', filterGroup: 'Images' },
  { id: 'audio-video', sectorId: 'media-audio-video', name: 'Audio & Video', icon: 'Film', filterGroup: 'Audio & Video' },
  { id: 'text-content', sectorId: 'text', name: 'Text & Content', icon: 'Type', filterGroup: 'Text' },
  { id: 'developer-data', sectorId: 'developer', name: 'Developer & Data', icon: 'Code2', filterGroup: 'Developer' },
  { id: 'spreadsheet-office', sectorId: 'office-productivity', name: 'Spreadsheet & Office', icon: 'Table', filterGroup: 'Spreadsheet' },
  { id: 'email-communication', sectorId: 'communication-writing', name: 'Email & Communication', icon: 'Mail', filterGroup: 'Email' },
  { id: 'business-documentation', sectorId: 'small-business-retail', name: 'Business Documentation', icon: 'Briefcase', filterGroup: 'Business' },
  { id: 'file-management', sectorId: 'digital-technology', name: 'File Management', icon: 'FolderOpen', filterGroup: 'File Management' },
  { id: 'web-internet', sectorId: 'marketing-seo', name: 'Web & Internet', icon: 'Globe', filterGroup: 'Web' },
  { id: 'design-branding', sectorId: 'design-color', name: 'Design & Branding', icon: 'Palette', filterGroup: 'Design' },
  { id: 'forms-collection', sectorId: 'data-analytics', name: 'Forms & Data Collection', icon: 'ClipboardCheck', filterGroup: 'Forms' },
  { id: 'education-research', sectorId: 'education', name: 'Education & Research', icon: 'FlaskConical', filterGroup: 'Education' }
]);

const GROUP_MAP = new Map(EXPANSION_15_GROUPS.map((g) => [g.id, g]));

// [id, name, subcategoryId, description, tags, icon, inputFormats, outputFormats, requiresUpload, supportsDownload, engine]
const RAW_200 = [
  // 1. Documentation & Writing (14)
  ['resume-builder', 'Resume Builder', 'doc-writing', 'Build clean ATS-friendly resumes with experience rows, preview & PDF export.', ['resume', 'cv', 'career', 'pdf'], 'FileCheck', ['Text'], ['PDF', 'JSON', 'Text'], false, true, 'doc'],
  ['cover-letter-generator', 'Cover Letter Generator', 'doc-writing', 'Draft tailored job application cover letters dynamically with live preview.', ['cover letter', 'job', 'application'], 'FileText', ['Text'], ['PDF', 'JSON', 'Text'], false, true, 'doc'],
  ['technical-documentation-builder', 'Technical Documentation Builder', 'doc-writing', 'Structure architecture overviews, setup commands & API specs into clean docs.', ['tech docs', 'spec', 'manual'], 'FileCode', ['Markdown', 'Text'], ['PDF', 'Markdown', 'JSON'], false, true, 'doc'],
  ['sop-generator', 'SOP Generator', 'doc-writing', 'Create repeatable Standard Operating Procedures with step tables & approvals.', ['sop', 'process', 'operations'], 'ClipboardList', ['Text'], ['PDF', 'JSON', 'Text'], false, true, 'doc'],
  ['policy-generator', 'Company Policy Generator', 'doc-writing', 'Generate structured workplace, security & acceptable-use policy documents.', ['policy', 'governance', 'compliance'], 'ShieldCheck', ['Text'], ['PDF', 'JSON', 'Text'], false, true, 'doc'],
  ['meeting-minutes-creator', 'Meeting Minutes Creator', 'doc-writing', 'Capture attendees, agenda items, decisions & action owners into formatted minutes.', ['minutes', 'mom', 'meeting', 'action items'], 'Users', ['Text'], ['PDF', 'JSON', 'Text'], false, true, 'doc'],
  ['readme-markdown-builder', 'README Markdown Builder', 'doc-writing', 'Generate clean project README.md files with badges, install steps & license.', ['readme', 'github', 'markdown'], 'FileCode', ['Text'], ['Markdown'], false, true, 'textdev'],
  ['changelog-release-builder', 'Changelog & Release Notes Builder', 'doc-writing', 'Format Keep-a-Changelog Added/Changed/Fixed release entries rapidly.', ['changelog', 'semver', 'release'], 'Layers', ['Text'], ['Markdown'], false, true, 'textdev'],
  ['api-endpoint-doc-generator', 'API Endpoint Doc Builder', 'doc-writing', 'Generate Markdown API docs with request params, sample JSON & status codes.', ['api', 'endpoint', 'swagger'], 'Code2', ['JSON', 'Text'], ['Markdown'], false, true, 'textdev'],
  ['adr-architecture-note-builder', 'Architecture Decision Record Builder', 'doc-writing', 'Draft structured Context/Decision/Consequences ADR records in Markdown.', ['adr', 'architecture', 'decision'], 'FileText', ['Text'], ['Markdown'], false, true, 'textdev'],
  ['press-release-formatter', 'Press Release Formatter', 'doc-writing', 'Format headline, dateline, boilerplate & media contact into AP press releases.', ['press release', 'pr', 'media'], 'MessageSquare', ['Text'], ['Text', 'Markdown'], false, true, 'textdev'],
  ['glossary-term-builder', 'Documentation Glossary Builder', 'doc-writing', 'Sort and format alphabetical product terminology glossaries in Markdown/HTML.', ['glossary', 'terms', 'docs'], 'BookOpen', ['Text'], ['Markdown', 'HTML'], false, true, 'textdev'],
  ['onboarding-handbook-outliner', 'Team Handbook Section Builder', 'doc-writing', 'Create clean employee onboarding welcome guides and checklist sections.', ['onboarding', 'handbook', 'hr'], 'CheckSquare', ['Text'], ['Markdown'], false, true, 'textdev'],
  ['knowledge-base-article-builder', 'Knowledge Base Article Builder', 'doc-writing', 'Structure help-center guides with prerequisites, numbered steps & callouts.', ['help center', 'kb', 'knowledge base'], 'BookOpen', ['Text'], ['Markdown', 'HTML'], false, true, 'textdev'],
  ['bug-report-markdown-generator', 'Issue & Bug Report Formatter', 'doc-writing', 'Build reproducible bug report templates with steps, expected & environment.', ['bug report', 'qa', 'issue'], 'AlertCircle', ['Text'], ['Markdown'], false, true, 'textdev'],

  // 2. PDF Tools (13)
  ['merge-pdf', 'Merge PDFs', 'pdf-tools', 'Combine multiple PDF documents in custom order locally with page count verification.', ['pdf', 'merge', 'combine'], 'Merge', ['PDF'], ['PDF'], true, true, 'pdf'],
  ['split-pdf', 'Split PDFs', 'pdf-tools', 'Split a PDF by page range or burst every page into a downloadable ZIP.', ['pdf', 'split', 'burst'], 'Split', ['PDF'], ['PDF', 'ZIP'], true, true, 'pdf'],
  ['compress-pdf', 'Compress PDF', 'pdf-tools', 'Optimize PDF object streams and strip redundant structures locally in browser.', ['pdf', 'compress', 'optimize'], 'Minimize2', ['PDF'], ['PDF'], true, true, 'pdf'],
  ['rotate-pdf-pages', 'Rotate PDF Pages', 'pdf-tools', 'Rotate all or specific PDF pages by 90°, 180°, or 270° with integrity check.', ['pdf', 'rotate', 'orientation'], 'RotateCw', ['PDF'], ['PDF'], true, true, 'pdf'],
  ['reorder-pdf-pages', 'Reorder PDF Pages', 'pdf-tools', 'Rearrange page sequence using custom index lists locally in browser.', ['pdf', 'reorder', 'pages'], 'ArrowUpDown', ['PDF'], ['PDF'], true, true, 'pdf'],
  ['extract-pdf-pages', 'Extract PDF Pages', 'pdf-tools', 'Extract selected page numbers or ranges into a standalone clean PDF file.', ['pdf', 'extract', 'pages'], 'Scissors', ['PDF'], ['PDF'], true, true, 'pdf'],
  ['watermark-pdf', 'Add PDF Watermark', 'pdf-tools', 'Stamp diagonal text watermarks across PDF pages with custom opacity and size.', ['pdf', 'watermark', 'stamp'], 'Stamp', ['PDF'], ['PDF'], true, true, 'pdf'],
  ['page-numbers-pdf', 'Add PDF Page Numbers', 'pdf-tools', 'Add formatted Page X of Y numbering to PDF footers safely.', ['pdf', 'pagination', 'numbers'], 'Hash', ['PDF'], ['PDF'], true, true, 'pdf'],
  ['fill-pdf-forms', 'Fill PDF Forms', 'pdf-tools', 'Detect interactive AcroForm fields in uploaded PDFs, edit values & save.', ['pdf', 'forms', 'acroform'], 'Edit3', ['PDF'], ['PDF'], true, true, 'pdf'],
  ['protect-pdf-metadata', 'Inspect & Protect PDF', 'pdf-tools', 'Inspect encryption status, strip author metadata, or apply viewer flags safely.', ['pdf', 'protect', 'metadata', 'privacy'], 'Lock', ['PDF'], ['PDF', 'JSON'], true, true, 'pdf'],
  ['extract-pdf-text', 'Extract PDF Text', 'pdf-tools', 'Extract readable page-by-page plain text and word counts from local PDFs.', ['pdf', 'text', 'ocr', 'extract'], 'FileText', ['PDF'], ['Text', 'JSON'], true, true, 'pdf'],
  ['pdf-to-images', 'PDF to Images', 'pdf-tools', 'Render PDF pages at custom DPI scale into crisp downloadable PNG/JPG images.', ['pdf', 'png', 'jpg', 'render'], 'FileImage', ['PDF'], ['PNG', 'JPG', 'ZIP'], true, true, 'pdf'],
  ['images-to-pdf', 'Images to PDF', 'pdf-tools', 'Convert PNG and JPG images into a formatted multi-page A4 or Fit PDF.', ['images', 'pdf', 'jpg to pdf', 'png to pdf'], 'FileUp', ['PNG', 'JPG'], ['PDF'], true, true, 'pdf'],
  ['crop-pdf-pages', 'Crop & Margin PDF Pages', 'pdf-tools', 'Trim page crop-boxes cleanly by custom margins across PDF pages offline.', ['pdf', 'crop', 'margins'], 'Crop', ['PDF'], ['PDF'], true, true, 'pdf'],

  // 3. File Conversion (14)
  ['json-to-csv-converter', 'JSON File to CSV Converter', 'file-conversion', 'Upload JSON arrays or paste records and export clean RFC-4180 CSV files.', ['json', 'csv', 'file converter'], 'FileSpreadsheet', ['JSON'], ['CSV'], true, true, 'file'],
  ['yaml-to-json-file-converter', 'YAML to JSON Converter', 'file-conversion', 'Convert YAML config files to formatted JSON or back cleanly in a Worker.', ['yaml', 'json', 'yml'], 'FileCode', ['YAML', 'JSON'], ['JSON', 'YAML'], true, true, 'file'],
  ['xml-to-json-converter', 'XML to JSON Converter', 'file-conversion', 'Parse valid XML files into structured JSON trees and download cleanly.', ['xml', 'json', 'convert'], 'Code2', ['XML'], ['JSON'], true, true, 'file'],
  ['json-to-xml-converter', 'JSON to XML Converter', 'file-conversion', 'Serialize JSON objects and arrays into well-formed indented XML.', ['json', 'xml', 'serialize'], 'Code2', ['JSON'], ['XML'], true, true, 'file'],
  ['tsv-csv-converter', 'TSV to CSV Converter', 'file-conversion', 'Convert tab-delimited TSV spreadsheets cleanly to quoted CSV or vice versa.', ['tsv', 'csv', 'tab'], 'Table', ['TSV', 'CSV'], ['CSV', 'TSV'], true, true, 'file'],
  ['markdown-to-html-converter', 'Markdown to HTML File Converter', 'file-conversion', 'Convert .md documents cleanly to sanitized standalone HTML documents.', ['markdown', 'html', 'export'], 'FileText', ['Markdown'], ['HTML'], true, true, 'file'],
  ['html-to-markdown-converter', 'HTML to Markdown Converter', 'file-conversion', 'Convert safe HTML headings, lists, links & code blocks back to Markdown.', ['html', 'markdown', 'clean'], 'FileText', ['HTML'], ['Markdown'], true, true, 'file'],
  ['jsonl-ndjson-converter', 'JSONL / NDJSON Converter', 'file-conversion', 'Convert newline-delimited NDJSON logs to standard JSON arrays and CSV.', ['jsonl', 'ndjson', 'logs'], 'Database', ['JSONL', 'JSON'], ['JSON', 'CSV'], true, true, 'file'],
  ['sql-insert-converter', 'CSV / JSON to SQL INSERT Converter', 'file-conversion', 'Generate parameterized INSERT INTO SQL scripts from uploaded CSV or JSON.', ['sql', 'csv', 'database'], 'Database', ['CSV', 'JSON'], ['SQL'], true, true, 'file'],
  ['ics-calendar-event-converter', 'ICS Calendar Event Builder', 'file-conversion', 'Create standard .ics iCalendar event files ready for any calendar app.', ['ics', 'calendar', 'invite'], 'Calendar', ['Text'], ['ICS'], false, true, 'file'],
  ['vcf-vcard-contact-converter', 'vCard (.vcf) Contact Generator', 'file-conversion', 'Convert contact fields or CSV rows into downloadable .vcf vCard files.', ['vcf', 'vcard', 'contact'], 'Users', ['Text', 'CSV'], ['VCF'], false, true, 'file'],
  ['zip-archive-creator', 'Multi-File ZIP Packager', 'file-conversion', 'Compress multiple local files into a single standard .zip archive offline.', ['zip', 'archive', 'compress'], 'Package', ['Any'], ['ZIP'], true, true, 'file'],
  ['zip-archive-extractor', 'ZIP Archive Extractor', 'file-conversion', 'Inspect contents of local .zip archives and download individual entries safely.', ['zip', 'unzip', 'extract'], 'FolderOpen', ['ZIP'], ['Any'], true, true, 'file'],
  ['base64-file-data-uri-converter', 'File to Base64 Data URI', 'file-conversion', 'Encode local files into Data URIs or decode Base64 strings back to blobs.', ['base64', 'data uri', 'binary'], 'Binary', ['Any'], ['Text', 'Any'], true, true, 'file'],

  // 4. Image Tools (14)
  ['image-resizer', 'Image Resizer', 'image-tools', 'Resize PNG, JPG, or WebP images with aspect-lock presets and instant preview.', ['image', 'resize', 'dimensions'], 'Maximize2', ['PNG', 'JPG', 'WebP'], ['PNG', 'JPG', 'WebP'], true, true, 'image'],
  ['image-cropper', 'Image Cropper', 'image-tools', 'Crop images cleanly to custom pixel coordinates or 1:1 / 16:9 / 4:3 ratios.', ['image', 'crop', 'aspect ratio'], 'Crop', ['PNG', 'JPG', 'WebP'], ['PNG', 'JPG', 'WebP'], true, true, 'image'],
  ['image-compressor', 'Image Compressor', 'image-tools', 'Reduce JPEG/WebP file sizes offline with live quality slider and byte savings.', ['image', 'compress', 'optimize'], 'Minimize2', ['PNG', 'JPG', 'WebP'], ['JPG', 'WebP'], true, true, 'image'],
  ['image-format-converter', 'Image Format Converter', 'image-tools', 'Convert images cleanly between PNG, JPEG, WebP & BMP using Canvas.', ['png to jpg', 'webp', 'convert'], 'ArrowLeftRight', ['PNG', 'JPG', 'WebP', 'BMP'], ['PNG', 'JPG', 'WebP'], true, true, 'image'],
  ['image-rotate-flip', 'Image Rotate & Flip', 'image-tools', 'Rotate images by any angle and mirror horizontally or vertically in browser.', ['rotate', 'flip', 'mirror'], 'FlipHorizontal', ['PNG', 'JPG', 'WebP'], ['PNG', 'JPG', 'WebP'], true, true, 'image'],
  ['image-watermark-tool', 'Image Watermark Tool', 'image-tools', 'Overlay text watermarks with custom opacity, position & font size before export.', ['watermark', 'copyright', 'image'], 'Stamp', ['PNG', 'JPG', 'WebP'], ['PNG', 'JPG', 'WebP'], true, true, 'image'],
  ['image-background-remover', 'Solid Background Remover', 'image-tools', 'Remove solid/chroma backdrop colors cleanly via pixel color tolerance mask.', ['background removal', 'transparent', 'png'], 'Eraser', ['PNG', 'JPG', 'WebP'], ['PNG'], true, true, 'image'],
  ['image-metadata-viewer', 'Image Metadata & EXIF Viewer', 'image-tools', 'Inspect dimensions, MIME, JPEG EXIF/SOF markers & strip metadata safely.', ['exif', 'metadata', 'privacy'], 'Eye', ['PNG', 'JPG', 'WebP'], ['JSON', 'PNG', 'JPG'], true, true, 'image'],
  ['social-media-image-resizer', 'Social Media Image Resizer', 'image-tools', 'Resize photos to Instagram, LinkedIn, X/Twitter, and YouTube cover dimensions.', ['social media', 'banner', 'cover'], 'Smartphone', ['PNG', 'JPG', 'WebP'], ['PNG', 'JPG'], true, true, 'image'],
  ['passport-photo-resizer', 'Passport Photo Resizer', 'image-tools', 'Crop and scale headshots to 2×2 inch (US) or 35×45mm (India/EU) print sheets.', ['passport', 'id photo', 'visa'], 'UserCheck', ['PNG', 'JPG', 'WebP'], ['JPG', 'PNG'], true, true, 'image'],
  ['image-filters-studio', 'Image Filter & Effects Lab', 'image-tools', 'Apply brightness, contrast, saturation, grayscale, sepia & blur adjustments.', ['filters', 'grayscale', 'blur'], 'Aperture', ['PNG', 'JPG', 'WebP'], ['PNG', 'JPG'], true, true, 'image'],
  ['svg-sanitizer-previewer', 'SVG Optimizer & PNG Exporter', 'image-tools', 'Clean SVG markup, strip unsafe scripts, and export high-DPI PNG rasters.', ['svg', 'png', 'optimize'], 'Sparkles', ['SVG'], ['SVG', 'PNG'], true, true, 'image'],
  ['favicon-app-icon-generator', 'Favicon & App Icon Packager', 'image-tools', 'Generate 16px–512px icon PNGs + webmanifest snippet from a logo image.', ['favicon', 'app icon', 'pwa'], 'Image', ['PNG', 'SVG', 'JPG'], ['PNG', 'ZIP'], true, true, 'image'],
  ['image-color-palette-extractor', 'Image Dominant Color Extractor', 'image-tools', 'Sample an uploaded image locally to extract its dominant HEX & RGB palette.', ['palette', 'eyedropper', 'colors'], 'Droplet', ['PNG', 'JPG', 'WebP'], ['JSON', 'Text'], true, false, 'image'],

  // 5. Audio & Video (12)
  ['audio-trimmer-cutter', 'Audio Trimmer & Clipper', 'audio-video', 'Trim WAV/MP3/OGG start and end markers via Web Audio API and export WAV.', ['audio', 'trim', 'cut', 'wav'], 'Scissors', ['WAV', 'MP3', 'OGG'], ['WAV'], true, true, 'media'],
  ['audio-wav-recorder', 'Voice & Audio Recorder', 'audio-video', 'Record microphone audio locally and download uncompressed WAV PCM files.', ['recorder', 'microphone', 'wav'], 'Mic', ['Microphone'], ['WAV', 'WebM'], false, true, 'media'],
  ['audio-gain-normalizer', 'Audio Volume & Fade Editor', 'audio-video', 'Boost gain and apply smooth fade-in/fade-out envelopes locally into WAV.', ['volume', 'normalize', 'fade'], 'Volume2', ['WAV', 'MP3', 'OGG'], ['WAV'], true, true, 'media'],
  ['audio-speed-pitch-controller', 'Audio Speed & Playback Tester', 'audio-video', 'Adjust audio playback speed cleanly from 0.5× to 2.5× without uploading.', ['speed', 'podcast', 'player'], 'Play', ['WAV', 'MP3', 'OGG'], ['Audio'], true, false, 'media'],
  ['audio-waveform-snapshot', 'Audio Waveform PNG Generator', 'audio-video', 'Render customizable amplitude waveforms from local audio into shareable PNGs.', ['waveform', 'visualizer', 'png'], 'Activity', ['WAV', 'MP3', 'OGG'], ['PNG'], true, true, 'media'],
  ['video-frame-grabber', 'Video Frame Thumbnail Grabber', 'audio-video', 'Scrub any local MP4/WebM video and capture crisp full-resolution PNG stills.', ['video', 'thumbnail', 'frame'], 'Video', ['MP4', 'WebM'], ['PNG', 'JPG'], true, true, 'media'],
  ['video-aspect-bitrate-inspector', 'Video Metadata & Dimension Checker', 'audio-video', 'Inspect local video duration, resolution, aspect ratio & estimated bitrate.', ['video', 'metadata', 'resolution'], 'Film', ['MP4', 'WebM', 'MOV'], ['JSON'], true, false, 'media'],
  ['srt-vtt-subtitle-converter', 'SRT ↔ WebVTT Subtitle Converter', 'audio-video', 'Convert SubRip (.srt) and WebVTT (.vtt) captions back and forth cleanly.', ['srt', 'vtt', 'subtitles'], 'MessageSquare', ['SRT', 'VTT'], ['VTT', 'SRT'], true, true, 'textdev'],
  ['subtitle-timestamp-shifter', 'Subtitle Timestamp Offset Shifter', 'audio-video', 'Shift all SRT/VTT cue timestamps forward or backward by exact milliseconds.', ['subtitles', 'sync', 'offset'], 'Clock', ['SRT', 'VTT'], ['SRT', 'VTT'], true, true, 'textdev'],
  ['text-to-speech-studio', 'Browser Text-to-Speech Reader', 'audio-video', 'Preview written scripts aloud using native OS speech voices at custom rate.', ['tts', 'voice', 'speech'], 'Volume2', ['Text'], ['Audio'], false, false, 'media'],
  ['bpm-metronome-tap', 'BPM Metronome & Tap Tempo', 'audio-video', 'Precision Web Audio metronome click with live tap-tempo BPM detection.', ['bpm', 'metronome', 'tempo'], 'Music', ['Text'], ['Audio'], false, false, 'media'],
  ['tone-frequency-generator', 'Sine & Test Tone Generator', 'audio-video', 'Generate calibrated sine/square/triangle test frequencies (20Hz–20kHz).', ['frequency', 'hz', 'tone'], 'Volume2', ['Text'], ['Audio'], false, false, 'media'],

  // 6. Text & Content (14)
  ['text-diff-comparator', 'Text Diff & Line Comparator', 'text-content', 'Compare original vs. modified text blocks side by side highlighting changes.', ['diff', 'compare', 'merge'], 'FileDiff', ['Text'], ['Text'], false, true, 'textdev'],
  ['word-frequency-counter', 'Word Frequency & N-Gram Counter', 'text-content', 'Rank top repeated single words and 2-word phrases in any document.', ['word frequency', 'ngram', 'text'], 'BarChart2', ['Text'], ['Text', 'CSV'], false, true, 'textdev'],
  ['line-sorter-natural', 'Alphabetical & Numeric Line Sorter', 'text-content', 'Sort lines A–Z, Z–A, numerically, by character length, or randomly shuffle.', ['sort lines', 'list', 'alphabetical'], 'ArrowUpDown', ['Text'], ['Text'], false, true, 'textdev'],
  ['line-prefix-suffix-wrapper', 'Line Prefix, Suffix & Quoter', 'text-content', 'Wrap every line with quotes, SQL bullets, Markdown checkboxes, or tags.', ['prefix', 'suffix', 'wrap lines'], 'Edit3', ['Text'], ['Text'], false, true, 'textdev'],
  ['smart-quotes-cleaner', 'Smart Quotes & Whitespace Cleaner', 'text-content', 'Normalize curly quotes, em-dashes, non-breaking spaces & trailing tabs.', ['quotes', 'cleanup', 'typography'], 'Eraser', ['Text'], ['Text'], false, true, 'textdev'],
  ['invisible-char-detector', 'Zero-Width & Hidden Char Inspector', 'text-content', 'Detect and strip hidden zero-width joiners, BOMs & control characters.', ['unicode', 'zero width', 'hidden'], 'Eye', ['Text'], ['Text', 'JSON'], false, true, 'textdev'],
  ['ascii-markdown-table-formatter', 'Markdown & ASCII Table Generator', 'text-content', 'Format delimited text or pasted grid rows into aligned Markdown/ASCII tables.', ['table', 'markdown', 'ascii'], 'Table', ['Text', 'CSV'], ['Markdown', 'Text'], false, true, 'textdev'],
  ['markdown-live-preview', 'Markdown Live Previewer', 'text-content', 'Write Markdown on the left and inspect live sanitized HTML preview + export.', ['markdown', 'preview', 'editor'], 'FileText', ['Markdown'], ['HTML', 'Markdown'], false, true, 'textdev'],
  ['html-entity-escaper', 'HTML Stripper & Entity Escaper', 'text-content', 'Escape `<>&"` entities safely or strip HTML tags into clean plain text.', ['html', 'entities', 'escape'], 'Code2', ['HTML', 'Text'], ['Text', 'HTML'], false, true, 'textdev'],
  ['unicode-codepoint-inspector', 'Unicode Codepoint & UTF-8 Inspector', 'text-content', 'Inspect UTF-16 code units, Unicode U+XXXX points & UTF-8 byte lengths.', ['unicode', 'utf8', 'codepoints'], 'Binary', ['Text'], ['JSON', 'Text'], false, false, 'textdev'],
  ['random-list-picker', 'Random List Picker & Team Shuffler', 'text-content', 'Shuffle lists randomly or draw N fair winners without repeats using Web Crypto.', ['shuffle', 'random picker', 'draw'], 'Shuffle', ['Text'], ['Text'], false, false, 'textdev'],
  ['regex-bulk-extractor', 'Bulk Pattern & Email/URL Extractor', 'text-content', 'Extract emails, URLs, IPv4s, hashtags, or numbers cleanly from raw text.', ['extract', 'regex', 'emails', 'urls'], 'Filter', ['Text'], ['Text', 'CSV'], false, true, 'textdev'],
  ['text-obfuscator-rot13', 'ROT13 & Caesar Cipher Transformer', 'text-content', 'Encode or decode educational ROT13 and custom-shift Caesar cipher strings.', ['rot13', 'caesar', 'cipher'], 'Lock', ['Text'], ['Text'], false, false, 'textdev'],
  ['number-to-words-converter', 'Numbers to Words Converter', 'text-content', 'Spell out large numbers in English (Million/Billion) and Indian (Lakh/Crore).', ['number to words', 'spelling', 'cheque'], 'Hash', ['Text'], ['Text'], false, false, 'textdev'],

  // 7. Developer & Data (15)
  ['sql-query-formatter', 'SQL Query Formatter & Beautifier', 'developer-data', 'Format dense SQL SELECT/JOIN/WHERE queries or minify to single lines.', ['sql', 'formatter', 'database'], 'Database', ['SQL'], ['SQL'], false, true, 'textdev'],
  ['xml-formatter-validator', 'XML Formatter & Validator', 'developer-data', 'Validate XML structure, report parse errors, and pretty-print or minify.', ['xml', 'validator', 'beautify'], 'Code2', ['XML'], ['XML'], false, true, 'textdev'],
  ['yaml-formatter-validator', 'YAML Validator & Formatter', 'developer-data', 'Lint YAML syntax locally with line error reporting and clean re-indentation.', ['yaml', 'lint', 'config'], 'FileCode', ['YAML'], ['YAML', 'JSON'], false, true, 'textdev'],
  ['json-diff-inspector', 'JSON Key & Value Diff Checker', 'developer-data', 'Compare two JSON payloads structurally to highlight added, changed & removed keys.', ['json diff', 'compare', 'api'], 'FileDiff', ['JSON'], ['JSON', 'Text'], false, true, 'textdev'],
  ['json-path-query-tester', 'JSON Flatten & Path Inspector', 'developer-data', 'Flatten nested JSON objects into dot-notation paths for quick key lookup.', ['json path', 'flatten', 'dot notation'], 'Braces', ['JSON'], ['JSON', 'CSV'], false, true, 'textdev'],
  ['query-string-url-parser', 'URL Query String Parser & Builder', 'developer-data', 'Parse complex URL query parameters into editable key/value rows and rebuild.', ['query string', 'url', 'params'], 'Link2', ['Text'], ['JSON', 'Text'], false, false, 'textdev'],
  ['env-toml-config-converter', '.env to JSON Config Converter', 'developer-data', 'Convert dotenv key=value files cleanly to JSON maps and redact secrets.', ['env', 'dotenv', 'config'], 'Terminal', ['Text'], ['JSON', 'Text'], false, true, 'textdev'],
  ['http-status-code-reference', 'HTTP Status & CORS Header Builder', 'developer-data', 'Look up HTTP status codes and build safe Access-Control-* response headers.', ['http', 'cors', 'headers'], 'Server', ['Text'], ['Text', 'JSON'], false, false, 'textdev'],
  ['nginx-htaccess-redirect-builder', 'Redirect Rule Builder (.htaccess/Netlify)', 'developer-data', 'Generate 301/302 redirect rules for Netlify `_redirects` and Apache `.htaccess`.', ['redirects', 'htaccess', 'netlify'], 'ArrowRight', ['Text'], ['Text'], false, true, 'textdev'],
  ['robots-txt-generator', 'robots.txt Policy Generator', 'developer-data', 'Generate clean `robots.txt` rules for bots, disallowed paths & sitemaps.', ['robots.txt', 'seo', 'crawler'], 'ShieldCheck', ['Text'], ['Text'], false, true, 'textdev'],
  ['xml-sitemap-generator', 'XML Sitemap Generator', 'developer-data', 'Convert a list of URLs into valid `sitemap.xml` with changefreq & priority.', ['sitemap', 'xml', 'seo'], 'Globe', ['Text'], ['XML'], false, true, 'textdev'],
  ['json-schema-sample-generator', 'TypeScript Interface from JSON Builder', 'developer-data', 'Infer clean TypeScript interfaces cleanly from sample JSON API payloads.', ['typescript', 'json', 'interface'], 'FileCode', ['JSON'], ['Text'], false, true, 'textdev'],
  ['ulid-nanoid-batch-generator', 'NanoID & Sortable ID Generator', 'developer-data', 'Generate collision-resistant URL-safe IDs using `crypto.getRandomValues()`.', ['nanoid', 'id generator', 'crypto'], 'Key', ['Text'], ['Text'], false, true, 'textdev'],
  ['semver-version-comparator', 'SemVer Version Comparator', 'developer-data', 'Compare semantic versions (major.minor.patch-pre) and increment tags.', ['semver', 'versioning', 'release'], 'GitBranch', ['Text'], ['Text'], false, false, 'textdev'],
  ['number-base-radix-converter', 'Binary / Octal / Dec / Hex Converter', 'developer-data', 'Convert integers accurately across Base-2, Base-8, Base-10, and Base-16.', ['binary', 'hex', 'radix'], 'Binary', ['Text'], ['Text'], false, false, 'textdev'],

  // 8. Spreadsheet & Office (14)
  ['csv-column-filter-sorter', 'CSV Viewer, Filter & Sorter', 'spreadsheet-office', 'Load CSV sheets locally, filter rows, sort columns & export cleaned CSV.', ['csv', 'viewer', 'filter', 'table'], 'Table', ['CSV'], ['CSV', 'JSON'], true, true, 'file'],
  ['csv-duplicate-row-remover', 'CSV Duplicate Row Remover', 'spreadsheet-office', 'Deduplicate spreadsheet rows across all columns or a selected key column.', ['csv', 'dedupe', 'rows'], 'Filter', ['CSV'], ['CSV'], true, true, 'textdev'],
  ['csv-merger-combiner', 'Multi-CSV File Combiner', 'spreadsheet-office', 'Merge multiple identically structured CSV files cleanly into one master sheet.', ['csv', 'merge', 'combine'], 'Merge', ['CSV'], ['CSV'], true, true, 'file'],
  ['csv-column-reorganizer', 'CSV Column Picker & Reorderer', 'spreadsheet-office', 'Drop unwanted CSV columns, rename headers, and export only needed fields.', ['csv', 'columns', 'trim'], 'SlidersHorizontal', ['CSV'], ['CSV'], true, true, 'textdev'],
  ['csv-group-pivot-aggregator', 'CSV Group-By & Sum Aggregator', 'spreadsheet-office', 'Group CSV rows by a category column to compute count, sum & average.', ['pivot', 'aggregate', 'csv', 'sum'], 'BarChart3', ['CSV'], ['CSV', 'JSON'], true, true, 'textdev'],
  ['mail-merge-text-renderer', 'CSV Mail-Merge Template Renderer', 'spreadsheet-office', 'Merge CSV rows with `{{variable}}` templates to generate batch outputs.', ['mail merge', 'csv', 'template'], 'Layers', ['CSV', 'Text'], ['Text'], false, true, 'textdev'],
  ['spreadsheet-stats-summary', 'Spreadsheet Numeric Column Profiler', 'spreadsheet-office', 'Compute min, max, sum, mean, median & missing count from pasted column numbers.', ['stats', 'spreadsheet', 'median'], 'BarChart2', ['Text', 'CSV'], ['JSON', 'Text'], false, false, 'textdev'],
  ['delimiter-sniffer-converter', 'Delimited Text Auto-Converter', 'spreadsheet-office', 'Auto-detect comma, semicolon, pipe, or tab delimiters and normalize to CSV.', ['delimiter', 'semicolon', 'csv'], 'ArrowLeftRight', ['Text'], ['CSV'], false, true, 'textdev'],
  ['fixed-width-to-csv', 'Fixed-Width Columns to CSV', 'spreadsheet-office', 'Split legacy fixed-width mainframe or bank text columns into clean CSV.', ['fixed width', 'csv', 'parser'], 'Table', ['Text'], ['CSV'], false, true, 'textdev'],
  ['inventory-csv-validator', 'SKU & Inventory CSV Validator', 'spreadsheet-office', 'Validate inventory CSV uploads for missing SKUs, negative stock & bad numbers.', ['inventory', 'csv', 'validator'], 'CheckCircle2', ['CSV'], ['JSON', 'Text'], false, false, 'textdev'],
  ['attendance-sheet-csv-builder', 'Attendance Matrix Sheet Builder', 'spreadsheet-office', 'Build printable student or staff attendance CSV grids for a month.', ['attendance', 'csv', 'sheet'], 'CalendarCheck', ['Text'], ['CSV'], false, true, 'textdev'],
  ['expense-sheet-summarizer', 'Expense Sheet Category Summarizer', 'spreadsheet-office', 'Sum `date,category,amount` expense lines cleanly into totals by category.', ['expense', 'spreadsheet', 'budget'], 'Coins', ['CSV', 'Text'], ['CSV', 'Text'], false, true, 'textdev'],
  ['vlookup-csv-matcher', 'Two-List Key Matcher (CSV Lookup)', 'spreadsheet-office', 'Match keys between a primary table and lookup table locally like VLOOKUP.', ['vlookup', 'join', 'csv'], 'Search', ['CSV'], ['CSV'], false, true, 'textdev'],
  ['json-array-to-markdown-grid', 'JSON Array to Spreadsheet CSV/MD', 'spreadsheet-office', 'Flatten an array of JSON records cleanly into downloadable CSV & Markdown.', ['json', 'sheet', 'csv'], 'Sheet', ['JSON'], ['CSV', 'Markdown'], false, true, 'textdev'],

  // 9. Email & Communication (12)
  ['email-signature-generator', 'Email Signature Builder', 'email-communication', 'Design clean responsive business email signatures and copy safe HTML/text.', ['email signature', 'html', 'branding'], 'Mail', ['Text'], ['HTML', 'Text'], false, true, 'textdev'],
  ['email-header-spf-analyzer', 'Email Header & Auth Analyzer', 'email-communication', 'Inspect raw SMTP headers locally for SPF, DKIM, DMARC & hop delays.', ['spf', 'dkim', 'dmarc', 'headers'], 'ShieldCheck', ['Text'], ['JSON', 'Text'], false, false, 'textdev'],
  ['cold-outreach-template-builder', 'Outreach & Follow-Up Email Drafter', 'email-communication', 'Generate customizable intro, follow-up, and demo-request email drafts cleanly.', ['outreach', 'sales email', 'template'], 'Send', ['Text'], ['Text'], false, false, 'textdev'],
  ['mailto-link-builder', 'Encoded mailto: Link Generator', 'email-communication', 'Build pre-filled `mailto:` links with safe URL encoding for To, CC, Subject & Body.', ['mailto', 'email link', 'url'], 'Link2', ['Text'], ['Text', 'HTML'], false, false, 'textdev'],
  ['spam-trigger-word-checker', 'Email Spam-Trigger Phrase Checker', 'email-communication', 'Scan email draft copy locally for common promotional spam-filter triggers.', ['spam check', 'deliverability', 'email'], 'AlertTriangle', ['Text'], ['JSON', 'Text'], false, false, 'textdev'],
  ['newsletter-html-boilerplate', 'Clean Email CTA & Banner Snippet', 'email-communication', 'Generate table-safe inline-free email call-to-action blocks and previews.', ['newsletter', 'cta', 'html'], 'LayoutDashboard', ['Text'], ['HTML'], false, true, 'textdev'],
  ['outreach-reply-rate-calculator', 'Email Campaign Metrics Analyzer', 'email-communication', 'Compute delivery rate, bounce %, CTR, CTOR & reply conversion rates cleanly.', ['ctr', 'open rate', 'campaign'], 'TrendingUp', ['Text'], ['Text'], false, false, 'textdev'],
  ['announcement-memo-generator', 'Internal Announcement Memo Drafter', 'email-communication', 'Draft crisp TL;DR company updates with effective dates and FAQ bullets.', ['memo', 'announcement', 'internal comms'], 'MessageSquare', ['Text'], ['Markdown', 'Text'], false, true, 'textdev'],
  ['plain-text-email-wrapper', '72-Char Email Line Wrapper', 'email-communication', 'Wrap plain-text newsletters cleanly at 72 characters for RFC readability.', ['plain text', 'wrap', 'rfc'], 'FileText', ['Text'], ['Text'], false, false, 'textdev'],
  ['slack-teams-status-formatter', 'Standup & Status Update Formatter', 'email-communication', 'Format Yesterday / Today / Blockers daily updates for Slack or Teams.', ['standup', 'slack', 'status'], 'Users', ['Text'], ['Markdown'], false, false, 'textdev'],
  ['follow-up-schedule-planner', 'Follow-Up Cadence Date Planner', 'email-communication', 'Calculate Day +2, +5, +10, +21 follow-up dates excluding weekends.', ['cadence', 'follow up', 'dates'], 'Calendar', ['Text'], ['Text'], false, false, 'textdev'],
  ['unsubscribe-footer-compliance-helper', 'Email Compliance Footer Builder', 'email-communication', 'Build CAN-SPAM / GDPR-ready physical address and preference links.', ['gdpr', 'canspam', 'footer'], 'ShieldCheck', ['Text'], ['Text', 'HTML'], false, false, 'textdev'],

  // 10. Business Documentation (14)
  ['report-generator', 'Business Report Generator', 'business-documentation', 'Assemble structured executive findings, KPI metrics & recommendations into PDF.', ['report', 'executive', 'pdf'], 'BarChart3', ['Text'], ['PDF', 'JSON'], false, true, 'doc'],
  ['certificate-generator', 'Certificate of Achievement Generator', 'business-documentation', 'Create customizable training/award certificates with live preview & PDF print.', ['certificate', 'award', 'completion'], 'Award', ['Text'], ['PDF', 'JSON'], false, true, 'doc'],
  ['letter-generator', 'Formal Business Letter Generator', 'business-documentation', 'Format official letterhead notices, authorization & vendor letters cleanly.', ['letter', 'business letter', 'pdf'], 'Mail', ['Text'], ['PDF', 'JSON'], false, true, 'doc'],
  ['proposal-template-builder', 'Project Proposal Template Generator', 'business-documentation', 'Draft milestone-based client proposals with timelines, assumptions & sign-off.', ['proposal', 'project', 'client'], 'Briefcase', ['Text'], ['PDF', 'JSON'], false, true, 'doc'],
  ['statement-of-work-builder', 'Statement of Work (SOW) Builder', 'business-documentation', 'Generate SOW scope, out-of-scope, deliverables & acceptance criteria docs.', ['sow', 'contract', 'scope'], 'ClipboardList', ['Text'], ['Markdown', 'Text'], false, true, 'textdev'],
  ['project-charter-generator', 'Project Charter One-Pager Builder', 'business-documentation', 'Document project goals, stakeholders, risks, budget & success metrics.', ['charter', 'project management', 'okr'], 'Target', ['Text'], ['Markdown', 'Text'], false, true, 'textdev'],
  ['nda-outline-draft-helper', 'Mutual NDA Clause Outline Helper', 'business-documentation', 'Generate a structured non-binding NDA outline ready for legal counsel review.', ['nda', 'confidentiality', 'draft'], 'Lock', ['Text'], ['Text', 'Markdown'], false, true, 'textdev'],
  ['incident-postmortem-builder', 'Incident Postmortem Builder', 'business-documentation', 'Create blameless incident timeline, root-cause & preventative action reports.', ['postmortem', 'rca', 'incident'], 'AlertTriangle', ['Text'], ['Markdown'], false, true, 'textdev'],
  ['vendor-onboarding-checklist', 'Vendor Onboarding Brief Builder', 'business-documentation', 'Compile tax, compliance, banking & SLA contacts for new suppliers.', ['vendor', 'procurement', 'onboarding'], 'Store', ['Text'], ['Markdown', 'Text'], false, true, 'textdev'],
  ['sla-policy-draft-builder', 'Service Level Agreement (SLA) Drafter', 'business-documentation', 'Format uptime targets, P1–P4 response times, and support hours cleanly.', ['sla', 'support', 'uptime'], 'Clock', ['Text'], ['Markdown', 'Text'], false, true, 'textdev'],
  ['okr-goal-sheet-builder', 'Quarterly OKR & KPI Sheet Builder', 'business-documentation', 'Format Objective & Key Results with target baselines and owners cleanly.', ['okr', 'kpi', 'quarterly'], 'Target', ['Text'], ['Markdown', 'CSV'], false, true, 'textdev'],
  ['product-requirements-prd-builder', 'Product Requirements (PRD) Builder', 'business-documentation', 'Structure problem statement, user stories, acceptance criteria & telemetry.', ['prd', 'product', 'specs'], 'Layers', ['Text'], ['Markdown'], false, true, 'textdev'],
  ['client-onboarding-welcome-pack', 'Client Kickoff Agenda & Brief Builder', 'business-documentation', 'Generate kickoff agendas, communication cadence & access checklists.', ['kickoff', 'client', 'agency'], 'Users', ['Text'], ['Markdown'], false, true, 'textdev'],
  ['meeting-agenda-timebox-planner', 'Timeboxed Meeting Agenda Builder', 'business-documentation', 'Assign exact minute budgets to agenda topics and calculate end time.', ['agenda', 'meeting', 'timebox'], 'Timer', ['Text'], ['Markdown', 'Text'], false, true, 'textdev'],

  // 11. File Management (12)
  ['batch-file-renamer-planner', 'Batch File Renamer & Script Builder', 'file-management', 'Preview regex/prefix/numbering filename transforms & download PowerShell/Bash scripts.', ['rename', 'batch', 'filenames'], 'Edit3', ['Any'], ['Text', 'ZIP'], true, true, 'file'],
  ['file-checksum-verifier', 'File SHA-256 / SHA-512 Verifier', 'file-management', 'Hash local files via Web Crypto API and verify against expected checksums.', ['checksum', 'sha256', 'verify'], 'ShieldCheck', ['Any'], ['Text', 'JSON'], true, false, 'file'],
  ['file-signature-magic-inspector', 'File Magic Bytes & MIME Inspector', 'file-management', 'Read real binary file signatures to detect spoofed extensions locally.', ['magic bytes', 'mime', 'signature'], 'Search', ['Any'], ['JSON'], true, false, 'file'],
  ['line-ending-lf-crlf-converter', 'Line Ending (LF ↔ CRLF) Converter', 'file-management', 'Detect mixed line endings in text/code files and normalize to LF or CRLF.', ['lf', 'crlf', 'line endings'], 'ArrowLeftRight', ['Text'], ['Text'], true, true, 'file'],
  ['utf8-bom-remover-adder', 'UTF-8 BOM Stripper & Adder', 'file-management', 'Detect, strip, or prepend UTF-8 Byte Order Marks on CSV/text files safely.', ['utf8', 'bom', 'encoding'], 'FileCode', ['Text', 'CSV'], ['Text', 'CSV'], true, true, 'file'],
  ['text-file-chunk-splitter', 'Large Text / Log File Splitter', 'file-management', 'Split large text, CSV, or log files cleanly by line count into a ZIP.', ['split file', 'logs', 'chunks'], 'Scissors', ['Text', 'CSV'], ['ZIP'], true, true, 'file'],
  ['duplicate-file-finder', 'Local Duplicate File Finder', 'file-management', 'Select multiple local files and hash them client-side to spot exact duplicates.', ['duplicates', 'hash', 'cleanup'], 'Copy', ['Any'], ['JSON'], true, false, 'file'],
  ['folder-tree-ascii-generator', 'Directory Tree Diagram Generator', 'file-management', 'Select folders or paste paths to generate clean Unicode folder tree diagrams.', ['tree', 'directory', 'ascii'], 'FolderTree', ['Any', 'Text'], ['Text'], true, true, 'textdev'],
  ['filename-slug-sanitizer', 'Safe Filename & URL Slug Sanitizer', 'file-management', 'Clean special characters, spaces & reserved OS symbols from filename lists.', ['sanitize', 'filename', 'clean'], 'Sparkles', ['Text'], ['Text'], false, false, 'textdev'],
  ['mime-extension-lookup', 'MIME Type & Extension Reference', 'file-management', 'Search common MIME content types, file extensions & magic header signatures.', ['mime', 'content-type', 'reference'], 'Database', ['Text'], ['JSON'], false, false, 'textdev'],
  ['file-size-transfer-calculator', 'Archive & Storage Overhead Estimator', 'file-management', 'Estimate binary vs. decimal GB/GiB reporting and Base64 33% size overhead.', ['storage', 'gib', 'overhead'], 'HardDrive', ['Text'], ['Text'], false, false, 'textdev'],
  ['json-text-file-merger', 'Text & Log Files Combiner', 'file-management', 'Concatenate multiple local text, Markdown, or log files in custom order.', ['merge', 'concatenate', 'logs'], 'Merge', ['Text'], ['Text'], true, true, 'file'],

  // 12. Web & Internet (14)
  ['meta-open-graph-generator', 'SEO Meta & Open Graph Tag Builder', 'web-internet', 'Generate clean `<meta>`, Open Graph & Twitter Card tags with SERP preview.', ['seo', 'open graph', 'meta tags'], 'Globe', ['Text'], ['HTML'], false, true, 'textdev'],
  ['json-ld-schema-generator', 'Schema.org JSON-LD Generator', 'web-internet', 'Build valid Article, Product, FAQ, or WebApplication JSON-LD scripts.', ['schema.org', 'json-ld', 'seo'], 'Code2', ['Text'], ['JSON', 'HTML'], false, true, 'textdev'],
  ['utm-campaign-url-builder', 'UTM Campaign URL Builder', 'web-internet', 'Assemble clean tagged analytics URLs for source, medium, campaign & content.', ['utm', 'analytics', 'campaign'], 'Link2', ['Text'], ['Text'], false, false, 'textdev'],
  ['user-agent-string-inspector', 'User-Agent String Parser', 'web-internet', 'Decode browser engine, OS, device form factor & bot tokens from UA strings.', ['user agent', 'browser', 'parser'], 'Monitor', ['Text'], ['JSON'], false, false, 'textdev'],
  ['cookie-header-attribute-builder', 'Set-Cookie Attribute Builder', 'web-internet', 'Compose secure `Set-Cookie` headers with HttpOnly, Secure & SameSite rules.', ['cookies', 'samesite', 'security'], 'Lock', ['Text'], ['Text'], false, false, 'textdev'],
  ['cache-control-header-builder', 'HTTP Cache-Control Header Builder', 'web-internet', 'Configure `max-age`, `s-maxage`, `immutable` & CDN caching directives clearly.', ['cache-control', 'cdn', 'cloudflare'], 'Zap', ['Text'], ['Text'], false, false, 'textdev'],
  ['webhook-json-payload-tester', 'Webhook Payload Formatter & Signer', 'web-internet', 'Format webhook JSON bodies and compute HMAC-SHA256 verification headers.', ['webhook', 'hmac', 'json'], 'Webhook', ['JSON'], ['JSON', 'Text'], false, false, 'textdev'],
  ['html-table-markup-generator', 'Responsive HTML Table Generator', 'web-internet', 'Convert CSV/TSV rows cleanly into accessible `<table>` HTML with `<th>` scopes.', ['html table', 'csv', 'accessibility'], 'Table', ['CSV', 'Text'], ['HTML'], false, true, 'textdev'],
  ['whatsapp-upi-deep-link-builder', 'Safe Action Link Builder (tel/WA/SMS)', 'web-internet', 'Create clean encoded `tel:`, `sms:`, and WhatsApp click-to-chat URLs.', ['deep link', 'whatsapp', 'tel'], 'Share2', ['Text'], ['Text'], false, false, 'textdev'],
  ['svg-data-uri-css-encoder', 'SVG to CSS Data-URI Encoder', 'web-internet', 'Encode clean inline SVG strings into lightweight URL-safe CSS background URIs.', ['svg', 'data uri', 'css'], 'FileCode', ['SVG'], ['Text'], false, false, 'textdev'],
  ['hreflang-canonical-tag-builder', 'Canonical & Hreflang Tag Generator', 'web-internet', 'Generate multi-region `<link rel="alternate" hreflang="...">` & canonical sets.', ['hreflang', 'canonical', 'i18n'], 'Globe', ['Text'], ['HTML'], false, true, 'textdev'],
  ['pwa-webmanifest-generator', 'PWA Web Manifest Generator', 'web-internet', 'Create valid `manifest.webmanifest` JSON configs with icons & theme colors.', ['pwa', 'manifest', 'web'], 'Smartphone', ['Text'], ['JSON'], false, true, 'textdev'],
  ['aria-landmark-checklist-auditor', 'HTML Heading Outline Inspector', 'web-internet', 'Paste HTML markup to audit `<h1>–<h6>` hierarchy and missing `alt` attributes.', ['accessibility', 'a11y', 'headings'], 'CheckCircle2', ['HTML'], ['JSON', 'Text'], false, false, 'textdev'],
  ['url-domain-splitter-extractor', 'URL Component & Hostname Extractor', 'web-internet', 'Break bulk URL lists into protocol, subdomain, apex domain, path & params.', ['url', 'domain', 'parse'], 'Link2', ['Text'], ['CSV', 'Text'], false, true, 'textdev'],

  // 13. Design & Branding (12)
  ['brand-color-scale-generator', 'Color Tint & Shade Scale Generator', 'design-branding', 'Generate accessible 50–950 CSS custom property palettes from any brand HEX.', ['color scale', 'palette', 'css tokens'], 'Palette', ['Text'], ['Text', 'JSON'], false, true, 'textdev'],
  ['modular-type-scale-generator', 'Fluid Typography clamp() Scale Builder', 'design-branding', 'Compute proportional `clamp()` font-size CSS variables for responsive UIs.', ['typography', 'clamp', 'scale'], 'Type', ['Text'], ['Text'], false, true, 'textdev'],
  ['spacing-radius-token-builder', '8px Spacing & Radius Token Generator', 'design-branding', 'Export consistent 8px grid spacing and card border-radius CSS tokens.', ['spacing', '8px grid', 'design tokens'], 'Ruler', ['Text'], ['Text', 'JSON'], false, true, 'textdev'],
  ['css-border-shadow-builder', 'Subtle Border & Elevation CSS Builder', 'design-branding', 'Design border-first surfaces and low-key shadows for dark & light modes.', ['box shadow', 'border', 'css'], 'Square', ['Text'], ['Text'], false, false, 'textdev'],
  ['wcag-contrast-matrix-checker', 'Multi-Color WCAG Contrast Matrix', 'design-branding', 'Test pairs of brand colors simultaneously for WCAG 2.2 AA & AAA compliance.', ['wcag', 'contrast', 'a11y'], 'Eye', ['Text'], ['JSON', 'Text'], false, false, 'textdev'],
  ['css-gradient-token-builder', 'Linear Gradient CSS Builder', 'design-branding', 'Build clean 2-stop or 3-stop focal CSS linear gradients with angle presets.', ['gradient', 'css', 'accent'], 'Sparkles', ['Text'], ['Text'], false, false, 'textdev'],
  ['golden-ratio-layout-calculator', 'Golden Ratio & Grid Column Solver', 'design-branding', 'Calculate container column widths, gutters, and φ proportional splits.', ['grid', 'golden ratio', 'layout'], 'LayoutGrid', ['Text'], ['Text'], false, false, 'textdev'],
  ['svg-wave-divider-generator', 'SVG Section Wave Divider Generator', 'design-branding', 'Create crisp downloadable geometric SVG dividers matched to theme colors.', ['svg', 'divider', 'wave'], 'Sliders', ['Text'], ['SVG'], false, true, 'textdev'],
  ['brand-voice-style-guide-builder', 'Mini Brand Style Guide Exporter', 'design-branding', 'Document brand palette, font pairings, voice pillars & logo rules cleanly.', ['brand guide', 'design system', 'docs'], 'Bookmark', ['Text'], ['Markdown', 'HTML'], false, true, 'textdev'],
  ['responsive-breakpoint-previewer', 'Responsive Pixel-to-Rem Converter', 'design-branding', 'Batch convert px design specs into rem equivalents for custom root sizes.', ['px to rem', 'responsive', 'css'], 'Smartphone', ['Text'], ['Text'], false, false, 'textdev'],
  ['social-og-preview-card-builder', 'Social Share Card Dimension Planner', 'design-branding', 'Check Open Graph image safe zones across X, LinkedIn, Slack & WhatsApp.', ['og image', 'social card', 'safe zone'], 'Image', ['Text'], ['Text'], false, false, 'textdev'],
  ['dark-light-theme-token-mapper', 'Dark/Light Surface Contrast Helper', 'design-branding', 'Generate paired dark (`#111318`) and light (`#F7F8FA`) semantic surface tokens.', ['dark mode', 'theme', 'tokens'], 'Moon', ['Text'], ['Text', 'JSON'], false, true, 'textdev'],

  // 14. Forms & Data Collection (12)
  ['json-form-schema-designer', 'Dynamic Form JSON Schema Builder', 'forms-collection', 'Build reusable JSON field definitions (text, select, number, required) fast.', ['form schema', 'json', 'builder'], 'ClipboardList', ['Text'], ['JSON'], false, true, 'textdev'],
  ['feedback-survey-builder', 'Customer Feedback Survey Outliner', 'forms-collection', 'Generate balanced CSAT/NPS and open-ended feedback survey questionnaires.', ['survey', 'feedback', 'csat'], 'MessageSquare', ['Text'], ['Markdown', 'JSON'], false, true, 'textdev'],
  ['quiz-answer-key-grader', 'Quiz & Multiple-Choice Auto-Grader', 'forms-collection', 'Score pasted student answer strings cleanly against an answer key CSV.', ['quiz', 'grader', 'mcq'], 'CheckCircle2', ['Text', 'CSV'], ['CSV', 'Text'], false, true, 'textdev'],
  ['poll-response-tally-counter', 'Poll & Vote Response Tally Counter', 'forms-collection', 'Count percentages and ranked winners from pasted poll vote lists or CSV.', ['poll', 'tally', 'voting'], 'BarChart2', ['Text', 'CSV'], ['Text', 'CSV'], false, true, 'textdev'],
  ['nps-survey-score-analyzer', 'Net Promoter Score (NPS) Analyzer', 'forms-collection', 'Compute Promoters %, Passives %, Detractors % & NPS (-100 to +100) cleanly.', ['nps', 'promoters', 'analytics'], 'TrendingUp', ['Text', 'CSV'], ['Text'], false, false, 'textdev'],
  ['likert-scale-summarizer', 'Likert Scale Survey Summarizer', 'forms-collection', 'Summarize 1–5 Likert responses with mean score, top-box % & distribution.', ['likert', 'survey', 'stats'], 'SlidersHorizontal', ['Text', 'CSV'], ['Text'], false, false, 'textdev'],
  ['html-contact-form-generator', 'Accessible HTML Form Snippet Builder', 'forms-collection', 'Generate semantic `<form>` HTML with labels, `required`, and `aria-describedby`.', ['html form', 'accessibility', 'snippet'], 'Code2', ['Text'], ['HTML'], false, true, 'textdev'],
  ['event-rsvp-csv-cleaner', 'Guest List & RSVP Deduplicator', 'forms-collection', 'Normalize RSVP email/name rows, count dietary tags & flag duplicate entries.', ['rsvp', 'guest list', 'csv'], 'Users', ['CSV', 'Text'], ['CSV'], false, true, 'textdev'],
  ['consent-privacy-checkbox-builder', 'Data Consent Notice Snippet Builder', 'forms-collection', 'Draft clear, plain-language form privacy & opt-in consent copy cleanly.', ['consent', 'privacy', 'gdpr'], 'ShieldCheck', ['Text'], ['Text', 'HTML'], false, false, 'textdev'],
  ['intake-checklist-validator', 'Form Input Completeness Checker', 'forms-collection', 'Check uploaded CSV form exports for missing required columns cleanly.', ['validation', 'csv', 'qa'], 'ClipboardCheck', ['CSV'], ['JSON', 'Text'], false, false, 'textdev'],
  ['workshop-registration-exporter', 'Workshop Roster & Badge CSV Formatter', 'forms-collection', 'Split Full Name into First/Last columns and format printable badge CSVs.', ['roster', 'badges', 'csv'], 'UserCheck', ['CSV', 'Text'], ['CSV'], false, true, 'textdev'],
  ['anonymous-id-token-mapper', 'Participant Pseudonym ID Assigner', 'forms-collection', 'Replace identifying participant emails with deterministic anonymous study IDs.', ['anonymize', 'research', 'privacy'], 'Lock', ['Text', 'CSV'], ['CSV', 'JSON'], false, true, 'textdev'],

  // 15. Education & Research (12)
  ['bibtex-ris-citation-converter', 'BibTeX ↔ APA / RIS Formatter', 'education-research', 'Parse BibTeX entries cleanly into APA references or RIS bibliography format.', ['bibtex', 'ris', 'citation'], 'BookOpen', ['Text'], ['Text', 'Markdown'], false, true, 'textdev'],
  ['ab-sample-size-calculator', 'Research Sample Size & Margin Solver', 'education-research', 'Compute survey sample size needed for population, confidence % & margin.', ['sample size', 'statistics', 'survey'], 'FlaskConical', ['Text'], ['Text'], false, false, 'textdev'],
  ['z-score-percentile-solver', 'Z-Score & Standard Deviation Solver', 'education-research', 'Calculate sample/population mean, SD, variance, and dataset Z-scores.', ['z-score', 'standard deviation', 'stats'], 'BarChart3', ['Text'], ['Text', 'CSV'], false, true, 'textdev'],
  ['cornell-notes-sheet-generator', 'Cornell Notes Template Generator', 'education-research', 'Generate printable Cue / Notes / Summary Cornell study sheets in PDF/MD.', ['cornell notes', 'study', 'template'], 'FileText', ['Text'], ['Markdown', 'Text'], false, true, 'textdev'],
  ['flashcard-csv-anki-builder', 'Study Flashcard CSV Deck Builder', 'education-research', 'Convert Term/Definition notes cleanly into Anki/Quizlet-ready CSV decks.', ['flashcards', 'anki', 'csv'], 'Layers', ['Text'], ['CSV'], false, true, 'textdev'],
  ['cloze-fill-blank-generator', 'Cloze Fill-in-the-Blank Generator', 'education-research', 'Convert key study sentences into numbered blanks + printable answer keys.', ['cloze', 'study', 'worksheet'], 'Edit3', ['Text'], ['Text'], false, true, 'textdev'],
  ['lab-report-structure-builder', 'Science Lab Report Builder', 'education-research', 'Assemble Hypothesis, Materials, Method, Data Table & Conclusion cleanly.', ['lab report', 'science', 'research'], 'FlaskConical', ['Text'], ['Markdown', 'Text'], false, true, 'textdev'],
  ['hypothesis-matrix-outliner', 'Research PICO / Variable Matrix', 'education-research', 'Structure Independent, Dependent, Control variables and null hypotheses.', ['hypothesis', 'variables', 'research'], 'Grid', ['Text'], ['Markdown'], false, true, 'textdev'],
  ['source-credibility-craap-scorer', 'Source Credibility (CRAAP) Scorer', 'education-research', 'Evaluate Currency, Relevance, Authority, Accuracy & Purpose for academic sources.', ['research', 'credibility', 'craap'], 'Award', ['Text'], ['Text', 'JSON'], false, false, 'textdev'],
  ['peer-review-rubric-builder', 'Academic Peer Review Builder', 'education-research', 'Score clarity, methodology, evidence & originality with structured comments.', ['peer review', 'academic', 'rubric'], 'CheckCircle2', ['Text'], ['Markdown'], false, true, 'textdev'],
  ['exam-question-shuffler', 'Exam Question Bank Order Shuffler', 'education-research', 'Randomize exam question versions (Form A/B) locally using Web Crypto.', ['exam', 'shuffle', 'teacher'], 'Shuffle', ['Text'], ['Text'], false, true, 'textdev'],
  ['literature-matrix-csv-builder', 'Literature Review Matrix Builder', 'education-research', 'Compile paper author, year, method & findings rows into structured CSV.', ['literature review', 'research', 'csv'], 'Table', ['Text'], ['CSV', 'Markdown'], false, true, 'textdev']
];

export const EXPANSION_200_TOOLS = RAW_200.map(
  ([id, name, subcategoryId, description, tags, icon, inputFormats, outputFormats, requiresUpload, supportsDownload, engine]) => {
    const grp = GROUP_MAP.get(subcategoryId);
    const folder = engine === 'doc' ? 'document-generators' : subcategoryId;
    return {
      id,
      slug: id,
      name,
      category: grp.sectorId,
      sectorId: grp.sectorId,
      subcategoryId,
      group15: grp.name,
      filterGroup: grp.filterGroup,
      categoryLabel: grp.name,
      description,
      keywords: [...new Set([...tags, grp.name.toLowerCase(), ...inputFormats.map((f) => f.toLowerCase()), ...outputFormats.map((f) => f.toLowerCase())])],
      tags,
      inputFormats,
      outputFormats,
      requiresUpload: Boolean(requiresUpload),
      supportsDownload: Boolean(supportsDownload),
      engine,
      path: `tools/${folder}/${id}.html`,
      modulePath: `./tools/${folder}/${id}.js`,
      icon,
      popular: false,
      trending: false,
      status: 'Tested',
      createdAt: CREATED,
      updatedAt: UPDATED,
      related: []
    };
  }
);
