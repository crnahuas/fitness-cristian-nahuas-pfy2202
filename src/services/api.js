export const WORKOUT_QUERY = `query WorkoutDetail($id: ID!) {
  workout(id: $id) { id title duration category level description equipment calories exercises { name sets repetitions rest } }
}`;
function endpoint(path, scenario) {
  const base = new URL(import.meta.env.BASE_URL, window.location.href);
  const url = new URL(path, base);
  if (scenario) url.searchParams.set("scenario", scenario);
  return url.href;
}
async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.ok)
    throw new Error("El servicio no está disponible. Inténtalo nuevamente.");
  return response.json();
}
export async function getWorkouts(signal, scenario) {
  const data = await request(endpoint("api/workouts", scenario), { signal });
  if (!Array.isArray(data) || !data.every(validSummary))
    throw new Error("El catálogo contiene datos inválidos.");
  return data;
}
export function validSummary(item) {
  return Boolean(
    item &&
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    item.title.trim() &&
    Number.isInteger(item.duration) &&
    item.duration > 0 &&
    ["Cardio", "Fuerza", "Movilidad"].includes(item.category) &&
    typeof item.level === "string",
  );
}
export async function getWorkout(id, signal, scenario) {
  const result = await request(endpoint("graphql", scenario), {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: WORKOUT_QUERY,
      variables: { id },
      operationName: "WorkoutDetail",
    }),
  });
  if (result.errors?.length)
    throw new Error("No pudimos cargar los ejercicios. Inténtalo nuevamente.");
  const item = result.data?.workout;
  if (item === null) return null;
  if (
    !validSummary(item) ||
    typeof item.description !== "string" ||
    typeof item.equipment !== "string" ||
    !Number.isFinite(item.calories) ||
    item.calories < 0 ||
    !Array.isArray(item.exercises) ||
    !item.exercises.length ||
    !item.exercises.every(
      (exercise) =>
        typeof exercise.name === "string" &&
        Number.isInteger(exercise.sets) &&
        exercise.sets > 0 &&
        typeof exercise.repetitions === "string" &&
        Number.isInteger(exercise.rest) &&
        exercise.rest >= 0,
    )
  )
    throw new Error("El detalle contiene datos inválidos.");
  return item;
}
