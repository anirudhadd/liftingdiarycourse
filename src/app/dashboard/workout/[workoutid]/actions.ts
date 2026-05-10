"use server";

import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  updateWorkoutName,
  addExerciseToWorkout,
  removeExerciseFromWorkout,
  addSet,
  updateSet,
  deleteSet,
  getWorkoutById,
  getWorkoutWithExercises,
} from "@/data/workouts";
import { findOrCreateExercise } from "@/data/exercises";

const updateWorkoutNameSchema = z.object({
  workoutId: z.number().int().positive(),
  name: z.string().min(1).max(100),
});

const addExerciseSchema = z.object({
  workoutId: z.number().int().positive(),
  exerciseName: z.string().min(1).max(100),
});

const removeExerciseSchema = z.object({
  workoutId: z.number().int().positive(),
  workoutExerciseId: z.number().int().positive(),
});

const addSetSchema = z.object({
  workoutId: z.number().int().positive(),
  workoutExerciseId: z.number().int().positive(),
  setNumber: z.number().int().positive(),
});

const updateSetSchema = z.object({
  workoutId: z.number().int().positive(),
  setId: z.number().int().positive(),
  reps: z.number().int().positive().nullable(),
  weightKg: z.string().regex(/^\d+(\.\d{1,2})?$/).nullable(),
  completed: z.boolean(),
});

const deleteSetSchema = z.object({
  workoutId: z.number().int().positive(),
  setId: z.number().int().positive(),
});

export async function updateWorkoutNameAction(workoutId: number, name: string) {
  const { workoutId: validId, name: validName } = updateWorkoutNameSchema.parse({ workoutId, name });

  const { userId } = await auth();
  if (!userId) redirect("/login");

  await updateWorkoutName(userId, validId, validName);
  revalidatePath(`/dashboard/workout/${validId}`);
}

export async function addExerciseAction(workoutId: number, exerciseName: string) {
  const { workoutId: validWorkoutId, exerciseName: validName } = addExerciseSchema.parse({
    workoutId,
    exerciseName,
  });

  const { userId } = await auth();
  if (!userId) redirect("/login");

  const workout = await getWorkoutById(userId, validWorkoutId);
  if (!workout) redirect("/dashboard");

  const exercise = await findOrCreateExercise(validName);

  const existing = await getWorkoutWithExercises(userId, validWorkoutId);
  const nextOrder = (existing?.workoutExercises.length ?? 0) + 1;

  await addExerciseToWorkout(validWorkoutId, exercise.id, nextOrder);
  revalidatePath(`/dashboard/workout/${validWorkoutId}`);
}

export async function removeExerciseAction(workoutId: number, workoutExerciseId: number) {
  const { workoutId: validWorkoutId, workoutExerciseId: validWeId } = removeExerciseSchema.parse({
    workoutId,
    workoutExerciseId,
  });

  const { userId } = await auth();
  if (!userId) redirect("/login");

  const workout = await getWorkoutById(userId, validWorkoutId);
  if (!workout) redirect("/dashboard");

  await removeExerciseFromWorkout(validWeId);
  revalidatePath(`/dashboard/workout/${validWorkoutId}`);
}

export async function addSetAction(workoutId: number, workoutExerciseId: number, setNumber: number) {
  const {
    workoutId: validWorkoutId,
    workoutExerciseId: validWeId,
    setNumber: validSetNumber,
  } = addSetSchema.parse({ workoutId, workoutExerciseId, setNumber });

  const { userId } = await auth();
  if (!userId) redirect("/login");

  const workout = await getWorkoutById(userId, validWorkoutId);
  if (!workout) redirect("/dashboard");

  await addSet(validWeId, validSetNumber);
  revalidatePath(`/dashboard/workout/${validWorkoutId}`);
}

export async function updateSetAction(
  workoutId: number,
  setId: number,
  reps: number | null,
  weightKg: string | null,
  completed: boolean
) {
  const {
    workoutId: validWorkoutId,
    setId: validSetId,
    reps: validReps,
    weightKg: validWeight,
    completed: validCompleted,
  } = updateSetSchema.parse({ workoutId, setId, reps, weightKg, completed });

  const { userId } = await auth();
  if (!userId) redirect("/login");

  const workout = await getWorkoutById(userId, validWorkoutId);
  if (!workout) redirect("/dashboard");

  await updateSet(validSetId, validReps, validWeight, validCompleted);
  revalidatePath(`/dashboard/workout/${validWorkoutId}`);
}

export async function deleteSetAction(workoutId: number, setId: number) {
  const { workoutId: validWorkoutId, setId: validSetId } = deleteSetSchema.parse({
    workoutId,
    setId,
  });

  const { userId } = await auth();
  if (!userId) redirect("/login");

  const workout = await getWorkoutById(userId, validWorkoutId);
  if (!workout) redirect("/dashboard");

  await deleteSet(validSetId);
  revalidatePath(`/dashboard/workout/${validWorkoutId}`);
}
