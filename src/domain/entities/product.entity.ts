export interface ProductProps {
  id?: number;
  name: string;
  description?: string | null;
  image?: string | null;
  price: number;
}

export class Product {
  public readonly id: number | undefined;
  public readonly name: string;
  public readonly description: string | null;
  public readonly image: string | null;
  public readonly price: number;

  constructor(props: ProductProps) {
    this.id = props.id;
    this.name = props.name;
    this.description = props.description ?? null;
    this.image = props.image ?? null;
    this.price = props.price;
  }
}
