const router = require('express').Router();
const ctrl   = require('../controllers/setsController');

router.get('/:id/rallies',              ctrl.listarRallies);
router.post('/:id/rallies',             ctrl.registrarRally);
router.delete('/:setId/rallies/:rallyId', ctrl.deshacerRally);

module.exports = router;
