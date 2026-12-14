import {
  beforeEach,
  afterEach,
  describe,
  it,
  expect,
  jest,
} from "@jest/globals";
import { screen, waitFor } from "@testing-library/react";
import { createRoot } from "react-dom/client";
import { worker } from "../src/mocks/browser.js";
jest.mock("react-dom/client", () => ({ createRoot: jest.fn() }));
jest.mock("../src/mocks/browser.js", () => ({ worker: { start: jest.fn() } }));
let render;
beforeEach(() => {
  document.body.innerHTML = '<div id="root"></div>';
  render = jest.fn();
  createRoot.mockReturnValue({ render });
  worker.start.mockResolvedValue(undefined);
});
afterEach(() => document.body.replaceChildren());
describe("Inicio y Service Worker", () => {
  it("espera a MSW antes de renderizar React", async () => {
    let ready;
    worker.start.mockImplementation(
      () =>
        new Promise((resolve) => {
          ready = resolve;
        }),
    );
    await jest.isolateModulesAsync(() => import("../src/main.jsx"));
    expect(worker.start).toHaveBeenCalledWith(
      expect.objectContaining({
        serviceWorker: { url: "/mockServiceWorker.js" },
      }),
    );
    expect(render).not.toHaveBeenCalled();
    ready();
    await waitFor(() => expect(render).toHaveBeenCalledTimes(1));
  });
  it("muestra error de inicio con opción de recarga si el registro falla", async () => {
    worker.start.mockRejectedValue(new Error("MSW no disponible"));
    await jest.isolateModulesAsync(() => import("../src/main.jsx"));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No pudimos iniciar Pulso",
    );
    expect(
      screen.getByRole("button", { name: "Volver a cargar" }),
    ).toBeEnabled();
    expect(render).not.toHaveBeenCalled();
  });
  it("configura el worker con los handlers REST y GraphQL reales", async () => {
    // El módulo de arranque se aísla; este caso comprueba la fábrica del worker.
    const setupWorker = jest.fn(() => ({ start: jest.fn() }));
    jest.doMock("msw/browser", () => ({ setupWorker }));
    jest.unmock("../src/mocks/browser.js");
    await jest.isolateModulesAsync(() => import("../src/mocks/browser.js"));
    expect(setupWorker).toHaveBeenCalledWith(
      expect.objectContaining({
        info: expect.objectContaining({ method: "GET" }),
      }),
      expect.objectContaining({
        info: expect.objectContaining({ method: "POST" }),
      }),
    );
    jest.dontMock("msw/browser");
  });
});
