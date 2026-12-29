# aidlc — AI Development Lifecycle for Claude Code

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
  - [1.4. Try it without installing](#14-try-it-without-installing)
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

The AI-DLC process comes as two plugins, for two project sizes. Both write documents, wait for your approval, and only then code.

- **`aidlc` (this plugin)** is the full version, for systems with several services and teams. Each feature goes from a customer-facing specification (SRS), to an overall design (BD), a detailed design per service, then code, test cases and review. The plugin also manages system-wide documents such as architecture, coding conventions and technical decisions.
- **`aidlc-lite`** is the lightweight version, for a single project. You describe the project once in a few files called steering (domain, stack, code structure). After that each feature needs only three files: `requirements.md` (what to do), `design.md` (how to do it), `tasks.md` (the steps), then code, test cases and review. A bug or a small change needs only one file.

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

Enable only **one** of the two plugins per project: with both enabled, hooks run twice and the skills overlap. The two plugins use different `docs/` structures and do not convert between them, so choose at the start of the project. See the [aidlc-lite README](../aidlc-lite/README.md).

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

| Document | Read when |
| --- | --- |
| [AI-DLC process](../../docs/en/aidlc/process.md) | You need to know the roles, the 4 phases, the approval gates and how to handle requirement changes |
| [Document types](../../docs/en/aidlc/documents.md) | You need to know what SRD, SAD, SRS, BD, DD, ADR... are, who writes them, what they contain and where they live |
| [Skill usage guide](../../docs/en/aidlc/usage.md) | You need sample commands and how to work with each skill |

---

## 1. Installation

### 1.1. Requirements

- Claude Code or the Claude VS Code extension.
- Node.js: runs the plugin hooks.
- Python 3: runs the document check scripts. Install extra packages only when you need the following:
  - Export SRS / BD to DOCX: `pip install python-docx`
  - Export test cases to Excel: `pip install openpyxl`
  - Annotate HTML wireframes: `pip install beautifulsoup4`

### 1.2. Install the plugin

The marketplace is named `biani-aidlc` and lives in the repo `https://github.com/bianitech/aidlc-claude.git`. The steps below install at project scope so the whole team shares the plugin. Choose one of the two options.

**Option 1: command line.** Run in the project root:

```bash
claude plugin marketplace add https://github.com/bianitech/aidlc-claude.git --scope project
claude plugin install aidlc@biani-aidlc --scope project
```

**Option 2: VS Code extension UI.**

1. Open the project, open Claude, type `/plugins`.
2. **Marketplaces** tab: add `https://github.com/bianitech/aidlc-claude.git`.
3. **Plugins** tab: select `aidlc`, click **Install**, choose the **project** scope.

The configuration is written to the project's `.claude/settings.json`; commit this file so the whole team shares it. To use the plugin only for yourself, replace `--scope project` with `--scope local`.

### 1.3. Verify and update

- If a Claude session is open, type `/reload-plugins` to load the plugin.
- The installation succeeded when `/aidlc:` shows 7 commands and `/hooks` shows the plugin hooks.
- When a new version is released: run `claude plugin marketplace update biani-aidlc`, then `/reload-plugins`.

The skills read instructions stored in the plugin directory, so Claude Code asks for read permission. To avoid the prompts, add this to the project's `.claude/settings.json` (required when running `claude -p`, because that mode cannot ask):

```json
{ "permissions": { "allow": ["Read(~/.claude/plugins/cache/biani-aidlc/**)"] } }
```

### 1.4. Try it without installing

For one session, from a clone of the `ai-skills` repo. `--plugin-dir` takes the plugin root directory, not a git URL:

```bash
# Vietnamese version
claude --plugin-dir <ai-skills>/source/plugins/aidlc

# English version
claude --plugin-dir <ai-skills>/dict/claude/plugins/aidlc
```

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

Details for each skill: [Skill usage guide](../../docs/en/aidlc/usage.md).

---

## 3. Document structure

The name in parentheses is the skill that creates the document. `[read-only]` marks documents provided by people; the plugin does not edit them. Contents of each type: [Document types](../../docs/en/aidlc/documents.md).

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
- Document status: `draft` → `approved` → `implemented`. See [Process, section 6](../../docs/en/aidlc/process.md#6-traceability-and-change-management) for the meanings.
- Full conventions for frontmatter and IDs: [docs-conventions.md](shared/docs-conventions.md).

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
