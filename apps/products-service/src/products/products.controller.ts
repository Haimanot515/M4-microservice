import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { MessagePattern as Pattern, ProductDto } from 'shared-dto';

const PRODUCTS: ProductDto[] = [
  { id: 'p1', name: 'Veggie Burger', price: 250 },
  { id: 'p2', name: 'Doro Wot', price: 320 },
  { id: 'p3', name: 'Shiro Combo', price: 180 },
];

@Controller()
export class ProductsController {
  @MessagePattern(Pattern.GET_PRODUCTS)
  async getProducts(): Promise<{ products: ProductDto[] }> {
    // Simulated variable latency so the gateway's timeout handling
    // has something real to react to during the demo.
    const delay = Math.random() < 0.15 ? 4000 : 200;
    await new Promise((resolve) => setTimeout(resolve, delay));
    return { products: PRODUCTS };
  }

  @MessagePattern(Pattern.GET_PRODUCT_BY_ID)
  async getProductById(@Payload() data: { id: string }): Promise<ProductDto | null> {
    return PRODUCTS.find((p) => p.id === data.id) ?? null;
  }
}
