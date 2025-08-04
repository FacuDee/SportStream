# 📚 Documentación de la API

## Respuestas Estándar

Todas las respuestas de la API siguen este formato:

```json
{
  "success": boolean,
  "message": string,
  "data?": any,
  "error?": string,
  "pagination?": {
    "page": number,
    "limit": number,
    "total": number,
    "pages": number
  }
}
```

## Códigos de Estado HTTP

| Código | Significado | Cuándo se usa |
|--------|-------------|---------------|
| 200 | OK | Solicitud exitosa |
| 201 | Created | Recurso creado exitosamente |
| 400 | Bad Request | Datos de entrada inválidos |
| 401 | Unauthorized | Token inválido o faltante |
| 403 | Forbidden | Sin permisos para la acción |
| 404 | Not Found | Recurso no encontrado |
| 429 | Too Many Requests | Rate limit excedido |
| 500 | Internal Server Error | Error del servidor |

## Autenticación

### Registro

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Juan Pérez",
  "email": "juan@example.com",
  "password": "MiPassword123"
}
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "juan@example.com",
      "name": "Juan Pérez",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "juan@example.com",
  "password": "MiPassword123"
}
```

### Usar Token

Para todas las rutas protegidas, incluir el header:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Gestión de Eventos

### Listar Eventos

```http
GET /api/events?page=1&limit=10&category=futbol&isLive=true
```

**Parámetros de consulta:**
- `page` (opcional): Número de página (default: 1)
- `limit` (opcional): Elementos por página (default: 10)
- `category` (opcional): Filtrar por categoría (futbol, basquet, tenis, otro)
- `isLive` (opcional): Filtrar eventos en vivo (true/false)

### Crear Evento

```http
POST /api/events
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Real Madrid vs Barcelona",
  "description": "El clásico español",
  "category": "futbol",
  "teams": {
    "home": "Real Madrid",
    "away": "Barcelona"
  },
  "startDate": "2024-12-25T20:00:00Z",
  "endDate": "2024-12-25T22:00:00Z",
  "streamUrl": "https://stream.example.com/clasico",
  "thumbnail": "https://images.example.com/clasico.jpg"
}
```

### Iniciar Transmisión

```http
POST /api/events/:id/start-stream
Authorization: Bearer <token>
Content-Type: application/json

{
  "streamUrl": "https://live.example.com/stream123"
}
```

## Socket.IO - Tiempo Real

### Conexión

```javascript
const socket = io('http://localhost:3000');

// Unirse a un stream
socket.emit('join-stream', 'eventId123');

// Enviar mensaje al chat
socket.emit('stream-message', {
  eventId: 'eventId123',
  message: '¡Qué gran jugada!',
  username: 'Juan'
});

// Escuchar eventos
socket.on('viewer-count', (data) => {
  console.log(`Espectadores: ${data.viewers}`);
});

socket.on('new-message', (message) => {
  console.log(`${message.username}: ${message.message}`);
});
```

### Eventos Disponibles

#### Cliente → Servidor

| Evento | Datos | Descripción |
|--------|-------|-------------|
| `join-stream` | `eventId: string` | Unirse a un stream |
| `leave-stream` | `eventId: string` | Abandonar un stream |
| `stream-message` | `{eventId, message, username}` | Enviar mensaje |
| `stream-status-update` | `{eventId, status, streamUrl?}` | Actualizar estado (admin) |

#### Servidor → Cliente

| Evento | Datos | Descripción |
|--------|-------|-------------|
| `viewer-count` | `{eventId, viewers}` | Contador actualizado |
| `new-message` | `{id, username, message, timestamp}` | Nuevo mensaje |
| `stream-status-changed` | `{eventId, status, streamUrl, timestamp}` | Estado cambiado |

## Validaciones

### Usuario
- **name**: 2-50 caracteres, solo letras y espacios
- **email**: Formato de email válido
- **password**: Mínimo 6 caracteres, debe contener minúscula, mayúscula y número

### Evento
- **title**: 3-100 caracteres
- **description**: 10-500 caracteres
- **category**: Solo valores permitidos (futbol, basquet, tenis, otro)
- **teams.home/away**: 2-50 caracteres cada uno
- **startDate**: Debe ser fecha futura
- **endDate**: Debe ser posterior a startDate
- **streamUrl**: URL válida (opcional)

## Rate Limiting

- **Límite**: 100 requests por 15 minutos por IP
- **Headers de respuesta**:
  - `X-RateLimit-Limit`: Límite máximo
  - `X-RateLimit-Remaining`: Requests restantes
  - `X-RateLimit-Reset`: Tiempo hasta reset

## Errores Comunes

### Error 400 - Validación

```json
{
  "success": false,
  "message": "Datos de entrada inválidos",
  "errors": [
    {
      "type": "field",
      "msg": "El email debe ser válido",
      "path": "email",
      "location": "body"
    }
  ]
}
```

### Error 401 - Token inválido

```json
{
  "success": false,
  "message": "Token inválido"
}
```

### Error 403 - Sin permisos

```json
{
  "success": false,
  "message": "No tienes permisos para realizar esta acción"
}
```

### Error 429 - Rate Limit

```json
{
  "success": false,
  "message": "Demasiadas solicitudes desde esta IP, intenta de nuevo más tarde."
}
```

## Ejemplos de Frontend

### React con Axios

```javascript
import axios from 'axios';
import io from 'socket.io-client';

// Configurar cliente HTTP
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Obtener eventos
const getEvents = async () => {
  try {
    const response = await api.get('/events');
    return response.data;
  } catch (error) {
    console.error('Error:', error.response.data);
  }
};

// Socket.IO para tiempo real
const socket = io('http://localhost:3000');

socket.on('connect', () => {
  console.log('Conectado al servidor');
});
```

### JavaScript Vanilla

```javascript
// Función para hacer requests autenticados
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers
    },
    ...options
  };
  
  const response = await fetch(`http://localhost:3000/api${endpoint}`, config);
  return response.json();
}

// Ejemplo de uso
apiRequest('/events', { method: 'GET' })
  .then(data => console.log(data))
  .catch(error => console.error(error));
```

## Monitoreo y Logs

### Endpoint de Salud

```http
GET /health
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Servidor funcionando correctamente",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "environment": "development"
}
```

### Logs del Servidor

El servidor registra:
- Todas las requests HTTP (Morgan)
- Conexiones/desconexiones de Socket.IO
- Errores de base de datos
- Eventos importantes del sistema

## Base de Datos

### Colecciones

#### users
```javascript
{
  _id: ObjectId,
  email: String,
  password: String, // Hasheada
  name: String,
  role: "user" | "admin",
  isActive: Boolean,
  avatar: String,
  preferences: {
    favoriteTeams: [String],
    favoriteCategories: [String]
  },
  createdAt: Date,
  updatedAt: Date
}
```

#### events
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  category: "futbol" | "basquet" | "tenis" | "otro",
  teams: {
    home: String,
    away: String
  },
  startDate: Date,
  endDate: Date,
  isLive: Boolean,
  streamUrl: String,
  thumbnail: String,
  createdBy: ObjectId, // Referencia a users
  viewers: Number,
  maxViewers: Number,
  createdAt: Date,
  updatedAt: Date
}
```
