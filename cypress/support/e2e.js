import "@testing-library/cypress/add-commands";
afterEach(function () {
  const name = this.currentTest.title.replace(/[^\p{L}\p{N}-]+/gu, "-");
  cy.screenshot(`${name}-aplicacion`, { capture: "fullPage", overwrite: true });
  cy.screenshot(name, { capture: "runner", overwrite: true });
});
Cypress.Commands.add("agendarSesion", () => {
  cy.findByRole("heading", { name: "Fuerza desde cero", level: 1 }).should(
    "be.visible",
  );
  cy.findByLabelText("Nombre de la sesión").type("Mi sesión de fuerza");
  cy.findByLabelText("Fecha del entrenamiento").type("2026-12-14");
  cy.findByRole("button", { name: "Agregar a mi plan" }).click();
  cy.findByText("Sesión agregada a tu plan.").should("be.visible");
  cy.findByRole("link", { name: "Ver mi plan" }).click();
});

Cypress.Commands.add("realizarSesion", () => {
  cy.findByRole("link", { name: "Ver rutina: Mi sesión de fuerza" }).click();
  cy.findByRole("heading", { name: "Tu rutina" }).should("be.visible");
  cy.findByRole("heading", { name: "Mi sesión de fuerza", level: 1 }).should(
    "be.visible",
  );
  cy.findByLabelText("Fecha del entrenamiento").should("not.exist");
  cy.findByRole("button", { name: "Completar sesión" }).should("be.disabled");
  cy.findAllByRole("checkbox").first().check();
  cy.findByText("1 de 4 ejercicios terminados").should("be.visible");
  cy.reload();
  cy.findAllByRole("checkbox").first().should("be.checked");
  cy.findAllByRole("checkbox").check();
  cy.findByRole("button", { name: "Completar sesión" }).click();
  cy.findByRole("heading", { name: "Sesión completada" }).should("be.visible");
  cy.findByRole("region", { name: "Sesión completada", exact: true }).scrollIntoView({
    offset: { top: -120, left: 0 },
  });
  cy.screenshot(`${Cypress.currentTest.title}-rutina-completada`, {
    capture: "viewport",
    overwrite: true,
  });
  cy.findByRole("link", { name: "Revisar mi plan" }).click();
});
