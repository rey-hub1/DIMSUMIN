export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  portion: number;
  available: boolean;
  isBestSeller?: boolean;
}

export interface AddOn {
  id: string;
  name: string;
  price: number;
  image: string;
  available: boolean;
}

export interface CartItem extends Product {
  cartItemId: string;
  quantity: number;
  selectedAddons: AddOn[];
}

export enum AppStep {
  LANDING = 'LANDING',
  MENU = 'MENU',
}

export enum DeliveryTime {
  MORNING = 'Istirahat Pagi (09:45)',
  LUNCH = 'Istirahat Siang (12:00)',
}