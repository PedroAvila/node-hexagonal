export interface CreateProductDto {
  name: string;
  description?: string | null;
  image?: string | null;
  price: number;
}

export interface CreateProductResult {
  id: number;
  name: string;
  description?: string | null;
  image?: string | null;
  price: number;
}
