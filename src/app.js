import 'dotenv/config';
import fs from 'node:fs';
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
import routes from './routes/index.js';
import { logger } from './middleware/logger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 8100;

// Swagger баримт бичгийг openapi.yaml файлаас уншина
const openapi = YAML.parse(fs.readFileSync(new URL('../openapi.yaml', import.meta.url), 'utf8'));

app.use(logger);
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000' }));
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.use(routes);

app.use(notFound);
app.use(errorHandler);

// Express 5: порт эзлэгдсэн гэх мэт алдаа callback-д ирнэ
app.listen(PORT, (err) => {
  if (err) {
    console.error(`Сервер асаж чадсангүй: ${err.message}`);
    process.exit(1);
  }
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Swagger: http://localhost:${PORT}/docs`);
});
