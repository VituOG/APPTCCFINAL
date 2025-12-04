const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

// Verificar se o usuário está autenticado
router.get('/verify', authenticateToken, (req, res) => {
  res.json({
    authenticated: true,
    user: {
      uid: req.user.uid,
      email: req.user.email,
    },
  });
});

module.exports = router;

