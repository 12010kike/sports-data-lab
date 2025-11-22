import { NavLink } from 'react-router-dom';

const navLinkBase =
  'px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150';
const navLinkInactive = 'text-slate-200 hover:bg-slate-800 hover:text-white';
const navLinkActive = 'bg-primary-600 text-white';

function Navbar() {
  return (
    <nav className="bg-slate-900 border-b border-slate-800">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-sm font-bold">
              SD
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold text-white">
                Sports Data Lab
              </span>
              <span className="text-xs text-slate-400">
                Fútbol, datos y predicciones
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `${navLinkBase} ${
                  isActive ? navLinkActive : navLinkInactive
                }`
              }
            >
              Inicio
            </NavLink>
            <NavLink
              to="/jugadores"
              className={({ isActive }) =>
                `${navLinkBase} ${
                  isActive ? navLinkActive : navLinkInactive
                }`
              }
            >
              Ranking de jugadores
            </NavLink>
            <NavLink
              to="/predicciones"
              className={({ isActive }) =>
                `${navLinkBase} ${
                  isActive ? navLinkActive : navLinkInactive
                }`
              }
            >
              Predicción de partidos
            </NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
