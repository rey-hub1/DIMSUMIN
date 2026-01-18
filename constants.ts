import { Product, AddOn } from './types';
import { data } from './data';

export const WHATSAPP_NUMBER = data.config.whatsappNumber;
export const APP_NAME = data.config.appName;

// Type assertion to ensure data matches our strict Typescript interfaces
export const ADDONS: AddOn[] = data.addOns.map(addon => ({
  ...addon,
  available: Boolean(addon.available)
}));

export const PRODUCTS: Product[] = data.products.map(product => ({
  ...product,
  // Ensure category is strictly typed as 'original' | 'mentai'
  category: product.category as 'original' | 'mentai',
  available: Boolean(product.available)
}));

export const CATEGORIES = data.categories;