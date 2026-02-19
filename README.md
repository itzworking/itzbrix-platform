# itzbrix-platform

Stateless backend for [ITzBrix](../README.md) — AWS CDK stacks defining Lambda functions behind API Gateway, EventBridge event handlers, and scheduled tasks.

Part of a 3-repo project: `itzbrix-core` (infra) · **itzbrix-platform** (this — API) · `itzbrix-www` (frontend).

## Setup

```bash
npm install
```

Requires `itzbrix-core` deployed first (stateful resources must exist).

## Commands

```bash
npx tsc --noEmit                       # Type-check
npx eslint .                           # Lint
make deploy:all                        # Deploy all stacks
node scripts/generate-api-clients.mjs  # Generate API clients for itzbrix-www
```

## Service Stacks

| Stack                            | Purpose                                               |
| -------------------------------- | ----------------------------------------------------- |
| `MiscStatelessStack`             | Miscellaneous APIs                                    |
| `MonitoringStatelessStack`       | CloudWatch alarms (Lambda, billing, SES, API Gateway) |
| `SendersStatelessStack`          | Email sending via SES, MJML templates                 |
| `EventsDispatcherStatelessStack` | DynamoDB stream routing to EventBridge                |
| `WebSocketsStatelessStack`       | WebSocket connection management                       |

## Tech

- AWS CDK (TypeScript)
- Lambda + API Gateway
- EventBridge
- [ITzWorking framework](https://itzworking.com) (`@itzworking/*` packages)
