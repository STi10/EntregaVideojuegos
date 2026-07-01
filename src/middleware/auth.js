const jwt = require('jsonwebtoken');

// Middleware de autenticación por Bearer Token (JWT).
// Protege los endpoints POST, PUT y DELETE.
// El enunciado pide devolver 401 tanto si el token falta como si es inválido.
function auth(req, res, next) {
  const authHeader = req.headers['authorization'];
  // Formato esperado: "Authorization: Bearer <token>"
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token requerido' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { userId, username, email } disponible en el controlador
    next();
  } catch (err) {
    // Firma inválida o token expirado
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
}

module.exports = auth;
