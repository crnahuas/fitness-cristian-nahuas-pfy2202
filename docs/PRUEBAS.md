# Pruebas de Pulso

Las pruebas se organizan en tres niveles: Jest y React Testing Library para componentes y servicios, Cypress para recorridos completos y Playwright para una revisión complementaria de motores y tamaños de pantalla. Las peticiones REST y GraphQL responden mediante MSW; no requieren cuentas, claves ni un backend externo.

## Ejecutar

```bash
npm ci
npx cypress install
npm run evidencias
```

La verificación principal ejecuta ESLint, Jest con cobertura y Cypress. Cypress compila la aplicación, inicia Vite en 5178 y la vista previa en 4188, espera sus respuestas y cierra los servidores al finalizar. Los dos puertos deben estar disponibles. Un fallo de compilación o una prueba Cypress fallida, omitida o pendiente hace fallar el proceso. No se usan reintentos automáticos para ocultar errores.

Para utilizar el runner interactivo, abre dos terminales: ejecuta `npm start` en una y `npm run cypress:open` en la otra. Selecciona `recorridos.cy.js`. Para el caso de producción, utiliza `npm run build`, `npm run preview` y, en otra terminal, `npm run cypress:open:production`.

## Jest y React Testing Library

| Suite              | Comportamientos que verifica                                                                                                                                                                             |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app.test.jsx`     | Catálogo REST, detalle GraphQL, búsqueda, filtros, navegación, foco, formulario, duplicados, seguimiento y recuperación del plan guardado.                                                               |
| `services.test.js` | Contratos REST y GraphQL, variables, esquema, campos inválidos, JSON, fallos HTTP y de red, y cancelación.                                                                                               |
| `errors.test.jsx`  | Carga, catálogo vacío, errores visibles, reintento, restricciones de simulación y respuestas tardías.                                                                                                    |
| `plan.test.jsx`    | Fechas, nombres, prioridad de grupos, orden dentro de cada grupo, persistencia, formato inválido y fallos de almacenamiento.                                                                             |
| `startup.test.jsx` | Espera de MSW antes de montar React, error de arranque y registro de handlers.                                                                                                                           |
| `session.test.jsx` | Consulta de una sesión, indicaciones por ejercicio, avance persistido, finalización, compatibilidad del plan anterior, corrección sin perder marcas, repetición en otra fecha y recuperación de errores. |

Las interacciones usan `userEvent`, roles y etiquetas visibles. Las aserciones comprueban resultados observables como el contenido del detalle, las sesiones guardadas o los minutos completados. `findByRole`, `waitFor` y promesas controladas esperan la respuesta de los servicios sin pausas fijas en las pruebas.

`tests/setup.js` inicia MSW en Node, limpia el DOM, restaura los handlers, borra el almacenamiento y devuelve la URL a su estado inicial entre casos. Una solicitud sin handler hace fallar el caso incluso si el componente captura su error. Cada caso comienza con almacenamiento limpio. Los escenarios de persistencia cargan sus propias sesiones iniciales antes del montaje. Los tests del arranque aíslan el montaje de React y el registro del Service Worker; los flujos de la aplicación realizan las llamadas HTTP con MSW y ejecutan el esquema GraphQL.

`collectCoverageFrom` incluye todos los archivos JS y JSX de `src/`, también los que no se ejecutaron, el arranque y los mocks. No se excluyen carpetas de la aplicación para aumentar el porcentaje. Jest exige un mínimo global de 90% en sentencias, funciones, líneas y ramas. La función del botón de recarga del error de arranque queda como pendiente de cobertura unitaria; se comprueba que el botón aparezca habilitado. Los porcentajes reales de cada ejecución se consultan en el informe.

`coverage/index.html` muestra la cobertura por archivo. `coverage-summary.json`, `coverage-final.json` y `lcov.info` conservan los datos de la medición. El alcance de esta cobertura corresponde a Jest; Cypress informa sus recorridos por separado.

## Recorridos Cypress

| Caso                   | Acción y resultado esperado                                                                                                                                                                                                                    |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01. Catálogo y detalle | Cargar seis entrenamientos, comprobar título, duración y categoría, abrir Fuerza desde cero y verificar ejercicios, repeticiones y 180 kcal.                                                                                                   |
| 02. Búsqueda y filtros | Filtrar Cardio, buscar «energia» sin tilde, provocar cero coincidencias y recuperar el catálogo al limpiar.                                                                                                                                    |
| 03. Registro           | Validar la fecha obligatoria, agendar Mi sesión de fuerza para el 14 de diciembre de 2026 y verla pendiente en el plan.                                                                                                                        |
| 04. Seguimiento        | Abrir la rutina agendada, marcar un ejercicio, recargar conservando el avance, terminar los ejercicios y registrar la sesión; comprobar 30 minutos, corregir la finalización conservando las marcas, editar un ejercicio, recargar y quitarla. |
| 05. Error REST         | Mostrar HTTP 500 del catálogo y recuperar los seis entrenamientos mediante Reintentar.                                                                                                                                                         |
| 06. Error GraphQL      | Mostrar el error del detalle y recuperar la rutina mediante Reintentar.                                                                                                                                                                        |
| 07. Estados y rutas    | Distinguir carga, catálogo vacío, entrenamiento inexistente y ruta desconocida; recuperar el catálogo y el foco.                                                                                                                               |
| 08. Móvil              | Recorrer catálogo, detalle, agenda y realización de la rutina en 390 × 844 px; completar una sesión y comprobar ausencia de desbordamiento horizontal.                                                                                         |
| 09. Producción         | Ignorar simulaciones, consultar servicios mock, agendar, recargar conservando el plan y completar una sesión sobre la compilación.                                                                                                             |
| 10. Prioridad del plan | Agendar tres rutinas desde la interfaz y comprobar que las sesiones en curso aparezcan antes de las pendientes y del historial, aunque la completada tenga una fecha anterior. |

`cypress.config.js` habilita el aislamiento entre casos y define los tiempos máximos. Los selectores usan roles accesibles y atributos `data-testid` estables para listas. Las aserciones `should` esperan el estado correspondiente. Los tests no dependen de clases de estilo ni de resultados de un caso anterior.

El Service Worker real de MSW responde en el navegador. Cypress no reemplaza esas respuestas con `cy.intercept`; los recorridos también ejercitan los clientes HTTP y los contratos del proyecto.

## Evidencias y revisión en navegador

El generador guarda el resultado original de cada comando, los JSON de Jest y Cypress, capturas completas de la aplicación y capturas del runner con sus comandos y aserciones. También captura los errores antes de recuperarlos. [El informe](../evidencias/informe.html) enlaza los originales y muestra la cobertura y el resultado de cada recorrido. Las capturas móviles mantienen su ancho y se pueden desplazar o abrir por separado.

La revisión complementaria se ejecuta así:

```bash
npx playwright install chromium firefox webkit
npm run test:navegadores
```

Playwright comprueba el recorrido de planificación, consulta y realización de la rutina, persistencia y ausencia de errores JavaScript, las vistas de escritorio, móvil y tablet, y los enlaces directos y recargas desde `/fitness-cristian-nahuas-pfy2202/`. Las capturas se guardan en `evidencias/capturas/` con motor y vista en el nombre. Los resultados originales quedan en `evidencias/playwright-resultados.json` y el informe interactivo en `playwright-report/`.

Las capturas permiten revisar legibilidad, espaciado, foco, distribución y ausencia de recortes. Las aserciones automatizadas no reemplazan esa inspección visual.

## Mantener las pruebas

Cuando cambie un comportamiento, actualiza los resultados esperados en la suite correspondiente. Para una nueva integración agrega su handler MSW y comprueba éxito, carga, error y recuperación. Si cambia un recorrido visible, actualiza también Cypress. Mantén los casos independientes y vuelve a generar las evidencias después de los cambios para que correspondan al código actual.

La configuración se apoya en la [documentación de Jest](https://jestjs.io/docs/configuration#coveragethreshold-object), las [prácticas de Cypress](https://docs.cypress.io/app/core-concepts/best-practices), la [integración de MSW en navegador](https://mswjs.io/guides/integrations/browser) y los [archivos de configuración de ESLint](https://eslint.org/docs/latest/use/configure/configuration-files).
