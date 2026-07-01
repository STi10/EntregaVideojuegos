// Punto de entrada: carga las variables de entorno, comprueba la conexión
// a la base de datos y arranca el servidor Express.
require('dotenv').config();

const app = require('./app');
const { pool } = require('./db');

const PORT = process.env.PORT || 3000;

// Comprobamos la conexión a PostgreSQL antes de aceptar peticiones.
// Si la BD no está disponible, es mejor fallar al arrancar que
// descubrirlo en la primera petición.
pool
  .query('SELECT 1')
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor escuchando en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('No se pudo conectar a la base de datos:', err.message);
    process.exit(1);
  });
