# Pulso

Pulso permite explorar entrenamientos, consultar sus ejercicios y organizar un plan de sesiones. El catálogo se obtiene desde una API REST simulada; el detalle, desde una API GraphQL simulada. Ambas responden con Mock Service Worker (MSW), sin instalar un backend.

Aplicación publicada: [Abrir Pulso](https://crnahuas.github.io/fitness-cristian-nahuas-pfy2202/).

Repositorio: [fitness-cristian-nahuas-pfy2202](https://github.com/crnahuas/fitness-cristian-nahuas-pfy2202).

## Ejecutar

Requiere Node.js 24, npm y un navegador con soporte de Service Workers.

```bash
npm ci
npm start
```

Abre `http://127.0.0.1:5178/`. Para ejecutar las pruebas E2E instala también Chrome y el binario de Cypress:

```bash
npx cypress install
```

## Usar la aplicación

1. Explora las seis rutinas de fuerza, cardio y movilidad. Cada tarjeta muestra el título, la duración, la categoría y el nivel.
2. Filtra por categoría o busca un nombre. La búsqueda ignora tildes y mayúsculas. Si no hay coincidencias, **Limpiar filtros** recupera el catálogo.
3. Abre un entrenamiento para consultar ejercicios, series, repeticiones, descansos, equipamiento y calorías estimadas.
4. Selecciona una fecha y pulsa **Agregar a mi plan**. Puedes escribir un nombre personalizado; si lo dejas vacío se utiliza el de la rutina. El mismo entrenamiento solo se puede agendar una vez por fecha.
5. En **Mi plan**, pulsa **Ver rutina** en la sesión que vas a realizar. Se abre una vista con su nombre, fecha, equipamiento, duración y ejercicios; cada ejercicio separa series, repeticiones o tiempo por serie y descanso entre series.
6. Realiza los ejercicios en el orden indicado y marca cada uno cuando termines todas sus series. Puedes salir o recargar: el avance queda guardado. Las sesiones empezadas muestran **Continuar rutina** en el plan.
7. Cuando estén marcados todos los ejercicios, pulsa **Completar sesión** y vuelve a **Mi plan** para consultar el resultado. El resumen suma las sesiones completadas y sus duraciones.

En el plan puedes quitar una sesión. Si la completaste por error, abre **Ver rutina** y pulsa **Marcar pendiente**: conserva los ejercicios terminados y permite corregir sus marcas. Para repetir la rutina otro día, utiliza **agenda una nueva sesión** desde la sesión completada; el registro anterior se conserva.

El nombre personalizado admite hasta 60 caracteres. Se aceptan fechas válidas sin restringirlas al día actual. **Mi plan** muestra primero las sesiones **En curso**, después las **Pendientes** y al final las **Completadas**. En curso y pendientes se ordenan por fecha ascendente; el historial muestra las fechas más recientes primero. En una misma fecha se ordena por título del entrenamiento. Las calorías son estimaciones de cada rutina, no mediciones personales. En ejercicios por tiempo, la duración de cada serie se expresa en segundos.

El plan y el avance por ejercicio se conservan al recargar mediante `localStorage`. Los datos pertenecen a ese navegador y no se sincronizan entre dispositivos. Si el almacenamiento contiene datos inválidos o no permite guardar, se informa en pantalla y la aplicación permite trabajar en memoria durante la sesión.

Las fotografías y las fuentes se cargan desde el proyecto. Las fuentes de las imágenes y sus licencias están en [imagenes.json](docs/imagenes.json).

## Navegación y servicios

| Ruta después de `#`   | Contenido                                      |
| --------------------- | ---------------------------------------------- |
| `/`                   | Catálogo, búsqueda y filtros.                  |
| `/entrenamientos/:id` | Detalle de una rutina y registro de sesiones.  |
| `/mi-plan`            | Sesiones agendadas y seguimiento del progreso. |
| `/mi-plan/:sessionId` | Consulta y realización de una sesión agendada. |
| Otras rutas           | Página no encontrada con acceso al catálogo.   |

React Router utiliza `HashRouter` para admitir recargas y enlaces directos en alojamiento estático. La navegación actualiza el foco del contenido, el enlace activo y el título de la pestaña. Hay acceso directo al contenido mediante teclado.

`GET api/workouts` devuelve los resúmenes. `POST graphql` ejecuta la operación `WorkoutDetail` con el identificador seleccionado. La aplicación espera la activación de MSW antes de montar React y muestra estados de carga, error y reintento. [Integración](docs/INTEGRACION.md) explica los contratos y los escenarios de desarrollo; [Componentes](docs/COMPONENTES.md), la organización del estado y de la interfaz.

## Pruebas y evidencias

```bash
npm run evidencias
```

El comando ejecuta ESLint, Jest con React Testing Library y cobertura, y Cypress sobre desarrollo y producción. Genera [un informe HTML](evidencias/informe.html), resultados JSON, logs originales y capturas de la aplicación y del runner de Cypress. Los servidores de prueba se inician y se cierran automáticamente.

Jest incluye todos los archivos JS y JSX de `src/`, también el arranque y los servicios simulados. La configuración exige al menos 90% global en sentencias, funciones, líneas y ramas. Los casos comprueban interacciones, contratos de datos, fallos y recuperación; no dependen del orden de ejecución. Cypress recorre el catálogo, los detalles, el registro y seguimiento de sesiones, errores, estados vacíos y la vista móvil.

La revisión complementaria en Chromium, Firefox y WebKit se ejecuta así:

```bash
npx playwright install chromium firefox webkit
npm run test:navegadores
```

Incluye escritorio, tablet, móvil y alojamiento en un subdirectorio. Cada captura incorpora el motor y la vista en su nombre. [Pruebas](docs/PRUEBAS.md) explica escenarios, resultados esperados y cómo mantenerlos; [Evidencias](evidencias/README.md) describe los archivos generados.

## Comandos

| Comando                           | Uso                                                             |
| --------------------------------- | --------------------------------------------------------------- |
| `npm start` / `npm run dev`       | Desarrollo en el puerto 5178.                                   |
| `npm run build`                   | Compila la aplicación en `dist/`.                               |
| `npm run preview`                 | Sirve la compilación en el puerto 4188.                         |
| `npm test`                        | Ejecuta Jest y RTL.                                             |
| `npm run test:coverage`           | Ejecuta Jest y verifica los mínimos de cobertura.               |
| `npm run test:watch`              | Ejecuta Jest durante la edición.                                |
| `npm run lint`                    | Analiza código y pruebas con ESLint, sin advertencias.          |
| `npm run lint:fix`                | Aplica correcciones automáticas disponibles.                    |
| `npm run test:e2e`                | Compila y ejecuta Cypress en Chrome con servidores automáticos. |
| `npm run cypress:open`            | Abre el runner interactivo; requiere `npm start` activo.        |
| `npm run cypress:open:production` | Abre el caso de producción; requiere `npm run preview` activo.  |
| `npm run evidencias`              | Genera el informe de ESLint, Jest y Cypress.                    |
| `npm run test:navegadores`        | Revisión complementaria con Playwright.                         |

`CYPRESS_BROWSER=electron npm run test:e2e` permite usar Electron en lugar de Chrome. Las dependencias se fijan en `package-lock.json`. Los ajustes de `.vscode/` recomiendan la extensión ESLint y habilitan sus correcciones al guardar dentro del proyecto.

[Despliegue](docs/DESPLIEGUE.md) describe cómo servir la compilación y la persistencia del plan.
