/** A product as the API returns it (field casing matches the backend). */
export interface Product {
  _id: string;
  productName: string;
  description: string;
  imageURL: string;
  price: number;
  categoryId?: string;
}

/** A product decorated with how many of it sit in the user's cart. */
export interface ProductWithQuantity extends Product {
  quantity: number;
}

/** Payload for creating or editing a product. */
export interface ProductPayload {
  productName: string;
  productDescription: string;
  productImage: string;
  productPrice: number;
}

export interface ProductsResponse {
  products: Product[];
}
