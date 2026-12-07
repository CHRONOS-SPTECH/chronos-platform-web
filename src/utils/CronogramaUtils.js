const MS_DIA = 24 * 60 * 60 * 1000;

export function formatarDataLocal(data) {
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}-${String(data.getDate()).padStart(2, "0")}`;
}

export function parseDataLocal(valor) {
  if (!valor) return null;
  const [ano, mes, dia] = valor.split("T")[0].split("-").map(Number);
  return new Date(ano, mes - 1, dia);
}

export function obterInicioSemana(data) {
  const inicio = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  inicio.setDate(inicio.getDate() - ((inicio.getDay() + 6) % 7));
  return inicio;
}

export function calcularDatasDaSemana(data) {
  const inicio = obterInicioSemana(data);
  return Array.from({ length: 7 }, (_, indice) => {
    const dia = new Date(inicio);
    dia.setDate(inicio.getDate() + indice);
    return dia;
  });
}

export function calcularDatasDoMes(data) {
  const primeiroDia = new Date(data.getFullYear(), data.getMonth(), 1);
  const inicio = obterInicioSemana(primeiroDia);
  return Array.from({ length: 42 }, (_, indice) => {
    const dia = new Date(inicio);
    dia.setDate(inicio.getDate() + indice);
    return dia;
  });
}

export function adicionarDias(data, quantidade) {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate() + quantidade);
}

export function obterTextoSemanaDoMes(datasDaSemana) {
  if (!datasDaSemana?.length) return { semanaTexto: "", mesAnoTexto: "" };
  const inicio = datasDaSemana[0];
  const fim = datasDaSemana[datasDaSemana.length - 1];
  const hoje = new Date();
  const diaAtualNaSemana = datasDaSemana.find((dia) =>
    dia.getFullYear() === hoje.getFullYear() &&
    dia.getMonth() === hoje.getMonth() &&
    dia.getDate() === hoje.getDate()
  );
  const referencia = diaAtualNaSemana || inicio;
  const formatador = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });
  return {
    semanaTexto: `${inicio.toLocaleDateString("pt-BR")} – ${fim.toLocaleDateString("pt-BR")}`,
    mesAnoTexto: formatador.format(referencia),
  };
}

export function verificarConflitoProfessor(listaDeAulas, idInstrutor, data, hora, idAulaAtual) {
  const inicioAlvo = converterHoraParaMinutos(hora);
  if (inicioAlvo === null) return false;

  return listaDeAulas.some(({ aula }) => {
    if (!aula?.data_aula || !aula?.hora_inicio || !aula?.hora_fim) return false;
    const inicioAula = converterHoraParaMinutos(aula.hora_inicio);
    const fimAula = converterHoraParaMinutos(aula.hora_fim);
    if (inicioAula === null || fimAula === null) return false;

    return aula.data_aula.split("T")[0] === data &&
      intervalosSobrepoem(inicioAlvo, inicioAlvo + 120, inicioAula, fimAula) &&
      Number(aula.id_instrutor) === Number(idInstrutor) &&
      Number(aula.id_aula) !== Number(idAulaAtual);
  });
}

export function verificarConflitoTurma(listaDeAulas, idTurma, data, hora, idAulaAtual) {
  const inicioAlvo = converterHoraParaMinutos(hora);
  if (inicioAlvo === null) return [];

  return listaDeAulas.filter(({ aula }) => {
    if (!aula?.data_aula || !aula?.hora_inicio || !aula?.hora_fim) return false;
    const inicioAula = converterHoraParaMinutos(aula.hora_inicio);
    const fimAula = converterHoraParaMinutos(aula.hora_fim);
    if (inicioAula === null || fimAula === null) return false;

    return aula.data_aula.split("T")[0] === data &&
      intervalosSobrepoem(inicioAlvo, inicioAlvo + 120, inicioAula, fimAula) &&
      Number(aula.id_turma) === Number(idTurma) &&
      Number(aula.id_aula) !== Number(idAulaAtual);
  });
}

function converterHoraParaMinutos(valor) {
  const correspondencia = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(String(valor));
  if (!correspondencia) return null;
  const horas = Number(correspondencia[1]);
  const minutos = Number(correspondencia[2]);
  if (horas > 23 || minutos > 59) return null;
  return horas * 60 + minutos;
}

function intervalosSobrepoem(inicioA, fimA, inicioB, fimB) {
  return inicioA < fimB && fimA > inicioB;
}

export function obterSemanaAtualDoAno() {
  const hoje = new Date();
  return Math.ceil((hoje - new Date(hoje.getFullYear(), 0, 1)) / MS_DIA / 7) + 1;
}
