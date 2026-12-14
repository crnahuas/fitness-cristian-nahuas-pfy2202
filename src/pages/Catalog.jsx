import { useState } from "react";
import { getWorkouts } from "../services/api.js";
import { useResource } from "../hooks/useResource.js";
import RequestState from "../components/RequestState.jsx";
import WorkoutCard from "../components/WorkoutCard.jsx";
import Icon from "../components/Icon.jsx";

const load = (_id, signal, mode) => getWorkouts(signal, mode);
export function developmentScenario(key) {
  return import.meta.env.DEV
    ? new URLSearchParams(window.location.search).get(key)
    : null;
}
export default function Catalog() {
  const resource = useResource(load, null, developmentScenario("rest"));
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todas");
  const normalize = (text) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const filtered = (resource.data || []).filter(
    (item) =>
      (category === "Todas" || item.category === category) &&
      normalize(item.title).includes(normalize(search.trim())),
  );
  return (
    <>
      <section className="hero" aria-label="Planifica tus entrenamientos">
        <div className="hero-top">
          <span className="eyebrow">ENTRENAMIENTO / PLANIFICACIÓN</span>
          <span>FUERZA · CARDIO · MOVILIDAD</span>
        </div>
        <span className="hero-wordmark" aria-hidden="true">
          PULSO TRAINING
        </span>
        <div className="hero-bottom">
          <h1>
            ENTRENA
            <br />
            CON UN PLAN.
          </h1>
          <div className="hero-info">
            <p>
              Rutinas de fuerza, cardio y movilidad. Consulta los ejercicios y
              organiza tus sesiones.
            </p>
            <a
              className="button lime"
              href="#/"
              onClick={(event) => {
                event.preventDefault();
                document
                  .getElementById("catalogo")
                  .scrollIntoView({ behavior: "smooth" });
              }}
            >
              Ver entrenamientos <Icon name="arrow" />
            </a>
          </div>
        </div>
      </section>
      <div className="catalog-intro">
        <span className="eyebrow">TU PLAN DE ENTRENAMIENTO</span>
        <p>
          ELIGE LA RUTINA.
          <br />
          AGENDA LA SESIÓN.
          <br />
          <span>REGISTRA EL AVANCE.</span>
        </p>
      </div>
      <section
        id="catalogo"
        aria-labelledby="catalog-title"
        className="catalog"
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow">01 / CATÁLOGO</span>
            <h2 id="catalog-title">Entrenamientos</h2>
          </div>
          <p>
            Filtra por categoría o busca una rutina. En el detalle encontrarás
            los ejercicios, las series y los descansos.
          </p>
        </div>
        <div className="filters">
          <div
            className="category-filters"
            role="group"
            aria-label="Categoría del entrenamiento"
          >
            {["Todas", "Fuerza", "Cardio", "Movilidad"].map((item) => (
              <button
                key={item}
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <label className="search-label">
            <span className="sr-only">Buscar entrenamiento</span>
            <Icon name="search" className="search-icon" />
            <input
              type="search"
              placeholder="Buscar entrenamiento…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
        <RequestState resource={resource}>
          <p className="result-count" role="status">
            {filtered.length} entrenamientos disponibles
          </p>
          {filtered.length ? (
            <div className="workout-grid">
              {filtered.map((workout, index) => (
                <WorkoutCard key={workout.id} workout={workout} index={index} />
              ))}
            </div>
          ) : (
            <div className="state">
              <h3>
                {resource.data?.length
                  ? "Sin coincidencias"
                  : "Aún no hay entrenamientos"}
              </h3>
              <p>
                {resource.data?.length
                  ? "Prueba con otro nombre o categoría."
                  : "Vuelve a consultar el catálogo más tarde."}
              </p>
              {resource.data?.length > 0 && (
                <button
                  className="button secondary"
                  onClick={() => {
                    setSearch("");
                    setCategory("Todas");
                  }}
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          )}
        </RequestState>
      </section>
    </>
  );
}
