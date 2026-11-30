const { Pool } = require('pg');
require('dotenv').config();

// Em produção (Render) usamos DATABASE_URL (connection string completa).
// Localmente, caímos nas variáveis separadas DB_HOST, DB_USER, etc.
const connectionString = process.env.DATABASE_URL;

// O PostgreSQL do Render (e da maioria dos provedores) exige SSL em conexões externas.
// DB_SSL=false desliga o SSL (útil para o Postgres local / docker-compose).
const useSSL = connectionString && process.env.DB_SSL !== 'false';

const pool = connectionString
  ? new Pool({
      connectionString,
      ssl: useSSL ? { rejectUnauthorized: false } : false,
    })
  : new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'books_db',
    });

const initDatabase = async () => {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS books (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      author VARCHAR(255) NOT NULL,
      published_year INTEGER,
      isbn VARCHAR(50),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;
  await pool.query(createTableQuery);
};

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
  initDatabase,
};
