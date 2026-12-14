import { describe, it, expect } from "@jest/globals";
import { screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderApp } from "./helpers/renderApp.jsx";
import { PLAN_KEY } from "../src/state/plan.js";

describe("Catálogo REST y navegación", () => {
  it("muestra título, duración y categoría y abre los ejercicios GraphQL del entrenamiento elegido", async () => {
    const user = userEvent.setup();
    renderApp();
    expect(screen.getByText("Cargando entrenamientos…")).toBeInTheDocument();
    const cards = await screen.findAllByTestId("workout-card");
    expect(cards).toHaveLength(6);
    expect(within(cards[0]).getByText("30 min")).toBeInTheDocument();
    expect(within(cards[0]).getByText("Fuerza")).toBeInTheDocument();
    await user.click(
      screen.getByRole("link", { name: "Abrir Fuerza desde cero" }),
    );
    expect(
      await screen.findByRole("heading", {
        name: "Fuerza desde cero",
        level: 1,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Sentadilla con mancuerna")).toBeInTheDocument();
    expect(screen.getByText("180 kcal estimadas")).toBeInTheDocument();
    const firstExercise = screen.getAllByTestId("routine-exercise")[0];
    expect(within(firstExercise).getByText("Series")).toBeInTheDocument();
    expect(
      within(firstExercise).getByText("12", { exact: true }),
    ).toBeInTheDocument();
    expect(
      within(firstExercise).getByText("60 s", { exact: true }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("link", { name: /Volver a entrenamientos/ }),
    );
    expect(await screen.findAllByTestId("workout-card")).toHaveLength(6);
  });
  it("combina categoría y búsqueda sin tildes y recupera los resultados al limpiar", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findAllByTestId("workout-card");
    await user.click(
      screen.getByRole("button", { name: "Cardio", exact: true }),
    );
    expect(screen.getAllByTestId("workout-card")).toHaveLength(2);
    await user.type(screen.getByRole("searchbox"), "energia");
    expect(screen.getAllByTestId("workout-card")).toHaveLength(1);
    expect(
      screen.getByRole("heading", { name: "Energía por intervalos" }),
    ).toBeInTheDocument();
    await user.type(screen.getByRole("searchbox"), "xxx");
    expect(screen.getByText("Sin coincidencias")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Limpiar filtros" }));
    expect(screen.getAllByTestId("workout-card")).toHaveLength(6);
  });
  it("desplaza al catálogo y permite saltar al contenido con foco", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findAllByTestId("workout-card");
    await user.click(screen.getByRole("link", { name: "Ver entrenamientos" }));
    expect(HTMLElement.prototype.scrollIntoView).toHaveBeenCalledWith({
      behavior: "smooth",
    });
    await user.click(screen.getByRole("link", { name: "Saltar al contenido" }));
    expect(screen.getByRole("main")).toHaveFocus();
  });
  it("muestra una ruta inexistente y permite volver al inicio", async () => {
    const user = userEvent.setup();
    renderApp("/inexistente");
    expect(
      screen.getByRole("heading", { name: "Página no encontrada" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Volver al inicio" }));
    expect(await screen.findAllByTestId("workout-card")).toHaveLength(6);
  });
  it("diferencia un entrenamiento inexistente de un error de servicio", async () => {
    const user = userEvent.setup();
    renderApp("/entrenamientos/no-existe");
    expect(
      await screen.findByRole("heading", {
        name: "Entrenamiento no encontrado",
      }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("link", { name: "Explorar entrenamientos" }),
    );
    expect(await screen.findAllByTestId("workout-card")).toHaveLength(6);
  });
});

describe("Registro y seguimiento de planes", () => {
  it("valida el formulario, agenda, evita duplicados, completa, revierte y elimina una sesión", async () => {
    const user = userEvent.setup();
    renderApp("/entrenamientos/fuerza-base");
    await screen.findByRole("heading", { name: "Fuerza desde cero", level: 1 });
    const submit = screen.getByRole("button", { name: "Agregar a mi plan" });
    await user.click(submit);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Selecciona una fecha válida",
    );
    await user.type(
      screen.getByLabelText("Nombre de la sesión"),
      "Mi primera sesión",
    );
    await user.click(submit);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Selecciona una fecha válida",
    );
    await user.type(
      screen.getByLabelText("Fecha del entrenamiento"),
      "2026-12-14",
    );
    await user.click(submit);
    expect(screen.getByText("Sesión agregada a tu plan.")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(PLAN_KEY))).toMatchObject([
      { name: "Mi primera sesión", done: false },
    ]);
    await user.click(submit);
    expect(screen.getByRole("alert")).toHaveTextContent("ya está en tu plan");
    await user.type(screen.getByLabelText("Nombre de la sesión"), " nueva");
    await user.clear(screen.getByLabelText("Fecha del entrenamiento"));
    await user.type(
      screen.getByLabelText("Fecha del entrenamiento"),
      "2026-12-15",
    );
    await user.click(submit);
    await user.click(screen.getByRole("link", { name: "Ver mi plan" }));
    expect(screen.getAllByTestId("plan-session")).toHaveLength(2);
    expect(document.title).toBe("Mi plan · Pulso");
    await user.click(
      screen.getByRole("link", {
        name: "Ver rutina: Mi primera sesión",
        exact: true,
      }),
    );
    await screen.findByRole("heading", { name: "Tu rutina" });
    expect(
      screen.getByRole("button", { name: "Completar sesión" }),
    ).toBeDisabled();
    for (const box of screen.getAllByRole("checkbox")) await user.click(box);
    await user.click(screen.getByRole("button", { name: "Completar sesión" }));
    expect(
      screen.getByRole("heading", { name: "Sesión completada" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Revisar mi plan" }));
    expect(screen.getByText("30", { exact: true })).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "1");
    await user.click(
      screen.getByRole("link", {
        name: "Ver rutina: Mi primera sesión",
        exact: true,
      }),
    );
    await user.click(
      await screen.findByRole("button", {
        name: "Marcar pendiente",
        exact: true,
      }),
    );
    expect(
      screen.getByText("4 de 4 ejercicios terminados"),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Volver a mi plan" }));
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "0");
    await user.click(
      screen.getByRole("button", {
        name: "Quitar: Mi primera sesión",
        exact: true,
      }),
    );
    expect(screen.getAllByTestId("plan-session")).toHaveLength(1);
    await user.click(
      screen.getByRole("button", {
        name: "Quitar: Mi primera sesión nueva",
        exact: true,
      }),
    );
    expect(
      screen.getByRole("heading", { name: "Aún no tienes sesiones" }),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(JSON.parse(localStorage.getItem(PLAN_KEY))).toEqual([]),
    );
  });
  it("restaura sesiones guardadas y abre su detalle desde el plan", async () => {
    localStorage.setItem(
      PLAN_KEY,
      JSON.stringify([
        {
          id: "s1",
          workoutId: "movilidad-diaria",
          title: "Movilidad diaria",
          duration: 15,
          name: "Pausa",
          date: "2026-12-14",
          done: true,
        },
      ]),
    );
    const user = userEvent.setup();
    renderApp("/mi-plan");
    expect(screen.getByRole("heading", { name: "Pausa" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "1");
    await user.click(screen.getByRole("link", { name: "Ver rutina: Pausa" }));
    expect(
      await screen.findByRole("heading", { name: "Tu rutina" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Pausa", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText("Rotación de hombros")).toBeInTheDocument();
  });
  it("presenta el plan vacío y navega al catálogo", async () => {
    const user = userEvent.setup();
    renderApp("/mi-plan");
    expect(screen.getByRole("progressbar")).toHaveAttribute("max", "1");
    await user.click(
      screen.getByRole("link", { name: "Encontrar un entrenamiento" }),
    );
    expect(await screen.findAllByTestId("workout-card")).toHaveLength(6);
  });
});
