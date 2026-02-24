# Admin Flow (Platform Owner)

## Blueprint Definition

A **Blueprint** is the instruction set for AI website generation. It contains:

- **name** — display name (e.g. "Restaurant", "Portfolio", "E-commerce")
- **configuration** — nested object:
  - **systemPrompt** — instructions sent to Claude Code
  - **source** — S3 link or GitHub URL to starter files that Claude Code clones as a starting point

Blueprints are **global** — created by master users and assignable to any workspace. Multiple public blueprints can coexist.

## Blueprint Model

| Field                        | Type                    | Description                                                                   |
| ---------------------------- | ----------------------- | ----------------------------------------------------------------------------- |
| `name`                       | string                  | Display name                                                                  |
| `workspaceId`                | string?                 | When set, scopes visibility to that workspace. `"public"` = available to all. |
| `configuration`              | BlueprintConfiguration? | Nested config object                                                          |
| `configuration.systemPrompt` | string                  | Instructions for Claude Code                                                  |
| `configuration.source`       | string                  | S3 link or GitHub URL for starter files                                       |

## Flow

```mermaid
flowchart TD
    BP["Master user creates Blueprint\n(name + configuration)"]
    BP --> A

    A["Admin creates Workspace"] --> B["Admin assigns Blueprint\nas workspace default"]
    B --> C["Admin creates Website\n(inherits workspace blueprint)"]
    C --> D["Website created\nstatus: REQUESTED"]

    D --> E{"AI action needed?"}
    E -->|"Initial generation"| F["WebsiteCreated event fires"]
    E -->|"Edit request\n(via messages)"| G["WebsiteMessageCreated event fires"]

    F --> H["Event handler creates AgentTask\n(type: GENERATE or EDIT)"]
    G --> H

    H --> I["AgentTask queued\nstatus: PENDING"]

    I --> J["Laptop polls:\nPOST /agent-tasks/claim"]
    J --> K["Task claimed\nstatus: IN_PROGRESS"]

    K --> L["Claude Code executes\n(systemPrompt + source)"]
    L --> M{"Success?"}

    M -->|"Yes"| N["POST /agent-tasks/{id}/complete\n(push results back)"]
    M -->|"No"| O["POST /agent-tasks/{id}/fail"]

    N --> P["Revision created\nWebsite status updated"]
    O --> P

    P --> E

    Q["CRON: every 5 min"] -.->|"Reset expired\nclaims to PENDING"| I
```

## Agent Task Queue (service-agent-tasks)

Dedicated service stack for remote AI execution tasks.

### Endpoints

| Route                            | Method | Purpose                          | Auth                   |
| -------------------------------- | ------ | -------------------------------- | ---------------------- |
| `/agent-tasks/claim`             | POST   | Claim next pending task (atomic) | Custom decorator (TBD) |
| `/agent-tasks/{taskId}/complete` | POST   | Push results back                | Custom decorator (TBD) |
| `/agent-tasks/{taskId}/fail`     | POST   | Report failure                   | Custom decorator (TBD) |
| `/agent-tasks/{taskId}`          | GET    | Get task details                 | Custom decorator (TBD) |
| `/agent-tasks-admin`             | GET    | List all tasks                   | Cognito (MASTER)       |

### CRON

| Schedule    | Purpose                                                                  |
| ----------- | ------------------------------------------------------------------------ |
| Every 5 min | Reset `IN_PROGRESS` tasks where `claimExpiresAt < now` back to `PENDING` |
