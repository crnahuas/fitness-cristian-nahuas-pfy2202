import Icon from "./Icon.jsx";

export default function RequestState({ resource, children }) {
  if (resource.loading)
    return (
      <div className="state" role="status">
        <Icon name="loading" className="loader" />
        Cargando entrenamientos…
      </div>
    );
  if (resource.error)
    return (
      <div className="state" role="alert">
        <h2>No pudimos cargar la información</h2>
        <p>{resource.error}</p>
        <button className="button" onClick={resource.retry}>
          Reintentar
        </button>
      </div>
    );
  return children;
}
