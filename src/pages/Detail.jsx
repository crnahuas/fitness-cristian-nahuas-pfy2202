import { useState } from "react";
import { Link, useParams } from "react-router";
import { getWorkout } from "../services/api.js";
import { useResource } from "../hooks/useResource.js";
import { usePlan } from "../state/PlanContext.jsx";
import { developmentScenario } from "./Catalog.jsx";
import RequestState from "../components/RequestState.jsx";
import Icon from "../components/Icon.jsx";
import Routine from "../components/Routine.jsx";
import { dateLabel } from "../state/plan.js";

export default function Detail() {
  const { id } = useParams();
  const resource = useResource(getWorkout, id, developmentScenario("gql"));
  return (
    <div className="detail-page">
      <Link className="back-link" to="/">
        <Icon name="arrow" className="back-icon" /> Volver a entrenamientos
      </Link>
      <RequestState resource={resource}>
        {resource.data ? (
          <WorkoutDetail key={id} workout={resource.data} />
        ) : (
          <div className="state">
            <h1>Entrenamiento no encontrado</h1>
            <p>Elige otra sesión del catálogo.</p>
            <Link className="button" to="/">
              Explorar entrenamientos
            </Link>
          </div>
        )}
      </RequestState>
    </div>
  );
}
export function WorkoutDetail({ workout }) {
  const { add } = usePlan();
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  function submit(event) {
    event.preventDefault();
    const result = add(workout, name.trim() || workout.title, date);
    setError(result);
    setSaved(!result);
  }
  return (
    <>
      <section className="detail-banner">
        <div className="detail-copy">
          <span className="eyebrow">
            {workout.category} / {workout.level}
          </span>
          <h1>{workout.title}</h1>
          <p>{workout.description}</p>
          <div className="detail-stats">
            <span>
              <Icon name="clock" /> {workout.duration} min
            </span>
            <span>{workout.calories} kcal estimadas</span>
            <span>{workout.equipment}</span>
          </div>
        </div>
        <div
          className={`detail-photo art-${workout.category.toLowerCase()} workout-${workout.id}`}
          aria-hidden="true"
        >
          <span>{workout.category}</span>
        </div>
      </section>
      <ol
        className="planning-steps"
        aria-label="Cómo organizar tu entrenamiento"
      >
        <li>
          <span>01</span>Revisa los ejercicios
        </li>
        <li>
          <span>02</span>Elige una fecha
        </li>
        <li>
          <span>03</span>Abre la sesión en Mi plan
        </li>
      </ol>
      <div className="detail-layout">
        <div className="routine-preview">
          <Routine exercises={workout.exercises} />
          <p className="small muted">
            Las calorías son una estimación de la rutina completa, no una
            medición personal.
          </p>
        </div>
        <aside className="plan-form">
          <Icon name="plus" />
          <span className="eyebrow">PLANIFICACIÓN</span>
          <h2>Agenda tu sesión</h2>
          <p>
            Elige la fecha. Después encontrarás la sesión y sus ejercicios en Mi
            plan.
          </p>
          <form noValidate onSubmit={submit}>
            <label htmlFor="session-name">Nombre de la sesión</label>
            <input
              id="session-name"
              value={name}
              maxLength={60}
              placeholder="Ej. Mi entrenamiento de la mañana"
              onChange={(event) => {
                setName(event.target.value);
                setSaved(false);
              }}
              aria-describedby="session-name-help"
            />
            <p id="session-name-help" className="field-help">
              Opcional. Si lo dejas vacío, se usará «{workout.title}».
            </p>
            <label htmlFor="session-date">Fecha del entrenamiento</label>
            <input
              id="session-date"
              type="date"
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setSaved(false);
              }}
              aria-describedby={error ? "session-error" : undefined}
            />
            {error && (
              <p id="session-error" role="alert">
                {error}
              </p>
            )}
            <button className="button" type="submit">
              Agregar a mi plan <Icon name="plus" />
            </button>
          </form>
          {saved && (
            <div role="status" className="saved-message">
              <p>Sesión agregada a tu plan.</p>
              <p>{dateLabel(date)}</p>
              <Link to="/mi-plan">
                Ver mi plan <Icon name="arrow" />
              </Link>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
