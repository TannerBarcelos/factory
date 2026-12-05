# Triggers

Every source pushes events. Nothing polls on a timer. A schedule only exists when something truly has to happen at a set time, like a reminder.

## Sources

### Sentry: native listener

Sentry is connected directly, so Leader gets a built-in event trigger with no webhook to manage.

- **Fires on:** a new issue, or a resolved issue that comes back (regression).
- **Routes to:** Ops, which decides between an infra fix and a code fix task for Builder.

### PostHog: webhook routine

PostHog doesn't push to agents natively, so Leader owns a webhook routine. The routine has its own URL and secret key, and PostHog's destinations post to it.

- **Fires on:** insight alerts (a metric crosses a threshold), and error-tracking issues created or reopened.
- **Routes to:** Ops.
- **Auth:** PostHog sends the routine's secret key in a header. The key was entered once in PostHog's UI and is never printed.

### PlanetScale: webhook routine

Same pattern as PostHog.

- **Fires on:** deploy request events (opened, failed, deployed), branch events, and migration events.
- **Routes to:** Ops. Schema changes and failed migrations reach Ops within seconds.

### Me: chat

- **Feature and bug requests** go straight to Builder.
- **Infra asks** go to Ops.
- **Feedback** on the factory itself stays with Leader.

## Routing rules

| Signal | First stop | Then |
|---|---|---|
| Error or regression (Sentry, PostHog) | Ops | Ops fixes infra causes, or sends a code fix task to Builder |
| Deploy failure or failed migration (PlanetScale, Cloudflare) | Ops | Same |
| Metric alert (PostHog) | Ops | Same |
| Feature or bug request (me) | Builder | T3 Code, then PR Reviewer |
| Duplicate or noise | Dropped | Logged in the source's dedupe log |

Nothing goes from a monitoring tool straight to Builder. Errors always pass through Ops triage first.

## Adding a source

Any tool that can send an HTTP webhook can become a source.

1. **Create the routine.** Ask Leader for a webhook routine named after the source. It returns a unique URL and a secret key.
2. **Register it.** Paste the URL into the tool's webhook, alert or notification settings. If the tool signs requests (Stripe-style), give the routine the signing secret. If it supports custom headers, send the key in a header. Leader can often do this step itself through the tool's connector.
3. **Write the routing rule.** Tell Leader what the events mean and where they go: failures to Ops, product work to Builder.
4. **Add a dedupe key.** Pick a stable id from the payload (issue id, deploy id) so repeats get dropped.
5. **Test it.** Send a test event and confirm the handoff lands where it should.

Good candidates: Cloudflare notifications (health checks, SSL, Worker errors), Convex log streams, Stripe events, uptime monitors.

Sources with native listeners (Sentry, GitHub, Slack, Linear, PagerDuty, Gmail, Teams) skip steps 1 and 2.
