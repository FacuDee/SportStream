import { Router } from 'express';
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getLiveEvents,
  startStream,
  stopStream
} from '../controllers/eventController';
import { authenticate, authorize } from '../middleware/auth';
import {
  validateCreateEvent,
  validateUpdateEvent,
  validateStreamUrl
} from '../middleware/validation';

const router = Router();

// @route   GET /api/events
// @desc    Obtener todos los eventos con paginación y filtros
// @access  Public
router.get('/', getEvents);

// @route   GET /api/events/live
// @desc    Obtener eventos en vivo
// @access  Public
router.get('/live', getLiveEvents);

// @route   GET /api/events/:id
// @desc    Obtener evento por ID
// @access  Public
router.get('/:id', getEventById);

// @route   POST /api/events
// @desc    Crear nuevo evento
// @access  Private (Admin)
router.post(
  '/',
  authenticate,
  authorize('admin'),
  validateCreateEvent,
  createEvent
);

// @route   PUT /api/events/:id
// @desc    Actualizar evento
// @access  Private (Admin o creador)
router.put(
  '/:id',
  authenticate,
  validateUpdateEvent,
  updateEvent
);

// @route   DELETE /api/events/:id
// @desc    Eliminar evento
// @access  Private (Admin o creador)
router.delete(
  '/:id',
  authenticate,
  deleteEvent
);

// @route   POST /api/events/:id/start-stream
// @desc    Iniciar transmisión en vivo
// @access  Private (Admin o creador)
router.post(
  '/:id/start-stream',
  authenticate,
  validateStreamUrl,
  startStream
);

// @route   POST /api/events/:id/stop-stream
// @desc    Finalizar transmisión en vivo
// @access  Private (Admin o creador)
router.post(
  '/:id/stop-stream',
  authenticate,
  stopStream
);

export default router;
