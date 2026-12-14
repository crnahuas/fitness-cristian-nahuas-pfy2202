import { createContext, useContext, useState } from "react";
import { readPlan, savePlan, validateSession } from "./plan.js";

const PlanContext = createContext(null);
function initial() {
  try {
    return { sessions: readPlan(), warning: "" };
  } catch {
    return {
      sessions: [],
      warning:
        "No pudimos recuperar tu plan guardado. Puedes comenzar uno nuevo en esta sesión.",
    };
  }
}
export function PlanProvider({ children }) {
  const [state, setState] = useState(initial);
  const update = (sessions) => {
    let warning = "";
    try {
      savePlan(sessions);
    } catch {
      warning =
        "Tu plan funciona en esta sesión, pero no pudo guardarse en este navegador.";
    }
    setState({ sessions, warning });
  };
  const add = (workout, name, date) => {
    const error = validateSession(name, date);
    if (error) return error;
    if (
      state.sessions.some(
        (item) => item.workoutId === workout.id && item.date === date,
      )
    )
      return "Este entrenamiento ya está en tu plan para esa fecha.";
    update([
      ...state.sessions,
      {
        id: crypto.randomUUID(),
        workoutId: workout.id,
        title: workout.title,
        duration: workout.duration,
        name: name.trim(),
        date,
        done: false,
        completedExercises: [],
      },
    ]);
    return "";
  };
  return (
    <PlanContext.Provider
      value={{
        ...state,
        add,
        reopen: (id, completedNames) =>
          update(
            state.sessions.map((item) =>
              item.id === id
                ? {
                    ...item,
                    done: false,
                    completedExercises: [...completedNames],
                  }
                : item,
            ),
          ),
        remove: (id) => update(state.sessions.filter((item) => item.id !== id)),
        markExercise: (id, name, checked) =>
          update(
            state.sessions.map((item) => {
              if (item.id !== id || item.done) return item;
              const names = new Set(item.completedExercises || []);
              if (checked) names.add(name);
              else names.delete(name);
              return { ...item, completedExercises: [...names] };
            }),
          ),
        complete: (id) =>
          update(
            state.sessions.map((item) =>
              item.id === id ? { ...item, done: true } : item,
            ),
          ),
      }}
    >
      {children}
    </PlanContext.Provider>
  );
}
export function usePlan() {
  return useContext(PlanContext);
}
