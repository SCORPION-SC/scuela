const express = require('express');
const router = express.Router();

const categoriasController = require('../controllers/categoriasController');
const { verificarToken, verificarRol } = require('../middleware/authMiddleware');

// Obtener todas
router.get('/', verificarToken, categoriasController.getAll);

// Obtener por ID
router.get('/:id', verificarToken, categoriasController.getById);

// Crear (admin y empleado)
router.post(
    '/',
    verificarToken,
    verificarRol([1, 2]), // 1 = admin, 2 = empleado (ajusta según tu BD)
    categoriasController.create
);

// Actualizar
router.put(
    '/:id',
    verificarToken,
    verificarRol([1, 2]),
    categoriasController.update
);

// Eliminar (solo admin)
router.delete(
    '/:id',
    verificarToken,
    verificarRol([1]),
    categoriasController.remove
);

module.exports = router;