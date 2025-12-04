const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const SystemController = require('../controllers/systemController');

// Obter métricas do sistema
router.get('/metrics', authenticateToken, SystemController.getMetrics);

// Streaming de métricas em tempo real (Server-Sent Events)
// Autenticação via query string para SSE
router.get('/metrics/stream', (req, res, next) => {
  // Para SSE, autenticamos via query string token
  const token = req.query.token || req.headers.authorization?.replace('Bearer ', '');
  if (token) {
    req.headers.authorization = `Bearer ${token}`;
  }
  authenticateToken(req, res, next);
}, SystemController.streamMetrics);

// Otimizar sistema
router.post('/optimize', SystemController.optimize);

// Obter histórico de otimizações
router.get('/history', SystemController.getHistory);

module.exports = router;

