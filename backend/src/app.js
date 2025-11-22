const express = require('express');
const cors = require('cors');

const teamRoutes = require('./routes/teamRoutes');
const playerRoutes = require('./routes/playerRoutes');
const matchRoutes = require('./routes/matchRoutes');
const predictionRoutes = require('./routes/predictionRoutes');

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());

// Ruta de prueba para verificar que la API está funcionando
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Sports Data Lab API is running'
  });
});

// Rutas de la API
app.use('/api/teams', teamRoutes);
app.use('/api/players', playerRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/predictions', predictionRoutes);

module.exports = app;
