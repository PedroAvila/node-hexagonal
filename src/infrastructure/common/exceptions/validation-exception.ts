export type ValidationErrorsMap = Record<string, string[]>;

export interface ValidationResultData {
  errors: ValidationErrorsMap;
  issuesCount: number;
}

export interface ValidationExceptionOptions {
  statusCode?: number;
  cause?: unknown;
}

export class ValidationException extends Error {
  public readonly statusCode: number;
  public readonly errors: ValidationErrorsMap;
  public readonly validationResult: ValidationResultData;

  constructor(
    message = 'One or more validation errors occurred.',
    errors: ValidationErrorsMap = {},
    options: ValidationExceptionOptions = {},
  ) {
    super(
      message,
      options.cause !== undefined ? { cause: options.cause } : undefined,
    );

    this.name = 'ValidationException';
    this.statusCode = options.statusCode ?? 400;
    this.errors = errors;
    this.validationResult = {
      errors,
      issuesCount: Object.values(errors).reduce(
        (acc, list) => acc + list.length,
        0,
      ),
    };

    Object.setPrototypeOf(this, new.target.prototype);
  }

  // Creates a ValidationException from a field-to-messages error map
  public static fromErrors(
    errors: ValidationErrorsMap,
    message = 'One or more validation errors occurred.',
    options: ValidationExceptionOptions = {},
  ): ValidationException {
    return new ValidationException(message, errors, options);
  }

  // Creates a ValidationException from a structured ValidationResultData object
  public static fromValidationResult(
    result: ValidationResultData,
    message = 'One or more validation errors occurred.',
    options: ValidationExceptionOptions = {},
  ): ValidationException {
    return new ValidationException(message, result.errors, options);
  }
}
