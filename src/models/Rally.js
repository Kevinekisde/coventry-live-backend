const mongoose = require('mongoose');

const AccionSchema = new mongoose.Schema(
  {
    tipo: {
      type: String,
      enum: ['saque', 'recepcion', 'armado', 'ataque', 'bloqueo', 'defensa'],
      required: true,
    },
    jugador:   { type: mongoose.Schema.Types.ObjectId, ref: 'Jugador' },
    resultado: {
      type: String,
      enum: [
        'ace', 'error', 'en_juego',
        'perfecta', 'buena', 'mala',
        'punto', 'bloqueado', 'defendido',
        'toque', 'exitosa', 'fallo',
      ],
    },
    zona: { type: Number, min: 1, max: 6 },
  },
  { _id: false }
);

const RallySchema = new mongoose.Schema(
  {
    set:     { type: mongoose.Schema.Types.ObjectId, ref: 'Set',     required: true },
    partido: { type: mongoose.Schema.Types.ObjectId, ref: 'Partido', required: true },
    numero:  { type: Number, required: true },

    marcadorLocal: { type: Number, required: true },
    marcadorRival: { type: Number, required: true },
    rotacionLocal: { type: Number, min: 1, max: 6 },

    equipoGanador: { type: String, enum: ['local', 'rival'], required: true },

    // ── Finalización ──────────────────────────────────────
    tipoFinalizacion: {
      type: String,
      enum: ['ataque', 'ace', 'bloqueo', 'error_rival', 'error_local', 'otro'],
      required: true,
    },
    jugadorPunto: { type: mongoose.Schema.Types.ObjectId, ref: 'Jugador', default: null },
    jugadorError: { type: mongoose.Schema.Types.ObjectId, ref: 'Jugador', default: null },

    // ── Datos del ataque ──────────────────────────────────
    zonaAtaque: {
      type: Number, min: 1, max: 6, default: null,
      // 1=derecha fondo, 2=derecha frente, 3=centro frente,
      // 4=izquierda frente, 5=izquierda fondo, 6=centro fondo
    },
    tipoAtaque: {
      type: String,
      enum: ['primer_tiempo', 'segundo_tiempo', 'pipe', 'finta', 'otro', null],
      default: null,
    },

    // ── Origen del punto ──────────────────────────────────
    pelotaLibre:    { type: Boolean, default: false },
    doblePositiva:  { type: Boolean, default: false },
    // pelotaLibre   = el rival mandó pelota libre (fácil) y Coventry convirtió
    // doblePositiva = recepción perfecta → armado perfecto → ataque punto

    // ── Secuencia avanzada (opcional) ─────────────────────
    acciones: [AccionSchema],

    notas: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Rally', RallySchema);
