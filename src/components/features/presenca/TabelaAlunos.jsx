import React, { useState } from "react";
import UserCircle from "lucide-react/icons/circle-user";
import CardDetalhes from "./CardDetalhes";

function TabelaAlunos({ alunos, onTogglePresenca, onAtualizarJustificativa, visualizarChamada }) {
  const chamadaJaFeita = Boolean(visualizarChamada);
  const [alunoSelecionado, setAlunoSelecionado] = useState(null);
  const [justificativaAberta, setJustificativaAberta] = useState({});

  return (
    <div className="w-full">
      <div className="hidden max-h-[34rem] overflow-auto md:block">
        <table className="w-full border-separate border-spacing-0 text-left">
          <thead className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur">
            <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="w-14 border-b border-slate-200 px-5 py-3">Aluno</th>
              <th className="border-b border-slate-200 px-4 py-3">Nome e contato</th>
              <th className="w-40 border-b border-slate-200 px-4 py-3">Presença</th>
              <th className="w-44 border-b border-slate-200 px-4 py-3">Frequência</th>
              <th className="w-32 border-b border-slate-200 px-4 py-3 text-right">Detalhes</th>
            </tr>
          </thead>
          <tbody>
            {alunos.map((aluno, idx) => {
              const pct = Math.max(0, Math.min(100, Number(aluno.percentual_presenca ?? 0)));
              const ausente = !Boolean(aluno.presente);
              const chave = aluno.id_pessoa || idx;
              return (
                <tr key={chave} className="align-top transition-colors hover:bg-slate-50/70">
                  <td className="border-b border-slate-100 px-5 py-4">
                    <UserCircle size={38} className="rounded-full bg-emerald-50 text-emerald-600" />
                  </td>
                  <td className="border-b border-slate-100 px-4 py-4">
                    <p className="text-sm font-semibold text-slate-800">{aluno.nome}</p>
                    <p className="mt-0.5 break-all text-xs text-slate-500">{aluno.email || "E-mail não informado"}</p>
                    {ausente && onAtualizarJustificativa && (
                      <div className="mt-3 max-w-md">
                        {aluno.justificativa && !justificativaAberta[chave] && <p className="mb-1.5 text-xs leading-relaxed text-amber-800">Justificativa: {aluno.justificativa}</p>}
                        <button type="button" disabled={chamadaJaFeita} onClick={() => setJustificativaAberta((atual) => ({ ...atual, [chave]: !atual[chave] }))} className="text-xs font-semibold text-amber-700 transition hover:text-amber-900 disabled:cursor-not-allowed disabled:opacity-50">
                          {justificativaAberta[chave] ? "Fechar justificativa" : aluno.justificativa ? "Editar justificativa" : "+ Adicionar justificativa (opcional)"}
                        </button>
                        {justificativaAberta[chave] && <label className="mt-2 block text-xs font-medium text-slate-600">Justificativa (opcional)<textarea maxLength={500} value={aluno.justificativa || ""} disabled={chamadaJaFeita} placeholder="Conte o motivo da ausência" onChange={(event) => onAtualizarJustificativa(idx, event.target.value)} className="mt-1.5 block min-h-20 w-full resize-y rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 disabled:bg-slate-50"/><span className="mt-1 block text-right text-[11px] font-normal text-slate-400">{(aluno.justificativa || "").length}/500</span></label>}
                      </div>
                    )}
                  </td>
                  <td className="border-b border-slate-100 px-4 py-4">
                    <label className={`inline-flex items-center gap-2.5 ${chamadaJaFeita ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}>
                      <input type="checkbox" className="peer sr-only" checked={Boolean(aluno.presente)} onChange={() => onTogglePresenca(idx)} disabled={chamadaJaFeita} aria-label={`Marcar ${aluno.nome} como presente`} />
                      <span className="relative h-6 w-11 rounded-full bg-slate-200 transition peer-checked:bg-emerald-600 peer-focus-visible:ring-4 peer-focus-visible:ring-emerald-100 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5" />
                      <span className={`text-xs font-semibold ${aluno.presente ? "text-emerald-700" : "text-slate-500"}`}>{aluno.presente ? "Presente" : "Ausente"}</span>
                    </label>
                  </td>
                  <td className="border-b border-slate-100 px-4 py-4">
                    <div className="flex items-center gap-3"><span className="w-10 text-sm font-semibold tabular-nums text-slate-700">{pct}%</span><div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${pct >= 75 ? "bg-emerald-500" : "bg-amber-400"}`} style={{ width: `${pct}%` }} /></div></div>
                    <span className="mt-1 block text-[11px] text-slate-400">frequência geral</span>
                  </td>
                  <td className="border-b border-slate-100 px-4 py-4 text-right">
                    <button type="button" onClick={() => setAlunoSelecionado(aluno)} className="rounded-lg px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">Ver detalhes</button>
                  </td>
                </tr>
              );
            })}
            {!alunos.length && <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-500">Nenhum aluno encontrado.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 p-3 md:hidden">
        {alunos.map((aluno, idx) => {
          const pct = Math.max(0, Math.min(100, Number(aluno.percentual_presenca ?? 0)));
          const ausente = !Boolean(aluno.presente);
          const chave = aluno.id_pessoa || idx;
          return <article key={chave} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-start gap-3">
              <UserCircle size={40} className="shrink-0 rounded-full bg-emerald-50 text-emerald-600" />
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-800">{aluno.nome}</p><p className="mt-0.5 break-all text-xs text-slate-500">{aluno.email || "E-mail não informado"}</p></div>
              <button type="button" onClick={() => setAlunoSelecionado(aluno)} className="shrink-0 rounded-lg px-2 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50">Detalhes</button>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
              <label className={`inline-flex items-center gap-2 ${chamadaJaFeita ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}><input type="checkbox" className="peer sr-only" checked={Boolean(aluno.presente)} onChange={() => onTogglePresenca(idx)} disabled={chamadaJaFeita} aria-label={`Marcar ${aluno.nome} como presente`} /><span className="relative h-6 w-11 rounded-full bg-slate-200 transition peer-checked:bg-emerald-600 peer-focus-visible:ring-4 peer-focus-visible:ring-emerald-100 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5"/><span className={`text-xs font-semibold ${aluno.presente ? "text-emerald-700" : "text-slate-500"}`}>{aluno.presente ? "Presente" : "Ausente"}</span></label>
              <div className="w-32"><div className="mb-1 flex justify-between text-[11px]"><span className="text-slate-500">Frequência</span><span className="font-semibold tabular-nums text-slate-700">{pct}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${pct >= 75 ? "bg-emerald-500" : "bg-amber-400"}`} style={{ width: `${pct}%` }}/></div></div>
            </div>
            {ausente && onAtualizarJustificativa && <div className="mt-3 border-t border-slate-100 pt-3">
              {aluno.justificativa && !justificativaAberta[chave] && <p className="mb-1.5 text-xs leading-relaxed text-amber-800">Justificativa: {aluno.justificativa}</p>}
              <button type="button" disabled={chamadaJaFeita} onClick={() => setJustificativaAberta((atual) => ({ ...atual, [chave]: !atual[chave] }))} className="text-xs font-semibold text-amber-700 disabled:opacity-50">{justificativaAberta[chave] ? "Fechar justificativa" : aluno.justificativa ? "Editar justificativa" : "+ Adicionar justificativa (opcional)"}</button>
              {justificativaAberta[chave] && <label className="mt-2 block text-xs font-medium text-slate-600">Justificativa (opcional)<textarea maxLength={500} value={aluno.justificativa || ""} disabled={chamadaJaFeita} placeholder="Conte o motivo da ausência" onChange={(event) => onAtualizarJustificativa(idx, event.target.value)} className="mt-1.5 block min-h-20 w-full resize-y rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 disabled:bg-slate-50"/><span className="mt-1 block text-right text-[11px] font-normal text-slate-400">{(aluno.justificativa || "").length}/500</span></label>}
            </div>}
          </article>;
        })}
        {!alunos.length && <p className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-500">Nenhum aluno encontrado.</p>}
      </div>

      <CardDetalhes aluno={alunoSelecionado} isOpen={alunoSelecionado !== null} onClose={() => setAlunoSelecionado(null)} />
    </div>
  );
}

export default TabelaAlunos;
