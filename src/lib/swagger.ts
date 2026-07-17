import swaggerJsdoc from 'swagger-jsdoc'

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Velora Health API',
      version: '1.0.0',
      description: 'REST API for the Velora Health supplement marketplace (Kenya 🇰🇪)',
    },
    servers: [{ url: 'http://localhost:3200', description: 'Local dev' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        // ── Auth ──────────────────────────────────────────────────────────────
        User: {
          type: 'object',
          properties: {
            id:        { type: 'string' },
            name:      { type: 'string', example: 'James Ochieng' },
            email:     { type: 'string', example: 'james@velorahealth.co.ke' },
            phone:     { type: 'string', nullable: true, example: '0712345678' },
            avatarUrl: { type: 'string', nullable: true },
            role:      { type: 'string', enum: ['USER', 'SUPER_ADMIN'], example: 'USER' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            user:         { $ref: '#/components/schemas/User' },
            accessToken:  { type: 'string' },
            refreshToken: { type: 'string' },
          },
        },
        // ── Products ──────────────────────────────────────────────────────────
        Product: {
          type: 'object',
          properties: {
            id:          { type: 'string' },
            slug:        { type: 'string' },
            name:        { type: 'string' },
            description: { type: 'string' },
            price:       { type: 'integer', example: 9500 },
            compareAt:   { type: 'integer', nullable: true },
            stock:       { type: 'integer' },
            rating:      { type: 'number'  },
            reviewCount: { type: 'integer' },
            images:      { type: 'array', items: { type: 'string' } },
            flavors:     { type: 'array', items: { type: 'string' } },
            benefits:    { type: 'array', items: { type: 'string' } },
            badge:       { type: 'string', nullable: true },
            servingSize: { type: 'string', nullable: true },
            servings:    { type: 'integer', nullable: true },
            categoryId:  { type: 'string' },
            brandId:     { type: 'string' },
          },
        },
        ProductList: {
          type: 'object',
          properties: {
            items: { type: 'array', items: { $ref: '#/components/schemas/Product' } },
            total: { type: 'integer' },
            page:  { type: 'integer' },
            pages: { type: 'integer' },
          },
        },
        // ── Orders ────────────────────────────────────────────────────────────
        OrderItem: {
          type: 'object',
          properties: {
            id:       { type: 'string' },
            name:     { type: 'string' },
            imageUrl: { type: 'string' },
            price:    { type: 'integer' },
            qty:      { type: 'integer' },
          },
        },
        Order: {
          type: 'object',
          properties: {
            id:              { type: 'string' },
            status:          { type: 'string', enum: ['PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'] },
            paymentMethod:   { type: 'string', example: 'M-Pesa' },
            deliveryName:    { type: 'string' },
            deliveryEmail:   { type: 'string' },
            deliveryAddress: { type: 'string' },
            county:          { type: 'string', example: 'Nairobi' },
            subtotal:        { type: 'integer' },
            shipping:        { type: 'integer' },
            total:           { type: 'integer' },
            trackingNumber:  { type: 'string', nullable: true },
            placedAt:        { type: 'string', format: 'date-time' },
            items:           { type: 'array', items: { $ref: '#/components/schemas/OrderItem' } },
          },
        },
        // ── Catalogue ─────────────────────────────────────────────────────────
        Category: {
          type: 'object',
          properties: {
            id:   { type: 'string' },
            slug: { type: 'string' },
            name: { type: 'string' },
            icon: { type: 'string', nullable: true },
          },
        },
        Brand: {
          type: 'object',
          properties: {
            id:      { type: 'string' },
            slug:    { type: 'string' },
            name:    { type: 'string' },
            logoUrl: { type: 'string', nullable: true },
            tagline: { type: 'string', nullable: true },
          },
        },
        Error: {
          type: 'object',
          properties: { message: { type: 'string' } },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts'],
})
