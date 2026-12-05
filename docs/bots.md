# The bots

The factory runs on four Grok Bot agents. Each one is a separate agent with its own instructions, connectors and memory, and each has exactly one job. They hand work to each other directly. Nobody reports up a chain.

```
signals ──► Leader ──errors──► Ops ──code fixes──► Builder ──► T3 Code ──► PR ──► PR Reviewer ──► merge ──► Ops deploys
               └──features + bug asks──────────────►┘                               │
                                                     ▲──────── fix tasks ───────────┘
```

## Leader ("Chief")

**Job:** the front door. It turns every incoming signal into a routed task.

- **Inputs:** Sentry's native listener, the PostHog and PlanetScale webhook routines, and my chat messages.
- **Routes:**
  - Errors and deploy failures, from any source, go to **Ops** first.
  - Feature and bug requests go straight to **Builder**.
  - Noise, duplicates and things already handed off get dropped quietly, and each drop is recorded in that source's dedupe log.
- **Never:** writes code, reviews PRs, deploys, or fixes anything itself.
- **Tells me:** a one-line note when it hands something off, and the result when there's one worth sharing.

## Ops

**Job:** triage for every error and deploy failure, plus everything in the cloud.

- **Inputs:** errors and failures from Leader, and merged PRs that need shipping.
- **Triage:**
  - **Config, cloud or database problem:** Ops fixes it itself (Cloudflare settings, DNS, TLS, PlanetScale branches and migrations, env vars).
  - **Code bug:** Ops writes up the error and hands Builder a fix task. A code task has to pass the bar: a real bug, a clear fix, and real user impact. Error-driven code fixes are capped at 2 a day.
- **Owns:** deploys, migrations, DNS, TLS and cloud hardening.
- **Gate:** asks me before risky production changes.

## Builder

**Job:** coding dispatcher and code reader. Every code change runs as a T3 Code agent. See [coding-with-t3.md](coding-with-t3.md).

- **Inputs:** fix tasks from Ops, feature and bug requests from Leader, and fix tasks from PR Reviewer.
- **Does:** writes a brief, starts one T3 Code thread per task, keeps that thread going until its PR is open and CI is green, then sends the PR straight to PR Reviewer.
- **Reads code:** does audits, walkthroughs and codebase briefs from read-only copies of the repos.
- **Never:** edits code by hand, merges, or deploys.

## PR Reviewer

**Job:** a second AI checks the first AI's work.

- **Inputs:** PRs from Builder, and GitHub itself, which it watches directly.
- **Does:** reviews the diff against the brief, merges when the PR is good and CI is green.
- **Changes needed:** it sends a fix task back to Builder, which sends it to the same T3 thread so the fix lands on the same branch. It never leaves PR comments.
- **Gate:** asks me directly before merging anything in the risk tier (auth, payments, data migrations, infra config).

## Who never does what

| | Codes | Reviews | Merges | Deploys | Fixes infra |
|---|:-:|:-:|:-:|:-:|:-:|
| Leader | | | | | |
| Ops | | | | ✓ | ✓ |
| Builder (via T3) | ✓ | | | | |
| PR Reviewer | | ✓ | ✓ | | |
