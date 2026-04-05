const { query, withTransaction } = require('../config/database');
const AppError = require('../utils/appError');
const { canTransition, getNextStatus, normalizeStatus } = require('../utils/statusFlow');
const realtimeService = require('./realtimeService');

function toNumberOrNull(value) {
  return value === null || value === undefined ? null : Number(value);
}

function sanitizeText(value) {
  return typeof value === 'string' ? value.trim() : null;
}

function sanitizeRole(value) {
  return sanitizeText(value)?.toLowerCase() || null;
}

function formatOccurrence(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    tipo: row.tipo,
    descricao: row.descricao,
    status: row.status,
    latitude: toNumberOrNull(row.latitude),
    longitude: toNumberOrNull(row.longitude),
    criadoEm: row.criado_em instanceof Date ? row.criado_em.toISOString() : row.criado_em,
    proximoStatus: getNextStatus(row.status),
  };
}

function formatHistory(row) {
  return {
    id: row.id,
    ocorrenciaId: row.ocorrencia_id,
    acao: row.acao,
    statusAnterior: row.status_anterior,
    statusNovo: row.status_novo,
    observacao: row.observacao,
    atorRole: row.ator_role,
    atorNome: row.ator_nome,
    criadoEm: row.criado_em instanceof Date ? row.criado_em.toISOString() : row.criado_em,
  };
}

async function listIncidents(filters) {
  const conditions = [];
  const values = [];
  let parameterIndex = 1;

  if (filters.status) {
    conditions.push(`status = $${parameterIndex}`);
    values.push(normalizeStatus(filters.status));
    parameterIndex += 1;
  }

  if (filters.tipo) {
    conditions.push(`tipo ILIKE $${parameterIndex}`);
    values.push(filters.tipo.trim());
    parameterIndex += 1;
  }

  if (filters.search) {
    const searchValue = `%${filters.search.trim()}%`;
    conditions.push(`(tipo ILIKE $${parameterIndex} OR COALESCE(descricao, '') ILIKE $${parameterIndex})`);
    values.push(searchValue);
    parameterIndex += 1;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limit = Math.min(Math.max(Number(filters.limit) || 20, 1), 100);
  const offset = Math.max(Number(filters.offset) || 0, 0);

  const totalResult = await query(`SELECT COUNT(*)::int AS total FROM ocorrencias ${whereClause}`, values);
  const incidentsResult = await query(
    `
      SELECT id, tipo, descricao, status, latitude, longitude, criado_em
      FROM ocorrencias
      ${whereClause}
      ORDER BY criado_em DESC, id DESC
      LIMIT $${parameterIndex}
      OFFSET $${parameterIndex + 1}
    `,
    [...values, limit, offset]
  );

  return {
    items: incidentsResult.rows.map(formatOccurrence),
    meta: {
      total: totalResult.rows[0].total,
      limit,
      offset,
    },
  };
}

async function getIncidentById(id) {
  const incidentResult = await query(
    `
      SELECT id, tipo, descricao, status, latitude, longitude, criado_em
      FROM ocorrencias
      WHERE id = $1
    `,
    [id]
  );

  if (incidentResult.rowCount === 0) {
    throw new AppError('Ocorrencia nao encontrada.', 404);
  }

  const historyResult = await query(
    `
      SELECT id, ocorrencia_id, acao, status_anterior, status_novo, observacao, ator_role, ator_nome, criado_em
      FROM ocorrencia_historico
      WHERE ocorrencia_id = $1
      ORDER BY criado_em ASC, id ASC
    `,
    [id]
  );

  return {
    ...formatOccurrence(incidentResult.rows[0]),
    historico: historyResult.rows.map(formatHistory),
  };
}

async function createIncident(payload) {
  const result = await withTransaction(async (client) => {
    const incidentInsertResult = await client.query(
      `
        INSERT INTO ocorrencias (tipo, descricao, status, latitude, longitude)
        VALUES ($1, $2, 'pendente', $3, $4)
        RETURNING id, tipo, descricao, status, latitude, longitude, criado_em
      `,
      [
        sanitizeText(payload.tipo),
        sanitizeText(payload.descricao),
        payload.latitude === undefined ? null : Number(payload.latitude),
        payload.longitude === undefined ? null : Number(payload.longitude),
      ]
    );

    const incident = incidentInsertResult.rows[0];

    const historyInsertResult = await client.query(
      `
        INSERT INTO ocorrencia_historico (
          ocorrencia_id,
          acao,
          status_anterior,
          status_novo,
          observacao,
          ator_role,
          ator_nome
        )
        VALUES ($1, 'criada', NULL, $2, $3, $4, $5)
        RETURNING id, ocorrencia_id, acao, status_anterior, status_novo, observacao, ator_role, ator_nome, criado_em
      `,
      [
        incident.id,
        incident.status,
        sanitizeText(payload.descricao),
        sanitizeRole(payload.atorRole),
        sanitizeText(payload.atorNome),
      ]
    );

    return {
      ocorrencia: formatOccurrence(incident),
      historico: formatHistory(historyInsertResult.rows[0]),
    };
  });

  await realtimeService.publish('incident.created', result);
  return result;
}

async function updateIncidentStatus(id, payload) {
  const normalizedStatus = normalizeStatus(payload.status);

  const result = await withTransaction(async (client) => {
    const currentResult = await client.query(
      `
        SELECT id, tipo, descricao, status, latitude, longitude, criado_em
        FROM ocorrencias
        WHERE id = $1
        FOR UPDATE
      `,
      [id]
    );

    if (currentResult.rowCount === 0) {
      throw new AppError('Ocorrencia nao encontrada.', 404);
    }

    const currentIncident = currentResult.rows[0];

    if (currentIncident.status === normalizedStatus) {
      throw new AppError('A ocorrencia ja esta nesse status.', 409);
    }

    if (!canTransition(currentIncident.status, normalizedStatus)) {
      throw new AppError(
        `Transicao invalida. Fluxo permitido: pendente -> andamento -> finalizado. Atual: ${currentIncident.status}, solicitado: ${normalizedStatus}.`,
        409
      );
    }

    const updatedResult = await client.query(
      `
        UPDATE ocorrencias
        SET status = $2
        WHERE id = $1
        RETURNING id, tipo, descricao, status, latitude, longitude, criado_em
      `,
      [id, normalizedStatus]
    );

    const updatedIncident = updatedResult.rows[0];

    const historyResult = await client.query(
      `
        INSERT INTO ocorrencia_historico (
          ocorrencia_id,
          acao,
          status_anterior,
          status_novo,
          observacao,
          ator_role,
          ator_nome
        )
        VALUES ($1, 'status_alterado', $2, $3, $4, $5, $6)
        RETURNING id, ocorrencia_id, acao, status_anterior, status_novo, observacao, ator_role, ator_nome, criado_em
      `,
      [
        id,
        currentIncident.status,
        normalizedStatus,
        sanitizeText(payload.observacao),
        sanitizeRole(payload.atorRole),
        sanitizeText(payload.atorNome),
      ]
    );

    return {
      ocorrencia: formatOccurrence(updatedIncident),
      historico: formatHistory(historyResult.rows[0]),
    };
  });

  await realtimeService.publish('incident.updated', result);
  return result;
}

module.exports = {
  listIncidents,
  getIncidentById,
  createIncident,
  updateIncidentStatus,
};
