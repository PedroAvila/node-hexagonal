import { Request, Response, NextFunction } from 'express';
import { StatusCodes, ReasonPhrases } from 'http-status-codes';
import { BusinessException } from '@/infrastructure/common/exceptions/business-exception';
import { ValidationException } from '@/infrastructure/common/exceptions/validation-exception';
import { logger } from '@/infrastructure/common/config/pino';

export function customExceptionHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  // 1. Loggear el error (equivalente a tu logger.LogError)
  logger.error(
    `[Error] ${req.method} ${req.path} - TraceId: ${req.headers['x-trace-id'] || 'N/A'}`,
  );
  logger.error(err);

  let statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
  let title: string = ReasonPhrases.INTERNAL_SERVER_ERROR;
  let detail =
    'Ocurrió un error inesperado en nuestro sistema. Por favor, intente más tarde.';
  let extensions: Record<string, any> = {};

  // 2. Evaluar el tipo de error (equivalente a tu switch expression de C#)
  if (err instanceof ValidationException) {
    statusCode = err.statusCode;
    title = 'Error de Validación';
    detail = err.message;
    extensions['ValidationErrors'] = err.errors;
  } else if (err instanceof BusinessException) {
    statusCode = err.statusCode;
    title = 'Error de negocio';
    detail = err.message;
  }

  // 3. Formatear la respuesta estilo ProblemDetails
  const problemDetails = {
    type: `https://httpstatuses.com/${statusCode}`,
    title: title,
    status: statusCode,
    detail: detail,
    instance: req.path,
    traceId: req.headers['x-trace-id'] || 'N/A', // O el generador de IDs que uses
    ...extensions,
  };

  // 4. Enviar la respuesta
  res.status(statusCode).json(problemDetails);
}
