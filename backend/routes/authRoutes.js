const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// El registro debe ser público para que nuevos usuarios entren
router.post('/register', authController.crearUsuario); 

// El login también es público
router.post('/login', authController.login);

module.exports = router;