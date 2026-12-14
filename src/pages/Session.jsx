import { Link, useParams } from "react-router";
import { usePlan } from "../state/PlanContext.jsx";
import { dateLabel } from "../state/plan.js";
import { useResource } from "../hooks/useResource.js";
import { getWorkout } from "../services/api.js";
import { developmentScenario } from "./Catalog.jsx";
import RequestState from "../components/RequestState.jsx";
import Routine from "../components/Routine.jsx";
import Icon from "../components/Icon.jsx";

export default function Session() {
  const { sessionId } = useParams();
  const { sessions } = usePlan();
  const session = sessions.find((item) => item.id === sessionId);
  return (
    <div className="session-page">
      <Link className="back-link" to="/mi-plan">
        <Icon name="arrow" className="back-icon" />
        Volver a mi plan
      </Link>
      {session ? (
        <SessionContent key={session.id} session={session} />
      ) : (
        <div className="state">
          <h1>Sesión no encontrada</h1>
          <p>
            Esta sesión no está en el plan guardado de este navegador. Elige
            otra sesión o agrega una rutina.
          </p>
          <Link className="button" to="/mi-plan">
            Abrir mi plan
          </Link>
        </div>
      )}
    </div>
  );
}
function SessionContent({ session }) {
  const resource = useResource(
    getWorkout,
    session.workoutId,
    developmentScenario("gql"),
  );
  return (
    <RequestState resource={resource}>
      {resource.data ? (
        <SessionRoutine session={session} workout={resource.data} />
      ) : (
        <div className="state">
          <h1>Rutina no disponible</h1>
          <p>
            No se encontró el entrenamiento de esta sesión. Vuelve a tu plan
            para consultar otra rutina.
          </p>
        </div>
      )}
    </RequestState>
  );
}
function SessionRoutine({ session, workout }) {
  const { markExercise, complete, reopen } = usePlan();
  const names = workout.exercises.map((item) => item.name);
  const completed = session.done ? names : session.completedExercises || [];
  const count = names.filter((name) => completed.includes(name)).length;
  const ready = count === names.length;
  return (
    <>
      <header className="session-heading">
        <span className="eyebrow">
          {session.done
            ? "SESIÓN COMPLETADA"
            : session.completedExercises?.length
              ? "SESIÓN EN CURSO"
              : "SESIÓN PROGRAMADA"}{" "}
          / <time dateTime={session.date}>{dateLabel(session.date)}</time>
        </span>
        <h1>{session.name}</h1>
        {session.name !== workout.title && (
          <p className="session-routine-title">{workout.title}</p>
        )}
        <div className="session-facts">
          <span>
            <Icon name="clock" />
            {workout.duration} min
          </span>
          <span>{workout.calories} kcal estimadas</span>
          <span>{workout.category}</span>
        </div>
        <p className="session-equipment">
          <strong>Equipamiento:</strong> {workout.equipment}
        </p>
      </header>
      <div className="session-progress">
        <div>
          <strong>
            {count} de {names.length} ejercicios terminados
          </strong>
          <span>
            {session.done
              ? "Sesión registrada en tu plan"
              : "Tu avance se guarda en este navegador"}
          </span>
        </div>
        <progress
          max={names.length}
          value={count}
          aria-label="Avance de los ejercicios"
        />
      </div>
      <Routine
        exercises={workout.exercises}
        completedNames={completed}
        disabled={session.done}
        onChange={(name, checked) => markExercise(session.id, name, checked)}
      />
      <section
        className={`finish-session ${session.done ? "finish-session-done" : ""}`}
        aria-labelledby="finish-title"
      >
        <div>
          <h2 id="finish-title">
            {session.done ? "Sesión completada" : "Al terminar la rutina"}
          </h2>
          <p role={session.done ? "status" : undefined}>
            {session.done
              ? "La sesión ya figura como completada en tu plan."
              : ready
                ? "Terminaste todos los ejercicios. Ya puedes registrar la sesión."
                : "Marca los ejercicios que terminaste para registrar la sesión completa."}
          </p>
        </div>
        {session.done ? (
          <Link className="button" to="/mi-plan">
            Revisar mi plan
            <Icon name="arrow" />
          </Link>
        ) : (
          <button
            className="button"
            disabled={!ready}
            onClick={() => complete(session.id)}
          >
            Completar sesión
            <Icon name="check" />
          </button>
        )}
      </section>
      {session.done && (
        <section className="correct-session" aria-labelledby="correct-title">
          <div>
            <h2 id="correct-title">¿La completaste por error?</h2>
            <p id="correct-help">
              Marcarla pendiente conserva los ejercicios terminados y permite
              corregir sus marcas.
            </p>
            <p>
              Para repetir la rutina otro día,{" "}
              <Link to={`/entrenamientos/${workout.id}`}>
                agenda una nueva sesión
              </Link>{" "}
              y conserva este registro.
            </p>
          </div>
          <button
            className="button secondary"
            aria-describedby="correct-help"
            onClick={() => reopen(session.id, completed)}
          >
            Marcar pendiente
          </button>
        </section>
      )}
      <p className="small muted">
        Las calorías corresponden a una estimación de la rutina completa, no a
        una medición personal.
      </p>
    </>
  );
}
