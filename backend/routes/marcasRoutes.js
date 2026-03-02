const express = require('express');
const router = express.Router();

const marcasController = require('../controllers/marcasController');
const { verificarToken, verificarRol } = require('../middleware/authMiddleware');
router.get('/', verificarToken, marcasController.getAll);

router.post(
    '/',
    verificarToken,
    verificarRol([1,2]),
    marcasController.create
);

router.put(
    '/:id',
    verificarToken,
    verificarRol([1,2]),
    marcasController.update
);

router.delete(
    '/:id',
    verificarToken,
    verificarRol([1]),
    marcasController.remove
);

module.exports = router;