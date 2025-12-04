const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Importar rotas
const authRoutes = require('./routes/auth');
const systemRoutes = require('./routes/system');
const appsRoutes = require('./routes/apps');
const commandsRoutes = require('./routes/commands');

// Rotas
app.use('/api/auth', authRoutes);
app.use('/api/system', systemRoutes);
app.use('/api/apps', appsRoutes);
app.use('/api/commands', commandsRoutes);

// Rota de health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'PulseX API está funcionando',
    timestamp: new Date().toISOString()
  });
});

// Middleware de erro
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Algo deu errado!',
    message: err.message 
  });
});

app.listen(PORT, () => {
  console.log(`🚀 PulseX Backend rodando na porta ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
});

