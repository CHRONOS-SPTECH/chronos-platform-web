export function buildAlunoSearchParams({ page = 0, size = 20, sort = "nome,asc", busca = "" } = {}) {
  const params = { page, size, sort };
  const termo = String(busca ?? "").trim();
  if (termo) params.busca = termo;
  return params;
}
