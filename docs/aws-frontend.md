# Auditoria e implantação do frontend na AWS

## Resultado da auditoria

- O projeto usa React 19, Vite 6 e React Router 7. As rotas são criadas com `createBrowserRouter`; o servidor web precisa retornar `index.html` para caminhos internos.
- `src/services/api.js` usa Axios com `VITE_API_BASE_URL`, cujo padrão é `/api`. Os serviços chamam rotas como `/auth/login`, `/turmas` e `/eventos`; não há IP privado do backend no código.
- O proxy Vite é somente para desenvolvimento: encaminha `/api` ao `VITE_API_TARGET` e remove o prefixo. Em produção, o Load Balancer deve encaminhar `/api/*` a `10.20.2.10:8080`, removendo `/api` para preservar as rotas existentes do Spring, como o README do repositório já documenta. Confirme essa regra contra o mapeamento efetivo do backend antes de configurar o LB, pois o código do backend não está neste repositório.
- `useFaceApi` carrega sob demanda `tinyFaceDetector`, `faceLandmark68Net` e `faceRecognitionNet`. A URL agora pode ser definida por `VITE_FACE_MODEL_URL`, com padrão `/models`; `VITE_*` é incorporado ao bundle e não pode conter segredos.
- A cópia local de `public/models` contém manifests e shards versionados (~7,2 MB); ela não é a distribuição de modelos de produção (~30 GB). O `.dockerignore` exclui o diretório da imagem e o Vite copia apenas arquivos públicos de primeiro nível, não os modelos. Em produção, os modelos devem ser hospedados separadamente pelo Load Balancer em `/models/`.
- O acesso à câmera usa `getUserMedia`. Em produção, navegador exige contexto seguro: publique o domínio do Load Balancer com HTTPS e certificado válido. Não é possível validar câmera sem domínio, certificado e navegador reais.
- `face-api.js` é importado dinamicamente no hook de biometria. As versões travadas de Axios e React Router foram atualizadas dentro das faixas declaradas; `node-fetch` 2.7.0 é fixado por override apenas para a dependência antiga do TensorFlow. React e Vite não foram trocados.

## Arquivos alterados nesta revisão

- `nginx.conf`: fallback SPA, compressão, cache imutável para arquivos versionados e cache curto para arquivos estáticos não versionados.
- `src/hooks/useFaceApi.js`, `src/hooks/useCapturaBiometrica.js` e `src/components/features/biometria/CapturaBiometrica.jsx`: carregamento sob demanda, nova tentativa explícita, feedback de falhas e prevenção de carregamentos repetidos de modelos já carregados.
- `src/components/features/autenticacao/LoginForm.jsx`: mensagens seguras para indisponibilidade, falha de autenticação e erros inesperados.
- `eslint.config.js`, `src/provider/routes.jsx` e `src/provider/routeComponents.jsx`: configuração flat válida e separação dos componentes de rota para permitir Fast Refresh.
- `package.json` e `package-lock.json`: atualização compatível de dependências vulneráveis e override transitivo do `node-fetch`.
- Os arquivos sinalizados pelo lint tiveram imports/valores não usados removidos, dependências dos hooks corrigidas e erros de presença apresentados na tela.

O `Dockerfile`, `.dockerignore` e `.env.example` foram revisados e não precisaram de alterações; mantêm o build multi-stage, excluem modelos e preservam as URLs `/api` e `/models`. `vite.config.js` recebeu somente a importação explícita do módulo Node `process` para satisfazer o lint.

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

- `npm ci`, `npm run lint` completo, `npm run build` e `npm audit --omit=dev` passaram numa cópia temporária limpa, sem erros de lint e com zero vulnerabilidades reportadas.
- A instalação `npm ci` no diretório sincronizado pelo OneDrive falhou com `EPERM` ao substituir o binário nativo do Lightning CSS; a instalação limpa temporária confirmou o `package-lock.json`.
- O build gerou 43 arquivos (~2,10 MB). Um sentinel em `public/models` não foi copiado para `dist`; `face-api.js` fica em um chunk separado de ~664 kB, referenciado pelo módulo biométrico e não pelo bundle principal. O Vite ainda avisa que esse chunk lazy excede 500 kB.
- Dependências verificadas no lockfile: Axios 1.22.0, React Router DOM 7.18.7 e `node-fetch` 2.7.0 via override de `@tensorflow/tfjs-core`.
- O teste da imagem Docker, a sintaxe/execução real do Nginx e as rotas SPA não foram executados porque o daemon Docker não estava disponível.
- Os testes do domínio público, `/api/`, `/models/`, HTTPS/câmera e redundância entre Web01/Web02 exigem acesso à infraestrutura AWS e ainda precisam ser feitos.
