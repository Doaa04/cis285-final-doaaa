# AI Log

## Prompt

```text
Read the existing Spliit project files. Create the following two PlantUML diagrams:

1. `design/final/architecture.puml`: A component diagram showing the browser, Next.js pages and components, tRPC API routers, shared logic in src/lib, Prisma, and PostgreSQL. Show which layers call each other.
2. `design/final/data-model.puml`: Read prisma/schema.prisma and create a class diagram showing all existing models, their main fields and types, all enums, relationships, and multiplicities.
Use the actual existing code. Do not invent fields or relationships. Keep the diagrams simple and readable.

Identify the actual files involved in adding an expense, from the React form through tRPC and validation to the database.

Create AI_LOG.md and record this prompt and a short summary of what you produced.

Do not implement the new feature yet. Do not modify existing application code, .devcontainer, or migrations. Do not commit or push.
```

## Summary

Created `design/final/architecture.puml` to show the browser-to-Next.js-to-tRPC-to-shared-logic-to-Prisma-to-PostgreSQL call path, including the actual expense form, validation, router, procedure, and persistence files.

Created `design/final/data-model.puml` from `prisma/schema.prisma`, including all eight models, all three enums, scalar fields and types, relationships, and multiplicities.

No application code, `.devcontainer` files, migrations, commits, or pushes were changed.

## Additional prompt

```text
We are implementing F1 - Close a group.

Review the existing architecture.puml and data-model.puml against the actual source code and Prisma schema. Fix any missing models, enums, fields, relationships or multiplicities.

Create docs/final/feature-plan.md, about 2-3 pages, using this exact outline:

# Feature plan: Close a group

## 1. Existing system
Explain the architecture and data model diagrams in one short paragraph each. Trace how an expense is added from the React form through tRPC, validation and the database. Name the actual files.

## 2. Existing code I will change
List the actual affected files and explain each in one sentence.

## 3. Requirements
FR-01: Close a group and display a Closed banner.
FR-02: Reject new expenses when the group is closed.
FR-03: Reject editing and deleting expenses when the group is closed.
FR-04: Reopen the group and allow expense operations again.

Give each requirement a Given/When/Then acceptance criterion.

NFR-01: Existing features must continue working.

Include a short out-of-scope section.

## 4. Design
Describe the database field, migration name, tRPC procedures, server-side validation and UI changes. Include a simple UI sketch.

Create design/final/sequence.puml showing the UI, tRPC, Prisma and database interactions.

Keep the writing simple, concise and appropriate for a beginner student.

Append this prompt and a summary of the results to AI_LOG.md.

Do not implement the feature yet. Do not change application code, existing migrations or .devcontainer. Do not commit or push.
```

## Additional summary

Reviewed `design/final/architecture.puml` and `design/final/data-model.puml` against the current source and Prisma schema. Updated the architecture diagram with exact expense-form paths and made the data-model relationship labels match the schema's exact relation names.

Created `docs/final/feature-plan.md` with the requested outline, acceptance criteria, affected files, design, and UI sketch. Created `design/final/sequence.puml` for close, reopen, and closed-group expense rejection paths.

No application code, existing migrations, `.devcontainer` files, commits, or pushes were changed.

## Review and corrections

Reviewed the feature plan against the current source and Prisma schema. Corrected the migration description to use the migration name `add_group_closed` without assuming a generated timestamp. Added the exact Zod input shape for close and reopen, including non-empty `groupId` validation and a `NOT_FOUND` response for nonexistent groups. Expanded the server-validation design to cover direct create, update, delete, and recurring expense generation.

AI tools used: the AI assistant using Copilot SDK in VS Code, with the `view` tool for file reads, `rg` for source searches, `apply_patch` for document edits, and `bash` for git status and diff checks.
