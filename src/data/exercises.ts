import { db } from "@/db";
import { exercises } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getAllExercises() {
  return db.select().from(exercises).orderBy(exercises.name);
}

export async function findOrCreateExercise(name: string) {
  const existing = await db
    .select()
    .from(exercises)
    .where(eq(exercises.name, name))
    .limit(1);
  if (existing.length > 0) return existing[0];
  const [created] = await db.insert(exercises).values({ name }).returning();
  return created;
}
