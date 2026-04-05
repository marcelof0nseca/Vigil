import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';

function formatTimestamp(value) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function IncidentCard({ incident, compact = false }) {
  return (
    <article className={`incident-card ${compact ? 'is-compact' : ''}`}>
      <div className="incident-card__header">
        <div>
          <p className="eyebrow">Ocorrencia #{incident.id}</p>
          <h3>{incident.tipo}</h3>
        </div>
        <StatusBadge status={incident.status} />
      </div>

      <p className="incident-card__description">
        {incident.descricao || 'Sem descricao registrada.'}
      </p>

      <div className="incident-card__footer">
        <span>{formatTimestamp(incident.criadoEm)}</span>
        <Link className="text-link" to={`/ocorrencias/${incident.id}`}>
          Abrir detalhe
        </Link>
      </div>
    </article>
  );
}

export default IncidentCard;
