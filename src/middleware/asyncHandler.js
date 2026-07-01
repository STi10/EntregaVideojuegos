// Envuelve un controlador async para que cualquier error (incluidos los
// rechazos de promesas) se reenvíe automáticamente al middleware de errores
// mediante next(err). Evita repetir try/catch en cada controlador.
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
