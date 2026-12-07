export function mapAlunosComPresenca(listaAlunos = [], presencas = []) {
  const registros = presencas || [];
  return (listaAlunos || []).map((aluno) => {
    const registro = registros.find(
      (presenca) => Number(presenca.id_pessoa) === Number(aluno.id_pessoa),
    );
    return {
      ...aluno,
      presente: Boolean(registro?.compareceu),
      compareceu: Boolean(registro?.compareceu),
      justificativa: registro?.justificativa ?? "",
      percentual_presenca: aluno.percentual_presenca ?? 0,
    };
  });
}
