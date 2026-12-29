#!/usr/bin/env node
// AIDLC plugin hooks. Usage: node aidlc-hooks.js <session-start|pre-tool-use|stop>
// Reads JSON input from stdin, prints JSON output to stdout. Any error → silent exit 0 so the session is never blocked.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DOC_EXT = new Set(['.md', '.mdx', '.txt']);
const EDIT_TOOLS = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit']);

const norm = (p) => String(p || '').replace(/\\/g, '/');
const out = (obj) => process.stdout.write(JSON.stringify(obj));

// Absolute path of the documents directory (`docs_dir` in .aidlc/config.yml, default `docs`).
function docsDir(cwd) {
  let rel = 'docs';
  try {
    const m = fs.readFileSync(path.join(cwd, '.aidlc', 'config.yml'), 'utf8').match(/^docs_dir:\s*["']?([^\s"'#]+)/m);
    if (m) rel = m[1];
  } catch (_) { /* no config → default */ }
  return norm(path.resolve(cwd, rel)).replace(/\/$/, '');
}

// Code file = not a document and not inside {docs_dir} (mockups, Excel test cases...) or .aidlc/ (config, retro logs).
function isCode(file, cwd) {
  const f = norm(file).toLowerCase();
  if (DOC_EXT.has(path.extname(f))) return false;
  return !cwd || ![docsDir(cwd), norm(path.resolve(cwd, '.aidlc'))].some((d) => f.startsWith(d.toLowerCase() + '/'));
}

// AIDLC documents of the open repo: { abs, readme, services } or null. Recognized by `id: DOCS`, because many repos have their own docs/README.md.
function projectDocs(cwd) {
  if (!cwd) return null;
  const abs = docsDir(cwd);
  const readmePath = `${abs}/README.md`;
  if (!fs.existsSync(readmePath)) return null;
  const readme = fs.readFileSync(readmePath, 'utf8');
  if (!/^id:\s*DOCS\b/m.test(readme)) return null;
  const dir = `${abs}/services`;
  const services = fs.existsSync(dir) ? fs.readdirSync(dir).filter((s) => fs.existsSync(`${dir}/${s}/README.md`)) : [];
  return { abs, readme, services };
}

// The session has a non-edit tool call touching {docs_dir}/services: Read, Grep, Glob, Bash cat (absolute or relative path)...
function servicesRead(entries, cwd, info) {
  const rel = norm(path.relative(cwd, info.abs)).toLowerCase();
  const inside = `/${path.basename(path.resolve(cwd)).toLowerCase()}/${rel}/services`; // also covers the /d/... form of Git Bash
  const relative = new RegExp(`(?<![\\w./-])(?:\\./)?${rel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/services(?![\\w-])`);
  return entries.some((e) => toolUses(e).some((b) => {
    if (EDIT_TOOLS.has(b.name)) return false;
    const text = JSON.stringify(b.input).replace(/\\+/g, '/').toLowerCase();
    return text.includes(`${info.abs.toLowerCase()}/services`) || text.includes(inside) || relative.test(text);
  }));
}

// Load the AIDLC rules and {docs_dir}/README.md once per session start/compact, not on every prompt.
function sessionStart(input) {
  let text = fs.readFileSync(path.join(__dirname, 'session-context.md'), 'utf8');
  const info = projectDocs(input.cwd);
  if (info) text += `\nThis repo has AIDLC documents at \`${info.abs}\`.\n\n--- ${info.abs}/README.md ---\n${info.readme.slice(0, 8000)}\n`;
  out({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } });
}

// Last guard: editing a code file in the repo while the session has not read the service documents → block once per session.
function preToolUse(input) {
  const info = projectDocs(input.cwd);
  const ti = input.tool_input || {};
  const raw = ti.file_path || ti.notebook_path;
  if (!info || !info.services.length || !raw || !input.session_id) return;
  if (!fs.existsSync(input.transcript_path || '')) return; // session not saved → cannot tell whether they were read, do not block by mistake
  const file = norm(path.resolve(input.cwd, raw)).toLowerCase();
  if (!isCode(file, input.cwd) || !file.startsWith(norm(path.resolve(input.cwd)).toLowerCase() + '/')) return;
  const marker = path.join(os.tmpdir(), `aidlc-docs-gate-${String(input.session_id).replace(/[^\w-]/g, '')}`);
  if (fs.existsSync(marker) || servicesRead(readTranscript(input.transcript_path), input.cwd, info)) return;
  fs.writeFileSync(marker, '');
  out({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason:
        `AIDLC: this session has not read the conventions of the service. Read ${info.abs}/services/{service}/README.md of the service that contains the file being edited ` +
        `and the files that its "When to read" table requires for this work, re-check the approach, and only then edit. Services with documents: ${info.services.join(', ')}. ` +
        'If the service being edited is not in the list, or the user has explicitly said that reading the documents is not needed, run the edit again: the hook blocks only once per session.',
    },
  });
}

const RETRO_LOG_GUIDE = norm(path.join(__dirname, '..', 'skills', 'retro', 'references', 'log.md'));

function readTranscript(transcriptPath) {
  const entries = [];
  if (!fs.existsSync(transcriptPath)) return entries; // first turn: the transcript may not exist yet
  for (const l of fs.readFileSync(transcriptPath, 'utf8').split('\n')) {
    if (!l) continue;
    try { entries.push(JSON.parse(l)); } catch (_) { /* skip broken lines */ }
  }
  return entries;
}

const toolUses = (e) =>
  e.type === 'assistant' && e.message && Array.isArray(e.message.content)
    ? e.message.content.filter((b) => b.type === 'tool_use' && b.input)
    : [];

// Files written/edited: before and since the user's latest message.
function editedFiles(entries) {
  const isUserPrompt = (e) => {
    if (e.type !== 'user' || e.isMeta || !e.message) return false;
    const c = e.message.content;
    return typeof c === 'string' || (Array.isArray(c) && c.some((b) => b.type === 'text'));
  };
  let start = 0;
  for (let i = entries.length - 1; i >= 0; i--) if (isUserPrompt(entries[i])) { start = i + 1; break; }
  const collect = (list) => {
    const files = new Set();
    for (const e of list) {
      for (const b of toolUses(e)) {
        if (!EDIT_TOOLS.has(b.name)) continue;
        const f = norm(b.input.file_path || b.input.notebook_path);
        if (f) files.add(f);
      }
    }
    return files;
  };
  return { before: collect(entries.slice(0, start)), thisTurn: [...collect(entries.slice(start))] };
}

// The session used an output-producing aidlc skill (every skill except retro) — via the Skill tool or an /aidlc:* command.
const AIDLC_SKILL = /^\/?aidlc:(?!retro\b)/;
function usedAidlcSkill(entries) {
  return entries.some((e) => {
    if (toolUses(e).some((b) => b.name === 'Skill' && AIDLC_SKILL.test(String(b.input.skill)))) return true;
    const c = e.type === 'user' && e.message && e.message.content;
    const m = typeof c === 'string' && c.match(/<command-name>([^<]+)<\/command-name>/);
    return !!m && AIDLC_SKILL.test(m[1]);
  });
}

function stop(input) {
  if (input.stop_hook_active || !input.transcript_path) return; // avoid loops
  const entries = readTranscript(input.transcript_path);
  const { before, thisTurn: files } = editedFiles(entries);
  if (!files.length) return;
  const sid = String(input.session_id || '').replace(/[^\w-]/g, '');
  const code = files.filter((f) => isCode(f, input.cwd));
  const tasks = [];
  // Suggest review once per session: marker keyed by session_id, like preToolUse.
  const reviewMarker = sid && path.join(os.tmpdir(), `aidlc-review-${sid}`);
  if (code.length && !(reviewMarker && fs.existsSync(reviewMarker))) {
    if (reviewMarker) fs.writeFileSync(reviewMarker, '');
    const list = code.slice(0, 10).join(', ') + (code.length > 10 ? ` (+${code.length - 10} file)` : '');
    tasks.push(
      `Review: this turn edited code: ${list}. ` +
      'If the change is significant (not just text/copy, a single config, rename, format, log/comment, typo, or a small isolated function): add one line suggesting a review with the aidlc:review skill ' +
      '(recommend opening a new session to avoid bias), and if the feature has no test cases for this part yet, suggest aidlc:testcase. If already suggested in this session, skip it.'
    );
  }
  const info = code.length && projectDocs(input.cwd);
  if (info && info.services.length && !servicesRead(entries, input.cwd, info)) {
    tasks.push(
      `Docs: this turn edited code but the session does not appear to have read ${info.abs}/services/ (services with documents: ${info.services.join(', ')}). ` +
      'If the service just edited is not in the list, a subagent has read them instead, or the user has explicitly said that reading is not needed, skip this. Otherwise: ' +
      `read ${RETRO_LOG_GUIDE} and write a \`docs-rule\` retro log (session ${String(input.session_id || 'unknown').slice(0, 8)}), without asking the user; ` +
      'then read the documents of the service, re-check the changes just made and tell the user if anything goes against the conventions.'
    );
  }
  // Retro only when this turn re-edits a file edited in an earlier turn — a sign the user asked to redo the output.
  if (files.some((f) => before.has(f)) && usedAidlcSkill(entries)) {
    tasks.push(
      'Retro: this turn re-edited a file edited earlier; if the latest user message corrects, criticizes or asks to redo output (documents/code) produced by an aidlc skill ' +
      `→ read ${RETRO_LOG_GUIDE} and write a retro log (session ${String(input.session_id || 'unknown').slice(0, 8)}), without asking the user.`
    );
  }
  if (!tasks.length) return;
  out({
    decision: 'block',
    reason: `AIDLC: ${tasks.map((t, i) => `(${i + 1}) ${t}`).join(' ')} Skip any item that does not apply; if none applies → end immediately, say nothing more.`,
  });
}

const handlers = {
  'session-start': sessionStart, 'pre-tool-use': preToolUse, stop,
};

let raw = '';
process.stdin.on('data', (d) => { raw += d; });
process.stdin.on('end', () => {
  try {
    const handler = handlers[process.argv[2]];
    if (handler) handler(raw.trim() ? JSON.parse(raw) : {});
  } catch (_) { /* do not block the session when the hook fails */ }
  process.exit(0);
});
