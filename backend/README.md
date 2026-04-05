# Backend Vigil

API Express conectada ao PostgreSQL local para registrar, acompanhar e auditar ocorrencias operacionais.

## Estrutura

```text
backend/
  src/
    app.js
    server.js
    config/
    controllers/
    routes/
    services/
    middlewares/
    utils/
  database/
    migrations/
    runMigrations.js
  tests/
  .env
  .env.example
```

## O que cada arquivo faz

- `src/app.js`: monta o Express, CORS, parser JSON, rota raiz, rotas da API e tratamento global de erros.
- `src/server.js`: sobe o servidor HTTP depois de validar a conexao com o PostgreSQL.
- `src/config/env.js`: carrega `.env` e centraliza variaveis de ambiente.
- `src/config/database.js`: cria o pool do PostgreSQL e expoe helpers de query e transacao.
- `src/controllers/*.js`: traduz requisicao HTTP em chamadas de servico e respostas JSON.
- `src/routes/*.js`: organiza os endpoints por contexto (`ocorrencias`, `dashboard`, `agentes`).
- `src/services/incidentService.js`: regra principal de negocio para criar, listar, detalhar e atualizar ocorrencias.
- `src/services/dashboardService.js`: calcula indicadores do supervisor.
- `src/services/agentService.js`: fornece posicoes placeholder dos agentes para o mapa.
- `src/services/realtimeService.js`: prepara eventos padronizados para a futura camada WebSocket.
- `src/middlewares/validateRequest.js`: executa validacoes de entrada e devolve erros claros.
- `src/middlewares/errorHandler.js`: normaliza erros operacionais e internos.
- `src/utils/statusFlow.js`: define o fluxo `pendente -> andamento -> finalizado`.
- `src/utils/incidentValidation.js`: valida payloads e filtros das rotas.
- `database/migrations/001_ocorrencia_historico.sql`: cria a tabela de historico e reforca constraints e indexes.
- `database/runMigrations.js`: aplica migracoes SQL ainda nao executadas.
- `tests/api.test.js`: smoke tests HTTP reais contra o app.

## Endpoints

- `GET /health`: status tecnico simples da API.
- `POST /ocorrencias`: cria uma ocorrencia e grava o primeiro evento de historico.
- `GET /ocorrencias`: lista ocorrencias com filtros `status`, `tipo`, `search`, `limit` e `offset`.
- `GET /ocorrencias/:id`: devolve detalhes da ocorrencia com `historico[]`.
- `PATCH /ocorrencias/:id/status`: avanca o fluxo operacional com validacao de transicao.
- `GET /dashboard/resumo`: devolve totais, volume diario, media de primeiro atendimento e ranking por tipo.
- `GET /agentes/posicoes`: devolve posicoes placeholder para o mapa.

## Como rodar

```bash
npm install
npm run migrate
npm start
```

## Como testar

```bash
npm test
```
