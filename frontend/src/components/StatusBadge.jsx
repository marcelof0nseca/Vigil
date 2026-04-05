const STATUS_LABELS = {
  pendente: 'Pendente',
  andamento: 'Em andamento',
  finalizado: 'Finalizado',
};

function StatusBadge({ status }) {
  return <span className={`status-badge status-${status}`}>{STATUS_LABELS[status] || status}</span>;
}

export default StatusBadge;
