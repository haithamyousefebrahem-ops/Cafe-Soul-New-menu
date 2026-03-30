export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  tablePrice: number;
  image: string;
  categoryId: string;
  available: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  order: number;
}

export interface CartItem extends MenuItem {
  quantity: number;
  notes: string;
}

export interface DeliveryZone {
  id: string;
  name: string;
  price: number;
}

export interface WorkingHours {
  day: string;
  open: string;
  close: string;
  isOpen: boolean;
}

export interface Settings {
  cafeName: string;
  logo: string;
  whatsappNumber: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  isOpen: boolean;
  closedMessage: string;
  deliveryZones: DeliveryZone[];
  workingHours: WorkingHours[];
  adminPassword: string;
  currency: string;
  githubRepo: string;
  githubToken: string;
}

export type OrderType = 'delivery' | 'pickup' | 'dine-in';
