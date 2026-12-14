import { useEffect, useRef } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router";
import { PlanProvider, usePlan } from "./state/PlanContext.jsx";
import Catalog from "./pages/Catalog.jsx";
import Detail from "./pages/Detail.jsx";
import Plan from "./pages/Plan.jsx";
import Session from "./pages/Session.jsx";
import Icon from "./components/Icon.jsx";

function Shell() {
  const { sessions, warning } = usePlan();
  const { pathname } = useLocation();
  const main = useRef(null);
  useEffect(() => {
    document.title = `${pathname.startsWith("/mi-plan/") ? "Mi sesión" : pathname === "/mi-plan" ? "Mi plan" : "Entrenamientos"} · Pulso`;
    main.current.focus();
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <a
        className="skip-link"
        href="#contenido"
        onClick={(event) => {
          event.preventDefault();
          main.current.focus();
        }}
      >
        Saltar al contenido
      </a>
      <div className="utility-strip" aria-hidden="true">
        <span>
          FUERZA <Icon name="plus" /> CARDIO <Icon name="plus" /> MOVILIDAD
        </span>
        <span>ENTRENAMIENTOS Y PLANIFICACIÓN</span>
        <span>
          ELIGE <Icon name="arrow" /> AGENDA <Icon name="arrow" /> ENTRENA
        </span>
      </div>
      <header className="site-header">
        <Link to="/" className="brand" aria-label="Pulso, inicio">
          <span className="brand-icon">
            <Icon />
          </span>
          PULSO
        </Link>
        <nav aria-label="Navegación principal">
          <NavLink to="/" end>
            Entrenamientos
          </NavLink>
          <NavLink to="/mi-plan">
            Mi plan <span className="plan-count">{sessions.length}</span>
          </NavLink>
        </nav>
        <Link to="/mi-plan" className="header-plan">
          Abrir mi plan <Icon name="arrow" />
        </Link>
      </header>
      <main id="contenido" tabIndex={-1} ref={main}>
        {warning && (
          <p className="storage-warning" role="alert">
            {warning}
          </p>
        )}
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/entrenamientos/:id" element={<Detail />} />
          <Route path="/mi-plan" element={<Plan />} />
          <Route path="/mi-plan/:sessionId" element={<Session />} />
          <Route
            path="*"
            element={
              <div className="state page-state">
                <h1>Página no encontrada</h1>
                <p>Vuelve al catálogo para consultar los entrenamientos.</p>
                <Link className="button" to="/">
                  Volver al inicio
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="footer-top">
          <Link to="/" className="footer-brand">
            PULSO
          </Link>
          <div>
            <p>Entrenamientos y planificación.</p>
            <Link to="/mi-plan">
              Consultar mis sesiones <Icon name="arrow" />
            </Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>FUERZA / CARDIO / MOVILIDAD</span>
          <span>Tu plan se guarda en este navegador.</span>
        </div>
      </footer>
    </>
  );
}
export default function App() {
  return (
    <PlanProvider>
      <Shell />
    </PlanProvider>
  );
}
