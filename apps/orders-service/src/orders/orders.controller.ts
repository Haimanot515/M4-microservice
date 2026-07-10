import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { MessagePattern as Pattern, OrderDto } from 'shared-dto';

const ORDERS: OrderDto[] = [
  { id: 'o1', productId: 'p1', quantity: 2, status: 'confirmed' },
  { id: 'o2', productId: 'p2', quantity: 1, status: 'pending' },
  { id: 'o3', productId: 'p1', quantity: 3, status: 'confirmed' },
];

@Controller()
export class OrdersController {
  @MessagePattern(Pattern.GET_ORDERS)
  async getOrders(): Promise<{ orders: OrderDto[] }> {
    // Simulated occasional slow response / outage for the timeout demo.
    const roll = Math.random();
    if (roll < 0.1) {
      throw new Error('orders-service temporarily unavailable');
    }
    const delay = roll < 0.25 ? 3500 : 150;
    await new Promise((resolve) => setTimeout(resolve, delay));
    return { orders: ORDERS };
  }

  @MessagePattern(Pattern.GET_ORDERS_BY_PRODUCT)
  async getOrdersByProduct(
    @Payload() data: { productId: string },
  ): Promise<{ orders: OrderDto[] }> {
    return { orders: ORDERS.filter((o) => o.productId === data.productId) };
  }
}
