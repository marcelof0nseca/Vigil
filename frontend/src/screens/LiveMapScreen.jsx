import { useState } from 'react';
import { listarPosicoesAgentes } from '../api/agentes';
import { listarOcorrencias } from '../api/ocorrencias';
import IncidentCard from '../components/IncidentCard';
import LiveMap from '../components/LiveMap';
import { usePolling } from '../hooks/usePolling';

function LiveMapScreen() {
  const [incidents, setIncidents] = useState([]);
  const [agents, setAgents] = useState([]);
  const [error, setError] = useState('');

  async function loadMapData() {
    try {
      const [incidentPayload, agentPayload] = await Promise.all([
        listarOcorrencias({ limit: 20 }),
        listarPosicoesAgentes(),
      ]);

      setIncidents(incidentPayload.data);
      setAgents(agentPayload.data);
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  usePolling(loadMapData, 5000, []);

  return (
    <section className="screen-grid">
      <div className="panel panel-span-2">
        <div className="panel__header">
          <div>
            <p className="eyebrow">Mapa ao vivo</p>
            <h2>Teatro operacional</h2>
          </div>

          <div className="legend-row">
            <span className="legend-pill legend-incident">Incidente</span>
            <span className="legend-pill legend-agent">Agente</span>
          </div>
        </div>

        <LiveMap incidents={incidents} agents={agents} />
        {error ? <p className="feedback-line is-error">{error}</p> : null}
      </div>

      <div className="panel">
        <div className="panel__header">
          <div>
            <p className="eyebrow">Fila tatica</p>
            <h3>Ocorrencias monitoradas</h3>
          </div>
        </div>

        <div className="card-stack">
          {incidents.length > 0 ? (
            incidents.map((incident) => <IncidentCard key={incident.id} incident={incident} compact />)
          ) : (
            <p className="empty-copy">Nenhuma ocorrencia com posicao disponivel.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default LiveMapScreen;
