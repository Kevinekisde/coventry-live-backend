const Rally   = require('../models/Rally');
const Partido = require('../models/Partido');
const Set     = require('../models/Set');

// GET /api/stats/partido/:id
// GET /api/stats/partido/:id
exports.statsPartido = async (req, res, next) => {
  try {
    const { id } = req.params;

    const rallies = await Rally.find({ partido: id })
      .populate('jugadorPunto', 'nombre apellido numeroCamiseta posicion')
      .populate('jugadorError',  'nombre apellido numeroCamiseta posicion');

    const sets = await Set.find({ partido: id }).sort({ numero: 1 });

    // ── Helper: calcular stats para un subconjunto de rallies ──
    const calcularStats = (rallysFiltrados, totalRallies) => {
      const puntosPorJugador    = {};
      const erroresPorJugador   = {};
      const puntoPorTipo        = { ataque: 0, ace: 0, bloqueo: 0, error_rival: 0, error_local: 0, otro: 0 };
      const puntosPorZona       = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
      const puntosPorTipoAtaque = { primer_tiempo: 0, segundo_tiempo: 0, pipe: 0, finta: 0, otro: 0 };
      const puntosPorRotacion   = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
      const erroresPorRotacion  = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };

      let pelotasLibres              = 0;
      let pelotasLibresConvertidas   = 0;
      let doblesPositivas            = 0;
      let doblesPositivasConvertidas = 0;

      for (const r of rallysFiltrados) {
        // Tipo finalización
        puntoPorTipo[r.tipoFinalizacion] = (puntoPorTipo[r.tipoFinalizacion] || 0) + 1;

        // Zona
        if (r.zonaAtaque) puntosPorZona[r.zonaAtaque]++;

        // Tipo ataque
        if (r.tipoAtaque) puntosPorTipoAtaque[r.tipoAtaque]++;

        // Rotación (solo aplica para local)
        if (r.rotacionLocal) {
          if (r.equipoGanador === 'local') puntosPorRotacion[r.rotacionLocal]++;
          else erroresPorRotacion[r.rotacionLocal]++;
        }

        // Pelota libre y doble positiva
        if (r.pelotaLibre) {
          pelotasLibres++;
          if (r.equipoGanador === 'local') pelotasLibresConvertidas++;
        }
        if (r.doblePositiva) {
          doblesPositivas++;
          if (r.equipoGanador === 'local') doblesPositivasConvertidas++;
        }

        // Jugador punto
        if (r.jugadorPunto) {
          const k = r.jugadorPunto._id.toString();
          if (!puntosPorJugador[k]) puntosPorJugador[k] = { jugador: r.jugadorPunto, puntos: 0 };
          puntosPorJugador[k].puntos++;
        }

        // Jugador error
        if (r.jugadorError) {
          const k = r.jugadorError._id.toString();
          if (!erroresPorJugador[k]) erroresPorJugador[k] = { jugador: r.jugadorError, errores: 0 };
          erroresPorJugador[k].errores++;
        }
      }

      // Eficiencia por rotación
      const eficienciaPorRotacion = Array.from({ length: 6 }, (_, i) => {
        const rot   = i + 1;
        const pts   = puntosPorRotacion[rot] || 0;
        const err   = erroresPorRotacion[rot] || 0;
        const total = pts + err;
        return {
          rotacion: rot, puntos: pts, errores: err, total,
          pct: total > 0 ? ((pts / total) * 100).toFixed(1) : null,
        };
      });

      const conversionPelotaLibre   = pelotasLibres > 0
        ? ((pelotasLibresConvertidas / pelotasLibres) * 100).toFixed(1) : null;
      const conversionDoblePositiva = doblesPositivas > 0
        ? ((doblesPositivasConvertidas / doblesPositivas) * 100).toFixed(1) : null;

      return {
        totalPuntos: rallysFiltrados.length,
        puntosPorJugador:    Object.values(puntosPorJugador).sort((a, b) => b.puntos - a.puntos),
        erroresPorJugador:   Object.values(erroresPorJugador).sort((a, b) => b.errores - a.errores),
        puntoPorTipo,
        puntosPorZona,
        puntosPorTipoAtaque,
        eficienciaPorRotacion,
        pelotasLibres, pelotasLibresConvertidas, conversionPelotaLibre,
        doblesPositivas, doblesPositivasConvertidas, conversionDoblePositiva,
      };
    };

    // ── Separar rallies por equipo ──────────────────────────
    const ralliesLocal = rallies.filter(r => r.equipoGanador === 'local');
    const ralliesRival = rallies.filter(r => r.equipoGanador === 'rival');

    // ── Side-out % (global) ─────────────────────────────────
    const totalNoAce   = rallies.filter(r => r.tipoFinalizacion !== 'ace').length;
    const sideOutLogrado = rallies.filter(r =>
      r.tipoFinalizacion !== 'ace' && r.equipoGanador === 'local'
    ).length;
    const sideOutPct = totalNoAce > 0
      ? ((sideOutLogrado / totalNoAce) * 100).toFixed(1) : 0;

    res.json({
      success: true,
      data: {
        resumen: {
          puntosLocal:  ralliesLocal.length,
          puntosRival:  ralliesRival.length,
          totalRallies: rallies.length,
          sideOutPct,
        },
        local: calcularStats(ralliesLocal,  rallies.length),
        rival: calcularStats(ralliesRival,  rallies.length),
        sets,
      },
    });
  } catch (err) { next(err); }
};



// GET /api/stats/jugador/:id
exports.statsJugador = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [comoAnotador, comoError] = await Promise.all([
      Rally.find({ jugadorPunto: id }).populate('partido', 'rival fecha'),
      Rally.find({ jugadorError:  id }).populate('partido', 'rival fecha'),
    ]);

    const totalPuntos  = comoAnotador.length;
    const totalErrores = comoError.length;

    // Agrupar por partido
    const porPartido = {};
    for (const r of comoAnotador) {
      const pid = r.partido._id.toString();
      if (!porPartido[pid]) porPartido[pid] = { partido: r.partido, puntos: 0, errores: 0 };
      porPartido[pid].puntos++;
    }
    for (const r of comoError) {
      const pid = r.partido._id.toString();
      if (!porPartido[pid]) porPartido[pid] = { partido: r.partido, puntos: 0, errores: 0 };
      porPartido[pid].errores++;
    }

    res.json({
      success: true,
      data: {
        totales: { puntos: totalPuntos, errores: totalErrores },
        porPartido: Object.values(porPartido),
      },
    });
  } catch (err) { next(err); }
};

// GET /api/stats/temporada
exports.statsTemporada = async (req, res, next) => {
  try {
    const partidos = await Partido.find({ estado: 'finalizado' });
    const victorias = partidos.filter(p => p.resultado === 'victoria').length;
    const derrotas  = partidos.filter(p => p.resultado === 'derrota').length;

    const rallies = await Rally.find()
      .populate('jugadorPunto', 'nombre apellido numeroCamiseta')
      .populate('jugadorError',  'nombre apellido numeroCamiseta');

    const puntosPorJugador = {};
    const erroresPorJugador = {};

    for (const r of rallies) {
      if (r.jugadorPunto) {
        const k = r.jugadorPunto._id.toString();
        if (!puntosPorJugador[k]) puntosPorJugador[k] = { jugador: r.jugadorPunto, puntos: 0 };
        puntosPorJugador[k].puntos++;
      }
      if (r.jugadorError) {
        const k = r.jugadorError._id.toString();
        if (!erroresPorJugador[k]) erroresPorJugador[k] = { jugador: r.jugadorError, errores: 0 };
        erroresPorJugador[k].errores++;
      }
    }

    res.json({
      success: true,
      data: {
        partidos: { total: partidos.length, victorias, derrotas },
        topAnotadores: Object.values(puntosPorJugador).sort((a, b) => b.puntos - a.puntos).slice(0, 10),
        topErrores:    Object.values(erroresPorJugador).sort((a, b) => b.errores - a.errores).slice(0, 10),
      },
    });
  } catch (err) { next(err); }
};
