# Frontend Vigil

Interface React mobile-first para registrar ocorrencias, acompanhar mapa ao vivo e monitorar indicadores operacionais.

## Estrutura

```text
frontend/
  src/
    app/
    api/
    components/
    hooks/
    screens/
    styles/
```

## O que cada pasta faz

- `src/app`: ponto central do roteamento e composicao da interface.
- `src/api`: clientes HTTP para `ocorrencias`, `dashboard` e `agentes`.
- `src/components`: blocos reutilizaveis como shell, mapa, cards, badges e seletor de perfil.
- `src/hooks`: polling simples e persistencia do perfil ativo.
- `src/screens`: telas principais do MVP (`Porteiro`, `Mapa`, `Ocorrencia`, `Supervisor`).
- `src/styles`: tema visual, layout, grid e componentes base.

## Como rodar

```bash
npm install
npm run dev
```

## Fluxo do app

- `Porteiro`: cria ocorrencia rapido e acompanha a fila ao vivo.
- `Mapa`: mostra incidentes com coordenadas e posicoes placeholder dos agentes.
- `Ocorrencia`: detalha status, linha do tempo e acao operacional.
- `Supervisor`: exibe indicadores, filtros e volume por tipo.
