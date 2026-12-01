# Notes

## What it does and how to install it

`quality-crew` is a code-quality plugin. The main thing is one command, `/quality-crew:check`, that I'd run before opening a PR. It looks at what changed on the branch, gets two reviews at the same time (one for bugs and missing edge cases, one for the project's own written rules), then has a third agent write tests for whatever the review said isn't covered, and finishes by running lint and the tests. A skill teaches the test-writer how tests look in this API, and a hook lints every JS file Claude edits.

The repo is both the plugin and its own marketplace, so installing is two lines:

```
/plugin marketplace add juliano-yazbeck/claude-multi-agent-workflow
/plugin install quality-crew@juliano-plugins
```

For local testing I load it with `claude --plugin-dir .` from the repo root and run it against `course-api/` (`cd course-api && npm install` once first, the hook needs that project's ESLint).

## A scoping decision: the reviewers can't run anything

`code-reviewer` and `convention-checker` only get `Read, Grep, Glob`. No Bash, not even for `git diff`. My first instinct was to give the reviewer Bash so it could find the changes itself, but then a "read-only" reviewer could run anything, and the whole point of a reviewer is that it can't change what it's reviewing. So the command collects the diff in the main session first and hands it to both of them. They read, they report, that's it.

The models follow the same logic. The convention checker is on Haiku because its job is mechanical: read the rules in CLAUDE.md, check each one, pass or fail. That doesn't need a big model and it's the cheapest step. The code reviewer and the test writer are on Sonnet, because finding a real bug or writing a test that actually proves one takes more judgement. The test writer is the only one with `Write`, `Edit` and `Bash`, since it has to create test files and run them, and its instructions say it must never touch application code to make a test pass.

## Parallel vs. in sequence

The two reviews run in parallel because neither needs the other. The bug review and the convention check look at the same diff from different angles, so waiting for one before starting the other would just double the time for nothing.

The test writer has to wait. It writes tests *for what the reviewers found*, specifically the reviewer's "untested paths" list and the high and medium findings. If it started at the same time it would just guess what to test. And if both reviews come back clean, the command skips it instead of writing tests for the sake of it.

The bookends run in the main session, in order: collecting the diff has to happen before anything else, and lint plus tests have to be last, because the test writer may have just added files and the final verdict should cover them.
