const { isValidStatus } = require('./statusFlow');

const ALLOWED_ROLES = ['porteiro', 'agente', 'supervisor', 'admin'];

function isBlank(value) {
  return typeof value !== 'string' || value.trim().length === 0;
}

function isProvided(value) {
  return value !== undefined && value !== null && value !== '';
}

function isNumeric(value) {
  return Number.isFinite(Number(value));
}

function validateRole(value, errors) {
  if (isBlank(value)) {
    errors.push('atorRole e obrigatorio.');
    return;
  }

  const normalizedRole = value.trim().toLowerCase();
  if (!ALLOWED_ROLES.includes(normalizedRole)) {
    errors.push(`atorRole invalido. Use: ${ALLOWED_ROLES.join(', ')}.`);
  }
}

function validateIncidentId(req) {
  const errors = [];
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    errors.push('O parametro id deve ser um inteiro positivo.');
  }

  return errors;
}

function validateCreateIncident(req) {
  const errors = [];
  const { tipo, descricao, latitude, longitude, atorRole, atorNome } = req.body || {};

  if (isBlank(tipo)) {
    errors.push('tipo e obrigatorio.');
  }

  if (isProvided(descricao) && typeof descricao !== 'string') {
    errors.push('descricao deve ser um texto.');
  }

  if (isProvided(atorNome) && typeof atorNome !== 'string') {
    errors.push('atorNome deve ser um texto.');
  }

  if (isProvided(latitude) && !isNumeric(latitude)) {
    errors.push('latitude deve ser numerica.');
  }

  if (isProvided(longitude) && !isNumeric(longitude)) {
    errors.push('longitude deve ser numerica.');
  }

  if (isProvided(latitude) !== isProvided(longitude)) {
    errors.push('latitude e longitude devem ser enviadas juntas.');
  }

  validateRole(atorRole, errors);

  return errors;
}

function validateStatusUpdate(req) {
  const errors = validateIncidentId(req);
  const { status, observacao, atorRole, atorNome } = req.body || {};

  if (!isValidStatus(status)) {
    errors.push('status invalido. Use: pendente, andamento ou finalizado.');
  }

  if (isProvided(observacao) && typeof observacao !== 'string') {
    errors.push('observacao deve ser um texto.');
  }

  if (isProvided(atorNome) && typeof atorNome !== 'string') {
    errors.push('atorNome deve ser um texto.');
  }

  validateRole(atorRole, errors);

  return errors;
}

function validateListQuery(req) {
  const errors = [];
  const { status, limit, offset } = req.query;

  if (isProvided(status) && !isValidStatus(status)) {
    errors.push('Filtro status invalido.');
  }

  if (isProvided(limit) && (!Number.isInteger(Number(limit)) || Number(limit) <= 0)) {
    errors.push('limit deve ser um inteiro positivo.');
  }

  if (isProvided(offset) && (!Number.isInteger(Number(offset)) || Number(offset) < 0)) {
    errors.push('offset deve ser zero ou um inteiro positivo.');
  }

  return errors;
}

module.exports = {
  ALLOWED_ROLES,
  validateIncidentId,
  validateCreateIncident,
  validateStatusUpdate,
  validateListQuery,
};
