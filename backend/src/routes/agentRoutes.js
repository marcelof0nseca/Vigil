const express = require('express');

const agentController = require('../controllers/agentController');
const asyncHandler = require('../middlewares/asyncHandler');

const router = express.Router();

router.get('/posicoes', asyncHandler(agentController.listPositions));

module.exports = router;
