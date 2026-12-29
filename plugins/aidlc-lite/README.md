# aidlc-lite — Lightweight AI Development Lifecycle for Claude Code

## Table of contents

- [Introduction](#introduction)
  - [Choosing aidlc or aidlc-lite](#choosing-aidlc-or-aidlc-lite)
  - [Skills](#skills)
  - [Detailed documentation](#detailed-documentation)
- [1. Installation](#1-installation)
  - [1.1. Requirements](#11-requirements)
  - [1.2. Install the plugin](#12-install-the-plugin)
  - [1.3. Verify and update](#13-verify-and-update)
  - [1.4. Try it without installing](#14-try-it-without-installing)
- [2. Quick start](#2-quick-start)
- [3. Project configuration](#3-project-configuration)
- [4. Directory structure](#4-directory-structure)
- [5. Automatic behavior (hooks)](#5-automatic-behavior-hooks)
- [6. FAQ](#6-faq)

## Introduction

The `aidlc-lite` plugin helps Claude Code follow a documented process: understand the project (steering) → requirements → design → tasks → code → test cases → review. It is for **a single project**, not a monorepo or a multi-project system. All documents of a feature live in one directory.

The plugin does not create SRS / BD. If the project already has SRS, BD or other documents, they can still be used as input.

### Choosing `aidlc` or `aidlc-lite`

The AI-DLC process comes as two plugins, for two project sizes. Both write documents, wait for your approval, and only then code.

- **`aidlc`** is the full version, for systems with several services and teams. Each feature goes from a customer-facing specification (SRS), to an overall design (BD), a detailed design per service, then code, test cases and review. The plugin also manages system-wide documents such as architecture, coding conventions and technical decisions.
- **`aidlc-lite` (this plugin)** is the lightweight version, for a single project. You describe the project once in a few files called steering (domain, stack, code structure). After that each feature needs only three files: `requirements.md` (what to do), `design.md` (how to do it), `tasks.md` (the steps), then code, test cases and review. A bug or a small change needs only one file.

Detailed comparison:

| | `aidlc` | `aidlc-lite` |
| --- | --- | --- |
| Best for | Systems with several services and teams; projects that must hand over documents to a customer | A single project, a small team or one person |
| Foundation documents | SRD, SAD; TDD and playbook for each service | Steering: `product.md`, `tech.md`, `structure.md` |
| Feature documents | SRS, BD, API contract, DB design, Detail Design per service | `requirements.md`, `design.md`, `tasks.md` |
| Requirement changes, bug fixes | A separate change record; closing the change updates SRS, API, DB | One `cr_*.md` or `fixbug_*.md` file in the feature directory |
| Testing | Test cases, cross-feature test suites, test plan | Test cases |
| Technical decisions | SDD, RFC, ADR | None |
| File export | Word (SRS, BD), Excel (test cases) | Excel (test cases) |
| Number of skills | 7 | 4 |
| Trade-off | More documents and more approvals | No SRS / BD, no per-service documentation |

- The customer needs SRS / BD, or a feature often touches two or more services: choose `aidlc`.
- Otherwise, or if unsure: start with `aidlc-lite`.

Enable only **one** of the two plugins per project: with both enabled, hooks run twice and the skills overlap. The two plugins use different `docs/` structures and do not convert between them, so choose at the start of the project. See the [aidlc README](../aidlc/README.md).

### Skills

| Skill | Command | Use when |
| --- | --- | --- |
| `spec-dev` | `/aidlc-lite:spec-dev` | Create steering; write requirements → design → tasks, then code; bug fixes, change requests, small features |
| `testcase` | `/aidlc-lite:testcase` | Generate test cases from any requirement source; export to Excel |
| `review` | `/aidlc-lite:review` | Review code and generate a report with checklists for the dev and the tech lead |
| `retro` | `/aidlc-lite:retro` | Update perspectives from retro logs; write feedback for the plugin owner |

You do not have to type commands: speak naturally ("create a spec for the login screen", "review the code I just changed") and Claude picks the skill. Type the command when Claude picks the wrong one.

### Detailed documentation

| Document | Read when |
| --- | --- |
| [Document types](../../docs/en/aidlc-lite/documents.md) | You need to know what each steering, requirements, design, tasks, fixbug... file contains and who reads it |
| [Skill usage guide](../../docs/en/aidlc-lite/usage.md) | You need sample commands, how to work with each skill, perspectives and retro |

---

## 1. Installation

### 1.1. Requirements

- Claude Code or the Claude VS Code extension.
- Node.js: runs the plugin hooks.
- Python 3: runs the document check scripts. Exporting test cases to Excel also needs `pip install openpyxl`.

### 1.2. Install the plugin

The marketplace is named `biani-aidlc` and lives in the repo `https://github.com/bianitech/aidlc-claude.git`. The steps below install at project scope so the whole team shares the plugin. Choose one of the two options.

**Option 1: command line.** Run in the project root:

```bash
claude plugin marketplace add https://github.com/bianitech/aidlc-claude.git --scope project
claude plugin install aidlc-lite@biani-aidlc --scope project
```

**Option 2: VS Code extension UI.**

1. Open the project, open Claude, type `/plugins`.
2. **Marketplaces** tab: add `https://github.com/bianitech/aidlc-claude.git`.
3. **Plugins** tab: select `aidlc-lite`, click **Install**, choose the **project** scope.

The configuration is written to the project's `.claude/settings.json`; commit this file so the whole team shares it. To use the plugin only for yourself, replace `--scope project` with `--scope local`.

### 1.3. Verify and update

- If a Claude session is open, type `/reload-plugins` to load the plugin.
- The installation succeeded when `/aidlc-lite:` shows 4 commands and `/hooks` shows the plugin hooks.
- When a new version is released: run `claude plugin marketplace update biani-aidlc`, then `/reload-plugins`.

### 1.4. Try it without installing

For one session, from a clone of the `ai-skills` repo. `--plugin-dir` takes the plugin root directory, not a git URL:

```bash
# Vietnamese version
claude --plugin-dir <ai-skills>/source/plugins/aidlc-lite

# English version
claude --plugin-dir <ai-skills>/dict/claude/plugins/aidlc-lite
```

---

## 2. Quick start

**Step 1. Create steering**, once per project:

```text
/aidlc-lite:spec-dev create steering for this project
```

**Step 2. Build a feature:**

```text
/aidlc-lite:spec-dev create a spec for article management
/aidlc-lite:spec-dev implement the tasks of article-management
/aidlc-lite:testcase write test cases for article-management
/aidlc-lite:review review the code just written for article-management
```

Claude stops for your approval after each document and before coding. Run the review in a new session.

**For a bug fix or a small change**, just say it:

```text
fix bug: an article cannot be saved when its title contains an emoji
```

Details for each skill: [Skill usage guide](../../docs/en/aidlc-lite/usage.md).

---

## 3. Project configuration

`aidlc.config.yml` is optional. Without it the plugin uses the defaults; new projects should keep the defaults. To change them, copy [aidlc.config.yml](shared/aidlc.config.yml) to the project root and keep only the keys you need to change. All paths are relative to the project root.

| Key | Default | Meaning |
| --- | --- | --- |
| `specs_dir` | `docs/specs` | Where all specs live |
| `steering_dir` | `docs/steering` | Project steering |
| `template_dir` | `docs/templates` | Project templates: `testcase.xlsx` (Excel export), `testcase.md` (test case file structure) |
| `perspective_dir` | `docs/perspectives` | [Perspectives](../../docs/en/aidlc-lite/usage.md#7-perspectives): the team's views on how to write each document type |
| `retro_dir` | `docs/retro` | [Retro logs](../../docs/en/aidlc-lite/usage.md#8-retro) and feedback for the plugin owner |
| `review_impact_analysis` | `false` | `true`: the review report also has an impact scope table |

---

## 4. Directory structure

Based on the default configuration. The name in parentheses is the skill that creates the document. Contents of each type: [Document types](../../docs/en/aidlc-lite/documents.md).

```text
project-root/
├── aidlc.config.yml                 # (optional) section 3
└── docs/
    ├── steering/                    # shared project knowledge        (spec-dev)
    │   ├── product.md               # entry point: domain, terms, Steering Map
    │   ├── tech.md                  # stack, coding standards
    │   ├── structure.md             # architecture, code directory structure
    │   └── details/                 # (optional) specific cases
    ├── specs/
    │   └── article-management/      # one spec = one feature
    │       ├── requirements.md      # what to do                      (spec-dev)
    │       ├── design.md            # how to do it                    (spec-dev)
    │       ├── tasks.md             # in what order                   (spec-dev)
    │       ├── plan_{plan}.md       # small feature                   (spec-dev)
    │       ├── fixbug_{bug}.md      # bug fix                         (spec-dev)
    │       ├── cr_{cr}.md           # change request                  (spec-dev)
    │       ├── testcases/           #                                 (testcase)
    │       └── reviews/             #                                 (review)
    ├── perspectives/                # (optional) team perspectives
    ├── templates/                   # (optional) custom templates
    └── retro/                       # retro logs, feedback            (retro)
```

---

## 5. Automatic behavior (hooks)

| When | What the plugin does |
| --- | --- |
| A session starts | Loads the rules: prefer the AIDLC process, treat steering as project rules |
| A session starts and the repo has a steering directory | Loads the list of steering files and reminds Claude to read them before analyzing, proposing solutions or coding |
| Claude is about to edit code and the session has not read steering yet | Blocks once per session and lists the files to read |
| Claude has just created `tasks.md` of a spec | Asks you once whether to create test cases |
| A turn that edited code ends | Suggests a review and test cases if the change is significant |
| A turn that edited code ends and the session has not read steering | Writes a retro log, reads steering, then re-checks the change |
| A turn that edited files ends, in a session that used an aidlc-lite skill | If you just corrected a skill's output, writes a [retro log](../../docs/en/aidlc-lite/usage.md#8-retro) |

Each suggestion is made only once; if you decline, Claude does not repeat it. The end-of-turn hook costs one short extra turn. To turn everything off, disable the plugin with `/plugin`.

---

## 6. FAQ

**Claude does not call the right skill?** Type the command directly, e.g. `/aidlc-lite:spec-dev`.

**No `/aidlc-lite:` commands?** Check that the plugin is installed (section 1.2) and type `/reload-plugins`.

**Want to stop at the draft, without coding?** Claude always stops for approval. Just do not confirm the next step.

**Already have documents in another structure?** The plugin only reads and writes the structure in [section 4](#4-directory-structure). Move old documents into `docs/specs/{spec}/` first.

**Steering conflicts with CLAUDE.md?** CLAUDE.md and the project rules win; the non-conflicting parts still apply.
