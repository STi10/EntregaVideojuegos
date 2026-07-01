const db = require('../db');
const { AppError } = require('../middleware/errorHandler');

// GET /api/studios  (público)
const getAll = async (req, res) => {
  const result = await db.query('SELECT * FROM studios ORDER BY id');
  res.json(result.rows);
};

// GET /api/studios/:id  (público)
const getById = async (req, res) => {
  const { id } = req.params;
  const result = await db.query('SELECT * FROM studios WHERE id = $1', [id]);

  if (result.rows.length === 0) {
    throw new AppError('Estudio no encontrado', 404);
  }
  res.json(result.rows[0]);
};

// GET /api/studios/:id/games  (público, JOIN)
// Devuelve los datos del estudio y la lista de sus videojuegos.
const getGames = async (req, res) => {
  const { id } = req.params;

  const studioResult = await db.query('SELECT * FROM studios WHERE id = $1', [id]);
  if (studioResult.rows.length === 0) {
    throw new AppError('Estudio no encontrado', 404);
  }

  const gamesResult = await db.query(
    'SELECT * FROM games WHERE studio_id = $1 ORDER BY id',
    [id]
  );

  res.json({ ...studioResult.rows[0], games: gamesResult.rows });
};

// POST /api/studios  (requiere autenticación)
const create = async (req, res) => {
  const { name, country, founded_year } = req.body;

  const result = await db.query(
    `INSERT INTO studios (name, country, founded_year)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [name, country ?? null, founded_year ?? null]
  );

  res.status(201).json(result.rows[0]);
};

// PUT /api/studios/:id  (requiere autenticación)
const update = async (req, res) => {
  const { id } = req.params;
  const { name, country, founded_year } = req.body;

  const result = await db.query(
    `UPDATE studios
     SET name = $1, country = $2, founded_year = $3
     WHERE id = $4
     RETURNING *`,
    [name, country ?? null, founded_year ?? null, id]
  );

  if (result.rows.length === 0) {
    throw new AppError('Estudio no encontrado', 404);
  }
  res.json(result.rows[0]);
};

// DELETE /api/studios/:id  (requiere autenticación)
// Si el estudio tiene videojuegos asociados, devuelve 409 Conflict.
const remove = async (req, res) => {
  const { id } = req.params;

  const games = await db.query(
    'SELECT 1 FROM games WHERE studio_id = $1 LIMIT 1',
    [id]
  );
  if (games.rows.length > 0) {
    throw new AppError(
      'No se puede eliminar el estudio: tiene videojuegos asociados',
      409
    );
  }

  const result = await db.query('DELETE FROM studios WHERE id = $1 RETURNING id', [id]);
  if (result.rows.length === 0) {
    throw new AppError('Estudio no encontrado', 404);
  }

  res.status(200).json({ message: 'Estudio eliminado correctamente' });
};

module.exports = { getAll, getById, getGames, create, update, remove };
