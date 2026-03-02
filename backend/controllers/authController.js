const db = require('../models/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// =============================
// REGISTRAR USUARIO
// =============================
exports.crearUsuario = async (req, res) => {
    try {
        const { nombre, correo, password, id_rol } = req.body;

        // Validar campos
        if (!nombre || !correo || !password || !id_rol) {
            return res.status(400).json({
                message: 'Todos los campos son obligatorios'
            });
        }

        // Verificar si el correo ya existe
        const [existe] = await db.query(
            'SELECT id_usuario FROM usuarios WHERE correo = ?',
            [correo]
        );

        if (existe.length > 0) {
            return res.status(400).json({
                message: 'El correo ya está registrado'
            });
        }

        // Encriptar contraseña
        const salt = await bcrypt.genSalt(10);
        const passwordEncriptado = await bcrypt.hash(password, salt);

        // Insertar usuario
        await db.query(
            'INSERT INTO usuarios (nombre, correo, password, id_rol) VALUES (?, ?, ?, ?)',
            [nombre, correo, passwordEncriptado, id_rol]
        );

        res.status(201).json({
            message: 'Usuario creado correctamente'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Error del servidor'
        });
    }
};

// =============================
// LOGIN
// =============================
exports.login = async (req, res) => {
    try {
        const { correo, password } = req.body;

        if (!correo || !password) {
            return res.status(400).json({
                message: 'Correo y contraseña son obligatorios'
            });
        }

        const [usuarios] = await db.query(
            'SELECT * FROM usuarios WHERE correo = ?',
            [correo]
        );

        if (usuarios.length === 0) {
            return res.status(400).json({
                message: 'Usuario no encontrado'
            });
        }

        const usuario = usuarios[0];

        const passwordValido = await bcrypt.compare(password, usuario.password);

        if (!passwordValido) {
            return res.status(400).json({
                message: 'Contraseña incorrecta'
            });
        }

        // 🔥 GENERAR TOKEN
        const token = jwt.sign(
            {
                id_usuario: usuario.id_usuario,
                id_rol: usuario.id_rol
            },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            message: 'Login correcto',
            token,
            usuario: {
                id_usuario: usuario.id_usuario,
                nombre: usuario.nombre,
                correo: usuario.correo,
                id_rol: usuario.id_rol
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Error del servidor'
        });
    }
};