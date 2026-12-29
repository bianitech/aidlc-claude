// Self-check for aidlc-hooks.js. Run: node hooks/aidlc-hooks.test.js
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const script = path.join(__dirname, 'aidlc-hooks.js');
const run = (arg, obj) => execFileSync('node', [script, arg], { input: typeof obj === 'string' ? obj : JSON.stringify(obj) }).toString();
const jsonl = (rows) => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'aidlc-')), 't.jsonl');
  fs.writeFileSync(f, rows.map((r) => JSON.stringify(r)).join('\n'));
  return f;
};
const user = (content) => ({ type: 'user', message: { role: 'user', content } });
const tool = (name, file_path) => ({ type: 'assistant', message: { content: [{ type: 'tool_use', name, input: { file_path } }] } });

// SessionStart
assert(JSON.parse(run('session-start', {})).hookSpecificOutput.additionalContext.includes('aidlc-lite:spec-dev'));

// PostToolUse
const specRepo = fs.mkdtempSync(path.join(os.tmpdir(), 'aidlc-repo-'));
const post = (file, cwd = specRepo) => run('post-tool-use', { cwd, tool_input: { file_path: path.join(cwd, file) } });
let o = post('docs/specs/article/tasks.md');
assert(o.includes('/docs/specs/article/testcases/') && o.includes('aidlc-lite:testcase'), 'default specs: ' + o);
assert.strictEqual(post('docs/specs/article/design.md'), '');
assert.strictEqual(post('docs/specs/tasks.md'), '');
assert.strictEqual(post('tasks.md'), '');
fs.writeFileSync(path.join(specRepo, 'aidlc.config.yml'), 'specs_dir: my-specs\n');
assert(post('my-specs/a/tasks.md').includes('/my-specs/a/testcases/'), 'specs_dir from config');
assert.strictEqual(post('docs/specs/article/tasks.md'), '');

// Stop
const withCode = jsonl([
  user('edit code'),
  tool('Edit', 'D:\\proj\\src\\a.ts'),
  user([{ type: 'tool_result', content: 'ok' }]),
  tool('Write', 'D:/proj/docs/x.md'),
]);
o = run('stop', { transcript_path: withCode });
assert(JSON.parse(o).decision === 'block' && o.includes('D:/proj/src/a.ts') && !o.includes('x.md'), 'code turn: ' + o);
assert.strictEqual(run('stop', { stop_hook_active: true, transcript_path: withCode }), '');
const docOnlyTurn = jsonl([user('edit code'), tool('Edit', '/p/src/a.ts'), user('now edit doc'), tool('Write', '/p/docs/x.md')]);
assert.strictEqual(run('stop', { transcript_path: docOnlyTurn }), '');

// Stop — retro: session used an aidlc-lite skill (Skill tool or /aidlc-lite:* command) and this turn edited a file
const skill = (name) => ({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Skill', input: { skill: name } }] } });
const viaSkill = jsonl([user('write fixbug'), skill('aidlc-lite:spec-dev'), tool('Write', '/p/fixbug_a.md'), user('missing null case, fix it'), tool('Edit', '/p/fixbug_a.md')]);
o = run('stop', { transcript_path: viaSkill, session_id: 'abcdef123456' });
assert(o.includes('Retro:') && o.includes('session abcdef12') && o.includes('skills/retro/references/log.md') && !o.includes('Review:'), 'retro doc: ' + o);
const viaCommand = jsonl([user('<command-name>/aidlc-lite:testcase</command-name>'), tool('Write', '/p/src/a.ts'), user('fix it'), tool('Edit', '/p/src/a.ts')]);
o = run('stop', { transcript_path: viaCommand });
assert(o.includes('(1) Review:') && o.includes('(2) Retro:'), 'retro + review: ' + o);
assert.strictEqual(run('stop', { transcript_path: jsonl([skill('aidlc-lite:retro'), user('x'), tool('Edit', '/p/docs/perspectives/review.md')]) }), '');
// Retro only when re-editing a file edited in an earlier turn
assert.strictEqual(run('stop', { transcript_path: jsonl([user('write fixbug'), skill('aidlc-lite:spec-dev'), tool('Write', '/p/fixbug_a.md'), user('write next'), tool('Write', '/p/fixbug_b.md')]) }), '');
// Review suggested only once per session
const rsid = 'review-' + Date.now();
assert(run('stop', { transcript_path: withCode, session_id: rsid }).includes('Review:'), 'first review');
assert.strictEqual(run('stop', { transcript_path: withCode, session_id: rsid }), '', 'review only once');

// Steering: repo with docs/steering -> inject on session start, block code edit once, Stop writes violation retro
const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'aidlc-repo-'));
fs.mkdirSync(path.join(repo, 'docs', 'steering', 'details'), { recursive: true });
fs.writeFileSync(path.join(repo, 'docs', 'steering', 'product.md'), 'x');
fs.writeFileSync(path.join(repo, 'docs', 'steering', 'details', 'tech.md'), 'x');
const noSteering = fs.mkdtempSync(path.join(os.tmpdir(), 'aidlc-repo-'));
const readSteering = { type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Read', input: { file_path: path.join(repo, 'docs', 'steering', 'product.md') } }] } };
const empty = jsonl([user('add button')]);
const afterRead = jsonl([user('add button'), readSteering]);

o = JSON.parse(run('session-start', { cwd: repo })).hookSpecificOutput.additionalContext;
assert(o.includes('/docs/steering`') && o.includes('/docs/steering/product.md') && o.includes('details/tech.md') && o.includes('MUST read steering') && o.includes('product.md'), 'ss steering: ' + o);
assert(!JSON.parse(run('session-start', { cwd: noSteering })).hookSpecificOutput.additionalContext.includes('AIDLC steering'));

const sid = 'test-' + Date.now();
const pre = (file, transcript, session_id = sid) =>
  run('pre-tool-use', { cwd: repo, session_id, transcript_path: transcript, tool_name: 'Edit', tool_input: { file_path: path.join(repo, file) } });
assert.strictEqual(pre('src/a.ts', afterRead, sid + 'r'), '');
assert.strictEqual(pre('docs/x.md', empty), '');
assert.strictEqual(pre('docs/retro/2026-12-16-abc.yml', empty), '', 'retro log is not code');
o = pre('src/a.ts', empty);
assert(JSON.parse(o).hookSpecificOutput.permissionDecision === 'deny' && o.includes('/docs/steering/product.md'), 'pre deny: ' + o);
assert.strictEqual(pre('src/a.ts', empty), '', 'block only once per session');
assert.strictEqual(run('pre-tool-use', { cwd: repo, session_id: sid + 'o', transcript_path: empty, tool_input: { file_path: path.join(noSteering, 'a.ts') } }), '');

const codeNoRead = jsonl([user('add button'), tool('Edit', path.join(repo, 'src', 'a.ts'))]);
o = run('stop', { cwd: repo, transcript_path: codeNoRead, session_id: 'abcdef123456' });
assert(o.includes('Steering:') && o.includes('session abcdef12'), 'stop steering: ' + o);
const codeAfterRead = jsonl([user('add button'), readSteering, tool('Edit', path.join(repo, 'src', 'a.ts'))]);
assert(!run('stop', { cwd: repo, transcript_path: codeAfterRead }).includes('Steering:'));

// Broken input / missing file -> silent, exit 0
assert.strictEqual(run('stop', 'not json'), '');
assert.strictEqual(run('stop', { transcript_path: '/does/not/exist.jsonl' }), '');

// Stop: retro log .yml inside {retro_dir} is not treated as code
assert.strictEqual(run('stop', { cwd: repo, transcript_path: jsonl([user('write retro'), tool('Write', path.join(repo, 'docs', 'retro', 'x.yml'))]) }), '', 'retro log stop');
assert(run('stop', { cwd: repo, transcript_path: jsonl([user('edit config'), tool('Write', path.join(repo, 'ci.yml'))]) }).includes('Review:'), 'yml outside retro_dir is still code');

console.log('ALL PASS');
