const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const CommandsController = require('../controllers/commandsController');

// Routes require auth
router.use(authenticateToken);

// Create a command
router.post('/', CommandsController.createCommand);

// Get pending commands for device
router.get('/:deviceId', CommandsController.getPending);

// Post result for a command
router.post('/:id/result', CommandsController.postResult);

module.exports = router;
