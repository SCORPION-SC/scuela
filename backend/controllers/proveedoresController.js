const db = require('../models/db');

// OBTENER TODOS
exports.getAll = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM proveedores WHERE activo = 1"
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error del servidor" });
    }
};

// OBTENER POR ID
exports.getById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query(
            "SELECT * FROM proveedores WHERE id_proveedor = ? AND activo = 1",
            [id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ message: "Proveedor no encontrado" });
        }
        res.json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error del servidor" });
    }
};

// CREAR
exports.create = async (req, res) => {
    try {
        const { nombre, telefono, email, direccion, rfc } = req.body;
        if (!nombre) {
            return res.status(400).json({ message: "El nombre es obligatorio" });
        }
        const [result] = await db.query(
            `INSERT INTO proveedores 
            (nombre, telefono, email, direccion, rfc) 
            VALUES (?, ?, ?, ?, ?)`,
            [nombre, telefono, email, direccion, rfc]
        );
        res.json({
            message: "Proveedor creado correctamente",
            id: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error del servidor" });
    }
};

// ACTUALIZAR
exports.update = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, telefono, email, direccion, rfc } = req.body;

        const [result] = await db.query(
            `UPDATE proveedores 
             SET nombre=?, telefono=?, email=?, direccion=?, rfc=? 
             WHERE id_proveedor=?`,
            [nombre, telefono, email, direccion, rfc, id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Proveedor no encontrado" });
        }
        res.json({ message: "Proveedor actualizado correctamente" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error del servidor" });
    }
};

// ELIMINAR (SOFT DELETE)
exports.remove = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await db.query(
            "UPDATE proveedores SET activo = 0 WHERE id_proveedor = ?",
            [id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Proveedor no encontrado" });
        }
        res.json({ message: "Proveedor desactivado correctamente" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error del servidor" });
    }
};