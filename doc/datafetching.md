# Data Fetching

## Server Components Only

All data fetching MUST be done exclusively via React Server Components.

- **DO NOT** fetch data in Route Handlers (`app/api/*/route.ts`)
- **DO NOT** fetch data in Client Components (`"use client"`)
- **DO NOT** use `useEffect`, `fetch` calls, or any client-side data fetching patterns

Data fetching belongs in Server Components only. If a page or layout needs data, fetch it directly in the Server Component and pass it down as props to any Client Components that need it for interactivity.

## Database Queries via `/data` Helper Functions

All database queries MUST go through helper functions located in the `/data` directory.

- **DO NOT** write inline database queries in Server Components or anywhere else
- **DO NOT** use raw SQL strings
- **ALWAYS** use [Drizzle ORM](https://orm.drizzle.team/) query builder inside `/data` helper functions

Example structure:
```
/data
  workouts.ts     → getWorkoutById(), getWorkoutsForUser(), ...
  exercises.ts    → getExercisesForUser(), ...
```

Example helper function:
```ts
// data/workouts.ts
import { db } from "@/db";
import { workouts } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getWorkoutsForUser(userId: string) {
  return db.select().from(workouts).where(eq(workouts.userId, userId));
}
```

## User Data Isolation — Critical

Every query MUST be scoped to the currently authenticated user. A logged-in user must **never** be able to read or modify another user's data.

Rules:
- Retrieve the authenticated user's ID at the Server Component level (e.g., via your auth session helper) and pass it into every `/data` helper call
- Every `/data` helper function that returns user-owned data MUST accept a `userId` parameter and filter by it — no exceptions
- Never accept a `userId` from user-supplied input (URL params, form fields, etc.) without verifying it matches the authenticated session's user ID
- Never expose a query that returns data for an arbitrary ID without an ownership check

Example — correct pattern in a Server Component:
```ts
// app/dashboard/page.tsx (Server Component)
import { auth } from "@/lib/auth";
import { getWorkoutsForUser } from "@/data/workouts";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const workouts = await getWorkoutsForUser(session.user.id);
  return <WorkoutList workouts={workouts} />;
}
```

Violating the user isolation rule is a **security vulnerability** and must never be merged.
