const Partido = require('../models/Partido');
const Set     = require('../models/Set');
const Rally   = require('../models/Rally');

// GET /api/partidos
exports.listar = async (req, res, next) => {
  try {
    const { estado, categoria } = req.query;
    const filtro = {};
    if (estado)    filtro.estado    = estado;
    if (categoria) filtro.categoria = categoria;

    const partidos = await Partido.find(filtro)
      .populate('nomina.jugador', 'nombre apellido numeroCamiseta posicion')
      .sort({ fecha: -1 });

    res.json({ success: true, data: partidos });
  } catch (err) { next(err); }
};

// GET /api/partidos/:id
exports.obtener = async (req, res, next) => {
  try {
    const partido = await Partido.findById(req.params.id)
      .populate('nomina.jugador', 'nombre apellido numeroCamiseta posicion foto')
      .populate('setActivo');

    if (!partido) return res.status(404).json({ success: false, message: 'Partido no encontrado' });

    const sets = await Set.find({ partido: partido._id }).sort({ numero: 1 });
    res.json({ success: true, data: { ...partido.toObject(), sets } });
  } catch (err) { next(err); }
};

// POST /api/partidos
exports.crear = async (req, res, next) => {
  try {
    const partido = new Partido(req.body);
    await partido.save();
    await partido.populate('nomina.jugador', 'nombre apellido numeroCamiseta posicion');
    res.status(201).json({ success: true, data: partido });
  } catch (err) { next(err); }
};

// PUT /api/partidos/:id
exports.editar = async (req, res, next) => {
  try {
    const partido = await Partido.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!partido) return res.status(404).json({ success: false, message: 'Partido no encontrado' });
    res.json({ success: true, data: partido });
  } catch (err) { next(err); }
};

// POST /api/partidos/:id/iniciar
// Crea el Set 1 y cambia estado a en_juego
exports.iniciar = async (req, res, next) => {
  try {
    const partido = await Partido.findById(req.params.id);
    if (!partido) return res.status(404).json({ success: false, message: 'Partido no encontrado' });
    if (partido.estado !== 'pendiente')
      return res.status(400).json({ success: false, message: 'El partido ya fue iniciado' });

    const set1 = await Set.create({ partido: partido._id, numero: 1 });

    partido.estado    = 'en_juego';
    partido.setActivo = set1._id;
    await partido.save();

    res.json({ success: true, data: { partido, setActivo: set1 } });
  } catch (err) { next(err); }
};

// POST /api/partidos/:id/siguiente-set
// Cierra el set activo y abre el siguiente
exports.siguienteSet = async (req, res, next) => {
  try {
    const { ganador } = req.body; // 'local' | 'rival'
    const partido = await Partido.findById(req.params.id);
    if (!partido) return res.status(404).json({ success: false, message: 'Partido no encontrado' });

    // Cerrar set activo
    const setActual = await Set.findByIdAndUpdate(
      partido.setActivo,
      { estado: 'finalizado', ganador },
      { new: true }
    );

    // Actualizar contadores del partido
    if (ganador === 'local') partido.setsGanados++;
    else partido.setsPerdidos++;

    // Verificar si ya hay ganador del partido
    const setsParaGanar = Math.ceil(partido.mejorDe / 2); // 2 de 3 o 3 de 5
    if (partido.setsGanados >= setsParaGanar || partido.setsPerdidos >= setsParaGanar) {
      partido.estado    = 'finalizado';
      partido.resultado = partido.setsGanados >= setsParaGanar ? 'victoria' : 'derrota';
      partido.setActivo = null;
      await partido.save();
      return res.json({ success: true, data: { partido, setFinalizado: setActual, partidoFinalizado: true } });
    }

    // Crear siguiente set
    const totalSets = partido.setsGanados + partido.setsPerdidos;
    const nuevoSet  = await Set.create({ partido: partido._id, numero: totalSets + 1 });
    partido.setActivo = nuevoSet._id;
    await partido.save();

    res.json({ success: true, data: { partido, setFinalizado: setActual, nuevoSet, partidoFinalizado: false } });
  } catch (err) { next(err); }
};
