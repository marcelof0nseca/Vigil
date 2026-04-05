const express = require('express');

const incidentController = require('../controllers/incidentController');
const asyncHandler = require('../middlewares/asyncHandler');
const validateRequest = require('../middlewares/validateRequest');
const {
  validateIncidentId,
  validateCreateIncident,
  validateStatusUpdate,
  validateListQuery,
} = require('../utils/incidentValidation');

const router = express.Router();

router.get('/', validateRequest(validateListQuery), asyncHandler(incidentController.listIncidents));
router.post('/', validateRequest(validateCreateIncident), asyncHandler(incidentController.createIncident));
router.get('/:id', validateRequest(validateIncidentId), asyncHandler(incidentController.getIncidentById));
router.patch(
  '/:id/status',
  validateRequest(validateStatusUpdate),
  asyncHandler(incidentController.updateIncidentStatus)
);

module.exports = router;
