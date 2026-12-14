import { describe, it, expect, jest } from "@jest/globals";
import { http, HttpResponse } from "msw";
import { server } from "./mocks/server.js";
import {
  getWorkouts,
  getWorkout,
  validSummary,
  WORKOUT_QUERY,
} from "../src/services/api.js";
import { summaries, workouts } from "../src/mocks/data.js";
import { executeWorkoutQuery } from "../src/mocks/schema.js";

describe("API REST y contratos de los datos", () => {
  it("consulta el catálogo completo y puede devolver un listado vacío", async () => {
    expect(await getWorkouts()).toEqual(summaries);
    expect(await getWorkouts(undefined, "empty")).toEqual([]);
  });
  it("maneja carga lenta y error HTTP simulado en MSW", async () => {
    expect(await getWorkouts(undefined, "slow")).toHaveLength(6);
    await expect(getWorkouts(undefined, "error")).rejects.toThrow(
      "El servicio no está disponible",
    );
  });
  it("maneja fallos de red, JSON inválido y cancelación", async () => {
    server.use(http.get("*/api/workouts", () => HttpResponse.error()));
    await expect(getWorkouts()).rejects.toThrow();
    server.use(http.get("*/api/workouts", () => new HttpResponse("no-json")));
    await expect(getWorkouts()).rejects.toThrow();
    const controller = new AbortController();
    controller.abort();
    await expect(getWorkouts(controller.signal)).rejects.toMatchObject({
      name: "AbortError",
    });
  });
  it.each([null, {}, [{ id: 4 }]])(
    "rechaza una respuesta de catálogo mal formada: %j",
    async (body) => {
      server.use(http.get("*/api/workouts", () => HttpResponse.json(body)));
      await expect(getWorkouts()).rejects.toThrow("datos inválidos");
    },
  );
  it.each([
    null,
    { id: 3 },
    { title: 3 },
    { title: "" },
    { duration: 0 },
    { duration: 1.5 },
    { category: "Otra" },
    { level: null },
  ])("valida los campos del resumen: %j", (patch) => {
    expect(
      validSummary(patch === null ? null : { ...summaries[0], ...patch }),
    ).toBe(false);
  });
});
describe("Consulta GraphQL real interceptada por MSW", () => {
  it("obtiene ejercicios, repeticiones, calorías y distingue un identificador inexistente", async () => {
    expect(await getWorkout("fuerza-base")).toEqual(workouts[0]);
    expect(await getWorkout("desconocido")).toBeNull();
  });
  it("reacciona ante errores GraphQL y HTTP", async () => {
    await expect(getWorkout("fuerza-base", undefined, "error")).rejects.toThrow(
      "cargar los ejercicios",
    );
    server.use(
      http.post("*/graphql", () => HttpResponse.json({}, { status: 503 })),
    );
    await expect(getWorkout("fuerza-base")).rejects.toThrow(
      "servicio no está disponible",
    );
  });
  it.each([
    {},
    { data: {} },
    { data: { workout: { ...workouts[0], calories: -1 } } },
    { data: { workout: { ...workouts[0], description: null } } },
    { data: { workout: { ...workouts[0], equipment: null } } },
    { data: { workout: { ...workouts[0], exercises: null } } },
    { data: { workout: { ...workouts[0], exercises: [] } } },
    ...[{ name: 3 }, { sets: 0 }, { repetitions: 3 }, { rest: -1 }].map(
      (patch) => ({
        data: {
          workout: {
            ...workouts[0],
            exercises: [{ ...workouts[0].exercises[0], ...patch }],
          },
        },
      }),
    ),
  ])("rechaza un detalle incompleto: %j", async (body) => {
    server.use(http.post("*/graphql", () => HttpResponse.json(body)));
    await expect(getWorkout("fuerza-base")).rejects.toThrow("datos inválidos");
  });
  it("envía la operación GraphQL y sus variables, sin importar directamente datos en la vista", async () => {
    const seen = jest.fn();
    server.use(
      http.post("*/graphql", async ({ request }) => {
        seen(await request.json());
        return HttpResponse.json({ data: { workout: workouts[0] } });
      }),
    );
    await getWorkout("fuerza-base");
    expect(seen).toHaveBeenCalledWith({
      query: WORKOUT_QUERY,
      operationName: "WorkoutDetail",
      variables: { id: "fuerza-base" },
    });
  });
  it("el esquema aplica variables y rechaza campos y operaciones inválidas", async () => {
    const result = await executeWorkoutQuery(
      WORKOUT_QUERY,
      { id: "fuerza-base" },
      "WorkoutDetail",
    );
    expect(result.errors).toBeUndefined();
    expect(result.data.workout.exercises[0].sets).toBe(3);
    expect(
      (await executeWorkoutQuery("{ campoInexistente }")).errors,
    ).toHaveLength(1);
    expect(
      (await executeWorkoutQuery(WORKOUT_QUERY, {}, "WorkoutDetail")).errors,
    ).toHaveLength(1);
  });
});
