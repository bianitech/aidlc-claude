# aidlc-lite — Lightweight AI Development Lifecycle (legacy) for Claude Code

## Table of contents

- [Introduction](#introduction)
  - [Choosing between aidlc and aidlc-lite](#choosing-between-aidlc-and-aidlc-lite)
  - [Skills](#skills)
  - [Which doc to read next](#which-doc-to-read-next)
- [1. Installation](#1-installation)
  - [1.1. Requirements](#11-requirements)
  - [1.2. Install the plugin](#12-install-the-plugin)
  - [1.3. Verify and update](#13-verify-and-update)
  - [1.4. Try without installing](#14-try-without-installing)
- [2. Quick start](#2-quick-start)
- [3. Project configuration](#3-project-configuration)
- [4. Directory structure](#4-directory-structure)
- [5. Automatic behavior (hooks)](#5-automatic-behavior-hooks)
- [6. FAQ](#6-faq)

## Introduction

`aidlc-lite` is a concrete **agentic coding** workflow for Claude Code — currently the **legacy** version of `aidlc`, aimed at a **single project**, small team, or solo developer (not for monorepos or multi-service systems). Instead of letting AI code from ad-hoc prompts, you follow a documented loop: project steering → `requirements.md` → `design.md` → `tasks.md` → code → test cases → review. Every document for a feature lives in one folder.

This plugin does not generate SRS or BD documents. If your project already has an SRS, BD, or other requirement docs, you can still pass them in as input.

### Choosing between `aidlc` and `aidlc-lite`

Both `aidlc` and `aidlc-lite` are concrete **agentic coding** workflows built on the same loop: Claude drafts a document, stops for your approval, and only then writes code.

- **[`aidlc`](../aidlc/README.md)** is the current version, suited for anything from multi-service, multi-team systems to single projects. For large projects or client-facing deliverables, use the full workflow (SRS, BD, per-service DD, architecture, technical decisions). For a single project, small team, or solo work, skip the optional docs to stay lightweight — and you can still scale up later on the same structure.
- **`aidlc-lite` (this plugin)** is the **legacy** version of `aidlc`, aimed at single projects, small teams, or solo developers, with the advantage of being **simpler to set up and use than `aidlc`**. You describe the project once in a few steering files (domain, stack, code structure), each feature uses three files (`requirements.md`, `design.md`, `tasks.md`), and bugs or small changes use a single file.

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

- **Starting a new project:** pick [`aidlc`](../aidlc/README.md). For a single project, small team, or solo work, just skip the optional docs.
- **Single project where you want the simplest possible setup, or already using the old layout:** you can pick `aidlc-lite`.

Enable only **one** of the two plugins per project. Enabling both causes hooks to fire twice and skills to overlap. The two plugins also use different `docs/` layouts and do not auto-migrate between each other. To see how the current version works before choosing, read the [aidlc README](../aidlc/README.md).

### Skills

| Skill | Command | When to use |
| --- | --- | --- |
| `spec-dev` | `/aidlc-lite:spec-dev` | Create project steering; write `requirements.md` → `design.md` → `tasks.md` and code; fix bugs, handle CRs, build small features |
| `testcase` | `/aidlc-lite:testcase` | Generate manual test cases from any requirement source; export to Excel |
| `review` | `/aidlc-lite:review` | Review code and produce a report with checklists for devs and Tech Lead |
| `retro` | `/aidlc-lite:retro` | Turn lessons from your corrections of AI output into perspectives or plugin feedback |

You do not have to type the slash command every time. Speak naturally (for example, "create a spec for the login screen" or "review the code I just changed") and Claude picks the right skill. Use the explicit command if Claude chooses the wrong one.

### Which doc to read next

| Document | Why read it |
| --- | --- |
| [Document Types](../../docs/en/aidlc-lite/documents.md) | Understand what each file is for, which ones are required vs optional, and where to put information |
| [Skill Usage Guide](../../docs/en/aidlc-lite/usage.md) | See how to call each skill day to day, with example prompts and how to customize via perspectives and retro |

---

## 1. Installation

### 1.1. Requirements

- Claude Code or the Claude VS Code extension.
- Node.js to run the plugin hooks.
- Python 3 to run document validation scripts. To export test cases to Excel, install `pip install openpyxl`.

### 1.2. Install the plugin

The marketplace is named `biani-aidlc` at `https://github.com/bianitech/aidlc-claude.git`. The instructions below install at `project` scope so the whole team shares the setup. Choose one of the two methods:

**Option 1: command line.** Run from the project root:

```bash
claude plugin marketplace add https://github.com/bianitech/aidlc-claude.git --scope project
claude plugin install aidlc-lite@biani-aidlc --scope project
```

**Option 2: VS Code extension UI.**

1. Open your project, open Claude, and type `/plugins`.
2. In the **Marketplaces** tab, add `https://github.com/bianitech/aidlc-claude.git`.
3. In the **Plugins** tab, select `aidlc-lite`, click **Install**, and choose **project** scope.

This writes the config to `.claude/settings.json` — commit that file so your teammates get the plugin automatically. To install only for yourself, replace `--scope project` with `--scope local`.

### 1.3. Verify and update

- If you already have an open Claude session, run `/reload-plugins` to load the plugin.
- To verify installation: typing `/aidlc-lite:` should list 4 commands, and `/hooks` should show the plugin's hooks.
- To update when a new version is released: run `claude plugin marketplace update biani-aidlc`, then `/reload-plugins`.

### 1.4. Try without installing

To test the plugin for a single session from a local clone of `ai-skills`, pass the plugin directory path to `--plugin-dir` (it takes a local folder path, not a git URL):

```bash
# Vietnamese version
claude --plugin-dir <ai-skills>/source/plugins/aidlc-lite

# English version
claude --plugin-dir <ai-skills>/dict/claude/plugins/aidlc-lite
```

---

## 2. Quick start

**Step 1. Create project steering** (once per project):

```text
/aidlc-lite:spec-dev create steering for this project
```

**Step 2. Build a feature through the workflow:**

```text
/aidlc-lite:spec-dev create spec for article management
/aidlc-lite:spec-dev implement tasks for article-management
/aidlc-lite:testcase write test cases for article-management
/aidlc-lite:review review the code I just wrote for article-management
```

Claude stops for your approval after each document and before editing code. Run review in a fresh chat session.

**For bug fixes or small change requests**, just state them directly:

```text
fix bug: saving an article fails when the title contains an emoji
```

To see how to call each skill in different situations and customize the workflow, read the [Skill Usage Guide](../../docs/en/aidlc-lite/usage.md).

---

## 3. Project configuration

`aidlc.config.yml` is **optional**. If omitted, the plugin uses the defaults below (recommended for new projects). To override paths, copy [aidlc.config.yml](shared/aidlc.config.yml) to your project root and keep only the keys you want to change. All paths are relative to the project root.

| Key | Default | Meaning |
| --- | --- | --- |
| `specs_dir` | `docs/specs` | Folder holding all feature specs |
| `steering_dir` | `docs/steering` | Folder holding project steering docs |
| `template_dir` | `docs/templates` | Custom project templates: `testcase.xlsx` (Excel export), `testcase.md` (test case structure) |
| `perspective_dir` | `docs/perspectives` | Team notes on how to write each doc type — see [Perspective](../../docs/en/aidlc-lite/usage.md#7-perspective) |
| `retro_dir` | `docs/retro` | Retro logs and plugin feedback — see [Retro](../../docs/en/aidlc-lite/usage.md#8-retro) |
| `review_impact_analysis` | `false` | Set to `true` to include an impact analysis table in every review report |

---

## 4. Directory structure

The layout below reflects the default configuration. Names in parentheses show which skill creates each file.

```text
project-root/
├── aidlc.config.yml                 # [optional] path config, section 3
└── docs/
    ├── steering/                    # shared project knowledge        (spec-dev)
    │   ├── product.md               # overview: domain, glossary, steering index
    │   ├── tech.md                  # tech stack, coding conventions
    │   ├── structure.md             # architecture, code folder layout
    │   └── details/                 # [optional] deep-dive docs for complex areas
    ├── specs/
    │   └── article-management/      # one spec folder per feature
    │       ├── requirements.md      # what to build                   (spec-dev)
    │       ├── design.md            # how to build it                 (spec-dev)
    │       ├── tasks.md             # implementation steps            (spec-dev)
    │       ├── plan_{plan}.md       # [optional] Quick Flow for small features (spec-dev)
    │       ├── fixbug_{bug}.md      # [optional] Quick Flow for bug fixes      (spec-dev)
    │       ├── cr_{cr}.md           # [optional] Quick Flow for CRs            (spec-dev)
    │       ├── testcases/           # [optional] manual test cases    (testcase)
    │       └── reviews/             # [optional] review reports       (review)
    ├── perspectives/                # [optional] team-specific notes per doc type
    ├── templates/                   # [optional] custom doc and Excel templates
    └── retro/                       # [optional] retro logs, feedback (retro)
```

- **Required** in the standard workflow: the 3 steering files (`product.md`, `tech.md`, `structure.md`); for each new feature, the 3-file set `requirements.md`, `design.md`, `tasks.md` (or a single `plan_`, `fixbug_`, or `cr_` file for smaller work).
- **Optional:** `aidlc.config.yml`, `details/`, `testcases/`, `reviews/`, `perspectives/`, `templates/`, and `retro/` — create only when needed.
- To see what each file is for and where specific details belong, check [Document Types](../../docs/en/aidlc-lite/documents.md).

---

## 5. Automatic behavior (hooks)

The plugin ships with hooks that enforce the workflow automatically so you do not have to remember every step:

| When | What the plugin does |
| --- | --- |
| Session start | Loads rules prioritizing the AIDLC workflow and treating steering as project rules |
| Session start (when `docs/steering/` exists) | Lists steering files and reminds Claude to read them before analyzing, designing, or coding |
| Before Claude edits code without having read steering | Blocks once per session and lists the steering files to read first |
| Right after Claude creates a spec's `tasks.md` | Asks once whether you want to generate test cases right away |
| End of a turn that edited code | Suggests running review and updating test cases if the change is substantial |
| End of a turn that edited code when steering was still not read | Writes a retro log, reads steering, and re-checks the edits |
| End of a turn where Claude edited a file in a session using an `aidlc-lite` skill | If you asked to fix the skill's output, writes a [retro log](../../docs/en/aidlc-lite/usage.md#8-retro) so the lesson is captured |

Each suggestion is asked at most once; if you decline, Claude will not repeat it. End-of-turn hooks can add a few seconds of processing. To turn off all hooks, disable the plugin with `/plugin`.

---

## 6. FAQ

**Claude picked the wrong skill?** Invoke the command directly, e.g. `/aidlc-lite:spec-dev`.

**`/aidlc-lite:` commands do not appear?** Double-check installation in section 1.2, then run `/reload-plugins`.

**Want Claude to stop at a draft without touching code?** Claude always pauses for your approval after each doc and before coding. Simply do not approve the next step.

**Already have existing docs in a different folder layout?** The plugin only reads and writes using the layout in [section 4](#4-directory-structure). Move existing docs into `docs/specs/{spec}/` first.

**Steering conflicts with `CLAUDE.md`?** `CLAUDE.md` and project rules always win; non-conflicting parts of steering still apply.
