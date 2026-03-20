const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
require('dotenv').config();

const jugadoresRoutes = require('./routes/jugadores');
const partidosRoutes  = require('./routes/partidos');
const setsRoutes      = require('./routes/sets');
const statsRoutes     = require('./routes/stats');

const app = express();

// ─── Middlewares ───────────────────────────────────────────
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// ─── Rutas ─────────────────────────────────────────────────
app.use('/api/jugadores', jugadoresRoutes);
app.use('/api/partidos',  partidosRoutes);
app.use('/api/sets',      setsRoutes);
app.use('/api/stats',     statsRoutes);

// ─── Health check ──────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ ok: true, env: process.env.NODE_ENV }));

// ─── Error handler global ──────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Error interno del servidor',
  });
});

// ─── Conexión DB + arranque ────────────────────────────────
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB conectado');
    app.listen(process.env.PORT, () =>
      console.log(`🚀 Server corriendo en puerto ${process.env.PORT}`)
    );
  })
  .catch((err) => {
    console.error('❌ Error conectando MongoDB:', err.message);
    process.exit(1);
  });
