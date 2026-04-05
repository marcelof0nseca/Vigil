const incidentService = require('../services/incidentService');

async function createIncident(req, res) {
  const result = await incidentService.createIncident(req.body);

  res.status(201).json({
    success: true,
    message: 'Ocorrencia criada com sucesso.',
    data: result,
  });
}

async function listIncidents(req, res) {
  const result = await incidentService.listIncidents(req.query);

  res.json({
    success: true,
    data: result.items,
    meta: result.meta,
  });
}

async function getIncidentById(req, res) {
  const result = await incidentService.getIncidentById(Number(req.params.id));

  res.json({
    success: true,
    data: result,
  });
}

async function updateIncidentStatus(req, res) {
  const result = await incidentService.updateIncidentStatus(Number(req.params.id), req.body);

  res.json({
    success: true,
    message: 'Status atualizado com sucesso.',
    data: result,
  });
}

module.exports = {
  createIncident,
  listIncidents,
  getIncidentById,
  updateIncidentStatus,
};
