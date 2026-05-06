import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getWorkoutsForUser } from "@/data/workouts";
import WorkoutList from "./WorkoutList";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const workouts = await getWorkoutsForUser(userId);

  return <WorkoutList workouts={workouts} />;
}
