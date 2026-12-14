import { Link } from "react-router";
import { usePlan } from "../state/PlanContext.jsx";
import { dateLabel } from "../state/plan.js";
import Icon from "../components/Icon.jsx";

export default function Plan() {
  const { sessions, remove } = usePlan();
  const completed = sessions.filter((item) => item.done).length;
  const minutes = sessions
    .filter((item) => item.done)
    .reduce((sum, item) => sum + item.duration, 0);
  const byDate = (a, b) =>
    a.date.localeCompare(b.date) || a.title.localeCompare(b.title);
  const groups = [
    {
      id: "en-curso",
      title: "En curso",
      description: "Retoma una sesión desde los ejercicios que ya terminaste.",
      items: sessions
        .filter((item) => !item.done && item.completedExercises?.length)
        .sort(byDate),
    },
    {
      id: "pendientes",
      title: "Pendientes",
      description: "Tus sesiones por realizar, ordenadas por fecha.",
      items: sessions
        .filter((item) => !item.done && !item.completedExercises?.length)
        .sort(byDate),
    },
    {
      id: "completadas",
      title: "Completadas",
      description:
        "Las más recientes primero. Abre una rutina para revisar o corregir su finalización.",
      items: sessions
        .filter((item) => item.done)
        .sort(
          (a, b) =>
            b.date.localeCompare(a.date) || a.title.localeCompare(b.title),
        ),
    },
  ].filter((group) => group.items.length);
  return (
    <section className="plan-page">
      <div className="section-heading">
        <div>
          <span className="eyebrow">02 / SEGUIMIENTO</span>
          <h1>Mi plan</h1>
          <p className="muted">
            Abre una sesión para consultar sus ejercicios y realizar la rutina.
          </p>
        </div>
        <Link to="/" className="button secondary">
          Explorar entrenamientos <Icon name="arrow" />
        </Link>
      </div>
      <div className="progress-grid" aria-label="Progreso del plan">
        <div>
          <span>Sesiones planificadas</span>
          <strong>{sessions.length}</strong>
        </div>
        <div>
          <span>Completadas</span>
          <strong>
            {completed}
            <small> / {sessions.length}</small>
          </strong>
        </div>
        <div>
          <span>Minutos completados</span>
          <strong>
            {minutes}
            <small> min</small>
          </strong>
        </div>
      </div>
      <label className="progress-label" htmlFor="plan-progress">
        Progreso de tus sesiones: {completed} de {sessions.length}
      </label>
      <progress
        id="plan-progress"
        max={sessions.length || 1}
        value={completed}
      />
      {!sessions.length ? (
        <div className="state">
          <Icon name="pulse" />
          <h2>Aún no tienes sesiones</h2>
          <p>Elige una rutina y agrégala a tu plan con una fecha.</p>
          <Link className="button" to="/">
            Encontrar un entrenamiento
          </Link>
        </div>
      ) : (
        groups.map((group) => (
          <section
            className="plan-group"
            key={group.id}
            aria-labelledby={`group-${group.id}`}
          >
            <div className="plan-group-heading">
              <h2 id={`group-${group.id}`}>
                {group.title} <span>{group.items.length}</span>
              </h2>
              <p>{group.description}</p>
            </div>
            <ul className="session-list">
              {group.items.map((item) => (
                <li
                  key={item.id}
                  className={`session ${item.done ? "session-done" : ""}`}
                  data-testid="plan-session"
                >
                  <div className="session-status">
                    <Icon name={item.done ? "check" : "clock"} />
                  </div>
                  <div className="session-copy">
                    <span className="eyebrow">
                      {item.done
                        ? "COMPLETADA"
                        : item.completedExercises?.length
                          ? "EN CURSO"
                          : "PENDIENTE"}{" "}
                      · {dateLabel(item.date)}
                    </span>
                    <h3>{item.name}</h3>
                    <Link to={`/mi-plan/${item.id}`}>{item.title}</Link>
                    <p>{item.duration} min</p>
                    {!item.done && item.completedExercises?.length > 0 && (
                      <p>
                        Ejercicios terminados: {item.completedExercises.length}
                      </p>
                    )}
                  </div>
                  <div className="session-actions">
                    <Link
                      className="button"
                      to={`/mi-plan/${item.id}`}
                      aria-label={`${!item.done && item.completedExercises?.length ? "Continuar rutina" : "Ver rutina"}: ${item.name}`}
                    >
                      {!item.done && item.completedExercises?.length
                        ? "Continuar rutina"
                        : "Ver rutina"}
                      <Icon name="arrow" />
                    </Link>
                    <button
                      className="text-button"
                      aria-label={`Quitar: ${item.name}`}
                      onClick={() => remove(item.id)}
                    >
                      Quitar del plan
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
      <p className="small muted">
        Tu plan se guarda en este navegador. No se comparte entre dispositivos.
      </p>
    </section>
  );
}
