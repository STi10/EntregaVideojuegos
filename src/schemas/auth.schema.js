const { z } = require('zod');

// Registro: username alfanumérico (3-50), email válido y
// password >= 8 caracteres con al menos una mayúscula y un número.
const registerSchema = z.object({
  username: z
    .string()
    .min(3, 'El username debe tener al menos 3 caracteres')
    .max(50, 'El username no puede superar los 50 caracteres')
    .regex(/^[a-zA-Z0-9]+$/, 'El username solo admite letras y números'),
  email: z.string().email('El email no es válido'),
  password: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .regex(/[A-Z]/, 'La contraseña debe incluir al menos una mayúscula')
    .regex(/[0-9]/, 'La contraseña debe incluir al menos un número'),
});

// Login: solo email y contraseña.
const loginSchema = z.object({
  email: z.string().email('El email no es válido'),
  password: z.string().min(1, 'La contraseña es requerida'),
});

module.exports = { registerSchema, loginSchema };
