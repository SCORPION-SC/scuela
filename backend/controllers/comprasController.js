const db = require('../models/db');

// =============================
// OBTENER TODAS LAS COMPRAS
// =============================
exports.obtenerCompras = async (req, res) => {
    try {
        const [compras] = await db.query(`
            SELECT c.*, p.nombre AS proveedor
            FROM compras c
            INNER JOIN proveedores p ON c.id_proveedor = p.id_proveedor
            ORDER BY c.fecha DESC
        `);

        res.json(compras);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error del servidor' });
    }
};

// =============================
// OBTENER COMPRA POR ID (CON DETALLE)
// =============================
exports.obtenerCompraPorId = async (req, res) => {
    try {
        const { id } = req.params;

        const [compra] = await db.query(
            'SELECT * FROM compras WHERE id_compra = ?',
            [id]
        );

        if (compra.length === 0) {
            return res.status(404).json({ message: 'Compra no encontrada' });
        }

        const [detalle] = await db.query(`
            SELECT dc.*, p.nombre
            FROM detalle_compra dc
            INNER JOIN productos p ON dc.id_producto = p.id_producto
            WHERE dc.id_compra = ?
        `, [id]);

        res.json({
            compra: compra[0],
            detalle
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error del servidor' });
    }
};

// =============================
// CREAR COMPRA (CON TRANSACCIÓN)
exports.crearCompra = async (req, res) => {

    const connection = await db.getConnection();

    try {

        const { id_proveedor, productos } = req.body;

        if (!id_proveedor || !productos || productos.length === 0) {
            return res.status(400).json({
                message: 'Datos incompletos'
            });
        }

        await connection.beginTransaction();

        let total = 0;

        const [compraResult] = await connection.query(
            'INSERT INTO compras (id_proveedor, fecha, total) VALUES (?, NOW(), 0)',
            [id_proveedor]
        );

        const idCompra = compraResult.insertId;

        for (const item of productos) {

            // 🔥 OBTENER PRECIO REAL DESDE LA BD
            const [productoDB] = await connection.query(
                'SELECT precio_compra FROM productos WHERE id_producto = ?',
                [item.id_producto]
            );

            if (productoDB.length === 0) {
                throw new Error('Producto no encontrado');
            }

            const precio = productoDB[0].precio_compra;
            const subtotal = precio * item.cantidad;

            total += subtotal;

            await connection.query(
                `INSERT INTO detalle_compra
                (id_compra, id_producto, cantidad, precio_unitario, subtotal)
                VALUES (?, ?, ?, ?, ?)`,
                [idCompra, item.id_producto, item.cantidad, precio, subtotal]
            );

            await connection.query(
                'UPDATE productos SET stock = stock + ? WHERE id_producto = ?',
                [item.cantidad, item.id_producto]
            );
        }

        await connection.query(
            'UPDATE compras SET total = ? WHERE id_compra = ?',
            [total, idCompra]
        );

        await connection.commit();

        res.status(201).json({
            message: 'Compra registrada correctamente'
        });

    } catch (error) {

        await connection.rollback();
        console.error(error);

        res.status(500).json({
            message: error.message
        });

    } finally {
        connection.release();
    }
};

exports.actualizarCompra = async (req, res) => {

    const connection = await db.getConnection();

    try {

        const { id } = req.params;
        const { productos } = req.body;

        if (!productos || productos.length === 0) {
            return res.status(400).json({ message: "Datos incompletos" });
        }

        await connection.beginTransaction();

        // 🔁 1️⃣ Obtener detalle actual
        const [detallesActuales] = await connection.query(
            'SELECT * FROM detalle_compra WHERE id_compra = ?',
            [id]
        );

        // 🔁 2️⃣ Revertir stock anterior
        for (const item of detallesActuales) {
            await connection.query(
                'UPDATE productos SET stock = stock - ? WHERE id_producto = ?',
                [item.cantidad, item.id_producto]
            );
        }

        // 🔁 3️⃣ Borrar detalle viejo
        await connection.query(
            'DELETE FROM detalle_compra WHERE id_compra = ?',
            [id]
        );

        let total = 0;

        // 🔁 4️⃣ Insertar nuevo detalle
        for (const item of productos) {

            const [productoDB] = await connection.query(
                'SELECT precio_compra FROM productos WHERE id_producto = ?',
                [item.id_producto]
            );

            const precio = productoDB[0].precio_compra;
            const subtotal = precio * item.cantidad;

            total += subtotal;

            await connection.query(
                `INSERT INTO detalle_compra
                (id_compra, id_producto, cantidad, precio_unitario, subtotal)
                VALUES (?, ?, ?, ?, ?)`,
                [id, item.id_producto, item.cantidad, precio, subtotal]
            );

            // 🔁 5️⃣ Volver a sumar stock nuevo
            await connection.query(
                'UPDATE productos SET stock = stock + ? WHERE id_producto = ?',
                [item.cantidad, item.id_producto]
            );
        }

        // 🔁 6️⃣ Actualizar total
        await connection.query(
            'UPDATE compras SET total = ? WHERE id_compra = ?',
            [total, id]
        );

        await connection.commit();

        res.json({ message: "Compra actualizada correctamente" });

    } catch (error) {

        await connection.rollback();
        console.error(error);

        res.status(500).json({ message: error.message });

    } finally {
        connection.release();
    }
};


// ELIMINAR COMPRA (SOLO ADMIN)
// =============================
exports.eliminarCompra = async (req, res) => {
    const connection = await db.getConnection();

    try {
        const { id } = req.params;

        await connection.beginTransaction();

        // Obtener detalles para revertir stock
        const [detalles] = await connection.query(
            'SELECT * FROM detalle_compra WHERE id_compra = ?',
            [id]
        );

        for (const item of detalles) {
            await connection.query(
                'UPDATE productos SET stock = stock - ? WHERE id_producto = ?',
                [item.cantidad, item.id_producto]
            );
        }

        await connection.query(
            'DELETE FROM detalle_compra WHERE id_compra = ?',
            [id]
        );

        await connection.query(
            'DELETE FROM compras WHERE id_compra = ?',
            [id]
        );

        await connection.commit();

        res.json({ message: 'Compra eliminada correctamente' });

    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: 'Error al eliminar compra' });
    } finally {
        connection.release();
    }
};