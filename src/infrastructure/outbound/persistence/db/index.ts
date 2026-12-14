/**
 * Node modules
 */
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

/**
 * Custom modules
 */
import config from '@/infrastructure/common/config/env';
import { logger } from '@/infrastructure/common/config/pino';
import * as productsSchema from './schemas/productsSchema';

const schema = {
  ...productsSchema,
};

/**
 * Types
 */
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';

// 1. Connection pool configuration
const pool = new Pool({
  connectionString: config.DATABASE_URL,
  max: 20, // Maximum concurrent connections
  idleTimeoutMillis: 30000, // Close idle connections after 30s
  connectionTimeoutMillis: 2000, // Maximum wait time to establish a connection
});

// 2. Typed Drizzle instance with persistence schemas
export const db: NodePgDatabase<typeof schema> = drizzle(pool, { schema });

/**
 * Establishes a connection to the PostgreSQL database
 */
export const connectToDatabase = async (): Promise<void> => {
  if (!config.DATABASE_URL) {
    throw new Error(
      'PostgreSQL DATABASE_URL is not defined in the configuration.',
    );
  }

  try {
    await pool.query('SELECT 1');
    logger.info('Connected to the PostgreSQL database successfully');
  } catch (err) {
    if (err instanceof Error) {
      logger.error({ err }, 'Failed to connect to the database');
      throw err;
    }
    logger.error({ err }, 'Unknown error connecting to the database');
    throw new Error('Unknown error connecting to the database');
  }
};

/**
 * Disconnects from the PostgreSQL database
 */
export const disconnectFromDatabase = async (): Promise<void> => {
  try {
    await pool.end();
    logger.info('Disconnected from the PostgreSQL database successfully.');
  } catch (err) {
    if (err instanceof Error) {
      logger.error({ err }, 'Error disconnecting from the database');
      throw err;
    }
    logger.error({ err }, 'Unknown error disconnecting from the database');
  }
};
