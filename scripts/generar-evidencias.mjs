import { spawn } from "node:child_process";
import { stripVTControlCharacters } from "node:util";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";

const read = async (file, fallback) => {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return fallback;
  }
};
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const localDate = (value) =>
  new Intl.DateTimeFormat("es-CL", {
    dateStyle: "long",
    timeStyle: "medium",
    timeZone: "America/Santiago",
  }).format(new Date(value));
const reportOnly = process.argv.includes("--solo-informe");
await mkdir("evidencias", { recursive: true });
const previous = await read("evidencias/resumen.json", {});
if (reportOnly && !previous.date)
  throw new Error(
    "Primero ejecuta npm run evidencias para generar los resultados principales.",
  );
const checks = reportOnly ? previous.checks : [];
if (!reportOnly) {
  // Evita presentar un archivo de una ejecución anterior si una herramienta no genera resultados.
  for (const file of [
    "evidencias/jest-resultados.json",
    "coverage/coverage-summary.json",
    "evidencias/cypress/resultados.json",
  ])
    await rm(file, { force: true });
  for (const [name, args, file] of [
    ["ESLint", ["run", "lint"], "lint-salida.txt"],
    [
      "Jest y RTL",
      [
        "run",
        "test:coverage",
        "--",
        "--json",
        "--outputFile=evidencias/jest-resultados.json",
      ],
      "jest-salida.txt",
    ],
    ["Cypress E2E", ["run", "test:e2e"], "cypress-salida.txt"],
  ]) {
    let output = "";
    const child = spawn("npm", args, { stdio: ["ignore", "pipe", "pipe"] });
    child.stdout.on("data", (chunk) => {
      output += chunk;
      process.stdout.write(chunk);
    });
    child.stderr.on("data", (chunk) => {
      output += chunk;
      process.stderr.write(chunk);
    });
    const code = await new Promise((resolve, reject) => {
      child.on("error", reject);
      child.on("exit", resolve);
    });
    // Elimina únicamente los códigos de color de la salida original de la terminal.
    await writeFile(
      `evidencias/${file}`,
      stripVTControlCharacters(output),
    );
    checks.push({ name, code, file });
  }
}
const jest = await read("evidencias/jest-resultados.json", {});
const coverage = await read("coverage/coverage-summary.json", {});
const cypress = await read("evidencias/cypress/resultados.json", []);
const playwright = await read("evidencias/playwright-resultados.json", null);
const date = reportOnly ? previous.date : new Date().toISOString();
const ok =
  checks.every((check) => check.code === 0) &&
  jest.numTotalTests > 0 &&
  jest.numFailedTests === 0 &&
  jest.numPendingTests === 0 &&
  jest.numTodoTests === 0 &&
  cypress.length === 2 &&
  cypress.every(
    (run) =>
      run.totalTests > 0 &&
      run.totalFailed === 0 &&
      run.totalPending === 0 &&
      run.totalSkipped === 0,
  );
const metadata = {
  date,
  timezone: "America/Santiago",
  ok,
  checks,
  jest: {
    tests: jest.numTotalTests,
    passed: jest.numPassedTests,
    failed: jest.numFailedTests,
    pending: jest.numPendingTests,
    todo: jest.numTodoTests,
  },
  coverage: coverage.total,
  cypress: cypress.map((run) => ({
    mode: run.mode,
    tests: run.totalTests,
    passed: run.totalPassed,
    failed: run.totalFailed,
    browser: run.browserName,
    version: run.browserVersion,
  })),
  playwright: playwright?.stats ?? null,
};
await writeFile(
  "evidencias/resumen.json",
  JSON.stringify(metadata, null, 2) + "\n",
);

function figure(path, name, width, height, caption) {
  return `<figure class="capture${width <= 600 ? " capture-mobile" : ""}" style="--capture-width:${width}px"><a class="capture-preview" href="${encodeURI(path)}" aria-label="Abrir captura original: ${escape(name)}"><img loading="lazy" width="${width}" height="${height}" src="${encodeURI(path)}" alt="${escape(name)}"></a><figcaption>${escape(caption)}${width <= 600 ? " · Desplaza para ver la captura completa o abre el original." : ""}</figcaption></figure>`;
}
const tests = cypress.flatMap((run) =>
  (run.runs || []).flatMap((spec) =>
    (spec.tests || []).map(
      (test) =>
        `<tr><td>${escape(run.mode)}</td><td>${escape(test.title.join(" › "))}</td><td>${escape(test.state)}</td></tr>`,
    ),
  ),
);
const screenshots = cypress.flatMap((run) =>
  (run.runs || []).flatMap((spec) =>
    (spec.screenshots || []).map((capture) => {
      const relative = capture.path
        .replaceAll("\\", "/")
        .split("/evidencias/")
        .pop();
      return figure(
        relative,
        capture.name,
        Number(capture.width),
        Number(capture.height),
        `${capture.name} · ${run.browserName} ${run.browserVersion}`,
      );
    }),
  ),
);
const unitTests = (jest.testResults || [])
  .map(
    (suite) =>
      `<details><summary>${escape(suite.name.split("/tests/").pop())} · ${suite.assertionResults.length} casos</summary><ul>${suite.assertionResults.map((test) => `<li>${escape(test.fullName)} — ${escape(test.status)}</li>`).join("")}</ul></details>`,
  )
  .join("");
let extra =
  "<p>Ejecuta <code>npm run test:navegadores</code> para generar la revisión complementaria en Chromium, Firefox y WebKit.</p>";
if (playwright) {
  const rows = [];
  function walk(suites) {
    for (const suite of suites || []) {
      for (const spec of suite.specs || [])
        for (const test of spec.tests || [])
          rows.push(
            `<tr><td>${escape(test.projectName)}</td><td>${escape(spec.title)}</td><td>${escape(test.results.at(-1)?.status ?? test.status)}</td></tr>`,
          );
      walk(suite.suites);
    }
  }
  walk(playwright.suites);
  const captures = [];
  for (const file of (await readdir("evidencias/capturas"))
    .filter((name) => name.endsWith(".png"))
    .sort()) {
    const buffer = await readFile(`evidencias/capturas/${file}`);
    const width = buffer.readUInt32BE(16);
    const height = buffer.readUInt32BE(20);
    captures.push(
      figure(
        `capturas/${file}`,
        file,
        width,
        height,
        file.replace(".png", "").replaceAll("-", " · "),
      ),
    );
  }
  extra = `<p>Última ejecución independiente: ${escape(localDate(playwright.stats.startTime))} (Chile). ${playwright.stats.expected} casos aprobados; ${playwright.stats.unexpected} fallidos; ${playwright.stats.skipped} omitidos.</p><p><a href="playwright-resultados.json">Resultados originales de Playwright</a></p><div class="table-scroll"><table><thead><tr><th>Motor</th><th>Comportamiento</th><th>Resultado</th></tr></thead><tbody>${rows.join("")}</tbody></table></div><details><summary>Capturas por motor y tamaño de pantalla</summary>${captures.join("")}</details>`;
}
await writeFile(
  "evidencias/informe.html",
  `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Pruebas de Pulso</title>
<style>
body{font:16px/1.6 system-ui;max-width:1150px;margin:40px auto;padding:0 20px;color:#233126;background:#f7f8f4}h1,h2{line-height:1.2;letter-spacing:-.03em}h2{margin-top:42px}table{border-collapse:collapse;width:100%;background:white}td,th{padding:12px;text-align:left;border:1px solid #c7d1c6;overflow-wrap:anywhere}.table-scroll{overflow-x:auto}img{display:block;width:100%;height:auto}figure.capture{margin:30px auto;max-width:min(100%,var(--capture-width))}.capture-preview{display:block;border:1px solid #c7d1c6;box-sizing:border-box}.capture-mobile .capture-preview{max-height:min(80vh,760px);overflow-y:auto;overscroll-behavior:contain}.capture figcaption{margin-top:8px;overflow-wrap:anywhere;font-size:14px;line-height:1.5}a{color:#315d27}details{margin:18px 0;border:1px solid #dce1d6;border-radius:8px;padding:16px;background:#fff}summary{cursor:pointer;font-weight:600}summary:focus-visible,a:focus-visible{outline:3px solid #60883f;outline-offset:4px}.status{padding:15px 20px;border-radius:8px;background:${ok ? "#e4efd4" : "#ffe1db"}}nav{display:flex;flex-wrap:wrap;gap:15px;font-size:14px}
</style></head><body><h1>Pruebas de Pulso</h1><p class="status">${ok ? "Verificación principal correcta" : "Verificación principal con fallos"} · ${escape(localDate(date))} (Chile)</p><p>Jest y RTL: ${jest.numPassedTests ?? "sin resultado"}/${jest.numTotalTests ?? "sin resultado"} pruebas. Cypress: ${cypress.reduce((sum, run) => sum + (run.totalPassed || 0), 0)} aprobadas. REST y GraphQL responden mediante MSW. Los resultados principales y la revisión complementaria muestran sus propias fechas.</p>
<nav aria-label="Secciones del informe"><a href="#cobertura">Cobertura</a><a href="#unitarias">Jest y RTL</a><a href="#cypress">Cypress</a><a href="#navegadores">Navegadores</a><a href="#capturas">Capturas Cypress</a></nav>
<h2>Verificaciones principales</h2><ul>${checks.map((check) => `<li>${escape(check.name)}: ${check.code === 0 ? "correcto" : "falló"} · <a href="${check.file}">Salida original</a></li>`).join("")}</ul>
<h2 id="cobertura">Cobertura de Jest</h2><p>Incluye todos los archivos JS y JSX de <code>src/</code>, incluidos arranque, hooks y servicios simulados. Mínimos globales configurados: 90% en las cuatro métricas.</p><table><thead><tr><th>Métrica</th><th>Cobertura</th></tr></thead><tbody>${Object.entries(
    coverage.total || {},
  )
    .filter(([key]) => key !== "branchesTrue")
    .map(
      ([key, value]) =>
        `<tr><td>${escape(key)}</td><td>${value.pct}%</td></tr>`,
    )
    .join(
      "",
    )}</tbody></table><p><a href="../coverage/index.html">Cobertura por archivo (generada localmente)</a></p>
<h2 id="unitarias">Pruebas Jest y RTL</h2><p><a href="jest-resultados.json">Resultados originales de Jest</a> · <a href="../docs/PRUEBAS.md">Explicación de las pruebas</a></p>${unitTests}
<h2 id="cypress">Recorridos Cypress</h2><div class="table-scroll"><table><thead><tr><th>Entorno</th><th>Comportamiento esperado</th><th>Resultado</th></tr></thead><tbody>${tests.join("")}</tbody></table></div><p><a href="cypress/resultados.json">Resultados originales de Cypress</a> · <a href="cypress/servidores.txt">Salida de los servidores</a></p>
<h2 id="navegadores">Revisión complementaria de navegadores</h2>${extra}
<h2 id="capturas">Capturas de Cypress: aplicación y runner</h2><p>Capturas originales tomadas durante las pruebas. Las imágenes móviles mantienen su ancho y proporción.</p>${screenshots.join("")}
</body></html>`,
);
if (!ok) process.exitCode = 1;
