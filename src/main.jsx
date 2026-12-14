import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";
import App from "./App.jsx";
import "./styles/global.css";

export async function start() {
  const { worker } = await import("./mocks/browser.js");
  await worker.start({
    onUnhandledRequest: "bypass",
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
  });
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <HashRouter>
        <App />
      </HashRouter>
    </StrictMode>,
  );
}
export function showStartupError() {
  const root = document.getElementById("root");
  const message = document.createElement("p");
  message.setAttribute("role", "alert");
  message.textContent =
    "No pudimos iniciar Pulso. Vuelve a cargar la página para reintentar.";
  const retry = document.createElement("button");
  retry.textContent = "Volver a cargar";
  retry.addEventListener("click", () => window.location.reload());
  root.className = "startup-error";
  root.replaceChildren(message, retry);
}
start().catch(showStartupError);
