# CLAUDE.md

## Overview

**itzbrix-platform** is the backend for ITzBrix — AWS CDK infrastructure defining Lambda functions behind API Gateway.

Part of a 3-repo project: `itzbrix-core` (infra), `itzbrix-platform` (this — API), `itzbrix-www` (frontend).

## Commands

```bash
npx tsc --noEmit                       # Type-check
npx eslint .                           # Lint
make deploy:all                        # Deploy all stacks
node scripts/generate-api-clients.mjs  # Generate API clients for the webapp
```

## Rules

- **Service separation:** each domain gets its own service stack. Thanks to tsconfig path aliases + esbuild, any service's `src/` contents (models, repositories, services) can be imported from other services.

## Lambda Handlers

Handlers are auto-discovered by the ITzWorking framework based on folder path. There are 3 types:

### 1. API handlers

**Path:** `src/lambdas/apis/{basePath}/{resource}/{_method}/`

The folder path maps directly to the API Gateway route:

```
src/lambdas/apis/users/_get/                → GET    /users
src/lambdas/apis/users/_post/               → POST   /users
src/lambdas/apis/users/{userId}/_get/       → GET    /users/{userId}
src/lambdas/apis/users/{userId}/_delete/    → DELETE /users/{userId}
src/lambdas/apis/users/{userId}/avatar/_post → POST  /users/{userId}/avatar
```

Path parameters use curly braces: `{userId}`, `{itemId}`, etc.

Each handler folder contains two files:

```
_get/
├── handler.ts                ← thin entry point (auto-discovered by ITzWorking)
└── list-users-handler.ts       ← actual implementation
```

`handler.ts` is always a thin re-export:

```typescript
import { ListUsersHandler } from "./list-users-handler";
export const handler = ListUsersHandler.toHandler();
```

The implementation extends `APIGatewayLambda`:

```typescript
import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaInput,
  LambdaOutput,
} from "@itzworking/base-lambda";

@LambdaInput(CreateUserInput)
@LambdaOutput(UserOutput)
export class CreateUserHandler extends APIGatewayLambda<
  CreateUserInput,
  UserOutput
> {
  async handle(body: CreateUserInput, parameters: HandleAPIRequestParameters) {
    // ...
    return new UserOutput({
      /* ... */
    });
  }
}
```

**Decorator rules:**

- `@LambdaInput(DtoClass)` — required only when the handler expects a request body (POST/PUT/PATCH). Omit for GET/DELETE with no body.
- `@LambdaOutput(DtoClass)` — required only when the handler returns a response body. Omit when returning nothing.
- **NEVER use raw TypeScript interfaces for input/output.** Always use DecoratedClass classes with `@Attribute` decorators.

**DecoratedClass auto-mapping — do NOT manually map properties:**

The `@LambdaInput` and `@LambdaOutput` decorators handle serialization automatically. The framework strips any property not declared with `@Attribute` on the DTO class. This means:

- **Returning:** pass the entity (or any object with matching properties) directly — do NOT create a new DTO instance with property-by-property mapping.
- **Creating entities from input:** spread the body directly — do NOT destructure and re-assign each field.

```typescript
// BAD — unnecessary manual mapping
return new WorkspaceOutput({
  id: workspace.id,
  name: workspace.name,
  ownerId: workspace.ownerId,
  createdAt: workspace.createdAt,
  updatedAt: workspace.updatedAt,
});

// GOOD — return the entity directly, the framework handles it
return workspace;
```

```typescript
// BAD — redundant destructuring
const workspace = new Workspace({
  name: body.name,
  description: body.description,
  ownerId: cognitoUserId,
});

// GOOD — spread body, add/override computed properties
const workspace = new Workspace({ ...body, ownerId: cognitoUserId });
```

**Authentication:**

- Base paths are protected by Cognito authorizers in `stateless.ts` via `this.apiGateway.addCognitoUserPoolsAuthorizer(basePath, "MainUserPool")`
- If a base path has no default authorizer, handlers on that path are public — **no need for `export const authorizerId = null;`**
- Handler-level: `@RequiresCognitoGroups(CognitoGroup.MASTER)` for group-based access control

**Admin base paths (`-admin` convention):**

Backoffice/admin endpoints use a dedicated `-admin` base path — never mix them into the regular base path. This keeps concerns separate and makes it easy to apply different authorization rules.

- **Naming:** use `{domain}-admin` as the base path (e.g., `workspaces-admin`, `users-admin`)
- **Handler naming:** prefix with `Admin` to avoid name collisions during code search — e.g., `ListAllWorkspacesAdminHandler` in `list-all-workspaces-admin-handler.ts`
- **Authorization:** admin handlers must use `@RequiresCognitoGroups(...)` with the appropriate Cognito group — backoffice access is always gated by Cognito groups. Use the existing group the service already uses; do not change groups unless explicitly asked.
- **DTOs:** create dedicated admin output DTOs that extend the regular output — even if the fields are identical at first. This allows admin-specific fields to be added later without touching the public DTO.

```
src/lambdas/apis/
├── workspaces/                          ← regular endpoints
│   ├── _get/
│   │   └── list-workspaces-handler.ts
│   └── {workspaceId}/_get/
│       └── get-workspace-handler.ts
└── workspaces-admin/                    ← admin/backoffice endpoints
    └── _get/
        └── list-all-workspaces-admin-handler.ts
```

```typescript
// dtos/workspace-output.ts — public DTO
export class WorkspaceOutput extends DecoratedClass {
  @Attribute(AttributeType.String) id: string;
  @Attribute(AttributeType.String) name: string;
  // ...
}

// dtos/workspace-admin-output.ts — admin DTO, extends public
export class WorkspaceAdminOutput extends WorkspaceOutput {
  // Add admin-only fields here as needed
}
```

### 2. Event handlers (EventBridge)

**Path:** `src/lambdas/events/{domain}/{event-name}/`

There are two sources of events, each with a different handler pattern:

#### DynamoDB events (from EventsDispatcher)

When a `SingleTableItem` with `@Entity("User")` is inserted/updated/deleted, the EventsDispatcher automatically fires events — no manual publishing needed:

- INSERT → `UserCreated`
- MODIFY → `UserUpdated`
- REMOVE → `UserDeleted`

```
events/users/user-created/
├── handler.ts                    ← thin entry point (auto-discovered by ITzWorking)
├── handle-user-created.ts        ← actual implementation
└── event.ts                      ← EventBridge rule pattern
```

`handler.ts` is a thin re-export:

```typescript
import { HandleUserCreated } from "./handle-user-created";
export const handler = HandleUserCreated.toHandler();
```

The implementation uses `EventBridgeEvent` with `DynamodbEventDetail<Entity>`:

```typescript
import { EventLambda } from "@itzworking/base-lambda";
import { EventBridgeEvent } from "aws-lambda";
import { ApplicationEventDetail } from "@itzworking/events-manager";
import { DynamodbEventDetail } from "@/service-events-dispatcher/models/dynamodb-event-detail";
import { User } from "@service-users/models/user";

type InputBody = EventBridgeEvent<
  string,
  ApplicationEventDetail<DynamodbEventDetail<User>>
>;

export class HandleUserCreated extends EventLambda<InputBody> {
  async handle(body: InputBody) {
    const user = body.detail.data;
    // ...
  }
}
```

`event.ts` must use an **exact match** with the `EventsDispatcherService.` prefix:

```typescript
import { EventRuleProps } from "@itzworking/cdk";
import * as events from "aws-cdk-lib/aws-events";

export const eventRuleProps: EventRuleProps = {
  eventPattern: {
    detailType: events.Match.anyOf("EventsDispatcherService.UserCreated"),
  },
};
```

#### Custom events (manual via EventsManager)

For events not tied to DynamoDB changes, publish explicitly via `EventsManager`:

```typescript
import { EventsManager } from "@itzworking/events-manager";
await EventsManager.publishEvent(
  UserApprovedEventDetail,
  "UserApproved",
  new UserApprovedEventDetail({ userId }),
);
```

The handler folder includes an `event-detail.ts` defining the event shape as a `DecoratedClass`:

```
events/users/user-approved/
├── handler.ts                    ← thin entry point
├── handle-user-approved.ts       ← actual implementation
├── event.ts                      ← EventBridge rule pattern
└── event-detail.ts               ← event detail class (DecoratedClass)
```

`event-detail.ts`:

```typescript
import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

export class UserApprovedEventDetail extends DecoratedClass {
  @Attribute(AttributeType.String)
  userId: string;

  constructor(props: OptionalProps<UserApprovedEventDetail>) {
    super(props);
  }
}
```

The implementation uses `EventBridgeEvent` with the custom detail class:

```typescript
import { EventLambda } from "@itzworking/base-lambda";
import { EventBridgeEvent } from "aws-lambda";
import { ApplicationEventDetail } from "@itzworking/events-manager";
import { UserApprovedEventDetail } from "./event-detail";

type InputBody = EventBridgeEvent<
  string,
  ApplicationEventDetail<UserApprovedEventDetail>
>;

export class HandleUserApproved extends EventLambda<InputBody> {
  async handle(body: InputBody) {
    const { userId } = body.detail.data;
    // ...
  }
}
```

`event.ts` uses a **suffix match** for custom events:

```typescript
import { EventRuleProps } from "@itzworking/cdk";
import * as events from "aws-cdk-lib/aws-events";

export const eventRuleProps: EventRuleProps = {
  eventPattern: {
    detailType: events.Match.anyOf(events.Match.suffix(".UserApproved")),
  },
};
```

### 3. Scheduled handlers (CRON)

**Path:** `src/lambdas/handlers/{category}/{function}/`

Each handler folder contains:

```
handlers/cleanup/expired-tokens/
├── handler.ts   ← entry point + logic (extends EventLambda<EmptyBody>)
└── lambda.ts    ← CDK function props overrides (timeout, memory, etc.)
```

`lambda.ts` overrides CDK props:

```typescript
import * as nodejs from "aws-cdk-lib/aws-lambda-nodejs";
import { Duration } from "aws-cdk-lib";

export const lambdaFunctionProps: nodejs.NodejsFunctionProps = {
  timeout: Duration.minutes(15),
};
```

## DTOs

DTOs define Lambda input/output classes. **Always use DTOs with `@Attribute` decorators — never raw interfaces.**

They extend `DecoratedClass`:

```typescript
import {
  Attribute,
  AttributeType,
  OptionalProps,
} from "@itzworking/decorated-class";

export class CreateUserInput extends DecoratedClass {
  @Attribute(AttributeType.String)
  firstName: string;

  @Attribute(AttributeType.String)
  email: string;

  constructor(props?: OptionalProps<CreateUserInput>) {
    super(props);
  }
}
```

## Models (DynamoDB Entities)

Models extend `SingleTableItem` with `@Entity`, `@Index`, and optional GSI decorators (`@GSI1` through `@GSI5`):

```typescript
import { Entity, GSI1, Index, SingleTableItem } from "@itzworking/single-table";

@Entity("User")
@Index({
  PK: ["USER", "id"],
  SK: ["USER", "id"],
})
@GSI1({
  PK: ["USER"],
  SK: ["", "createdAt"],
})
export class User extends SingleTableItem {
  @Attribute(AttributeType.String)
  email: string;

  constructor(props?: OptionalProps<User>) {
    super(props);
  }
}
```

**`@Entity("User")`** does two things:

- Sets the `type` property on the class (used for single-table item discrimination)
- Defines the EventsDispatcher event names: `UserCreated` / `UserUpdated` / `UserDeleted`

**GSI rules:**

- Up to 5 GSIs are available: `@GSI1` through `@GSI5`
- GSIs are driven by access patterns — only add them when needed
- GSIs are **hard to modify once in production** — plan them carefully upfront

## Repositories (Data Access Layer)

Repositories extend `SingleTableRepository<T>` and are exported as **singletons** (not classes):

```typescript
import { SingleTableRepository } from "@itzworking/single-table";
import { User } from "../models/user";

class UserRepositoryClass extends SingleTableRepository<User> {
  override readonly tableName = process.env.USERS_TABLE_NAME || "";
}

export const UserRepository = new UserRepositoryClass();
```

### Common repository patterns

**listAll via GSI** — when the primary key is shared by multiple entity types, use a GSI with a fixed PK to list all items of one type:

```typescript
// Model: @GSI1({ PK: ["USER"], SK: ["", "createdAt"] })
async listAll() {
  const item = new User({});
  const { items } = await this.query(item, { index: "GSI1", queryAll: true });
  return items;
}
```

**Sort key prefix query (beginsWith)** — when PK is shared and SK has a compound structure:

```typescript
async listByParent(parentId: string) {
  const item = new Child({ parentId });
  const { items } = await this.query(item, {
    queryAll: true,
    sortKey: { beginsWith: `${item.key().SK.split("#")[0]}#` },
  });
  return items;
}
```

**Incremental counter** — atomic increment using DynamoDB `ADD`:

```typescript
async increment(id: string, field: string, amount: number) {
  const item = new Counter({ id });
  return await this.update(item, {
    input: {
      UpdateExpression: "ADD #field :increment",
      ExpressionAttributeNames: { "#field": field },
      ExpressionAttributeValues: { ":increment": amount },
    },
  });
}
```

**Specialized update methods** — expose named methods for partial updates instead of generic update:

```typescript
async updateStatus(item: User) {
  return await this.update(item, { attributes: ["status"] });
}
```

**Note:** `updatedAt` is automatically managed by `SingleTableItem` on every update — never include it in the `attributes` array.

### Built-in repository methods

`SingleTableRepository<T>` provides: `get`, `insert`, `update`, `delete`, `query`. All return typed instances of `T`.

## Services (Business Logic)

Services are **pure async functions**, not classes. No base class, no dependency injection. They import repositories directly:

```typescript
import { UserRepository } from "../repositories/user-repository";
import { NotFoundError } from "@itzworking/powertools";

export const getOrCreateUser = async (email: string) => {
  const item = new User({ email });
  try {
    return await UserRepository.get(item);
  } catch (error) {
    if (error instanceof NotFoundError) {
      return await UserRepository.insert(item);
    }
    throw error;
  }
};
```

Services can orchestrate across multiple repositories and call other services. Keep them focused — one function per use case.

## Error Handling

Use error classes from `@itzworking/powertools` for proper HTTP status codes:

```typescript
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "@itzworking/powertools";
```

| Error                     | Status | Use case                                       |
| ------------------------- | ------ | ---------------------------------------------- |
| `BadRequestError`         | 400    | Invalid input, validation failure              |
| `UnauthorizedError`       | 401    | Missing or invalid authentication              |
| `PaymentRequiredError`    | 402    | Payment needed                                 |
| `ForbiddenError`          | 403    | Authenticated but not allowed                  |
| `NotFoundError`           | 404    | Resource does not exist                        |
| `ConflictError`           | 409    | Duplicate resource, state conflict             |
| `GoneError`               | 410    | Resource permanently removed                   |
| `PreconditionFailedError` | 412    | Conditional request failed (e.g. stale update) |
| `PayloadTooLargeError`    | 413    | Request body too large                         |
| `TooManyRequestsError`    | 429    | Rate limit exceeded                            |
| `UnexpectedError`         | 500    | Catch-all for unexpected failures              |

## Secrets & Configuration

Sensitive values are stored in **AWS SSM Parameter Store** — never in code.

```typescript
import { SSMParameterStore } from "@itzworking/powertools";
const apiKey = await SSMParameterStore.requireParameter(
  "/service/provider/key-name",
);
```

**SSM path convention:** `/{service}/{provider}/{key-name}`

## Architecture

### CDK Stack Structure

Entry point: `bin/platform.ts`

**Service stacks** (business logic):

- `MiscStatelessStack` — Miscellaneous APIs

**Capability stacks** (cross-cutting):

- `MonitoringStatelessStack` — CloudWatch alarms for Lambda, billing, SES, API Gateway 5xx
- `SendersStatelessStack` — Email sending via SES, Cognito custom email senders, MJML templates
- `EventsDispatcherStatelessStack` — DynamoDB stream routing to EventBridge

### Directory Layout

```
stacks/
├── shared/                    # Shared utils, constants (imported as @/shared/*)
├── service-misc/              # Miscellaneous service
│   ├── stateless.ts           # CDK stack definition
│   └── src/
│       ├── dtos/              # Input/output DTO classes
│       ├── lambdas/           # Lambda handlers (auto-discovered)
│       │   ├── apis/          # API Gateway handlers
│       │   ├── events/        # EventBridge handlers
│       │   └── handlers/      # Scheduled / CRON handlers
│       ├── models/            # DynamoDB entities (extend SingleTableItem)
│       ├── repositories/      # Data access layer (extend SingleTableRepository<T>)
│       └── services/          # Business logic, external API clients
└── capabilities/
    ├── service-monitoring/
    ├── service-senders/
    ├── service-websockets/
    └── service-events-dispatcher/
```

### Path Aliases (tsconfig)

```
@/shared/*                    → stacks/shared/*
@/service-misc/*              → stacks/service-misc/src/*
@/service-monitoring/*        → stacks/capabilities/service-monitoring/src/*
@/service-senders/*           → stacks/capabilities/service-senders/src/*
@/service-websockets/*        → stacks/capabilities/service-websockets/src/*
```

### Creating a New Service Stack

1. **Create the directory structure:**

   ```
   stacks/service-{name}/
   ├── stateless.ts
   └── src/
       ├── dtos/
       ├── lambdas/
       │   ├── apis/
       │   ├── events/
       │   └── handlers/
       ├── models/
       ├── repositories/
       └── services/
   ```

2. **Create `stacks/service-{name}/stateless.ts`:**

   ```typescript
   import { StatelessStack, StatelessStackProps } from "@itzworking/cdk";
   import { Construct } from "constructs";

   export class NewServiceStatelessStack extends StatelessStack {
     constructor(scope: Construct, id: string, props: StatelessStackProps) {
       super(scope, id, props);

       // (Optional) Protect API base paths with Cognito
       const basePathsToProtect = ["your-base-path"];
       for (const basePath of basePathsToProtect) {
         const authorizerId = this.apiGateway.addCognitoUserPoolsAuthorizer(
           basePath,
           "MainUserPool",
         );
         this.apiGateway.setDefaultAuthorizer(basePath, authorizerId);
       }

       // Auto-discover all Lambda handlers from src/lambdas/
       this.loadLambdasFromFolderPath();
     }

     getLambdasFolderPath(): string {
       return `${__dirname}/src/lambdas`;
     }

     getServiceName(): string {
       return "NewService";
     }
   }
   ```

3. **Add path alias to `tsconfig.json`:**

   ```json
   "@/service-{name}/*": ["stacks/service-{name}/src/*"]
   ```

4. **Register the stack in `bin/platform.ts`:**
   ```typescript
   new NewServiceStatelessStack(app, `${applicationName}NewServiceStateless`, {
     description: "NewService: stateless services",
     ...defaultStatelessStackProps,
   });
   ```

## General Rules

- **Do NOT commit, change branch, or create PRs unless explicitly asked**
- **Run `npx tsc --noEmit` + `npx eslint .` after finishing a task** to make sure nothing is broken
- **Install exact versions:** always use `npm install -E` (or `--save-exact`). No semver ranges.
- Prettier with double quotes
- ESLint flat config with import ordering (alphabetical, newlines between groups)
- Pre-commit hook runs lint-staged (ESLint + Prettier)
- No tests currently — do not create test files unless explicitly asked
