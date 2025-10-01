# 🏪 BRM-Inventory - Sistema de Inventario

Sistema de gestión de inventario desarrollado con Node.js, Express, PostgreSQL y Sequelize ORM. Incluye autenticación JWT, gestión de productos, órdenes de compra y control de stock.

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Tecnologías](#-tecnologías)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [API Endpoints](#-api-endpoints)
- [Modelos de Base de Datos](#-modelos-de-base-de-datos)
- [Uso con Docker](#-uso-con-docker)
- [Scripts Disponibles](#-scripts-disponibles)
- [Contribución](#-contribución)

## ✨ Características

- 🔐 **Autenticación JWT** con roles (ADMIN/CLIENT)
- 📦 **Gestión de Productos** con control de stock
- 🛒 **Sistema de Órdenes** con transacciones seguras
- 📊 **Control de Inventario** automático
- 🐳 **Docker** para desarrollo fácil
- 🗄️ **PostgreSQL** como base de datos
- 📝 **Migraciones** automáticas con Sequelize
- 🛡️ **Middleware de autorización** por roles

## 🛠️ Tecnologías

- **Backend**: Node.js + Express.js
- **Base de Datos**: PostgreSQL
- **ORM**: Sequelize
- **Autenticación**: JWT + bcrypt
- **Documentación**: Swagger/OpenAPI 3.0
- **Contenedores**: Docker + Docker Compose
- **Herramientas**: Sequelize CLI, Nodemon

## 🚀 Instalación

### Prerrequisitos

- Node.js (v18 o superior)
- PostgreSQL (o usar Docker)
- npm o yarn

### Pasos de Instalación

1. **Clonar el repositorio**
```bash
git clone < https://github.com/Dachco/BRM_Prueba_Tecnica.git >
cd BRM-Inventory
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
# Crear archivo .env en la raíz del proyecto
NODE_ENV=development
DB_DIALECT=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=brm_db
DB_USER=brm_user_db
DB_PASSWORD=brmPassword!*
JWT_SECRET=tu_jwt_secret_aqui
JWT_EXPIRES_IN=1d
```

4. **Configurar base de datos**
```bash
# Ejecutar migraciones
npm run db:migrate
```

5. **Iniciar servidor**
```bash
# Desarrollo
npm run dev

# Producción
npm start
```

## ⚙️ Configuración

### Variables de Entorno

| Variable         | Descripción                        | Valor por Defecto |
|------------------|------------------------------------|-------------------|
| `NODE_ENV`       | Entorno de ejecución               | `development`     |
| `DB_DIALECT`     | Tipo de base de datos              | `postgres`        |
| `DB_HOST`        | Host de la base de datos           | `localhost`       |
| `DB_PORT`        | Puerto de la base de datos         | `5432`            |
| `DB_NAME`        | Nombre de la base de datos         | `brm_db`          |
| `DB_USER`        | Usuario de la base de datos        | `brm_user_db`     |
| `DB_PASSWORD`    | Contraseña de la base de datos     | `brmPassword!*`   |
| `JWT_SECRET`     | Clave secreta para JWT             | Requerido         |
| `JWT_EXPIRES_IN` | Expiración del token               | `1d`              | 

## 📁 Estructura del Proyecto

```
BRM-Inventory/
├── src/
│   ├── app.js                 # Configuración principal de Express
│   ├── server.js              # Punto de entrada del servidor
│   ├── config/
│   │   └── database.js        # Configuración de base de datos
│   ├── db/
│   │   ├── models/            # Modelos de Sequelize
│   │   │   ├── index.js       # Configuración de modelos
│   │   │   ├── user.js        # Modelo de Usuario
│   │   │   ├── product.js     # Modelo de Producto
│   │   │   ├── order.js       # Modelo de Orden
│   │   │   └── orderItem.js   # Modelo de Item de Orden
│   │   ├── migrations/        # Migraciones de base de datos
│   │   └── seeders/           # Datos de prueba
│   ├── middlewares/
│   │   ├── auth.js            # Middleware de autenticación
│   │   └── roles.js           # Middleware de autorización
│   └── modules/
│       ├── auth/              # Módulo de autenticación
│       │   ├── auth.routes.js
│       │   └── auth.controller.js
│       ├── products/          # Módulo de productos
│       │   ├── product.routes.js
│       │   └── product.controller.js
│       └── orders/            # Módulo de órdenes
│           ├── order.routes.js
│           └── order.controller.js
├── docker-compose.yml         # Configuración de Docker
├── package.json
└── README.md
```

## 📚 Documentación de API

### Swagger/OpenAPI Documentation

La API está completamente documentada con Swagger/OpenAPI 3.0. Puedes acceder a la documentación interactiva en:

**🔗 [http://localhost:3000/api-docs](http://localhost:3000/api-docs)**

La documentación incluye:
- ✅ **Especificación completa** de todos los endpoints
- ✅ **Ejemplos de request/response** para cada endpoint
- ✅ **Esquemas de datos** detallados
- ✅ **Autenticación JWT** integrada
- ✅ **Pruebas interactivas** desde el navegador
- ✅ **Códigos de estado HTTP** y mensajes de error

### Autenticación en Swagger

1. **Registra un usuario** usando `/api/auth/register`
2. **Inicia sesión** usando `/api/auth/login` para obtener el token JWT
3. **Haz clic en "Authorize"** en la interfaz de Swagger
4. **Ingresa el token** en el formato: `Bearer tu_token_aqui`
5. **¡Listo!** Ahora puedes probar todos los endpoints autenticados

## 🔌 API Endpoints

### Autenticación (`/api/auth`)

| Método | Endpoint    | Descripción             | Autenticación |
|--------|-------------|-------------------------|---------------|
| `POST` | `/register` | Registrar nuevo usuario |      No       |
| `POST` | `/login`    | Iniciar sesión          |      No       |

### Productos (`/api/products`)

| Método   | Endpoint | Descripción                | Autenticación  | Autorización |
|----------|----------|----------------------------|----------------|--------------| 
| `GET`    | `/`      | Listar todos los productos |      ✅       | Cualquiera   |
| `GET`    | `/:id`   | Obtener producto por ID    |      ✅       | Cualquiera   |
| `POST`   | `/`      | Crear nuevo producto       |      ✅       | ADMIN        |
| `PUT`    | `/:id`   | Actualizar producto        |      ✅       | ADMIN        |
| `DELETE` | `/:id`   | Eliminar producto          |      ✅       | ADMIN        |

### Órdenes (`/api/orders`)

| Método | Endpoint        | Descripción                    | Autenticación | Autorización  |
|--------|-----------------|--------------------------------|---------------|---------------|
| `POST` | `/`             | Crear nueva orden              |       ✅     | Cualquiera    |
| `GET`  | `/:id`          | Obtener factura/detalle orden  |       ✅     | Dueño o ADMIN |
| `GET`  | `/mine/history` | Historial personal del usuario |       ✅     | Dueño         | 
| `GET`  | `/`             | Listar todas las órdenes (ADMIN)|       ✅     | ADMIN         |

### Health Check

| Método | Endpoint  | Descripción                |
|--------|-----------|----------------------------|
| `GET`  | `/health` | Estado general del sistema |

## 🗄️ Modelos de Base de Datos

### User (Usuarios)
```javascript
{
  id: INTEGER (PK),
  name: STRING (NOT NULL),
  email: STRING (UNIQUE, NOT NULL),
  password_hash: STRING (NOT NULL),
  role: ENUM('ADMIN', 'CLIENT') (DEFAULT: 'CLIENT')
}
```

### Product (Productos)
```javascript
{
  id: INTEGER (PK),
  lot_number: STRING (NOT NULL),
  name: STRING (NOT NULL),
  price: DECIMAL(12,2) (NOT NULL),
  stock: INTEGER (NOT NULL, DEFAULT: 0),
  received_at: DATEONLY (NOT NULL)
}
```

### Order (Órdenes)
```javascript
{
  id: INTEGER (PK),
  userId: INTEGER (FK -> User.id),
  total: DECIMAL(12,2) (NOT NULL, DEFAULT: 0),
  createdAt: DATE
}
```

### OrderItem (Items de Orden)
```javascript
{
  id: INTEGER (PK),
  orderId: INTEGER (FK -> Order.id),
  productId: INTEGER (FK -> Product.id),
  quantity: INTEGER (NOT NULL),
  unit_price: DECIMAL(12,2) (NOT NULL),
  line_total: DECIMAL(12,2) (NOT NULL)
}
```

## 🐳 Uso con Docker

### Iniciar servicios
```bash
# Iniciar PostgreSQL y Adminer
docker-compose up -d

# Ver logs
docker-compose logs -f
```

### Servicios incluidos
- **PostgreSQL**: Puerto 5432
- **Adminer**: Puerto 8080 (interfaz web para BD)

### Conectar a la base de datos
```bash
# Usando psql
psql -h localhost -p 5432 -U brm_user_db -d brm_db

# Usando Adminer (navegador)
http://localhost:8080
```

## 📜 Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Iniciar servidor con nodemon

# Producción
npm start            # Iniciar servidor en producción

# Base de datos
npm run db:migrate   # Ejecutar migraciones
npm run db:undo      # Deshacer última migración
npm run db:reset     # Resetear base de datos

# Testing
npm test             # Ejecutar tests (pendiente)
```

## 🔐 Autenticación y Autorización

### Registro de Usuario
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Juan Pérez",
    "email": "juan@ejemplo.com",
    "password": "123456",
    "role": "CLIENT"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan@ejemplo.com",
    "password": "123456"
  }'
```

### Uso de Token
```bash
curl -X GET http://localhost:3000/api/products \
  -H "Authorization: Bearer <tu_jwt_token>"
```

## 🛒 Ejemplos de Uso

### Crear Orden
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <tu_jwt_token>" \
  -d '{
    "items": [
      {
        "productId": 1,
        "quantity": 2
      },
      {
        "productId": 3,
        "quantity": 1
      }
    ]
  }'
```

### Obtener Factura/Detalle de Orden
```bash
curl -X GET http://localhost:3000/api/orders/1 \
  -H "Authorization: Bearer <tu_jwt_token>"
```

**Respuesta de la factura:**
```json
{
  "invoiceNumber": "INV-000001",
  "date": "2025-01-01T10:30:00.000Z",
  "client": {
    "id": 1,
    "name": "Juan Pérez",
    "email": "juan@ejemplo.com",
    "role": "CLIENT"
  },
  "items": [
    {
      "productId": 1,
      "lot_number": "LOT001",
      "name": "Producto A",
      "unit_price": "25.50",
      "quantity": 2,
      "line_total": "51.00"
    }
  ],
  "total": "51.00"
}
```

### Ver Historial Personal
```bash
curl -X GET http://localhost:3000/api/orders/mine/history \
  -H "Authorization: Bearer <tu_jwt_token>"
```

### Ver Todas las Órdenes (Solo ADMIN)
```bash
curl -X GET http://localhost:3000/api/orders \
  -H "Authorization: Bearer <admin_jwt_token>"
```

## 📄 Funcionalidades de Facturación

### Generación de Facturas
- **Formato de factura**: Cada orden genera una factura con número único (`INV-000001`)
- **Datos del cliente**: Incluye información completa del usuario que realizó la compra
- **Detalle de items**: Lista todos los productos con precios unitarios y totales por línea
- **Cálculo automático**: Total general calculado automáticamente
- **Control de acceso**: Solo el dueño de la orden o un ADMIN puede ver la factura

### Historial de Compras
- **Historial personal**: Los usuarios pueden ver su propio historial de compras
- **Historial administrativo**: Los ADMIN pueden ver todas las órdenes del sistema
- **Información detallada**: Cada entrada incluye fecha, total y detalle de productos

## 🚨 Notas Importantes

- **Transacciones**: Las órdenes se procesan en transacciones para mantener consistencia
- **Stock**: Se descuenta automáticamente al crear órdenes
- **Seguridad**: Las contraseñas se hashean con bcrypt
- **Roles**: Solo ADMIN puede gestionar productos y ver todas las órdenes
- **Validación**: Todos los endpoints incluyen validación de datos
- **Facturación**: Sistema completo de facturación con numeración automática

## 📖 Uso de Swagger/OpenAPI

### Acceder a la Documentación

1. **Inicia el servidor**:
   ```bash
   npm run dev
   ```

2. **Abre tu navegador** y ve a:
   ```
   http://localhost:3000/api-docs
   ```

### Probar la API desde Swagger

1. **Registra un usuario**:
   - Ve a la sección "Autenticación"
   - Usa el endpoint `POST /api/auth/register`
   - Ejemplo de datos:
     ```json
     {
       "name": "Juan Pérez",
       "email": "juan@ejemplo.com",
       "password": "123456",
       "role": "CLIENT"
     }
     ```

2. **Inicia sesión**:
   - Usa el endpoint `POST /api/auth/login`
   - Ejemplo de datos:
     ```json
     {
       "email": "juan@ejemplo.com",
       "password": "123456"
     }
     ```
   - **Copia el token** de la respuesta

3. **Autoriza en Swagger**:
   - Haz clic en el botón **"Authorize"** (🔒) en la parte superior
   - Ingresa el token en el formato: `Bearer tu_token_aqui`
   - Haz clic en **"Authorize"**

4. **Prueba los endpoints**:
   - Ahora puedes probar todos los endpoints autenticados
   - Los endpoints de productos requieren rol ADMIN
   - Los endpoints de órdenes están disponibles para todos los usuarios autenticados

### Características de la Documentación

- **📋 Especificación completa**: Todos los endpoints documentados
- **🔍 Ejemplos interactivos**: Prueba los endpoints directamente
- **📊 Esquemas de datos**: Modelos detallados de request/response
- **🔐 Autenticación integrada**: Sistema JWT completamente funcional
- **📝 Códigos de error**: Documentación completa de errores posibles
- **🎯 Validaciones**: Especificación de campos requeridos y tipos de datos

## 🐛 Solución de Problemas

### Error de conexión a base de datos
1. Verifica que PostgreSQL esté ejecutándose
2. Confirma las credenciales en el archivo `.env`
3. Ejecuta las migraciones: `npm run db:migrate`

### Error de JWT
1. Verifica que `JWT_SECRET` esté configurado en `.env`
2. Asegúrate de incluir el token en el header `Authorization: Bearer <token>`

### Error de Swagger
1. Verifica que el servidor esté ejecutándose en el puerto 3000
2. Asegúrate de que las dependencias de Swagger estén instaladas: `npm install`
3. Si hay errores de CORS, verifica la configuración en `app.js`

## 📄 Licencia

Este proyecto está bajo la Licencia ISC.

---

**Desarrollado para la gestión eficiente de inventarios**
