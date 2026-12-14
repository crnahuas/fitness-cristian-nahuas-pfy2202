import { describe, it, expect } from "@jest/globals";
import { render, screen, within, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderApp } from "./helpers/renderApp.jsx";
import { PLAN_KEY, readPlan } from "../src/state/plan.js";
import { PlanProvider, usePlan } from "../src/state/PlanContext.jsx";

const session = {
  id: "s1",
  workoutId: "fuerza-base",
  title: "Fuerza desde cero",
  duration: 30,
  name: "Fuerza del lunes",
  date: "2026-12-14",
  done: false,
};
function seed(items = [session]) {
  localStorage.setItem(PLAN_KEY, JSON.stringify(items));
}

describe("Consultar y realizar una sesión del plan", () => {
  it("muestra el contexto y las indicaciones por serie; conserva el avance al salir y al recargar", async () => {
    seed();
    const user = userEvent.setup();
    const view = renderApp("/mi-plan");
    await user.click(
      screen.getByRole("link", { name: "Ver rutina: Fuerza del lunes" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Tu rutina" }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Mi sesión · Pulso");
    expect(
      screen.getByRole("heading", { name: "Fuerza del lunes", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText("14 de diciembre de 2026")).toBeInTheDocument();
    expect(screen.getByText("Mancuernas y colchoneta")).toBeInTheDocument();
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText("Fecha del entrenamiento"),
    ).not.toBeInTheDocument();
    const exercises = screen.getAllByTestId("routine-exercise");
    expect(
      within(exercises[0]).getByText("Repeticiones por serie"),
    ).toBeInTheDocument();
    expect(
      within(exercises[0]).getByText("12", { exact: true }),
    ).toBeInTheDocument();
    expect(
      within(exercises[3]).getByText("Tiempo por serie"),
    ).toBeInTheDocument();
    expect(within(exercises[3]).getByText("30 segundos")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Completar sesión" }),
    ).toBeDisabled();
    const first = screen.getByRole("checkbox", {
      name: "Terminé Sentadilla con mancuerna",
    });
    await user.click(first);
    expect(
      screen.getByText("1 de 4 ejercicios terminados"),
    ).toBeInTheDocument();
    await user.click(first);
    expect(
      screen.getByText("0 de 4 ejercicios terminados"),
    ).toBeInTheDocument();
    await user.click(first);
    await user.click(screen.getByRole("link", { name: "Volver a mi plan" }));
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "0");
    expect(screen.getByText("Ejercicios terminados: 1")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Continuar rutina: Fuerza del lunes" }),
    ).toHaveTextContent("Continuar rutina");
    await user.click(
      screen.getByRole("link", { name: "Continuar rutina: Fuerza del lunes" }),
    );
    expect(
      await screen.findByText("1 de 4 ejercicios terminados"),
    ).toBeInTheDocument();
    view.unmount();
    renderApp("/mi-plan/s1");
    expect(
      await screen.findByRole("checkbox", {
        name: "Terminé Sentadilla con mancuerna",
      }),
    ).toBeChecked();
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "1");
    expect(
      JSON.parse(localStorage.getItem(PLAN_KEY))[0].completedExercises,
    ).toEqual(["Sentadilla con mancuerna"]);
  });
  it("completa solo la sesión abierta al terminar los ejercicios y permite volver a marcarla pendiente", async () => {
    seed([
      session,
      { ...session, id: "s2", name: "Fuerza del martes", date: "2026-12-15" },
    ]);
    const user = userEvent.setup();
    renderApp("/mi-plan/s1");
    await screen.findByRole("heading", { name: "Tu rutina" });
    for (const box of screen.getAllByRole("checkbox")) await user.click(box);
    expect(
      screen.getByText(
        "Terminaste todos los ejercicios. Ya puedes registrar la sesión.",
      ),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Completar sesión" }));
    expect(
      screen.getByRole("heading", { name: "Sesión completada" }),
    ).toBeInTheDocument();
    for (const box of screen.getAllByRole("checkbox")) {
      expect(box).toBeChecked();
      expect(box).toBeDisabled();
    }
    const saved = readPlan();
    expect(saved[0].done).toBe(true);
    expect(saved[1].done).toBe(false);
    await user.click(screen.getByRole("link", { name: "Revisar mi plan" }));
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "1");
    expect(screen.getByText("30", { exact: true })).toBeInTheDocument();
    await user.click(
      screen.getByRole("link", { name: "Ver rutina: Fuerza del lunes" }),
    );
    await user.click(
      await screen.findByRole("button", { name: "Marcar pendiente" }),
    );
    expect(
      screen.getByText("4 de 4 ejercicios terminados"),
    ).toBeInTheDocument();
    for (const box of screen.getAllByRole("checkbox")) {
      expect(box).toBeChecked();
      expect(box).toBeEnabled();
    }
    expect(readPlan()[0].done).toBe(false);
    expect(readPlan()[0].completedExercises).toHaveLength(4);
    await user.click(screen.getAllByRole("checkbox")[0]);
    expect(
      screen.getByText("3 de 4 ejercicios terminados"),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Volver a mi plan" }));
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "0");
    expect(
      screen.getByRole("link", { name: "Continuar rutina: Fuerza del lunes" }),
    ).toBeInTheDocument();
  });
  it("conserva los ejercicios de una sesión del formato anterior al corregir su finalización", async () => {
    const user = userEvent.setup();
    seed([{ ...session, done: true }]);
    renderApp("/mi-plan/s1");
    expect(
      await screen.findByRole("heading", { name: "Sesión completada" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("4 de 4 ejercicios terminados"),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Completar sesión" }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Marcar pendiente" }));
    expect(readPlan()[0]).toMatchObject({
      done: false,
      completedExercises: [
        "Sentadilla con mancuerna",
        "Remo con mancuernas",
        "Press de hombros",
        "Plancha",
      ],
    });
    for (const box of screen.getAllByRole("checkbox"))
      expect(box).toBeChecked();
  });
  it("permite repetir una rutina en otra fecha conservando la sesión completada", async () => {
    seed([
      {
        ...session,
        done: true,
        completedExercises: [
          "Sentadilla con mancuerna",
          "Remo con mancuernas",
          "Press de hombros",
          "Plancha",
        ],
      },
    ]);
    const user = userEvent.setup();
    renderApp("/mi-plan/s1");
    await user.click(
      await screen.findByRole("link", { name: "agenda una nueva sesión" }),
    );
    await screen.findByRole("heading", { name: "Agenda tu sesión" });
    await user.type(
      screen.getByLabelText("Fecha del entrenamiento"),
      "2026-12-15",
    );
    await user.click(screen.getByRole("button", { name: "Agregar a mi plan" }));
    const stored = readPlan();
    expect(stored).toHaveLength(2);
    expect(stored[0]).toMatchObject({
      id: "s1",
      date: "2026-12-14",
      done: true,
    });
    expect(stored[0].completedExercises).toHaveLength(4);
    expect(stored[1]).toMatchObject({
      date: "2026-12-15",
      done: false,
      completedExercises: [],
    });
  });
  it("recupera una sesión con error GraphQL sin perder el avance guardado", async () => {
    seed([{ ...session, completedExercises: ["Sentadilla con mancuerna"] }]);
    window.history.replaceState({}, "", "/?gql=error");
    const user = userEvent.setup();
    renderApp("/mi-plan/s1");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No pudimos cargar",
    );
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(
      await screen.findByText("1 de 4 ejercicios terminados"),
    ).toBeInTheDocument();
  });
  it("explica cuando una sesión ya no existe y permite volver al plan", async () => {
    const user = userEvent.setup();
    renderApp("/mi-plan/no-existe");
    expect(
      screen.getByRole("heading", { name: "Sesión no encontrada" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Volver a mi plan" }));
    expect(
      screen.getByRole("heading", { name: "Aún no tienes sesiones" }),
    ).toBeInTheDocument();
  });
  it("explica cuando la rutina de una sesión deja de estar disponible", async () => {
    seed([{ ...session, workoutId: "no-existe" }]);
    renderApp("/mi-plan/s1");
    expect(
      await screen.findByRole("heading", { name: "Rutina no disponible" }),
    ).toBeInTheDocument();
  });
  it("agenda usando el nombre de la rutina cuando el nombre personalizado está vacío", async () => {
    const user = userEvent.setup();
    renderApp("/entrenamientos/fuerza-base");
    await screen.findByRole("heading", { name: "Tu rutina" });
    await user.type(
      screen.getByLabelText("Fecha del entrenamiento"),
      "2026-12-14",
    );
    await user.click(screen.getByRole("button", { name: "Agregar a mi plan" }));
    expect(screen.getByText("Sesión agregada a tu plan.")).toBeInTheDocument();
    expect(readPlan()[0].name).toBe("Fuerza desde cero");
    await user.click(screen.getByRole("link", { name: "Ver mi plan" }));
    await user.click(
      screen.getByRole("link", { name: "Ver rutina: Fuerza desde cero" }),
    );
    await screen.findByRole("heading", { name: "Tu rutina" });
    expect(
      screen.getAllByText("Fuerza desde cero", { exact: true }),
    ).toHaveLength(1);
  });
});

describe("Persistencia del avance de los ejercicios", () => {
  it.each(["incorrecto", [null], ["A", "A"]].map((value) => [value]))(
    "rechaza avances guardados inválidos: %j",
    (completedExercises) => {
      seed([{ ...session, completedExercises }]);
      expect(() => readPlan()).toThrow("Plan inválido");
    },
  );
  it("no duplica ejercicios ni modifica sesiones ajenas o ya completadas", () => {
    seed([session, { ...session, id: "s2", done: true }]);
    let plan;
    function Probe() {
      plan = usePlan();
      return null;
    }
    render(
      <PlanProvider>
        <Probe />
      </PlanProvider>,
    );
    act(() => plan.markExercise("s1", "Sentadilla", true));
    act(() => plan.markExercise("s1", "Sentadilla", true));
    expect(plan.sessions[0].completedExercises).toEqual(["Sentadilla"]);
    act(() => plan.markExercise("s2", "Sentadilla", true));
    expect(plan.sessions[1].completedExercises).toBeUndefined();
    act(() => plan.markExercise("s1", "Sentadilla", false));
    expect(plan.sessions[0].completedExercises).toEqual([]);
    act(() => plan.complete("no-existe"));
    expect(plan.sessions[0].done).toBe(false);
  });
});
