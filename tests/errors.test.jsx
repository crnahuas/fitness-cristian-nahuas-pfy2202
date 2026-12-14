import { describe, it, expect, jest } from "@jest/globals";
import { screen, renderHook, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { renderApp } from "./helpers/renderApp.jsx";
import { server } from "./mocks/server.js";
import { summaries } from "../src/mocks/data.js";
import { useResource } from "../src/hooks/useResource.js";
import { scenario } from "../src/mocks/handlers.js";
import { developmentScenario } from "../src/pages/Catalog.jsx";

describe("Errores visibles, estados vacíos y recuperación", () => {
  it("recupera el listado después de un error REST real", async () => {
    window.history.replaceState({}, "", "/?rest=error");
    const user = userEvent.setup();
    renderApp();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No pudimos cargar",
    );
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findAllByTestId("workout-card")).toHaveLength(6);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
  it("recupera el detalle después de un error GraphQL", async () => {
    window.history.replaceState({}, "", "/?gql=error");
    const user = userEvent.setup();
    renderApp("/entrenamientos/fuerza-base");
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(
      await screen.findByRole("heading", { name: "Tu rutina" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
  it("muestra catálogo vacío sin ofrecer limpiar filtros inexistentes", async () => {
    window.history.replaceState({}, "", "/?rest=empty");
    renderApp();
    expect(
      await screen.findByText("Aún no hay entrenamientos"),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Limpiar filtros" }),
    ).not.toBeInTheDocument();
  });
  it("muestra carga mientras la API está pendiente", async () => {
    let respond;
    server.use(
      http.get(
        "*/api/workouts",
        () =>
          new Promise((resolve) => {
            respond = () => resolve(HttpResponse.json(summaries));
          }),
      ),
    );
    renderApp();
    await waitFor(() => expect(respond).toBeDefined());
    expect(screen.getByText("Cargando entrenamientos…")).toBeInTheDocument();
    respond();
    expect(await screen.findAllByTestId("workout-card")).toHaveLength(6);
  });
  it("ignora parámetros de simulación en producción", () => {
    const original = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    try {
      window.history.replaceState({}, "", "/?rest=error");
      expect(developmentScenario("rest")).toBeNull();
      expect(
        scenario(new Request("http://localhost/api/workouts?scenario=error")),
      ).toBeNull();
    } finally {
      process.env.NODE_ENV = original;
    }
  });
});
describe("Cancelación y respuestas tardías", () => {
  it("cancela el recurso anterior y conserva los datos de la nueva selección", async () => {
    const pending = [];
    const loader = jest.fn(
      (id, signal) =>
        new Promise((resolve, reject) =>
          pending.push({ id, signal, resolve, reject }),
        ),
    );
    const { result, rerender } = renderHook(
      ({ id }) => useResource(loader, id),
      { initialProps: { id: "primero" } },
    );
    await waitFor(() => expect(pending).toHaveLength(1));
    rerender({ id: "segundo" });
    await waitFor(() => expect(pending).toHaveLength(2));
    expect(pending[0].signal.aborted).toBe(true);
    await act(async () => {
      pending[1].resolve("actual");
    });
    expect(result.current.data).toBe("actual");
    await act(async () => {
      pending[0].resolve("anterior");
    });
    expect(result.current.data).toBe("actual");
  });
  it("ignora el rechazo de una petición al desmontar el componente", async () => {
    let reject;
    const loader = () =>
      new Promise((_resolve, fail) => {
        reject = fail;
      });
    const { unmount } = renderHook(() => useResource(loader));
    await waitFor(() => expect(reject).toBeDefined());
    unmount();
    await act(async () => reject(new Error("Cancelada")));
  });
});
