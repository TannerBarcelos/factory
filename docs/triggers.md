# Triggers

Every source pushes events. Nothing polls on a timer. GitHub Issues is the main input: issues-only webhooks from all repositories send issue-opened and issue-reopened events to Leader. Sentry, PostHog, other signals and ad-hoc chat also feed Leader.

## Sources

### GitHub Issues: main input

Issues-only webhooks from every repository deliver issue events to Leader.

- **Fires on:** an issue opened or reopened. Pull request events are not intake events.
- **Routes to:** Builder for feature and bug requests; Ops for infrastructure or database operations issues.

### Sentry: native listener

Sentry is connected directly, so Leader gets a built-in event trigger with no webhook to manage.

- **Fires on:** a new issue, or a resolved issue that comes back (regression).
- **Routes to:** Ops for infrastructure causes, or Builder for code fixes.

### PostHog: webhook routine

PostHog doesn't push to agents natively, so Leader owns a webhook routine. The routine has its own URL and secret key, and PostHog's destinations post to it.

- **Fires on:** insight alerts (a metric crosses a threshold), and error-tracking issues created or reopened.
- **Routes to:** Ops for infrastructure causes, or Builder for code fixes.
- **Auth:** PostHog sends the routine's secret key in a header. The key was entered once in PostHog's UI and is never printed.

### Other signals

Feedback, database operations issues and other signals can reach Leader through their available listener, webhook or connector. Leader routes infrastructure and database operations work to Ops, and code or product work to Builder.

### Ad-hoc chat

Ad-hoc chat requests are an additional input to Leader, alongside issue and signal events.

- **Feature and bug requests** go to Builder.
- **Infrastructure and database operations requests** go to Ops.

## Routing rules

| Signal | First stop | Then |
|---|---|---|
| GitHub issue opened or reopened (all repos) | Leader | Feature and bug requests go to Builder; infrastructure and database operations issues go to Ops |
| Error or regression (Sentry, PostHog) | Leader | Ops handles infrastructure causes; code fixes go to Builder |
| Feedback or other signal | Leader | Routed by type to Ops or Builder |
| Ad-hoc chat request | Leader | Routed by type to Ops or Builder |
| Duplicate or noise | Leader | Dropped and recorded in the source's dedupe log |

Builder sends factory PRs directly to PR Reviewer. PR Reviewer reviews every factory PR and merges it when CI is green. The merge triggers deployment through CI/CD; Ops operates cloud and infrastructure rather than deploying code. Tanner OKs risky merges. Tanner's separate deep-work lane is hands-on in T3, where he merges his own PRs; the factory handles the remaining work asynchronously around the clock.

## Adding a source

Any tool that can send an HTTP webhook can become an additional source.

1. **Create the routine.** Ask Leader for a webhook routine named after the source. It returns a unique URL and a secret key.
2. **Register it.** Paste the URL into the tool's webhook, alert or notification settings. If the tool signs requests (Stripe-style), give the routine the signing secret. If it supports custom headers, send the key in a header. Leader can often do this step itself through the tool's connector.
3. **Write the routing rule.** Tell Leader what the events mean and where they go: infrastructure or database operations to Ops, code and product work to Builder.
4. **Add a dedupe key.** Pick a stable id from the payload (issue id or event id) so repeats get dropped.
5. **Test it.** Send a test event and confirm the handoff lands where it should.

Good candidates: Cloudflare notifications (health checks, SSL, Worker errors), Convex log streams, Stripe events, uptime monitors.

Sources with native listeners (Sentry, Slack, Linear, PagerDuty, Gmail, Teams) skip steps 1 and 2.
