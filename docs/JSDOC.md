# Documentación JSDoc - BRM Inventory

## Descripción

Este proyecto utiliza JSDoc para generar documentación automática del código JavaScript. La documentación incluye tipos, parámetros, ejemplos de uso y descripciones detalladas de todas las funciones.

## Generación de Documentación

### Comandos Disponibles

```bash
# Generar documentación estática
npm run docs:generate

# Generar y servir documentación en servidor local
npm run docs:serve
```

### Estructura de Documentación

```
docs/
├── jsdoc/                    # Documentación generada por JSDoc
│   ├── index.html           # Página principal
│   ├── global.html          # Tipos globales y definiciones
│   ├── modules_auth_auth.controller.js.html
│   ├── modules_products_product.controller.js.html
│   ├── modules_orders_order.controller.js.html
│   └── middlewares_errorHandler.js.html
└── JSDOC.md                 # Este archivo
```

## Características de la Documentación

### 📋 **Tipos Definidos**

#### Autenticación
- `RegisterRequest` - Datos para registro de usuario
- `RegisterResponse` - Respuesta del registro
- `LoginRequest` - Credenciales de login
- `LoginResponse` - Respuesta del login con token

#### Productos
- `Product` - Modelo de producto completo
- `CreateProductRequest` - Datos para crear producto
- `UpdateProductRequest` - Datos para actualizar producto

#### Órdenes
- `OrderItem` - Item de una orden
- `CreateOrderRequest` - Datos para crear orden
- `OrderItemResponse` - Item de orden en respuesta
- `OrderResponse` - Orden completa
- `InvoiceResponse` - Factura formateada

### 🔧 **Funciones Documentadas**

#### Controlador de Autenticación (`auth.controller.js`)
- `register()` - Registro de nuevos usuarios
- `login()` - Autenticación de usuarios

#### Controlador de Productos (`product.controller.js`)
- `list()` - Listar todos los productos
- `get()` - Obtener producto por ID
- `create()` - Crear nuevo producto (ADMIN)
- `update()` - Actualizar producto (ADMIN)
- `remove()` - Eliminar producto (ADMIN)

#### Controlador de Órdenes (`order.controller.js`)
- `create()` - Crear nueva orden de compra
- `detail()` - Obtener detalle de orden (factura)
- `myHistory()` - Historial del usuario
- `listAll()` - Listar todas las órdenes (ADMIN)

#### Middleware de Errores (`errorHandler.js`)
- `errorHandler()` - Manejo global de errores
- `notFoundHandler()` - Manejo de rutas no encontradas

### 📝 **Información Incluida**

Cada función documentada incluye:

- **Descripción**: Explicación clara de la función
- **Parámetros**: Tipos y descripción de cada parámetro
- **Valores de retorno**: Tipo de respuesta esperada
- **Excepciones**: Códigos de error posibles
- **Ejemplos**: Casos de uso con requests y responses
- **Permisos**: Roles requeridos para cada endpoint

### 🌐 **Acceso a la Documentación**

#### Opción 1: Archivos Estáticos
```bash
npm run docs:generate
# Abrir docs/jsdoc/index.html en el navegador
```

#### Opción 2: Servidor Local
```bash
npm run docs:serve
# Se abre automáticamente en http://localhost:8080
```

### 🔍 **Navegación de la Documentación**

1. **Página Principal**: Vista general de todos los módulos
2. **Módulos**: Documentación específica de cada controlador
3. **Tipos Globales**: Definiciones de tipos y interfaces
4. **Búsqueda**: Buscar funciones, tipos o descripciones
5. **Índice**: Lista alfabética de todas las funciones

### 📊 **Ejemplo de Documentación Generada**

```javascript
/**
 * Crea un nuevo producto (solo ADMIN)
 * 
 * @async
 * @function create
 * @param {Object} req - Objeto de request de Express
 * @param {Object} req.user - Usuario autenticado (debe ser ADMIN)
 * @param {number} req.user.id - ID del usuario
 * @param {string} req.user.role - Rol del usuario (debe ser 'ADMIN')
 * @param {CreateProductRequest} req.body - Datos del producto a crear
 * @param {Object} res - Objeto de response de Express
 * @returns {Promise<void>} Responde con el producto creado o error
 * 
 * @throws {400} Si faltan campos requeridos
 * @throws {500} Si ocurre un error interno del servidor
 * 
 * @example
 * // POST /api/products
 * // Headers: { "Authorization": "Bearer <admin_token>" }
 * // Body: { "lot_number": "LOT001", "name": "Producto A", "price": 100, "stock": 50, "received_at": "2024-01-01" }
 * // Response: { "id": 1, "lot_number": "LOT001", "name": "Producto A", "price": 100, "stock": 50, "received_at": "2024-01-01" }
 */
```

### 🛠️ **Configuración JSDoc**

El archivo `jsdoc.json` contiene la configuración:

```json
{
  "source": {
    "include": ["./src/modules/", "./src/middlewares/", "./src/config/"],
    "includePattern": "\\.(js|jsx)$",
    "exclude": ["./node_modules/", "./logs/", "./docs/", "./src/db/migrations/", "./src/db/seeders/"]
  },
  "opts": {
    "destination": "./docs/jsdoc/",
    "recurse": true,
    "template": "node_modules/docdash"
  }
}
```

### 📋 **Mejores Prácticas Implementadas**

1. **Tipos Específicos**: Uso de `@typedef` para definir interfaces
2. **Parámetros Detallados**: Descripción completa de cada parámetro
3. **Ejemplos Reales**: Casos de uso con requests y responses reales
4. **Manejo de Errores**: Documentación de todas las excepciones posibles
5. **Permisos**: Especificación clara de roles requeridos
6. **Formato Consistente**: Estructura uniforme en toda la documentación

### 🔄 **Actualización de Documentación**

Para mantener la documentación actualizada:

1. **Modificar código**: Actualizar comentarios JSDoc al cambiar funciones
2. **Regenerar**: Ejecutar `npm run docs:generate`
3. **Verificar**: Revisar que la documentación refleje los cambios
4. **Commit**: Incluir cambios en control de versiones

### 🎯 **Beneficios Obtenidos**

- **Desarrollo**: IntelliSense mejorado en IDEs
- **Mantenimiento**: Código más fácil de entender y mantener
- **Onboarding**: Nuevos desarrolladores pueden entender rápidamente
- **API**: Documentación clara para consumidores de la API
- **Calidad**: Código más profesional y bien documentado

La documentación JSDoc está **completamente implementada** y lista para uso! 🎉
