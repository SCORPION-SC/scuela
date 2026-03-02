const express = require('express');
const router = express.Router();

const clientesController = require('../controllers/clientesController');
const { verificarToken, verificarRol } = require('../middleware/authMiddleware');

// Obtener todos los clientes
router.get('/', verificarToken, clientesController.obtenerClientes);

// Obtener cliente por ID
router.get('/:id', verificarToken, clientesController.obtenerClientePorId);

// Crear cliente
// Crear cliente
router.post(
    '/',
    verificarToken,
    verificarRol([1, 2]), // admin y empleado
    clientesController.crearCliente
);

// Actualizar cliente
router.put(
    '/:id',
    verificarToken,
    verificarRol([1, 2]),
    clientesController.actualizarCliente
);

// Eliminar cliente (solo admin)
router.delete(
    '/:id',
    verificarToken,
    verificarRol([1]),
    clientesController.eliminarCliente
);

module.exports = router;