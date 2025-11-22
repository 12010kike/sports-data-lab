const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    'DATABASE_URL no está definida. Asegúrate de crear el archivo backend/.env basado en backend/.env.example'
  );
}

// En producción (por ejemplo Render) normalmente se requiere SSL.
// Usamos una variable DB_SSL para activarlo cuando sea necesario.
const useSSL = process.env.DB_SSL === 'true';

const pool = new Pool({
  connectionString,
  ssl: useSSL ? { rejectUnauthorized: false } : false
});

module.exports = pool;
