import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ArrowLeft from "lucide-react/icons/arrow-left";
import MessageSquareText from "lucide-react/icons/message-square-text";
import Camera from "lucide-react/icons/camera";
import CheckCircle2 from "lucide-react/icons/circle-check";
import X from "lucide-react/icons/x";
import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
import eventoService from "../../services/EventoService";
import sessionService from "../../services/sessionService";
import { LoadingState } from "../../components/ui/DataState";
import { CapturaBiometrica } from "../../components/features/biometria/CapturaBiometrica";
import { getApiErrorMessage } from "../../utils/errorMessage";

const getOwnerId = () => {
  const usuario = sessionService.getSession()?.usuario;
  return (
    usuario?.id_usuario ??
    usuario?.pessoa?.id_pessoa ??
    usuario?.email_login ??
    null
  );
};
const queueKey = (id, ownerId) =>
  ownerId == null
    ? null
    : `chronos:evento-chamada:${encodeURIComponent(String(ownerId))}:${id}`;
const readQueue = (id, ownerId) => {
  const key = queueKey(id, ownerId);
  if (!key) return {};
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
};
const writeQueue = (id, ownerId, queue) => {
  const key = queueKey(id, ownerId);
  if (key) localStorage.setItem(key, JSON.stringify(queue));
};
export default function ChamadaEvento() {
  const { id } = useParams();
  const navigate = useNavigate();
  const ownerId = getOwnerId();
  const eventoAtual = useRef(id);
  eventoAtual.current = id;
  const [dados, setDados] = useState(null);
  const [fila, setFila] = useState(() => readQueue(id, ownerId));
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [biometriaAluno, setBiometriaAluno] = useState(null);
  const [resultadoBiometria, setResultadoBiometria] = useState(null);
  const [enviandoBiometria, setEnviandoBiometria] = useState(false);
  const [erroBiometria, setErroBiometria] = useState("");
  const syncEmCurso = useRef(new Set());
  const timerSync = useRef(null);
  const syncRef = useRef(null);

  const carregar = useCallback(async () => {
    const idCarregado = id;
    setCarregando(true);
    try {
      const resposta = await eventoService.getChamada(idCarregado);
      if (String(eventoAtual.current) !== String(idCarregado)) return;
      setDados(resposta);
      setErro("");
    } catch (error) {
      if (String(eventoAtual.current) === String(idCarregado))
        setErro(getApiErrorMessage(error, "Falha ao salvar."));
    } finally {
      if (String(eventoAtual.current) === String(idCarregado))
        setCarregando(false);
    }
  }, [id]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const sync = useCallback(
    async (alteracoes = fila) => {
      const itens = Object.values(alteracoes).filter(
        (item) => item.status === "pendente" || item.status === "erro",
      );
      const syncKey = `${ownerId}:${id}`;
      if (
        !navigator.onLine ||
        !itens.length ||
        syncEmCurso.current.has(syncKey)
      )
        return;
      syncEmCurso.current.add(syncKey);
      try {
        const atualizado = await eventoService.salvarChamada(
          id,
          itens.map(({ id_pessoa, compareceu, justificativa, tipo }) => ({
            id_pessoa,
            compareceu,
            ...(tipo === "aluno" && !compareceu
              ? { justificativa: justificativa || "" }
              : {}),
          })),
        );
        const atual = readQueue(id, ownerId);
        const restante = Object.fromEntries(
          Object.entries(atual).filter(
            ([key, item]) =>
              JSON.stringify(item) !== JSON.stringify(alteracoes[key]),
          ),
        );
        writeQueue(id, ownerId, restante);
        if (String(eventoAtual.current) === String(id)) {
          setFila(restante);
          if (atualizado) setDados(atualizado);
          else await carregar();
        }
        if (
          Object.keys(restante).length &&
          String(eventoAtual.current) === String(id)
        ) {
          setTimeout(() => sync(restante), 0);
        }
      } catch (error) {
        const atual = readQueue(id, ownerId);
        const comErro = Object.fromEntries(
          Object.entries(atual).map(([key, item]) => [
            key,
            itens.some((salvo) => String(salvo.id_pessoa) === key) &&
            JSON.stringify(item) === JSON.stringify(alteracoes[key])
              ? { ...item, status: "erro", erro: getApiErrorMessage(error, "Falha ao salvar.") }
              : item,
          ]),
        );
        writeQueue(id, ownerId, comErro);
        if (String(eventoAtual.current) === String(id)) setFila(comErro);
      } finally {
        syncEmCurso.current.delete(syncKey);
      }
    },
    [fila, id, ownerId, carregar],
  );

  syncRef.current = sync;

  useEffect(() => {
    clearTimeout(timerSync.current);
    timerSync.current = null;
    setDados(null);
    setErro("");
    setCarregando(true);
    setBiometriaAluno(null);
    setResultadoBiometria(null);
    setErroBiometria("");
    setEnviandoBiometria(false);
    const filaDoEvento = readQueue(id, ownerId);
    setFila(filaDoEvento);
    const onOnline = () => syncRef.current?.();
    window.addEventListener("online", onOnline);
    if (navigator.onLine && Object.keys(filaDoEvento).length)
      syncRef.current?.(filaDoEvento);
    return () => {
      window.removeEventListener("online", onOnline);
      clearTimeout(timerSync.current);
    };
  }, [id, ownerId]);

  const participantes = useMemo(
    () => ({
      alunos: dados?.alunos || [],
      externo: dados?.publico_externo || [],
    }),
    [dados],
  );
  const marcar = (
    pessoa,
    tipo,
    compareceu,
    justificativa = pessoa.justificativa || "",
  ) => {
    if (!dados?.pode_editar) return;
    const item = {
      id_pessoa: pessoa.id_pessoa,
      compareceu,
      justificativa: compareceu ? "" : justificativa,
      tipo,
      status: navigator.onLine ? "pendente" : "pendente",
    };
    const proxima = { ...fila, [String(pessoa.id_pessoa)]: item };
    setFila(proxima);
    writeQueue(id, ownerId, proxima);
    setDados((atual) => ({
      ...atual,
      [tipo === "aluno" ? "alunos" : "publico_externo"]: atual[
        tipo === "aluno" ? "alunos" : "publico_externo"
      ].map((p) =>
        p.id_pessoa === pessoa.id_pessoa
          ? {
              ...p,
              compareceu,
              justificativa:
                tipo === "aluno" && !compareceu ? justificativa : null,
            }
          : p,
      ),
    }));
    if (navigator.onLine) {
      clearTimeout(timerSync.current);
      timerSync.current = setTimeout(() => sync(proxima), 400);
    }
  };

  const marcarTodos = (lista, tipo, compareceu) => {
    let proxima = { ...fila };
    lista.forEach((pessoa) => {
      proxima[String(pessoa.id_pessoa)] = {
        id_pessoa: pessoa.id_pessoa,
        compareceu,
        tipo,
        justificativa: compareceu ? "" : pessoa.justificativa || "",
        status: "pendente",
      };
    });
    setFila(proxima);
    writeQueue(id, ownerId, proxima);
    setDados((atual) => ({
      ...atual,
      [tipo === "aluno" ? "alunos" : "publico_externo"]: atual[
        tipo === "aluno" ? "alunos" : "publico_externo"
      ].map((p) => ({
        ...p,
        compareceu,
        justificativa: tipo === "aluno" && !compareceu ? p.justificativa : null,
      })),
    }));
    if (navigator.onLine) {
      clearTimeout(timerSync.current);
      timerSync.current = setTimeout(() => sync(proxima), 100);
    }
  };

  const confirmarBiometria = async ({ vetorBiometrico }) => {
    if (enviandoBiometria) return;
    setEnviandoBiometria(true);
    setErroBiometria("");
    try {
      const resultado = await eventoService.confirmarPresencaBiometria(
        id,
        vetorBiometrico,
      );
      if (String(eventoAtual.current) !== String(id)) return;
      setResultadoBiometria(resultado);
      if (resultado?.correspondente && resultado?.id_pessoa != null) {
        const pessoa = [
          ...(dados?.alunos || []),
          ...(dados?.publico_externo || []),
        ].find(
          (item) => Number(item.id_pessoa) === Number(resultado.id_pessoa),
        );
        if (pessoa) {
          const tipo = (dados?.alunos || []).some(
            (item) => Number(item.id_pessoa) === Number(resultado.id_pessoa),
          )
            ? "aluno"
            : "externo";
          const chave = String(pessoa.id_pessoa);
          const restante = { ...readQueue(id, ownerId) };
          delete restante[chave];
          writeQueue(id, ownerId, restante);
          setFila(restante);
          setDados((atual) => ({
            ...atual,
            [tipo === "aluno" ? "alunos" : "publico_externo"]: atual[
              tipo === "aluno" ? "alunos" : "publico_externo"
            ].map((item) =>
              Number(item.id_pessoa) === Number(resultado.id_pessoa)
                ? { ...item, compareceu: true, justificativa: null }
                : item,
            ),
          }));
        }
      }
    } catch (error) {
      if (String(eventoAtual.current) === String(id))
        setErroBiometria(getApiErrorMessage(error, "Falha ao salvar."));
    } finally {
      if (String(eventoAtual.current) === String(id))
        setEnviandoBiometria(false);
    }
  };

  const pessoas = [...participantes.alunos, ...participantes.externo];
  const presentes = pessoas.filter((p) => p.compareceu === true).length;
  const ausentes = pessoas.filter((p) => p.compareceu === false).length;
  const pendentes = pessoas.filter((p) => p.compareceu == null).length;
  const pct = pessoas.length
    ? Math.round((presentes / pessoas.length) * 100)
    : 0;
  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header titulo="Chamada do evento" />
        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-8">
          <div className="mx-auto max-w-5xl">
            <button
              onClick={() => navigate("/eventos")}
              className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-emerald-700"
            >
              <ArrowLeft size={16} />
              Voltar aos eventos
            </button>
            {carregando && <LoadingState message="Carregando chamada..." />}
            {erro && (
              <div className="my-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                {erro}
                <button onClick={carregar} className="ml-3 underline">
                  Tentar novamente
                </button>
              </div>
            )}
            {dados && (
              <>
                <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-800 p-6 text-white shadow-lg sm:p-8">
                  <div className="flex flex-wrap items-end justify-between gap-5">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-[.2em] text-emerald-300">
                        Registro de presença
                      </span>
                      <h1 className="mt-2 text-3xl font-black">
                        Chamada do evento
                      </h1>
                      <p className="mt-2 text-sm text-slate-300">
                        {dados.data_evento
                          ? new Date(
                              `${dados.data_evento}T00:00:00`,
                            ).toLocaleDateString("pt-BR", {
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                            })
                          : "Data do evento"}{" "}
                        <span className="mx-2 text-slate-500">/</span>{" "}
                        {pessoas.length} participantes
                      </p>
                    </div>
                    <div className="min-w-52">
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-slate-300">Comparecimento</span>
                        <b>{pct}%</b>
                      </div>
                      <div className="h-2 rounded-full bg-white/15">
                        <div
                          className="h-full rounded-full bg-emerald-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-2">
                    <Metric
                      value={presentes}
                      label="Presentes"
                      tone="emerald"
                    />
                    <Metric value={ausentes} label="Ausentes" tone="rose" />
                    <Metric value={pendentes} label="Pendentes" tone="slate" />
                  </div>
                </div>
                {!dados.pode_editar && (
                  <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                    Chamada em modo de consulta.
                  </p>
                )}
                <div className="mt-6 grid gap-5 xl:grid-cols-2">
                  <Secao
                    titulo="Alunos"
                    pessoas={participantes.alunos}
                    tipo="aluno"
                    editavel={dados.pode_editar}
                    fila={fila}
                    marcar={marcar}
                    marcarTodos={marcarTodos}
                    abrirBiometria={setBiometriaAluno}
                  />
                  <Secao
                    titulo="Público externo"
                    pessoas={participantes.externo}
                    tipo="externo"
                    editavel={dados.pode_editar}
                    fila={fila}
                    marcar={marcar}
                    marcarTodos={marcarTodos}
                  />
                </div>
                <div className="sticky bottom-0 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur">
                  <span
                    className={`text-sm font-semibold ${Object.values(fila).some((x) => x.status === "erro") ? "text-red-600" : "text-slate-600"}`}
                  >
                    {Object.values(fila).some((x) => x.status === "erro")
                      ? "Falha ao sincronizar. Tente novamente."
                      : Object.keys(fila).length
                        ? navigator.onLine
                          ? "Alterações pendentes de sincronização…"
                          : "Sem conexão · alterações guardadas neste dispositivo"
                        : "Tudo sincronizado"}
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => sync()}
                      disabled={!Object.keys(fila).length || !navigator.onLine}
                      className="rounded-xl bg-[#1E7A3C] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-40"
                    >
                      Sincronizar agora
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
      {biometriaAluno && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!enviandoBiometria) {
              setBiometriaAluno(null);
              setResultadoBiometria(null);
              setErroBiometria("");
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="chamada-biometria-titulo"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"
          >
            <header className="mb-4 flex items-center justify-between">
              <div>
                <h2
                  id="chamada-biometria-titulo"
                  className="text-lg font-bold text-slate-800"
                >
                  Confirmar presença
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Biometria facial dos alunos
                </p>
              </div>
              <button
                type="button"
                disabled={enviandoBiometria}
                onClick={() => {
                  setBiometriaAluno(null);
                  setResultadoBiometria(null);
                  setErroBiometria("");
                }}
                aria-label="Fechar"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </header>
            {resultadoBiometria ? (
              <div className="py-8 text-center">
                {resultadoBiometria.correspondente ? (
                  <>
                    <CheckCircle2
                      className="mx-auto text-emerald-600"
                      size={54}
                    />
                    <h3 className="mt-4 text-xl font-black text-emerald-800">
                      Presença confirmada!
                    </h3>
                    <p className="mt-2 text-slate-700">
                      {resultadoBiometria.nome} compareceu ao evento.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-2xl text-amber-700">
                      ?
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-slate-800">
                      Não foi possível identificar
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                      {resultadoBiometria.motivo ===
                      "nenhuma_biometria_cadastrada"
                        ? "Nenhum participante possui biometria cadastrada."
                        : "Não encontramos uma correspondência. Tente novamente."}
                    </p>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setBiometriaAluno(null);
                    setResultadoBiometria(null);
                    setErroBiometria("");
                  }}
                  className="mt-6 rounded-xl bg-[#1E7A3C] px-5 py-2.5 text-sm font-bold text-white"
                >
                  Fechar
                </button>
              </div>
            ) : (
              <>
                <CapturaBiometrica aoCapturarFoto={confirmarBiometria} />
                {enviandoBiometria && (
                  <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-center text-sm font-semibold text-emerald-800">
                    Verificando biometria e registrando presença…
                  </div>
                )}
                {erroBiometria && (
                  <div className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                    {erroBiometria}
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function Metric({ value, label, tone }) {
  const tones = {
    emerald: "text-emerald-200 bg-emerald-400/10",
    rose: "text-rose-200 bg-rose-400/10",
    slate: "text-slate-200 bg-white/10",
  };
  return (
    <div className={`rounded-xl px-3 py-2 ${tones[tone]}`}>
      <span className="text-lg font-black">{value}</span>
      <span className="ml-2 text-xs font-semibold">{label}</span>
    </div>
  );
}

function Secao({
  titulo,
  pessoas,
  tipo,
  editavel,
  fila,
  marcar,
  marcarTodos,
  abrirBiometria,
}) {
  const [justificativaAberta, setJustificativaAberta] = useState({});
  const registrados = pessoas.filter((p) => p.compareceu !== null).length;
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 p-4">
        <div>
          <h2 className="font-bold text-slate-800">{titulo}</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {registrados} de {pessoas.length} registrados
          </p>
        </div>
        {editavel && (
          <div className="flex gap-2">
            <button
              onClick={() => marcarTodos(pessoas, tipo, true)}
              aria-label={`Marcar todos de ${titulo} presentes`}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
            >
              Todos presentes
            </button>
            <button
              onClick={() => marcarTodos(pessoas, tipo, false)}
              aria-label={`Marcar todos de ${titulo} ausentes`}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-rose-300 hover:text-rose-700"
            >
              Todos ausentes
            </button>
          </div>
        )}
      </header>
      {!pessoas.length && (
        <p className="p-5 text-sm text-slate-400">Nenhum participante.</p>
      )}
      <div className="divide-y divide-slate-100">
        {pessoas.map((pessoa) => {
          const pendencia = fila[String(pessoa.id_pessoa)];
          const estado =
            pendencia?.status === "erro"
              ? "Erro ao salvar"
              : pendencia
                ? navigator.onLine
                  ? "Sincronizando"
                  : "Pendente offline"
                : "Salvo";
          const ausente = pessoa.compareceu === false;
          const pendente = pessoa.compareceu == null;
          return (
            <article
              key={pessoa.id_pessoa}
              className="p-4 transition-colors hover:bg-slate-50/70"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {pessoa.nome}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={`text-xs font-semibold ${pendente ? "text-slate-400" : ausente ? "text-rose-600" : "text-emerald-700"}`}
                    >
                      {pendente ? "Pendente" : ausente ? "Ausente" : "Presente"}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      · {estado}
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {tipo === "aluno" && abrirBiometria && (
                    <button
                      type="button"
                      disabled={!editavel}
                      onClick={() => abrirBiometria(pessoa)}
                      title={`Confirmar presença de ${pessoa.nome} por biometria`}
                      aria-label={`Abrir câmera para confirmar presença de ${pessoa.nome}`}
                      className="rounded-xl border border-emerald-200 bg-emerald-50 p-2 text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Camera size={17} />
                    </button>
                  )}
                  <label
                    className={`relative inline-flex shrink-0 items-center ${editavel ? "cursor-pointer" : "cursor-not-allowed opacity-50"}`}
                    title={
                      pendente
                        ? "Pendente: acione para registrar ausência ou presença"
                        : pessoa.compareceu
                          ? "Presente"
                          : "Ausente"
                    }
                  >
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={pessoa.compareceu === true || pendente}
                      disabled={!editavel}
                      onChange={(e) => marcar(pessoa, tipo, e.target.checked)}
                    />
                    <span
                      className={`h-7 w-12 rounded-full transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-emerald-100 after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5 ${pendente ? "bg-slate-300" : pessoa.compareceu ? "bg-emerald-600" : "bg-rose-400"}`}
                    />
                    <span className="sr-only">
                      {pendente
                        ? "Pendente"
                        : pessoa.compareceu
                          ? "Presente"
                          : "Ausente"}
                    </span>
                  </label>
                </div>
              </div>
              {tipo === "aluno" && ausente && (
                <div className="mt-2">
                  {!justificativaAberta[pessoa.id_pessoa] &&
                  !pessoa.justificativa ? (
                    <button
                      disabled={!editavel}
                      onClick={() =>
                        setJustificativaAberta((atual) => ({
                          ...atual,
                          [pessoa.id_pessoa]: true,
                        }))
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-50 disabled:opacity-50"
                    >
                      <MessageSquareText size={13} />
                      Adicionar justificativa
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() =>
                          setJustificativaAberta((atual) => ({
                            ...atual,
                            [pessoa.id_pessoa]: !atual[pessoa.id_pessoa],
                          }))
                        }
                        className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700"
                      >
                        <MessageSquareText size={13} />
                        {pessoa.justificativa
                          ? "Editar justificativa"
                          : "Justificativa da ausência"}
                      </button>
                      {justificativaAberta[pessoa.id_pessoa] && (
                        <div>
                          <textarea
                            maxLength={500}
                            disabled={!editavel}
                            autoFocus={!pessoa.justificativa}
                            value={pessoa.justificativa || ""}
                            placeholder="Conte o motivo da ausência (opcional)"
                            onChange={(e) =>
                              marcar(pessoa, tipo, false, e.target.value)
                            }
                            className="block w-full rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-sm outline-none focus:border-amber-400 disabled:bg-slate-50"
                            rows={2}
                          />
                          <span className="mt-1 block text-right text-[10px] text-slate-400">
                            {(pessoa.justificativa || "").length}/500
                          </span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
