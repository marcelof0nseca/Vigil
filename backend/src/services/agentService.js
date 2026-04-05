const env = require('../config/env');

function buildPoint(latOffset, lngOffset) {
  return {
    latitude: Number((env.mapDefaults.lat + latOffset).toFixed(6)),
    longitude: Number((env.mapDefaults.lng + lngOffset).toFixed(6)),
  };
}

async function listAgentPositions() {
  const updatedAt = new Date().toISOString();

  return [
    {
      id: 'agente-01',
      nome: 'Equipe Alfa',
      statusOperacional: 'disponivel',
      ...buildPoint(0.006, -0.004),
      updatedAt,
    },
    {
      id: 'agente-02',
      nome: 'Equipe Bravo',
      statusOperacional: 'em_ronda',
      ...buildPoint(-0.005, 0.003),
      updatedAt,
    },
    {
      id: 'agente-03',
      nome: 'Equipe Charlie',
      statusOperacional: 'apoio',
      ...buildPoint(0.001, 0.007),
      updatedAt,
    },
  ];
}

module.exports = {
  listAgentPositions,
};
