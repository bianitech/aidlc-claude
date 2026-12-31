# aidlc — AI Development Lifecycle for Claude Code

English | [Tiếng Việt](docs/vi/README.vi.md)

## Table of contents

- [Introduction](#introduction)
  - [What problem this plugin solves](#what-problem-this-plugin-solves)
  - [Choosing between aidlc and aidlc-lite](#choosing-between-aidlc-and-aidlc-lite)
  - [Skills](#skills)
  - [Which doc to read next](#which-doc-to-read-next)
- [1. Installation](#1-installation)
  - [1.1. Requirements](#11-requirements)
  - [1.2. Install the plugin](#12-install-the-plugin)
  - [1.3. Verify and update](#13-verify-and-update)
  - [1.4. Install recommended rules](#14-install-recommended-rules)
- [2. Quick start](#2-quick-start)
- [3. Document structure](#3-document-structure)
- [4. Project customization](#4-project-customization)
- [5. Automatic behavior (hooks)](#5-automatic-behavior-hooks)
- [6. FAQ](#6-faq)

## Introduction

`aidlc` is a concrete **agentic coding** workflow for Claude Code. Instead of letting AI write code from ad-hoc prompts, your team works through a documented lifecycle: foundation docs, feature specs, test cases, code, and review.

### What problem this plugin solves

Real systems usually span multiple services owned by different teams — for example, an e-commerce platform with a backend API, admin dashboard, storefront web app, and mobile app. A single feature like checkout touches several services at once. Without a shared process, each team interprets requirements differently, and documentation drifts away from what is actually running.

`aidlc` addresses this with four principles:

- **One shared source of truth for every team:** each feature has a single folder holding its SRS, BD, and test cases. Detail Design splits per service, while still linking back to that same SRS.
- **Per-service technical conventions:** each service has its own TDD and playbook. Before editing code, Claude reads that service's docs so the code matches existing structure and conventions.
- **Docs always match the live system:** new work goes into a separate change record. The main docs are updated only after the code is implemented and reviewed.
- **Automated consistency checks:** requirements carry IDs that link across documents. Built-in scripts flag broken links and requirements that have no test cases.

For a single-service project, small team, or solo developer, simply skip the optional docs (such as SAD, BD, DD, Playbook, Test Plan) and keep the core ones; `docs/services/` will just have one subfolder.

### Choosing between `aidlc` and `aidlc-lite`

Both `aidlc` and `aidlc-lite` are concrete **agentic coding** workflows built on the same loop: Claude drafts a document, stops for your approval, and only then writes code.

- **`aidlc`** is the current version, suited for anything from multi-service, multi-team systems to single projects. For large projects or client-facing deliverables, use the full workflow (SRS, BD, per-service DD, architecture, technical decisions). For a single project, small team, or solo work, skip the optional docs to stay lightweight — and you can still scale up later on the same structure.
- **[`aidlc-lite`](plugins/aidlc-lite/README.md)** is the legacy version of `aidlc`, aimed at single projects, small teams, or solo developers, with the advantage of being **simpler to set up and use than `aidlc`**. You describe the project once in a few steering files (domain, stack, code structure), each feature uses three files (`requirements.md`, `design.md`, `tasks.md`), and bugs or small changes use a single file.

| Criterion | `aidlc` (current) | `aidlc-lite` (legacy) |
| --- | --- | --- |
| Best for | Any project size: full workflow for multi-service/multi-team systems, or skip optional docs for single projects, small teams, or solo work | Single projects, small teams, or solo developers who want the simplest setup and usage |
| Foundation docs | SRD, per-service TDD (SAD and playbook optional) | Steering: `product.md`, `tech.md`, `structure.md` |
| Feature docs | SRS required; BD, API contract, DB design, and per-service Detail Design optional | `requirements.md`, `design.md`, `tasks.md` |
| Change requests and bug fixes | Separate change record; SRS, API, and DB docs are updated when closing the change | A single `cr_*.md` or `fixbug_*.md` file inside the feature folder |
| Testing | Test cases (required); cross-feature test suites and test plan (optional) | Test cases |
| Technical decisions | SDD, RFC, ADR (optional) | None |
| File exports | Word (SRS, BD), Excel (test cases) | Excel (test cases) |
| Number of skills | 7 | 4 |
| Trade-off | More folders and concepts (change records, document statuses) | Legacy version; simpler to set up and use, but no SRS/BD and no per-service docs |

Quick guide:

- **Starting a new project:** pick `aidlc`. For a single project, small team, or solo work, just skip the optional docs.
- **Single project where you want the simplest possible setup, or already using the old layout:** you can pick [`aidlc-lite`](plugins/aidlc-lite/README.md).

Enable only **one** of the two plugins per project. Enabling both causes hooks to fire twice and skills to overlap. The two plugins also use different `docs/` layouts and do not auto-migrate between each other. For `aidlc-lite`, see its [README](plugins/aidlc-lite/README.md), [Document Types](docs/en/aidlc-lite/documents.md), and [Skill Usage Guide](docs/en/aidlc-lite/usage.md).

> Projects using the old `aidlc` 0.x layout (`docs/specs`, `docs/steerings`): the plugin does not auto-migrate to the new structure. You can run `/aidlc:foundation` to read old steering files as input for the new foundation docs; old spec files will need to be rewritten as you touch them.

### Skills

| Skill | Command | When to use |
| --- | --- | --- |
| `foundation` | `/aidlc:foundation` | Create and update foundation docs: SRD, SAD, TDD, playbook, data migration, deployment, runbook |
| `spec` | `/aidlc:spec` | Write SRS, BD, API contracts, and DB design for uncoded features; export SRS/BD to Word |
| `develop` | `/aidlc:develop` | Implement features, handle CRs, fix bugs, refactor; write Detail Design; close changes |
| `testcase` | `/aidlc:testcase` | Write manual test cases and test plans for testers; export to Excel |
| `review` | `/aidlc:review` | Review code against SRS, API contracts, and DB design |
| `decision` | `/aidlc:decision` | Compare options (SDD), collect team feedback (RFC), record technical decisions (ADR) |
| `retro` | `/aidlc:retro` | Turn lessons from your corrections of AI output into project perspectives |

You do not have to type the slash command every time. Speak naturally (for example, "write an SRS for the login screen" or "review the code I just changed") and Claude picks the right skill. Use the explicit command if Claude chooses the wrong one.

### Which doc to read next

| Document | Why read it |
| --- | --- |
| [AI-DLC Process](docs/en/aidlc/process.md) | Learn how roles divide work, how AI output gets approved, and how to handle mid-flight requirement changes |
| [Document Types](docs/en/aidlc/documents.md) | Decide which documents your project actually needs, and know where each piece of information belongs so you avoid duplicates |
| [Skill Usage Guide](docs/en/aidlc/usage.md) | See how to invoke each skill day to day, with example prompts and practical guardrails |

---

## 1. Installation

Follow these steps in order: check the requirements (1.1) → install the plugin (1.2) → verify (1.3). Section 1.4 is optional but recommended.

### 1.1. Requirements

- Claude Code or the Claude VS Code extension.
- Node.js to run the plugin hooks.
- Python 3 to run document validation scripts. Install extra packages only when you use these features:
  - Export SRS/BD to Word (DOCX): `pip install python-docx`
  - Export test cases to Excel: `pip install openpyxl`
  - Mark UI components on HTML wireframes: `pip install beautifulsoup4`

### 1.2. Install the plugin

This repo is set up as a Claude marketplace. The instructions below install the plugin in the user scope, available in every project on the machine. You can choose another scope when installing. Each team member installs it on their own machine. Choose **one** of the following three options:

#### Option 1: Command line

Run these two commands from any directory:

```bash
claude plugin marketplace add https://github.com/bianitech/aidlc-claude.git
claude plugin install aidlc@biani-aidlc
```

With a Claude session open, type `/reload-plugins` to load the plugin, no restart needed.

To use the lightweight version, install `aidlc-lite@biani-aidlc` instead of `aidlc@biani-aidlc`; in options 2 and 3, replace the plugin name the same way.

#### Option 2: VS Code extension UI

1. Open the project in VS Code, open Claude, type `/plugins`.
2. **Marketplaces** tab: add the marketplace `https://github.com/bianitech/aidlc-claude.git`.
3. **Plugins** tab: select `aidlc`, click **Install**, then choose a scope.

#### Option 3: Ask Claude to install it with a prompt

Send the following prompt to Claude; Claude runs the commands of option 1 itself:

```text
Install the aidlc plugin: add the marketplace https://github.com/bianitech/aidlc-claude.git and install the plugin aidlc@biani-aidlc, both in the user scope.
```

Once installed, type `/reload-plugins` to load the plugin.

### 1.3. Verify and update

- If you already have an open Claude session, run `/reload-plugins` to load the plugin.
- To verify installation: typing `/aidlc:` should list 7 commands (`foundation`, `spec`, `develop`, `testcase`, `review`, `decision`, `retro`), and `/hooks` should show the plugin's hooks.
- To update when a new version is released: run `claude plugin marketplace update biani-aidlc` (or prompt `update aidlc plugin`), then `/reload-plugins` or open a new session.

Skills read instruction files stored inside the plugin cache directory, so Claude Code will prompt for read permission. To avoid repeated prompts (and required when running non-interactively with `claude -p`), add this to your project's `.claude/settings.json`:

```json
{ "permissions": { "allow": ["Read(~/.claude/plugins/cache/biani-aidlc/**)"] } }
```

### 1.4. Install recommended rules

Rules are instructions Claude always follows in every conversation. The plugin does not bundle any rules, but installing the rules below is recommended: they help Claude reply in the right language and concisely, write lean code that follows the project structure, and save context when using skills.

| Rule | Content |
| --- | --- |
| [communication.md](rules/communication.md) | Reply and write documents in the user's language; file names and identifiers in English; concise answers |
| [coding-principles.md](rules/coding-principles.md) | Coding principles: follow the project structure, KISS, DRY, SRP, YAGNI, conventions |
| [context-optimization.md](rules/context-optimization.md) | Do not re-invoke a skill already loaded in the conversation |
| [git-safety.md](rules/git-safety.md) | Never change local or remote git state without an explicit user request and confirmation |
| [karpathy-coding-guideline.md](rules/karpathy-coding-guideline.md) | Load the `karpathy-guidelines` skill (from the `andrej-karpathy-skills` plugin, if installed) before writing, editing, reviewing or designing code |

To install them, run from any directory:

```bash
git clone --depth 1 https://github.com/bianitech/aidlc-claude.git /tmp/aidlc
mkdir -p ~/.claude/rules && cp /tmp/aidlc/rules/*.md ~/.claude/rules/
```

- The rules are installed in the user scope and apply to every project on the machine.
- To drop a rule you do not need, delete its file from `~/.claude/rules/`.

---

## 2. Quick start

**Step 1. Place client requirements** (HLR, BRD), if you have them, in `docs/system/brd/`.

**Step 2. Create foundation docs** (once per project):

```text
/aidlc:foundation initialize docs for this project
```

Claude proposes a list of foundation docs, drafts each one, and stops for your approval. For an existing codebase, create at least a TDD for each service. If you have not created foundation docs yet, you can still build features — Claude will follow the conventions already in the code.

**Step 3. Build a feature through the workflow:**

```text
/aidlc:spec write SRS for leave approval, wireframe is in docs/interfaces/ui/
/aidlc:spec write BD for leave-approval
/aidlc:testcase write test cases for leave-approval
/aidlc:develop implement leave-approval
/aidlc:review review this change
/aidlc:develop close change
```

Claude stops for your approval after each document and before editing code. Run review in a fresh session, and close the change before merging your PR.

**For bug fixes or change requests**, just state them directly:

```text
fix bug: approving a leave request twice deducts leave balance twice
```

To see how to call each skill in different situations and avoid missing steps, read the [Skill Usage Guide](docs/en/aidlc/usage.md).

---

## 3. Document structure

Names in parentheses show which skill creates each file. `[read-only]` marks human-provided inputs that the plugin reads but never edits.

```text
project-root/
├── docs/
│   ├── README.md                       # overview: service list, document index          (foundation)
│   ├── CHANGELOG.md                    # document change log
│   ├── system/                         # system-wide documents
│   │   ├── brd/                        # [read-only] client HLR, BRD
│   │   ├── srd/                        # system requirements: functions, permissions, NFR (foundation)
│   │   ├── sad/                        # system architecture                             (foundation)
│   │   ├── data-migration/             # data migration plan from legacy system          (foundation)
│   │   └── common-spec/                # shared specs: screens, messages, errors         (spec)
│   ├── interfaces/                     # boundaries between components
│   │   ├── ui/                         # [read-only] mockups, prototypes
│   │   ├── contracts/api/{service}/    # index.md, one file per API                      (spec)
│   │   └── databases/{database}/       # erd.md, tables/                                 (spec)
│   ├── services/{service}/             # one deployable unit: backend, web, mobile
│   │   ├── README.md                   # when to read which file                         (foundation)
│   │   ├── tdd/                        # tech stack, code structure, coding conventions  (foundation)
│   │   ├── playbook/                   # commands, code patterns, Definition of Done     (foundation)
│   │   └── runbook.md                  # service-specific operations guide               (foundation)
│   ├── features/{feature}/             # one feature, shared across all teams
│   │   ├── brief.md                    # [read-only] optional quick notes from dev
│   │   ├── srs.md                      # user-facing behavior spec                       (spec)
│   │   ├── bd.md                       # high-level solution design                      (spec)
│   │   ├── assets/                     # wireframe images used in SRS                    (spec)
│   │   ├── dd/{service}.md             # per-service detail design                       (develop)
│   │   └── testcases/                  # test cases and exported Excel files             (testcase)
│   ├── testing/                        # test-plan.md, suites/                           (testcase)
│   ├── operations/                     # deployment.md, runbook.md                       (foundation)
│   ├── decisions/                      # README.md, sdd/, rfc/, adr/                     (decision)
│   └── changes/
│       ├── active/{change}/            # scope.md, tasks.md, qa.md                       (develop)
│       │   └── reviews/                # review reports                                  (review)
│       └── archive/                    # closed change records
└── .aidlc/                             # AI-specific config and customization, see section 4
    ├── config.yml
    ├── perspectives/{type}.md
    ├── templates/
    └── retro/                          # retro logs, plugin feedback                     (retro)
```

- **You do not need every folder above.** In the standard workflow, **required** docs are: `docs/README.md`, `srd/` (or at least per-service `tdd/` for existing codebases), `srs.md`, `testcases/`, `changes/active/{change}/scope.md`, and a review report before merging. Everything else (`brd/`, `sad/`, `playbook/`, `common-spec/`, `brief.md`, `bd.md`, `dd/`, `testing/`, `operations/`, `decisions/`, etc.) is **optional** — create it only when the project or feature needs it.
- To see where each piece of information belongs and the exact conditions for creating each document type, check [Document Types](docs/en/aidlc/documents.md).
- Documents move through `draft` → `approved` → `implemented`. To see when a doc can be used as input and how updates work when requirements change, read [AI-DLC Process, section 6](docs/en/aidlc/process.md#6-source-links-and-change-management).
- If you edit frontmatter or assign IDs by hand and need them to pass validation scripts, check [docs-conventions.md](plugins/aidlc/shared/docs-conventions.md).

---

## 4. Project customization

Every file inside `.aidlc/` is optional. If omitted, the plugin uses sensible defaults.

**General config** lives in `.aidlc/config.yml` — declare only the keys you want to override:

| Key | Default | Meaning |
| --- | --- | --- |
| `docs_dir` | `docs` | Root folder for project documents |
| `review_impact_analysis` | `false` | Set to `true` to include impact analysis in every review |

**Perspectives** capture team-specific rules or things to watch out for when producing a given document type. Place them at `.aidlc/perspectives/{type}.md`, where `{type}` matches the frontmatter `type` (`srs`, `bd`, `testcase`, ...) or `review`. Example `.aidlc/perspectives/review.md`:

```markdown
- Always verify authorization checks on every API that mutates data.
- Never log user phone numbers or email addresses.
```

Note: perspectives are not for business requirements (put those in SRS/SRD) and not for coding conventions (put those in each service's TDD and playbook).

**Custom templates:** to override a document template or Excel export template, place your file in `.aidlc/templates/` at the same relative path as in the skill's `templates/` folder — for example `.aidlc/templates/features/_feature/srs.md` or `.aidlc/templates/testcase.xlsx`.

**Retro:** whenever you edit or push back on a skill's output, Claude logs it in `.aidlc/retro/`. Logs do not change perspectives automatically; run `/aidlc:retro` periodically to review them and promote useful lessons into perspectives.

---

## 5. Automatic behavior (hooks)

The plugin ships with hooks that enforce the workflow automatically so you do not have to remember every step:

| When | What the plugin does |
| --- | --- |
| Session start | Loads skill selection rules; if the project has a plugin-generated `docs/README.md`, loads that document index too |
| Before Claude edits code without having read `docs/services/` | Blocks once per session to remind Claude to read the service's TDD/playbook first |
| End of a turn that edited code | Suggests running review and updating test cases if the change is substantial (at most once per session) |
| End of a turn that edited code when `docs/services/` was still not read | Writes a retro log, then reads the service docs and re-checks the edits |
| End of a turn where Claude re-edited a file created/edited by a skill in an earlier turn | If you asked to fix the skill's output, writes a retro log so the lesson is captured |

The two `docs/services/` hooks only activate once that directory contains docs. End-of-turn hooks can add a few seconds of processing. To turn off all hooks, disable the plugin with `/plugin`.

---

## 6. FAQ

**Claude picked the wrong skill?** Invoke the command directly, e.g. `/aidlc:spec`.

**`/aidlc:` commands do not appear?** Double-check installation in section 1.2, then run `/reload-plugins`.

**Do I have to create every document type?** No. If a prerequisite document is missing, Claude mentions it once and asks whether you want to create it first or proceed anyway.

**Want Claude to stop at a draft without touching code?** Claude always pauses for your approval after each doc and before coding. Simply do not approve the next step.

**Plugin docs conflict with `CLAUDE.md`?** `CLAUDE.md` and project rules always win; non-conflicting parts of the docs still apply.

**Want to run the document validation script manually?** Run: `python <plugin-dir>/shared/scripts/aidlc_docs.py check docs`
