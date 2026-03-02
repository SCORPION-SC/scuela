const express = require('express');
const router = express.Router();

const productosController = require('../controllers/productosController');
const { verificarToken, verificarRol } = require('../middleware/authMiddleware');

// Obtener todos los productos
router.get(
    '/',
    verificarToken,
    productosController.getAll
);

// Obtener producto por ID
router.get(
    '/:id',
    verificarToken,
    productosController.getById
);

// Crear producto (admin y empleado)
router.post(
    '/',
    verificarToken,
    verificarRol([1, 2]), // 1 = admin, 2 = empleado
    productosController.create
);

// Actualizar producto
router.put(
    '/:id',
    verificarToken,
    verificarRol([1, 2]),
    productosController.update
);

// Eliminar producto (solo admin)
router.delete(
    '/:id',
    verificarToken,
    verificarRol([1]),
    productosController.remove
);



module.exports = router;