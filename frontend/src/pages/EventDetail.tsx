import React, { useEffect, useState, useRef } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  TextField,
  Avatar,
  Divider,
  IconButton,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  PlayArrow,
  Pause,
  VolumeUp,
  VolumeOff,
  Fullscreen,
  People,
  Send,
  LiveTv,
  Schedule,
  LocationOn,
  SportsSoccer,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Event, ChatMessage } from '../types';
import { eventService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { io, Socket } from 'socket.io-client';

const EventDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Logs para debugging y cleanup en cambio de ruta
  useEffect(() => {
    console.log('🎬 EventDetail montado para evento ID:', id, 'en ruta:', location.pathname);
    
    // Si cambia la ruta y ya no estamos en /event/*, limpiar todo
    if (!location.pathname.startsWith('/event/')) {
      console.log('🔄 Cambio de ruta detectado, limpiando componente...');
      setEvent(null);
      setLoading(true);
      setError(null);
    }
    
    return () => {
      console.log('🔚 EventDetail desmontándose para evento ID:', id);
    };
  }, [id, location.pathname]);
  
  // Video player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadEvent = async () => {
      try {
        setLoading(true);
        const response = await eventService.getEventById(id!);
        
        if (response.success && response.data) {
          setEvent(response.data.event);
        } else {
          setError('Evento no encontrado');
        }
      } catch (err: any) {
        setError('Error al cargar el evento');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadEvent();
    }
  }, [id]);

  useEffect(() => {
    let socketConnection: Socket | null = null;

    const connectSocket = () => {
      const socketUrl = process.env.REACT_APP_API_URL || 'http://localhost:3002';
      socketConnection = io(socketUrl);
      
      socketConnection.on('connect', () => {
        console.log('Conectado al chat en:', socketUrl);
        socketConnection?.emit('join-event', id);
      });

      socketConnection.on('new-message', (message: ChatMessage) => {
        setMessages((prev) => [...prev, message]);
      });

      socketConnection.on('event-update', (updatedEvent: Event) => {
        setEvent(updatedEvent);
      });

      setSocket(socketConnection);
    };

    if (event && event.isLive && id) {
      connectSocket();
    }

    // Cleanup function
    return () => {
      if (socketConnection) {
        console.log('🔌 Desconectando socket al desmontarse...');
        socketConnection.disconnect();
        socketConnection = null;
      }
      setSocket(null);
    };
  }, [event, id]); // Dependencias necesarias para socket

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleFullscreen = () => {
    if (videoRef.current) {
      videoRef.current.requestFullscreen();
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Debes iniciar sesión para enviar mensajes');
      return;
    }
    
    if (!newMessage.trim()) return;
    
    if (socket) {
      const message: Omit<ChatMessage, '_id' | 'timestamp'> = {
        user: {
          _id: user.id,
          name: user.name,
        },
        message: newMessage.trim(),
        eventId: id!,
      };
      
      socket.emit('send-message', message);
      setNewMessage('');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      futbol: '#4CAF50',
      basquet: '#FF9800',
      tenis: '#9C27B0',
      otro: '#607D8B',
    };
    return colors[category as keyof typeof colors] || colors.otro;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (error || !event) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 4 }}>
          {error || 'Evento no encontrado'}
        </Alert>
        <Button variant="contained" onClick={() => navigate('/events')}>
          Volver a Eventos
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Grid container spacing={4}>
        {/* Video Player y Detalles */}
        <Grid size={{ xs: 12, lg: 8 }}>
          {/* Video Player */}
          {event.isLive && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Card sx={{ mb: 4, borderRadius: 3, overflow: 'hidden' }}>
                <Box sx={{ position: 'relative', paddingTop: '56.25%' }}>
                  <video
                    ref={videoRef}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                    poster="/api/placeholder/800/450"
                  >
                    <source src={event.streamUrl} type="video/mp4" />
                    Tu navegador no soporta el elemento de video.
                  </video>
                  
                  {/* Controles de video */}
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
                      p: 2,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <IconButton
                      onClick={handlePlayPause}
                      sx={{ color: 'white' }}
                    >
                      {isPlaying ? <Pause /> : <PlayArrow />}
                    </IconButton>
                    <IconButton
                      onClick={handleMute}
                      sx={{ color: 'white' }}
                    >
                      {isMuted ? <VolumeOff /> : <VolumeUp />}
                    </IconButton>
                    <Box sx={{ flexGrow: 1 }} />
                    <Chip
                      label="EN VIVO"
                      color="error"
                      size="small"
                      sx={{ fontWeight: 'bold' }}
                    />
                    <IconButton
                      onClick={handleFullscreen}
                      sx={{ color: 'white' }}
                    >
                      <Fullscreen />
                    </IconButton>
                  </Box>
                </Box>
              </Card>
            </motion.div>
          )}

          {/* Información del Evento */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card sx={{ borderRadius: 3 }}>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  {event.isLive && (
                    <Chip
                      label="EN VIVO"
                      color="error"
                      size="small"
                      sx={{ mr: 2, fontWeight: 'bold' }}
                    />
                  )}
                  <Chip
                    label={event.category.toUpperCase()}
                    sx={{
                      backgroundColor: getCategoryColor(event.category),
                      color: 'white',
                      fontWeight: 'bold',
                    }}
                  />
                </Box>

                <Typography variant="h3" component="h1" sx={{ fontWeight: 'bold', mb: 2 }}>
                  {event.title}
                </Typography>

                <Typography variant="h5" color="text.secondary" sx={{ mb: 4 }}>
                  {event.teams.home} vs {event.teams.away}
                </Typography>

                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      {event.isLive ? <LiveTv sx={{ mr: 1 }} /> : <Schedule sx={{ mr: 1 }} />}
                      <Typography variant="body1">
                        {event.isLive ? 'Transmitiendo ahora' : formatDate(event.startDate)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <People sx={{ mr: 1 }} />
                      <Typography variant="body1">
                        {event.viewers || 0} espectadores
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <LocationOn sx={{ mr: 1 }} />
                      <Typography variant="body1">
                        Estadio principal
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <SportsSoccer sx={{ mr: 1 }} />
                      <Typography variant="body1">
                        Categoría: {event.category}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                {event.description && (
                  <>
                    <Divider sx={{ my: 3 }} />
                    <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                      Descripción
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      {event.description}
                    </Typography>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        {/* Chat en Vivo */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Card sx={{ height: '70vh', display: 'flex', flexDirection: 'column', borderRadius: 3 }}>
              <CardContent sx={{ p: 3, borderBottom: 1, borderColor: 'divider' }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  💬 Chat en Vivo
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {messages.length} mensajes
                </Typography>
              </CardContent>

              {/* Mensajes */}
              <Box
                sx={{
                  flexGrow: 1,
                  overflowY: 'auto',
                  p: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                }}
              >
                {messages.map((message, index) => (
                  <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                    <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem' }}>
                      {message.user.name.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        {message.user.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {message.message}
                      </Typography>
                    </Box>
                  </Box>
                ))}
                <div ref={messagesEndRef} />
              </Box>

              {/* Enviar Mensaje */}
              <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                {user ? (
                  <form onSubmit={handleSendMessage}>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Escribe un mensaje..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                      />
                      <IconButton
                        type="submit"
                        color="primary"
                        disabled={!newMessage.trim()}
                      >
                        <Send />
                      </IconButton>
                    </Box>
                  </form>
                ) : (
                  <Alert severity="info" sx={{ borderRadius: 2 }}>
                    <Button
                      variant="text"
                      onClick={() => navigate('/auth')}
                      sx={{ p: 0, textDecoration: 'underline' }}
                    >
                      Inicia sesión
                    </Button>
                    {' '}para participar en el chat
                  </Alert>
                )}
              </Box>
            </Card>
          </motion.div>
        </Grid>
      </Grid>
    </Container>
  );
};

export default EventDetail;
