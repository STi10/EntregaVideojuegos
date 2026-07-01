// Middleware genérico de validación con Zod.
// Recibe un esquema y valida el body de la petición contra él.
// Si falla, responde 400 con una lista de errores descriptivos.
// Si pasa, sustituye req.body por los datos ya validados y parseados.
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    // Aplanamos los errores de Zod a { campo, mensaje } para una respuesta clara.
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return res.status(400).json({ error: 'Datos de entrada no válidos', errors });
  }

  req.body = result.data;
  next();
};

module.exports = validate;
