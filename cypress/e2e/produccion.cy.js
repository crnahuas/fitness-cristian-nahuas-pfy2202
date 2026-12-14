describe("Compilación de producción", () => {
  it("09 ignora simulaciones mantiene servicios mock y conserva el plan al recargar", () => {
    cy.visit("/?rest=error&gql=error");
    cy.get('[data-testid="workout-card"]').should("have.length", 6);
    cy.findByRole("link", { name: "Abrir Fuerza desde cero" }).click();
    cy.agendarSesion();
    cy.reload();
    cy.findByRole("heading", { name: "Mi sesión de fuerza" }).should(
      "be.visible",
    );
    cy.realizarSesion();
    cy.findByRole("progressbar").should("have.attr", "value", "1");
  });
});
