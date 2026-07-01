const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { AppError } = require('../middleware/errorHandler');

const SALT_ROUNDS = 10;

// POST /api/auth/register  (público)
// Registra un usuario, hashea la contraseña con bcrypt y devuelve 201
// SIN el password_hash.
const register = async (req, res) => {
  const { username, email, password } = req.body;

  // Comprobamos que no exista ya un usuario con ese email o username.
  const existing = await db.query(
    'SELECT id FROM users WHERE email = $1 OR username = $2',
    [email, username]
  );
  if (existing.rows.length > 0) {
    throw new AppError('El email o el username ya están registrados', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const result = await db.query(
    `INSERT INTO users (username, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, username, email, created_at`,
    [username, email, passwordHash]
  );

  // RETURNING no incluye password_hash, así que la respuesta ya es segura.
  res.status(201).json(result.rows[0]);
};

// POST /api/auth/login  (público)
// Verifica credenciales y devuelve un JWT que expira en 24h.
const login = async (req, res) => {
  const { email, password } = req.body;

  const result = await db.query(
    'SELECT id, username, email, password_hash FROM users WHERE email = $1',
    [email]
  );
  const user = result.rows[0];

  // Mismo mensaje tanto si no existe el usuario como si la contraseña
  // es incorrecta, para no filtrar qué emails están registrados.
  if (!user) {
    throw new AppError('Credenciales incorrectas', 401);
  }

  const passwordOk = await bcrypt.compare(password, user.password_hash);
  if (!passwordOk) {
    throw new AppError('Credenciales incorrectas', 401);
  }

  const payload = { userId: user.id, username: user.username, email: user.email };
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });

  res.json({ token });
};

module.exports = { register, login };
