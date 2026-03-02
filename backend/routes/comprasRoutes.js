const express = require('express');
const router = express.Router();

const comprasController = require('../controllers/comprasController');
const { verificarToken, verificarRol } = require('../middleware/authMiddleware');

// Obtener todas las compras
router.get('/', verificarToken, comprasController.obtenerCompras);

// Obtener compra por ID con detalle
router.get('/:id', verificarToken, comprasController.obtenerCompraPorId);

// Crear compra (solo admin)
router.post(
    '/',
    verificarToken,
    verificarRol([1]),
    comprasController.crearCompra
);

// Eliminar compra (solo admin)
router.delete(
    '/:id',
    verificarToken,
    verificarRol([1]),
    comprasController.eliminarCompra
);

router.put(
    '/:id',
    verificarToken,
    verificarRol([1,2]),
    comprasController.actualizarCompra
);

module.exports = router;