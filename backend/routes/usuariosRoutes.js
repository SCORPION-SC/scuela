const express = require('express');
const router = express.Router();

const usuariosController = require('../controllers/usuariosController');
const { verificarToken, verificarRol } = require('../middleware/authMiddleware');


// Crear usuario (solo admin)
router.post(
    '/',
    verificarToken,
    verificarRol([1]), // 1 = admin
    usuariosController.crearUsuario
);

// Obtener usuarios (solo admin)
router.get(
    '/',
    verificarToken,
    verificarRol([1]),
    usuariosController.obtenerUsuarios
);

// Eliminar usuario (solo admin)
router.delete(
    '/:id',
    verificarToken,
    verificarRol([1]),
    usuariosController.eliminarUsuario
);

module.exports = router;