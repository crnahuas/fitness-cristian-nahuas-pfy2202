import Icon from "./Icon.jsx";

export default function Routine({
  exercises,
  completedNames,
  onChange,
  disabled = false,
}) {
  return (
    <section aria-labelledby="exercises-title" className="routine-section">
      <span className="eyebrow">ORDEN DE LOS EJERCICIOS</span>
      <h2 id="exercises-title">Tu rutina</h2>
      <p className="muted">
        Realiza todas las series de un ejercicio antes de pasar al siguiente. El
        descanso indicado es entre series.
      </p>
      <ol className="routine-exercises">
        {exercises.map((exercise, index) => {
          const checked = completedNames?.includes(exercise.name) || false;
          return (
            <li
              key={exercise.name}
              data-testid="routine-exercise"
              className={checked ? "exercise-done" : ""}
            >
              <div className="exercise-heading">
                <span className="exercise-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{exercise.name}</h3>
                {checked && <Icon name="check" />}
              </div>
              <dl className="exercise-prescription">
                <div>
                  <dt>Series</dt>
                  <dd>{exercise.sets}</dd>
                </div>
                <div>
                  <dt>
                    {exercise.repetitions.includes("segundos")
                      ? "Tiempo por serie"
                      : "Repeticiones por serie"}
                  </dt>
                  <dd>{exercise.repetitions}</dd>
                </div>
                <div>
                  <dt>Descanso entre series</dt>
                  <dd>{exercise.rest} s</dd>
                </div>
              </dl>
              {onChange && (
                <label className="exercise-check">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    aria-label={`Terminé ${exercise.name}`}
                    onChange={(event) =>
                      onChange(exercise.name, event.target.checked)
                    }
                  />
                  <span>
                    {checked
                      ? "Ejercicio terminado"
                      : "Marcar cuando termines todas las series"}
                  </span>
                </label>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
