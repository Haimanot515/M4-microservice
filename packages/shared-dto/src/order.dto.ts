export interface OrderDto {
  id: string;
  productId: string;
  quantity: number;
  status: 'pending' | 'confirmed' | 'cancelled';
}

export interface GetOrdersResponse {
  orders: OrderDto[];
}
