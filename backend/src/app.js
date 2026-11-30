const express = require('express');
const cors = require('cors');
const bookRoutes = require('./routes/bookRoutes');

const app = express();

// CORS_ORIGIN aceita uma ou mais origens separadas por vírgula
// (ex: https://lendomais-frontend.onrender.com). Sem a variável, libera todas.
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : '*',
  })
);
app.use(express.json());

// Rota raiz e health check — usadas pelo Render para saber se o serviço está no ar.
app.get('/', (req, res) => {
  res.json({ service: 'LendoMais API', status: 'ok', docs: '/api/books' });
});
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

app.use('/api/books', bookRoutes);

module.exports = app;
