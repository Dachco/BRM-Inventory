const { Product } = require('../../db/models');
const { logger, logDbOperation, logDbError } = require('../../config/logger');

/**
 * @typedef {Object} Product
 * @property {number} id - ID único del producto
 * @property {string} lot_number - Número de lote del producto
 * @property {string} name - Nombre del producto
 * @property {number} price - Precio del producto
 * @property {number} stock - Cantidad en stock
 * @property {Date} received_at - Fecha de recepción
 * @property {Date} createdAt - Fecha de creación
 * @property {Date} updatedAt - Fecha de última actualización
 */

/**
 * @typedef {Object} CreateProductRequest
 * @property {string} lot_number - Número de lote único
 * @property {string} name - Nombre del producto
 * @property {number} price - Precio del producto
 * @property {number} stock - Cantidad inicial en stock
 * @property {string|Date} received_at - Fecha de recepción
 */

/**
 * @typedef {Object} UpdateProductRequest
 * @property {string} [lot_number] - Número de lote
 * @property {string} [name] - Nombre del producto
 * @property {number} [price] - Precio del producto
 * @property {number} [stock] - Cantidad en stock
 * @property {string|Date} [received_at] - Fecha de recepción
 */

/**
 * Obtiene la lista de todos los productos
 * 
 * @async
 * @function list
 * @param {Object} req - Objeto de request de Express
 * @param {Object} req.user - Usuario autenticado
 * @param {number} req.user.id - ID del usuario
 * @param {Object} res - Objeto de response de Express
 * @returns {Promise<void>} Responde con array de productos o error
 * 
 * @throws {500} Si ocurre un error interno del servidor
 * 
 * @example
 * // GET /api/products
 * // Headers: { "Authorization": "Bearer <token>" }
 * // Response: [{ "id": 1, "lot_number": "LOT001", "name": "Producto A", "price": 100, "stock": 50, "received_at": "2024-01-01" }]
 */
exports.list = async (req, res) => {
  try {
    logger.info('Listando productos', { userId: req.user?.id });
    const products = await Product.findAll({ order: [['id', 'DESC']] });
    logDbOperation('READ', 'products', { count: products.length });
    logger.info('Productos listados exitosamente', { count: products.length });
    return res.json(products);
  } catch (err) {
    logDbError('READ', 'products', err);
    logger.error('Error listando productos', { error: err.message, stack: err.stack });
    return res.status(500).json({ message: 'Error interno' });
  }
};

/**
 * Obtiene un producto específico por su ID
 * 
 * @async
 * @function get
 * @param {Object} req - Objeto de request de Express
 * @param {Object} req.user - Usuario autenticado
 * @param {number} req.user.id - ID del usuario
 * @param {Object} req.params - Parámetros de la URL
 * @param {string} req.params.id - ID del producto a obtener
 * @param {Object} res - Objeto de response de Express
 * @returns {Promise<void>} Responde con el producto o error
 * 
 * @throws {404} Si el producto no existe
 * @throws {500} Si ocurre un error interno del servidor
 * 
 * @example
 * // GET /api/products/1
 * // Headers: { "Authorization": "Bearer <token>" }
 * // Response: { "id": 1, "lot_number": "LOT001", "name": "Producto A", "price": 100, "stock": 50 }
 */
exports.get = async (req, res) => {
  try {
    const productId = req.params.id;
    logger.info('Obteniendo producto', { productId, userId: req.user?.id });
    const prod = await Product.findByPk(productId);
    if (!prod) {
      logger.warn('Producto no encontrado', { productId });
      return res.status(404).json({ message: 'No encontrado' });
    }
    logDbOperation('READ', 'products', { id: productId });
    logger.info('Producto obtenido exitosamente', { productId, name: prod.name });
    return res.json(prod);
  } catch (err) {
    logDbError('READ', 'products', err, { productId: req.params.id });
    logger.error('Error obteniendo producto', { error: err.message, stack: err.stack, productId: req.params.id });
    return res.status(500).json({ message: 'Error interno' });
  }
};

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
exports.create = async (req, res) => {
  try {
    const { lot_number, name, price, stock, received_at } = req.body;
    logger.info('Creando producto', { lot_number, name, price, stock, userId: req.user?.id });
    
    if (!lot_number || !name || price == null || stock == null || !received_at) {
      logger.warn('Creación de producto fallida: campos requeridos faltantes', { 
        lot_number: !!lot_number, 
        name: !!name, 
        price: price != null, 
        stock: stock != null, 
        received_at: !!received_at 
      });
      return res.status(400).json({ message: 'lot_number, name, price, stock, received_at son requeridos' });
    }
    
    const prod = await Product.create({ lot_number, name, price, stock, received_at });
    logDbOperation('CREATE', 'products', { id: prod.id, lot_number, name, price, stock });
    logger.info('Producto creado exitosamente', { id: prod.id, lot_number, name, price, stock });
    return res.status(201).json(prod);
  } catch (err) {
    logDbError('CREATE', 'products', err, { lot_number: req.body.lot_number, name: req.body.name });
    logger.error('Error creando producto', { error: err.message, stack: err.stack });
    return res.status(500).json({ message: 'Error interno' });
  }
};

/**
 * Actualiza un producto existente (solo ADMIN)
 * 
 * @async
 * @function update
 * @param {Object} req - Objeto de request de Express
 * @param {Object} req.user - Usuario autenticado (debe ser ADMIN)
 * @param {number} req.user.id - ID del usuario
 * @param {string} req.user.role - Rol del usuario (debe ser 'ADMIN')
 * @param {Object} req.params - Parámetros de la URL
 * @param {string} req.params.id - ID del producto a actualizar
 * @param {UpdateProductRequest} req.body - Datos del producto a actualizar
 * @param {Object} res - Objeto de response de Express
 * @returns {Promise<void>} Responde con el producto actualizado o error
 * 
 * @throws {404} Si el producto no existe
 * @throws {500} Si ocurre un error interno del servidor
 * 
 * @example
 * // PUT /api/products/1
 * // Headers: { "Authorization": "Bearer <admin_token>" }
 * // Body: { "name": "Producto Actualizado", "price": 150, "stock": 75 }
 * // Response: { "id": 1, "lot_number": "LOT001", "name": "Producto Actualizado", "price": 150, "stock": 75 }
 */
exports.update = async (req, res) => {
  try {
    const productId = req.params.id;
    const { lot_number, name, price, stock, received_at } = req.body;
    logger.info('Actualizando producto', { productId, lot_number, name, price, stock, userId: req.user?.id });
    
    const prod = await Product.findByPk(productId);
    if (!prod) {
      logger.warn('Producto no encontrado para actualizar', { productId });
      return res.status(404).json({ message: 'No encontrado' });
    }
    
    await prod.update({ lot_number, name, price, stock, received_at });
    logDbOperation('UPDATE', 'products', { id: productId, lot_number, name, price, stock });
    logger.info('Producto actualizado exitosamente', { id: productId, lot_number, name, price, stock });
    return res.json(prod);
  } catch (err) {
    logDbError('UPDATE', 'products', err, { productId: req.params.id });
    logger.error('Error actualizando producto', { error: err.message, stack: err.stack, productId: req.params.id });
    return res.status(500).json({ message: 'Error interno' });
  }
};

/**
 * Elimina un producto (solo ADMIN)
 * 
 * @async
 * @function remove
 * @param {Object} req - Objeto de request de Express
 * @param {Object} req.user - Usuario autenticado (debe ser ADMIN)
 * @param {number} req.user.id - ID del usuario
 * @param {string} req.user.role - Rol del usuario (debe ser 'ADMIN')
 * @param {Object} req.params - Parámetros de la URL
 * @param {string} req.params.id - ID del producto a eliminar
 * @param {Object} res - Objeto de response de Express
 * @returns {Promise<void>} Responde con status 204 (No Content) o error
 * 
 * @throws {404} Si el producto no existe
 * @throws {500} Si ocurre un error interno del servidor
 * 
 * @example
 * // DELETE /api/products/1
 * // Headers: { "Authorization": "Bearer <admin_token>" }
 * // Response: 204 No Content
 */
exports.remove = async (req, res) => {
  try {
    const productId = req.params.id;
    logger.info('Eliminando producto', { productId, userId: req.user?.id });
    
    const deleted = await Product.destroy({ where: { id: productId } });
    if (!deleted) {
      logger.warn('Producto no encontrado para eliminar', { productId });
      return res.status(404).json({ message: 'No encontrado' });
    }
    
    logDbOperation('DELETE', 'products', { id: productId });
    logger.info('Producto eliminado exitosamente', { id: productId });
    return res.status(204).send();
  } catch (err) {
    logDbError('DELETE', 'products', err, { productId: req.params.id });
    logger.error('Error eliminando producto', { error: err.message, stack: err.stack, productId: req.params.id });
    return res.status(500).json({ message: 'Error interno' });
  }
};
