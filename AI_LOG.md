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

## Implementation prompt

```text
You are working in a GitHub Codespace on my copy of Spliit (Next.js, TypeScript, tRPC, Prisma, PostgreSQL), on the current branch feature/doaaa-final.

Do not create branches. Do not commit or push.

Read docs/final/feature-plan.md, then inspect the files it lists.

Implement F1 - Close a group exactly as planned:

- Add the Close group and Reopen group functionality.
- Display a Closed banner when the group is closed.
- Reject expense creation, editing and deletion on the server when the group is closed, including recurring expense write paths.
- Restore expense operations when the group is reopened.
- Follow existing patterns: tRPC procedures in src/trpc/routers, Zod validation, shadcn/ui components, and UI text in messages/en-US.json.
- Update prisma/schema.prisma and create the migration using npx prisma migrate dev --name add_group_closed.
- Never edit old migrations.
- Validate input on the server.
- Do not modify .devcontainer/.
- Write at least 3 Jest unit tests next to the code for the new logic, run them, and make them pass.
- Add an idempotent script "seed:demo" in package.json that creates a demo group with id "final-demo", 3 participants and a few expenses that show the feature.
- Check how the existing Codespace setup loads demo data so final-demo is available in a fresh Codespace without modifying .devcontainer/.

Then run npm test and npm run check-types, fix any problems you caused, and report what you changed and the test results.

Do not claim a test passed unless you ran it.

Finally, add a Test results table (requirement, test, pass/fail) to docs/final/feature-plan.md, record the prompt and results in AI_LOG.md, and list the files I need to commit.

Keep the implementation simple. Do not add unnecessary features.
```

## Implementation results

Implemented close/reopen group mutations with Zod `groupId` validation and nonexistent-group handling. Added `closedAt` to `Group`, created and applied the `add_group_closed` migration, and added server-side closed-group checks to create, update, delete, and recurring expense writes.

Added Close group and Reopen group UI, a Closed banner, hidden create controls, and disabled save/delete controls. Added an idempotent `seed:demo` script that creates `final-demo` with three participants and three expenses. Confirmed the Codespace setup already runs `npm run seed:demo` from `.devcontainer/post-create.sh`, without changing `.devcontainer`.

Validation results:

- Focused Jest run: 34 tests passed across two projects.
- Full `npm test`: 42 suites and 522 tests passed.
- `npm run check-types`: passed.
- `npm run seed:demo`: passed twice, confirming idempotency.

AI tools used: the AI assistant using Copilot SDK in VS Code, with `view` for file reads, `rg` for searches, `apply_patch` for edits, `multi_tool_use.parallel` for independent reads, and `bash` for Prisma migration, tests, type checks, seed runs, and git checks.
