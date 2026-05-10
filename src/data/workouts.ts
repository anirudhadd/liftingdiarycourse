import { db } from "@/db";
import { workouts } from "@/db/schema";
import { and, eq, sql } from "drizzle-orm";

export async function createWorkout(userId: string, name: string, date: Date) {
  const [workout] = await db
    .insert(workouts)
    .values({ userId, name, createdAt: date })
    .returning();
  return workout;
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
        sql`COALESCE(${workouts.startedAt}, ${workouts.createdAt}) >= ${start.toISOString()}`,
        sql`COALESCE(${workouts.startedAt}, ${workouts.createdAt}) < ${end.toISOString()}`
      )
    );
}
