import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { CreateProductUseCase } from '@/application/ports/create-product-usecase.interface';

export class ProductController {
  // Injects the use case port (already wrapped with ValidationBehavior)
  constructor(private readonly createProductUseCase: CreateProductUseCase) {}

  // Handles POST /products requests and delegates errors to customExceptionHandler
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await this.createProductUseCase.execute(req.body);
      res.status(StatusCodes.CREATED).json(result);
    } catch (error) {
      next(error);
    }
  }
}
