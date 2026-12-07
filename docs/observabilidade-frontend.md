# Telemetria de erros do front-end

O front-end captura erros globais, rejeições não tratadas e falhas de renderização React. O envio é opcional e só é ativado quando `VITE_ERROR_REPORT_URL` contém um endpoint que aceite `POST` JSON.

## Privacidade do evento

O payload contém somente `source`, `name`, `message` e `occurredAt`. Antes do envio, o código mascara tokens Bearer/JWT, endereços de e-mail e sequências numéricas longas. Stack trace, URL, usuário, sessão, corpo de requisição, dados de presença e biometria não são enviados. A requisição não inclui credenciais ou cookies.

O endpoint deve aplicar retenção limitada, controle de acesso e descarte de eventos inválidos. Para um endpoint em outra origem, o serviço precisa permitir CORS para a origem do front-end. O valor é incorporado no build; cada ambiente deve definir a URL do coletor antes de gerar a imagem.

Exemplo de payload:

```json
{
  "source": "react.error-boundary",
  "name": "TypeError",
  "message": "Cannot read properties of undefined",
  "occurredAt": "2026-12-07T12:00:00.000Z"
}
```

Sem endpoint configurado, o front-end não envia telemetria. A tela de recuperação da Error Boundary continua ativa.
