const morgan = require('morgan');
const { logHttpRequest } = require('../config/logger');

// Middleware personalizado para logging de requests HTTP
const httpLogger = (req, res, next) => {
  const start = Date.now();
  
  // Interceptar el evento 'finish' para capturar el status code
  res.on('finish', () => {
    const responseTime = Date.now() - start;
    logHttpRequest(req, res, responseTime);
  });
  
  next();
};

// Configuración de Morgan para logging básico en consola
const morganConfig = morgan('combined', {
  skip: (req, res) => {
    // Saltar logging de health checks y docs en producción
    if (process.env.NODE_ENV === 'production') {
      return req.url === '/health' || req.url.startsWith('/api-docs');
    }
    return false;
  }
});

module.exports = {
  httpLogger,
  morganConfig
};
