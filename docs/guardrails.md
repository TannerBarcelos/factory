# Guardrails

An autonomous factory only works if it can't run away with itself. These are the rules every bot follows.

## Throughput caps

- **At most 2 error-driven code fixes a day** go to Builder. Review capacity is the bottleneck, so the factory spends it on the highest-impact fixes first.
- **Small PRs only.** One task, one PR, to `main`.

## Dedupe logs

Each source has a log of what it has already handed off, keyed by a stable id (GitHub issue id, Sentry issue id or PostHog issue id). A regression that fires ten times becomes one task. Anything already in flight gets dropped quietly.

## The bar for a code task

Ops only sends a code fix task to Builder when it's:

1. a real bug, not noise or a third-party blip,
2. a clear fix with an obvious owner in the code, and
3. real impact, meaning users or revenue are affected.

Everything else gets logged and skipped.

## Human approvals

| Gate | Asked by | When |
|---|---|---|
| Risky merges | PR Reviewer | Auth, payments, data migrations, infrastructure configuration, or anything else PR Reviewer flags as risky. Tanner's OK means the PR can merge and ship through CI/CD. |

## Secrets

- Webhook URLs, secret keys, API tokens, auth codes and card details are **never** printed in chat, logged, or committed.
- Secrets get entered once, straight into the destination app's UI or a secure form.
- This repo contains no URLs, account ids or keys.

## Separation of duties

- Leader routes and never acts.
- Builder codes (through T3) and never merges.
- PR Reviewer reviews every factory PR and merges it when CI is green; Tanner OKs risky merges.
- CI/CD deploys when code merges.
- Ops operates cloud and infrastructure, including DNS, TLS, configuration and database operations. Ops is not the deployer.

## Quiet by default

Bots stay silent when there's nothing worth saying. I hear about handoffs in one line and results when they land, not every heartbeat.
