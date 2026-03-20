const router = require('express').Router();
const ctrl   = require('../controllers/statsController');

router.get('/partido/:id',  ctrl.statsPartido);
router.get('/jugador/:id',  ctrl.statsJugador);
router.get('/temporada',    ctrl.statsTemporada);

module.exports = router;
