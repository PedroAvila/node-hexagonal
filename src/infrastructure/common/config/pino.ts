import pino, { type Level, type LoggerOptions } from 'pino';
import config from '@/infrastructure/common/config/env';

const isDevelopment = config.NODE_ENV !== 'production';
const logLevel: Level = (config.LOG_LEVEL ??
  (isDevelopment ? 'debug' : 'info')) as Level;

const loggerOptions: LoggerOptions = {
  level: logLevel,
  base: {
    env: config.NODE_ENV,
    service: config.SERVICE_NAME ?? 'api',
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  serializers: {
    err: pino.stdSerializers.err,
  },
  formatters: {
    level(label) {
      return { level: label.toUpperCase() };
    },
    bindings(bindings) {
      return {
        pid: bindings.pid,
        host: bindings.hostname,
      };
    },
  },
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'req.headers["x-api-key"]',
      'password',
      '*.password',
      'token',
      '*.token',
      'accessToken',
      '*.accessToken',
      'refreshToken',
      '*.refreshToken',
      'secret',
      '*.secret',
    ],
    censor: '[REDACTED]',
    remove: false,
  },
  ...(isDevelopment
    ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,host,env,service',
            singleLine: false,
          },
        },
      }
    : {}),
};

export const logger = pino(loggerOptions);

/**
 * Crea un child logger con contexto por petición, job o módulo.
 */
export function createChildLogger(bindings: Record<string, unknown>) {
  return logger.child(bindings);
}
