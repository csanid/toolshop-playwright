export interface ProductData {
  name: string;
  description: string;
  price: number;
  category_id: string;
  brand_id: string;
  product_image_id: string;
  is_location_offer: boolean;
  is_rental: boolean;
}

export type ProductOverrides = Partial<ProductData> &
  Pick<ProductData, 'category_id' | 'brand_id' | 'product_image_id'>;

// category_id / brand_id / product_image_id are ULIDs from seeded data and can't be guessed: resolve real ones via
// helpers/api/products.ts (getCategories/getBrands/getImages) and pass them in as overrides.
export function buildProductData(overrides: ProductOverrides): ProductData {
  const uniqueName = `PW_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  return {
    name: uniqueName,
    description: `Playwright-generated product ${uniqueName}`,
    price: 9.99,
    is_location_offer: false,
    is_rental: false,
    ...overrides,
  };
}
