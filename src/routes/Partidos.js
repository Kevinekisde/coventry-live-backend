const router = require('express').Router();
const ctrl   = require('../controllers/partidosController');
const setsCtrl = require('../controllers/setsController');

router.get('/',                    ctrl.listar);
router.get('/:id',                 ctrl.obtener);
router.post('/',                   ctrl.crear);
router.put('/:id',                 ctrl.editar);
router.post('/:id/iniciar',        ctrl.iniciar);
router.post('/:id/siguiente-set',  ctrl.siguienteSet);
router.get('/:id/rallies', setsCtrl.ralliesPartido);


module.exports = router;
