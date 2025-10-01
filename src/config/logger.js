const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const path = require('path');

// Configuración de formatos
const logFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss'
  }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.prettyPrint()
);

const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({
    format: 'HH:mm:ss'
  }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta)}`;
    }
    return msg;
  })
);

// Configuración de transporte para archivos con rotación diaria
const fileTransport = new DailyRotateFile({
  filename: path.join('logs', 'application-%DATE%.log'),
  datePattern: 'YYYY-MM-DD',
  maxSize: '20m',
  maxFiles: '14d',
  format: logFormat,
  zippedArchive: true
});

// Configuración de transporte para errores
const errorFileTransport = new DailyRotateFile({
  filename: path.join('logs', 'error-%DATE%.log'),
  datePattern: 'YYYY-MM-DD',
  level: 'error',
  maxSize: '20m',
  maxFiles: '30d',
  format: logFormat,
  zippedArchive: true
});

// Crear el logger principal
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  defaultMeta: { service: 'brm-inventory' },
  transports: [
    // Consola para desarrollo
    new winston.transports.Console({
      format: consoleFormat,
      level: process.env.NODE_ENV === 'production' ? 'warn' : 'debug'
    }),
    // Archivo general
    fileTransport,
    // Archivo de errores
    errorFileTransport
  ],
  exceptionHandlers: [
    new winston.transports.File({ 
      filename: path.join('logs', 'exceptions.log'),
      format: logFormat
    })
  ],
  rejectionHandlers: [
    new winston.transports.File({ 
      filename: path.join('logs', 'rejections.log'),
      format: logFormat
    })
  ]
});

// Logger específico para HTTP requests
const httpLogger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new DailyRotateFile({
      filename: path.join('logs', 'http-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxSize: '20m',
      maxFiles: '7d',
      format: logFormat,
      zippedArchive: true
    })
  ]
});

// Logger específico para base de datos
const dbLogger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new DailyRotateFile({
      filename: path.join('logs', 'database-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxSize: '20m',
      maxFiles: '14d',
      format: logFormat,
      zippedArchive: true
    })
  ]
});

// Función helper para logging de requests HTTP
const logHttpRequest = (req, res, responseTime) => {
  const logData = {
    method: req.method,
    url: req.originalUrl,
    statusCode: res.statusCode,
    responseTime: `${responseTime}ms`,
    userAgent: req.get('User-Agent'),
    ip: req.ip || req.connection.remoteAddress,
    userId: req.user?.id || null,
    userRole: req.user?.role || null
  };

  if (res.statusCode >= 400) {
    httpLogger.warn('HTTP Request Error', logData);
  } else {
    httpLogger.info('HTTP Request', logData);
  }
};

// Función helper para logging de operaciones de base de datos
const logDbOperation = (operation, table, data = {}) => {
  dbLogger.info('Database Operation', {
    operation,
    table,
    data,
    timestamp: new Date().toISOString()
  });
};

// Función helper para logging de errores de base de datos
const logDbError = (operation, table, error, data = {}) => {
  dbLogger.error('Database Error', {
    operation,
    table,
    error: error.message,
    stack: error.stack,
    data,
    timestamp: new Date().toISOString()
  });
};

module.exports = {
  logger,
  httpLogger,
  dbLogger,
  logHttpRequest,
  logDbOperation,
  logDbError
};
