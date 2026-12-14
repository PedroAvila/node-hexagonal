import { ZodError } from 'zod';
import {
  ValidationException,
  ValidationErrorsMap,
} from './validation-exception';

// Converts a ZodError into a ValidationException with grouped field errors
export function toValidationException(
  error: ZodError,
  message = 'One or more validation errors occurred.',
): ValidationException {
  const errors: ValidationErrorsMap = {};

  for (const issue of error.issues) {
    const field = issue.path.length > 0 ? issue.path.join('.') : 'body';
    errors[field] ??= [];
    errors[field].push(issue.message);
  }

  return ValidationException.fromErrors(errors, message, {
    statusCode: 400,
    cause: error,
  });
}
