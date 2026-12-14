import { describe, it, expect, jest } from "@jest/globals";
import { screen, render, act, within } from "@testing-library/react";
import { PlanProvider, usePlan } from "../src/state/PlanContext.jsx";
import {
  PLAN_KEY,
  readPlan,
  savePlan,
  validDate,
  validateSession,
  dateLabel,
} from "../src/state/plan.js";
import { workouts } from "../src/mocks/data.js";
import { renderApp } from "./helpers/renderApp.jsx";

const session = {
  id: "s1",
  workoutId: "fuerza-base",
  title: "Fuerza desde cero",
  duration: 30,
  name: "Mañana",
  date: "2026-12-14",
  done: false,
};
describe("Fechas, nombres y almacenamiento del plan", () => {
  it.each(["", "ayer", "2026-02-30", "2026-13-01", "2026-00-12"])(
    "rechaza una fecha inválida: %s",
    (date) => expect(validDate(date)).toBe(false),
  );
  it("admite fechas reales y formatea sin desfase de zona horaria", () => {
    expect(validDate("2028-02-29")).toBe(true);
    expect(dateLabel("2026-12-14")).toBe("14 de diciembre de 2026");
    expect(validateSession(" Rutina ", "2026-12-14")).toBe("");
    expect(validateSession("a".repeat(61), "2026-12-14")).toMatch("1 a 60");
  });
  it("guarda y recupera un plan sin mutarlo", () => {
    expect(readPlan()).toEqual([]);
    savePlan([session]);
    expect(readPlan()).toEqual([session]);
  });
  it.each([
    {},
    [null],
    [{ ...session, id: 5 }],
    [{ ...session, workoutId: 5 }],
    [{ ...session, title: null }],
    [{ ...session, name: null }],
    [{ ...session, date: "2026-02-30" }],
    [{ ...session, duration: 0 }],
    [{ ...session, done: "no" }],
    [session, session],
  ])("rechaza un plan persistido inválido: %j", (body) => {
    localStorage.setItem(PLAN_KEY, JSON.stringify(body));
    expect(() => readPlan()).toThrow("Plan inválido");
  });
  it("avisa cuando el plan no puede recuperarse", () => {
    localStorage.setItem(PLAN_KEY, "JSON roto");
    renderApp("/mi-plan");
    expect(screen.getByRole("alert")).toHaveTextContent("No pudimos recuperar");
    expect(
      screen.getByRole("heading", { name: "Aún no tienes sesiones" }),
    ).toBeInTheDocument();
  });
  it("conserva el plan en memoria y avisa si el navegador rechaza el guardado", () => {
    let context;
    function Probe() {
      context = usePlan();
      return null;
    }
    render(
      <PlanProvider>
        <Probe />
      </PlanProvider>,
    );
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Cuota agotada");
    });
    act(() => {
      expect(context.add(workouts[0], "Mañana", "2026-12-14")).toBe("");
    });
    expect(context.sessions).toHaveLength(1);
    expect(context.warning).toContain("no pudo guardarse");
    act(() => context.reopen("no-existe"));
    expect(context.sessions[0].done).toBe(false);
  });
  it("prioriza las sesiones en curso y pendientes, separa el historial y muestra primero sus registros recientes", () => {
    localStorage.setItem(
      PLAN_KEY,
      JSON.stringify([
        {
          ...session,
          id: "done1",
          done: true,
          name: "Antigua",
          date: "2026-12-01",
        },
        {
          ...session,
          id: "pending2",
          name: "Pendiente lejana",
          date: "2026-12-20",
          completedExercises: [],
        },
        {
          ...session,
          id: "active2",
          name: "En curso posterior",
          date: "2026-12-19",
          completedExercises: ["Plancha"],
        },
        {
          ...session,
          id: "done3",
          done: true,
          name: "Reciente fuerza",
          date: "2026-12-13",
        },
        {
          ...session,
          id: "pending1",
          name: "Pendiente próxima",
          date: "2026-12-15",
        },
        {
          ...session,
          id: "active1",
          name: "En curso próxima",
          date: "2026-12-18",
          completedExercises: ["Plancha"],
        },
        {
          ...session,
          id: "done2",
          done: true,
          name: "Reciente cardio",
          title: "Cardio",
          date: "2026-12-13",
        },
      ]),
    );
    renderApp("/mi-plan");
    expect(
      screen.getAllByRole("heading", { level: 2 }).map((el) => el.textContent),
    ).toEqual(["En curso 2", "Pendientes 2", "Completadas 3"]);
    const names = (region) =>
      within(region)
        .getAllByRole("heading", { level: 3 })
        .map((el) => el.textContent);
    expect(names(screen.getByRole("region", { name: /^En curso/ }))).toEqual([
      "En curso próxima",
      "En curso posterior",
    ]);
    expect(names(screen.getByRole("region", { name: /^Pendientes/ }))).toEqual([
      "Pendiente próxima",
      "Pendiente lejana",
    ]);
    expect(names(screen.getByRole("region", { name: /^Completadas/ }))).toEqual(
      ["Reciente cardio", "Reciente fuerza", "Antigua"],
    );
    expect(screen.getAllByTestId("plan-session")[0]).toHaveTextContent(
      "En curso próxima",
    );
  });
  it("ordena por fecha y por nombre los entrenamientos del mismo día", () => {
    localStorage.setItem(
      PLAN_KEY,
      JSON.stringify([
        session,
        { ...session, id: "s2", title: "Cardio a tu ritmo", name: "Tarde" },
        { ...session, id: "s3", date: "2026-12-13", name: "Antes" },
      ]),
    );
    renderApp("/mi-plan");
    expect(
      screen
        .getAllByTestId("plan-session")
        .map((row) => row.querySelector("h3").textContent),
    ).toEqual(["Antes", "Tarde", "Mañana"]);
  });
});
