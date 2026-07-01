const express = require('express');

const authRoutes = require('./routes/auth.routes');
const studiosRoutes = require('./routes/studios.routes');
const gamesRoutes = require('./routes/games.routes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// Middleware global: parseo de JSON.
app.use(express.json());

// Endpoint de salud, útil para comprobar que el servidor responde.
app.get('/', (req, res) => {
  res.json({ message: 'API de catálogo de videojuegos. Ver /api/games o /api/studios.' });
});

// Montaje de rutas por recurso.
app.use('/api/auth', authRoutes);
app.use('/api/studios', studiosRoutes);
app.use('/api/games', gamesRoutes);

// Recurso no encontrado (ruta inexistente) -> 404 JSON.
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Middleware centralizado de errores (siempre el último).
app.use(errorHandler);

module.exports = app;
