import api from "./api";

const temaService = {
  listarTemas: async () => {
    const response = await api.get("/temas-aula");
    return response.data;
  },
  criarTema: async (titulo) => {
    const response = await api.post("/temas-aula", { titulo_tema: titulo });
    return response.data;
  },
};

export default temaService;
