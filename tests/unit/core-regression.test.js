import assert from "node:assert/strict";
import test from "node:test";
import { buildAlunoSearchParams } from "../../src/utils/alunoSearchParams.js";
import { isFaceAligned } from "../../src/utils/biometricUtils.js";
import { createErrorReportPayload } from "../../src/services/errorTelemetry.js";
import { mapAlunosComPresenca } from "../../src/utils/presencaUtils.js";

test("busca de alunos mantém paginação e remove espaços do termo", () => {
  assert.deepEqual(
    buildAlunoSearchParams({ page: 2, size: 50, sort: "nome,asc", busca: "  ana@example.com " }),
    { page: 2, size: 50, sort: "nome,asc", busca: "ana@example.com" },
  );
  assert.deepEqual(
    buildAlunoSearchParams({ page: 0, size: 20, sort: "nome,asc", busca: "  " }),
    { page: 0, size: 20, sort: "nome,asc" },
  );
});

test("presença associa justificativa ao aluno correto", () => {
  const resultado = mapAlunosComPresenca(
    [{ id_pessoa: 4, nome: "Ana" }, { id_pessoa: 5, nome: "Bia" }],
    [{ id_pessoa: "4", compareceu: false, justificativa: "Atestado" }],
  );
  assert.deepEqual(
    resultado.map(({ presente, justificativa }) => ({ presente, justificativa })),
    [
      { presente: false, justificativa: "Atestado" },
      { presente: false, justificativa: "" },
    ],
  );
});

test("captura biométrica aceita rosto enquadrado e recusa rosto desalinhado", () => {
  assert.equal(isFaceAligned({ x: 350, y: 220, width: 300, height: 300 }, 1000, 1000), true);
  assert.equal(isFaceAligned({ x: 50, y: 220, width: 300, height: 300 }, 1000, 1000), false);
});

test("telemetria mascara credenciais e dados pessoais", () => {
  const evento = createErrorReportPayload(
    new Error("Falha para ana@example.com, CPF 123.456.789-01, Bearer segredo"),
    "window.error",
    new Date("2026-12-07T12:00:00.000Z"),
  );
  assert.equal(evento.message, "Falha para [email redacted], CPF [document redacted], Bearer [redacted]");
  assert.equal("stack" in evento, false);
  assert.equal("user" in evento, false);
});
