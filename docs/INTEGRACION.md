# Integración de servicios

La interfaz consulta servicios HTTP mediante `fetch`. MSW intercepta las peticiones tanto en el navegador como en Jest. Los componentes y las páginas no importan los datos de las rutinas; esos datos pertenecen a los handlers de los servicios simulados.

## Catálogo REST

`GET api/workouts` devuelve un arreglo de resúmenes:

```json
{
  "id": "fuerza-base",
  "title": "Fuerza desde cero",
  "duration": 30,
  "category": "Fuerza",
  "level": "Inicial"
}
```

`duration` está en minutos. Los identificadores y títulos son texto; la duración debe ser un entero positivo y la categoría debe ser Fuerza, Cardio o Movilidad. `services/api.js` valida estos campos antes de entregar la respuesta al catálogo. Una lista vacía se muestra como catálogo sin entrenamientos; una respuesta mal formada se trata como error.

La búsqueda y el filtro se aplican en memoria sobre el catálogo recibido. No generan nuevas peticiones. No existe una caché de consultas compartida: volver al catálogo solicita los datos nuevamente.

## Detalle GraphQL

`POST graphql` recibe una operación nombrada y variables:

```graphql
query WorkoutDetail($id: ID!) {
  workout(id: $id) {
    id
    title
    duration
    category
    level
    description
    equipment
    calories
    exercises {
      name
      sets
      repetitions
      rest
    }
  }
}
```

El handler de MSW ejecuta la consulta con `graphql` contra el esquema de `src/mocks/schema.js`. El esquema valida los campos y las variables; no se devuelve una respuesta fija al margen de lo solicitado. Un identificador inexistente devuelve `workout: null`. Un fallo de la operación devuelve `errors` y se presenta como error de servicio.

Los ejercicios incluyen nombre, series, repeticiones y descanso en segundos. `calories` indica las kilocalorías estimadas de la rutina completa. El cliente comprueba que los detalles y ejercicios tengan datos válidos antes de presentarlos.

## Carga, cancelación y reintento

`useResource` inicia cada solicitud con un `AbortController`. Al cambiar de entrenamiento o desmontar la vista, cancela la petición anterior. Además, comprueba la señal antes de actualizar el estado para que una respuesta tardía no reemplace los datos actuales.

Mientras llega la respuesta, la vista muestra un estado de carga. Ante un fallo HTTP, de red, JSON, GraphQL o validación, presenta una alerta y el botón **Reintentar**. El reintento vuelve a consultar el servicio. El error de arranque de MSW ofrece una recarga completa de la página.

## Escenarios en desarrollo

Los escenarios se leen desde la consulta de la URL, antes del fragmento `#`:

| URL local                                                      | Resultado                                 |
| -------------------------------------------------------------- | ----------------------------------------- |
| `http://127.0.0.1:5178/?rest=error`                            | Error HTTP 500 del catálogo.              |
| `http://127.0.0.1:5178/?rest=slow`                             | Respuesta del catálogo después de 900 ms. |
| `http://127.0.0.1:5178/?rest=empty`                            | Catálogo vacío.                           |
| `http://127.0.0.1:5178/?gql=error#/entrenamientos/fuerza-base` | Error de la operación GraphQL.            |

En los escenarios de error, **Reintentar** consulta sin la simulación para comprobar la recuperación. La compilación de producción ignora los parámetros de simulación en las páginas y los handlers. MSW permanece activo en producción para que los servicios simulados funcionen en alojamiento estático.

## Plan local

El registro y seguimiento de sesiones se realiza en el navegador con `PlanContext` y `localStorage`; no utiliza solicitudes de escritura al backend. Cada sesión tiene un UUID, identificador de entrenamiento, título, duración, nombre personal, fecha, estado pendiente o completado y nombres de los ejercicios terminados.

Se guarda en la clave `pulso-plan-v1`. Las fechas se almacenan como `AAAA-MM-DD`, sin hora. Los nombres se recortan al guardar. Una rutina no se puede agregar dos veces en la misma fecha. El progreso se calcula desde las sesiones actuales y suma la duración solo de las completadas.

La carga inicial valida el formato del plan y la unicidad de sus identificadores. Si no puede leerlo o guardarlo, se informa mediante una alerta y se permite continuar en memoria.

Desde `#/mi-plan/:sessionId` se consulta por GraphQL la rutina asociada a la sesión. El detalle del ejercicio no se copia al almacenamiento: se obtiene del servicio al abrir la sesión. El avance se guarda por identificador de sesión, por lo que dos fechas del mismo entrenamiento mantienen sus marcas separadas.

El botón para completar la sesión se habilita cuando todos los ejercicios de la respuesta actual están marcados. Una sesión completada permite consultar los ejercicios sin modificar las marcas. La corrección de la finalización se realiza dentro de la sesión, con los detalles GraphQL disponibles: al marcarla pendiente se conservan los ejercicios terminados, también cuando el plan anterior no guardaba sus nombres. El cambio de estado y las correcciones posteriores se persisten. Para repetir una rutina se agenda otra sesión y se conserva el registro anterior. El formato anterior del plan, sin marcas por ejercicio, sigue siendo válido. Una sesión inexistente o una rutina no disponible presenta una explicación y permite volver al plan.
