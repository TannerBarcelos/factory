# Coding with Grok Bot + T3 Code

This is the heart of the factory. Builder is a Grok Bot agent that writes no code itself. Every change runs as a [T3 Code](https://t3.codes) agent, one thread per task, side by side.

## Flow

```
Ops fix task ─┐
Leader ask  ──┼─► Builder ──brief──► T3 thread A (worktree fix/…)  ─► PR #1 ─┐
PR Reviewer ──┘           ├─brief──► T3 thread B (worktree feat/…) ─► PR #2 ─┼─► PR Reviewer ─► merge ─► CI/CD deploy
  fix task                └─brief──► T3 thread C (worktree fix/…)  ─► PR #3 ─┘        │
         ▲                                                                            │
         └──────────────── changes needed (same thread, same branch) ◄────────────────┘
```

## 1. The brief

For each task, Builder finds the repo's project in T3 Code and starts a thread with a brief:

- **Goal:** what should be true when it's done.
- **Acceptance criteria:** how we'll know.
- **Evidence:** the stack trace, failing log, or Sentry/PostHog issue that started it.
- **Test:** add a regression test that fails before the fix and passes after.
- **Scope:** open a small PR to `main`. One task, one PR.

## 2. Parallel agents, isolated workspaces

Each task gets its own T3 thread and its own git worktree and branch. Three bugs mean three agents working at once, with no shared working directory and no stepping on each other. The coding model behind each thread is pluggable in T3 Code.

## 3. CI is part of the job

Builder stays on each thread until its PR is open **and** CI is green. If a check fails, Builder sends the failing log back to the same thread, and the agent fixes it on the same branch.

## 4. Handoff to review

When CI is green, Builder sends the PR straight to PR Reviewer. PR Reviewer reviews every factory PR and merges it when ready. Tanner OKs risky merges; merging triggers CI/CD deployment. No status report goes up to Leader.

## 5. The fix loop

PR Reviewer reads the diff against the brief. If something needs changing, it sends Builder a fix task rather than leaving PR comments. Builder sends that task to **the thread that opened the PR**, so the fix lands on the same branch with full context. Once CI is green again, PR Reviewer re-reviews and merges. CI/CD deploys on merge; Ops operates cloud and infrastructure rather than deploying code.

## Tanner's lane

Tanner does deep work hands-on in T3 and merges his own PRs. The factory handles everything else asynchronously around the clock.

## Why it works

- **Small PRs** are quick to review and easy to revert.
- **One thread per task** keeps context tight and runs work in parallel.
- **AI reviews AI:** the agent that wrote the code never approves it.
- **Builder never merges.** PR Reviewer reviews every factory PR, merges it, and Tanner OKs risky merges. CI/CD handles deployment after merge.
