import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  People,
  Schedule,
  LiveTv,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Event } from '../types';
import { eventService } from '../services/api';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [liveEvents, setLiveEvents] = useState<Event[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const [liveResponse, upcomingResponse] = await Promise.all([
        eventService.getLiveEvents(),
        eventService.getEvents({ limit: 6 }),
      ]);

      if (liveResponse.success && liveResponse.data) {
        setLiveEvents(liveResponse.data.events || []);
      }

      if (upcomingResponse.success && upcomingResponse.data) {
        setUpcomingEvents(upcomingResponse.data.filter(event => !event.isLive));
      }
    } catch (err: any) {
      setError('Error al cargar los eventos');
      toast.error('Error al cargar los eventos');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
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

  const heroVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8 } },
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
    hover: { scale: 1.05, transition: { duration: 0.2 } },
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #0F1419 0%, #1A1F2E 100%)',
          py: { xs: 6, md: 10 },
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Container maxWidth="lg">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={heroVariants}
          >
            <Grid container spacing={4} alignItems="center">
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography
                  variant="h2"
                  component="h1"
                  sx={{
                    fontWeight: 'bold',
                    mb: 2,
                    background: 'linear-gradient(45deg, #FF6B35, #FF8C66)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  Vive el Deporte en Vivo
                </Typography>
                <Typography
                  variant="h5"
                  color="text.secondary"
                  sx={{ mb: 4, lineHeight: 1.6 }}
                >
                  La mejor plataforma para disfrutar transmisiones deportivas en tiempo real.
                  Fútbol, básquet, tenis y mucho más.
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<LiveTv />}
                    onClick={() => navigate('/live')}
                    sx={{ borderRadius: 3, px: 4, py: 1.5 }}
                  >
                    Ver Eventos en Vivo
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => navigate('/events')}
                    sx={{ borderRadius: 3, px: 4, py: 1.5 }}
                  >
                    Explorar Eventos
                  </Button>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    position: 'relative',
                  }}
                >
                  <motion.div
                    animate={{
                      scale: [1, 1.1, 1],
                      rotate: [0, 5, -5, 0],
                    }}
                    transition={{
                      duration: 6,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <Box
                      sx={{
                        fontSize: '12rem',
                        opacity: 0.8,
                        filter: 'drop-shadow(0 0 20px rgba(255, 107, 53, 0.3))',
                      }}
                    >
                      🏆
                    </Box>
                  </motion.div>
                </Box>
              </Grid>
            </Grid>
          </motion.div>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 6 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 4 }}>
            {error}
          </Alert>
        )}

        {/* Eventos en Vivo */}
        {liveEvents.length > 0 && (
          <Box sx={{ mb: 6 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <LiveTv sx={{ color: 'primary.main', mr: 1, fontSize: '2rem' }} />
              <Typography variant="h4" component="h2" sx={{ fontWeight: 'bold' }}>
                🔴 En Vivo Ahora
              </Typography>
            </Box>
            <Grid container spacing={3}>
              {liveEvents.map((event, index) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={event._id}>
                  <motion.div
                    initial="hidden"
                    animate="visible"
                    whileHover="hover"
                    variants={cardVariants}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card
                      sx={{
                        height: '100%',
                        cursor: 'pointer',
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                      onClick={() => navigate(`/event/${event._id}`)}
                    >
                      <Box sx={{ position: 'relative' }}>
                        <CardMedia
                          component="img"
                          image={event.imageUrl || `https://images.unsplash.com/photo-1461896836934-ffe607ba8211?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80`}
                          alt={event.title}
                          sx={{
                            height: 180,
                            objectFit: 'cover',
                            transition: 'transform 0.3s ease-in-out',
                            '&:hover': {
                              transform: 'scale(1.05)',
                            },
                          }}
                        />
                        <Chip
                          label="EN VIVO"
                          color="error"
                          size="small"
                          sx={{
                            position: 'absolute',
                            top: 12,
                            left: 12,
                            fontWeight: 'bold',
                          }}
                        />
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 12,
                            right: 12,
                            display: 'flex',
                            alignItems: 'center',
                            background: 'rgba(0, 0, 0, 0.7)',
                            borderRadius: 1,
                            px: 1,
                            py: 0.5,
                          }}
                        >
                          <People sx={{ fontSize: '1rem', mr: 0.5 }} />
                          <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                            {event.viewers || 0}
                          </Typography>
                        </Box>
                      </Box>
                      <CardContent>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                          {event.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {event.teams.home} vs {event.teams.away}
                        </Typography>
                        <Chip
                          label={event.category.toUpperCase()}
                          size="small"
                          sx={{
                            backgroundColor: getCategoryColor(event.category),
                            color: 'white',
                            fontWeight: 'bold',
                          }}
                        />
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Próximos Eventos */}
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <Schedule sx={{ color: 'primary.main', mr: 1, fontSize: '2rem' }} />
            <Typography variant="h4" component="h2" sx={{ fontWeight: 'bold' }}>
              Próximos Eventos
            </Typography>
          </Box>
          {upcomingEvents.length > 0 ? (
            <Grid container spacing={3}>
              {upcomingEvents.map((event, index) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={event._id}>
                  <motion.div
                    initial="hidden"
                    animate="visible"
                    whileHover="hover"
                    variants={cardVariants}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card
                      sx={{
                        height: '100%',
                        cursor: 'pointer',
                      }}
                      onClick={() => navigate(`/event/${event._id}`)}
                    >
                      <CardMedia
                        component="img"
                        image={event.imageUrl || `https://images.unsplash.com/photo-1461896836934-ffe607ba8211?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80`}
                        alt={event.title}
                        sx={{
                          height: 180,
                          objectFit: 'cover',
                          transition: 'transform 0.3s ease-in-out',
                          '&:hover': {
                            transform: 'scale(1.05)',
                          },
                        }}
                      />
                      <CardContent>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                          {event.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {event.teams.home} vs {event.teams.away}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          📅 {formatDate(event.startDate)}
                        </Typography>
                        <Chip
                          label={event.category.toUpperCase()}
                          size="small"
                          sx={{
                            backgroundColor: getCategoryColor(event.category),
                            color: 'white',
                            fontWeight: 'bold',
                          }}
                        />
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Box
              sx={{
                textAlign: 'center',
                py: 6,
                background: 'rgba(255, 255, 255, 0.02)',
                borderRadius: 2,
              }}
            >
              <Typography variant="h6" color="text.secondary">
                No hay eventos programados próximamente
              </Typography>
            </Box>
          )}
        </Box>
      </Container>
    </Box>
  );
};

export default Home;
