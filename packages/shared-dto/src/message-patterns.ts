/**
 * Central place for TCP message-pattern names.
 * Both the gateway (sender) and each microservice (listener) import
 * these constants instead of hardcoding magic strings, so a typo
 * becomes a compile error instead of a silent runtime mismatch.
 */
export enum MessagePattern {
  GET_PRODUCTS = 'get_products',
  GET_PRODUCT_BY_ID = 'get_product_by_id',
  GET_ORDERS = 'get_orders',
  GET_ORDERS_BY_PRODUCT = 'get_orders_by_product',
}

/** Injection tokens for each microservice's ClientProxy in the gateway. */
export enum ServiceToken {
  PRODUCTS_SERVICE = 'PRODUCTS_SERVICE',
  ORDERS_SERVICE = 'ORDERS_SERVICE',
}
