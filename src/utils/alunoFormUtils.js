export const DADOS_INICIAIS_ALUNO = {
  nome: "",
  email: "",
  telefone: "",
  genero: "",
  cpf: "",
  bolsista: false,
  url_foto_perfil: "",
  tipo_vinculo_id: "",
  data_nascimento: "",
  data_ingresso: "",
  data_membro: "",
  cep: "",
  logradouro: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
  uf: "",
  foto_biometrica: null,
  vetor_biometrico: null,
};

export const normalizarCpfInput = (valor) => valor.replace(/\D/g, "").slice(0, 11);
export const normalizarCepInput = (valor) => valor.replace(/\D/g, "").slice(0, 8);

export const normalizarNomeVinculo = (nome = "") =>
  String(nome)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
