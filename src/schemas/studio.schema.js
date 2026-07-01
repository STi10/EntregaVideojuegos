const { z } = require('zod');

// Esquema de un estudio. Se usa tanto en POST como en PUT: en ambos
// casos el enunciado pide un recurso completo, así que name es obligatorio.
const studioSchema = z.object({
  name: z
    .string()
    .min(1, 'El nombre del estudio es requerido')
    .max(150, 'El nombre no puede superar los 150 caracteres'),
  country: z
    .string()
    .max(100, 'El país no puede superar los 100 caracteres')
    .optional(),
  founded_year: z
    .number()
    .int('El año debe ser un entero')
    .min(1950, 'El año debe ser posterior a 1950')
    .max(2100, 'El año no es válido')
    .optional(),
});

module.exports = { studioSchema };
