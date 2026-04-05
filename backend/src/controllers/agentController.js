const agentService = require('../services/agentService');

async function listPositions(req, res) {
  const result = await agentService.listAgentPositions();

  res.json({
    success: true,
    data: result,
  });
}

module.exports = {
  listPositions,
};
