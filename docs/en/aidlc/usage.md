# Skill usage guide

[← README](../../../plugins/aidlc/README.md) | [Document types](documents.md) | [Process](process.md)

## Table of contents

- [1. General principles](#1-general-principles)
- [2. Foundation documents: aidlc:foundation](#2-foundation-documents-aidlcfoundation)
- [3. Feature specification: aidlc:spec](#3-feature-specification-aidlcspec)
- [4. Test cases, test plan: aidlc:testcase](#4-test-cases-test-plan-aidlctestcase)
- [5. Development: aidlc:develop](#5-development-aidlcdevelop)
- [6. Review: aidlc:review](#6-review-aidlcreview)
- [7. Technical decisions: aidlc:decision](#7-technical-decisions-aidlcdecision)
- [8. Improvement: aidlc:retro](#8-improvement-aidlcretro)

## 1. General principles

- Claude stops after each document and before coding for your approval. A document becomes `approved` only when you explicitly say so; silence or moving on to another topic does not count as approval.
- Before approving, read the **Open Questions**: these are the points Claude has no basis for yet.
- If an earlier document is missing (e.g. writing the SAD without an SRD), Claude tells you once and asks whether you want to write it first or continue.
- To change something, say what needs changing; you do not have to edit the file by hand. If you do edit by hand, tell Claude to read it again.
- The names in the examples (`leave-approval`, `api`) are feature and service directory names. If you do not give a name, Claude finds it and tells you which one it chose.

## 2. Foundation documents: `aidlc:foundation`

Run by: BrSE / BA (SRD), Tech Lead (the rest). Do it once per project and update it when the project changes.

```text
/aidlc:foundation initialize docs for this project
/aidlc:foundation write the SRD from the HLR in docs/system/brd/
/aidlc:foundation write the TDD for the api service
/aidlc:foundation add a convention: the api service must not call repositories from controllers
```

- "Initialize docs": Claude proposes a list of documents, you choose, then Claude writes them one by one.
- Recommended order: SRD → SAD → TDD for each service → playbook → deployment, runbook.
- A project that already has code should have at least a TDD for each service, because that is where Claude reads the coding conventions.
- The SRD needs the customer's confirmation before it becomes `approved`.

## 3. Feature specification: `aidlc:spec`

Run by: BrSE / BA (SRS, common spec), Dev (BD, API, DB). Use it for features that have **not been coded yet**; for features already running, use `aidlc:develop`.

```text
/aidlc:spec write the SRS for request approval, wireframes are in docs/interfaces/ui/
/aidlc:spec SRS approved, write the BD for leave-approval
/aidlc:spec edit the leave-approval SRS: the rejection reason is at most 500 characters
/aidlc:spec design the API for creating a leave request for the api service
/aidlc:spec export the leave-approval SRS to Word
```

- For an SRS closer to what you have in mind, write `features/{feature}/brief.md` first with what you know about the feature.
- The BD is written only after the SRS is approved. The API contract and DB design are created in the same pass as the BD and approved together.
- Export to DOCX only after the document is approved, otherwise the two versions will drift apart.

## 4. Test cases, test plan: `aidlc:testcase`

Run by: Tester, QA Lead.

```text
/aidlc:testcase write test cases for leave-approval
/aidlc:testcase update the leave-approval test cases: OQ-02 has been answered
/aidlc:testcase write e2e tests for the flow from requesting leave to deducting leave
/aidlc:testcase write the test plan for the project
/aidlc:testcase export the leave-approval test cases to Excel
```

- Test cases are written from the SRS, not from the code, so they can be written before the code is done.
- A script checks that every requirement in the SRS has a test case, or a reason for not being tested.
- After a bug fix: "add test cases for the bug just fixed".
- To export to Excel with the project's own template, put it at `.aidlc/templates/testcase.xlsx`.
- Automated tests in code belong to `aidlc:develop`.

## 5. Development: `aidlc:develop`

Run by: Dev. DD approver: Tech Lead.

**New feature**

```text
/aidlc:develop implement leave-approval
```

Claude writes `scope.md` and the DD, waits for approval → writes `tasks.md`, waits for approval → codes and runs the tests.

**Requirement changes, bug fixes, refactoring**

```text
fix bug: approving a request twice deducts leave twice
CR: allow same-day leave requests
```

Claude chooses the approach based on the actual size of the change:

| Type | When | Where Claude stops for approval |
| --- | --- | --- |
| Direct edit | Wording or one config value; at most 2 files and about 20 lines, not touching API, DB or business flows | Nowhere, and no record is created |
| Clear bug | The SRS already defines the correct behavior, the cause is certain, and API, DB and permissions are not touched | Before closing the change |
| Small change | Other bugs, small CRs, small refactoring | After `scope.md`; before closing the change |
| Large change | New features; changes to an API that already has callers, to architecture or to permissions; code in two or more services | After scope and DD; after `tasks.md`; before closing the change |

**Closing the change**

```text
/aidlc:develop close the change
```

Claude checks the code against `scope.md`, updates the SRS, BD, API and tables, then moves the record to `changes/archive/`. Do this **before merging**. If you skip it, Claude will read outdated information next time.

## 6. Review: `aidlc:review`

Run by: Dev. Preferably in a **new session**, because the session that wrote the code has trouble seeing its own mistakes.

```text
/aidlc:review review change cr-018
/aidlc:review review this branch
/aidlc:develop fix the issues in the review report
/aidlc:review review again
```

- Code that belongs to a change: creates a 3-part report in that change's `reviews/`. Code that belongs to no change: answers in chat without creating a file.
- Fix all ❌ items, tick the Domain Review part, then close the change and merge.
- To have every review analyze the impact scope, set `review_impact_analysis: true` in `.aidlc/config.yml`.

## 7. Technical decisions: `aidlc:decision`

Run by: Tech Lead, or whoever makes the proposal.

```text
/aidlc:decision compare the options for sending email and write a document so we can decide
/aidlc:decision write an RFC to drop API v1, the mobile and web teams need to agree
/aidlc:decision record feedback on RFC-0002: the mobile team needs 2 more weeks
/aidlc:decision write an ADR: use RabbitMQ to send events between services
/aidlc:decision approve ADR-0001
```

- Do not know what to choose yet: SDD. Have a proposal that several parties must agree to: RFC. Already decided: ADR.
- When you choose an option in an SDD or conclude an RFC, Claude writes the ADR and waits for your approval.
- After you approve an ADR, Claude lists the documents and code that need to be updated accordingly, with the matching skill for each.
- If you just ask a quick "should we use A or B", Claude answers in chat without creating a file.

## 8. Improvement: `aidlc:retro`

When you correct or criticize a skill's output, Claude writes a log to `.aidlc/retro/` by itself. Run periodically:

```text
/aidlc:retro
/aidlc:retro feedback: the testcase skill should support Gherkin
/aidlc:retro clean up perspectives
```

- Project-specific lessons go into `.aidlc/perspectives/`, and Claude reads them before writing that type of document.
- Shortcomings of the skill itself are recorded in `.aidlc/retro/feedback.md`, with project data hidden, to be sent to the plugin owner.
