import { http, HttpResponse, delay } from "msw";
import { summaries } from "./data.js";
import { executeWorkoutQuery } from "./schema.js";

// Los escenarios pertenecen al entorno de desarrollo; producción siempre usa datos normales.
export function scenario(request) {
  return import.meta.env.DEV
    ? new URL(request.url).searchParams.get("scenario")
    : null;
}
export const handlers = [
  http.get("*/api/workouts", async ({ request }) => {
    const mode = scenario(request);
    await delay(mode === "slow" ? 900 : 80);
    if (mode === "error")
      return HttpResponse.json(
        { message: "Servicio no disponible" },
        { status: 500 },
      );
    return HttpResponse.json(mode === "empty" ? [] : summaries);
  }),
  http.post("*/graphql", async ({ request }) => {
    await delay(80);
    if (scenario(request) === "error")
      return HttpResponse.json({
        errors: [{ message: "Detalle no disponible" }],
      });
    const { query, variables, operationName } = await request.json();
    return HttpResponse.json(
      await executeWorkoutQuery(query, variables, operationName),
    );
  }),
];
