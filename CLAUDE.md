# CLAUDE.md

## Overview

**itzjulien-platform** is the backend for ITzJulien — AWS CDK infrastructure defining Lambda functions behind API Gateway.

## Commands

```bash
# Type-check (run before every commit)
npx tsc --noEmit

# Lint (run before every commit)
npx eslint .

# Deploy all stacks
make deploy:all

# Generate API clients for the webapp
node scripts/generate-api-clients.mjs
```

## Rules

- **ALWAYS make PRs, NEVER commit directly to main**
- **Run `npx tsc --noEmit` + `npx eslint .` before every commit**
- **Install exact versions:** always use `npm install -E` (or `--save-exact`). No semver ranges — they cause subtle, hard-to-debug issues across environments.
- **Service separation:** each domain gets its own service stack. Shared logic lives in the service's `src/services/` folder, reusable across the project via esbuild.
- **@AthenaApi decorator is MANDATORY** on ALL handlers in service-athena — no exceptions.

## Secrets & Configuration

Sensitive values (API keys, tokens, passwords) are stored in **AWS SSM Parameter Store** — never in code.

Access them at runtime via `@itzworking/powertools`:

```typescript
import { SSMParameterStore } from "@itzworking/powertools";

// Throws if parameter doesn't exist
const apiKey = await SSMParameterStore.requireParameter("/athena/x/api-key");
```

**SSM path convention:** `/{service}/{provider}/{key-name}`

Examples:

- `/athena/x/api-key` — X/Twitter API key
- `/athena/x/access-token` — X/Twitter access token
- `/notifications/email/from-email` — SES sender email

## Architecture

### CDK Stack Structure

Entry point: `bin/platform.ts` — bootstraps a CDK app named `ITzJulien` with stateless stacks, all depending on external stateful resources (`ITzJulienCore`, `ITzJulienStateful` from `itzjulien-core`).

**Service stacks** (business logic):

- `AthenaStatelessStack` — Athena's APIs (AI agent endpoints, authenticated via `@AthenaApi` decorator + `x-athena-key` header)
- `GmailAutomationStatelessStack` — Gmail integration (OAuth, read, draft)
- `MiscStatelessStack` — Miscellaneous APIs

**Capability stacks** (cross-cutting):

- `MonitoringStatelessStack` — CloudWatch alarms for Lambda, billing, SES, API Gateway 5xx
- `SendersStatelessStack` — Email sending via SES, Cognito custom email senders, MJML templates
- `EventsDispatcherStatelessStack` — DynamoDB stream routing

### Directory Layout

```
stacks/
├── shared/                    # Shared utils, constants (imported as @/shared/*)
├── service-athena/            # Athena AI agent APIs
│   ├── decorators/            # @AthenaApi auth decorator
│   └── src/
├── service-gmail-automation/  # Gmail integration
├── service-misc/              # Miscellaneous
└── capabilities/
    ├── service-monitoring/
    ├── service-senders/
    └── service-events-dispatcher/
```

Each service stack has a `stateless.ts` (CDK infra) and `src/` directory:

```
src/
├── dtos/              # Input/output classes for Lambda handlers
├── lambdas/           # Lambda handlers (auto-discovered by CDK)
│   ├── apis/          # API Gateway handlers
│   ├── events/        # EventBridge handlers
│   └── handlers/      # Other handlers (scheduled, streams, etc.)
├── models/            # DynamoDB entities (extend SingleTableItem)
├── repositories/      # Data access layer (extend SingleTableRepository<T>)
└── services/          # Shared business logic, external API clients
```

### Lambda Handler Convention

Handlers are auto-discovered by the CDK framework based on folder path:

- **API handlers:** `src/lambdas/apis/{basePath}/{resource}/{_method}/`
- **Event handlers:** `src/lambdas/events/{event-name}/`
- **Other handlers:** `src/lambdas/handlers/{category}/{function}/`

Each handler folder contains two files:

```
_get/
├── handler.ts                    ← thin entry point (auto-discovered by CDK)
└── get-something-handler.ts      ← actual implementation
```

The implementation class name matches the file name. This avoids dozens of generic `handler.ts` files — search for the descriptive name instead.

Example:

```typescript
// get-athena-status-handler.ts — implementation
@AthenaApi
@LambdaOutput(AthenaStatusOutput)
export class GetAthenaStatusHandler extends APIGatewayLambda<
  EmptyBody,
  AthenaStatusOutput
> {
  async handle(body: EmptyBody, parameters: HandleAPIRequestParameters) {
    return new AthenaStatusOutput({ status: "OK" });
  }
}

// handler.ts — thin entry point
import { GetAthenaStatusHandler } from "./get-athena-status-handler";
export const handler = GetAthenaStatusHandler.toHandler();
```

### Authentication

**Cognito-based (webapp users):**

- CDK-level: `this.apiGateway.addCognitoUserPoolsAuthorizer(basePath, "MainUserPool")`
- Handler-level: `@RequiresCognitoGroups(CognitoGroup.MASTER)`

**API key-based (Athena agent):**

- Handler-level: `@AthenaApi` decorator — validates `x-athena-key` header
- No Cognito authorizer on the `athena` basePath — the decorator handles auth

### DTOs

DTOs define Lambda input/output classes. They extend `DecoratedClass` with `@Attribute` decorators:

```typescript
export class AthenaStatusOutput extends DecoratedClass {
  @Attribute(AttributeType.String)
  status: string;

  constructor(props?: OptionalProps<AthenaStatusOutput>) {
    super(props);
  }
}
```

### Path Aliases (tsconfig)

```
@/shared/*                  → stacks/shared/*
@/service-athena/*          → stacks/service-athena/src/*
@/service-gmail-automation/* → stacks/service-gmail-automation/src/*
@/service-misc/*            → stacks/service-misc/src/*
@/service-monitoring/*      → stacks/capabilities/service-monitoring/src/*
@/service-senders/*         → stacks/capabilities/service-senders/src/*
```

## Code Style

- Prettier with double quotes
- ESLint flat config with import ordering (alphabetical, newlines between groups)
- Pre-commit hook runs lint-staged (ESLint + Prettier)
