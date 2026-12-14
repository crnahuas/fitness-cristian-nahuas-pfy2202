import { Link } from "react-router";
import Icon from "./Icon.jsx";
export default function WorkoutCard({ workout, index }) {
  return (
    <article className="workout-card" data-testid="workout-card">
      <Link
        className={`card-art art-${workout.category.toLowerCase()} workout-${workout.id}`}
        to={`/entrenamientos/${workout.id}`}
        aria-label={`Ver ${workout.title}`}
      >
        <span className="art-number" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="level">{workout.level}</span>
      </Link>
      <div className="card-body">
        <span className="eyebrow">{workout.category}</span>
        <h3>
          <Link to={`/entrenamientos/${workout.id}`}>{workout.title}</Link>
        </h3>
        <div className="card-bottom">
          <span>
            <Icon name="clock" /> {workout.duration} min
          </span>
          <Link
            className="round-link"
            to={`/entrenamientos/${workout.id}`}
            aria-label={`Abrir ${workout.title}`}
          >
            <span>Ver rutina</span>
            <Icon name="arrow" />
          </Link>
        </div>
      </div>
    </article>
  );
}
