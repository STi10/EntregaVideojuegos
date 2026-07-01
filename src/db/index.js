// Pool de conexiones a PostgreSQL.
// Se usa un Pool (en lugar de un Client suelto) para reutilizar conexiones
// entre peticiones. Se exporta un helper `query` que es lo único que
// necesitan los controladores: así todas las consultas pasan por el mismo
// punto y siempre van parametrizadas.
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// text = consulta SQL con placeholders ($1, $2...), params = valores.
// pg escapa los valores por nosotros -> evita inyección SQL.
const query = (text, params) => pool.query(text, params);

module.exports = { pool, query };
