const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'BRM-Inventory API',
      version: '1.0.0',
      description: 'Sistema de gestión de inventario con autenticación JWT, gestión de productos, órdenes de compra y control de stock.',
      contact: {
        name: 'BRM-Inventory',
        email: 'support@brm-inventory.com'
      },
      license: {
        name: 'ISC',
        url: 'https://opensource.org/licenses/ISC'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor de desarrollo'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Token JWT obtenido del endpoint de login'
        }
      },
      schemas: {
        User: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            id: {
              type: 'integer',
              description: 'ID único del usuario',
              example: 1
            },
            name: {
              type: 'string',
              description: 'Nombre completo del usuario',
              example: 'Juan Pérez'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email único del usuario',
              example: 'juan@ejemplo.com'
            },
            role: {
              type: 'string',
              enum: ['ADMIN', 'CLIENT'],
              description: 'Rol del usuario en el sistema',
              example: 'CLIENT'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación del usuario'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de última actualización'
            }
          }
        },
        Product: {
          type: 'object',
          required: ['lot_number', 'name', 'price', 'stock', 'received_at'],
          properties: {
            id: {
              type: 'integer',
              description: 'ID único del producto',
              example: 1
            },
            lot_number: {
              type: 'string',
              description: 'Número de lote del producto',
              example: 'LOT001'
            },
            name: {
              type: 'string',
              description: 'Nombre del producto',
              example: 'Producto A'
            },
            price: {
              type: 'number',
              format: 'decimal',
              description: 'Precio del producto',
              example: 25.50
            },
            stock: {
              type: 'integer',
              description: 'Cantidad disponible en stock',
              example: 100
            },
            received_at: {
              type: 'string',
              format: 'date',
              description: 'Fecha de ingreso del producto',
              example: '2025-01-01'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación del registro'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de última actualización'
            }
          }
        },
        Order: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'ID único de la orden',
              example: 1
            },
            userId: {
              type: 'integer',
              description: 'ID del usuario que realizó la orden',
              example: 1
            },
            total: {
              type: 'number',
              format: 'decimal',
              description: 'Total de la orden',
              example: 51.00
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación de la orden'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de última actualización'
            }
          }
        },
        OrderItem: {
          type: 'object',
          required: ['productId', 'quantity'],
          properties: {
            id: {
              type: 'integer',
              description: 'ID único del item',
              example: 1
            },
            orderId: {
              type: 'integer',
              description: 'ID de la orden a la que pertenece',
              example: 1
            },
            productId: {
              type: 'integer',
              description: 'ID del producto',
              example: 1
            },
            quantity: {
              type: 'integer',
              description: 'Cantidad del producto',
              example: 2
            },
            unit_price: {
              type: 'number',
              format: 'decimal',
              description: 'Precio unitario al momento de la compra',
              example: 25.50
            },
            line_total: {
              type: 'number',
              format: 'decimal',
              description: 'Total de la línea (unit_price * quantity)',
              example: 51.00
            }
          }
        },
        Invoice: {
          type: 'object',
          properties: {
            invoiceNumber: {
              type: 'string',
              description: 'Número de factura generado automáticamente',
              example: 'INV-000001'
            },
            date: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de la factura'
            },
            client: {
              type: 'object',
              properties: {
                id: { type: 'integer', example: 1 },
                name: { type: 'string', example: 'Juan Pérez' },
                email: { type: 'string', example: 'juan@ejemplo.com' },
                role: { type: 'string', example: 'CLIENT' }
              }
            },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productId: { type: 'integer', example: 1 },
                  lot_number: { type: 'string', example: 'LOT001' },
                  name: { type: 'string', example: 'Producto A' },
                  unit_price: { type: 'number', example: 25.50 },
                  quantity: { type: 'integer', example: 2 },
                  line_total: { type: 'number', example: 51.00 }
                }
              }
            },
            total: {
              type: 'number',
              format: 'decimal',
              description: 'Total de la factura',
              example: 51.00
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              description: 'Mensaje de error',
              example: 'Error interno del servidor'
            }
          }
        },
        ValidationError: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              description: 'Mensaje de validación',
              example: 'name, email y password son requeridos'
            }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: [
    './src/modules/auth/auth.routes.js',
    './src/modules/products/product.routes.js',
    './src/modules/orders/order.routes.js'
  ]
};

const specs = swaggerJsdoc(options);

module.exports = specs;
