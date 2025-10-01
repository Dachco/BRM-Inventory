const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../../db/models');
const { logger, logDbOperation, logDbError } = require('../../config/logger');

/**
 * @typedef {Object} RegisterRequest
 * @property {string} name - Nombre completo del usuario
 * @property {string} email - Email único del usuario
 * @property {string} password - Contraseña en texto plano
 * @property {string} [role] - Rol del usuario ('ADMIN' o 'CLIENT')
 */

/**
 * @typedef {Object} RegisterResponse
 * @property {number} id - ID único del usuario creado
 * @property {string} name - Nombre del usuario
 * @property {string} email - Email del usuario
 * @property {string} role - Rol asignado al usuario
 */

/**
 * @typedef {Object} LoginRequest
 * @property {string} email - Email del usuario
 * @property {string} password - Contraseña del usuario
 */

/**
 * @typedef {Object} LoginResponse
 * @property {string} token - JWT token para autenticación
 * @property {Object} user - Información del usuario autenticado
 * @property {number} user.id - ID del usuario
 * @property {string} user.name - Nombre del usuario
 * @property {string} user.role - Rol del usuario
 */

/**
 * Registra un nuevo usuario en el sistema
 * 
 * @async
 * @function register
 * @param {Object} req - Objeto de request de Express
 * @param {RegisterRequest} req.body - Datos del usuario a registrar
 * @param {Object} res - Objeto de response de Express
 * @returns {Promise<void>} Responde con los datos del usuario creado o error
 * 
 * @throws {400} Si faltan campos requeridos
 * @throws {409} Si el email ya está registrado
 * @throws {500} Si ocurre un error interno del servidor
 * 
 * @example
 * // POST /api/auth/register
 * // Body: { "name": "Juan Pérez", "email": "juan@example.com", "password": "123456", "role": "CLIENT" }
 * // Response: { "id": 1, "name": "Juan Pérez", "email": "juan@example.com", "role": "CLIENT" }
 */
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    logger.info('Intentando registro de usuario', { email, role });

    if (!name || !email || !password) {
      logger.warn('Registro fallido: campos requeridos faltantes', { name: !!name, email: !!email, password: !!password });
      return res.status(400).json({ message: 'name, email y password son requeridos' });
    }

    const exists = await User.findOne({ where: { email } });
    if (exists) {
      logger.warn('Registro fallido: email ya registrado', { email });
      return res.status(409).json({ message: 'Email ya registrado' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password_hash,
      role: role === 'ADMIN' ? 'ADMIN' : 'CLIENT'
    });

    logDbOperation('CREATE', 'users', { id: user.id, email: user.email, role: user.role });
    logger.info('Usuario registrado exitosamente', { id: user.id, email: user.email, role: user.role });

    return res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    });
  } catch (err) {
    logDbError('CREATE', 'users', err, { email: req.body.email });
    logger.error('Error en registro de usuario', { error: err.message, stack: err.stack });
    return res.status(500).json({ message: 'Error interno' });
  }
};

/**
 * Autentica un usuario y genera un JWT token
 * 
 * @async
 * @function login
 * @param {Object} req - Objeto de request de Express
 * @param {LoginRequest} req.body - Credenciales del usuario
 * @param {Object} res - Objeto de response de Express
 * @returns {Promise<void>} Responde con el token JWT y datos del usuario o error
 * 
 * @throws {400} Si faltan credenciales
 * @throws {401} Si las credenciales son inválidas
 * @throws {500} Si ocurre un error interno del servidor
 * 
 * @example
 * // POST /api/auth/login
 * // Body: { "email": "juan@example.com", "password": "123456" }
 * // Response: { "token": "eyJhbGciOiJIUzI1NiIs...", "user": { "id": 1, "name": "Juan Pérez", "role": "CLIENT" } }
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    logger.info('Intentando login de usuario', { email });

    if (!email || !password) {
      logger.warn('Login fallido: credenciales faltantes', { email: !!email, password: !!password });
      return res.status(400).json({ message: 'email y password son requeridos' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      logger.warn('Login fallido: usuario no encontrado', { email });
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      logger.warn('Login fallido: contraseña incorrecta', { email, userId: user.id });
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    logDbOperation('READ', 'users', { id: user.id, email: user.email, role: user.role });
    logger.info('Login exitoso', { id: user.id, email: user.email, role: user.role });

    return res.json({
      token,
      user: { id: user.id, name: user.name, role: user.role }
    });
  } catch (err) {
    logDbError('READ', 'users', err, { email: req.body.email });
    logger.error('Error en login de usuario', { error: err.message, stack: err.stack });
    return res.status(500).json({ message: 'Error interno' });
  }
};