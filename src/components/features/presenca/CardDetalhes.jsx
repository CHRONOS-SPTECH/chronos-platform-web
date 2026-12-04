import React, { useEffect } from "react";
import UserCircle from "lucide-react/icons/circle-user";
import X from "lucide-react/icons/x";
import Award from "lucide-react/icons/award";
import { formatarDataBr, formatarTelefone, formatarCPF } from "../../../utils/DateUtils";

function CardDetalhes({ aluno, isOpen, onClose }) {
  const dados = aluno || {};
  const percentual = Math.max(0, Math.min(100, Number(dados.percentual_presenca ?? 0)));

  useEffect(() => {
    if (!isOpen) return undefined;
    const fecharComEsc = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", fecharComEsc);
    return () => window.removeEventListener("keydown", fecharComEsc);
  }, [isOpen, onClose]);

  const campo = (rotulo, valor) => <div className="min-w-0"><dt className="text-xs font-medium text-slate-500">{rotulo}</dt><dd className="mt-1 break-words text-sm font-medium text-slate-800">{valor || "Não informado"}</dd></div>;

  return <>
    <button type="button" aria-label="Fechar detalhes" tabIndex={isOpen ? 0 : -1} className={`fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-[2px] transition-opacity duration-300 ${isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`} onClick={onClose} />
    <aside role="dialog" aria-modal="true" aria-labelledby="detalhes-aluno-titulo" aria-hidden={!isOpen} className={`fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col rounded-t-3xl border border-slate-200 bg-white shadow-2xl transition-transform duration-300 ease-out sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-[min(28rem,100vw)] sm:rounded-none sm:rounded-l-3xl ${isOpen ? "translate-y-0 sm:translate-x-0" : "translate-y-full sm:translate-y-0 sm:translate-x-full"}`}>
      <header className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
        <div><p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-700">Frequência</p><h2 id="detalhes-aluno-titulo" className="mt-1 text-lg font-bold text-slate-900">Detalhes do aluno</h2></div>
        <button type="button" onClick={onClose} className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500" aria-label="Fechar detalhes"><X size={20}/></button>
      </header>
      <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
        <section className="flex items-center gap-4 rounded-2xl bg-emerald-50/70 p-4">
          {dados.url_foto_perfil ? <img src={dados.url_foto_perfil} alt="" className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-2 ring-white"/> : <UserCircle size={64} className="shrink-0 rounded-2xl bg-white text-emerald-600"/>}
          <div className="min-w-0"><h3 className="break-words text-base font-bold text-slate-900">{dados.nome || "Aluno"}</h3><p className="mt-1 text-sm text-slate-600">{dados.vinculo?.nome_vinculo || "Sem vínculo"}</p>{dados.bolsista && <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800"><Award size={13}/> Bolsista</span>}</div>
        </section>

        <section className="mt-5 rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-semibold text-slate-800">Frequência geral</p><p className="mt-0.5 text-xs text-slate-500">Participação nas aulas</p></div><span className="text-2xl font-bold tabular-nums text-emerald-700">{percentual}%</span></div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{width:`${percentual}%`}}/></div>
        </section>

        <section className="mt-6"><h3 className="text-sm font-bold text-slate-900">Informações pessoais</h3><dl className="mt-3 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 p-4">{campo("E-mail", dados.email)}<div className="grid grid-cols-2 gap-4">{campo("Telefone", formatarTelefone(dados.telefone))}{campo("CPF", formatarCPF(dados.cpf))}</div><div className="grid grid-cols-2 gap-4">{campo("Gênero", dados.genero)}{campo("Nascimento", formatarDataBr(dados.data_nascimento))}</div></dl></section>

        <section className="mt-6"><h3 className="text-sm font-bold text-slate-900">Vínculo e datas</h3><dl className="mt-3 grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 p-4">{campo("Ingresso", formatarDataBr(dados.data_ingresso))}{campo("Membro desde", formatarDataBr(dados.data_membro))}{dados.data_saida && campo("Data de saída", formatarDataBr(dados.data_saida))}</dl></section>
      </div>
      <footer className="shrink-0 border-t border-slate-100 bg-white px-5 py-3 text-right sm:px-6"><button type="button" onClick={onClose} className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100 sm:w-auto">Fechar detalhes</button></footer>
    </aside>
  </>;
}

export default CardDetalhes;
