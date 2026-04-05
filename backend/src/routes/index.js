const express = require('express');

const incidentRoutes = require('./incidentRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const agentRoutes = require('./agentRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

router.use('/ocorrencias', incidentRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/agentes', agentRoutes);

module.exports = router;
