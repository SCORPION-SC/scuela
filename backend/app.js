require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

// MIDDLEWARES
app.use(cors());
app.use(express.json());

// IMPORTAR RUTAS
const authRoutes = require('./routes/authRoutes');
const usuariosRoutes = require('./routes/usuariosRoutes');
const clientesRoutes = require('./routes/clientesRoutes');
const categoriasRoutes = require('./routes/categoriasRoutes');
const marcasRoutes = require('./routes/marcasRoutes');
const proveedoresRoutes = require('./routes/proveedoresRoutes');
const productosRoutes = require('./routes/productosRoutes');
const ventasRoutes = require('./routes/ventasRoutes');
const comprasRoutes = require('./routes/comprasRoutes');

// USAR RUTAS
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/marcas', marcasRoutes);
app.use('/api/proveedores', proveedoresRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/ventas', ventasRoutes);
app.use('/api/compras', comprasRoutes);

// RUTA BASE
app.get('/', (req, res) => {
    res.json({ mensaje: 'API Refaccionaria funcionando' });
});

// PUERTO
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Servidor en: http://192.168.1.85:${PORT}`);
});

// MANEJO DE ERRORES NO CAPTURADOS
process.on('unhandledRejection', (error) => {
    console.error('❌ Error no manejado:', error.message);
});

process.on('uncaughtException', (error) => {
    console.error('❌ Excepción no capturada:', error.message);
    process.exit(1);
});

