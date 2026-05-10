"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Circle, PlusCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  updateWorkoutNameAction,
  addExerciseAction,
  removeExerciseAction,
  addSetAction,
  updateSetAction,
  deleteSetAction,
} from "./actions";

type Set = {
  id: number;
  setNumber: number;
  reps: number | null;
  weightKg: string | null;
  completed: boolean;
};

type WorkoutExercise = {
  id: number;
  order: number | null;
  exercise: { id: number; name: string };
  sets: Set[];
};

type Workout = {
  id: number;
  name: string;
  workoutExercises: WorkoutExercise[];
};

export default function EditWorkoutClient({ workout }: { workout: Workout }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [workoutName, setWorkoutName] = useState(workout.name);
  const [editingName, setEditingName] = useState(false);
  const [newExerciseName, setNewExerciseName] = useState("");
  const [addingExercise, setAddingExercise] = useState(false);

  function handleSaveName() {
    if (!workoutName.trim()) return;
    setEditingName(false);
    startTransition(() => updateWorkoutNameAction(workout.id, workoutName.trim()));
  }

  function handleAddExercise() {
    if (!newExerciseName.trim()) return;
    const name = newExerciseName.trim();
    setNewExerciseName("");
    setAddingExercise(false);
    startTransition(() => addExerciseAction(workout.id, name));
  }

  function handleRemoveExercise(workoutExerciseId: number) {
    startTransition(() => removeExerciseAction(workout.id, workoutExerciseId));
  }

  function handleAddSet(workoutExerciseId: number, currentSetCount: number) {
    startTransition(() => addSetAction(workout.id, workoutExerciseId, currentSetCount + 1));
  }

  function handleToggleCompleted(set: Set) {
    startTransition(() =>
      updateSetAction(workout.id, set.id, set.reps, set.weightKg, !set.completed)
    );
  }

  function handleDeleteSet(setId: number) {
    startTransition(() => deleteSetAction(workout.id, setId));
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        {editingName ? (
          <div className="flex items-center gap-2 flex-1">
            <input
              autoFocus
              value={workoutName}
              onChange={(e) => setWorkoutName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
              maxLength={100}
              className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-lg font-semibold shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
            <Button size="sm" onClick={handleSaveName} disabled={pending}>
              Save
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setWorkoutName(workout.name);
                setEditingName(false);
              }}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <button
            onClick={() => setEditingName(true)}
            className="text-2xl font-semibold hover:underline text-left"
          >
            {workoutName}
          </button>
        )}
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          Back
        </Button>
      </div>

      <div className="space-y-4">
        {workout.workoutExercises.map((we) => (
          <Card key={we.id}>
            <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between">
              <CardTitle className="text-base">{we.exercise.name}</CardTitle>
              <Button
                size="sm"
                variant="ghost"
                className="text-destructive hover:text-destructive"
                onClick={() => handleRemoveExercise(we.id)}
                disabled={pending}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {we.sets.length > 0 && (
                <div className="grid grid-cols-[auto_1fr_1fr_auto_auto] gap-x-3 gap-y-1 items-center text-sm text-muted-foreground mb-1">
                  <span className="font-medium">Set</span>
                  <span className="font-medium">Reps</span>
                  <span className="font-medium">Weight (kg)</span>
                  <span className="font-medium">Done</span>
                  <span />
                </div>
              )}
              {we.sets.map((set) => (
                <SetRow
                  key={set.id}
                  set={set}
                  workoutId={workout.id}
                  onToggle={() => handleToggleCompleted(set)}
                  onDelete={() => handleDeleteSet(set.id)}
                  pending={pending}
                />
              ))}
              <Button
                size="sm"
                variant="outline"
                className="mt-2 gap-1"
                onClick={() => handleAddSet(we.id, we.sets.length)}
                disabled={pending}
              >
                <PlusCircle className="h-4 w-4" />
                Add set
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {addingExercise ? (
        <div className="flex items-center gap-2">
          <input
            autoFocus
            value={newExerciseName}
            onChange={(e) => setNewExerciseName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddExercise()}
            placeholder="Exercise name (e.g. Bench Press)"
            maxLength={100}
            className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
          <Button size="sm" onClick={handleAddExercise} disabled={pending}>
            Add
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setNewExerciseName("");
              setAddingExercise(false);
            }}
          >
            Cancel
          </Button>
        </div>
      ) : (
        <Button
          variant="outline"
          className="gap-2"
          onClick={() => setAddingExercise(true)}
          disabled={pending}
        >
          <PlusCircle className="h-4 w-4" />
          Add exercise
        </Button>
      )}
    </div>
  );
}

function SetRow({
  set,
  workoutId,
  onToggle,
  onDelete,
  pending,
}: {
  set: Set;
  workoutId: number;
  onToggle: () => void;
  onDelete: () => void;
  pending: boolean;
}) {
  const [reps, setReps] = useState(set.reps?.toString() ?? "");
  const [weight, setWeight] = useState(set.weightKg ?? "");
  const [, startTransition] = useTransition();

  function commit() {
    const parsedReps = reps ? parseInt(reps, 10) : null;
    const parsedWeight = weight || null;
    startTransition(() =>
      updateSetAction(workoutId, set.id, parsedReps, parsedWeight, set.completed)
    );
  }

  return (
    <div className="grid grid-cols-[auto_1fr_1fr_auto_auto] gap-x-3 gap-y-1 items-center">
      <span className="text-sm text-muted-foreground w-6 text-center">{set.setNumber}</span>
      <input
        type="number"
        min={1}
        value={reps}
        onChange={(e) => setReps(e.target.value)}
        onBlur={commit}
        placeholder="—"
        className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      />
      <input
        type="number"
        min={0}
        step={0.25}
        value={weight}
        onChange={(e) => setWeight(e.target.value)}
        onBlur={commit}
        placeholder="—"
        className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      />
      <button onClick={onToggle} disabled={pending} className="flex items-center justify-center">
        {set.completed ? (
          <CheckCircle2 className="h-5 w-5 text-green-500" />
        ) : (
          <Circle className="h-5 w-5 text-muted-foreground" />
        )}
      </button>
      <button onClick={onDelete} disabled={pending} className="text-muted-foreground hover:text-destructive">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
