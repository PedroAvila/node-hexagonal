import { z } from 'zod';
import { CreateProductUseCase } from '@/application/ports/create-product-usecase.interface';
import {
  CreateProductDto,
  CreateProductResult,
} from '@/application/dtos/product.dto';
import { ProductRepository } from '@/domain/ports/product.respository';
import { BusinessException } from '@/infrastructure/common/exceptions/business-exception';
import { StatusCodes } from 'http-status-codes';
import { Product } from '@/domain/entities/product.entity';

export const createProductSchema = z.object({
  name: z
    .string({ error: 'Name is required' })
    .trim()
    .min(1, 'Name is required')
    .max(255, 'Name must not exceed 255 characters'),
  description: z.string().trim().nullable().optional(),
  image: z
    .string()
    .trim()
    .max(255, 'Image must not exceed 255 characters')
    .nullable()
    .optional(),
  price: z
    .number({ error: 'Price is required' })
    .refine(Number.isFinite, 'Invalid price')
    .min(0, 'Price must be greater than or equal to 0'),
});

export class CreateProductUseCaseImpl implements CreateProductUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(dto: CreateProductDto): Promise<CreateProductResult> {
    const exists = await this.productRepository.existsByName(dto.name);
    if (exists) {
      throw new BusinessException(
        `Product with name ${dto.name} already exists`,
        StatusCodes.CONFLICT,
      );
    }

    const product = new Product({
      name: dto.name,
      description: dto.description ?? null,
      image: dto.image ?? null,
      price: dto.price,
    });

    const entity = await this.productRepository.save(product);

    return {
      id: entity.id!,
      name: entity.name,
      description: entity.description,
      image: entity.image,
      price: entity.price,
    };
  }
}
