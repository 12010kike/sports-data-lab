const express = require('express');
const router = express.Router();
const predictionController = require('../controllers/predictionController');

// GET /api/predictions/:matchId
router.get('/:matchId', predictionController.getPredictionForMatch);

module.exports = router;
