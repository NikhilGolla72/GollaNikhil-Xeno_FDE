# API Endpoint Reference

## Base URL
- Development: `http://localhost:5000`
- Production: `https://xeno-fde.railway.app` (or deployed URL)

## Authentication Headers
All protected endpoints require:
```
Authorization: Bearer <JWT_TOKEN>
```

---

## Authentication Endpoints

### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "secure_password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response (201 Created):**
```json
{
  "user": {
    "id": "clw123...",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

---

### POST /auth/login
Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "secure_password123"
}
```

**Response (200 OK):**
```json
{
  "user": {
    "id": "clw123...",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

---

### GET /auth/me
Get current authenticated user information.

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Response (200 OK):**
```json
{
  "user": {
    "id": "clw123...",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "tenants": [
      {
        "id": "tenant_123",
        "name": "My Store",
        "role": "admin"
      }
    ]
  }
}
```

---

## Tenant Management Endpoints

### POST /tenants
Create a new tenant (connect a Shopify store).

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "My Shopify Store",
  "shopifyStoreUrl": "https://mystore.myshopify.com",
  "shopifyAccessToken": "shpat_xxxxxxxxxxxxxxxxxxxxxxxxxx",
  "shopifyAppId": "app_xxxxxx"
}
```

**Response (201 Created):**
```json
{
  "id": "tenant_123",
  "name": "My Shopify Store",
  "shopifyStoreUrl": "https://mystore.myshopify.com",
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

### GET /tenants
List all tenants for the authenticated user.

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters:** None

**Response (200 OK):**
```json
{
  "tenants": [
    {
      "id": "tenant_123",
      "name": "My Shopify Store",
      "shopifyStoreUrl": "https://mystore.myshopify.com",
      "role": "admin",
      "isActive": true,
      "lastSyncedAt": "2024-01-15T14:22:00Z",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

---

### GET /tenants/:tenantId
Get detailed information about a specific tenant.

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**URL Parameters:**
- `tenantId` (string, required): The ID of the tenant

**Response (200 OK):**
```json
{
  "id": "tenant_123",
  "name": "My Shopify Store",
  "shopifyStoreUrl": "https://mystore.myshopify.com",
  "isActive": true,
  "lastSyncedAt": "2024-01-15T14:22:00Z",
  "createdAt": "2024-01-15T10:30:00Z",
  "users": [
    {
      "id": "user_123",
      "email": "admin@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "admin"
    }
  ]
}
```

---

## Analytics Endpoints

All analytics endpoints require `tenantId` as a query parameter.

### GET /analytics/summary
Get dashboard summary with key metrics.

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters:**
- `tenantId` (string, required): The tenant ID

**Response (200 OK):**
```json
{
  "summary": {
    "totalCustomers": 1250,
    "totalOrders": 4832,
    "totalRevenue": 185340.50,
    "topCustomers": [
      {
        "id": "cust_123",
        "name": "John Smith",
        "email": "john@example.com",
        "totalSpend": 2150.00,
        "orderCount": 12
      }
    ],
    "recentOrders": [
      {
        "id": "order_123",
        "orderNumber": 1001,
        "customer": "john@example.com",
        "totalPrice": 299.99,
        "status": "completed",
        "createdAt": "2024-01-15T14:22:00Z"
      }
    ]
  }
}
```

---

### GET /analytics/revenue-trends
Get revenue data over time with optional date filtering.

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters:**
- `tenantId` (string, required): The tenant ID
- `startDate` (string, optional): ISO 8601 date (e.g., 2024-01-01)
- `endDate` (string, optional): ISO 8601 date (e.g., 2024-01-31)

**Response (200 OK):**
```json
{
  "trends": [
    {
      "date": "2024-01-01",
      "revenue": 5420.50
    },
    {
      "date": "2024-01-02",
      "revenue": 6210.25
    }
  ]
}
```

---

### GET /analytics/orders-by-status
Get breakdown of orders by status.

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters:**
- `tenantId` (string, required): The tenant ID

**Response (200 OK):**
```json
{
  "ordersByStatus": [
    {
      "status": "completed",
      "count": 3210,
      "revenue": 156840.50
    },
    {
      "status": "pending",
      "count": 540,
      "revenue": 18920.00
    },
    {
      "status": "cancelled",
      "count": 82,
      "revenue": 0
    }
  ]
}
```

---

### GET /analytics/customer-growth
Get cumulative customer growth over time.

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters:**
- `tenantId` (string, required): The tenant ID

**Response (200 OK):**
```json
{
  "growth": [
    {
      "month": "2023-11",
      "cumulativeCustomers": 850
    },
    {
      "month": "2023-12",
      "cumulativeCustomers": 950
    },
    {
      "month": "2024-01",
      "cumulativeCustomers": 1250
    }
  ]
}
```

---

## Data Sync Endpoints

### POST /sync/trigger
Manually trigger a complete data sync for a tenant.

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters:**
- `tenantId` (string, required): The tenant ID

**Response (200 OK):**
```json
{
  "message": "Sync triggered",
  "tenantId": "tenant_123"
}
```

---

### GET /sync/status
Get current sync status and recent sync history.

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters:**
- `tenantId` (string, required): The tenant ID

**Response (200 OK):**
```json
{
  "status": {
    "lastSyncedAt": "2024-01-15T14:22:00Z",
    "isActive": true,
    "recentSyncs": [
      {
        "id": "sync_123",
        "dataType": "customers",
        "status": "success",
        "recordsCount": 1250,
        "duration": 15420,
        "startedAt": "2024-01-15T14:20:00Z",
        "completedAt": "2024-01-15T14:20:15Z",
        "errorMessage": null
      }
    ]
  }
}
```

---

## Webhook Endpoints

### POST /webhooks/:topic
Receive webhooks from Shopify (HMAC signature verified).

**Headers:**
```
Content-Type: application/json
X-Shopify-Hmac-SHA256: <hmac_hash>
X-Shopify-Shop-Api-Call-Limit: <call_limit>
```

**Supported Topics:**
- `orders/create`
- `orders/update`
- `products/create`
- `products/update`
- `customers/create`
- `customers/update`

**Request Body:** (Shopify webhook payload)
```json
{
  "id": 123456789,
  "email": "customer@example.com",
  "created_at": "2024-01-15T10:30:00Z",
  "...": "..."
}
```

**Response (200 OK):**
```json
{
  "message": "Webhook processed"
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Missing required fields"
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized: Missing or invalid token"
}
```

### 403 Forbidden
```json
{
  "error": "Forbidden: No access to this tenant"
}
```

### 404 Not Found
```json
{
  "error": "Tenant not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

---

## Rate Limiting
Currently no rate limiting. In production, consider implementing:
- 100 requests per minute per user
- 1000 requests per minute per IP

## Pagination
API uses cursor-based pagination for Shopify GraphQL queries:
- Default limit: 100 records per page
- Subsequent pages use `endCursor` from previous response
