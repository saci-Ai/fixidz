// index.js
// Starts the Express server: loads .env, sets up JSON + CORS, and connects every route file.

import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import shopsRouter from './routes/shops.js';
import repairsRouter from './routes/repairs.js';
import customersRouter from './routes/customers.js';
import repairCategoriesRouter from './routes/repairCategories.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Allow the React app to call this API, and read JSON request bodies
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// Health check: a quick way to see that the server is running
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Resource routes (each file protects its own routes with the auth middleware)
app.use('/api/shops', shopsRouter);
app.use('/api/repairs', repairsRouter);
app.use('/api/customers', customersRouter);
app.use('/api/repair-categories', repairCategoriesRouter);

// Unknown route → 404 in JSON
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Last safety net: any unexpected error → 500 in JSON (also catches bad JSON bodies)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request body is not valid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

// Start listening
app.listen(PORT, () => {
  console.log(`FixiDZ API running on http://localhost:${PORT}`);
});
