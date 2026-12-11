/**
 * Node modules
 */
import express, { type Request, type Response } from 'express';

/**
 * Custom modules
 */
import config from '@/infrastucture/common/config/env';

/**
 * Express app initial
 */
const app = express();

/**
 * Enable JSON request body parsing
 */
app.use(express.json());

/**
 * Immediately Invoked Async Function Expression (IIFE) to start the server.
 *
 * - Tries to connect to the database before initializing the server.
 * - Starts the server on the specified PORT and logs the running URL
 * - If an error occurs during startup, it is logged, and the procces exits with status 1
 */

(async () => {
  try {
    // Endpoint de prueba para confirmar que el servidor levanta
    app.get('/health', (_req: Request, res: Response) => {
      res.status(200).json({ status: 'ok' });
    });

    // Aquí conectaremos el Composition Root / rutas más adelante:
    // app.use('/api/v1', v1Routes);

    app.listen(config.PORT, () => {
      console.log(`Server running: http://localhost:${config.PORT}`);
    });
  } catch (err) {
    console.error('Failed to start the server', err);

    if (config.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
})();
