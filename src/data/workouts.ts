import { db } from "@/db";
import { exercises, sets, workoutExercises, workouts } from "@/db/schema";
import { and, eq, sql } from "drizzle-orm";

export async function createWorkout(userId: string, name: string, date: Date) {
  const [workout] = await db
    .insert(workouts)
    .values({ userId, name, createdAt: date })
    .returning();
  return workout;
}

export async function getWorkoutById(userId: string, workoutId: number) {
  const [workout] = await db
    .select()
    .from(workouts)
    .where(and(eq(workouts.id, workoutId), eq(workouts.userId, userId)));
  return workout ?? null;
}

export async function getWorkoutWithExercises(userId: string, workoutId: number) {
  const workout = await db.query.workouts.findFirst({
    where: and(eq(workouts.id, workoutId), eq(workouts.userId, userId)),
    with: {
      workoutExercises: {
        orderBy: (we, { asc }) => [asc(we.order), asc(we.id)],
        with: {
          exercise: true,
          sets: {
            orderBy: (s, { asc }) => [asc(s.setNumber)],
          },
        },
      },
    },
  });
  return workout ?? null;
}

export async function updateWorkoutName(userId: string, workoutId: number, name: string) {
  await db
    .update(workouts)
    .set({ name })
    .where(and(eq(workouts.id, workoutId), eq(workouts.userId, userId)));
}

export async function addExerciseToWorkout(workoutId: number, exerciseId: number, order: number) {
  const [we] = await db
    .insert(workoutExercises)
    .values({ workoutId, exerciseId, order })
    .returning();
  return we;
}

export async function removeExerciseFromWorkout(workoutExerciseId: number) {
  await db.delete(workoutExercises).where(eq(workoutExercises.id, workoutExerciseId));
}

export async function addSet(workoutExerciseId: number, setNumber: number) {
  const [set] = await db
    .insert(sets)
    .values({ workoutExerciseId, setNumber })
    .returning();
  return set;
}

export async function updateSet(
  setId: number,
  reps: number | null,
  weightKg: string | null,
  completed: boolean
) {
  const [set] = await db
    .update(sets)
    .set({ reps, weightKg, completed })
    .where(eq(sets.id, setId))
    .returning();
  return set;
}

export async function deleteSet(setId: number) {
  await db.delete(sets).where(eq(sets.id, setId));
}

// Drizzle v0.45.x does not apply mapToDriverValue to Date params in comparison
// operators — the Neon HTTP driver serializes them as ISO strings with a Z suffix,
// which Postgres rejects for timestamp-without-timezone columns. Format dates
// manually as "YYYY-MM-DD HH:MM:SS.mmm" (no T, no Z) before binding.
function toTimestamp(d: Date): string {
  return d.toISOString().slice(0, -1).replace("T", " ");
}

export async function getWorkoutsForUser(userId: string, date: Date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(24, 0, 0, 0);

  return db
    .select()
    .from(workouts)
    .where(
      and(
        eq(workouts.userId, userId),
        sql`COALESCE(${workouts.startedAt}, ${workouts.createdAt}) >= CAST(${toTimestamp(start)} AS timestamp)`,
        sql`COALESCE(${workouts.startedAt}, ${workouts.createdAt}) < CAST(${toTimestamp(end)} AS timestamp)`
      )
    );
}
