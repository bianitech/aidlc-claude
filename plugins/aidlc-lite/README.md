# aidlc-lite — Lightweight AI Development Lifecycle for Claude Code

A plugin that helps Claude follow a documented workflow: understand the project (steering) → requirements → design → tasks → code → test cases → review. Designed for **a single project** (not a monorepo or multi-project system). All documents for a feature live in one flat directory.

The plugin does not generate SRS/BD documents. Projects that already have SRS, BD or other requirement documents can still pass them as input.

| Skill | Command | When to use |
|-------|---------|-------------|
| `spec-dev` | `/aidlc-lite:spec-dev` | Create steering; write requirements → design → tasks then code; bug fixes, change requests, small features |
| `testcase` | `/aidlc-lite:testcase` | Generate test cases from any requirement source; export Excel |
| `review` | `/aidlc-lite:review` | Review code, generate a report with checklists for devs and tech leads |
| `retro` | `/aidlc-lite:retro` | Update perspectives from retro logs (auto-logged when you correct Claude's output); record feedback for the plugin owner |

Typing a command is not required: speak naturally ("create a spec for the login screen", "review the code I just changed") and Claude picks the matching skill.

---

## 1. Installation

**Requirements**

- Node.js (runs the plugin's hooks).
- Python 3 — runs document check scripts; Excel test case export also needs `pip install openpyxl`.

### Try without installing (single session)

`--plugin-dir` takes the plugin root directory (containing `.claude-plugin/plugin.json`), not a git URL:

```bash
# Vietnamese version
claude --plugin-dir <ai-skills>/source/plugins/aidlc-lite

# English version
claude --plugin-dir <ai-skills>/dict/claude/plugins/aidlc-lite
```

### Install at project scope (CLI and VS Code extension)

The marketplace is named `biani-aidlc`, hosted at `https://github.com/bianitech/aidlc-claude.git` (or the `dict/claude` directory of `ai-skills`). Pick one option.

**Option 1: CLI.** Run in your terminal at the root of the project:

```bash
claude plugin marketplace add https://github.com/bianitech/aidlc-claude.git --scope project
claude plugin install aidlc-lite@biani-aidlc --scope project
```

**Option 2: UI.** Open the project, then:

1. Open Manage Plugins (or type `/plugins` in a Claude session).
2. Under **Marketplaces**, add the marketplace using the path to the directory containing `.claude-plugin/` (`dict/claude`), or the repo's git URL.
3. Under **Plugins**, select `aidlc-lite`, click **Install**, and choose **project** scope.

- Configuration is written to `.claude/settings.json`. Commit this file to share with the team.
- Prefer the git URL for teams. Local paths only work on machines with that exact path.
- For personal use in this project only: replace `--scope project` with `--scope local` (written to `.claude/settings.local.json`).
- Installed via terminal while a Claude session is open: run `/reload-plugins` to load it without restarting.
- Update when a new version is released: `claude plugin marketplace update biani-aidlc`. Local marketplaces are read in place and take effect on the next session or after `/reload-plugins`.

### After installing

Enable only one of `aidlc` or `aidlc-lite` per project: enabling both causes hooks to run twice and overlapping skills to compete.

Type `/aidlc-lite:` to see the 4 commands. Type `/hooks` to confirm the plugin's hooks are loaded.

---

## 2. Quick start

1. **(Optional) Create config.** Copy [`shared/aidlc.config.yml`](shared/aidlc.config.yml) to the project root, keeping only the keys you want to override. Without it, defaults are used.
2. **Create steering for the project** (once, updated when the project evolves):
   ```text
   /aidlc-lite:spec-dev create steering for this project
   ```
   Claude analyzes the code/README, drafts `product.md` → `tech.md` → `structure.md` at the rules/pattern level (specific cases split into `details/`), stopping at each file for your approval.
3. **Build your first feature** — see [section 5](#5-typical-workflows).

---

## 3. Configuration — `aidlc.config.yml`

Placed at the project root. All paths are relative to the project root.

| Key | Default | Meaning |
|-----|---------|---------|
| `specs_dir` | `docs/specs` | Root containing all specs |
| `steering_dir` | `docs/steering` | Project steering: `product.md` (entry point), `tech.md`, `structure.md`, optional `details/` |
| `template_dir` | `docs/templates` | Project templates: `testcase.xlsx` (Excel export), `testcase.md` (test case file structure) |
| `perspective_dir` | `docs/perspectives` | Project perspective files (see [section 6](#6-perspective--project-viewpoints)) |
| `retro_dir` | `docs/retro` | Retro logs and feedback for the plugin owner (see [section 6.1](#61-retro--auto-updating-perspectives)) |
| `review_impact_analysis` | `false` | `aidlc-lite:review` analyzes impact scope of code changes (`true` enables the "Impact scope" table in reports) |

Example overriding only the specs directory:

```yaml
specs_dir: specs
```

---

## 4. Spec directory structure

Each feature is a spec directory containing all of its documents directly.

```
{specs_dir}/
└── article-management/              # one spec = one feature
    ├── requirements.md              # (aidlc-lite:spec-dev)
    ├── design.md
    ├── tasks.md
    ├── plan_{plan}.md               # quick flow: small feature
    ├── fixbug_{bug}.md              # quick flow: bug fix
    ├── cr_{cr}.md                   # quick flow: change request
    ├── testcases/                   # (aidlc-lite:testcase)
    └── reviews/
        └── {task}-YYMMDD-HHmm.md    # (aidlc-lite:review)
```

**General rules**

- Every document (including test cases, reviews, bug fixes) belongs to a spec. If you do not name one, Claude finds a matching spec or creates a new one and reports its name. Exception: reviewing in a repo without a specs directory — Claude asks where to save the report.
- Each spec has one set of requirements/design/tasks. Work large enough to implement separately → create a separate spec.
- Existing documents (SRS, BD, BRD, wireframes…) can be placed in the spec directory or passed directly to Claude. `requirements.md` is still written in full, with the source recorded in `based-on`.

---

## 5. Typical workflows

### 5.1. New feature

```text
/aidlc-lite:spec-dev create spec for article management
```

Claude drafts `requirements.md` → `design.md` → `tasks.md`, **stopping at each step for your confirmation**. Then:

```text
/aidlc-lite:spec-dev implement tasks of article-management
```

### 5.2. Bug fix, change request, small feature (Quick Flow)

```text
fix bug: cannot save article when title contains emoji
```

Claude drafts a single file (`fixbug_{bug}.md`, `cr_{cr}.md` or `plan_{plan}.md`) in the matching spec directory and waits for approval before coding. If the actual scope turns out larger than expected, Claude suggests switching to the full spec flow.

Very small changes (text tweak, obvious single condition) → Claude edits directly without creating a file.

### 5.3. Test cases

```text
/aidlc-lite:testcase write test cases for article-management
/aidlc-lite:testcase export excel test cases for article-management
```

Claude reads every requirement source you provide (files, URLs, prompts, mockups) and documents in the spec directory, writing to `{spec}/testcases/{name}.md` (edited in place on updates; Excel exports are `{name}-{version}.xlsx`). Claude chooses how to split files (whole spec or per business group) and reports it. If `{template_dir}/testcase.xlsx` exists, Excel uses that template.

### 5.4. Review

```text
/aidlc-lite:review review the code just written for article-management
```

The report has 3 parts: **Code Review** (verified issues found by AI), **Domain Review** (checklist for devs), **Architecture Review** (system-level checklist for tech leads, or devs when not using MRs). After fixing, say "review again" → Claude updates the same report and keeps history per round. Impact scope analysis is off by default; enable with `review_impact_analysis: true` in `aidlc.config.yml`. File names follow review scope:

| Scope | File name |
|-------|-----------|
| One feature | `{feature-name}-YYMMDD-HHmm.md` |
| Whole spec | `full-...` |
| Per `plan_{plan}.md` | `plan-{plan}-...` |
| Per CR / bug fix | `cr-{cr}-...` / `fixbug-{bug}-...` |

Review in a **new session**: the session that wrote the code has a hard time spotting its own mistakes.

---

## 6. Perspective — project viewpoints

Perspectives are team notes on **how to write** each document type: focus areas, level of detail, terminology, common mistakes. Claude reads the matching file right before drafting that document. Missing file → skipped.

Besides `retro` (section 6.1), skills can update perspectives when needed and always report what was written.

| File in `{perspective_dir}/` | Applies to |
|------------------------------|------------|
| `steering.md` | `product.md`, `tech.md`, `structure.md` |
| `spec/requirements.md`, `spec/design.md`, `spec/task.md` | requirements, design, tasks |
| `spec/plan.md`, `spec/cr.md`, `spec/fixbug.md` | Quick Flow |
| `testcase.md` | Test cases |
| `review.md` | Review report |

**Precedence on conflict:** your request in the session → mandatory skill rules (format, template, gates) → requirement/spec/steering docs → perspective → skill default guidance.

Perspectives are not a source of business requirements: Claude does not add or remove requirements based on a perspective.

Example `docs/perspectives/review.md`:

```markdown
- Prioritize authorization checks on every mutating API.
- Queries inside loops are always ❌ Required.
- Extra checklist:
  - [ ] Logs must not contain user phone numbers or emails.
```

### 6.1. Retro — auto-updating perspectives

When you correct, criticize or ask Claude to redo output (documents or code) produced by an `aidlc-lite` skill, Claude automatically writes a retro log to `{retro_dir}/{date}-{session}.yml` without asking. Each issue records its root cause, lesson, and target:

| Root cause | Target |
|------------|--------|
| Project-specific convention | Matching perspective file |
| Missing skill guidance, or guidance exists but Claude did not follow it | `{retro_dir}/feedback.md` for the plugin owner |
| Feature-specific or requirement error | Logged only |

Retro logs do **not** modify perspectives automatically. To apply them, run:

```text
/aidlc-lite:retro
```

Claude reads unprocessed issues (`status: new`), updates perspectives, writes anonymized feedback, and marks entries `applied` / `skipped` so they are not scanned again. The plugin owner collects `feedback.md` from projects.

### 6.2. Default viewpoints and readers per document

Each document is written from a specific viewpoint for a specific audience to accomplish a concrete job. This table is for reference; the actual instructions live in each skill's flow. If your project has different readers, record it in the matching perspective file.

| Document | Viewpoint | Primary reader | Secondary reader | Reader's goal | Reader's prior knowledge |
|----------|-----------|----------------|------------------|---------------|--------------------------|
| Steering `tech.md`, `structure.md` | Tech lead / architect describing current standards | Dev | AI agent, tech lead from another project | Understand system and conventions to code to standard | New dev: knows the stack; does not know project architecture or conventions |
| Steering `product.md` | BA / PO describing the business domain | Dev | AI agent, QA | Understand domain and actors before reading specs or coding | New dev: knows the stack; does not know the domain |
| `requirements.md` | Project BA describing observable behavior | Dev / executing AI | QA | Know exactly what to build and acceptance criteria | Has read steering; does not know feature requirements |
| `design.md` | Project senior dev | Dev / implementing AI | Tech lead reviewer | Implement design accurately; tech lead approves technical direction | Has read steering and `requirements.md`; knows the codebase |
| `tasks.md` | Tech lead assigning work | Executing AI agent / dev | — | Execute tasks in order and know when done | No drafting-session context; only has steering, `requirements.md`, `design.md` |
| `plan_{plan}.md` | Dev proposing an approach | Plan approver | Executing AI | Approve approach, then execute | Knows codebase and requirements; does not know chosen approach |
| `fixbug_*.md` | Investigating dev: symptom → root cause → fix | Tech lead reviewer | QA retest | Approve fix; QA knows what to retest and impact area | Knows system; does not know this bug or root cause |
| `cr_*.md` | BA / dev describing changes vs original | CR approver (PM, customer) | Dev, QA | Decide approval; dev and QA know what changes | Knows original spec; does not know change details |
| Test cases | QA designer acting as end user | Executing tester | Dev, accepting customer | Run steps and verify pass/fail | Knows how to use the app; does not know the code |
| Review report | Per section: reviewer (Code Review), dev checklist (Domain Review), system-level prompts (Architecture Review) | Dev (Code Review, Domain Review); tech lead, or dev without MR (Architecture Review) | — | Dev fixes findings and self-checks; reviewer knows what to inspect and decides merge | Dev knows the code change; reviewer knows the system, may not have read the diff |

---

## 7. Automatic behavior (hooks)

The plugin installs 4 hooks (SessionStart, PreToolUse, PostToolUse, Stop) that run in every Claude Code session with the plugin enabled:

| When | What the plugin does |
|------|----------------------|
| Session starts | Injects rules: prioritize AIDLC workflow, treat steering files as project rules (CLAUDE.md and project rules still win on conflict) |
| Session starts, repo has steering directory | Injects steering file list, reminds Claude to read steering before analyzing, designing, or coding — even for small changes |
| Claude is about to edit a code file while steering is unread | Blocks that edit (once per session) and lists the steering files to read |
| Claude just created `{specs_dir}/{spec}/tasks.md` | Reminds Claude to ask you once whether to create test cases |
| End of turn with code edits | For significant changes, suggests review and test cases; small changes are skipped |
| End of turn with code edits while steering was never read | Writes a steering-violation retro log (silently), reads steering, re-checks the changes and reports any conflicts |
| End of turn with file edits in an `aidlc-lite` skill session | If you corrected skill output, writes a retro log (silently) — see [section 6.1](#61-retro--auto-updating-perspectives) |

Each suggestion is asked only once — decline and Claude will not repeat it. The Stop hook adds one short Claude turn whenever code is edited, or files are edited in a session using an `aidlc-lite` skill.

To disable all automatic behavior: disable the plugin via `/plugin`.

---

## 8. FAQ

**Claude does not pick the right skill?** Invoke it directly (`/aidlc-lite:spec-dev`, ...) or say "use the aidlc-lite:spec-dev skill".

**Want to stop at a draft without coding?** Spec flow and Quick Flow always stop for approval. Just do not confirm the next step.

**Already have old docs in another layout?** The plugin reads/writes using the layout in [section 4](#4-spec-directory-structure). Move existing docs into `{specs_dir}/{spec}/...` before using it.

**Steering contradicts CLAUDE.md?** CLAUDE.md and project rules win; non-conflicting parts of steering still apply.
