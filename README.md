# aidlc — AI Development Lifecycle for Claude Code

English | [Tiếng Việt](docs/vi/README.vi.md)

## Table of contents

- [Introduction](#introduction)
  - [The problem](#the-problem)
  - [Choosing aidlc or aidlc-lite](#choosing-aidlc-or-aidlc-lite)
  - [Skills](#skills)
  - [Detailed documentation](#detailed-documentation)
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

The `aidlc` plugin helps Claude Code follow a documented process: foundation documents → specification → test cases → code → review.

### The problem

A system usually consists of several services owned by several teams. For example, a sales system has an API, an admin dashboard, a storefront and a mobile app. A feature such as placing an order touches several services at once, so each team can easily understand the requirements differently, and documents become scattered and fall behind the code. The plugin handles this as follows:

- Each feature has **one** directory, with SRS, BD and test cases shared by all teams. Detail Design is split per service but still traces back to the same SRS.
- Each service has its own technical documents (TDD, playbook). Claude reads them before editing code, so the code follows that service's conventions.
- Documents always describe the **running** system. Each round of changes has its own record, and the documents are updated only after the code is done.
- Content has IDs and is cross-referenced. A script detects broken references and requirements without test cases.

A project with only one service can still use the plugin: `docs/services/` then has just one directory.

### Choosing `aidlc` or `aidlc-lite`

Both `aidlc` and `aidlc-lite` are concrete **agentic coding** workflows built on the same loop: Claude drafts a document, stops for your approval, and only then writes code.

- **`aidlc`** is the current version, suited for anything from multi-service, multi-team systems to single projects. For large projects or client-facing deliverables, use the full workflow (SRS, BD, per-service DD, architecture, technical decisions). For a single project, small team, or solo work, skip the optional docs to stay lightweight — and you can still scale up later on the same structure.
- **[`aidlc-lite`](plugins/aidlc-lite/README.md)** is the **legacy** version of `aidlc`, aimed at single projects, small teams, or solo developers, with the advantage of being **simpler to set up and use than `aidlc`**. You describe the project once in a few steering files (domain, stack, code structure), each feature uses three files (`requirements.md`, `design.md`, `tasks.md`), and bugs or small changes use a single file.

| Criterion | `aidlc` (current) | `aidlc-lite` (legacy) |
| --- | --- | --- |
| Best for | Any project size: full workflow for multi-service/multi-team systems, or skip optional docs for single projects, small teams, or solo work | Single projects, small teams, or solo developers who want the simplest setup and usage |
| Foundation documents | SRD, per-service TDD (SAD and playbook optional) | Steering: `product.md`, `tech.md`, `structure.md` |
| Feature documents | SRS required; BD, API contract, DB design, and per-service Detail Design optional | `requirements.md`, `design.md`, `tasks.md` |
| Requirement changes, bug fixes | Separate change record; SRS, API, and DB docs are updated when closing the change | One `cr_*.md` or `fixbug_*.md` file in the feature directory |
| Testing | Test cases (required); cross-feature test suites and test plan (optional) | Test cases |
| Technical decisions | SDD, RFC, ADR (optional) | None |
| File export | Word (SRS, BD), Excel (test cases) | Excel (test cases) |
| Number of skills | 7 | 4 |
| Trade-off | More folders and concepts (change records, document statuses) | Legacy version; simpler to set up and use, but no SRS / BD and no per-service docs |

- **Starting a new project:** choose `aidlc`. For a single project, small team, or solo work, just skip the optional docs.
- **Single project where you want the simplest possible setup, or already using the old layout:** you can choose [`aidlc-lite`](plugins/aidlc-lite/README.md).

Enable only **one** of the two plugins per project: with both enabled, hooks run twice and the skills overlap. The two plugins use different `docs/` structures and do not convert between them, so choose at the start of the project. For `aidlc-lite`, see its [README](plugins/aidlc-lite/README.md), [Document types](docs/en/aidlc-lite/documents.md) and [Skill usage guide](docs/en/aidlc-lite/usage.md).

> Projects that use the structure of `aidlc` 0.x (`docs/specs`, `docs/steerings`): the plugin does not convert it automatically. `/aidlc:foundation` can read the old steering as input for writing the new foundation documents, but old specs must be rewritten when needed.

### Skills

| Skill | Command | Use when |
| --- | --- | --- |
| `foundation` | `/aidlc:foundation` | Create foundation documents: SRD, SAD, TDD, playbook, data migration, deployment, runbook |
| `spec` | `/aidlc:spec` | Write the SRS, BD, API contract and DB design of a feature; export SRS / BD to DOCX |
| `develop` | `/aidlc:develop` | Implement features, CRs, bug fixes, refactoring; write Detail Design; close the change |
| `testcase` | `/aidlc:testcase` | Write test cases and the test plan for testers; export to Excel |
| `review` | `/aidlc:review` | Review code and check it against the SRS, API contract and DB design |
| `decision` | `/aidlc:decision` | Compare options (SDD), collect feedback from teams (RFC), record decisions (ADR) |
| `retro` | `/aidlc:retro` | Turn lessons from your corrections of the output into project perspectives |

You do not have to type commands: speak naturally ("write the SRS for the login screen", "review the code I just changed") and Claude picks the skill. Type the command when Claude picks the wrong one.

### Detailed documentation

| Document | Why read it |
| --- | --- |
| [AI-DLC process](docs/en/aidlc/process.md) | Learn how roles divide work, how AI output gets approved, and how to handle mid-flight requirement changes |
| [Document types](docs/en/aidlc/documents.md) | Decide which documents your project actually needs, and know where each piece of information belongs so you avoid duplicates |
| [Skill usage guide](docs/en/aidlc/usage.md) | See how to invoke each skill day to day, with example prompts and practical guardrails |

---

## 1. Installation

Follow these steps in order: check the requirements (1.1) → install the plugin (1.2) → verify (1.3). Section 1.4 is optional but recommended.

### 1.1. Requirements

- Claude Code or the Claude VS Code extension
- Node.js (runs the plugin's hooks)
- Python 3: runs the document check scripts. Install extra packages only when you need the following:
  - DOCX (SRS / BD): `pip install python-docx`
  - Excel (test cases): `pip install openpyxl`
  - Marking HTML wireframes: `pip install beautifulsoup4`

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

The installation succeeded when:

- Typing `/aidlc:` shows the 7 commands `foundation`, `spec`, `develop`, `testcase`, `review`, `decision`, `retro`.
- Typing `/hooks` shows the plugin's hooks.

When the plugin has a new release:

- Run `claude plugin marketplace update biani-aidlc`, then `/reload-plugins` or open a new session.
- Or send the prompt `update aidlc plugin` so the AI agent runs the update command itself, then type `/reload-plugins`.

The skills read instructions stored in the plugin directory, so Claude Code asks for read permission. To avoid the prompts, add this to the project's `.claude/settings.json` (required when running `claude -p`, because that mode cannot ask):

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

**Step 1. Put the customer's requirements** (HLR, BRD), if any, in `docs/system/brd/`.

**Step 2. Create the foundation documents**, once per project:

```text
/aidlc:foundation initialize docs for this project
```

Claude proposes a list of documents, writes them one by one and waits for your approval. A project that already has code should have at least a TDD for each service. You can still build features without foundation documents: Claude follows the conventions already in the code.

**Step 3. Build a feature:**

```text
/aidlc:spec write the SRS for request approval, wireframes are in docs/interfaces/ui/
/aidlc:spec write the BD for leave-approval
/aidlc:testcase write test cases for leave-approval
/aidlc:develop implement leave-approval
/aidlc:review review this change
/aidlc:develop close the change
```

Claude stops for your approval after each document and before coding. Run the review in a new session, and close the change before merging.

**For a bug fix or a requirement change**, just say it:

```text
fix bug: approving a request twice deducts leave twice
```

Details for each skill: [Skill usage guide](docs/en/aidlc/usage.md).

---

## 3. Document structure

The name in parentheses is the skill that creates the document. `[read-only]` marks documents provided by people; the plugin does not edit them. Contents of each type: [Document types](docs/en/aidlc/documents.md).

```text
project-root/
├── docs/
│   ├── README.md                       # entry point: service list, document map       (foundation)
│   ├── CHANGELOG.md                    # log of document changes
│   ├── system/                         # system-wide
│   │   ├── brd/                        # [read-only] HLR, BRD from the customer
│   │   ├── srd/                        # requirements: function list, permissions, NFR (foundation)
│   │   ├── sad/                        # architecture                                  (foundation)
│   │   ├── data-migration/             # moving data from the old system               (foundation)
│   │   └── common-spec/                # screenflow, messages, error codes, validation (spec)
│   ├── interfaces/                     # contact points between the parts
│   │   ├── ui/                         # [read-only] mockups, prototypes
│   │   ├── contracts/api/{service}/    # index.md, one file per API                    (spec)
│   │   └── databases/{database}/       # erd.md, tables/                               (spec)
│   ├── services/{service}/             # one deployment unit: backend, web, mobile
│   │   ├── README.md                   # when to read which file                       (foundation)
│   │   ├── tdd/                        # stack, code structure, coding conventions     (foundation)
│   │   ├── playbook/                   # commands, sample code, Definition of Done     (foundation)
│   │   └── runbook.md                  # operations for this service                   (foundation)
│   ├── features/{feature}/             # one feature, shared by all teams
│   │   ├── brief.md                    # [read-only] dev's understanding of the requirements, optional
│   │   ├── srs.md                      # behavior as seen by the user                  (spec)
│   │   ├── bd.md                       # overall solution                              (spec)
│   │   ├── assets/                     # wireframes of the SRS                         (spec)
│   │   ├── dd/{service}.md             # detailed design per service                   (develop)
│   │   └── testcases/                  # test cases, exported Excel files              (testcase)
│   ├── testing/                        # test-plan.md, suites/                         (testcase)
│   ├── operations/                     # deployment.md, runbook.md                     (foundation)
│   ├── decisions/                      # README.md, sdd/, rfc/, adr/                   (decision)
│   └── changes/
│       ├── active/{change}/            # scope.md, tasks.md, qa.md                     (develop)
│       │   └── reviews/                # review reports                                (review)
│       └── archive/                    # closed changes
└── .aidlc/                             # project customization, section 4
    ├── config.yml
    ├── perspectives/{type}.md
    ├── templates/
    └── retro/                          # retro logs, feedback                          (retro)
```

- Only files with real content are created; not every directory is needed.
- Document status: `draft` → `approved` → `implemented`. See [Process, section 6](docs/en/aidlc/process.md#6-source-links-and-change-management) for the meanings.
- Full conventions for frontmatter and IDs: [docs-conventions.md](plugins/aidlc/shared/docs-conventions.md).

---

## 4. Project customization

Every file in `.aidlc/` is optional. Without them the plugin uses the defaults.

**Configuration** is in `.aidlc/config.yml`; declare only the keys you want to change:

| Key | Default | Meaning |
| --- | --- | --- |
| `docs_dir` | `docs` | Root directory of the documents |
| `review_impact_analysis` | `false` | `true`: every review analyzes the impact scope |

A **perspective** is the team's notes on how to write one type of document, stored in `.aidlc/perspectives/{type}.md`, where `{type}` is the `type` value in the frontmatter (`srs`, `bd`, `testcase`...) or `review`. Example `.aidlc/perspectives/review.md`:

```markdown
- Prioritize checking authorization on every API that changes data.
- Logs must not contain users' phone numbers or emails.
```

A perspective is not a source of business requirements. Coding conventions belong in the service's TDD and playbook, not here.

**Custom templates:** put files in `.aidlc/templates/` with the same path as in the skill's `templates/` directory, e.g. `.aidlc/templates/features/_feature/srs.md` or `.aidlc/templates/testcase.xlsx`.

**Retro:** when you correct or criticize a skill's output, Claude writes a log to `.aidlc/retro/` by itself. Logs do not change perspectives by themselves; run `/aidlc:retro` to review and apply them.

---

## 5. Automatic behavior (hooks)

| When | What the plugin does |
| --- | --- |
| A session starts | Loads the skill selection rules; if the project has a `docs/README.md` created by the plugin, loads that file too |
| Claude is about to edit code and the session has not read anything in `docs/services/` yet | Blocks once per session and reminds Claude to read the service's documents |
| A turn that edited code ends | Suggests a review and test cases if the change is significant, once per session |
| A turn that edited code ends and the session has not read `docs/services/` | Writes a retro log, reads the documents, then re-checks the change |
| A turn that re-edited a file from an earlier turn ends, in a session that used an aidlc skill | If you just corrected a skill's output, writes a retro log |

The two rows about `docs/services/` apply only when that directory already has documents. The end-of-turn hook costs one short extra turn. To turn everything off, disable the plugin with `/plugin`.

---

## 6. FAQ

**Claude does not call the right skill?** Type the command directly, e.g. `/aidlc:spec`.

**No `/aidlc:` commands?** Check that the plugin is installed (section 1.2) and type `/reload-plugins`.

**Do I have to write every document?** No. If an earlier document is missing, Claude tells you once and asks whether you want to write it first or continue.

**Want to stop at the draft, without coding?** Claude always stops for approval. Just do not confirm the next step.

**Documents conflict with CLAUDE.md?** CLAUDE.md and the project rules win; the non-conflicting parts still apply.

**Want to check the documents manually?** `python <plugin directory>/shared/scripts/aidlc_docs.py check docs`
