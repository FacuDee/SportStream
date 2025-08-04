import { Response } from 'express';
import { validationResult } from 'express-validator';
import Event from '../models/Event';
import { AuthRequest, ApiResponse, PaginatedResponse } from '../types';
import { asyncHandler } from '../middleware/errorHandler';

// @desc    Obtener todos los eventos
// @route   GET /api/events
// @access  Public
export const getEvents = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const category = req.query.category as string;
  const isLive = req.query.isLive as string;
  
  // Construir filtros
  const filters: any = {};
  if (category) filters.category = category;
  if (isLive !== undefined) filters.isLive = isLive === 'true';
  
  // Calcular paginación
  const skip = (page - 1) * limit;
  
  // Obtener eventos con paginación
  const events = await Event.find(filters)
    .populate('createdBy', 'name email')
    .sort({ startDate: 1 })
    .skip(skip)
    .limit(limit);
  
  const total = await Event.countDocuments(filters);
  const pages = Math.ceil(total / limit);
  
  const response: PaginatedResponse<any> = {
    success: true,
    message: 'Eventos obtenidos exitosamente',
    data: events,
    pagination: {
      page,
      limit,
      total,
      pages
    }
  };
  
  res.status(200).json(response);
});

// @desc    Obtener evento por ID
// @route   GET /api/events/:id
// @access  Public
export const getEventById = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const event = await Event.findById(req.params.id).populate('createdBy', 'name email');
  
  if (!event) {
    res.status(404).json({
      success: false,
      message: 'Evento no encontrado'
    });
    return;
  }
  
  const response: ApiResponse = {
    success: true,
    message: 'Evento obtenido exitosamente',
    data: { event }
  };
  
  res.status(200).json(response);
});

// @desc    Crear nuevo evento
// @route   POST /api/events
// @access  Private (Admin)
export const createEvent = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: 'Datos de entrada inválidos',
      errors: errors.array()
    });
    return;
  }
  
  const eventData = {
    ...req.body,
    createdBy: req.user?.id
  };
  
  const event = await Event.create(eventData);
  await event.populate('createdBy', 'name email');
  
  const response: ApiResponse = {
    success: true,
    message: 'Evento creado exitosamente',
    data: { event }
  };
  
  res.status(201).json(response);
});

// @desc    Actualizar evento
// @route   PUT /api/events/:id
// @access  Private (Admin o creador)
export const updateEvent = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: 'Datos de entrada inválidos',
      errors: errors.array()
    });
    return;
  }
  
  const event = await Event.findById(req.params.id);
  
  if (!event) {
    res.status(404).json({
      success: false,
      message: 'Evento no encontrado'
    });
    return;
  }
  
  // Verificar permisos
  if (req.user?.role !== 'admin' && event.createdBy.toString() !== req.user?.id) {
    res.status(403).json({
      success: false,
      message: 'No tienes permisos para actualizar este evento'
    });
    return;
  }
  
  const updatedEvent = await Event.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  ).populate('createdBy', 'name email');
  
  const response: ApiResponse = {
    success: true,
    message: 'Evento actualizado exitosamente',
    data: { event: updatedEvent }
  };
  
  res.status(200).json(response);
});

// @desc    Eliminar evento
// @route   DELETE /api/events/:id
// @access  Private (Admin o creador)
export const deleteEvent = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const event = await Event.findById(req.params.id);
  
  if (!event) {
    res.status(404).json({
      success: false,
      message: 'Evento no encontrado'
    });
    return;
  }
  
  // Verificar permisos
  if (req.user?.role !== 'admin' && event.createdBy.toString() !== req.user?.id) {
    res.status(403).json({
      success: false,
      message: 'No tienes permisos para eliminar este evento'
    });
    return;
  }
  
  await Event.findByIdAndDelete(req.params.id);
  
  const response: ApiResponse = {
    success: true,
    message: 'Evento eliminado exitosamente'
  };
  
  res.status(200).json(response);
});

// @desc    Obtener eventos en vivo
// @route   GET /api/events/live
// @access  Public
export const getLiveEvents = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const events = await Event.find({ isLive: true })
    .populate('createdBy', 'name email')
    .sort({ viewers: -1 });
  
  const response: ApiResponse = {
    success: true,
    message: 'Eventos en vivo obtenidos exitosamente',
    data: { events }
  };
  
  res.status(200).json(response);
});

// @desc    Iniciar transmisión en vivo
// @route   POST /api/events/:id/start-stream
// @access  Private (Admin o creador)
export const startStream = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const event = await Event.findById(req.params.id);
  
  if (!event) {
    res.status(404).json({
      success: false,
      message: 'Evento no encontrado'
    });
    return;
  }
  
  // Verificar permisos
  if (req.user?.role !== 'admin' && event.createdBy.toString() !== req.user?.id) {
    res.status(403).json({
      success: false,
      message: 'No tienes permisos para iniciar este stream'
    });
    return;
  }
  
  const { streamUrl } = req.body;
  
  event.isLive = true;
  event.streamUrl = streamUrl;
  await event.save();
  
  const response: ApiResponse = {
    success: true,
    message: 'Transmisión iniciada exitosamente',
    data: { event }
  };
  
  res.status(200).json(response);
});

// @desc    Finalizar transmisión en vivo
// @route   POST /api/events/:id/stop-stream
// @access  Private (Admin o creador)
export const stopStream = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const event = await Event.findById(req.params.id);
  
  if (!event) {
    res.status(404).json({
      success: false,
      message: 'Evento no encontrado'
    });
    return;
  }
  
  // Verificar permisos
  if (req.user?.role !== 'admin' && event.createdBy.toString() !== req.user?.id) {
    res.status(403).json({
      success: false,
      message: 'No tienes permisos para finalizar este stream'
    });
    return;
  }
  
  event.isLive = false;
  event.maxViewers = Math.max(event.maxViewers || 0, event.viewers || 0);
  event.viewers = 0;
  await event.save();
  
  const response: ApiResponse = {
    success: true,
    message: 'Transmisión finalizada exitosamente',
    data: { event }
  };
  
  res.status(200).json(response);
});
