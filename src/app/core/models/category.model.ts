/** A category as the API returns it (field casing matches the backend). */
export interface Category {
  _id: string;
  categoryName: string;
  Description: string;
  ImageURL: string;
}

/** Payload for creating or editing a category. */
export interface CategoryPayload {
  categoryName: string;
  categoryDescription: string;
  categoryImage: string;
}

export interface CategoriesResponse {
  categories: Category[];
}
