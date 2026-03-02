const jwt = require('jsonwebtoken');

// ===============================
// VERIFICAR TOKEN
// ===============================
exports.verificarToken = (req, res, next) => {
    try {
        const token = req.headers['authorization'];

        if (!token) {
            return res.status(403).json({
                message: 'Token requerido'
            });
        }

        const tokenLimpio = token.replace('Bearer ', '');

        const decoded = jwt.verify(tokenLimpio, process.env.JWT_SECRET);

        req.usuario = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Token inválido'
        });
    }
};

// ===============================
// VERIFICAR ROL
// ===============================
exports.verificarRol = (rolesPermitidos) => {
    return (req, res, next) => {
        if (!rolesPermitidos.includes(req.usuario.id_rol)) {
            return res.status(403).json({
                message: 'No tienes permisos para esta acción'
            });
        }
        next();
    };
};