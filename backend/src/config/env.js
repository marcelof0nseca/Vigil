const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function toNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const requiredEnvironmentVariables = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const missingVariables = requiredEnvironmentVariables.filter((key) => !process.env[key]);

if (missingVariables.length > 0) {
  throw new Error(`Variaveis de ambiente ausentes: ${missingVariables.join(', ')}`);
}

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: toNumber(process.env.PORT, 3000),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  db: {
    host: process.env.DB_HOST,
    port: toNumber(process.env.DB_PORT, 5432),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  },
  mapDefaults: {
    lat: Number(process.env.DEFAULT_MAP_LAT || '-3.7319'),
    lng: Number(process.env.DEFAULT_MAP_LNG || '-38.5267'),
  },
};
