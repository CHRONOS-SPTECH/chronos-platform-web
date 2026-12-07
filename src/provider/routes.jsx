import { lazy } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import {
  loadHomeDiretor,
  loadHomeInstrutor,
  loadHomeSecretario,
  loadPerfils,
} from "./preloadPages";

import Login from "../pages/Login";
import { LazyRoutePage, PrivateRoute } from "./routeComponents";

const Perfils = lazy(loadPerfils);
const HomeInstrutor = lazy(loadHomeInstrutor);
const HomeSecretario = lazy(loadHomeSecretario);
const HomeDiretor = lazy(loadHomeDiretor);
const Presenca = lazy(() => import("../pages/instrutor/Presenca"));
const GestaoUsuarios = lazy(() => import("../pages/secretaria/GestaoUsuarios"));
const PerfisAcessos = lazy(() => import("../pages/secretaria/PerfisAcessos"));
const DashboardAcademica = lazy(
  () => import("../pages/instrutor/DashboardAcademica"),
);
const DashboardEngajamento = lazy(
  () => import("../pages/instrutor/DashboardEngajamento"),
);
const Eventos = lazy(() => import("../pages/secretaria/Eventos"));
const ChamadaEvento = lazy(() => import("../pages/secretaria/ChamadaEvento"));
const FormularioEvento = lazy(
  () => import("../pages/secretaria/FormularioEvento"),
);
const Turmas = lazy(() => import("../pages/secretaria/Turmas"));
const Alunos = lazy(() => import("../pages/secretaria/Alunos"));
const CronogramaAulas = lazy(
  () => import("../pages/secretaria/CronogramaAulas"),
);
const GestaoAulas = lazy(() => import("../pages/secretaria/GestaoAulas"));
const AgendaInstrutorView = lazy(() => import("../pages/instrutor/Agenda"));

export const routes = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/login" replace />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/instrutor",
    element: <PrivateRoute element={<LazyRoutePage component={HomeInstrutor} />} />,
  },
  {
    path: "/secretario",
    element: <PrivateRoute element={<LazyRoutePage component={HomeSecretario} />} />,
  },
  {
    path: "/administrador",
    element: <PrivateRoute element={<LazyRoutePage component={HomeDiretor} />} />,
  },
  {
    path: "/presenca/:idTurma/:idAula",
    element: <PrivateRoute element={<LazyRoutePage component={Presenca} />} />,
  },
  {
    path: "/perfis",
    element: <PrivateRoute element={<LazyRoutePage component={Perfils} />} />,
  },
  {
    path: "/turmas",
    element: <PrivateRoute element={<LazyRoutePage component={Turmas} />} />,
  },
  {
    path: "/alunos",
    element: <PrivateRoute element={<LazyRoutePage component={Alunos} />} />,
  },
  {
    path: "/agenda",
    element: <PrivateRoute element={<Navigate to="/minha-agenda" replace />} />,
  },
  {
    path: "/cronograma",
    element: <PrivateRoute element={<LazyRoutePage component={CronogramaAulas} />} />,
  },
  {
    path: "/eventos",
    element: <PrivateRoute element={<LazyRoutePage component={Eventos} />} />,
  },
  {
    path: "/eventos/novo",
    element: <PrivateRoute element={<LazyRoutePage component={FormularioEvento} />} />,
  },
  {
    path: "/eventos/editar/:id",
    element: <PrivateRoute element={<LazyRoutePage component={FormularioEvento} />} />,
  },
  {
    path: "/eventos/:id/chamada",
    element: <PrivateRoute element={<LazyRoutePage component={ChamadaEvento} />} />,
  },
  {
    path: "/usuarios",
    element: <PrivateRoute allowedProfiles={["Administrador"]} element={<LazyRoutePage component={GestaoUsuarios} />} />,
  },
  {
    path: "/perfis-acessos",
    element: <PrivateRoute allowedProfiles={["Administrador"]} element={<LazyRoutePage component={PerfisAcessos} />} />,
  },
  {
    path: "/dashboard-academica",
    element: <PrivateRoute element={<LazyRoutePage component={DashboardAcademica} />} />,
  },
  {
    path: "/engajamento-atividades",
    element: <PrivateRoute element={<LazyRoutePage component={DashboardEngajamento} />} />,
  },
  {
    path: "/gestao-aulas",
    element: <PrivateRoute element={<LazyRoutePage component={GestaoAulas} />} />,
  },
  {
    path: "/minha-agenda",
    element: <PrivateRoute element={<LazyRoutePage component={AgendaInstrutorView} />} />,
  },
  {
    path: "*",
    element: <Navigate to="/login" replace />,
  },
]);
