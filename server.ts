import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { cosmosRouter } from './src/routes/cosmos.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const swaggerUiDir = path.join(__dirname, 'client', 'docs', 'swagger-ui');

const app = express();
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || '0.0.0.0';

app.use(express.json({ limit: '1mb' }));

app.use((_req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  next();
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'cosmos-sdk-gateway' });
});

app.use('/cosmos', cosmosRouter);

// Serve the original Cosmos SDK Swagger UI and OpenAPI specification at /
app.use('/', express.static(swaggerUiDir));

app.listen(port, host, () => {
  console.log(`Cosmos SDK REST Gateway & Swagger UI listening on http://${host}:${port}`);
});
