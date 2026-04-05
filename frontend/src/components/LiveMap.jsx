import { useEffect } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';

const DEFAULT_CENTER = [-3.7319, -38.5267];

function getIncidentColor(status) {
  if (status === 'pendente') {
    return '#ff9d42';
  }

  if (status === 'andamento') {
    return '#ff5a5f';
  }

  return '#2bd67b';
}

function FitMapToData({ incidents, agents }) {
  const map = useMap();

  useEffect(() => {
    const points = [
      ...incidents
        .filter((incident) => incident.latitude !== null && incident.longitude !== null)
        .map((incident) => [incident.latitude, incident.longitude]),
      ...agents.map((agent) => [agent.latitude, agent.longitude]),
    ];

    if (points.length === 0) {
      map.setView(DEFAULT_CENTER, 13);
      return;
    }

    if (points.length === 1) {
      map.setView(points[0], 15);
      return;
    }

    map.fitBounds(points, { padding: [36, 36] });
  }, [map, incidents, agents]);

  return null;
}

function LiveMap({ incidents, agents }) {
  return (
    <div className="map-frame">
      <MapContainer center={DEFAULT_CENTER} zoom={13} scrollWheelZoom className="map-canvas">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitMapToData incidents={incidents} agents={agents} />

        {incidents
          .filter((incident) => incident.latitude !== null && incident.longitude !== null)
          .map((incident) => (
            <CircleMarker
              key={`incident-${incident.id}`}
              center={[incident.latitude, incident.longitude]}
              radius={10}
              pathOptions={{
                color: getIncidentColor(incident.status),
                fillColor: getIncidentColor(incident.status),
                fillOpacity: 0.9,
                weight: 2,
              }}
            >
              <Popup>
                <strong>{incident.tipo}</strong>
                <p>{incident.descricao || 'Sem descricao.'}</p>
                <Link to={`/ocorrencias/${incident.id}`}>Abrir detalhe</Link>
              </Popup>
            </CircleMarker>
          ))}

        {agents.map((agent) => (
          <CircleMarker
            key={agent.id}
            center={[agent.latitude, agent.longitude]}
            radius={8}
            pathOptions={{
              color: '#4ea1ff',
              fillColor: '#4ea1ff',
              fillOpacity: 0.95,
              weight: 2,
            }}
          >
            <Popup>
              <strong>{agent.nome}</strong>
              <p>Status: {agent.statusOperacional}</p>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}

export default LiveMap;
