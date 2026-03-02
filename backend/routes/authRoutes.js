const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Registrar usuario
router.post('/register', authController.crearUsuario);

// Login
router.post('/login', authController.login);

module.exports = router;