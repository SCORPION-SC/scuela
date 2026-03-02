const db = require('../models/db');

const crearCliente = async (req, res) => {
    try {
        const { nombre, telefono, email, direccion } = req.body;

        if (!nombre) {
            return res.status(400).json({ message: 'El nombre es obligatorio' });
        }

        await db.query(
            `INSERT INTO clientes (nombre, telefono, email, direccion)
             VALUES (?, ?, ?, ?)`,
            [nombre, telefono, email, direccion]
        );

        res.status(201).json({ message: 'Cliente creado correctamente' });

    } catch (error) {
        res.status(500).json(error);
    }
};

const obtenerClientes = async (req, res) => {
    try {
        const [clientes] = await db.query(
            `SELECT * FROM clientes WHERE activo = 1`
        );

        res.json(clientes);

    } catch (error) {
        res.status(500).json(error);
    }
};

const obtenerClientePorId = async (req, res) => {
    try {
        const { id } = req.params;

        const [cliente] = await db.query(
            `SELECT * FROM clientes WHERE id_cliente = ? AND activo = 1`,
            [id]
        );

        if (cliente.length === 0) {
            return res.status(404).json({ message: 'Cliente no encontrado' });
        }

        res.json(cliente[0]);

    } catch (error) {
        res.status(500).json(error);
    }
};

const actualizarCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, telefono, email, direccion } = req.body;

        await db.query(
            `UPDATE clientes 
             SET nombre = ?, telefono = ?, email = ?, direccion = ?
             WHERE id_cliente = ?`,
            [nombre, telefono, email, direccion, id]
        );

        res.json({ message: 'Cliente actualizado correctamente' });

    } catch (error) {
        res.status(500).json(error);
    }
};

const eliminarCliente = async (req, res) => {
    try {
        const { id } = req.params;

        await db.query(
            `UPDATE clientes SET activo = 0 WHERE id_cliente = ?`,
            [id]
        );

        res.json({ message: 'Cliente eliminado correctamente' });

    } catch (error) {
        res.status(500).json(error);
    }
};

module.exports = {
    crearCliente,
    obtenerClientes,
    obtenerClientePorId,
    actualizarCliente,
    eliminarCliente
};