const db = require('../db');
const { AppError } = require('../middleware/errorHandler');

// SELECT reutilizable con el JOIN que añade el nombre del estudio.
const SELECT_WITH_STUDIO = `
  SELECT g.*, s.name AS studio_name
  FROM games g
  JOIN studios s ON s.id = g.studio_id
`;

// GET /api/games  (público, incluye nombre del estudio)
const getAll = async (req, res) => {
  const result = await db.query(`${SELECT_WITH_STUDIO} ORDER BY g.id`);
  res.json(result.rows);
};

// GET /api/games/:id  (público, incluye nombre del estudio)
const getById = async (req, res) => {
  const { id } = req.params;
  const result = await db.query(`${SELECT_WITH_STUDIO} WHERE g.id = $1`, [id]);

  if (result.rows.length === 0) {
    throw new AppError('Videojuego no encontrado', 404);
  }
  res.json(result.rows[0]);
};

// POST /api/games  (requiere autenticación)
const create = async (req, res) => {
  const { title, genre, release_year, price, studio_id } = req.body;

  // Verificamos que el estudio exista antes de insertar, para poder
  // devolver un 400 claro en lugar de un error de clave foránea (500).
  const studio = await db.query('SELECT id FROM studios WHERE id = $1', [studio_id]);
  if (studio.rows.length === 0) {
    throw new AppError(`No existe ningún estudio con id ${studio_id}`, 400);
  }

  const result = await db.query(
    `INSERT INTO games (title, genre, release_year, price, studio_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [title, genre ?? null, release_year ?? null, price ?? null, studio_id]
  );

  res.status(201).json(result.rows[0]);
};

// PUT /api/games/:id  (requiere autenticación)
const update = async (req, res) => {
  const { id } = req.params;
  const { title, genre, release_year, price, studio_id } = req.body;

  const studio = await db.query('SELECT id FROM studios WHERE id = $1', [studio_id]);
  if (studio.rows.length === 0) {
    throw new AppError(`No existe ningún estudio con id ${studio_id}`, 400);
  }

  const result = await db.query(
    `UPDATE games
     SET title = $1, genre = $2, release_year = $3, price = $4, studio_id = $5
     WHERE id = $6
     RETURNING *`,
    [title, genre ?? null, release_year ?? null, price ?? null, studio_id, id]
  );

  if (result.rows.length === 0) {
    throw new AppError('Videojuego no encontrado', 404);
  }
  res.json(result.rows[0]);
};

// DELETE /api/games/:id  (requiere autenticación)
const remove = async (req, res) => {
  const { id } = req.params;
  const result = await db.query('DELETE FROM games WHERE id = $1 RETURNING id', [id]);

  if (result.rows.length === 0) {
    throw new AppError('Videojuego no encontrado', 404);
  }
  res.status(200).json({ message: 'Videojuego eliminado correctamente' });
};

module.exports = { getAll, getById, create, update, remove };
