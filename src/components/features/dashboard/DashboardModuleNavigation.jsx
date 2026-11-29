import { NavLink } from "react-router-dom";

const MODULOS = [
  { nome: "Panorama Acadêmico", rota: "/dashboard-academica" },
  { nome: "Engajamento das Atividades", rota: "/engajamento-atividades" },
];

function DashboardModuleNavigation() {
  return (
    <nav aria-labelledby="titulo-modulos">
      <h2 id="titulo-modulos" className="text-base font-bold text-slate-600">
        Módulos de Controle
      </h2>
      <div className="mt-3 inline-flex flex-wrap gap-2 rounded-lg bg-slate-200/60 p-1.5">
        {MODULOS.map((modulo) => (
          <NavLink
            key={modulo.rota}
            to={modulo.rota}
            end
            className={({ isActive }) =>
              `rounded-md px-3 py-1.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 ${
                isActive
                  ? "bg-green-700 font-bold text-white shadow-sm"
                  : "bg-slate-200 font-medium text-slate-700 hover:bg-slate-300"
              }`
            }
          >
            {modulo.nome}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export default DashboardModuleNavigation;
