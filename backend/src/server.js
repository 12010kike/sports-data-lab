require('dotenv').config();
const app = require('./app');
const pool = require('./config/db');

const PORT = process.env.PORT || 4000;

// Comprobación de conexión a PostgreSQL al iniciar el servidor
async function testDatabaseConnection() {
  try {
    const client = await pool.connect();
    try {
      const result = await client.query('SELECT NOW() AS now');
      console.log('Conexión a PostgreSQL establecida. Hora del servidor:', result.rows[0].now);
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error al conectar con la base de datos PostgreSQL:');
    console.error(error.message);
  }
}

app.listen(PORT, () => {
  console.log(`Sports Data Lab API escuchando en el puerto ${PORT}`);
  testDatabaseConnection();
});
