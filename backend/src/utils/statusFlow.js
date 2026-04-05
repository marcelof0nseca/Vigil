const STATUS_SEQUENCE = ['pendente', 'andamento', 'finalizado'];

const ALLOWED_NEXT_STATUS = {
  pendente: ['andamento'],
  andamento: ['finalizado'],
  finalizado: [],
};

function normalizeStatus(status) {
  return typeof status === 'string' ? status.trim().toLowerCase() : '';
}

function isValidStatus(status) {
  return STATUS_SEQUENCE.includes(normalizeStatus(status));
}

function getNextStatus(status) {
  const [nextStatus] = ALLOWED_NEXT_STATUS[normalizeStatus(status)] || [];
  return nextStatus || null;
}

function canTransition(currentStatus, nextStatus) {
  const normalizedCurrentStatus = normalizeStatus(currentStatus);
  const normalizedNextStatus = normalizeStatus(nextStatus);

  return (ALLOWED_NEXT_STATUS[normalizedCurrentStatus] || []).includes(normalizedNextStatus);
}

module.exports = {
  STATUS_SEQUENCE,
  ALLOWED_NEXT_STATUS,
  normalizeStatus,
  isValidStatus,
  getNextStatus,
  canTransition,
};
