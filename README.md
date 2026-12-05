# factory

**My AI software factory: Grok Bot agents + T3 Code, fully event-driven.**

Errors, alerts and ideas go in. Reviewed, merged, deployed fixes come out. Four Grok Bot agents run the loop. T3 Code agents write every line of code. I step in only where the risk is real.

![The factory: signals from Sentry, PostHog, GitHub Issues, other signals and Tanner flow into Leader. Errors go to Ops for triage and code fixes go to Builder, which runs parallel T3 Code threads, each running Claude, Codex or Antigravity, that open small PRs. PR Reviewer reviews and merges them, with Tanner OKing risky merges (merge = ship). Merges ship through CI/CD to production, where Sentry and PostHog feed new signals back in. In a second lane, Tanner does deep work hands-on in T3 and merges those PRs.](diagram/factory.png)

<sub>Editable source: [`diagram/factory.excalidraw`](diagram/factory.excalidraw) (open it at [excalidraw.com](https://excalidraw.com)) · vector: [`diagram/factory.svg`](diagram/factory.svg)</sub>

---

## The loop

Chris Coyier [described a software factory](https://x.com/chriscoyier/status/2128997983463387610) as a five-step circle: **source → make PR → review PR → deploy → evaluate**. The real design work is picking which steps get a human and which get AI. Mine runs the same circle, except that deploy isn't a separate step: a merge ships through CI/CD.

| Step | Who | What happens |
|---|---|---|
| **1 · Source** | GitHub Issues, Sentry, PostHog, other signals, Tanner | GitHub Issues webhooks (issues only, across all repos) are the main input. Other events arrive through listeners or webhooks; Tanner can also send ad-hoc chat requests. Nothing polls. |
| **2 · Route** | **Leader** | Leader is the intake and routes issues and signals to Ops or Builder. Errors and infrastructure/database operations issues go to Ops; feature and bug requests go to Builder. Noise and duplicates get dropped. |
| **2b · Triage** | **Ops** | Ops operates cloud and infrastructure, including DNS, TLS, configuration and database operations. Code bugs become fix tasks for Builder. CI/CD deploys on merge. |
| **3 · Make the PR** | **Builder → T3 Code** | Builder writes a brief and starts one T3 Code thread per task, all running in parallel. Each thread runs Claude, Codex or Antigravity in its own worktree and branch, then opens a small PR to `main`. |
| **4 · Review the PR** | **PR Reviewer** | PR Reviewer reviews every factory PR and merges when it is good and CI is green; the merge ships through CI/CD. Needed changes go directly back to Builder as fix tasks, never as PR comments. Tanner OKs risky merges: `Tanner OKs risky merges (merge = ship)`. |
| **5 · Evaluate** | Sentry, PostHog | They watch production. New errors, regressions and failed deploys re-enter at step 1. |

**Two lanes, in parallel.** I do deep work hands-on in T3 Code and merge those PRs myself. The factory runs everything else.

## The bots

Each bot is its own Grok Bot agent with one job. → [docs/bots.md](docs/bots.md)

- **Leader**: the intake for issues, signals and ad-hoc chat. It routes work and never codes, reviews, deploys or fixes.
- **Ops**: the cloud and infrastructure operator, including DNS, TLS, configuration and database operations. CI/CD deploys on merge.
- **Builder**: the coding dispatcher and code reader. Every code change runs as a T3 Code agent.
- **PR Reviewer**: watches GitHub, reviews, merges on green, and sends fix tasks back to Builder.

## Triggers (all push, no polling)

→ [docs/triggers.md](docs/triggers.md)

| Source | How it reaches Leader | Events | Routed to |
|---|---|---|---|
| GitHub Issues (main input) | Issues-only webhooks from all repos into Leader | Issue opened or reopened: features and bugs | Leader routes to Builder |
| Sentry | Native listener into Leader | New issue, regressed issue | Leader routes to Ops or Builder |
| PostHog | Webhook into Leader | Insight alerts, error-tracking issue created or reopened | Leader routes to Ops or Builder |
| Other signals | Various into Leader | Feedback, database ops issues, etc. | Leader routes by type |
| Tanner | Issues filed, plus ad-hoc chat | Feature and bug requests or direct requests | Leader routes to Builder or Ops |

## Coding with Grok Bot + T3 Code

This is the core of the factory. Builder never edits code. It turns each task into a T3 Code thread with a brief (goal, acceptance criteria, stack trace or failing log, a regression test), and those threads run side by side in isolated worktrees. CI failures go back to the same thread. Review fixes land on the same branch. → [docs/coding-with-t3.md](docs/coding-with-t3.md)

## Human gates

The only human gate is risky merges. Everything else runs on its own.

**Risky merges.** PR Reviewer asks me directly before merging a risky PR. A merge ships through CI/CD.

## Guardrails

→ [docs/guardrails.md](docs/guardrails.md)

- **Daily caps.** At most 2 error-driven code fixes a day, so review never piles up.
- **Dedupe logs.** Each source keeps a log of what it has already handed off, so a noisy error becomes one task, not twenty.
- **Clear-fix bar.** A code task needs a real bug, a clear fix and real user impact.
- **Secrets stay secret.** Webhook keys, tokens and card details are never printed, logged or committed.
- **Separation of duties.** Builder writes code and sends each factory PR directly to PR Reviewer. PR Reviewer reviews every factory PR and merges it; Tanner OKs risky merges. CI/CD deploys on merge. Ops operates cloud and infrastructure, not deployments.

## Add a new source

Any app that can send a webhook can feed the factory:

1. Ask Leader for an **issues-only webhook** for a GitHub repository, or a webhook routine for another signal source. The routine gets its own URL and secret key.
2. Paste the URL into the app's webhook or alert settings (Leader can often do this through the app's connector).
3. Tell Leader how to route it: infrastructure and database operations issues go to Ops; code fixes and product requests go to Builder.
4. Send a test event and check that it lands.

Full walkthrough: [docs/triggers.md#adding-a-source](docs/triggers.md#adding-a-source).

## Repo layout

```
README.md
docs/
  bots.md             each agent's job, inputs and outputs
  triggers.md         sources, events, routing, adding a source
  coding-with-t3.md   how Builder runs T3 Code agents
  guardrails.md       caps, dedupe, approvals, secrets
diagram/
  factory.excalidraw  editable diagram (open at excalidraw.com)
  factory.svg / .png  rendered exports
  scripts/            generator + headless renderer
  logos/              product marks (see NOTICE)
NOTICE
LICENSE
```

To regenerate the diagram: `cd diagram && npm install && npm run all` (needs Chrome at `/usr/bin/google-chrome`).

---

Logos belong to their owners. See [NOTICE](NOTICE).
