# Sistema de Logging - BRM Inventory

## Descripción

El sistema implementa un logging robusto usando Winston con rotación automática de archivos, logging estructurado y diferentes niveles de log.

## Características

### 📁 Estructura de Logs

```
logs/
├── application-YYYY-MM-DD.log    # Logs generales de la aplicación
├── error-YYYY-MM-DD.log          # Solo errores
├── http-YYYY-MM-DD.log           # Requests HTTP
├── database-YYYY-MM-DD.log       # Operaciones de base de datos
├── exceptions.log                # Excepciones no capturadas
└── rejections.log                # Promesas rechazadas
```

### 🔧 Configuración

#### Variables de Entorno

```env
LOG_LEVEL=info                    # Nivel de log (error, warn, info, debug)
NODE_ENV=development              # Entorno (development, production)
```

#### Niveles de Log

- **error**: Errores críticos que requieren atención inmediata
- **warn**: Advertencias y situaciones anómalas
- **info**: Información general de la aplicación
- **debug**: Información detallada para debugging

### 📊 Tipos de Logs

#### 1. Logs de Aplicación
- Inicio y cierre de la aplicación
- Errores generales
- Eventos importantes del negocio

#### 2. Logs HTTP
- Todas las requests HTTP
- Tiempo de respuesta
- Status codes
- Información del usuario autenticado

#### 3. Logs de Base de Datos
- Operaciones CRUD
- Errores de base de datos
- Transacciones

#### 4. Logs de Autenticación
- Intentos de login/registro
- Tokens generados
- Accesos denegados

### 🔄 Rotación de Archivos

- **Rotación diaria**: Archivos se dividen por fecha
- **Tamaño máximo**: 20MB por archivo
- **Retención**: 14 días para logs generales, 30 días para errores
- **Compresión**: Archivos antiguos se comprimen automáticamente

### 📝 Formato de Logs

#### Consola (Desarrollo)
```
14:30:25 [info]: Usuario registrado exitosamente {"id":123,"email":"user@example.com"}
14:30:26 [warn]: Login fallido: contraseña incorrecta {"email":"user@example.com"}
```

#### Archivos (JSON estructurado)
```json
{
  "timestamp": "2024-01-15 14:30:25",
  "level": "info",
  "message": "Usuario registrado exitosamente",
  "service": "brm-inventory",
  "id": 123,
  "email": "user@example.com",
  "role": "CLIENT"
}
```

### 🚀 Uso en el Código

#### Logger Principal
```javascript
const { logger } = require('../config/logger');

// Diferentes niveles
logger.error('Error crítico', { error: err.message });
logger.warn('Advertencia', { userId: 123 });
logger.info('Información', { action: 'user_created' });
logger.debug('Debug info', { data: someData });
```

#### Logger de Base de Datos
```javascript
const { logDbOperation, logDbError } = require('../config/logger');

// Operación exitosa
logDbOperation('CREATE', 'users', { id: 123, email: 'user@example.com' });

// Error de base de datos
logDbError('CREATE', 'users', err, { email: 'user@example.com' });
```

### 📈 Monitoreo

#### Logs Importantes a Monitorear

1. **Errores 5xx**: `grep "level.*error" logs/error-*.log`
2. **Intentos de login fallidos**: `grep "Login fallido" logs/application-*.log`
3. **Operaciones de base de datos**: `grep "Database Operation" logs/database-*.log`
4. **Requests lentas**: `grep "responseTime.*[5-9][0-9][0-9][0-9]ms" logs/http-*.log`

#### Comandos Útiles

```bash
# Ver logs en tiempo real
tail -f logs/application-$(date +%Y-%m-%d).log

# Buscar errores de hoy
grep "$(date +%Y-%m-%d)" logs/error-*.log

# Contar requests por status code
grep -o '"statusCode":[0-9]*' logs/http-*.log | sort | uniq -c

# Ver logs de un usuario específico
grep '"userId":123' logs/application-*.log
```

### 🔒 Seguridad

- **Datos sensibles**: Las contraseñas nunca se logean
- **Tokens**: Solo se logea la existencia, no el contenido
- **IPs**: Se registran para auditoría de seguridad
- **Retención**: Logs se eliminan automáticamente según política

### 🛠️ Mantenimiento

#### Limpieza Manual
```bash
# Eliminar logs más antiguos que 30 días
find logs/ -name "*.log" -mtime +30 -delete

# Comprimir logs antiguos
gzip logs/application-2024-01-*.log
```

#### Monitoreo de Espacio
```bash
# Verificar tamaño de logs
du -sh logs/

# Ver archivos más grandes
ls -lah logs/ | sort -k5 -hr
```

### 📋 Checklist de Implementación

- [x] Configuración de Winston
- [x] Rotación de archivos
- [x] Middleware HTTP logging
- [x] Logs de base de datos
- [x] Manejo de errores global
- [x] Logs de autenticación
- [x] Configuración de niveles
- [x] Formato estructurado
- [x] Exclusión de datos sensibles
- [x] Documentación

### 🚨 Alertas Recomendadas

1. **Error rate > 5%**: Monitorear logs de error
2. **Response time > 2s**: Revisar logs HTTP
3. **Login failures > 10/min**: Posible ataque
4. **DB errors**: Revisar logs de base de datos
5. **Disk space > 80%**: Limpiar logs antiguos
