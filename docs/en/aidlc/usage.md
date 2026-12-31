# Skill Usage Guide

[← README](../../../plugins/aidlc/README.md) | [Document Types](documents.md) | [Process](process.md)

## Table of contents

- [1. General rules](#1-general-rules)
- [2. Foundation docs: aidlc:foundation](#2-foundation-docs-aidlcfoundation)
- [3. Feature specs: aidlc:spec](#3-feature-specs-aidlcspec)
- [4. Test cases and test plan: aidlc:testcase](#4-test-cases-and-test-plan-aidlctestcase)
- [5. Development: aidlc:develop](#5-development-aidlcdevelop)
- [6. Code review: aidlc:review](#6-code-review-aidlcreview)
- [7. Technical decisions: aidlc:decision](#7-technical-decisions-aidlcdecision)
- [8. Process improvement: aidlc:retro](#8-process-improvement-aidlcretro)

## 1. General rules

- Claude stops after every document and before editing code to wait for your approval. A document moves to `approved` only when you explicitly approve it; silence or switching topics does not count as approval.
- Before approving any document, read its **Open Questions** section — those are the gaps where Claude had to make temporary assumptions.
- If you run a downstream step while an upstream document is missing (for example, writing a SAD without an SRD), Claude warns you once and asks whether to create the upstream doc first or continue anyway.
- To request edits to a document, just tell Claude what to change instead of editing the file manually. If you do edit a file by hand, let Claude know so it reloads it.
- In the examples below, `leave-approval` is a feature folder name and `api` is a service name. If you omit names, Claude finds the right one in the project and tells you what it picked.

## 2. Foundation docs: `aidlc:foundation`

Who runs it: BrSE / BA (SRD), Tech Lead (everything else). Run once at project setup, and update whenever architecture or conventions change.

```text
/aidlc:foundation initialize docs for this project
/aidlc:foundation write SRD from HLR in docs/system/brd/
/aidlc:foundation write TDD for service api
/aidlc:foundation add convention: service api must not call repositories from controllers
```

- When you run "initialize docs", Claude proposes a list of foundation docs for you to choose from before drafting them one by one.
- Recommended order: SRD → SAD → per-service TDD → playbook → deployment and runbook.
- For an existing codebase, create at least a TDD for each service so Claude follows your coding conventions.
- Get client confirmation on the SRD before marking it `approved`.

## 3. Feature specs: `aidlc:spec`

Who runs it: BrSE / BA (SRS, common spec), Dev (BD, API, DB). Use this skill only for features **not yet coded**; for changes to live features, use `aidlc:develop`.

```text
/aidlc:spec write SRS for leave approval, wireframe is in docs/interfaces/ui/
/aidlc:spec approve SRS, write BD for leave-approval
/aidlc:spec update SRS leave-approval: rejection reason max 500 characters
/aidlc:spec design create leave request API for service api
/aidlc:spec export SRS leave-approval to Word
```

- To make the first SRS draft closer to your intent, write a short `features/{feature}/brief.md` beforehand (see how to keep it concise in [Document Types — Brief](documents.md#32-brief)).
- Draft the BD only after the SRS is approved. API contracts and DB design are generated alongside the BD and approved together.
- Export to Word (DOCX) only after the Markdown doc is approved so the two versions do not drift apart.

## 4. Test cases and test plan: `aidlc:testcase`

Who runs it: Tester, QA Lead.

```text
/aidlc:testcase write test cases for leave-approval
/aidlc:testcase update test cases for leave-approval: OQ-02 has been answered
/aidlc:testcase write E2E tests for the leave request to balance deduction flow
/aidlc:testcase write test plan for this project
/aidlc:testcase export test cases for leave-approval to Excel
```

- Test cases are derived from the SRS rather than from code, so testers can write them as soon as the SRS is approved without waiting for implementation.
- The validation script checks that every requirement in the SRS has a matching test case (or an explicit reason for skipping it).
- After a bug fix, prompt: "add test cases for the bug we just fixed".
- To export Excel using your project's layout, place your template at `.aidlc/templates/testcase.xlsx`.
- Note: this skill is for manual test cases; unit tests and automated tests in code belong to `aidlc:develop`.

## 5. Development: `aidlc:develop`

Who runs it: Dev. Who approves Detail Design (DD): Tech Lead.

**Implementing a new feature:**

```text
/aidlc:develop implement leave-approval
```

Claude drafts `scope.md` and DD, waits for approval → drafts `tasks.md`, waits for approval → writes code and runs tests.

**Change requests (CR), bug fixes, or refactoring:**

```text
fix bug: approving a leave request twice deducts leave balance twice
CR: allow same-day leave requests
```

Claude chooses the workflow weight based on the real size and risk of the change:

| Size | When it applies | Where Claude pauses for approval |
| --- | --- | --- |
| Direct edit | Copy tweak or single config line; at most 2 files, ~20 lines, no API, DB, or business flow changes | Does not pause; no change record created |
| Clear bug | SRS already defines the expected behavior, root cause is confirmed, no API, DB, or permission changes | Before closing the change |
| Small change | Other bugs, small CRs, small refactors | After `scope.md`, and before closing the change |
| Large change | New features; changes to live APIs with callers, architecture, or permissions; code changes across 2 or more services | After `scope.md` and DD; after `tasks.md`; and before closing the change |

**Closing a change:**

```text
/aidlc:develop close change
```

Claude compares the actual code against `scope.md`, updates SRS, BD, API contracts, and DB design to match, and moves the change record to `changes/archive/`. Always run this **before merging**, otherwise Claude will read stale docs in future sessions.

## 6. Code review: `aidlc:review`

Who runs it: Dev. Run this in a **fresh chat session**, since the session that wrote the code easily overlooks its own mistakes.

```text
/aidlc:review review change cr-018
/aidlc:review review this branch
/aidlc:develop fix issues from the review report
/aidlc:review re-review
```

- When code belongs to an active change, Claude saves a 3-part review report under that change's `reviews/` folder. Otherwise, it replies in chat without creating a file.
- After receiving the report: fix all ❌ items, check off the Domain Review section, then close the change and merge.
- To include impact analysis in every review automatically, set `review_impact_analysis: true` in `.aidlc/config.yml`.

## 7. Technical decisions: `aidlc:decision`

Who runs it: Tech Lead, or whoever proposes the change.

```text
/aidlc:decision compare options for sending email, write a doc to decide
/aidlc:decision write an RFC to deprecate API v1, need mobile and web teams to sign off
/aidlc:decision record feedback on RFC-0002: mobile team needs 2 more weeks
/aidlc:decision write ADR: use RabbitMQ for inter-service events
/aidlc:decision approve ADR-0001
```

- Picking the right doc: unsure which option to pick → SDD; have a concrete proposal needing cross-team sign-off → RFC; decision is made and you want to record why → ADR.
- When you pick an option from an SDD or finalize an RFC, Claude drafts the corresponding ADR and waits for your approval.
- Once the ADR is approved, Claude lists the documents and code areas that need updating, along with which skill to use for each.
- For quick "should we use A or B?" questions, Claude answers in chat without creating a file.

## 8. Process improvement: `aidlc:retro`

Whenever you edit or push back on a skill's output, Claude logs it in `.aidlc/retro/`. Periodically run:

```text
/aidlc:retro
/aidlc:retro feedback: testcase skill should support Gherkin
/aidlc:retro clean up perspectives
```

- Project-specific lessons are added to `.aidlc/perspectives/`, which Claude reads before drafting that document type.
- Gaps in the skill itself are written to `.aidlc/retro/feedback.md` (with project data stripped) so you can share them with the plugin maintainer.
