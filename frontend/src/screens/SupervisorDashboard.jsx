import { useState } from 'react';
import { buscarResumoDashboard } from '../api/dashboard';
import { listarOcorrencias } from '../api/ocorrencias';
import IncidentCard from '../components/IncidentCard';
import MetricCard from '../components/MetricCard';
import { usePolling } from '../hooks/usePolling';

const FILTER_OPTIONS = [
  { id: '', label: 'Todos' },
  { id: 'pendente', label: 'Pendentes' },
  { id: 'andamento', label: 'Em andamento' },
  { id: 'finalizado', label: 'Finalizados' },
];

function SupervisorDashboard() {
  const [summary, setSummary] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [error, setError] = useState('');

  async function loadDashboard() {
    try {
      const [summaryPayload, incidentPayload] = await Promise.all([
        buscarResumoDashboard(),
        listarOcorrencias({ limit: 20, status: statusFilter || undefined }),
      ]);

      setSummary(summaryPayload.data);
      setIncidents(incidentPayload.data);
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  usePolling(loadDashboard, 5000, [statusFilter]);

  return (
    <section className="screen-grid">
      <div className="metrics-grid panel-span-2">
        <MetricCard
          label="Volume total"
          value={summary?.totais.total ?? '--'}
          hint="ocorrencias registradas"
        />
        <MetricCard
          label="Pendentes"
          value={summary?.totais.pendentes ?? '--'}
          accent="orange"
          hint="aguardando despacho"
        />
        <MetricCard
          label="Em andamento"
          value={summary?.totais.emAndamento ?? '--'}
          accent="red"
          hint="atendimento em campo"
        />
        <MetricCard
          label="Resposta media"
          value={
            summary ? `${summary.tempoMedioPrimeiroAtendimentoMinutos.toFixed(1)} min` : '--'
          }
          accent="green"
          hint="do registro ao primeiro atendimento"
        />
      </div>

      <div className="panel">
        <div className="panel__header">
          <div>
            <p className="eyebrow">Visao gerencial</p>
            <h2>Resumo operacional</h2>
          </div>
        </div>

        <div className="quick-actions">
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.id || 'todos'}
              type="button"
              className={`quick-chip ${statusFilter === option.id ? 'is-active' : ''}`}
              onClick={() => setStatusFilter(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="type-list">
          {(summary?.volumePorTipo || []).map((item) => (
            <div key={item.tipo} className="type-list__row">
              <span>{item.tipo}</span>
              <strong>{item.total}</strong>
            </div>
          ))}
        </div>

        {error ? <p className="feedback-line is-error">{error}</p> : null}
      </div>

      <div className="panel">
        <div className="panel__header">
          <div>
            <p className="eyebrow">Fila filtrada</p>
            <h3>Ocorrencias recentes</h3>
          </div>
        </div>

        <div className="card-stack">
          {incidents.length > 0 ? (
            incidents.map((incident) => <IncidentCard key={incident.id} incident={incident} compact />)
          ) : (
            <p className="empty-copy">Nenhuma ocorrencia encontrada para este filtro.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default SupervisorDashboard;
