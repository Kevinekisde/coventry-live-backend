const mongoose = require('mongoose');

const SetSchema = new mongoose.Schema(
  {
    partido:      { type: mongoose.Schema.Types.ObjectId, ref: 'Partido', required: true },
    numero:       { type: Number, required: true },
    puntosLocal:  { type: Number, default: 0 },
    puntosRival:  { type: Number, default: 0 },
    estado:       { type: String, enum: ['en_juego', 'finalizado'], default: 'en_juego' },
    ganador:      { type: String, enum: ['local', 'rival', null], default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Set', SetSchema);
