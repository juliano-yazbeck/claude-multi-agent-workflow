# quality-crew

A code-quality crew for Express APIs. One command reviews your changes from two angles at the same time, then writes tests for whatever the review flagged, then runs lint and tests and tells you if it's ready for a PR. A hook lints every JS file Claude edits so nothing slips through in between.

It's built and tested against the small Express API in `course-api/`.

## Install

```
/plugin marketplace add juliano-yazbeck/claude-multi-agent-workflow
/plugin install quality-crew@juliano-plugins
```

Or, to try it from a clone without installing: `claude --plugin-dir .` from the repo root.

## What's inside

| Piece | Name | What it does |
|---|---|---|
| Command | `/quality-crew:check [base]` | The whole workflow (below). Base branch defaults to `main`. |
| Subagent | `code-reviewer` | Read-only. Bugs, missed edge cases, and a list of untested paths. Sonnet. |
| Subagent | `convention-checker` | Read-only. Checks changes against the project's own `CLAUDE.md` rules, pass/fail per rule. Haiku. |
| Subagent | `test-writer` | Can write and run. Adds the missing tests the review found and runs them. Never changes app code. Sonnet. |
| Skill | `api-test-conventions` | How tests are written in this API: node:test + supertest, `store.reset()`, one behaviour per test, happy/404/400. |
| Hook | PostToolUse lint | After any `.js` edit, runs ESLint from that file's own project. Errors go straight back to Claude. |

## The workflow

```
/quality-crew:check
  1. collect the diff                          (main session)
  2. code-reviewer  ┐  run in parallel
     convention-checker ┘
  3. test-writer                               (waits for step 2)
  4. npm run lint + npm test                   (main session)
  → verdict: ready for a PR / needs fixes
```

## Requirements

Node and npm, and `npm install` run once in the project you're checking (the hook uses that project's ESLint).
