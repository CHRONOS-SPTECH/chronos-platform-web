import React, { useState } from "react";
import Search from "lucide-react/icons/search";
import Layers from "lucide-react/icons/layers";
import Trash2 from "lucide-react/icons/trash-2";
import Plus from "lucide-react/icons/plus";

import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";
import ModalCargaLetiva from "../../components/features/aulas/modalAulas";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import useGestaoAulas from "../../hooks/useGestaoAulas";
import AulaDialog from "../../components/features/cronograma/AulaDialog";

export default function GestaoAulasView() {
  const {
    turmas,
    professores,
    temas,
    termoBusca,
    setTermoBusca,
    idTurmaSelecionada,
    setIdTurmaSelecionada,
    anoSelecionado,
    setAnoSelecionado,
    arquivoSelecionado,
    aoSelecionarArquivo,
    limparArquivoSelecionado,
    processarEnvioExcel,
    cadastrarTema,
    fecharModalImportacao,
    relatorioImportacao,
    carregandoImportacao,
    carregandoDados,
    aulasFiltradas,
    pagina,
    setPagina,
    tamanhoPagina,
    definirTamanhoPagina,
    paginacao,
    confirmacaoAberta,
    setConfirmacaoAberta,
    abrirConfirmacaoExclusao,
    confirmarExclusao,
    salvarEdicao,
  } = useGestaoAulas();

  const [modalAberto, setModalAberto] = useState(false);
  const [aulaSelecionada, setAulaSelecionada] = useState(null);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [formTemaAberto, setFormTemaAberto] = useState(false);
  const [novoTema, setNovoTema] = useState("");

  const abrirModalImportacao = () => setModalAberto(true);

  const fecharModalLimpo = () => {
    setModalAberto(false);
    fecharModalImportacao();
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans antialiased text-slate-600 overflow-hidden">
      <Sidebar />

      {/* h-screen e overflow-hidden aqui garantem que o layout principal nunca role a janela do navegador */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header titulo="Matriz Geral de Aulas" icone={Layers} />

        <main className="flex-1 flex flex-col p-8 overflow-hidden">
          <div className="flex justify-between items-center mb-6 shrink-0">
            <div>
              <h2 className="text-sm font-black text-slate-500 uppercase tracking-wider">
                Quadro Geral de Aulas
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFormTemaAberto((aberto) => !aberto)}
                className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-2xl shadow-sm transition-colors flex items-center gap-2 border border-slate-200 cursor-pointer"
              >
                <Plus size={15} />
                <span className="uppercase tracking-wider text-[11px]">Novo tema</span>
              </button>
              <button
                onClick={abrirModalImportacao}
                className="px-5 py-2.5 bg-[#1E7A3C] hover:bg-[#165a2d] text-white text-xs font-bold rounded-2xl shadow-sm transition-colors flex items-center gap-2 border-0 cursor-pointer"
              >
                <span className="uppercase tracking-wider text-[11px]">Importar Carga de Aulas</span>
              </button>
            </div>
          </div>

          {formTemaAberto && (
            <form
              className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4"
              onSubmit={async (evento) => {
                evento.preventDefault();
                if (await cadastrarTema(novoTema)) {
                  setNovoTema("");
                  setFormTemaAberto(false);
                }
              }}
            >
              <label className="flex min-w-64 flex-1 flex-col gap-1.5 text-xs font-bold text-slate-600">
                Nome do tema
                <input
                  autoFocus
                  maxLength={160}
                  value={novoTema}
                  onChange={(evento) => setNovoTema(evento.target.value)}
                  placeholder="Ex.: Introdução à Filosofia"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-emerald-500"
                />
              </label>
              <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800">Cadastrar tema</button>
              <button type="button" onClick={() => setFormTemaAberto(false)} className="rounded-lg px-3 py-2.5 text-xs font-semibold text-slate-500 hover:bg-white">Cancelar</button>
            </form>
          )}

          {/* Filtros */}
          <div className="flex items-center justify-between mb-4 bg-white p-4 border border-slate-100 rounded-xl shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative flex items-center bg-slate-50 rounded-lg border border-slate-200 px-3 transition-all focus-within:bg-white focus-within:border-slate-300">
                <Search size={14} className="text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Buscar tema ou professor..."
                  value={termoBusca}
                  onChange={(evento) => setTermoBusca(evento.target.value)}
                  className="text-xs py-2 border-0 bg-transparent text-slate-700 focus:outline-none pl-2 font-medium w-56"
                />
              </div>

              <div className="bg-slate-50 rounded-lg border border-slate-200 px-2">
                <select
                  value={idTurmaSelecionada}
                  onChange={(evento) =>
                    setIdTurmaSelecionada(evento.target.value)
                  }
                  className="text-xs py-2 border-0 bg-transparent text-slate-600 focus:outline-none font-bold cursor-pointer"
                >
                  <option value="">Todas as Turmas</option>
                  {turmas.map((turma) => (
                    <option
                      key={turma.id_turma}
                      value={turma.id_turma.toString()}
                    >
                      {turma.nome_turma}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-slate-50 rounded-lg border border-slate-200 px-2">
                <select
                  value={anoSelecionado}
                  onChange={(evento) => setAnoSelecionado(evento.target.value)}
                  className="text-xs py-2 border-0 bg-transparent text-slate-600 focus:outline-none font-bold cursor-pointer"
                >
                  <option value={String(new Date().getFullYear())}>
                    Ano: {new Date().getFullYear()}
                  </option>
                  <option value={String(new Date().getFullYear() - 1)}>
                    Ano: {new Date().getFullYear() - 1}
                  </option>
                  <option value={String(new Date().getFullYear() + 1)}>
                    Ano: {new Date().getFullYear() + 1}
                  </option>
                </select>
              </div>
            </div>

            <div className="text-[11px] font-bold text-slate-400">
              {aulasFiltradas.length} aulas cadastradas
            </div>
          </div>

          {/* TABELA PRINCIPAL DINÂMICA COM ALTURA MÁXIMA E SCROLL ISOLADO */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm flex-1 overflow-hidden flex flex-col">
            <div className="overflow-y-auto flex-1 custom-scroll max-h-[calc(100vh-280px)]">
              <table className="w-full border-collapse text-left text-xs">
                {/* Cabeçalho FIXO no topo via sticky */}
                <thead className="sticky top-0 z-10 border-b border-blue-200 bg-blue-100 text-blue-950 uppercase font-bold tracking-wider shadow-xs">
                  <tr>
                    <th className="px-6 py-4 text-[10px] bg-blue-100">
                      Nome / Tema
                    </th>
                    <th className="px-6 py-4 text-[10px] bg-blue-100">
                      Professor
                    </th>
                    <th className="px-6 py-4 text-[10px] bg-blue-100">
                      Vínculo Turma
                    </th>
                    <th className="px-6 py-4 text-[10px] bg-blue-100">
                      Data Distribuição
                    </th>
                    <th className="px-6 py-4 text-[10px] text-center bg-blue-100">
                      Status
                    </th>
                    <th className="px-6 py-4 text-[10px] text-center bg-blue-100">
                      Ações
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100/70 text-slate-500 font-medium">
                  {aulasFiltradas.length > 0 ? (
                    aulasFiltradas.map((item) => {
                      const estaAgendada = !!item.aula.data_aula;
                      return (
                        <tr
                          key={item.aula.id_aula}
                          className="odd:bg-white even:bg-blue-50/30 hover:bg-blue-50 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-800 text-sm">
                              {item.tema.titulo_tema}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-700 text-sm font-semibold">
                            {item.instrutor.nome}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-block bg-emerald-50 text-emerald-600 border border-emerald-100 font-extrabold px-3 py-1 rounded text-[10px] uppercase tracking-wide">
                              {item.turma?.nome_turma ||
                                `TURMA ${item.aula.id_turma}`}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {estaAgendada
                              ? item.aula.data_aula
                                  .split("T")[0]
                                  .split("-")
                                  .reverse()
                                  .join("/")
                              : "--/--/----"}
                          </td>
                          <td className="px-6 py-4 text-center whitespace-nowrap">
                            <span
                              className={`inline-block rounded-full px-2 py-1 text-[10px] font-bold ${item.chamadaFeita ? "bg-emerald-50 text-emerald-700" : estaAgendada ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-500"}`}
                            >
                              {item.chamadaFeita
                                ? "Presença feita"
                                : estaAgendada
                                  ? "Presença pendente"
                                  : "Não alocada"}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center whitespace-nowrap">
                            <button
                              onClick={() => {
                                setAulaSelecionada(item);
                                setModoEdicao(false);
                              }}
                              className="mr-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-50"
                            >
                              Detalhes
                            </button>
                            <button
                              onClick={() => {
                                setAulaSelecionada(item);
                                setModoEdicao(true);
                              }}
                              className="mr-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[10px] font-bold text-blue-800 transition-colors hover:bg-blue-100"
                            >
                              Editar
                            </button>
                            <button
                              onClick={() =>
                                abrirConfirmacaoExclusao(item.aula.id_aula)
                              }
                              className="w-7 h-7 inline-flex items-center justify-center text-slate-400 hover:text-red-500 border border-slate-200 hover:border-red-200 bg-white rounded-full cursor-pointer transition-colors"
                            >
                              <Trash2 size={12} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-6 py-12 text-center text-slate-400 bg-white"
                      >
                        Nenhuma aula encontrada para os parâmetros selecionados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <div className="flex shrink-0 items-center justify-between border-t border-slate-100 bg-white px-4 py-3 text-xs text-slate-500">
            <span>{paginacao.totalElements} aulas cadastradas</span>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2">Por página
                <select value={tamanhoPagina} onChange={(evento) => definirTamanhoPagina(Number(evento.target.value))} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5">
                  {[10, 20, 50].map((tamanho) => <option key={tamanho} value={tamanho}>{tamanho}</option>)}
                </select>
              </label>
              <button type="button" disabled={pagina === 0 || carregandoDados} onClick={() => setPagina(pagina - 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Anterior</button>
              <span>Página {(paginacao.number ?? pagina) + 1} de {Math.max(1, paginacao.totalPages)}</span>
              <button type="button" disabled={paginacao.last || carregandoDados} onClick={() => setPagina(pagina + 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Próxima</button>
            </div>
          </div>
        </main>
      </div>

      {/* Modal Componentizado */}
      <ModalCargaLetiva
        isOpen={modalAberto}
        onClose={fecharModalLimpo}
        arquivo={arquivoSelecionado}
        onSelecionarArquivo={aoSelecionarArquivo}
        onLimparArquivo={limparArquivoSelecionado}
        onConfirmar={processarEnvioExcel}
        carregando={carregandoImportacao}
        relatorio={relatorioImportacao}
      />
      <ConfirmDialog
        aberto={confirmacaoAberta}
        titulo="Confirmar Exclusão"
        mensagem="Deseja deletar esta aula da matriz permanentemente?"
        onConfirm={confirmarExclusao}
        onCancel={() => setConfirmacaoAberta(false)}
        variant="danger"
        confirmText="Excluir aula"
      />
      <AulaDialog
        item={aulaSelecionada}
        editando={modoEdicao}
        onClose={() => {
          setAulaSelecionada(null);
          setModoEdicao(false);
        }}
        onEditar={() => setModoEdicao(true)}
        onSalvar={async (id, dados) => {
          const salvo = await salvarEdicao(id, dados);
          if (salvo) {
            setAulaSelecionada(null);
            setModoEdicao(false);
          }
        }}
        turmas={turmas}
        professores={professores}
        temas={temas}
      />
    </div>
  );
}
