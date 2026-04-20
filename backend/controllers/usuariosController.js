const db = require('../models/db');
const bcrypt = require('bcrypt');

exports.crearUsuario = async (req, res) => {
    try {
        const { nombre, correo, password, id_rol } = req.body;

        if (!nombre || !correo || !password || !id_rol) {
            return res.status(400).json({ message: 'Todos los campos son obligatorios' });
        }
        const [existe] = await db.query(
            'SELECT * FROM usuarios WHERE correo = ?',
            [correo]
        );
        if (existe.length > 0) {
            return res.status(400).json({ message: 'El correo ya está registrado' });
        }
        const salt = await bcrypt.genSalt(10);
        const passwordEncriptado = await bcrypt.hash(password, salt);
        await db.query(
            'INSERT INTO usuarios (nombre, correo, password, id_rol) VALUES (?, ?, ?, ?)',
            [nombre, correo, passwordEncriptado, id_rol]
        );
        res.status(201).json({ message: 'Usuario creado correctamente' });
    } catch (error) {
        console.error("Error en crearUsuario:", error); // Esto lo ves tú en la terminal
        res.status(500).json({ message: 'Error interno del servidor', error: error.message }); // Respuesta limpia al cliente
    }
};


exports.obtenerUsuarios = async (req, res) => {
    try {
        const [usuarios] = await db.query(
            'SELECT id_usuario, nombre, correo, id_rol, activo FROM usuarios'
        );
        res.json(usuarios);
    } catch (error) {
        res.status(500).json(error);
    }
};


exports.eliminarUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query(
            'UPDATE usuarios SET activo = FALSE WHERE id_usuario = ?',
            [id]
        );
        res.json({ message: 'Usuario desactivado correctamente' });
    } catch (error) {
        res.status(500).json(error);
    }
};