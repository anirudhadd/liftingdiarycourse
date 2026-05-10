import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getWorkoutWithExercises } from "@/data/workouts";
import EditWorkoutClient from "./EditWorkoutClient";

export default async function EditWorkoutPage({
  params,
}: {
  params: Promise<{ workoutid: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const { workoutid } = await params;
  const workoutId = parseInt(workoutid, 10);
  if (isNaN(workoutId)) redirect("/dashboard");

  const workout = await getWorkoutWithExercises(userId, workoutId);
  if (!workout) redirect("/dashboard");

  return <EditWorkoutClient workout={workout} />;
}
