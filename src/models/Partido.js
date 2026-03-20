const mongoose = require('mongoose');

const NominaItemSchema = new mongoose.Schema(
  {
    jugador: { type: mongoose.Schema.Types.ObjectId, ref: 'Jugador', required: true },
    titular: { type: Boolean, default: false },
  },
  { _id: false }
);

const PartidoSchema = new mongoose.Schema(
  {
    rival:      { type: String, required: true, trim: true },
    torneo:     { type: String, trim: true },
    categoria: {
      type: String,
      enum: ['Adulto Masculino', 'Adulto Femenino', 'Sub-18 M', 'Sub-18 F', 'Sub-15 M', 'Sub-15 F'],
      required: true,
    },
    tipo:    { type: String, enum: ['Amistoso', 'Oficial'], default: 'Oficial' },
    fecha:   { type: Date, required: true },
    cancha:  { type: String, trim: true },
    mejorDe: { type: Number, enum: [3, 5], default: 5 },
    estado: {
      type: String,
      enum: ['pendiente', 'en_juego', 'finalizado'],
      default: 'pendiente',
    },
    nomina:       [NominaItemSchema],
    setsGanados:  { type: Number, default: 0 },
    setsPerdidos: { type: Number, default: 0 },
    setActivo:    { type: mongoose.Schema.Types.ObjectId, ref: 'Set', default: null },
    resultado:    { type: String, enum: ['victoria', 'derrota', null], default: null },
    notas:        { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Partido', PartidoSchema);
