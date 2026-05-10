# Data Mutations

## Helper Functions in `/data`

All database mutations MUST go through helper functions in the `src/data` directory. Do **not** write inline Drizzle calls in Server Actions, Server Components, or anywhere else.

- **ALWAYS** use the [Drizzle ORM](https://orm.drizzle.team/) query builder — no raw SQL strings
- Every mutation helper that operates on user-owned data MUST accept a `userId` parameter and enforce ownership before writing (see `datafetching.md` for the full isolation rule)

```ts
// src/data/workouts.ts
import { db } from "@/db";
import { workouts } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function createWorkout(userId: string, name: string) {
  const [workout] = await db
    .insert(workouts)
    .values({ userId, name })
    .returning();
  return workout;
}

export async function deleteWorkout(userId: string, workoutId: number) {
  await db
    .delete(workouts)
    .where(and(eq(workouts.id, workoutId), eq(workouts.userId, userId)));
}
```

## Server Actions for All Mutations

All data mutations MUST be triggered via Server Actions — never via Route Handlers (`app/api/*/route.ts`) or client-side `fetch` calls.

### Colocation in `actions.ts`

Server Actions must live in a file named `actions.ts` colocated with the route or feature they belong to.

```
app/
  dashboard/
    page.tsx
    WorkoutList.tsx
    actions.ts        ← server actions for the dashboard feature
  workout/
    [id]/
      page.tsx
      actions.ts      ← server actions for the workout detail feature
```

Every `actions.ts` file must begin with `"use server"`.

## Typed Parameters — No `FormData`

Server Action parameters MUST be typed TypeScript values. Do **not** accept `FormData` as a parameter.

```ts
// WRONG
export async function createWorkout(formData: FormData) { ... }

// CORRECT
export async function createWorkout(name: string) { ... }
export async function updateSet(setId: number, reps: number, weightKg: string) { ... }
```

Pass typed values from the call site instead:

```tsx
// Client Component calling a server action with typed args
<button onClick={() => createWorkout(name)}>Create</button>
```

## Zod Validation

Every Server Action MUST validate its arguments with [Zod](https://zod.dev/) before doing anything else — including before calling `auth()` or any `/data` helper.

```ts
"use server";

import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { createWorkout } from "@/data/workouts";

const createWorkoutSchema = z.object({
  name: z.string().min(1).max(100),
});

export async function createWorkoutAction(name: string) {
  const { name: validatedName } = createWorkoutSchema.parse({ name });

  const { userId } = await auth();
  if (!userId) redirect("/login");

  return createWorkout(userId, validatedName);
}
```

- Use `.parse()` — it throws on invalid input, which Next.js surfaces as an error boundary
- Define schemas at the top of the file, outside the action function
- Mirror the schema shape to the action's parameters (one schema per action is fine)

## Full Example

```ts
// src/app/dashboard/actions.ts
"use server";

import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { createWorkout, deleteWorkout } from "@/data/workouts";

const createWorkoutSchema = z.object({
  name: z.string().min(1).max(100),
});

const deleteWorkoutSchema = z.object({
  workoutId: z.number().int().positive(),
});

export async function createWorkoutAction(name: string) {
  const { name: validatedName } = createWorkoutSchema.parse({ name });

  const { userId } = await auth();
  if (!userId) redirect("/login");

  return createWorkout(userId, validatedName);
}

export async function deleteWorkoutAction(workoutId: number) {
  const { workoutId: validatedId } = deleteWorkoutSchema.parse({ workoutId });

  const { userId } = await auth();
  if (!userId) redirect("/login");

  await deleteWorkout(userId, validatedId);
}
```

## Database Connection — Strip Unsupported Parameters

The `@neondatabase/serverless` HTTP driver does **not** support the `channel_binding` connection parameter. If `DATABASE_URL` includes `channel_binding=require` (Neon adds it by default), the driver will silently fail on every query with a cryptic "Failed query" runtime error.

Always strip it in `src/db/index.ts` before passing the URL to `neon()`:

```ts
const url = new URL(process.env.DATABASE_URL!);
url.searchParams.delete('channel_binding');
const sql = neon(url.toString());
```

Do **not** pass `process.env.DATABASE_URL` directly to `neon()`.

## Date Parameters — Always Use Postgres Timestamp Format

The Neon HTTP driver and Drizzle v0.45.x both have `Date` serialization issues that produce "Failed query" errors:

1. **Raw `sql` template literals** — the Neon driver falls back to `Date.toString()` (e.g. `Sun May 10 2026 00:00:00 GMT+0530`), which Postgres rejects.
2. **Drizzle typed operators** (`gte`, `lt`, etc.) — Drizzle v0.45.x does **not** apply `mapToDriverValue` to `Date` params in comparison operators. The Neon driver serializes them as ISO strings with a `Z` suffix (e.g. `2026-05-10T18:30:00.000Z`), which Postgres cannot unambiguously cast to `timestamp without time zone`.

The safe pattern for **any** date comparison against a `timestamp` column is to format the date as `YYYY-MM-DD HH:MM:SS.mmm` (no `T`, no `Z`) and use an explicit `::timestamp` cast in a raw `sql` tag:

```ts
// Helper — use this whenever binding a Date to a timestamp column
function toTimestamp(d: Date): string {
  return d.toISOString().slice(0, -1).replace("T", " ");
}

// WRONG — ISO string with Z suffix, Postgres rejects for timestamp columns
sql`${col} >= ${someDate.toISOString()}`

// WRONG — Drizzle typed operators don't apply mapToDriverValue in v0.45.x
gte(workouts.createdAt, someDate)

// CORRECT
sql`${col} >= ${toTimestamp(someDate)}::timestamp`
```

## What NOT to Do

- **DO NOT** write Drizzle queries inline inside Server Actions — always call a `/data` helper
- **DO NOT** accept `FormData` parameters in Server Actions
- **DO NOT** skip Zod validation — never trust caller-supplied values
- **DO NOT** put Server Actions in Route Handlers or Client Components
- **DO NOT** name `actions.ts` files anything else or place them outside their feature directory
