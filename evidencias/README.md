# Evidencias de Pulso

Abre [informe.html](informe.html) para consultar los resultados de ESLint, Jest y Cypress, la cobertura y las capturas de los recorridos. Los enlaces del informe permiten abrir los archivos originales.

| Archivo o carpeta            | Contenido                                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------------------------ |
| `resumen.json`               | Fecha de ejecución, estado de las verificaciones, cobertura y versiones del navegador de Cypress.      |
| `jest-resultados.json`       | Resultados originales de Jest y RTL, con casos, aserciones y tiempos.                                  |
| `jest-salida.txt`            | Salida de Jest y tabla de cobertura.                                                                   |
| `lint-salida.txt`            | Salida original del análisis ESLint.                                                                   |
| `cypress-salida.txt`         | Compilación y salida de los recorridos de desarrollo y producción.                                     |
| `cypress/resultados.json`    | Resultados originales de Cypress, navegador, versión, casos y capturas.                                |
| `cypress/servidores.txt`     | Salida de los servidores Vite utilizados durante las pruebas.                                          |
| `cypress/capturas/`          | Capturas completas de la aplicación y del runner de Cypress; también errores antes de la recuperación. |
| `capturas/`                  | Revisión visual complementaria; cada nombre identifica motor, tamaño y vista.                          |
| `playwright-resultados.json` | Resultados de Chromium, Firefox y WebKit.                                                              |

`npm run evidencias` genera la verificación principal y su informe. `npm run test:navegadores` genera la revisión complementaria y actualiza su sección en el informe, conservando la fecha de la verificación principal. La cobertura detallada se produce en `coverage/`; el reporte interactivo de Playwright, en `playwright-report/`.

Las capturas se toman después de las aserciones. Las de finalización y corrección de una sesión muestran el área visible con el resultado y las acciones disponibles; los recorridos también incluyen capturas completas de las páginas. No se modifican para representar resultados diferentes de los ejecutados. En el informe, las capturas móviles conservan su proporción y pueden abrirse en su tamaño original.

[Pruebas](../docs/PRUEBAS.md) describe las acciones, resultados esperados, aislamiento y límites de cada nivel de verificación.
