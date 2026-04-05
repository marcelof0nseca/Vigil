
<p align="center">
  <img src="frontend/public/vigil-logo.png" alt="Logo da Vigil" width="220" />
</p>

<p align="center">
  <strong>Plataforma de gestão de ocorrências para segurança privada</strong>
</p>

---

Plataforma SaaS mobile-first para gestão de ocorrências em segurança privada, inspirada em uma operação de despacho em tempo real. O objetivo do projeto é transformar comunicação dispersa por rádio, telefone e mensagens em um fluxo operacional estruturado, rastreável e rápido.

## Visão do produto

O Vigil foi pensado para condomínios, portarias, equipes táticas e supervisão operacional.

Com o MVP atual, o sistema permite:

- registrar ocorrências com rapidez
- acompanhar fila operacional em tempo real por polling
- visualizar incidentes em mapa com OpenStreetMap
- avançar o status operacional com regras claras
- manter histórico com timestamps
- acompanhar métricas básicas de operação

Fluxo de status suportado:

`pendente -> andamento -> finalizado`

## Stack do projeto

### Backend

- Node.js
- Express
- PostgreSQL local
- `pg`
- `dotenv`

### Frontend

- React
- Vite
- React Router
- Leaflet
- React Leaflet

## Estrutura do repositório

```text
Vigil-repo/
  backend/
    src/
    database/
    tests/
    README.md
  frontend/
    src/
    README.md
  README.md
```

## Principais funcionalidades do MVP

### Operação

- criação de ocorrências pela portaria
- listagem e filtro de ocorrências
- detalhe da ocorrência com linha do tempo
- atualização de status com validação de fluxo
- posições placeholder de agentes
- estrutura preparada para futura camada WebSocket

### Supervisão

- total de ocorrências
- ocorrências pendentes, em andamento e finalizadas
- volume criado no dia
- tempo médio do primeiro atendimento
- ranking por tipo de ocorrência

### Interface

- layout mobile-first
- troca de perfil local entre `Porteiro`, `Agente` e `Supervisor`
- navegação rasa e objetiva
- mapa operacional com incidentes e agentes
- feedback visual rápido para ações críticas

## Banco de dados

O projeto usa PostgreSQL local e hoje está configurado para trabalhar com o banco:

`vigil_db`

Tabela base já utilizada:

- `ocorrencias`

Tabela de apoio criada pelo MVP:

- `ocorrencia_historico`

Migração aplicada:

- `backend/database/migrations/001_ocorrencia_historico.sql`

## API principal

Endpoints disponíveis no backend:

- `GET /health`
- `POST /ocorrencias`
- `GET /ocorrencias`
- `GET /ocorrencias/:id`
- `PATCH /ocorrencias/:id/status`
- `GET /dashboard/resumo`
- `GET /agentes/posicoes`

## Como rodar o projeto

### 1. Backend

Entre na pasta do backend:

```bash
cd backend
```

Instale as dependências:

```bash
npm install
```

Execute as migrações:

```bash
npm run migrate
```

Inicie a API:

```bash
npm start
```

Modo desenvolvimento:

```bash
npm run dev
```

### 2. Frontend

Em outro terminal, entre na pasta do frontend:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install
```

Rode a interface:

```bash
npm run dev
```

Build de produção:

```bash
npm run build
```

## Variáveis de ambiente

### Backend

Arquivo: `backend/.env`

Exemplo:

```env
PORT=3000
FRONTEND_URL=http://localhost:5173
DB_HOST=localhost
DB_PORT=5432
DB_NAME=vigil_db
DB_USER=postgres
DB_PASSWORD=sua_senha
DEFAULT_MAP_LAT=-3.7319
DEFAULT_MAP_LNG=-38.5267
```

### Frontend

Arquivo: `frontend/.env`

Exemplo:

```env
VITE_API_URL=http://localhost:3000
```

## Scripts úteis

### Backend

- `npm start`: sobe a API
- `npm run dev`: sobe a API com watch
- `npm run migrate`: aplica as migrações SQL
- `npm test`: roda o smoke test da API

### Frontend

- `npm run dev`: sobe a interface Vite
- `npm run build`: gera o build de produção
- `npm run preview`: abre preview do build

## Fluxo de uso

### Porteiro

- cria a ocorrência
- informa tipo, descrição e coordenadas se disponíveis
- acompanha a fila ao vivo

### Agente

- abre o detalhe da ocorrência
- move o status de `pendente` para `andamento`
- conclui de `andamento` para `finalizado`

### Supervisor

- acompanha mapa e fila operacional
- monitora indicadores
- filtra ocorrências por status

## Testes e verificação

Validações já verificadas no projeto:

- criação de ocorrência válida
- rejeição de payload inválido
- bloqueio de transições de status incorretas
- cálculo de resumo operacional
- build de produção do frontend

## Documentação complementar

- Backend: [backend/README.md](backend/README.md)
- Frontend: [frontend/README.md](frontend/README.md)

## Próximos passos

- autenticação real por perfil
- WebSocket para atualização em tempo real
- cadastro persistente de agentes
- lógica de despacho por proximidade
- filtros operacionais mais avançados
- analytics históricos e relatórios

## Status do projeto

MVP funcional para uso local, com backend e frontend integrados, estrutura limpa para aprendizado e base pronta para evoluir para uma operação mais robusta.
