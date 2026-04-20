const mysql = require('mysql2');

const connection = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Verificar conexión
connection.getConnection((err, conn) => {
    if (err) {
        if (err.code === 'PROTOCOL_CONNECTION_LOST') {
            console.error('❌ La conexión a la base de datos se perdió');
        }
        if (err.code === 'ER_CON_COUNT_ERROR') {
            console.error('❌ Demasiadas conexiones a la base de datos');
        }
        if (err.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('❌ Error de acceso a la base de datos (usuario/contraseña)');
        }
        if (err.code === 'ER_BAD_DB_ERROR') {
            console.error('❌ La base de datos no existe: ' + process.env.DB_NAME);
        }
        console.error('💡 Asegúrate de que MySQL está corriendo y la base de datos existe');
    }
    if (conn) {
        conn.release();
        console.log('✅ Conectado a base de datos: ' + process.env.DB_NAME);
    }
});

module.exports = connection.promise();