import {
  CreateProductDto,
  CreateProductResult,
} from '@/application/dtos/product.dto';

export interface CreateProductUseCase {
  execute(dto: CreateProductDto): Promise<CreateProductResult>;
}
