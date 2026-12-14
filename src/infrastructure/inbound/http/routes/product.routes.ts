import { Router } from 'express';
import { ValidationBehavior } from '@/infrastructure/common/behaviors/validation-behavior';
import {
  createProductSchema,
  CreateProductUseCaseImpl,
} from '@/application/use-case/create-product-usecase-impl';
import { ProductRepositoryImpl } from '@/infrastructure/outbound/persistence/product.repository-impl';
import { ProductController } from '../controllers/product.controller';

const router = Router();

// Instantiates persistence, use case, and automatic DTO validation wrapper
const productRepository = new ProductRepositoryImpl();
const rawCreateProductUseCase = new CreateProductUseCaseImpl(productRepository);
const createProductUseCase = ValidationBehavior(
  rawCreateProductUseCase,
  createProductSchema,
);

const productController = new ProductController(createProductUseCase);

// Registers the product creation endpoint
router.post('/products', (req, res, next) =>
  productController.create(req, res, next),
);

export default router;
