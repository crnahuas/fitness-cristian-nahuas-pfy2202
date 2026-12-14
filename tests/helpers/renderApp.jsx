import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../../src/App.jsx";
export function renderApp(route = "/") {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}
