# BIANI AI-DLC — Claude Code Marketplace

English | [Tiếng Việt](README.vi.md)

A Claude Code plugin marketplace for documented agentic coding: Claude drafts specs and plans, waits for your approval, and only then writes code.

## Plugins

Enable only **one** plugin per project. Enabling both causes hooks to run twice and skills to overlap.

- [`aidlc`](plugins/aidlc/README.md) (current): works for both multi-service systems and single projects. Use the full workflow (SRS, BD, per-service DD, architecture, technical decisions) on larger systems, or skip optional docs to keep a single project lightweight while still able to scale on the same layout.
- [`aidlc-lite`](plugins/aidlc-lite/README.md) (legacy): aimed at single projects, small teams, or solo developers who want the simplest setup. You describe the project in steering files (`product.md`, `tech.md`, `structure.md`), write three files per feature (`requirements.md`, `design.md`, `tasks.md`), and handle bugs or small CRs in a single file.

| Criterion | `aidlc` (current) | `aidlc-lite` (legacy) |
| --- | --- | --- |
| Best for | Any project size (skip optional docs for single projects or solo work) | Single projects wanting the simplest setup, or teams already on the old layout |
| Foundation docs | SRD, per-service TDD (SAD and playbook optional) | Steering: `product.md`, `tech.md`, `structure.md` |
| Feature docs | SRS required; BD, API contract, DB design, Detail Design optional | `requirements.md`, `design.md`, `tasks.md` |
| Change requests and bug fixes | Separate change record; SRS, API, and DB docs update when closing the change | One `cr_*.md` or `fixbug_*.md` file in the feature folder |
| Testing | Test cases (required); cross-feature test suites and test plan (optional) | Test cases |
| Technical decisions | SDD, RFC, ADR (optional) | None |
| File exports | Word (SRS, BD), Excel (test cases) | Excel (test cases) |
| Number of skills | 7 | 4 |

For a new project, pick [`aidlc`](plugins/aidlc/README.md). Pick [`aidlc-lite`](plugins/aidlc-lite/README.md) if you are working on a single project and want the lightest possible workflow, or if you already use the legacy layout.

### Plugin documentation

| Plugin | English | Tiếng Việt |
| --- | --- | --- |
| `aidlc` (current) | [README](plugins/aidlc/README.md) · [Process](plugins/aidlc/docs/en/process.md) · [Documents](plugins/aidlc/docs/en/documents.md) · [Usage](plugins/aidlc/docs/en/usage.md) | [README](plugins/aidlc/docs/vi/README.vi.md) · [Quy trình](plugins/aidlc/docs/vi/process.md) · [Tài liệu](plugins/aidlc/docs/vi/documents.md) · [Hướng dẫn](plugins/aidlc/docs/vi/usage.md) |
| `aidlc-lite` (legacy) | [README](plugins/aidlc-lite/README.md) · [Documents](plugins/aidlc-lite/docs/en/documents.md) · [Usage](plugins/aidlc-lite/docs/en/usage.md) | [README](plugins/aidlc-lite/docs/vi/README.vi.md) · [Tài liệu](plugins/aidlc-lite/docs/vi/documents.md) · [Hướng dẫn](plugins/aidlc-lite/docs/vi/usage.md) |

---

## 1. Install a plugin

### Requirements

- Claude Code or the Claude VS Code extension
- Node.js to run the plugin hooks
- Python 3 to run document validation scripts. Optional packages when needed: `python-docx` (Word export), `openpyxl` (Excel export), `beautifulsoup4` (HTML wireframe marking)

### Install

```bash
claude plugin marketplace add https://github.com/bianitech/aidlc-claude.git
claude plugin install aidlc@biani-aidlc        # or aidlc-lite@biani-aidlc
```

If you already have a Claude session open, run `/reload-plugins` to load the plugin.

To share the setup with your team, add `--scope project` to both commands and commit `.claude/settings.json`.

### Update

```bash
claude plugin marketplace update biani-aidlc
```

Then run `/reload-plugins` or open a new session.

Skills read files from the plugin cache, which triggers read-permission prompts. To allow them once (required for non-interactive `claude -p`), add this to `.claude/settings.json`:

```json
{ "permissions": { "allow": ["Read(~/.claude/plugins/cache/biani-aidlc/**)"] } }
```

---

## 2. Install recommended rules (optional)

Rules apply in every conversation. They are not bundled with the plugins, so install them once at user scope if you want them:

| Rule | Purpose |
| --- | --- |
| [communication.md](rules/communication.md) | Reply in the user's language; keep filenames and identifiers in English; keep answers concise |
| [coding-principles.md](rules/coding-principles.md) | Follow project structure, KISS, DRY, SRP, YAGNI, and coding conventions |
| [context-optimization.md](rules/context-optimization.md) | Do not re-invoke a skill already loaded in the conversation |
| [git-safety.md](rules/git-safety.md) | Never change local or remote git state without an explicit request and confirmation |
| [karpathy-coding-guideline.md](rules/karpathy-coding-guideline.md) | Load `karpathy-guidelines` (if installed) before writing, editing, reviewing, or designing code |

```bash
git clone --depth 1 https://github.com/bianitech/aidlc-claude.git /tmp/aidlc
mkdir -p ~/.claude/rules && cp /tmp/aidlc/rules/*.md ~/.claude/rules/
```

Delete any file from `~/.claude/rules/` that you don't want.
