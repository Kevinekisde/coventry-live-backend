const Set   = require('../models/Set');
const Rally = require('../models/Rally');

// GET /api/sets/:id/rallies
exports.listarRallies = async (req, res, next) => {
  try {
    const rallies = await Rally.find({ set: req.params.id })
      .populate('jugadorPunto', 'nombre apellido numeroCamiseta')
      .populate('jugadorError',  'nombre apellido numeroCamiseta')
      .populate('acciones.jugador', 'nombre apellido numeroCamiseta')
      .sort({ numero: 1 });

    res.json({ success: true, data: rallies });
  } catch (err) { next(err); }
};

exports.ralliesPartido = async (req, res, next) => {
  try {
    const sets = await Set.find({ partido: req.params.id }).sort({ numero: 1 });

    if (!sets.length) {
      return res.json({ success: true, data: [] });
    }

    const data = await Promise.all(
      sets.map(async (set) => {
        const rallies = await Rally.find({ set: set._id })
          .populate('jugadorPunto', 'nombre apellido numeroCamiseta posicion')
          .populate('jugadorError',  'nombre apellido numeroCamiseta')
          .sort({ numero: 1 });

        return {
          set:       set.numero,
          setId:     set._id,
          estado:    set.estado,
          puntosLocal: set.puntosLocal,
          puntosRival: set.puntosRival,
          rallies,
        };
      })
    );

    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// POST /api/sets/:id/rallies  → registrar un punto
exports.registrarRally = async (req, res, next) => {
  try {
    const set = await Set.findById(req.params.id);
    if (!set)                    return res.status(404).json({ success: false, message: 'Set no encontrado' });
    if (set.estado === 'finalizado') return res.status(400).json({ success: false, message: 'El set ya finalizó' });

    // Obtener el número correlativo del rally
    const totalRallies = await Rally.countDocuments({ set: set._id });

    const rally = await Rally.create({
      ...req.body,
      set:     set._id,
      partido: set.partido,
      numero:  totalRallies + 1,
    });

    // Actualizar marcador del set
    if (req.body.equipoGanador === 'local') set.puntosLocal++;
    else set.puntosRival++;
    await set.save();

    await rally.populate([
      { path: 'jugadorPunto', select: 'nombre apellido numeroCamiseta' },
      { path: 'jugadorError',  select: 'nombre apellido numeroCamiseta' },
    ]);

    res.status(201).json({ success: true, data: { rally, set } });
  } catch (err) { next(err); }
};

// DELETE /api/sets/:setId/rallies/:rallyId  → deshacer último punto
exports.deshacerRally = async (req, res, next) => {
  try {
    const { setId, rallyId } = req.params;

    const rally = await Rally.findById(rallyId);
    if (!rally) return res.status(404).json({ success: false, message: 'Rally no encontrado' });

    const set = await Set.findById(setId);
    if (set.estado === 'finalizado')
      return res.status(400).json({ success: false, message: 'No se puede deshacer en set finalizado' });

    // Restar punto al marcador
    if (rally.equipoGanador === 'local') set.puntosLocal = Math.max(0, set.puntosLocal - 1);
    else set.puntosRival = Math.max(0, set.puntosRival - 1);
    await set.save();

    await Rally.findByIdAndDelete(rallyId);

    res.json({ success: true, message: 'Punto deshecho', data: set });
  } catch (err) { next(err); }
};
