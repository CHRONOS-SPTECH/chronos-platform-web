import { getEventoDraft } from "./eventoDraftStorage";

export const INITIAL_FORM = {
  titulo: "",
  id_categoria: "",
  id_secretaria: "",
  data_evento: "",
  hora_inicio_evento: "",
  hora_fim_evento: "",
  descricao: "",
  local: "",
  status: "PENDENTE",
  id_turmas: [],
  incluir_publico_externo: false,
};

const getValue = (data, ...keys) =>
  keys.map((key) => data?.[key]).find((value) => value !== undefined && value !== null) ?? "";

const getDefinedValue = (data, ...keys) =>
  keys.map((key) => data?.[key]).find((value) => value !== undefined && value !== null);

export const toList = (response, ...keys) => {
  if (Array.isArray(response)) return response;
  for (const key of ["content", "data", ...keys]) {
    const value = response?.[key];
    if (Array.isArray(value)) return value;
    if (value && typeof value === "object") {
      const nested = toList(value, ...keys);
      if (nested.length) return nested;
    }
  }
  return [];
};

export const isTurmaAtiva = (turma) => {
  const status = String(turma?.status_turma ?? turma?.statusTurma ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "");
  return ["NAOINICIADA", "EMANDAMENTO"].includes(status);
};

export const getListId = (item, primary, fallback) =>
  item?.[primary] ?? item?.[fallback] ?? item?.id;

export const getListName = (item, ...keys) =>
  keys.map((key) => item?.[key]).find(Boolean) || "Sem nome";

export function toFormData(evento) {
  const draft = getEventoDraft(evento?.id_evento ?? evento?.idEvento ?? evento?.id);
  const turmaIds = evento?.id_turmas ?? evento?.idTurmas;
  const turmas = Array.isArray(turmaIds)
    ? turmaIds
    : toList(evento, "turmas", "turma_eventos", "turmaEventos");

  return {
    titulo: getValue(evento, "titulo"),
    id_categoria: getValue(evento, "id_categoria", "idCategoria"),
    id_secretaria: getValue(evento, "id_secretaria", "idSecretaria"),
    data_evento: getValue(evento, "data_evento", "dataEvento"),
    hora_inicio_evento: String(getValue(evento, "hora_inicio_evento", "horaInicioEvento")).slice(0, 5),
    hora_fim_evento: String(getValue(evento, "hora_fim_evento", "horaFimEvento")).slice(0, 5),
    descricao: getDefinedValue(evento, "descricao", "description") ?? getValue(draft, "descricao"),
    local: getDefinedValue(evento, "local", "local_evento", "localEvento") ?? getValue(draft, "local"),
    id_turmas: turmas
      .map((turma) => typeof turma === "object" && turma !== null
        ? getListId(turma, "id_turma", "idTurma")
        : turma)
      .map(Number)
      .filter(Number.isFinite),
    incluir_publico_externo: getValue(evento, "incluir_publico_externo", "incluirPublicoExterno") === true,
    status: getDefinedValue(evento, "status", "status_evento", "statusEvento") ?? (getValue(draft, "status") || "PENDENTE"),
  };
}
