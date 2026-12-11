# Feature plan: Close a group

## 1. Existing system

The architecture diagram shows a browser calling a Next.js page, which renders React components. The expense form calls the tRPC React client in `src/trpc/client.tsx`, and the request reaches `src/app/api/trpc/[trpc]/route.ts`. The route dispatches through the app, group, and expense routers. Shared code in `src/lib` performs validation and database work, `src/lib/prisma.ts` creates the Prisma client, and Prisma sends SQL to PostgreSQL.

The data-model diagram shows the existing eight models: `Group`, `Participant`, `Category`, `Expense`, `ExpenseDocument`, `RecurringExpenseLink`, `ExpensePaidFor`, and `Activity`. It also shows the `SplitMode`, `RecurrenceRule`, and `ActivityType` enums. A group owns participants, expenses, and activities; expenses connect to a payer, one or more paid-for rows, an optional category, optional documents, and an optional recurring link.

Adding an expense starts at `src/app/groups/[groupId]/expenses/create/page.tsx`, which renders `src/app/groups/[groupId]/expenses/create-expense-form.tsx`. `create-expense-form.tsx` uses `src/app/groups/[groupId]/expenses/expense-form.tsx`. The form uses `expenseFormSchema` from `src/lib/schemas.ts` to validate and convert display values to minor units. It calls `trpc.groups.expenses.create` from `src/trpc/client.tsx`. The request passes through `src/app/api/trpc/[trpc]/route.ts`, `src/trpc/routers/_app.ts`, `src/trpc/routers/groups/index.ts`, and `src/trpc/routers/groups/expenses/index.ts`. `src/trpc/routers/groups/expenses/create.procedure.ts` validates the tRPC input and calls `createExpense` in `src/lib/api.ts`. That function writes the expense and related rows through `src/lib/prisma.ts`, using the models in `prisma/schema.prisma`, and PostgreSQL stores the result.

## 2. Existing code I will change

- `prisma/schema.prisma` — add a nullable `closedAt` timestamp to `Group`.
- `prisma/migrations/*_add_group_closed/migration.sql` — add the new timestamp column; the migration name is `add_group_closed`, and Prisma generates the timestamped folder.
- `src/lib/api.ts` — add close/reopen functions and a shared check that rejects direct and recurring expense writes for a closed group.
- `src/trpc/routers/groups/close.procedure.ts` — add the new tRPC close mutation.
- `src/trpc/routers/groups/reopen.procedure.ts` — add the new tRPC reopen mutation.
- `src/trpc/routers/groups/index.ts` — register the close and reopen procedures.
- `src/components/group-form.tsx` — show a Close group action on the settings form for an open group.
- `src/components/close-group-button.tsx` — provide the close button and call the close mutation.
- `src/components/delete-popup.tsx` — accept a disabled prop so closed groups cannot delete expenses.
- `src/app/groups/[groupId]/layout.client.tsx` — render the Closed banner in every group page.
- `src/app/groups/[groupId]/closed-group-notice.tsx` — show the Closed banner and a Reopen button.
- `src/app/groups/[groupId]/expenses/page.client.tsx` — hide create-expense controls when the group is closed.
- `src/app/groups/[groupId]/expenses/expense-form.tsx` — disable save and delete controls for a closed group.
- `messages/en-US.json` — add the close, reopen, and Closed banner text.
- `src/lib/api.test.ts` — test that create, update, delete, and recurring expense writes are rejected for a closed group.
- `package.json` — define the idempotent `seed:demo` script.
- `src/scripts/seed-demo.ts` — seed the `final-demo` group, participants, and expenses.

## 3. Requirements

### FR-01: Close a group and display a Closed banner

**Given** an open group is displayed in Settings,  
**When** the user selects Close group and confirms,  
**Then** the group is stored as closed and a Closed banner appears on the group pages.

### FR-02: Reject new expenses when the group is closed

**Given** a group is closed,  
**When** a user tries to create a new expense,  
**Then** the server rejects the request with a forbidden error and no expense is created.

### FR-03: Reject editing and deleting expenses when the group is closed

**Given** a group is closed,  
**When** a user tries to edit or delete an existing expense,  
**Then** the server rejects the request and the expense remains unchanged.

### FR-04: Reopen the group and allow expense operations again

**Given** a group is closed,  
**When** the user selects Reopen in the Closed banner,  
**Then** the group becomes open, the banner disappears, and expense create, edit, and delete operations work again.

### NFR-01: Existing features must continue working

**Given** the existing application has open groups and expense data,  
**When** the close-group feature is added,  
**Then** existing open-group features continue to work and existing expense records remain unchanged.

### Test results

| Requirement | Test | Pass/fail |
| --- | --- | --- |
| FR-01 | Jest close timestamp test; source review of the Closed banner; `npm run check-types` | Pass |
| FR-02 | Jest rejects expense creation for a closed group | Pass |
| FR-03 | Jest rejects expense update and delete for a closed group | Pass |
| FR-04 | Jest reopen timestamp test; `npm test` full suite | Pass |
| NFR-01 | `npm test` full suite: 42 suites, 522 tests | Pass |
| Demo seed | `npm run seed:demo` ran twice successfully | Pass |

### Out of scope

This feature does not delete a group, change the existing scheduled-deletion flow, add permissions or accounts, or change balances and statistics. It also does not add close/reopen activity entries.

## 4. Design

### Database

Add `closedAt DateTime?` to the `Group` model. A `null` value means the group is open, and a timestamp means the group is closed. The migration name is `add_group_closed`; Prisma generates the timestamped folder. The migration adds `closedAt` to the `Group` table without changing existing rows.

### tRPC and server validation

Add `groups.close` and `groups.reopen` mutations. Each procedure uses Zod input validation with `z.object({ groupId: z.string().min(1) })`. The procedure rejects an empty `groupId` before calling server logic. It also checks for the group before changing it; if no group exists, it throws a `TRPCError` with code `NOT_FOUND` and message `Group not found`.

The close procedure calls a close function in `src/lib/api.ts`, which sets `closedAt` to the current time. The reopen procedure calls a reopen function, which sets `closedAt` to `null`.

The shared server logic will check the group before every expense write. `createExpense`, `updateExpense`, `deleteExpense`, and `createRecurringExpenses` will call the same open-group check. If `closedAt` is not `null`, the function throws a forbidden error before any expense or activity write. The recurring generator will skip closed groups so it cannot create a new recurring expense. This protects the database even if a caller bypasses the UI.

### UI

The settings page will show a Close group button for an open group. A closed group will show a banner at the top of every group page with a Reopen button. Create controls are hidden, and save/delete controls on an expense form are disabled.

```text
+------------------------------------------+
| [Closed] This group is closed.           |
|                                [Reopen]  |
+------------------------------------------+

Settings
+------------------------------------------+
| Group settings                           |
|                                          |
| [Close group]                            |
+------------------------------------------+
```

The sequence diagram in `design/final/sequence.puml` shows the close, reopen, and closed-expense rejection paths through the UI, tRPC, `src/lib/api.ts`, Prisma, and PostgreSQL.
