import { Suspense } from "react";
import { Navigate } from "react-router-dom";
import sessionService from "../services/sessionService";

function PageLoading() {
  return (
    <main
      className="flex min-h-screen items-center justify-center bg-slate-100 p-6"
      role="status"
      aria-live="polite"
    >
      <div className="flex max-w-sm flex-col items-center gap-4 rounded-2xl bg-white px-8 py-10 text-center shadow-lg">
        <span
          className="size-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-700"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold text-slate-800">Preparando sua tela</p>
          <p className="mt-1 text-sm text-slate-500">
            Isso pode levar alguns instantes na primeira visita.
          </p>
        </div>
      </div>
    </main>
  );
}

export function LazyRoutePage({ component: Component }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Component />
    </Suspense>
  );
}

export function PrivateRoute({ element, allowedProfiles }) {
  const token = sessionService.getToken();
  if (!token) return <Navigate to="/login" replace state={{ unauthorized: true }} />;
  if (allowedProfiles?.length) {
    const session = sessionService.getSession();
    const normalize = (value) => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const activeProfile = sessionService.getSelectedProfile();
    const availableProfiles = (session?.perfis || []).map((profile) => profile.nome_perfil);
    const authorized = [...availableProfiles, activeProfile].some((profile) =>
      allowedProfiles.some((allowed) => normalize(profile) === normalize(allowed)),
    );
    if (!authorized) return <Navigate to="/perfis" replace />;
  }
  return element;
}
