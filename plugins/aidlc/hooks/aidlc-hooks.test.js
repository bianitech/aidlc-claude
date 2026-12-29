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
assert(JSON.parse(run('session-start', {})).hookSpecificOutput.additionalContext.includes('aidlc:develop'));

// Stop
let o;
const withCode = jsonl([
  user('sửa code đi'),
  tool('Edit', 'D:\\proj\\src\\a.ts'),
  user([{ type: 'tool_result', content: 'ok' }]),
  tool('Write', 'D:/proj/docs/x.md'),
]);
o = run('stop', { transcript_path: withCode });
assert(JSON.parse(o).decision === 'block' && o.includes('D:/proj/src/a.ts') && !o.includes('x.md'), 'code turn: ' + o);
assert.strictEqual(run('stop', { stop_hook_active: true, transcript_path: withCode }), '');
const docOnlyTurn = jsonl([user('sửa code'), tool('Edit', '/p/src/a.ts'), user('giờ sửa doc'), tool('Write', '/p/docs/x.md')]);
assert.strictEqual(run('stop', { transcript_path: docOnlyTurn }), '');

// Stop — retro: the session used an aidlc skill (Skill tool or /aidlc:* command) and this turn edited files
const skill = (name) => ({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Skill', input: { skill: name } }] } });
const viaSkill = jsonl([user('viết fixbug'), skill('aidlc:develop'), tool('Write', '/p/fixbug_a.md'), user('thiếu case null, sửa lại'), tool('Edit', '/p/fixbug_a.md')]);
o = run('stop', { transcript_path: viaSkill, session_id: 'abcdef123456' });
assert(o.includes('Retro:') && o.includes('session abcdef12') && o.includes('skills/retro/references/log.md') && !o.includes('Review:'), 'retro doc: ' + o);
const viaCommand = jsonl([user('<command-name>/aidlc:spec</command-name>'), tool('Write', '/p/src/a.ts'), user('sửa lại'), tool('Edit', '/p/src/a.ts')]);
o = run('stop', { transcript_path: viaCommand });
assert(o.includes('(1) Review:') && o.includes('(2) Retro:'), 'retro + review: ' + o);
assert.strictEqual(run('stop', { transcript_path: jsonl([skill('aidlc:retro'), user('x'), tool('Edit', '/p/.aidlc/perspectives/review.md')]) }), '');
// Retro only when re-editing a file edited in an earlier turn
assert.strictEqual(run('stop', { transcript_path: jsonl([user('viết fixbug'), skill('aidlc:develop'), tool('Write', '/p/fixbug_a.md'), user('viết tiếp'), tool('Write', '/p/fixbug_b.md')]) }), '');
// Review is suggested only once per session
const rsid = 'review-' + Date.now();
assert(run('stop', { transcript_path: withCode, session_id: rsid }).includes('Review:'), 'first review');
assert.strictEqual(run('stop', { transcript_path: withCode, session_id: rsid }), '', 'review only once');

// Project documents: repo has docs/README.md with `id: DOCS` → loaded at session start, code edit blocked once, Stop logs the violation to retro
const mkRepo = (readme, services = []) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aidlc-repo-'));
  fs.mkdirSync(path.join(dir, 'docs'));
  if (readme) fs.writeFileSync(path.join(dir, 'docs', 'README.md'), readme);
  for (const s of services) {
    fs.mkdirSync(path.join(dir, 'docs', 'services', s), { recursive: true });
    fs.writeFileSync(path.join(dir, 'docs', 'services', s, 'README.md'), 'x');
  }
  return dir;
};
const DOCS = '---\nid: DOCS\n---\nREADME-CONTENT';
const repo = mkRepo(DOCS, ['api']);
const otherDocs = mkRepo('# Tài liệu riêng của repo', ['api']);
const noServices = mkRepo(DOCS);
const input = (name, i) => ({ type: 'assistant', message: { content: [{ type: 'tool_use', name, input: i }] } });
const read = input('Read', { file_path: path.join(repo, 'docs', 'services', 'api', 'README.md') });
const empty = jsonl([user('thêm nút')]);
const after = (entry) => jsonl([user('thêm nút'), entry]);

o = JSON.parse(run('session-start', { cwd: repo })).hookSpecificOutput.additionalContext;
assert(o.includes('/docs`') && o.includes('README-CONTENT'), 'session-start docs: ' + o);
assert(!JSON.parse(run('session-start', { cwd: otherDocs })).hookSpecificOutput.additionalContext.includes('Tài liệu riêng'), 'docs not from AIDLC');

let n = 0;
const pre = (file, transcript, cwd = repo, session_id = `test-${Date.now()}-${n++}`) =>
  run('pre-tool-use', { cwd, session_id, transcript_path: transcript, tool_name: 'Edit', tool_input: { file_path: path.join(cwd, file) } });
const same = 'same-' + Date.now();
o = pre('src/a.ts', empty, repo, same);
assert(JSON.parse(o).hookSpecificOutput.permissionDecision === 'deny' && o.includes('/docs/services/{service}/README.md') && o.includes('api'), 'pre deny: ' + o);
assert.strictEqual(pre('src/a.ts', empty, repo, same), '', 'block only once per session');
for (const [label, entry] of Object.entries({
  read,
  'bash relative': input('Bash', { command: 'cat docs/services/api/README.md' }),
  'git bash': input('Bash', { command: `cat /d/x/${path.basename(repo)}/docs/services/api/README.md` }),
})) assert.strictEqual(pre('src/a.ts', after(entry)), '', label);
assert(pre('src/a.ts', after(input('Bash', { command: 'cat old-docs/services/a.md' }))), 'another directory does not count');
assert(pre('src/a.ts', after(input('Read', { file_path: path.join(repo, 'docs', 'README.md') }))), 'reading only docs/README.md is not enough');
for (const f of ['docs/x.md', 'docs/interfaces/ui/a.html', '.aidlc/retro/a.yml']) assert.strictEqual(pre(f, empty), '', f + ' is not code');
assert.strictEqual(pre('src/a.ts', empty, otherDocs), '', 'docs not from AIDLC');
assert.strictEqual(pre('src/a.ts', empty, noServices), '', 'no service documents yet');
assert.strictEqual(pre('src/a.ts', '/khong/ton/tai.jsonl'), '', 'no transcript, no block');
assert.strictEqual(run('pre-tool-use', { cwd: repo, session_id: 'out-' + Date.now(), transcript_path: empty, tool_input: { file_path: path.join(otherDocs, 'a.ts') } }), '', 'file outside the repo');

const custom = mkRepo();
fs.mkdirSync(path.join(custom, '.aidlc'));
fs.writeFileSync(path.join(custom, '.aidlc', 'config.yml'), 'docs_dir: "tai-lieu" # ghi chú\n');
fs.renameSync(path.join(custom, 'docs'), path.join(custom, 'tai-lieu'));
fs.writeFileSync(path.join(custom, 'tai-lieu', 'README.md'), DOCS);
assert(run('session-start', { cwd: custom }).includes('README-CONTENT'), 'docs_dir in config');

const edit = tool('Edit', path.join(repo, 'src', 'a.ts'));
o = run('stop', { cwd: repo, transcript_path: after(edit), session_id: 'abcdef123456' });
assert(o.includes('Docs:') && o.includes('docs-rule') && o.includes('session abcdef12'), 'stop docs: ' + o);
assert(!run('stop', { cwd: repo, transcript_path: jsonl([user('thêm nút'), read, edit]) }).includes('Docs:'));

// Broken input / missing file → silent, exit 0
assert.strictEqual(run('stop', 'not json'), '');
assert.strictEqual(run('stop', { transcript_path: '/khong/ton/tai.jsonl' }), '');

// Stop: files in .aidlc/ are not treated as code
assert.strictEqual(run('stop', { cwd: repo, transcript_path: jsonl([user('ghi retro'), tool('Write', path.join(repo, '.aidlc', 'retro', 'x.yml'))]) }), '', 'retro log stop');
assert(run('stop', { cwd: repo, transcript_path: jsonl([user('sửa config'), tool('Write', path.join(repo, 'ci.yml'))]) }).includes('Review:'), 'yml outside .aidlc is still code');

console.log('ALL PASS');
