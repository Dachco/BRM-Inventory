const { logger } = require('../config/logger');

/**
 * Middleware global de manejo de errores
 * Captura todos los errores no manejados y los registra
 */
const errorHandler = (err, req, res, next) => {
  // Log del error con contexto completo
  logger.error('Error no manejado capturado', {
    error: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id || null,
    body: req.body,
    params: req.params,
    query: req.query
  });

  // Si el error ya tiene un status code, usarlo
  const statusCode = err.statusCode || err.status || 500;
  
  // Si es un error de validación de Sequelize
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      message: 'Error de validación',
      errors: err.errors.map(e => ({
        field: e.path,
        message: e.message,
        value: e.value
      }))
    });
  }

  // Si es un error de clave duplicada
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      message: 'Recurso duplicado',
      field: err.errors[0]?.path || 'unknown'
    });
  }

  // Si es un error de clave foránea
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      message: 'Referencia inválida',
      field: err.errors[0]?.path || 'unknown'
    });
  }

  // Si es un error de JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      message: 'Token inválido'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      message: 'Token expirado'
    });
  }

  // Error genérico
  const message = process.env.NODE_ENV === 'production' 
    ? 'Error interno del servidor' 
    : err.message;

  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
};

/**
 * Middleware para capturar rutas no encontradas
 */
const notFoundHandler = (req, res) => {
  logger.warn('Ruta no encontrada', {
    url: req.originalUrl,
    method: req.method,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent')
  });

  res.status(404).json({
    message: 'Ruta no encontrada',
    path: req.originalUrl
  });
};

module.exports = {
  errorHandler,
  notFoundHandler
};
