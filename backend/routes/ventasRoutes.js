const express = require('express');
const router = express.Router();
const ventasController = require('../controllers/ventasController');
const { verificarToken, verificarRol } = require('../middleware/authMiddleware')


// ✅ Cambiamos 'authMiddleware' por 'verificarToken'
router.get('/corte/hoy', verificarToken, ventasController.obtenerCorteHoy)

// Obtener todas las ventas
router.get('/', verificarToken, ventasController.obtenerVentas);

// Obtener venta por ID con detalle
router.get('/:id', verificarToken, ventasController.obtenerVentaPorId);

// Crear venta (admin y empleado)
router.post(
    '/',
    verificarToken,
    verificarRol([1, 2]),
    ventasController.crearVenta
);

router.put(
    '/:id',
    verificarToken,
    verificarRol([1]), // solo admin
    ventasController.actualizarVenta
); 

// Eliminar venta (solo admin)
router.delete(
    '/:id',
    verificarToken,
    verificarRol([1]),
    ventasController.eliminarVenta
);

module.exports = router;