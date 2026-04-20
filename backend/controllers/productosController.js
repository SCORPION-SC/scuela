const db = require('../models/db');

// =============================
// 1. OBTENER TODOS (LECTURA)
// =============================
exports.getAll = async (req, res) => {
    try {
        const sql = `
            SELECT 
                p.id_producto, p.nombre, p.descripcion, p.precio_compra, 
                p.precio_venta, p.stock, p.stock_minimo, p.activo,
                c.nombre AS categoria, 
                m.nombre AS marca, 
                pr.nombre AS proveedor
            FROM productos p
            LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
            LEFT JOIN marcas m ON p.id_marca = m.id_marca
            LEFT JOIN proveedores pr ON p.id_proveedor = pr.id_proveedor
            WHERE p.activo = 1
        `;
        const [rows] = await db.query(sql);
        res.json(rows);
    } catch (error) {
        console.error("Error en getAll:", error);
        res.status(500).json({ message: "Error al obtener productos" });
    }
};

// =============================
// 2. OBTENER POR ID
// =============================
exports.getById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query('SELECT * FROM productos WHERE id_producto = ?', [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: "Producto no encontrado" });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: "Error al obtener producto" });
    }
};

// =============================
// 3. CREAR PRODUCTO
// =============================
exports.create = async (req, res) => {
    try {
        const {
            nombre, descripcion, precio_compra, precio_venta,
            stock, stock_minimo, id_categoria, id_marca, id_proveedor
        } = req.body;

        const sql = `
            INSERT INTO productos
            (nombre, descripcion, precio_compra, precio_venta,
             stock, stock_minimo, id_categoria, id_marca, id_proveedor, activo)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
        `;

        const [result] = await db.query(sql, [
            nombre, descripcion, precio_compra, precio_venta,
            stock, stock_minimo, id_categoria, id_marca, id_proveedor
        ]);

        res.status(201).json({
            message: "Producto creado correctamente",
            id: result.insertId
        });
    } catch (error) {
        console.error("Error en create:", error);
        res.status(500).json({ message: "Error al crear producto" });
    }
};

// =============================
// 4. ACTUALIZAR PRODUCTO
// =============================
exports.update = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            nombre, descripcion, precio_compra, precio_venta,
            stock, stock_minimo, id_categoria, id_marca, id_proveedor
        } = req.body;

        const sql = `
            UPDATE productos SET
            nombre = ?, descripcion = ?, precio_compra = ?, precio_venta = ?,
            stock = ?, stock_minimo = ?, id_categoria = ?, id_marca = ?, id_proveedor = ?
            WHERE id_producto = ?
        `;

        const [result] = await db.query(sql, [
            nombre, descripcion, precio_compra, precio_venta,
            stock, stock_minimo, id_categoria, id_marca, id_proveedor, id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Producto no encontrado" });
        }
        res.json({ message: "Producto actualizado correctamente" });
    } catch (error) {
        console.error("Error en update:", error);
        res.status(500).json({ message: "Error al actualizar producto" });
    }
};

// =============================
// 5. ELIMINAR (LÓGICO)
// =============================
exports.remove = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query("UPDATE productos SET activo = 0 WHERE id_producto = ?", [id]);
        res.json({ message: "Producto eliminado correctamente" });
    } catch (error) {
        res.status(500).json({ message: "Error al eliminar producto" });
    }
};