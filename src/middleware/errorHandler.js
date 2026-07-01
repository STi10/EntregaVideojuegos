// Clase de error personalizada para lanzar errores con un código HTTP
// concreto desde los controladores (p. ej. 404 o 409).
class AppError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// Middleware centralizado de manejo de errores (4 parámetros).
// Debe registrarse al final, después de todas las rutas.
// Garantiza que el servidor no se caiga y que siempre se responda JSON.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Errores controlados que lanzamos nosotros (AppError) llevan su status.
  const status = err.status || 500;

  if (status >= 500) {
    // Solo registramos en consola los errores realmente inesperados.
    console.error(err);
  }

  res.status(status).json({
    error: status >= 500 ? 'Error interno del servidor' : err.message,
  });
}

module.exports = { AppError, errorHandler };
