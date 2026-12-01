---
description: Run the quality crew on your changes - parallel review and convention check, then tests for whatever they flag, then a final test and lint run
argument-hint: "[base branch, default main]"
allowed-tools: Bash(git diff:*), Bash(git status:*), Bash(git log:*), Bash(npm test), Bash(npm run lint), Bash(npm --prefix course-api test), Bash(npm --prefix course-api run lint)
---
Run the quality-crew workflow on my changes. The base branch is "$ARGUMENTS" (use `main` if that's empty).

**Step 1 — Collect the changes (you, first).**
Run `git diff --name-only <base>...HEAD` and `git status --short`, and get the diff with `git diff <base>...HEAD` plus anything uncommitted. Work out the project folder: the nearest folder above the changed files that has a `package.json`. If none of the changed files has one (for example you only changed the plugin's own files at the repo root), use `course-api/`. If nothing changed at all, say so and stop.

**Step 2 — Review in parallel.**
Start these two subagents at the same time, in a single message, and give both the changed file list and the diff:
- `code-reviewer`: bugs, edge cases and untested paths
- `convention-checker`: the project's CLAUDE.md rules
They don't need each other's results, so don't wait for one before starting the other.

**Step 3 — Write the missing tests (only after step 2 has finished).**
Wait for both results. Then start `test-writer` with the changed files, the high and medium findings, and the **Untested paths** from the reviewer. If both reports came back clean with no untested paths, skip this step and say why.

**Step 4 — Final check (you, last).**
Run the checks for the project folder from step 1 with npm's `--prefix`, so they run there without changing directory: `npm --prefix course-api run lint` and `npm --prefix course-api test` (swap in the real folder if it isn't `course-api`). If the project folder is the repo root, plain `npm run lint` and `npm test`.

**Report** in this format:
- **Verdict:** ready for a PR / needs fixes
- **Review:** high / medium / low counts and the top 3 items
- **Conventions:** failed rules, or "all pass"
- **Tests added:** list, and any that expose real bugs
- **Lint / tests:** final result, one line each

Don't fix application code yourself. Point to what needs fixing.
