const router = require('express').Router();
const ctrl = require('./order.controller');
const auth = require('../../middlewares/auth');
const requireRole = require('../../middlewares/roles');

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Crear nueva orden de compra
 *     description: Crea una nueva orden de compra con múltiples productos y actualiza el stock automáticamente
 *     tags: [Órdenes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - items
 *             properties:
 *               items:
 *                 type: array
 *                 description: Lista de productos a comprar
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - quantity
 *                   properties:
 *                     productId:
 *                       type: integer
 *                       description: ID del producto a comprar
 *                       example: 1
 *                     quantity:
 *                       type: integer
 *                       minimum: 1
 *                       description: Cantidad del producto
 *                       example: 2
 *                 example:
 *                   - productId: 1
 *                     quantity: 2
 *                   - productId: 3
 *                     quantity: 1
 *     responses:
 *       201:
 *         description: Orden creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 1
 *                 userId:
 *                   type: integer
 *                   example: 1
 *                 total:
 *                   type: number
 *                   format: decimal
 *                   example: 51.00
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                 OrderItems:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/OrderItem'
 *       400:
 *         description: Datos de entrada inválidos o stock insuficiente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Token de autenticación requerido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/', auth, ctrl.create);

/**
 * @swagger
 * /api/orders/mine/history:
 *   get:
 *     summary: Obtener historial personal de compras
 *     description: Obtiene el historial de compras del usuario autenticado
 *     tags: [Órdenes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Historial obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     example: 1
 *                   date:
 *                     type: string
 *                     format: date-time
 *                   total:
 *                     type: number
 *                     format: decimal
 *                     example: 51.00
 *                   items:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         productId:
 *                           type: integer
 *                           example: 1
 *                         name:
 *                           type: string
 *                           example: "Producto A"
 *                         quantity:
 *                           type: integer
 *                           example: 2
 *                         unit_price:
 *                           type: number
 *                           format: decimal
 *                           example: 25.50
 *                         line_total:
 *                           type: number
 *                           format: decimal
 *                           example: 51.00
 *       401:
 *         description: Token de autenticación requerido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/mine/history', auth, ctrl.myHistory);

/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     summary: Obtener factura/detalle de orden
 *     description: Obtiene la factura completa de una orden específica (solo el dueño o ADMIN)
 *     tags: [Órdenes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID único de la orden
 *         example: 1
 *     responses:
 *       200:
 *         description: Factura obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Invoice'
 *       401:
 *         description: Token de autenticación requerido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Acceso denegado - Solo el dueño de la orden o ADMIN
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Orden no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:id', auth, ctrl.detail);

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Listar todas las órdenes (ADMIN)
 *     description: Obtiene una lista de todas las órdenes del sistema (solo ADMIN)
 *     tags: [Órdenes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de órdenes obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     example: 1
 *                   total:
 *                     type: number
 *                     format: decimal
 *                     example: 51.00
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                   userId:
 *                     type: integer
 *                     example: 1
 *                   OrderItems:
 *                     type: array
 *                     items:
 *                       $ref: '#/components/schemas/OrderItem'
 *                   User:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       name:
 *                         type: string
 *                         example: "Juan Pérez"
 *                       email:
 *                         type: string
 *                         example: "juan@ejemplo.com"
 *                       role:
 *                         type: string
 *                         example: "CLIENT"
 *       401:
 *         description: Token de autenticación requerido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Acceso denegado - Solo ADMIN
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/', auth, requireRole('ADMIN'), ctrl.listAll);

module.exports = router;
