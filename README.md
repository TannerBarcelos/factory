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
| **1 · Source** | Sentry, PostHog, GitHub Issues, other signals, me | Signals arrive as events: a native listener, webhooks, issues I file, or ad-hoc chat. Nothing polls. |
| **2 · Route** | **Leader** | Errors and deploy failures go to **Ops** first. Feature and bug requests go straight to **Builder**. Noise and duplicates get dropped. |
| **2b · Triage** | **Ops** | Ops sorts each error. Config, cloud and database problems it fixes itself. Code bugs become fix tasks for Builder. |
| **3 · Make the PR** | **Builder → T3 Code** | Builder writes a brief and starts one T3 Code thread per task, all running in parallel. Each thread runs Claude, Codex or Antigravity in its own worktree and branch, then opens a small PR to `main`. |
| **4 · Review the PR** | **PR Reviewer** | A different AI checks the first AI's work. It merges when the PR is good and CI is green, and the merge ships through CI/CD. Needed changes go back to Builder as fix tasks, never as PR comments. Gate: `Tanner OKs risky merges (merge = ship)`. |
| **5 · Evaluate** | Sentry, PostHog | They watch production. New errors, regressions and failed deploys re-enter at step 1. |

**Two lanes, in parallel.** I do deep work hands-on in T3 Code and merge those PRs myself. The factory runs everything else.

## The bots

Each bot is its own Grok Bot agent with one job. → [docs/bots.md](docs/bots.md)

- **Leader ("Chief")**: the front door. It routes signals and never codes, reviews, deploys or fixes.
- **Ops**: triages every error and deploy failure, and owns cloud, deploys, migrations, DNS and TLS.
- **Builder**: the coding dispatcher and code reader. Every code change runs as a T3 Code agent.
- **PR Reviewer**: watches GitHub, reviews, merges on green, and sends fix tasks back to Builder.

## Triggers (all push, no polling)

→ [docs/triggers.md](docs/triggers.md)

| Source | How it reaches Leader | Events | Routed to |
|---|---|---|---|
| Sentry | Native listener | New issue, regressed issue | Ops |
| PostHog | Webhook routine | Insight alerts, error-tracking issue created or reopened | Ops |
| GitHub Issues | Webhook | Issue opened or reopened: features and bugs | Builder |
| Other signals | Various | Feedback, database ops issues, etc. | Leader routes by type |
| Me | Issues I file, plus ad-hoc chat | Feature and bug requests | Builder (or Ops for infra asks) |

## Coding with Grok Bot + T3 Code

This is the core of the factory. Builder never edits code. It turns each task into a T3 Code thread with a brief (goal, acceptance criteria, stack trace or failing log, a regression test), and those threads run side by side in isolated worktrees. CI failures go back to the same thread. Review fixes land on the same branch. → [docs/coding-with-t3.md](docs/coding-with-t3.md)

## Human gates

I approve three things. Everything else runs on its own.

1. **Risk-tier merges.** PR Reviewer asks me directly.
2. **Risky production changes.** Ops asks before touching DNS, TLS, databases or deploy config in ways that could break prod.
3. **Payments.** Nothing gets bought without me tapping Pay.

## Guardrails

→ [docs/guardrails.md](docs/guardrails.md)

- **Daily caps.** At most 2 error-driven code fixes a day, so review never piles up.
- **Dedupe logs.** Each source keeps a log of what it has already handed off, so a noisy error becomes one task, not twenty.
- **Clear-fix bar.** A code task needs a real bug, a clear fix and real user impact.
- **Secrets stay secret.** Webhook keys, tokens and card details are never printed, logged or committed.
- **Separation of duties.** The bot that writes code never merges it. The bot that merges never deploys.

## Add a new source

Any app that can send a webhook can feed the factory:

1. Ask Leader for a **webhook routine** for the app. The routine gets its own URL and secret key.
2. Paste the URL into the app's webhook or alert settings (Leader can often do this through the app's connector).
3. Tell Leader how to route it: errors and failures go to Ops, product requests go to Builder.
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
