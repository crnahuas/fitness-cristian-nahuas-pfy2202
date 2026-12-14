describe("Pulso: entrenamientos y seguimiento", () => {
  it("01 lista entrenamientos REST y abre los ejercicios GraphQL", () => {
    cy.visit("/");
    cy.get('[data-testid="workout-card"]').should("have.length", 6);
    cy.findByRole("heading", { name: "Fuerza desde cero" }).should(
      "be.visible",
    );
    cy.get('[data-testid="workout-card"]')
      .first()
      .within(() => {
        cy.findByText("Fuerza").should("be.visible");
        cy.findByText("30 min").should("be.visible");
      });
    cy.window()
      .then((win) => win.navigator.serviceWorker.getRegistrations())
      .should("have.length.at.least", 1);
    cy.findByRole("link", { name: "Abrir Fuerza desde cero" }).click();
    cy.location("hash").should("eq", "#/entrenamientos/fuerza-base");
    cy.findByRole("heading", { name: "Tu rutina" }).should("be.visible");
    cy.findByText("180 kcal estimadas").should("be.visible");
    cy.findByText("Sentadilla con mancuerna").should("be.visible");
    cy.get('[data-testid="routine-exercise"]')
      .first()
      .within(() => {
        cy.findByText("Repeticiones por serie").should("be.visible");
        cy.findByText("12", { exact: true }).should("be.visible");
        cy.findByText("60 s").should("be.visible");
      });
    cy.findByRole("link", { name: /Volver a entrenamientos/ }).click();
    cy.get('[data-testid="workout-card"]').should("have.length", 6);
  });
  it("02 filtra busca sin tildes y recupera el catálogo", () => {
    cy.visit("/");
    cy.get('[data-testid="workout-card"]').should("have.length", 6);
    cy.findByRole("button", { name: "Cardio", exact: true }).click();
    cy.get('[data-testid="workout-card"]').should("have.length", 2);
    cy.findByRole("searchbox").type("energia");
    cy.get('[data-testid="workout-card"]').should("have.length", 1);
    cy.findByRole("heading", { name: "Energía por intervalos" }).should(
      "be.visible",
    );
    cy.findByRole("searchbox").type(" inexistente");
    cy.findByRole("heading", { name: "Sin coincidencias" }).should(
      "be.visible",
    );
    cy.findByRole("button", { name: "Limpiar filtros" }).click();
    cy.get('[data-testid="workout-card"]').should("have.length", 6);
  });
  it("03 valida el registro y agrega una sesión al plan", () => {
    cy.visit("/#/entrenamientos/fuerza-base");
    cy.findByRole("button", { name: "Agregar a mi plan" }).click();
    cy.findByRole("alert").should(
      "contain.text",
      "Selecciona una fecha válida",
    );
    cy.agendarSesion();
    cy.get('[data-testid="plan-session"]').should("have.length", 1);
    cy.findByRole("heading", { name: "Mi sesión de fuerza" }).should(
      "be.visible",
    );
    cy.findByText("PENDIENTE · 14 de diciembre de 2026").should("be.visible");
    cy.findByRole("progressbar").should("have.attr", "value", "0");
  });
  it("04 completa revierte conserva al recargar y quita una sesión", () => {
    cy.visit("/#/entrenamientos/fuerza-base");
    cy.agendarSesion();
    cy.realizarSesion();
    cy.findByRole("progressbar").should("have.attr", "value", "1");
    cy.findByText("30", { exact: true }).should("be.visible");
    cy.reload();
    cy.findByRole("heading", { name: "Mi sesión de fuerza" }).should(
      "be.visible",
    );
    cy.findByRole("progressbar").should("have.attr", "value", "1");
    cy.findByRole("link", { name: "Ver rutina: Mi sesión de fuerza" }).click();
    cy.findByRole("button", { name: "Marcar pendiente", exact: true }).click();
    cy.findByText("4 de 4 ejercicios terminados").should("be.visible");
    cy.findAllByRole("checkbox")
      .should("have.length", 4)
      .each(($box) => {
        cy.wrap($box).should("be.checked").and("not.be.disabled");
      });
    cy.findAllByRole("checkbox").first().uncheck();
    cy.reload();
    cy.findByText("3 de 4 ejercicios terminados").should("be.visible");
    cy.findAllByRole("checkbox").first().should("not.be.checked");
    cy.findByRole("progressbar", { name: "Avance de los ejercicios" }).scrollIntoView();
    cy.screenshot("correccion-conserva-avance", { capture: "viewport" });
    cy.findByRole("link", { name: "Volver a mi plan" }).click();
    cy.findByRole("progressbar").should("have.attr", "value", "0");
    cy.findByRole("link", {
      name: "Continuar rutina: Mi sesión de fuerza",
    }).should("be.visible");
    cy.findByRole("button", { name: "Quitar: Mi sesión de fuerza" }).click();
    cy.findByRole("heading", { name: "Aún no tienes sesiones" }).should(
      "be.visible",
    );
  });
  it("05 informa un error REST y recupera los entrenamientos", () => {
    cy.visit("/?rest=error");
    cy.findByRole("alert").should("contain.text", "No pudimos cargar");
    cy.screenshot("error-rest-antes-de-recuperar", { capture: "fullPage" });
    cy.findByRole("button", { name: "Reintentar" }).click();
    cy.get('[data-testid="workout-card"]').should("have.length", 6);
    cy.findByRole("alert").should("not.exist");
  });
  it("06 informa un error GraphQL y recupera la rutina", () => {
    cy.visit("/?gql=error#/entrenamientos/fuerza-base");
    cy.findByRole("alert").should("contain.text", "No pudimos cargar");
    cy.screenshot("error-graphql-antes-de-recuperar", { capture: "fullPage" });
    cy.findByRole("button", { name: "Reintentar" }).click();
    cy.findByRole("heading", { name: "Tu rutina" }).should("be.visible");
    cy.findByRole("alert").should("not.exist");
  });
  it("07 distingue carga catálogo vacío y rutas inexistentes", () => {
    cy.visit("/?rest=slow");
    cy.findByText("Cargando entrenamientos…").should("be.visible");
    cy.get('[data-testid="workout-card"]').should("have.length", 6);
    cy.visit("/?rest=empty");
    cy.findByRole("heading", { name: "Aún no hay entrenamientos" }).should(
      "be.visible",
    );
    cy.screenshot("catalogo-vacio", { capture: "fullPage" });
    cy.visit("/#/entrenamientos/no-existe");
    cy.findByRole("heading", { name: "Entrenamiento no encontrado" }).should(
      "be.visible",
    );
    cy.visit("/#/ruta-inexistente");
    cy.findByRole("heading", { name: "Página no encontrada" }).should(
      "be.visible",
    );
    cy.findByRole("link", { name: "Volver al inicio" }).click();
    cy.get('[data-testid="workout-card"]').should("have.length", 6);
    cy.findByRole("main").should("be.focused");
  });
  it("10 prioriza sesiones en curso y pendientes sobre el historial", () => {
    cy.visit("/#/entrenamientos/fuerza-base");
    cy.agendarSesion();
    cy.realizarSesion();
    cy.visit("/#/entrenamientos/movilidad-diaria");
    cy.findByLabelText("Fecha del entrenamiento").type("2026-12-15");
    cy.findByRole("button", { name: "Agregar a mi plan" }).click();
    cy.findByRole("link", { name: "Ver mi plan", exact: true }).click();
    cy.visit("/#/entrenamientos/cardio-activo");
    cy.findByLabelText("Fecha del entrenamiento").type("2026-12-16");
    cy.findByRole("button", { name: "Agregar a mi plan" }).click();
    cy.findByRole("link", { name: "Ver mi plan", exact: true }).click();
    cy.findByRole("link", { name: "Ver rutina: Cardio a tu ritmo" }).click();
    cy.findAllByRole("checkbox").first().check();
    cy.findByRole("link", { name: "Volver a mi plan" }).click();
    cy.findAllByRole("region").should("have.length", 3);
    cy.findByRole("region", { name: /^En curso/ })
      .findByRole("link", { name: "Continuar rutina: Cardio a tu ritmo" })
      .should("be.visible");
    cy.findByRole("region", { name: /^Pendientes/ })
      .findByRole("heading", { name: "Movilidad diaria" })
      .should("be.visible");
    cy.findByRole("region", { name: /^Completadas/ })
      .findByRole("heading", { name: "Mi sesión de fuerza" })
      .should("be.visible");
    cy.get('[data-testid="plan-session"]')
      .eq(0)
      .should("contain.text", "Cardio a tu ritmo");
    cy.get('[data-testid="plan-session"]')
      .eq(1)
      .should("contain.text", "Movilidad diaria");
    cy.get('[data-testid="plan-session"]')
      .eq(2)
      .should("contain.text", "Mi sesión de fuerza");
  });
  it("08 permite planificar en móvil sin desbordamiento", () => {
    cy.viewport(390, 844);
    cy.visit("/");
    cy.get('[data-testid="workout-card"]').should("have.length", 6);
    cy.document().then((doc) => {
      expect(doc.documentElement.scrollWidth).to.be.at.most(390);
    });
    cy.screenshot("movil-catalogo", { capture: "fullPage" });
    cy.findByRole("link", { name: "Abrir Fuerza desde cero" }).click();
    cy.agendarSesion();
    cy.findByRole("heading", { name: "Mi sesión de fuerza" }).should(
      "be.visible",
    );
    cy.realizarSesion();
    cy.findByRole("progressbar").should("have.attr", "value", "1");
    cy.document().then((doc) => {
      expect(doc.documentElement.scrollWidth).to.be.at.most(390);
    });
  });
});
