/**
 * Pure Logic: Forms & Data Collection (12) + Education & Research (12) = 24 tools.
 */
import { parseCsvRows, serializeCsvRows } from '../../../shared/file-engine/conversion-engine.js';

export function buildFormJsonSchema({ title = 'Feedback Form', fieldsLines = 'name:text:required\nemail:email:required\nrating:number' }) {
  const fields = String(fieldsLines || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const [name, type = 'text', req] = l.split(':');
    return { name: name.trim(), type: type.trim(), required: req === 'required' };
  });
  return { outputText: JSON.stringify({ title, fields }, null, 2), downloadFilename: 'form-schema.json' };
}

export function buildSurveyOutline({ topic, audience, questionsText }) {
  const qs = String(questionsText || '').split('\n').map((s) => s.trim()).filter(Boolean);
  const md = `# Survey: ${topic || 'Product Feedback'}\n**Audience:** ${audience || 'Users'}\n\n${qs.map((q, i) => `${i + 1}. ${q}`).join('\n')}`;
  return { outputText: md, downloadFilename: 'survey-outline.md' };
}

export function gradeQuizAnswers({ answerKey = 'A, B, C, D', submissionsText = 'Student 1: A, B, D, D\nStudent 2: A, B, C, D' }) {
  const key = String(answerKey).split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
  const rows = [['Student', 'Correct', 'Total', 'Score %']];
  for (const line of String(submissionsText).split('\n').map((l) => l.trim()).filter(Boolean)) {
    const [namePart, ansPart = ''] = line.split(':');
    const ans = ansPart.split(',').map((s) => s.trim().toUpperCase());
    let right = 0;
    key.forEach((k, i) => { if (ans[i] === k) right++; });
    rows.push([namePart.trim(), right, key.length, `${Math.round((right / key.length) * 100)}%`]);
  }
  return { outputText: serializeCsvRows(rows), metrics: [{ label: 'Graded Rows', value: rows.length - 1 }], downloadFilename: 'quiz-grades.csv' };
}

export function tallyPollResponses({ votesText }) {
  const votes = String(votesText || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (!votes.length) throw new Error('Enter one choice per line.');
  const counts = new Map();
  votes.forEach((v) => counts.set(v, (counts.get(v) || 0) + 1));
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const out = ['Option,Votes,Share %', ...sorted.map(([opt, c]) => `${opt},${c},${((c / votes.length) * 100).toFixed(1)}%`)].join('\n');
  return { outputText: out, metrics: [{ label: 'Total Votes', value: votes.length }, { label: 'Top Choice', value: sorted[0][0] }], downloadFilename: 'poll-results.csv' };
}

export function analyzeNpsScores({ scoresText }) {
  const scores = String(scoresText || '').split(/[\s,]+/).map(Number).filter((n) => Number.isFinite(n) && n >= 0 && n <= 10);
  if (!scores.length) throw new Error('Enter NPS ratings between 0 and 10.');
  const prom = scores.filter((s) => s >= 9).length;
  const pass = scores.filter((s) => s >= 7 && s <= 8).length;
  const det = scores.filter((s) => s <= 6).length;
  const nps = Math.round(((prom - det) / scores.length) * 100);
  return {
    outputText: `NPS Score: ${nps}\nPromoters (9-10): ${prom}\nPassives (7-8): ${pass}\nDetractors (0-6): ${det}`,
    metrics: [{ label: 'NPS (-100..+100)', value: nps }, { label: 'Responses', value: scores.length }]
  };
}

export function summarizeLikertScale({ ratingsText }) {
  const vals = String(ratingsText || '').split(/[\s,]+/).map(Number).filter((n) => Number.isFinite(n) && n >= 1 && n <= 5);
  if (!vals.length) throw new Error('Enter 1–5 ratings.');
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const topBox = (vals.filter((v) => v >= 4).length / vals.length) * 100;
  return { outputText: `Count: ${vals.length}\nMean: ${mean.toFixed(2)} / 5\nTop-2-Box (4 or 5): ${topBox.toFixed(1)}%`, metrics: [{ label: 'Mean Rating', value: mean.toFixed(2) }, { label: 'Top-2 Box %', value: `${topBox.toFixed(1)}%` }] };
}

export function buildAccessibleHtmlForm({ formTitle = 'Contact Us', actionUrl = '#', includeMessage = true }) {
  const html = `<form action="${actionUrl}" method="post">\n  <h2>${formTitle}</h2>\n  <label for="f-name">Name</label>\n  <input id="f-name" name="name" type="text" required>\n  <label for="f-email">Email</label>\n  <input id="f-email" name="email" type="email" required>\n${includeMessage ? '  <label for="f-msg">Message</label>\n  <textarea id="f-msg" name="message" required></textarea>\n' : ''}  <button type="submit">Submit</button>\n</form>`;
  return { outputText: html, downloadFilename: 'accessible-form.html' };
}

export function dedupeRsvpList({ csvText }) {
  const rows = parseCsvRows(csvText);
  const seen = new Set();
  const out = [rows[0] || ['Name', 'Email']];
  for (const r of rows.slice(1)) {
    const email = String(r[1] || r[0] || '').trim().toLowerCase();
    if (email && !seen.has(email)) {
      seen.add(email);
      out.push(r);
    }
  }
  return { outputText: serializeCsvRows(out), metrics: [{ label: 'Unique RSVPs', value: out.length - 1 }], downloadFilename: 'rsvp-clean.csv' };
}

export function buildConsentNotice({ orgName, purpose, retentionDays = 30 }) {
  return { outputText: `By submitting this form, you consent to ${orgName || 'our team'} processing your entry solely for ${purpose || 'responding to your inquiry'}. Data is retained for at most ${retentionDays} days.` };
}

export function validateIntakeCsvCompleteness({ csvText, requiredCount = 3 }) {
  const rows = parseCsvRows(csvText);
  const missing = [];
  rows.slice(1).forEach((r, idx) => {
    const filled = r.filter((c) => String(c || '').trim() !== '').length;
    if (filled < Number(requiredCount)) missing.push(`Row ${idx + 2}: only ${filled}/${requiredCount} fields present`);
  });
  return { outputText: missing.length ? missing.join('\n') : 'All rows meet completeness requirement.', metrics: [{ label: 'Flagged Rows', value: missing.length }] };
}

export function formatWorkshopBadgesCsv({ csvText }) {
  const rows = parseCsvRows(csvText);
  const out = [['First Name', 'Last Name', 'Organization']];
  for (const r of rows.slice(1)) {
    const parts = String(r[0] || '').trim().split(/\s+/);
    out.push([parts[0] || '', parts.slice(1).join(' '), r[1] || '']);
  }
  return { outputText: serializeCsvRows(out), downloadFilename: 'badges.csv' };
}

export async function assignAnonymousStudyIds({ csvText, prefix = 'SUBJ' }) {
  const rows = parseCsvRows(csvText);
  const out = [['StudyID', 'OriginalRef']];
  let idx = 1;
  for (const r of rows.slice(1)) {
    out.push([`${prefix}-${String(idx++).padStart(3, '0')}`, r[0] || '']);
  }
  return { outputText: serializeCsvRows(out), metrics: [{ label: 'Assigned IDs', value: out.length - 1 }], downloadFilename: 'anonymized-ids.csv' };
}

// Education & Research (12)
export function convertBibtexCitation({ bibtexText, format = 'apa' }) {
  const get = (tag) => (new RegExp(`${tag}\\s*=\\s*[{\"']([^}\"']+)[}\"']`, 'i').exec(bibtexText || '')?.[1] || '').trim();
  const author = get('author') || 'Author';
  const year = get('year') || 'n.d.';
  const title = get('title') || 'Untitled';
  const journal = get('journal') || get('booktitle') || 'Source';
  const out = format === 'ris'
    ? `TY  - JOUR\nAU  - ${author}\nPY  - ${year}\nTI  - ${title}\nJO  - ${journal}\nER  - `
    : `${author} (${year}). ${title}. ${journal}.`;
  return { outputText: out };
}

export function calcResearchSampleSize({ population = 10000, zScore = 1.96, marginError = 0.05 }) {
  const N = Math.max(1, Number(population) || 10000);
  const z = Number(zScore) || 1.96;
  const e = Math.max(0.005, Number(marginError) || 0.05);
  const n0 = (z * z * 0.25) / (e * e);
  const n = Math.ceil(n0 / (1 + (n0 - 1) / N));
  return { outputText: `Required Sample Size: ${n}\n(Infinite Pop Base: ${Math.ceil(n0)})`, metrics: [{ label: 'Sample Size (n)', value: n }] };
}

export function solveZScoreDistribution({ numbersText }) {
  const nums = String(numbersText || '').split(/[\s,]+/).map(Number).filter(Number.isFinite);
  if (nums.length < 2) throw new Error('Enter at least 2 numbers.');
  const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
  const variance = nums.reduce((s, x) => s + (x - mean) ** 2, 0) / nums.length;
  const sd = Math.sqrt(variance);
  const rows = ['Value,Z-Score', ...nums.map((x) => `${x},${sd ? ((x - mean) / sd).toFixed(3) : '0.000'}`)];
  return { outputText: rows.join('\n'), metrics: [{ label: 'Mean', value: mean.toFixed(3) }, { label: 'Std Dev', value: sd.toFixed(3) }], downloadFilename: 'zscores.csv' };
}

export function buildCornellNotesSheet({ topic, cuesText, notesText, summary }) {
  const md = `# Cornell Notes: ${topic || 'Lecture'}\n\n## Key Cues / Questions\n${cuesText || ''}\n\n## Detailed Notes\n${notesText || ''}\n\n## Summary\n${summary || ''}`;
  return { outputText: md, downloadFilename: 'cornell-notes.md' };
}

export function buildFlashcardsCsv({ linesText }) {
  const rows = [['Front', 'Back']];
  for (const l of String(linesText || '').split('\n').map((s) => s.trim()).filter(Boolean)) {
    const [f, b = ''] = l.split('::');
    rows.push([f.trim(), b.trim()]);
  }
  return { outputText: serializeCsvRows(rows), metrics: [{ label: 'Cards', value: rows.length - 1 }], downloadFilename: 'flashcards.csv' };
}

export function generateClozeWorksheet({ passageText }) {
  let idx = 1;
  const answers = [];
  const worksheet = String(passageText || '').replace(/\[([^\]]+)\]/g, (_, word) => {
    answers.push(`${idx}. ${word}`);
    return `(___${idx++}___)`;
  });
  return { outputText: `${worksheet}\n\nAnswer Key:\n${answers.join('\n')}`, metrics: [{ label: 'Blanks Created', value: answers.length }] };
}

export function buildLabReport({ title, hypothesis, materials, procedure, observation, conclusion }) {
  const md = `# Lab Report: ${title || 'Experiment'}\n\n## Hypothesis\n${hypothesis || ''}\n\n## Materials\n${materials || ''}\n\n## Procedure\n${procedure || ''}\n\n## Observations\n${observation || ''}\n\n## Conclusion\n${conclusion || ''}`;
  return { outputText: md, downloadFilename: 'lab-report.md' };
}

export function buildHypothesisMatrix({ iv, dv, controls, nullHyp, altHyp }) {
  return { outputText: `# Research Variable Matrix\n- **Independent Variable (IV):** ${iv || ''}\n- **Dependent Variable (DV):** ${dv || ''}\n- **Controlled Variables:** ${controls || ''}\n- **Null Hypothesis (H0):** ${nullHyp || ''}\n- **Alternative Hypothesis (H1):** ${altHyp || ''}`, downloadFilename: 'hypothesis-matrix.md' };
}

export function scoreSourceCraap({ currency = 5, relevance = 5, authority = 5, accuracy = 5, purpose = 5 }) {
  const total = [currency, relevance, authority, accuracy, purpose].map((v) => Math.max(0, Math.min(5, Number(v) || 0))).reduce((a, b) => a + b, 0);
  const verdict = total >= 20 ? 'High Credibility' : (total >= 14 ? 'Moderate Credibility' : 'Verify Independently');
  return { outputText: `CRAAP Total: ${total} / 25 (${verdict})`, metrics: [{ label: 'Score', value: `${total}/25` }, { label: 'Verdict', value: verdict }] };
}

export function buildPeerReviewRubric({ paperTitle, clarity = 4, methodology = 4, evidence = 4, comments }) {
  const md = `# Peer Review: ${paperTitle || 'Manuscript'}\n- Clarity: ${clarity}/5\n- Methodology: ${methodology}/5\n- Evidence: ${evidence}/5\n\n## Reviewer Comments\n${comments || ''}`;
  return { outputText: md, downloadFilename: 'peer-review.md' };
}

export function shuffleExamQuestions({ questionsText }) {
  const qs = String(questionsText || '').split('\n').map((s) => s.trim()).filter(Boolean);
  const arr = [...qs];
  const rands = new Uint32Array(arr.length);
  crypto.getRandomValues(rands);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = rands[i] % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return { outputText: arr.map((q, i) => `${i + 1}. ${q.replace(/^\d+[.)]\s*/, '')}`).join('\n'), metrics: [{ label: 'Questions', value: arr.length }], downloadFilename: 'shuffled-exam.txt' };
}

export function buildLiteratureMatrix({ entriesText }) {
  const rows = [['Author (Year)', 'Method', 'Key Findings']];
  for (const line of String(entriesText || '').split('\n').map((l) => l.trim()).filter(Boolean)) {
    const parts = line.split('|').map((s) => s.trim());
    rows.push([parts[0] || '', parts[1] || '', parts[2] || '']);
  }
  return { outputText: serializeCsvRows(rows), metrics: [{ label: 'Studies', value: rows.length - 1 }], downloadFilename: 'literature-matrix.csv' };
}
