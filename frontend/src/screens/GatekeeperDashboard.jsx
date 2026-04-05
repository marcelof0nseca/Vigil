import { useMemo, useState } from 'react';
import { criarOcorrencia, listarOcorrencias } from '../api/ocorrencias';
import IncidentCard from '../components/IncidentCard';
import { usePolling } from '../hooks/usePolling';

const QUICK_TYPES = ['Intrusao', 'Acesso suspeito', 'Barulho', 'Panico'];

function GatekeeperDashboard({ roleConfig }) {
  const [incidents, setIncidents] = useState([]);
  const [meta, setMeta] = useState({ total: 0 });
  const [error, setError] = useState('');
  const [submitState, setSubmitState] = useState({ loading: false, message: '' });
  const [form, setForm] = useState({
    tipo: '',
    descricao: '',
    latitude: '',
    longitude: '',
  });

  async function loadIncidents() {
    try {
      const payload = await listarOcorrencias({ limit: 12 });
      setIncidents(payload.data);
      setMeta(payload.meta || { total: payload.data.length });
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  usePolling(loadIncidents, 5000, []);

  const activeCount = useMemo(
    () => incidents.filter((incident) => incident.status !== 'finalizado').length,
    [incidents]
  );

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitState({ loading: true, message: '' });

    try {
      const payload = {
        tipo: form.tipo,
        descricao: form.descricao,
        latitude: form.latitude ? Number(form.latitude) : undefined,
        longitude: form.longitude ? Number(form.longitude) : undefined,
        atorRole: 'porteiro',
        atorNome: roleConfig.operador,
      };

      await criarOcorrencia(payload);
      setForm({
        tipo: '',
        descricao: '',
        latitude: form.latitude,
        longitude: form.longitude,
      });
      setSubmitState({ loading: false, message: 'Ocorrencia registrada e distribuida para a fila.' });
      await loadIncidents();
    } catch (submitError) {
      setSubmitState({ loading: false, message: submitError.message });
    }
  }

  return (
    <section className="screen-grid">
      <div className="hero-panel">
        <div>
          <p className="eyebrow">Portaria</p>
          <h2>Abertura rapida de incidente</h2>
          <p className="muted">
            Um toque para registrar, despachar e preservar historico operacional.
          </p>
        </div>

        <div className="hero-stats">
          <div>
            <strong>{activeCount}</strong>
            <span>ativos</span>
          </div>
          <div>
            <strong>{meta.total}</strong>
            <span>totais</span>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel__header">
          <div>
            <p className="eyebrow">Acionamento imediato</p>
            <h3>Criar ocorrencia</h3>
          </div>
        </div>

        <div className="quick-actions">
          {QUICK_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className={`quick-chip ${form.tipo === type ? 'is-active' : ''}`}
              onClick={() => setForm((current) => ({ ...current, tipo: type }))}
            >
              {type}
            </button>
          ))}
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            <span>Tipo</span>
            <input
              value={form.tipo}
              onChange={(event) => setForm((current) => ({ ...current, tipo: event.target.value }))}
              placeholder="Ex: Intrusao"
            />
          </label>

          <label>
            <span>Descricao</span>
            <textarea
              value={form.descricao}
              onChange={(event) =>
                setForm((current) => ({ ...current, descricao: event.target.value }))
              }
              placeholder="Detalhe rapido para a equipe"
              rows="4"
            />
          </label>

          <div className="two-column-grid">
            <label>
              <span>Latitude</span>
              <input
                value={form.latitude}
                onChange={(event) =>
                  setForm((current) => ({ ...current, latitude: event.target.value }))
                }
                placeholder="-3.7319"
              />
            </label>

            <label>
              <span>Longitude</span>
              <input
                value={form.longitude}
                onChange={(event) =>
                  setForm((current) => ({ ...current, longitude: event.target.value }))
                }
                placeholder="-38.5267"
              />
            </label>
          </div>

          <button className="primary-button" type="submit" disabled={submitState.loading}>
            {submitState.loading ? 'Registrando...' : 'Criar ocorrencia'}
          </button>

          {submitState.message ? <p className="feedback-line">{submitState.message}</p> : null}
          {error ? <p className="feedback-line is-error">{error}</p> : null}
        </form>
      </div>

      <div className="panel">
        <div className="panel__header">
          <div>
            <p className="eyebrow">Fila ao vivo</p>
            <h3>Ultimas ocorrencias</h3>
          </div>
        </div>

        <div className="card-stack">
          {incidents.length > 0 ? (
            incidents.map((incident) => <IncidentCard key={incident.id} incident={incident} compact />)
          ) : (
            <p className="empty-copy">Nenhuma ocorrencia registrada ainda.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default GatekeeperDashboard;
