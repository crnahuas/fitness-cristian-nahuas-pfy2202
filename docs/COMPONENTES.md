# Componentes de Pulso

`App` compone el proveedor del plan, la cabecera, las rutas, el contenido y el pie. La interfaz utiliza HTML semántico, controles con nombres accesibles y CSS adaptable a distintos tamaños de pantalla.

## Páginas

| Página          | Responsabilidad                                                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `Catalog`       | Consulta REST, búsqueda normalizada, filtros, conteo y estados vacíos.                                                                    |
| `Detail`        | Obtiene la rutina GraphQL según `id` y distingue un recurso inexistente de un error de servicio.                                          |
| `WorkoutDetail` | Compone la vista previa de ejercicios y el formulario para agendar una sesión.                                                            |
| `Plan`          | Agrupa sesiones en curso, pendientes y completadas; permite abrirlas, continuarlas o quitarlas y calcula el progreso general.             |
| `Session`       | Conserva el contexto de la sesión, consulta sus ejercicios, guarda el avance y registra o corrige la finalización conservando las marcas. |

Las rutas desconocidas presentan una página de recuperación con enlace al catálogo. Al navegar, `Shell` mueve el foco al contenido, actualiza el título de la pestaña y vuelve al inicio de la página.

## Componentes reutilizables

`WorkoutCard` recibe el resumen de una rutina y muestra título, categoría, nivel y duración, con enlaces al detalle. `RequestState` presenta carga, error y reintento. `Icon` utiliza SVG para acompañar controles e información sin duplicar sus nombres accesibles.

`Routine` presenta una lista ordenada con etiquetas separadas para series, repeticiones o tiempo y descanso. En la vista previa muestra las indicaciones; en una sesión agendada añade casillas para registrar los ejercicios terminados.

El formulario mantiene nombre, fecha, error y confirmación con `useState`. `PlanProvider` administra las sesiones y expone las operaciones de registro, avance por ejercicio, finalización, retorno a pendiente y eliminación a través de `usePlan`. Los cálculos del plan se derivan de las sesiones actuales, sin mantener copias independientes de los totales.

`useResource` coordina los estados de cada consulta y su cancelación. Los servicios HTTP y la validación se encuentran en `services/api.js`; los handlers, datos y esquema GraphQL están separados en `mocks/`. La validación y persistencia del plan se encuentran en `state/plan.js`.

## Estilos y accesibilidad

`src/styles/global.css` define la tipografía, paleta, distribución, estados y puntos de adaptación. La cantidad de columnas del catálogo se reduce de tres a dos y luego a una a medida que disminuye el ancho de pantalla. El detalle pasa de dos columnas a una para mantener legibles los ejercicios y el formulario.

La navegación usa enlaces; los cambios de estado, botones; los campos tienen etiquetas asociadas. El filtro indica su selección con `aria-pressed`, la carga y las confirmaciones con `role="status"`, y los errores con `role="alert"`. El plan expone su progreso mediante un elemento `progress` con etiqueta. El foco visible y el enlace **Saltar al contenido** permiten recorrer la aplicación con teclado.

Las fotografías de portada y entrenamientos se sirven localmente desde `public/images/`. Son recursos ilustrativos; los ejercicios, las duraciones y el equipamiento se obtienen de los servicios. [imagenes.json](imagenes.json) registra el autor, la fuente y la licencia de cada fotografía. Los iconos son vectores del proyecto.

Los títulos y la marca utilizan Archivo Black; los controles y textos, DM Sans. Ambas fuentes se sirven localmente y sus licencias están en `public/fonts/licenses/`. La paleta utiliza negro, blanco y amarillo ácido para distinguir acciones y estados. La preferencia de movimiento reducido desactiva animaciones y transiciones.
