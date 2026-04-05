const dashboardService = require('../services/dashboardService');

async function getSummary(req, res) {
  const result = await dashboardService.getDashboardSummary();

  res.json({
    success: true,
    data: result,
  });
}

module.exports = {
  getSummary,
};
