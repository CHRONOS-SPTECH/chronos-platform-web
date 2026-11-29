# Auditoria e implantação do frontend na AWS

## Resultado da auditoria

- O projeto usa React 19, Vite 6 e React Router 7. As rotas são criadas com `createBrowserRouter`; o servidor web precisa retornar `index.html` para caminhos internos.
- `src/services/api.js` usa Axios com `VITE_API_BASE_URL`, cujo padrão é `/api`. Os serviços chamam rotas como `/auth/login`, `/turmas` e `/eventos`; não há IP privado do backend no código.
- O proxy Vite é somente para desenvolvimento: encaminha `/api` ao `VITE_API_TARGET` e remove o prefixo. Em produção, o Load Balancer deve encaminhar `/api/*` a `10.20.2.10:8080`, removendo `/api` para preservar as rotas existentes do Spring, como o README do repositório já documenta. Confirme essa regra contra o mapeamento efetivo do backend antes de configurar o LB, pois o código do backend não está neste repositório.
- `useFaceApi` carrega sob demanda `tinyFaceDetector`, `faceLandmark68Net` e `faceRecognitionNet`. A URL agora pode ser definida por `VITE_FACE_MODEL_URL`, com padrão `/models`; `VITE_*` é incorporado ao bundle e não pode conter segredos.
- Os arquivos atualmente presentes em `public/models` somam aproximadamente 7,2 MB, não 30 GB. O `.dockerignore` os exclui do contexto Docker e a configuração Vite também impede que entrem em `dist`. Não foram enviados para as instâncias Web.
- O acesso à câmera usa `getUserMedia`. Em produção, navegador exige contexto seguro: publique o domínio do Load Balancer com HTTPS e certificado válido. Não é possível validar câmera sem domínio, certificado e navegador reais.
- `face-api.js` é importado dinamicamente no hook de biometria. Dependências de desenvolvimento ficam em `devDependencies`; a imagem final contém apenas Nginx e arquivos compilados. Não foram atualizadas versões.

## Arquivos adicionados/alterados

- `Dockerfile`: build multi-stage Node 22 Alpine e runtime Nginx Alpine.
- `.dockerignore`: exclui repositório, dependências, build local, arquivos `.env` e `public/models`.
- `nginx.conf`: fallback SPA, `index.html` sem cache e assets com cache longo imutável.
- `vite.config.js`: preserva arquivos públicos de primeiro nível, sem copiar `public/models` para `dist`.
- `.env.example` e `src/hooks/useFaceApi.js`: configuram a URL externa dos modelos.

## Configuração do Load Balancer

O Nginx público (fora deste repositório) deve:

1. Encaminhar `/api/` ao backend `10.20.2.10:8080`, removendo o prefixo `/api` para corresponder às rotas usadas pelos serviços frontend.
2. Servir `/models/` diretamente do diretório separado que contém manifests JSON e shards, incluindo os três conjuntos listados acima. Os manifestos referenciam os nomes dos shards; mantenha ambos juntos e acessíveis por HTTP.
3. Encaminhar as demais requisições para Web01 `10.20.1.11` e Web02 `10.20.1.12` na porta publicada pelo container (80), mantendo o mesmo host público e HTTPS.

Não configure o Nginx das instâncias Web para acessar o backend ou o diretório de modelos: esses caminhos são responsabilidade do Load Balancer.

## Build e implantação

Na raiz do repositório:

```sh
docker build -t chronos-frontend:latest .
docker run --rm -p 8080:80 chronos-frontend:latest
```

O build Vite é feito dentro do container. Argumentos opcionais de build: `VITE_APP_NAME`, `VITE_API_BASE_URL` (deve continuar `/api`) e `VITE_FACE_MODEL_URL` (deve continuar `/models`). `VITE_API_TARGET` serve somente ao proxy de desenvolvimento e não é usado pelo Nginx de produção. Nenhuma variável deve conter credenciais.

Publique a mesma imagem/tag nas duas EC2 Web e configure o Load Balancer com os caminhos acima. Para validação de disponibilidade, consulte `/` e uma rota interna diretamente em cada instância e pelo endereço público; valide também `/api/` e os manifests/shards `/models/` pelo host público. Use o endpoint real de health check da API ao validar backend; não há endpoint de health check conhecido neste frontend.

## Verificações e limites

`npm run build` foi executado com sucesso; `dist` não contém `models` e preserva favicon e ícones. O build emite um aviso para o chunk dinâmico de `face-api.js` (~664 kB); o carregamento dessa biblioteca continua sob demanda quando a tela biométrica é usada. A inicialização do container não foi executada porque o daemon Docker não estava disponível. A checagem HTTP local do preview foi bloqueada pelas permissões de rede do ambiente. Os testes de domínio público, rotas no Load Balancer, API, arquivos do diretório externo de modelos, HTTPS/câmera e redundância entre Web01/Web02 exigem acesso à infraestrutura e não foram executados. Valide ambos os nós após implantar.
