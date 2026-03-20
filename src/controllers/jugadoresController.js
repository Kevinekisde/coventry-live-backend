const Jugador = require('../models/Jugador');

// GET /api/jugadores
exports.listar = async (req, res, next) => {
  try {
    const { activo, posicion } = req.query;
    const filtro = {};
    if (activo !== undefined) filtro.activo = activo === 'true';
    if (posicion) filtro.posicion = posicion;

    const jugadores = await Jugador.find(filtro).sort({ numeroCamiseta: 1 });
    res.json({ success: true, data: jugadores });
  } catch (err) { next(err); }
};

// GET /api/jugadores/:id
exports.obtener = async (req, res, next) => {
  try {
    const jugador = await Jugador.findById(req.params.id);
    if (!jugador) return res.status(404).json({ success: false, message: 'Jugador no encontrado' });
    res.json({ success: true, data: jugador });
  } catch (err) { next(err); }
};

// POST /api/jugadores
exports.crear = async (req, res, next) => {
  try {
    const jugador = new Jugador(req.body);
    await jugador.save();
    res.status(201).json({ success: true, data: jugador });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ success: false, message: 'El número de camiseta ya existe' });
    next(err);
  }
};

// PUT /api/jugadores/:id
exports.editar = async (req, res, next) => {
  try {
    const jugador = await Jugador.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!jugador) return res.status(404).json({ success: false, message: 'Jugador no encontrado' });
    res.json({ success: true, data: jugador });
  } catch (err) { next(err); }
};

// DELETE /api/jugadores/:id  → soft delete
exports.desactivar = async (req, res, next) => {
  try {
    const jugador = await Jugador.findByIdAndUpdate(
      req.params.id,
      { activo: false },
      { new: true }
    );
    if (!jugador) return res.status(404).json({ success: false, message: 'Jugador no encontrado' });
    res.json({ success: true, message: 'Jugador desactivado', data: jugador });
  } catch (err) { next(err); }
};
