const { z } = require('zod');

// Esquema de un videojuego. studio_id es obligatorio porque un juego
// siempre pertenece a un estudio (clave foránea NOT NULL en la BD).
const gameSchema = z.object({
  title: z
    .string()
    .min(1, 'El título es requerido')
    .max(200, 'El título no puede superar los 200 caracteres'),
  genre: z
    .string()
    .max(100, 'El género no puede superar los 100 caracteres')
    .optional(),
  release_year: z
    .number()
    .int('El año debe ser un entero')
    .min(1950, 'El año debe ser posterior a 1950')
    .max(2100, 'El año no es válido')
    .optional(),
  price: z
    .number()
    .nonnegative('El precio no puede ser negativo')
    .optional(),
  studio_id: z
    .number()
    .int('El studio_id debe ser un entero')
    .positive('El studio_id debe ser un entero positivo'),
});

module.exports = { gameSchema };
