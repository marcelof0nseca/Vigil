const assert = require('node:assert/strict');

const app = require('../src/app');
const { pool } = require('../src/config/database');

let server;
let baseUrl;
const createdOccurrenceIds = new Set();

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json();
  return { response, data };
}

async function createIncident(overrides = {}) {
  const payload = {
    tipo: `Teste-${Date.now()}`,
    descricao: 'Ocorrencia criada durante o teste automatizado.',
    latitude: -3.7319,
    longitude: -38.5267,
    atorRole: 'porteiro',
    atorNome: 'Teste API',
    ...overrides,
  };

  const result = await request('/ocorrencias', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  if (result.data?.data?.ocorrencia?.id) {
    createdOccurrenceIds.add(result.data.data.ocorrencia.id);
  }

  return result;
}

async function runTest(name, handler) {
  try {
    await handler();
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);
    throw error;
  }
}

async function cleanup() {
  if (createdOccurrenceIds.size > 0) {
    const ids = Array.from(createdOccurrenceIds);
    await pool.query('DELETE FROM ocorrencia_historico WHERE ocorrencia_id = ANY($1::int[])', [ids]);
    await pool.query('DELETE FROM ocorrencias WHERE id = ANY($1::int[])', [ids]);
  }

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  await pool.end();
}

async function main() {
  server = app.listen(0);

  await new Promise((resolve) => {
    server.once('listening', resolve);
  });

  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;

  await runTest('POST /ocorrencias cria uma ocorrencia e grava historico inicial', async () => {
    const { response, data } = await createIncident();

    assert.equal(response.status, 201);
    assert.equal(data.success, true);
    assert.equal(data.data.ocorrencia.status, 'pendente');
    assert.equal(data.data.historico.statusNovo, 'pendente');

    const detailResult = await request(`/ocorrencias/${data.data.ocorrencia.id}`);

    assert.equal(detailResult.response.status, 200);
    assert.equal(detailResult.data.data.historico.length, 1);
  });

  await runTest('POST /ocorrencias rejeita payload invalido', async () => {
    const { response, data } = await request('/ocorrencias', {
      method: 'POST',
      body: JSON.stringify({
        descricao: 'Sem tipo',
        atorRole: 'porteiro',
      }),
    });

    assert.equal(response.status, 400);
    assert.equal(data.success, false);
  });

  await runTest('PATCH /ocorrencias/:id/status respeita o fluxo de status', async () => {
    const created = await createIncident({ tipo: `Fluxo-${Date.now()}` });
    const incidentId = created.data.data.ocorrencia.id;

    const firstUpdate = await request(`/ocorrencias/${incidentId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({
        status: 'andamento',
        observacao: 'Equipe deslocada.',
        atorRole: 'agente',
        atorNome: 'Equipe Alfa',
      }),
    });

    assert.equal(firstUpdate.response.status, 200);
    assert.equal(firstUpdate.data.data.ocorrencia.status, 'andamento');

    const invalidJump = await createIncident({ tipo: `Salto-${Date.now()}` });
    const invalidId = invalidJump.data.data.ocorrencia.id;

    const invalidUpdate = await request(`/ocorrencias/${invalidId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({
        status: 'finalizado',
        observacao: 'Tentando pular etapa.',
        atorRole: 'agente',
      }),
    });

    assert.equal(invalidUpdate.response.status, 409);
    assert.equal(invalidUpdate.data.success, false);
  });

  await runTest('GET /dashboard/resumo responde com metricas numericas', async () => {
    const { response, data } = await request('/dashboard/resumo');

    assert.equal(response.status, 200);
    assert.equal(data.success, true);
    assert.equal(typeof data.data.totais.total, 'number');
    assert.equal(typeof data.data.tempoMedioPrimeiroAtendimentoMinutos, 'number');
    assert.ok(Array.isArray(data.data.volumePorTipo));
  });
}

main()
  .then(cleanup)
  .catch(async (error) => {
    console.error(error);
    await cleanup();
    process.exitCode = 1;
  });
