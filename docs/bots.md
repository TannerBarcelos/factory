# The bots

The factory runs on four Grok Bot agents. Each one is a separate agent with its own instructions, connectors and memory, and each has exactly one job. They hand work to each other directly. Nobody reports up a chain.

```
GitHub Issues ─┐
Sentry ────────┤
PostHog ───────┼─► Leader ──► Ops (cloud + infrastructure)
Other signals ─┤       └────► Builder ──► T3 Code ──► PR ──► PR Reviewer ──► merge ──► CI/CD deploy
Ad-hoc chat ───┘                                      ▲             │
                                                      └─ fix task ──┘
```

## Leader

**Job:** the intake. It receives GitHub Issues webhooks, monitoring events, other signals and ad-hoc chat, then routes each item.

- **Main input:** issues-only webhooks from every repository, for issues opened or reopened.
- **Other inputs:** Sentry's native listener, PostHog webhooks, feedback and other signals, and Tanner's ad-hoc chat requests.
- **Routes:** infrastructure and database operations issues to **Ops**; feature and bug requests or code fixes to **Builder**.
- **Never:** writes code, reviews or merges PRs, deploys, or fixes anything itself.
- **Tells Tanner:** a one-line note when it hands something off, and the result when there's one worth sharing.

## Ops

**Job:** cloud and infrastructure operator.

- **Inputs:** cloud, infrastructure and database operations issues routed by Leader.
- **Owns:** cloud and infrastructure operations, including DNS, TLS, environment and deploy configuration, and database operations.
- **Code bugs:** writes up the error and hands Builder a fix task. Error-driven code fixes are capped at 2 a day and must meet the clear-fix bar.
- **Deploys:** CI/CD pipelines deploy when code merges. Ops does not deploy code.
- **Human gate:** none for routine operations. The only human gate is Tanner approving risky merges.

## Builder

**Job:** coding dispatcher and code reader. Every code change runs as a T3 Code agent. See [coding-with-t3.md](coding-with-t3.md).

- **Inputs:** feature and bug requests from Leader, code-fix tasks from Ops, and review fix tasks from PR Reviewer.
- **Does:** writes a brief, starts one T3 Code thread per task, keeps that thread going until its PR is open and CI is green, then sends the PR directly to PR Reviewer.
- **Reads code:** does audits, walkthroughs and codebase briefs from read-only copies of the repos.
- **Never:** edits code by hand, merges, or deploys.

## PR Reviewer

**Job:** reviews every factory PR and merges it when it is ready.

- **Inputs:** factory PRs sent directly by Builder, and GitHub itself, which it watches directly.
- **Does:** reviews every factory PR against the brief and merges when the PR is good and CI is green. Merging triggers CI/CD deployment.
- **Changes needed:** sends a fix task directly back to Builder, which sends it to the same T3 thread so the fix lands on the same branch. It never leaves PR comments.
- **Human gate:** asks Tanner before merging a risky PR. The gate is `Tanner OKs risky merges (merge = ship)`.

## Tanner's two lanes

Tanner does deep work hands-on in T3 and merges his own PRs. The factory handles everything else asynchronously around the clock.

## Who owns each step

| Role | Intake and routing | Codes | Reviews factory PRs | Merges factory PRs | Deploys | Cloud and infrastructure |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Leader | ✓ | | | | | |
| Ops | | | | | | ✓ |
| Builder (via T3) | | ✓ | | | | |
| PR Reviewer | | | ✓ | ✓ | | |
| CI/CD | | | | | ✓ | |
| Tanner | | Hands-on lane | | Own PRs | | |
