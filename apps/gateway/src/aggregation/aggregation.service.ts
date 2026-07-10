import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { forkJoin, Observable, of } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import {
  GetOrdersResponse,
  GetProductsResponse,
  MessagePattern,
  ServiceResult,
  ServiceToken,
} from 'shared-dto';

const CALL_TIMEOUT_MS = 2000;

@Injectable()
export class AggregationService {
  constructor(
    @Inject(ServiceToken.PRODUCTS_SERVICE)
    private readonly productsClient: ClientProxy,
    @Inject(ServiceToken.ORDERS_SERVICE)
    private readonly ordersClient: ClientProxy,
  ) {}

  /**
   * Wraps any downstream microservice call with:
   *  - a hard timeout (so one slow service can't hang the whole request)
   *  - error capture (so one failing service doesn't reject the whole response)
   * Every call — success or failure — resolves to a ServiceResult, never throws.
   */
  private callWithResilience<T>(
    serviceName: string,
    source$: Observable<T>,
  ): Observable<ServiceResult<T>> {
    const start = Date.now();
    return source$.pipe(
      timeout(CALL_TIMEOUT_MS),
      map(
        (data): ServiceResult<T> => ({
          service: serviceName,
          ok: true,
          data,
          durationMs: Date.now() - start,
        }),
      ),
      catchError((err) =>
        of({
          service: serviceName,
          ok: false,
          data: null,
          error:
            err?.name === 'TimeoutError'
              ? `Timed out after ${CALL_TIMEOUT_MS}ms`
              : err?.message || 'Unknown error',
          durationMs: Date.now() - start,
        } as ServiceResult<T>),
      ),
    );
  }

  /**
   * The main aggregation endpoint's logic: hits products-service and
   * orders-service in parallel via forkJoin. forkJoin waits for both,
   * but because each stream already caught its own errors above,
   * a failure in one never cancels or fails the other.
   */
  getDashboard(): Observable<{
    products: ServiceResult<GetProductsResponse>;
    orders: ServiceResult<GetOrdersResponse>;
  }> {
    const products$ = this.callWithResilience(
      'products-service',
      this.productsClient.send<GetProductsResponse>(
        MessagePattern.GET_PRODUCTS,
        {},
      ),
    );

    const orders$ = this.callWithResilience(
      'orders-service',
      this.ordersClient.send<GetOrdersResponse>(MessagePattern.GET_ORDERS, {}),
    );

    // forkJoin waits for both, but since each stream above already
    // catches its own errors and resolves to a ServiceResult, a
    // failure on one side never cancels or fails the other.
    return forkJoin({
      products: products$,
      orders: orders$,
    });
  }
}
