/**
 * Node modules
 */
import express, { type Request, type Response } from 'express';
import { pinoHttp } from 'pino-http';
import crypto from 'node:crypto';

/**
 * Custom modules
 */
import config from '@/infrastructure/common/config/env';
import { customExceptionHandler } from '@/infrastructure/inbound/http/middlewares/error-handler';
import { logger } from '@/infrastructure/common/config/pino';
import {
  connectToDatabase,
  disconnectFromDatabase,
} from '@/infrastructure/outbound/persistence/db/index';
import productRoutes from '@/infrastructure/inbound/http/routes/product.routes';

/**
 * Express app initial
 */
const app = express();

/**
 * Enable JSON request body parsing
 */
app.use(express.json());

/**
 * HTTP request logging middleware (must be registered before routes and error handlers)
 */
app.use(
  pinoHttp({
    logger,
    genReqId: (req) => {
      const headerId = req.headers['x-request-id'];
      return typeof headerId === 'string' && headerId.length > 0
        ? headerId
        : crypto.randomUUID();
    },
    autoLogging: {
      ignore: (req) => req.url === '/health',
    },
    customLogLevel: (_req, res, err) => {
      if (res.statusCode >= 500 || err) return 'error';
      if (res.statusCode >= 400) return 'warn';
      return 'info';
    },
  }),
);

/**
 * Graceful Shutdown Handler
 * Defined outside the IIFE so it's registered immediately
 */
const shutdown = async (
  server: ReturnType<typeof app.listen>,
  signal: string,
) => {
  logger.info(`${signal} received. Shutting down gracefully...`);

  server.close(async () => {
    try {
      await disconnectFromDatabase();
      logger.info('Server and database connection closed.');
      process.exit(0);
    } catch (err) {
      logger.error({ err }, 'Error during shutdown:');
      process.exit(1);
    }
  });

  // Force close if it takes too long (e.g., 10 seconds)
  setTimeout(() => {
    logger.error(
      'Could not close connections in time, forcefully shutting down',
    );
    process.exit(1);
  }, 10000);
};

/**
 * Immediately Invoked Async Function Expression (IIFE) to start the server.
 *
 * - Tries to connect to the database before initializing the server.
 * - Starts the server on the specified PORT and logs the running URL
 * - If an error occurs during startup, it is logged, and the procces exits with status 1
 */

(async () => {
  try {
    await connectToDatabase();

    // Endpoint de prueba para confirmar que el servidor levanta
    app.get('/health', (_req: Request, res: Response) => {
      res.status(200).json({ status: 'ok' });
    });

    // Here we will connect the Composition Root / routes later:
    // app.use('/api/v1', v1Routes);
    app.use('/api', productRoutes);

    app.use(customExceptionHandler);

    const server = app.listen(config.PORT, () => {
      logger.info(`Server running: http://localhost:${config.PORT}`);
    });

    // Server-level error handling (e.g. port alredy in use)
    server.on('error', (error) => {
      logger.error({ err: error }, 'Server error');
      if (config.NODE_ENV === 'production') {
        process.exit(1);
      }
    });

    process.on('SIGINT', () => shutdown(server, 'SIGINT')); // Ctrl + C
    process.on('SIGTERM', () => shutdown(server, 'SIGTERM')); // Docker / Cloud stop
  } catch (err) {
    logger.error({ err }, 'Failed to start the server');

    if (config.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
})();
