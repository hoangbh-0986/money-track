import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { MikroORM, RequestContext } from '@mikro-orm/core';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import apiRoutes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { logger } from './middleware/logger.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize MikroORM
let orm: MikroORM;

async function bootstrap() {
  // Connect to database - use simplified config for dev
  orm = await MikroORM.init({
    driver: PostgreSqlDriver,
    entities: ['./dist/src/entities'],
    entitiesTs: ['./src/entities'],
    dbName: 'money_track',
    host: 'db',
    port: 5432,
    user: 'money_track_user',
    password: 'money_track_password',
    debug: process.env.NODE_ENV === 'development',
  });

  // Middleware
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(logger);

  // Create request context for each request
  app.use((_req, _res, next) => {
    RequestContext.create(orm.em, next);
  });

  // Routes
  app.use('/api', apiRoutes);

  // Error handling (must be last)
  app.use(errorHandler);

  // Start server
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

// Handle shutdown
process.on('SIGINT', async () => {
  if (orm) {
    await orm.close();
  }
  process.exit(0);
});

bootstrap().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

export { orm };
