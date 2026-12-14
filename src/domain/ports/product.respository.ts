import { Product } from '@/domain/entities/product.entity';

export interface ProductRepository {
  existsByName(name: string): Promise<boolean>;

  save(product: Product): Promise<Product>;
}
