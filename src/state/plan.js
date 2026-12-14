export const PLAN_KEY = "pulso-plan-v1";
export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T12:00:00Z`);
  return (
    !Number.isNaN(parsed.valueOf()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}
export function readPlan(storage = window.localStorage) {
  const value = JSON.parse(storage.getItem(PLAN_KEY) || "[]");
  if (
    !Array.isArray(value) ||
    !value.every(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.workoutId === "string" &&
        typeof item.title === "string" &&
        typeof item.name === "string" &&
        validDate(item.date) &&
        Number.isInteger(item.duration) &&
        item.duration > 0 &&
        typeof item.done === "boolean" &&
        (item.completedExercises === undefined ||
          (Array.isArray(item.completedExercises) &&
            item.completedExercises.every((name) => typeof name === "string") &&
            new Set(item.completedExercises).size ===
              item.completedExercises.length)),
    ) ||
    new Set(value.map((item) => item.id)).size !== value.length
  )
    throw new Error("Plan inválido");
  return value;
}
export function savePlan(plan, storage = window.localStorage) {
  storage.setItem(PLAN_KEY, JSON.stringify(plan));
}
export function validateSession(name, date) {
  if (!name.trim() || name.trim().length > 60)
    return "Escribe un nombre de 1 a 60 caracteres para la sesión.";
  if (!validDate(date)) return "Selecciona una fecha válida para la sesión.";
  return "";
}
export function dateLabel(date) {
  return new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}
