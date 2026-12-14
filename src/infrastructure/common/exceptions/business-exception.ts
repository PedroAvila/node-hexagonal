// src/domain/exceptions/BusinessException.ts
export class BusinessException extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.name = 'BusinessException';
    this.statusCode = statusCode;

    // Necesario en TypeScript al extender clases nativas
    Object.setPrototypeOf(this, BusinessException.prototype);
  }
}

// (Opcional) Una excepción específica para validaciones
export class ValidationException extends BusinessException {
  public readonly errors: any[];

  constructor(message: string, errors: any[] = []) {
    super(message, 422); // 422 Unprocessable Entity
    this.name = 'ValidationException';
    this.errors = errors;
    Object.setPrototypeOf(this, ValidationException.prototype);
  }
}
