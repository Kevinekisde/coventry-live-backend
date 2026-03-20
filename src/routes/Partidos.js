const router = require('express').Router();
const ctrl   = require('../controllers/partidosController');

router.get('/',                    ctrl.listar);
router.get('/:id',                 ctrl.obtener);
router.post('/',                   ctrl.crear);
router.put('/:id',                 ctrl.editar);
router.post('/:id/iniciar',        ctrl.iniciar);
router.post('/:id/siguiente-set',  ctrl.siguienteSet);

module.exports = router;
