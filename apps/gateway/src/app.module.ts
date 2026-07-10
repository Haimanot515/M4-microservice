import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ServiceToken } from 'shared-dto';
import { AggregationModule } from './aggregation/aggregation.module';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: ServiceToken.PRODUCTS_SERVICE,
        transport: Transport.TCP,
        options: {
          host: process.env.PRODUCTS_SERVICE_HOST || 'products-service',
          port: Number(process.env.PRODUCTS_SERVICE_PORT) || 4001,
        },
      },
      {
        name: ServiceToken.ORDERS_SERVICE,
        transport: Transport.TCP,
        options: {
          host: process.env.ORDERS_SERVICE_HOST || 'orders-service',
          port: Number(process.env.ORDERS_SERVICE_PORT) || 4002,
        },
      },
    ]),
    AggregationModule,
  ],
})
export class AppModule {}
