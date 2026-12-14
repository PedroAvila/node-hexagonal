import { Product } from '@/domain/entities/product.entity';
import { ProductRepository } from '@/domain/ports/product.respository';
import { db } from './db';
import { eq } from 'drizzle-orm';
import { productsTable } from './db/schemas/productsSchema';

export class ProductRepositoryImpl implements ProductRepository {
  async existsByName(name: string): Promise<boolean> {
    const rows = await db
      .select({ id: productsTable.id })
      .from(productsTable)
      .where(eq(productsTable.name, name))
      .limit(1);

    return rows.length > 0;
  }

  async save(product: Product): Promise<Product> {
    const [created] = await db
      .insert(productsTable)
      .values({
        name: product.name,
        description: product.description,
        image: product.image,
        price: product.price,
      })
      .returning();

    if (!created) {
      throw new Error('Cannot save product to the database');
    }

    return new Product({
      id: created.id,
      name: created.name,
      description: created.description ?? null,
      image: created.image ?? null,
      price: created.price,
    });
  }
}
