import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { atualizarStatusOcorrencia, detalharOcorrencia } from '../api/ocorrencias';
import StatusBadge from '../components/StatusBadge';
import { usePolling } from '../hooks/usePolling';

const ACTION_LABELS = {
  andamento: 'Iniciar atendimento',
  finalizado: 'Finalizar ocorrencia',
};

function formatTimestamp(value) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function IncidentDetailScreen({ role, roleConfig }) {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);

  async function loadIncident() {
    try {
      const payload = await detalharOcorrencia(id);
      setIncident(payload.data);
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  useEffect(() => {
    setNote('');
  }, [id]);

  usePolling(loadIncident, 5000, [id]);

  if (!incident && error) {
    return (
      <section className="screen-grid">
        <div className="panel">
          <p className="feedback-line is-error">{error}</p>
        </div>
      </section>
    );
  }

  if (!incident) {
    return (
      <section className="screen-grid">
        <div className="panel">
          <p className="empty-copy">Carregando detalhe da ocorrencia...</p>
        </div>
      </section>
    );
  }

  const canAdvance = role !== 'porteiro' && Boolean(incident.proximoStatus);

  async function handleAdvanceStatus() {
    if (!incident.proximoStatus) {
      return;
    }

    setUpdating(true);

    try {
      await atualizarStatusOcorrencia(id, {
        status: incident.proximoStatus,
        observacao: note,
        atorRole: role,
        atorNome: roleConfig.operador,
      });
      setNote('');
      await loadIncident();
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setUpdating(false);
    }
  }

  return (
    <section className="screen-grid">
      <div className="panel panel-span-2">
        <div className="panel__header">
          <div>
            <p className="eyebrow">Ocorrencia #{incident.id}</p>
            <h2>{incident.tipo}</h2>
          </div>
          <StatusBadge status={incident.status} />
        </div>

        <div className="detail-grid">
          <div className="detail-card">
            <span className="eyebrow">Descricao</span>
            <p>{incident.descricao || 'Sem descricao registrada.'}</p>
          </div>
          <div className="detail-card">
            <span className="eyebrow">Criada em</span>
            <p>{formatTimestamp(incident.criadoEm)}</p>
          </div>
          <div className="detail-card">
            <span className="eyebrow">Latitude</span>
            <p>{incident.latitude ?? 'Nao informada'}</p>
          </div>
          <div className="detail-card">
            <span className="eyebrow">Longitude</span>
            <p>{incident.longitude ?? 'Nao informada'}</p>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel__header">
          <div>
            <p className="eyebrow">Acao operacional</p>
            <h3>Proximo passo</h3>
          </div>
        </div>

        {canAdvance ? (
          <div className="form-stack">
            <label>
              <span>Observacao</span>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows="4"
                placeholder="Ex: equipe no local, area isolada"
              />
            </label>

            <button className="primary-button" type="button" disabled={updating} onClick={handleAdvanceStatus}>
              {updating ? 'Atualizando...' : ACTION_LABELS[incident.proximoStatus]}
            </button>
          </div>
        ) : (
          <p className="empty-copy">
            {incident.proximoStatus
              ? 'Troca de status restrita ao perfil operacional.'
              : 'Fluxo encerrado. Nao ha proximo status para esta ocorrencia.'}
          </p>
        )}

        {error ? <p className="feedback-line is-error">{error}</p> : null}
      </div>

      <div className="panel">
        <div className="panel__header">
          <div>
            <p className="eyebrow">Historico</p>
            <h3>Linha do tempo</h3>
          </div>
        </div>

        <ol className="timeline">
          {incident.historico.map((entry) => (
            <li key={entry.id} className="timeline__item">
              <div className="timeline__dot" />
              <div className="timeline__content">
                <strong>{entry.acao === 'criada' ? 'Ocorrencia criada' : 'Status atualizado'}</strong>
                <p>
                  {entry.statusAnterior
                    ? `${entry.statusAnterior} -> ${entry.statusNovo}`
                    : `Status inicial: ${entry.statusNovo}`}
                </p>
                <p>{entry.observacao || 'Sem observacao adicional.'}</p>
                <span>
                  {entry.atorNome || entry.atorRole} • {formatTimestamp(entry.criadoEm)}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default IncidentDetailScreen;
