import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  jest,
} from "@jest/globals";
import "@testing-library/jest-dom";
import { cleanup } from "@testing-library/react";
import { server } from "./mocks/server.js";

const unhandled = [];
beforeAll(() =>
  server.listen({
    onUnhandledRequest(request, print) {
      unhandled.push(`${request.method} ${request.url}`);
      print.error();
    },
  }),
);
beforeEach(() => {
  window.scrollTo = jest.fn();
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
  localStorage.clear();
  window.history.replaceState({}, "", "/");
});
afterEach(() => {
  cleanup();
  server.resetHandlers();
  jest.restoreAllMocks();
  expect(unhandled.splice(0)).toEqual([]);
});
afterAll(() => server.close());
