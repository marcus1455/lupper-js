import type { LupperClient } from '../client.js';

export type ListOrdersQuery = {
  limit?: number;
  offset?: number;
  status?: string;
  email?: string;
  q?: string;
};

export type ListProductsQuery = {
  limit?: number;
  offset?: number;
  category?: string;
  status?: string;
  q?: string;
};

export class Orders {
  constructor(private readonly client: LupperClient) {}

  list(query: ListOrdersQuery = {}) {
    return this.client.request('GET', '/api/v1/ecommerce/orders', { query });
  }
}

export class Products {
  constructor(private readonly client: LupperClient) {}

  list(query: ListProductsQuery = {}) {
    return this.client.request('GET', '/api/v1/ecommerce/products', { query });
  }
}
