const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const AppsController = require('../controllers/appsController');

// Todas as rotas requerem autenticação
router.use(authenticateToken);

// Listar apps pesados
router.get('/heavy', AppsController.getHeavyApps);

// Limpar cache de um app
router.post('/:appId/clear-cache', AppsController.clearCache);

// Obter informações de um app
router.get('/:appId', AppsController.getAppInfo);

module.exports = router;

