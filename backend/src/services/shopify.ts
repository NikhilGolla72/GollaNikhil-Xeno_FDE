import axios from 'axios';
import crypto from 'crypto';

export interface ShopifyConfig {
  accessToken: string;
  shopifyStoreUrl: string;
  apiVersion: string;
}

export class ShopifyService {
  private config: ShopifyConfig;

  constructor(config: ShopifyConfig) {
    this.config = config;
  }

  private getHeaders() {
    return {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': this.config.accessToken
    };
  }

  private getBaseUrl() {
    const shop = this.config.shopifyStoreUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
    return `https://${shop}/admin/api/${this.config.apiVersion}`;
  }

  // GraphQL query helper
  async graphql(query: string, variables?: any) {
    try {
      const response = await axios.post(
        `${this.getBaseUrl()}/graphql.json`,
        { query, variables },
        { headers: this.getHeaders() }
      );

      if (response.data.errors) {
        throw new Error(`GraphQL Error: ${JSON.stringify(response.data.errors)}`);
      }

      return response.data.data;
    } catch (error) {
      console.error('Shopify GraphQL Error:', error);
      throw error;
    }
  }

  // Fetch customers
  async getCustomers(limit: number = 100, after?: string) {
    const query = `
      query GetCustomers($first: Int!, $after: String) {
        customers(first: $first, after: $after) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              id
              email
              firstName
              lastName
              phone
              orders(first: 100) {
                totalCount
                edges {
                  node {
                    totalPriceSet {
                      shopMoney {
                        amount
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    `;

    return this.graphql(query, { first: limit, after });
  }

  // Fetch orders
  async getOrders(limit: number = 100, after?: string) {
    const query = `
      query GetOrders($first: Int!, $after: String) {
        orders(first: $first, after: $after) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              id
              orderNumber
              createdAt
              processedAt
              status
              financialStatus
              fulfillmentStatus
              subtotalLineItemsQuantity
              totalPriceSet {
                shopMoney {
                  amount
                }
              }
              subtotalPriceSet {
                shopMoney {
                  amount
                }
              }
              totalTaxSet {
                shopMoney {
                  amount
                }
              }
              customer {
                id
                email
              }
              lineItems(first: 100) {
                edges {
                  node {
                    id
                    title
                    quantity
                    variantTitle
                    priceSet {
                      shopMoney {
                        amount
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    `;

    return this.graphql(query, { first: limit, after });
  }

  // Fetch products
  async getProducts(limit: number = 100, after?: string) {
    const query = `
      query GetProducts($first: Int!, $after: String) {
        products(first: $first, after: $after) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              id
              title
              description
              handle
              vendor
              status
              createdAt
              priceRangeV2 {
                minVariantPrice {
                  amount
                }
              }
              compareAtPriceRange {
                minVariantPrice {
                  amount
                }
              }
              totalInventory
              variants(first: 10) {
                edges {
                  node {
                    id
                    title
                    price
                    compareAtPrice
                    inventoryQuantity
                  }
                }
              }
            }
          }
        }
      }
    `;

    return this.graphql(query, { first: limit, after });
  }

  // Verify webhook signature
  static verifyWebhookSignature(
    body: string,
    hmac: string,
    secret: string
  ): boolean {
    const hash = crypto
      .createHmac('sha256', secret)
      .update(body, 'utf-8')
      .digest('base64');

    return hash === hmac;
  }

  // Register webhook
  async registerWebhook(topic: string, address: string) {
    const mutation = `
      mutation CreateWebhookSubscription($topic: WebhookSubscriptionTopic!, $webhookSubscription: WebhookSubscriptionInput!) {
        webhookSubscriptionCreate(topic: $topic, webhookSubscription: $webhookSubscription) {
          webhookSubscription {
            id
            topic
            endpoint {
              __typename
            }
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    return this.graphql(mutation, {
      topic,
      webhookSubscription: {
        callbackUrl: address,
        format: 'JSON'
      }
    });
  }
}
