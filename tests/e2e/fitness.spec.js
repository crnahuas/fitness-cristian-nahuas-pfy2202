import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
async function capture(page, testInfo, name) {
  await mkdir("evidencias/capturas", { recursive: true });
  await page.screenshot({
    path: `evidencias/capturas/${testInfo.project.name}-${name}.png`,
    fullPage: true,
  });
}
test("catálogo detalle plan y persistencia", async ({ page }, testInfo) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByTestId("workout-card")).toHaveCount(6);
  await capture(page, testInfo, "escritorio-catalogo");
  await page.getByRole("link", { name: "Abrir Fuerza desde cero" }).click();
  await expect(page.getByRole("heading", { name: "Tu rutina" })).toBeVisible();
  await capture(page, testInfo, "escritorio-detalle");
  await page
    .getByLabel("Nombre de la sesión")
    .fill("Entrenamiento de la mañana");
  await page.getByLabel("Fecha del entrenamiento").fill("2026-12-14");
  await page.getByRole("button", { name: "Agregar a mi plan" }).click();
  await page.getByRole("link", { name: "Ver mi plan" }).click();
  await page
    .getByRole("link", { name: "Ver rutina: Entrenamiento de la mañana" })
    .click();
  await expect(page.getByRole("heading", { name: "Tu rutina" })).toBeVisible();
  await capture(page, testInfo, "escritorio-rutina");
  for (const box of await page.getByRole("checkbox").all()) await box.check();
  await page.getByRole("button", { name: "Completar sesión" }).click();
  await expect(
    page.getByRole("heading", { name: "Sesión completada" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Revisar mi plan" }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");
  await page.reload();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");
  await capture(page, testInfo, "escritorio-plan");
  await page
    .getByRole("link", { name: "Ver rutina: Entrenamiento de la mañana" })
    .click();
  await page
    .getByRole("button", { name: "Marcar pendiente", exact: true })
    .click();
  await expect(page.getByRole("checkbox").first()).toBeChecked();
  await expect(page.getByText("4 de 4 ejercicios terminados")).toBeVisible();
  await page.getByRole("checkbox").first().uncheck();
  await page.reload();
  await expect(page.getByText("3 de 4 ejercicios terminados")).toBeVisible();
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "Completar sesión" }).click();
  await page.getByRole("link", { name: "Revisar mi plan" }).click();
  for (const [id, date, active] of [
    ["movilidad-diaria", "2026-12-15", false],
    ["cardio-activo", "2026-12-16", true],
  ]) {
    await page.goto(`/#/entrenamientos/${id}`);
    await page.getByLabel("Fecha del entrenamiento").fill(date);
    await page.getByRole("button", { name: "Agregar a mi plan" }).click();
    await page.getByRole("link", { name: "Ver mi plan", exact: true }).click();
    if (active) {
      await page
        .getByRole("link", { name: "Ver rutina: Cardio a tu ritmo" })
        .click();
      await page.getByRole("checkbox").first().check();
      await page.getByRole("link", { name: "Volver a mi plan" }).click();
    }
  }
  await expect(page.getByRole("region")).toHaveCount(3);
  await expect(page.getByTestId("plan-session").nth(0)).toContainText(
    "Cardio a tu ritmo",
  );
  await expect(page.getByTestId("plan-session").nth(1)).toContainText(
    "Movilidad diaria",
  );
  await expect(page.getByTestId("plan-session").nth(2)).toContainText(
    "Entrenamiento de la mañana",
  );
  await capture(page, testInfo, "escritorio-plan-priorizado");
  expect(errors).toEqual([]);
});
for (const [name, width, height] of [
  ["movil", 390, 844],
  ["tablet", 768, 1024],
]) {
  test(`navegación en ${name}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.getByTestId("workout-card")).toHaveCount(6);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await capture(page, testInfo, `${name}-catalogo`);
    await page.getByRole("link", { name: "Abrir Fuerza desde cero" }).click();
    await expect(
      page.getByRole("heading", { name: "Tu rutina" }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await capture(page, testInfo, `${name}-detalle`);
    await page.getByLabel("Nombre de la sesión").fill("Mi sesión de fuerza");
    await page.getByLabel("Fecha del entrenamiento").fill("2026-12-14");
    await page.getByRole("button", { name: "Agregar a mi plan" }).click();
    await page.getByRole("link", { name: "Ver mi plan" }).click();
    await expect(
      page.getByRole("heading", { name: "Mi sesión de fuerza" }),
    ).toBeVisible();
    const titleBox = await page
      .getByRole("heading", { name: "Mi sesión de fuerza" })
      .boundingBox();
    expect(titleBox.width).toBeGreaterThan(180);
    await capture(page, testInfo, `${name}-plan`);
    await page
      .getByRole("link", { name: "Ver rutina: Mi sesión de fuerza" })
      .click();
    await expect(
      page.getByRole("heading", { name: "Tu rutina" }),
    ).toBeVisible();
    await page.getByRole("checkbox").first().check();
    await page.reload();
    await expect(page.getByRole("checkbox").first()).toBeChecked();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await capture(page, testInfo, `${name}-rutina`);
    await page.getByRole("link", { name: "Volver a mi plan" }).click();
    await expect(page.getByRole("region", { name: /^En curso/ })).toBeVisible();
    await capture(page, testInfo, `${name}-plan-en-curso`);
  });
}
test("funciona desde un subdirectorio con recarga directa", async ({
  page,
}) => {
  const requests = [];
  page.on("request", (request) => {
    if (request.url().includes("graphql")) requests.push(request.url());
  });
  const response = await page.goto(
    "http://127.0.0.1:4189/fitness-cristian-nahuas-pfy2202/#/entrenamientos/fuerza-base",
  );
  expect(response.ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Tu rutina" })).toBeVisible();
  expect(
    requests.some((url) =>
      url.includes("/fitness-cristian-nahuas-pfy2202/graphql"),
    ),
  ).toBe(true);
  await page.reload();
  await expect(page.getByText("180 kcal estimadas")).toBeVisible();
  await page.getByRole("link", { name: /Volver a entrenamientos/ }).click();
  await expect(page.getByTestId("workout-card")).toHaveCount(6);
});
