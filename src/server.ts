import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

// Importar configuración y middleware
import connectDB from './config/database';
import { errorHandler, notFound } from './middleware/errorHandler';

// Importar rutas
import authRoutes from './routes/auth';
import eventRoutes from './routes/events';

// Cargar variables de entorno
dotenv.config();

// Configuración del puerto
const PORT = process.env.PORT || 3002;

// Crear aplicación Express
const app = express();
const server = http.createServer(app);

// Configurar Socket.IO
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3001", "http://localhost:3000"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Conectar a la base de datos
connectDB();

// Middleware de seguridad
app.use(helmet());

// CORS
app.use(cors({
  origin: ["http://localhost:3001", "http://localhost:3000"],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // límite de 100 requests por ventana por IP
  message: {
    success: false,
    message: 'Demasiadas solicitudes desde esta IP, intenta de nuevo más tarde.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rutas de salud
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Servidor funcionando correctamente',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// Rutas principales
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);

// Ruta raíz
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API de Transmisión Deportiva',
    version: '1.0.0',
    documentation: '/api/docs'
  });
});

// Middleware de manejo de errores
app.use(notFound);
app.use(errorHandler);

// Socket.IO para transmisiones en tiempo real
const activeStreams = new Map();
const viewerCounts = new Map();

io.on('connection', (socket) => {
  console.log(`👤 Usuario conectado: ${socket.id}`);

  // Unirse a un stream específico
  socket.on('join-stream', (eventId: string) => {
    socket.join(`stream-${eventId}`);
    
    // Incrementar contador de espectadores
    const currentViewers = viewerCounts.get(eventId) || 0;
    viewerCounts.set(eventId, currentViewers + 1);
    
    // Notificar a todos los usuarios en el stream sobre el nuevo espectador
    io.to(`stream-${eventId}`).emit('viewer-count', {
      eventId,
      viewers: viewerCounts.get(eventId)
    });
    
    console.log(`📺 Usuario ${socket.id} se unió al stream ${eventId}`);
  });

  // Abandonar un stream
  socket.on('leave-stream', (eventId: string) => {
    socket.leave(`stream-${eventId}`);
    
    // Decrementar contador de espectadores
    const currentViewers = viewerCounts.get(eventId) || 0;
    if (currentViewers > 0) {
      viewerCounts.set(eventId, currentViewers - 1);
      
      // Notificar cambio en el contador
      io.to(`stream-${eventId}`).emit('viewer-count', {
        eventId,
        viewers: viewerCounts.get(eventId)
      });
    }
    
    console.log(`📺 Usuario ${socket.id} abandonó el stream ${eventId}`);
  });

  // Chat en tiempo real para los streams
  socket.on('stream-message', (data: { eventId: string; message: string; username: string }) => {
    const { eventId, message, username } = data;
    
    // Validar que el usuario esté en el stream
    if (socket.rooms.has(`stream-${eventId}`)) {
      // Enviar mensaje a todos los usuarios en el stream
      io.to(`stream-${eventId}`).emit('new-message', {
        id: Date.now(),
        username,
        message,
        timestamp: new Date().toISOString()
      });
    }
  });

  // Actualización del estado del stream (para administradores)
  socket.on('stream-status-update', (data: { eventId: string; status: string; streamUrl?: string }) => {
    const { eventId, status, streamUrl } = data;
    
    // Notificar a todos los usuarios en el stream sobre el cambio de estado
    io.to(`stream-${eventId}`).emit('stream-status-changed', {
      eventId,
      status,
      streamUrl,
      timestamp: new Date().toISOString()
    });
    
    console.log(`🔄 Estado del stream ${eventId} cambió a: ${status}`);
  });

  // Desconexión
  socket.on('disconnect', () => {
    console.log(`👋 Usuario desconectado: ${socket.id}`);
    
    // Decrementar contadores de todos los streams donde estaba el usuario
    socket.rooms.forEach(room => {
      if (room.startsWith('stream-')) {
        const eventId = room.replace('stream-', '');
        const currentViewers = viewerCounts.get(eventId) || 0;
        if (currentViewers > 0) {
          viewerCounts.set(eventId, currentViewers - 1);
          io.to(room).emit('viewer-count', {
            eventId,
            viewers: viewerCounts.get(eventId)
          });
        }
      }
    });
  });
});

// Iniciar servidor
server.listen(PORT, () => {
  console.log(`🚀 Servidor iniciado en puerto ${PORT}`);
  console.log(`🌍 Modo: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📡 Socket.IO habilitado para tiempo real`);
});

// Manejo de errores no capturados
process.on('unhandledRejection', (err: Error) => {
  console.error('❌ Error no manejado:', err.message);
  server.close(() => {
    process.exit(1);
  });
});

process.on('uncaughtException', (err: Error) => {
  console.error('❌ Excepción no capturada:', err.message);
  process.exit(1);
});

export default app;
