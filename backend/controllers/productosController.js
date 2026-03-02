const db = require('../models/db');

// Obtener todos
exports.getAll = async (req, res) => {
    try {
        const sql = `
            SELECT 
                p.id_producto,
                p.nombre,
                p.descripcion,
                p.precio_compra,
                p.precio_venta,
                p.stock,
                p.stock_minimo,
                p.activo,
                p.fecha_creacion,
                c.nombre AS categoria,
                m.nombre AS marca,
                pr.nombre AS proveedor
            FROM productos p
            INNER JOIN categorias c ON p.id_categoria = c.id_categoria
            INNER JOIN marcas m ON p.id_marca = m.id_marca
            INNER JOIN proveedores pr ON p.id_proveedor = pr.id_proveedor
            WHERE p.activo = 1
        `;
        const [rows] = await db.query(sql);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: "Error al obtener productos" });
    }
};

// Obtener por ID
exports.getById = async (req, res) => {
    try {
        const { id } = req.params;
        const sql = `
            SELECT p.*
            FROM productos p
            WHERE p.id_producto = ?
        `;
        const [rows] = await db.query(sql, [id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: "Producto no encontrado" });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: "Error al obtener producto" });
    }
};

// Crear
exports.create = async (req, res) => {
    try {
        const {
            nombre,
            descripcion,
            precio_compra,
            precio_venta,
            stock,
            stock_minimo,
            id_categoria,
            id_marca,
            id_proveedor
        } = req.body;
        const sql = `
            INSERT INTO productos
            (nombre, descripcion, precio_compra, precio_venta,
             stock, stock_minimo, id_categoria, id_marca, id_proveedor)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const [result] = await db.query(sql, [
            nombre,
            descripcion,
            precio_compra,
            precio_venta,
            stock,
            stock_minimo,
            id_categoria,
            id_marca,
            id_proveedor
        ]);
        res.json({
            message: "Producto creado correctamente",
            id: result.insertId
        });
    } catch (error) {
        res.status(500).json({ message: "Error al crear producto" });
    }
};

// Actualizar
exports.update = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            nombre,
            descripcion,
            precio_compra,
            precio_venta,
            stock,
            stock_minimo,
            id_categoria,
            id_marca,
            id_proveedor
        } = req.body;

        const sql = `
            UPDATE productos SET
            nombre = ?,
            descripcion = ?,
            precio_compra = ?,
            precio_venta = ?,
            stock = ?,
            stock_minimo = ?,
            id_categoria = ?,
            id_marca = ?,
            id_proveedor = ?
            WHERE id_producto = ?
        `;

        const [result] = await db.query(sql, [
            nombre,
            descripcion,
            precio_compra,
            precio_venta,
            stock,
            stock_minimo,
            id_categoria,
            id_marca,
            id_proveedor,
            id
        ]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Producto no encontrado" });
        }
        res.json({ message: "Producto actualizado correctamente" });
    } catch (error) {
        res.status(500).json({ message: "Error al actualizar producto" });
    }
};

// Eliminación lógica
exports.remove = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query(
            "UPDATE productos SET activo = 0 WHERE id_producto = ?",
            [id]
        );
        res.json({ message: "Producto desactivado correctamente" });
    } catch (error) {
        res.status(500).json({ message: "Error al eliminar producto" });
    }
};