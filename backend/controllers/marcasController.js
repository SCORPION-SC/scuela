const db = require('../models/db');

// Obtener todas
exports.getAll = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM marcas");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: "Error al obtener marcas" });
    }
};

// Crear
exports.create = async (req, res) => {
    try {
        const { nombre, descripcion } = req.body;
        if (!nombre) {
            return res.status(400).json({ message: "El nombre es obligatorio" });
        }
        const [result] = await db.query(
            "INSERT INTO marcas (nombre, descripcion) VALUES (?, ?)",
            [nombre, descripcion]
        );
        res.json({
            message: "Marca creada correctamente",
            id: result.insertId
        });
    } catch (error) {
        res.status(500).json({ message: "Error al crear marca" });
    }
};

// Actualizar
exports.update = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, descripcion } = req.body;
        const [result] = await db.query(
            "UPDATE marcas SET nombre = ?, descripcion = ? WHERE id_marca = ?",
            [nombre, descripcion, id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Marca no encontrada" });
        }
        res.json({ message: "Marca actualizada correctamente" });
    } catch (error) {
        res.status(500).json({ message: "Error al actualizar marca" });
    }
};

// Eliminar
exports.remove = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await db.query(
            "DELETE FROM marcas WHERE id_marca = ?",
            [id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Marca no encontrada" });
        }
        res.json({ message: "Marca eliminada correctamente" });
    } catch (error) {
        res.status(500).json({ message: "Error al eliminar marca" });
    }
};