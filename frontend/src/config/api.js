// Punto base de la API.
// En desarrollo: usa http://localhost:4000
// En producción: se toma de VITE_API_BASE_URL
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

export default API_BASE_URL;

