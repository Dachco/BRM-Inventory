// src/modules/orders/order.controller.js
const { sequelize, Product, Order, OrderItem, User } = require('../../db/models');
const { logger, logDbOperation, logDbError } = require('../../config/logger');

/**
 * @typedef {Object} OrderItem
 * @property {number} productId - ID del producto
 * @property {number} quantity - Cantidad solicitada
 */

/**
 * @typedef {Object} CreateOrderRequest
 * @property {OrderItem[]} items - Array de items a comprar
 */

/**
 * @typedef {Object} OrderItemResponse
 * @property {number} productId - ID del producto
 * @property {string} lot_number - Número de lote del producto
 * @property {string} name - Nombre del producto
 * @property {number} unit_price - Precio unitario
 * @property {number} quantity - Cantidad comprada
 * @property {number} line_total - Total de la línea
 */

/**
 * @typedef {Object} OrderResponse
 * @property {number} id - ID de la orden
 * @property {number} total - Total de la orden
 * @property {Date} createdAt - Fecha de creación
 * @property {number} userId - ID del usuario
 * @property {OrderItemResponse[]} OrderItems - Items de la orden
 */

/**
 * @typedef {Object} InvoiceResponse
 * @property {string} invoiceNumber - Número de factura
 * @property {Date} date - Fecha de la factura
 * @property {Object} client - Información del cliente
 * @property {number} client.id - ID del cliente
 * @property {string} client.name - Nombre del cliente
 * @property {string} client.email - Email del cliente
 * @property {string} client.role - Rol del cliente
 * @property {OrderItemResponse[]} items - Items de la factura
 * @property {number} total - Total de la factura
 */

/**
 * Crea una nueva orden de compra con items, descuenta stock y calcula total
 * 
 * @async
 * @function create
 * @param {Object} req - Objeto de request de Express
 * @param {Object} req.user - Usuario autenticado
 * @param {number} req.user.id - ID del usuario que realiza la compra
 * @param {CreateOrderRequest} req.body - Datos de la orden a crear
 * @param {Object} res - Objeto de response de Express
 * @returns {Promise<void>} Responde con la orden creada o error
 * 
 * @throws {400} Si los items son inválidos o faltan datos requeridos
 * @throws {400} Si un producto no existe
 * @throws {400} Si no hay stock suficiente
 * @throws {500} Si ocurre un error interno del servidor
 * 
 * @example
 * // POST /api/orders
 * // Headers: { "Authorization": "Bearer <token>" }
 * // Body: { "items": [{ "productId": 1, "quantity": 2 }, { "productId": 2, "quantity": 1 }] }
 * // Response: { "id": 1, "total": 300, "userId": 123, "OrderItems": [...] }
 */
exports.create = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const userId = req.user?.id;
    const { items } = req.body;

    logger.info('Creando orden', { userId, itemsCount: items?.length });

    if (!Array.isArray(items) || items.length === 0) {
      await t.rollback();
      logger.warn('Creación de orden fallida: items inválidos', { items });
      return res.status(400).json({ message: 'Debes enviar items: [{ productId, quantity }, ...]' });
    }

    const order = await Order.create({ userId, total: 0 }, { transaction: t });
    logDbOperation('CREATE', 'orders', { id: order.id, userId });

    let total = 0;

    for (const it of items) {
      const { productId, quantity } = it || {};
      if (!productId || !quantity || quantity <= 0) {
        await t.rollback();
        logger.warn('Creación de orden fallida: item inválido', { productId, quantity });
        return res.status(400).json({ message: 'Cada item necesita productId y quantity > 0' });
      }

      // Bloqueo básico de fila durante la transacción
      const product = await Product.findByPk(productId, { transaction: t, lock: true });
      if (!product) {
        await t.rollback();
        logger.warn('Creación de orden fallida: producto no existe', { productId });
        return res.status(400).json({ message: `Producto ${productId} no existe` });
      }

      if (product.stock < quantity) {
        await t.rollback();
        logger.warn('Creación de orden fallida: stock insuficiente', { productId, requested: quantity, available: product.stock });
        return res.status(400).json({ message: `Stock insuficiente para ${product.name}` });
      }

      const unit = parseFloat(product.price); // DECIMAL en PG viene como string
      const line = unit * quantity;
      total += line;

      await OrderItem.create(
        {
          orderId: order.id,
          productId: product.id,
          quantity,
          unit_price: unit,
          line_total: line
        },
        { transaction: t }
      );

      await product.update({ stock: product.stock - quantity }, { transaction: t });
      logDbOperation('UPDATE', 'products', { id: productId, stockDecreased: quantity, newStock: product.stock - quantity });
    }

    await order.update({ total }, { transaction: t });
    await t.commit();

    logDbOperation('CREATE', 'order_items', { orderId: order.id, itemsCount: items.length });
    logger.info('Orden creada exitosamente', { orderId: order.id, userId, total, itemsCount: items.length });

    // Devolvemos la orden completa por si la quieres ver al crear (opcional)
    const created = await Order.findByPk(order.id, {
      include: [{ model: OrderItem, include: [Product] }]
    });

    return res.status(201).json(created);
  } catch (err) {
    await t.rollback();
    logDbError('CREATE', 'orders', err, { userId: req.user?.id, items: req.body.items });
    logger.error('Error creando orden', { error: err.message, stack: err.stack, userId: req.user?.id });
    return res.status(500).json({ message: 'Error interno' });
  }
};

/**
 * Obtiene el detalle de una orden específica en formato de factura
 * 
 * @async
 * @function detail
 * @param {Object} req - Objeto de request de Express
 * @param {Object} req.user - Usuario autenticado
 * @param {number} req.user.id - ID del usuario
 * @param {string} req.user.role - Rol del usuario
 * @param {Object} req.params - Parámetros de la URL
 * @param {string} req.params.id - ID de la orden
 * @param {Object} res - Objeto de response de Express
 * @returns {Promise<void>} Responde con la factura de la orden o error
 * 
 * @throws {404} Si la orden no existe
 * @throws {403} Si el usuario no tiene permisos para ver la orden
 * @throws {500} Si ocurre un error interno del servidor
 * 
 * @example
 * // GET /api/orders/1
 * // Headers: { "Authorization": "Bearer <token>" }
 * // Response: { "invoiceNumber": "INV-000001", "date": "2024-01-01", "client": {...}, "items": [...], "total": 300 }
 */
exports.detail = async (req, res) => {
  try {
    const orderId = req.params.id;
    logger.info('Obteniendo detalle de orden', { orderId, userId: req.user?.id });
    
    const ord = await Order.findByPk(orderId, {
      attributes: ['id', 'total', 'createdAt', 'userId'],
      include: [
        {
          model: OrderItem,
          attributes: ['productId', 'quantity', 'unit_price', 'line_total'],
          include: [
            {
              model: Product,
              attributes: ['id', 'lot_number', 'name', 'price']
            }
          ]
        },
        {
          model: User,
          attributes: ['id', 'name', 'email', 'role'] // <-- sin password_hash
        }
      ]
    });

    if (!ord) {
      logger.warn('Orden no encontrada', { orderId });
      return res.status(404).json({ message: 'No encontrado' });
    }

    // Solo ADMIN o dueño de la orden
    if (req.user.role !== 'ADMIN' && ord.userId !== req.user.id) {
      logger.warn('Acceso denegado a orden', { orderId, requesterId: req.user.id, orderOwnerId: ord.userId });
      return res.status(403).json({ message: 'Acceso denegado' });
    }

    logDbOperation('READ', 'orders', { id: orderId });
    logger.info('Detalle de orden obtenido exitosamente', { orderId, total: ord.total, itemsCount: ord.OrderItems.length });

    // DTO de factura
    const invoice = {
      invoiceNumber: `INV-${String(ord.id).padStart(6, '0')}`,
      date: ord.createdAt,
      client: {
        id: ord.User.id,
        name: ord.User.name,
        email: ord.User.email,
        role: ord.User.role
      },
      items: ord.OrderItems.map(oi => ({
        productId: oi.productId,
        lot_number: oi.Product.lot_number,
        name: oi.Product.name,
        unit_price: oi.unit_price,  // string en PG (correcto)
        quantity: oi.quantity,
        line_total: oi.line_total
      })),
      total: ord.total // string en PG (correcto)
    };

    return res.json(invoice);
  } catch (err) {
    logDbError('READ', 'orders', err, { orderId: req.params.id });
    logger.error('Error obteniendo detalle de orden', { error: err.message, stack: err.stack, orderId: req.params.id });
    return res.status(500).json({ message: 'Error interno' });
  }
};

/**
 * Obtiene el historial de órdenes del usuario autenticado
 * 
 * @async
 * @function myHistory
 * @param {Object} req - Objeto de request de Express
 * @param {Object} req.user - Usuario autenticado
 * @param {number} req.user.id - ID del usuario
 * @param {Object} res - Objeto de response de Express
 * @returns {Promise<void>} Responde con el historial de órdenes del usuario o error
 * 
 * @throws {500} Si ocurre un error interno del servidor
 * 
 * @example
 * // GET /api/orders/mine/history
 * // Headers: { "Authorization": "Bearer <token>" }
 * // Response: [{ "id": 1, "date": "2024-01-01", "total": 300, "items": [...] }]
 */
exports.myHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    logger.info('Obteniendo historial de órdenes', { userId });
    
    const orders = await Order.findAll({
      where: { userId },
      attributes: ['id', 'total', 'createdAt'],
      include: [
        {
          model: OrderItem,
          attributes: ['productId', 'quantity', 'unit_price', 'line_total'],
          include: [{ model: Product, attributes: ['id', 'name'] }]
        }
      ],
      order: [['id', 'DESC']]
    });

    logDbOperation('READ', 'orders', { userId, count: orders.length });
    logger.info('Historial de órdenes obtenido exitosamente', { userId, count: orders.length });

    // Resumen sencillo
    const history = orders.map(o => ({
      id: o.id,
      date: o.createdAt,
      total: o.total,
      items: o.OrderItems.map(oi => ({
        productId: oi.productId,
        name: oi.Product?.name,
        quantity: oi.quantity,
        unit_price: oi.unit_price,
        line_total: oi.line_total
      }))
    }));

    return res.json(history);
  } catch (err) {
    logDbError('READ', 'orders', err, { userId: req.user.id });
    logger.error('Error obteniendo historial de órdenes', { error: err.message, stack: err.stack, userId: req.user.id });
    return res.status(500).json({ message: 'Error interno' });
  }
};

/**
 * Obtiene todas las órdenes del sistema (solo ADMIN)
 * 
 * @async
 * @function listAll
 * @param {Object} req - Objeto de request de Express
 * @param {Object} req.user - Usuario autenticado (debe ser ADMIN)
 * @param {number} req.user.id - ID del usuario
 * @param {string} req.user.role - Rol del usuario (debe ser 'ADMIN')
 * @param {Object} res - Objeto de response de Express
 * @returns {Promise<void>} Responde con todas las órdenes o error
 * 
 * @throws {500} Si ocurre un error interno del servidor
 * 
 * @example
 * // GET /api/orders
 * // Headers: { "Authorization": "Bearer <admin_token>" }
 * // Response: [{ "id": 1, "total": 300, "createdAt": "2024-01-01", "userId": 123, "OrderItems": [...], "User": {...} }]
 */
exports.listAll = async (req, res) => {
  try {
    logger.info('Listando todas las órdenes', { userId: req.user?.id });
    
    const orders = await Order.findAll({
      attributes: ['id', 'total', 'createdAt', 'userId'],
      include: [
        { model: OrderItem, attributes: ['productId', 'quantity', 'unit_price', 'line_total'] },
        { model: User, attributes: ['id', 'name', 'email', 'role'] }
      ],
      order: [['id', 'DESC']]
    });
    
    logDbOperation('READ', 'orders', { count: orders.length });
    logger.info('Todas las órdenes listadas exitosamente', { count: orders.length });
    
    return res.json(orders);
  } catch (err) {
    logDbError('READ', 'orders', err);
    logger.error('Error listando todas las órdenes', { error: err.message, stack: err.stack });
    return res.status(500).json({ message: 'Error interno' });
  }
};
