const db = require('../models/db');

// =============================
// OBTENER TODAS LAS VENTAS
// =============================
exports.obtenerVentas = async (req, res) => {
    try {
        const [ventas] = await db.query(`
            SELECT v.*, c.nombre AS cliente
            FROM ventas v
            INNER JOIN clientes c ON v.id_cliente = c.id_cliente
            ORDER BY v.fecha DESC
        `);

        res.json(ventas);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error del servidor' });
    }
};

// =============================
// OBTENER VENTA POR ID (CON DETALLE)
// =============================
exports.obtenerVentaPorId = async (req, res) => {
    try {
        const { id } = req.params;

        const [venta] = await db.query(
            'SELECT * FROM ventas WHERE id_venta = ?',
            [id]
        );

        if (venta.length === 0) {
            return res.status(404).json({ message: 'Venta no encontrada' });
        }

        const [detalle] = await db.query(`
            SELECT dv.*, p.nombre
            FROM detalle_venta dv
            INNER JOIN productos p ON dv.id_producto = p.id_producto
            WHERE dv.id_venta = ?
        `, [id]);

        res.json({
            venta: venta[0],
            detalle
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error del servidor' });
    }
};

// CREAR VENTA (CON TRANSACCIÓN)
exports.crearVenta = async (req, res) => {

    const { id_cliente, productos } = req.body;

    if (!id_cliente || !productos || productos.length === 0) {
        return res.status(400).json({
            message: 'Datos incompletos'
        });
    }

    const connection = await db.getConnection();

    try {
        const id_usuario = req.usuario.id_usuario;
        await connection.beginTransaction();
        let subtotalGeneral = 0;
        let totalGeneral = 0;

        // Insertar venta
        const [ventaResult] = await connection.query(
            'INSERT INTO ventas (id_cliente, id_usuario, fecha, subtotal, total) VALUES (?, ?, NOW(), 0, 0)',
            [id_cliente, id_usuario]
        );

        const idVenta = ventaResult.insertId;

        // Recorrer productos
        for (const item of productos) {
            const [productoDB] = await connection.query(
                'SELECT stock, precio_venta FROM productos WHERE id_producto = ?',
                [item.id_producto]
            );
            if (productoDB.length === 0) {
                throw new Error('Producto no existe');
            }
            const producto = productoDB[0];
            if (producto.stock < item.cantidad) {
                throw new Error(`Stock insuficiente para producto ID ${item.id_producto}`);
            }

            const precio = producto.precio_venta;
            const subtotal = precio * item.cantidad;
            subtotalGeneral += subtotal;
            totalGeneral += subtotal;

            // Insertar detalle
            await connection.query(
                `INSERT INTO detalle_venta 
                (id_venta, id_producto, cantidad, precio_unitario, subtotal)
                VALUES (?, ?, ?, ?, ?)`,
                [idVenta, item.id_producto, item.cantidad, precio, subtotal]
            );

            // Actualizar stock
            await connection.query(
                'UPDATE productos SET stock = stock - ? WHERE id_producto = ?',
                [item.cantidad, item.id_producto]
            );
        }

        // Actualizar totales
        await connection.query(
            'UPDATE ventas SET subtotal = ?, total = ? WHERE id_venta = ?',
            [subtotalGeneral, totalGeneral, idVenta]
        );
        await connection.commit();
        res.status(201).json({
            message: 'Venta creada correctamente',
            id_venta: idVenta
        });

    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({
            message: error.message || 'Error al crear venta'
        });
    } finally {
        connection.release();
    }
};

// ACTUALIZAR VENTA
exports.actualizarVenta = async (req, res) => {

    const { id } = req.params;
    const { productos } = req.body;

    if (!productos || productos.length === 0) {
        return res.status(400).json({ message: "Datos incompletos" });
    }

    const connection = await db.getConnection();

    try {

        await connection.beginTransaction();
        // 1️⃣ Obtener detalles actuales
        const [detallesActuales] = await connection.query(
            "SELECT * FROM detalle_venta WHERE id_venta = ?",
            [id]
        );

        // 2️⃣ Devolver stock
        for (const item of detallesActuales) {
            await connection.query(
                "UPDATE productos SET stock = stock + ? WHERE id_producto = ?",
                [item.cantidad, item.id_producto]
            );
        }

        // 3️⃣ Eliminar detalle anterior
        await connection.query(
            "DELETE FROM detalle_venta WHERE id_venta = ?",
            [id]
        );

        let subtotalGeneral = 0;

        // 4️⃣ Insertar nuevo detalle
        for (const item of productos) {

            const [productoDB] = await connection.query(
                "SELECT precio_venta, stock FROM productos WHERE id_producto = ?",
                [item.id_producto]
            );
            const producto = productoDB[0];
            if (producto.stock < item.cantidad) {
                throw new Error("Stock insuficiente");
            }
            const subtotal = producto.precio_venta * item.cantidad;
            subtotalGeneral += subtotal;
            await connection.query(
                `INSERT INTO detalle_venta
                (id_venta, id_producto, cantidad, precio_unitario, subtotal)
                VALUES (?, ?, ?, ?, ?)`,
                [id, item.id_producto, item.cantidad, producto.precio_venta, subtotal]
            );

            await connection.query(
                "UPDATE productos SET stock = stock - ? WHERE id_producto = ?",
                [item.cantidad, item.id_producto]
            );
        }

        // 5️⃣ Actualizar totales
        await connection.query(
            "UPDATE ventas SET subtotal = ?, total = ? WHERE id_venta = ?",
            [subtotalGeneral, subtotalGeneral, id]
        );

        await connection.commit();
        res.json({ message: "Venta actualizada correctamente" });
    } catch (error) {

        await connection.rollback();
        res.status(500).json({ message: error.message });
    } finally {
        connection.release();
    }
};

// ELIMINAR VENTA (SOLO ADMIN)
// ELIMINAR VENTA
exports.eliminarVenta = async (req, res) => {
    const connection = await db.getConnection();
    try {
        const { id } = req.params;
        await connection.beginTransaction();
        
        const [detalles] = await connection.query('SELECT * FROM detalle_venta WHERE id_venta = ?', [id]);
        for (const item of detalles) {
            await connection.query('UPDATE productos SET stock = stock + ? WHERE id_producto = ?', [item.cantidad, item.id_producto]);
        }
        await connection.query('DELETE FROM detalle_venta WHERE id_venta = ?', [id]);
        await connection.query('DELETE FROM ventas WHERE id_venta = ?', [id]);

        await connection.commit();
        res.json({ message: 'Venta eliminada correctamente' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: 'Error al eliminar venta' });
    } finally {
        connection.release();
    }
}; // <--- AQUÍ TERMINA ELIMINAR

// ✅ ESTA FUNCIÓN DEBE ESTAR AFUERA, ASÍ:
exports.obtenerCorteHoy = async (req, res) => {
    try {
        const query = `
            SELECT 
                CURDATE() as fecha,
                IFNULL(SUM(total), 0) as total_ventas,
                COUNT(id_venta) as cantidad_ventas,
                0 as total_descuentos,
                IFNULL(SUM(total), 0) as neto
            FROM ventas 
            WHERE DATE(fecha) = CURDATE()
        `;
        const [resultado] = await db.query(query);
        res.json(resultado[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener el corte' });
    }
};