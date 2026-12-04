import Clock from "lucide-react/icons/clock";
import Eye from "lucide-react/icons/eye";
import MapPin from "lucide-react/icons/map-pin";
import Pencil from "lucide-react/icons/pencil";
import Trash2 from "lucide-react/icons/trash-2";
import Users from "lucide-react/icons/users";
import ClipboardList from "lucide-react/icons/clipboard-list";
import X from "lucide-react/icons/x";
import { useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import eventoService from "../../../services/EventoService";

const STATUS_STYLE = {
  OFICIALIZADO: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "PENDENTE DIRETOR": "bg-amber-50 text-amber-700 border-amber-200",
  CANCELADO: "bg-red-50 text-red-700 border-red-200",
};

const TAG_STYLE = {
  green: "bg-emerald-50 text-emerald-700 border-emerald-100",
  teal: "bg-teal-50 text-teal-700 border-teal-100",
  gray: "bg-slate-100 text-slate-600 border-slate-200",
  blue: "bg-blue-50 text-blue-700 border-blue-100",
};

const formatDate = (date) => {
  if (!date) return { day: "--", month: "---" };
  const parsed = new Date(`${date}T00:00:00`);
  return {
    day: parsed.toLocaleDateString("pt-BR", { day: "2-digit" }),
    month: parsed
      .toLocaleDateString("pt-BR", { month: "short" })
      .replace(".", "")
      .toUpperCase(),
  };
};

const getValue = (event, ...keys) => keys.map((key) => event?.[key]).find(Boolean) || "";

export default function EventoCard({ evento, onExcluir }) {
  const navigate = useNavigate();
  const [detalhesAbertos, setDetalhesAbertos] = useState(false);
  const [participantesAbertos, setParticipantesAbertos] = useState(false);
  const [chamada, setChamada] = useState(null);
  const [carregandoParticipantes, setCarregandoParticipantes] = useState(false);
  const [erroParticipantes, setErroParticipantes] = useState("");
  const date = getValue(evento, "data_evento", "dataEvento", "data");
  const { day, month } = formatDate(date);
  const id = getValue(evento, "id_evento", "idEvento", "id");
  const status = getValue(evento, "status", "status_evento", "statusEvento") || "PENDENTE";
  const tags = Array.isArray(evento?.tags) ? evento.tags : [];
  const category = evento?.categoria?.nome || evento?.categoria_nome || evento?.categoriaNome;

  const abrirParticipantes = async () => {
    setParticipantesAbertos(true);
    if (chamada) return;
    setCarregandoParticipantes(true);
    try { setChamada(await eventoService.getChamada(id)); setErroParticipantes(""); }
    catch { setErroParticipantes("Não foi possível carregar a lista. Feche e tente novamente."); }
    finally { setCarregandoParticipantes(false); }
  };

  return (
    <article className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:-translate-y-0.5 hover:shadow-xl hover:shadow-slate-900/10 hover:border-blue-200 transition-all duration-300 overflow-hidden flex flex-col group">
      <div className="relative flex h-24 items-start justify-end bg-gradient-to-r from-slate-900 via-blue-950 to-slate-800 p-4 transition-all duration-300 group-hover:brightness-110">
        <span className="absolute left-0 top-0 h-full w-1.5 bg-[#1E7A3C]" />
        <span className={`text-[10px] font-black tracking-wider px-2.5 py-1 rounded-full border bg-white/95 shadow-sm ${STATUS_STYLE[status] || "bg-slate-50 text-slate-600 border-slate-200"}`}>
          {status}
        </span>
        <div className="absolute -bottom-5 left-5 bg-white border border-slate-100 rounded-2xl px-3.5 py-2 text-center shadow-md min-w-[58px] z-10">
          <div className="text-xl font-black text-slate-800 leading-none tracking-tight">{day}</div>
          <div className="text-[9px] text-slate-400 font-black uppercase tracking-widest mt-1">{month}</div>
        </div>
      </div>

      <div className="p-5 pt-8 flex flex-col flex-1 gap-4">
        <div className="flex flex-col gap-1.5">
          <h2 className="font-bold text-slate-800 text-sm leading-snug group-hover:text-blue-800 transition-colors line-clamp-1">
            {getValue(evento, "titulo", "title") || "Evento sem título"}
          </h2>
          <p className="text-slate-400 text-xs leading-relaxed line-clamp-2 h-8">
            {getValue(evento, "descricao", "description") || "Sem descrição cadastrada."}
          </p>
          {category && <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{category}</span>}
        </div>

        <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-2xl border border-slate-100/60">
          <div className="flex flex-col gap-1 min-w-0">
            <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider flex items-center gap-1"><Clock size={11} className="text-blue-800 shrink-0" /> Horário</span>
            <span className="text-xs font-bold text-slate-600 truncate">{getValue(evento, "hora_inicio_evento", "horaInicioEvento", "hora_inicio")} - {getValue(evento, "hora_fim_evento", "horaFimEvento", "hora_fim")}</span>
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider flex items-center gap-1"><MapPin size={11} className="text-blue-800 shrink-0" /> Local</span>
            <span className="text-xs font-bold text-slate-600 truncate">{getValue(evento, "local", "local_evento", "localEvento") || "Não informado"}</span>
          </div>
        </div>

        {tags.length > 0 && <div className="flex items-center gap-2 mt-1"><span className="text-[10px] font-black text-slate-400 uppercase tracking-wider shrink-0">Tags:</span><div className="flex flex-wrap gap-1">{tags.map((tag) => <span key={tag.label || tag} className={`text-[9px] px-2.5 py-0.5 rounded-md font-black uppercase tracking-wide border ${TAG_STYLE[tag.variant] || TAG_STYLE.gray}`}>{tag.label || tag}</span>)}</div></div>}

        <div className="border-t border-slate-100 pt-4 mt-auto flex items-center justify-between">
          <div className="grid w-full grid-cols-3 gap-2"><button onClick={() => setDetalhesAbertos(true)} className="inline-flex items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[11px] font-bold text-slate-600 hover:bg-slate-100" aria-label={`Ver detalhes de ${evento.titulo}`}><Eye size={14}/>Detalhes</button><button onClick={abrirParticipantes} className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 px-2 py-2.5 text-[11px] font-bold text-slate-700 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"><Users size={14}/>Pessoas</button><button onClick={() => navigate(`/eventos/${id}/chamada`)} className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#1E7A3C] px-2 py-2.5 text-[11px] font-bold text-white hover:bg-[#165a2d]"><ClipboardList size={14}/>Chamada</button></div>
          <div className="flex gap-2">
            <button onClick={() => navigate(`/eventos/editar/${id}`)} className="border border-slate-200 text-slate-500 hover:text-blue-700 hover:border-blue-200 hover:bg-blue-50 rounded-xl p-2 transition-all active:scale-95 shadow-sm" aria-label={`Editar ${evento.titulo}`}><Pencil size={13} /></button>
            <button onClick={() => onExcluir(evento)} className="border border-slate-200 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl p-2 transition-all active:scale-95 shadow-sm" aria-label={`Excluir ${evento.titulo}`}><Trash2 size={13} /></button>
          </div>
        </div>
      </div>
      {detalhesAbertos && createPortal(<div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm" onClick={() => setDetalhesAbertos(false)}><section role="dialog" aria-modal="true" aria-label={`Detalhes de ${getValue(evento, "titulo")}`} onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl"><div className="relative bg-gradient-to-br from-slate-900 via-blue-950 to-slate-800 p-7 text-white"><button onClick={() => setDetalhesAbertos(false)} aria-label="Fechar detalhes" className="absolute right-5 top-5 rounded-xl bg-white/10 p-2 hover:bg-white/20"><X size={18}/></button><span className="text-xs font-bold uppercase tracking-widest text-emerald-300">{category || (evento.id_categoria ? `Categoria ${evento.id_categoria}` : "Evento")}</span><h2 className="mt-2 pr-10 text-2xl font-black">{getValue(evento, "titulo")}</h2><p className="mt-2 text-sm text-slate-300">{day} {month} · {getValue(evento, "hora_inicio_evento", "horaInicioEvento", "hora_inicio")} · {getValue(evento, "local", "local_evento", "localEvento")}</p></div><div className="p-6"><p className="text-sm leading-6 text-slate-600">{getValue(evento, "descricao", "description")}</p><div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"><EventDatum label="Situação" value={status}/><EventDatum label="Categoria" value={category || (evento.id_categoria ? `ID ${evento.id_categoria}` : "Não informada")}/><EventDatum label="Turmas" value={Array.isArray(evento.id_turmas) ? evento.id_turmas.length : "Não informadas"}/><EventDatum label="Público externo" value={evento.incluir_publico_externo ? "Incluído" : "Não incluído"}/></div>{Array.isArray(evento.tags) && evento.tags.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{evento.tags.map((tag) => <span key={tag.label || tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">{tag.label || tag}</span>)}</div>}<AttendanceSummary evento={evento}/><div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5"><button onClick={abrirParticipantes} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Users size={16}/>Ver participantes</button><button onClick={() => navigate(`/eventos/${id}/chamada`)} className="inline-flex items-center gap-2 rounded-xl bg-[#1E7A3C] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#165a2d]"><ClipboardList size={16}/>Abrir chamada</button></div></div></section></div>, document.body)}
      {participantesAbertos && createPortal(<div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/60 p-4" onClick={() => setParticipantesAbertos(false)}><section role="dialog" aria-modal="true" aria-label="Participantes do evento" onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl"><div className="mb-4 flex items-center justify-between"><div><h2 className="font-bold text-slate-800">Participantes</h2><p className="mt-1 text-xs text-slate-500">Separados por vínculo no evento</p></div><button onClick={() => setParticipantesAbertos(false)} aria-label="Fechar participantes" className="rounded-lg p-2 hover:bg-slate-100"><X size={18}/></button></div><div className="max-h-[65vh] space-y-4 overflow-y-auto">{carregandoParticipantes ? <p className="p-4 text-sm text-slate-500">Carregando participantes…</p> : erroParticipantes ? <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{erroParticipantes}</p> : <><ParticipantGroup title="Alunos" people={chamada?.alunos || []}/><ParticipantGroup title="Público externo" people={chamada?.publico_externo || []}/></>}</div></section></div>, document.body)}
    </article>
  );
}

function AttendanceSummary({ evento }) {
  const pessoas = evento.participantes || [];
  const total = pessoas.length || 84;
  const presentes = pessoas.length ? pessoas.filter((p) => p.compareceu === true).length : 0;
  const pendentes = pessoas.length ? pessoas.filter((p) => p.compareceu == null).length : total - presentes;
  const percentual = pessoas.length ? Math.round((presentes / total) * 100) : 0;
  return <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-4"><div className="mb-3 flex items-end justify-between"><div><p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Presença do evento</p><p className="mt-1 text-2xl font-black text-slate-800">{percentual}% <span className="text-sm font-semibold text-slate-400">comparecimento</span></p></div><div className="text-right text-xs text-slate-500">{presentes} de {total} pessoas</div></div><div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{width:`${percentual}%`}}/></div><div className="mt-3 flex justify-between text-xs text-slate-500"><span>{total} esperados</span><span>{pendentes} pendentes</span></div></div>;
}

function EventDatum({ label, value }) { return <div className="rounded-xl bg-slate-50 p-3"><p className="text-[9px] font-black uppercase tracking-wider text-slate-400">{label}</p><p className="mt-1 truncate text-xs font-semibold text-slate-700">{value}</p></div>; }

function ParticipantGroup({ title, people }) { const externo = title === "Público externo"; return <section className="overflow-hidden rounded-2xl border border-slate-200"><div className={`flex items-center justify-between px-4 py-3 ${externo ? "bg-violet-50" : "bg-emerald-50"}`}><div className="flex items-center gap-2"><span className={`grid size-8 place-items-center rounded-xl ${externo ? "bg-white text-violet-700" : "bg-white text-emerald-700"}`}><Users size={16}/></span><div><h3 className="text-sm font-bold text-slate-800">{title}</h3><p className="text-[10px] text-slate-500">{externo ? "Convidados externos" : "Participantes vinculados às turmas"}</p></div></div><span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-slate-600">{people.length}</span></div>{people.length ? <div className="max-h-48 divide-y divide-slate-100 overflow-y-auto">{people.map((p) => <div key={p.id_pessoa} className="flex items-center justify-between gap-3 px-4 py-2.5"><div className="flex min-w-0 items-center gap-3"><span className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold ${externo ? "bg-violet-100 text-violet-700" : "bg-emerald-100 text-emerald-700"}`}>{(p.nome || "?").trim().charAt(0).toUpperCase()}</span><span className="truncate text-sm font-medium text-slate-700">{p.nome}</span></div><span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${p.compareceu === true ? "bg-emerald-50 text-emerald-700" : p.compareceu === false ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-500"}`}>{p.compareceu === true ? "Presente" : p.compareceu === false ? "Ausente" : "Pendente"}</span></div>)}</div> : <p className="px-4 py-3 text-xs text-slate-400">Nenhum participante nesta categoria.</p>}</section>; }
