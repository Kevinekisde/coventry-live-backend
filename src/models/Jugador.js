const mongoose = require('mongoose');

const JugadorSchema = new mongoose.Schema(
  {
    nombre:          { type: String, required: true, trim: true },
    apellido:        { type: String, required: true, trim: true },
    numeroCamiseta:  { type: Number, required: true, unique: true },
    posicion: {
      type: String,
      enum: ['Armador', 'Opuesto', 'Punta', 'Central', 'Líbero', 'Auxiliar'],
      required: true,
    },
    mano:    { type: String, enum: ['Derecha', 'Izquierda'], default: 'Derecha' },
    altura:  { type: Number },       // cm
    activo:  { type: Boolean, default: true },
    foto:    { type: String },       // URL o path
    notas:   { type: String, trim: true },
  },
  { timestamps: true }
);

// Nombre completo virtual
JugadorSchema.virtual('nombreCompleto').get(function () {
  return `${this.nombre} ${this.apellido}`;
});

module.exports = mongoose.model('Jugador', JugadorSchema);
