# 🏆 Plataforma de Transmisión Deportiva - Backend

Una API REST completa para una plataforma de transmisión deportiva desarrollada con Node.js, Express, TypeScript y MongoDB.

## 🚀 Características

- **Autenticación JWT** - Sistema completo de registro e inicio de sesión
- **Gestión de Eventos** - CRUD completo para eventos deportivos
- **Transmisiones en Vivo** - Sistema de streaming con Socket.IO
- **Chat en Tiempo Real** - Chat integrado para cada transmisión
- **Panel Administrativo** - Gestión de eventos y usuarios
- **API RESTful** - Endpoints bien documentados y estandarizados
- **Validación de Datos** - Validación robusta con express-validator
- **Seguridad** - Rate limiting, CORS, helmet y más

## 🛠️ Tecnologías

- **Runtime**: Node.js
- **Framework**: Express.js
- **Lenguaje**: TypeScript
- **Base de Datos**: MongoDB con Mongoose
- **Tiempo Real**: Socket.IO
- **Autenticación**: JWT (JSON Web Tokens)
- **Validación**: express-validator
- **Seguridad**: helmet, cors, rate-limiting
- **Logging**: Morgan

## 📁 Estructura del Proyecto

```
src/
├── config/          # Configuración de la aplicación
│   └── database.ts  # Configuración de MongoDB
├── controllers/     # Controladores de la API
│   ├── authController.ts
│   └── eventController.ts
├── middleware/      # Middleware personalizado
│   ├── auth.ts      # Autenticación y autorización
│   ├── errorHandler.ts
│   └── validation.ts
├── models/          # Modelos de datos (Mongoose)
│   ├── User.ts
│   └── Event.ts
├── routes/          # Definición de rutas
│   ├── auth.ts
│   └── events.ts
├── types/           # Tipos de TypeScript
│   └── index.ts
└── server.ts        # Archivo principal del servidor
```

## 🚦 Instalación y Configuración

### Prerrequisitos

- Node.js (v16 o superior)
- MongoDB (local o Atlas)
- npm o yarn

### Instalación

1. **Clona el repositorio**
   ```bash
   git clone <url-repositorio>
   cd transmision-deportiva
   ```

2. **Instala las dependencias**
   ```bash
   npm install
   ```

3. **Configura las variables de entorno**
   ```bash
   cp .env.example .env
   ```
   
   Edita el archivo `.env` con tus configuraciones:
   ```env
   PORT=3000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/transmision_deportiva
   JWT_SECRET=tu_jwt_secret_super_seguro_aqui
   JWT_EXPIRE=7d
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Inicia MongoDB**
   ```bash
   # Si usas MongoDB local
   mongod
   ```

5. **Compila el proyecto**
   ```bash
   npm run build
   ```

6. **Ejecuta el servidor**
   ```bash
   # Desarrollo (con hot reload)
   npm run dev
   
   # Producción
   npm start
   ```

## 📡 API Endpoints

### Autenticación

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| POST | `/api/auth/register` | Registrar usuario | Público |
| POST | `/api/auth/login` | Iniciar sesión | Público |
| GET | `/api/auth/profile` | Obtener perfil | Privado |
| PUT | `/api/auth/profile` | Actualizar perfil | Privado |

### Eventos

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| GET | `/api/events` | Listar eventos | Público |
| GET | `/api/events/live` | Eventos en vivo | Público |
| GET | `/api/events/:id` | Obtener evento | Público |
| POST | `/api/events` | Crear evento | Admin |
| PUT | `/api/events/:id` | Actualizar evento | Admin/Creador |
| DELETE | `/api/events/:id` | Eliminar evento | Admin/Creador |
| POST | `/api/events/:id/start-stream` | Iniciar stream | Admin/Creador |
| POST | `/api/events/:id/stop-stream` | Finalizar stream | Admin/Creador |

### Salud del Sistema

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/health` | Estado del servidor |
| GET | `/` | Información de la API |

## 🔌 Socket.IO Events

### Cliente → Servidor

- `join-stream(eventId)` - Unirse a un stream
- `leave-stream(eventId)` - Abandonar un stream
- `stream-message({eventId, message, username})` - Enviar mensaje al chat
- `stream-status-update({eventId, status, streamUrl})` - Actualizar estado (admin)

### Servidor → Cliente

- `viewer-count({eventId, viewers})` - Contador de espectadores
- `new-message({id, username, message, timestamp})` - Nuevo mensaje en chat
- `stream-status-changed({eventId, status, streamUrl, timestamp})` - Cambio de estado

## 📝 Ejemplos de Uso

### Registro de Usuario

```bash
curl -X POST http://localhost:3000/api/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Juan Pérez",
    "email": "juan@example.com",
    "password": "MiPassword123"
  }'
```

### Crear Evento

```bash
curl -X POST http://localhost:3000/api/events \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\
  -d '{
    "title": "Real Madrid vs Barcelona",
    "description": "El clásico español",
    "category": "futbol",
    "teams": {
      "home": "Real Madrid",
      "away": "Barcelona"
    },
    "startDate": "2024-12-25T20:00:00Z",
    "endDate": "2024-12-25T22:00:00Z"
  }'
```

### Obtener Eventos en Vivo

```bash
curl http://localhost:3000/api/events/live
```

## 🔒 Seguridad

- **Rate Limiting**: 100 requests por 15 minutos por IP
- **CORS**: Configurado para dominios específicos
- **Helmet**: Headers de seguridad
- **Validación**: Todos los inputs son validados
- **JWT**: Tokens seguros con expiración
- **Encriptación**: Contraseñas hasheadas con bcrypt

## 🧪 Testing

```bash
# Ejecutar tests (cuando estén implementados)
npm test

# Verificar sintaxis TypeScript
npm run build
```

## 📊 Monitoreo

El servidor incluye logging detallado y endpoints de salud:

```bash
# Verificar estado del servidor
curl http://localhost:3000/health
```

## 🚀 Deployment

### Producción

1. **Configurar variables de entorno para producción**
2. **Compilar el proyecto**
   ```bash
   npm run build
   ```
3. **Iniciar en modo producción**
   ```bash
   NODE_ENV=production npm start
   ```

### Docker (Opcional)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la licencia ISC.

## 👨‍💻 Autor

Desarrollador Junior - Proyecto de práctica para empleo de backend

---

¡Gracias por usar nuestra plataforma de transmisión deportiva! 🏆
