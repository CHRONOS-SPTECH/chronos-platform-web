import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import TabelaAlunos from "./TabelaAlunos";
import ModalConfirmacao from "./ModalConfirmacao";
import { useToast } from "../../feedback/ToastProvider";
import BookOpen from "lucide-react/icons/book-open";
import aulaService from "../../../services/aulaService";

function CardPresenca({
  alunos,
  dadosAula,
  onTogglePresenca,
  onAtualizarJustificativa,
  onSalvarChamada,
  carregando,
  pagina,
  paginacao,
  onMudarPagina,
}) {
  const navigate = useNavigate();
  const toast = useToast();
  const [modalAberto, setModalAberto] = useState(false);
  const chamadaJaFeita = Boolean(
    dadosAula?.chamadaFeita ?? dadosAula?.aula?.chamadaFeita,
  );

  const salvarChamada = async () => {
    try {
      await onSalvarChamada();
      setModalAberto(false);
      toast.success("Chamada enviada com sucesso!");
      setTimeout(() => navigate("/minha-agenda"), 2500);
    } catch (err) {
      console.error("Erro ao enviar chamada:", err);
      toast.error("Houve um erro ao enviar a chamada.");
    }
  };

  return (
    <section className="overflow-hidden h-auto animate-in fade-in duration-500">
      {/* Cabeçalho do Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-5 gap-3">
        <div className="flex items-center gap-2.5 text-slate-700">
          <BookOpen size={18} className="text-slate-400" />
          <h3 className="text-sm font-bold tracking-tight">
            Aula #{dadosAula?.aula?.id_aula || "N/A"}:{" "}
            <span className="text-slate-500 font-medium">
              {dadosAula?.tema?.titulo_tema || "Sem Título de Tema"}
            </span>
          </h3>
        </div>
        <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
          Lista de Frequência Diária
        </span>
      </div>

      {/* Tabela de Alunos */}
      <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
        <TabelaAlunos
          alunos={alunos}
          onTogglePresenca={onTogglePresenca}
          onAtualizarJustificativa={onAtualizarJustificativa}
          visualizarChamada={chamadaJaFeita}
        />
        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          <span>{paginacao?.totalElements ?? alunos.length} alunos</span>
          <div className="flex items-center gap-2">
            <button type="button" disabled={pagina === 0 || carregando} onClick={() => onMudarPagina(pagina - 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Anterior</button>
            <span>Página {(paginacao?.number ?? pagina) + 1} de {Math.max(1, paginacao?.totalPages ?? 1)}</span>
            <button type="button" disabled={paginacao?.last || carregando} onClick={() => onMudarPagina(pagina + 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Próxima</button>
          </div>
        </div>
      </div>

      {/* Botões de Ação */}
      {!chamadaJaFeita && (
        <div className="flex justify-end gap-3 mt-6">
          <button
            className="px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-500 bg-slate-100 hover:bg-slate-200 transition-colors"
            onClick={() => navigate("/minha-agenda")}
          >
            Voltar à agenda
          </button>
          <button
            className="px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-[#1E7A3C] hover:bg-[#165a2d] transition-colors shadow-md shadow-green-100/50 active:scale-[0.98]"
            onClick={() => setModalAberto(true)}
          >
            Salvar Chamada
          </button>
        </div>
      )}

      {/* Modal de Confirmação Final */}
      <ModalConfirmacao
        aberto={modalAberto}
        fecharModal={() => setModalAberto(false)}
        alunos={alunos}
        onTogglePresenca={onTogglePresenca}
        confirmarChamada={salvarChamada}
        carregando={carregando}
      />
    </section>
  );
}

export default CardPresenca;
