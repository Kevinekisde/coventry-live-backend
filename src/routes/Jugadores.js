const router = require('express').Router();
const ctrl   = require('../controllers/jugadoresController');

router.get('/',     ctrl.listar);
router.get('/:id',  ctrl.obtener);
router.post('/',    ctrl.crear);
router.put('/:id',  ctrl.editar);
router.delete('/:id', ctrl.desactivar);

module.exports = router;
