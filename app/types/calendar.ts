export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: Date;
  type: string;
  productId?: string;
}

// type: 'product_launch' | 'sale' | 'promotion';