import { Product } from './product.model';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface PopulatedCartResponse {
  cart?: {
    items?: CartItem[];
    totalPrice?: number;
  } | null;
}
