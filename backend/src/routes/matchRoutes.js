const express = require('express');
const router = express.Router();
const matchController = require('../controllers/matchController');

// GET /api/matches
router.get('/', matchController.getMatches);

// GET /api/matches/:id
router.get('/:id', matchController.getMatchById);

module.exports = router;
