"use server";

import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { createWorkout } from "@/data/workouts";

const createWorkoutSchema = z.object({
  name: z.string().min(1).max(100),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function createWorkoutAction(name: string, date: string) {
  const { name: validatedName, date: validatedDate } = createWorkoutSchema.parse({ name, date });

  const { userId } = await auth();
  if (!userId) redirect("/login");

  await createWorkout(userId, validatedName, new Date(validatedDate));
  redirect(`/dashboard?date=${validatedDate}`);
}
