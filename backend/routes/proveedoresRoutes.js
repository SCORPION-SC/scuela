const express = require('express');
const router = express.Router();

const proveedoresController = require('../controllers/proveedoresController');
const { verificarToken, verificarRol } = require('../middleware/authMiddleware');

// Obtener todos
router.get('/', verificarToken, proveedoresController.getAll);

// Obtener por ID
router.get('/:id', verificarToken, proveedoresController.getById);

// Crear (admin y empleado)
router.post(
    '/',
    verificarToken,
    verificarRol([1, 2]),
    proveedoresController.create
);

// Actualizar
router.put(
    '/:id',
    verificarToken,
    verificarRol([1, 2]),
    proveedoresController.update
);

// Eliminar (solo admin)
router.delete(
    '/:id',
    verificarToken,
    verificarRol([1]),
    proveedoresController.remove
);

module.exports = router;