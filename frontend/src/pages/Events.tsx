import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Paper,
  Tabs,
  Tab,
  InputAdornment,
} from '@mui/material';
import {
  Search,
  LiveTv,
  Schedule,
  People,
  CalendarToday,
  Filter,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { Event } from '../types';
import { eventService } from '../services/api';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`events-tabpanel-${index}`}
      aria-labelledby={`events-tab-${index}`}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
};

interface EventsProps {
  liveOnly?: boolean;
}

const Events: React.FC<EventsProps> = React.memo(({ liveOnly = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState(liveOnly ? 0 : 0); // Si es liveOnly, siempre empezar en la pestaña 0
  const [allEvents, setAllEvents] = useState<Event[]>([]);
  const [liveEvents, setLiveEvents] = useState<Event[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortBy, setSortBy] = useState('date');

  // Detectar cambios de ubicación para debugging (optimizado)
  useEffect(() => {
    console.log('🔄 Events component - Cambio de ubicación:', location.pathname);
    console.log('📍 Events component - liveOnly prop:', liveOnly);
    
    // Resetear el tab basado en liveOnly cuando cambie la ruta
    if (liveOnly) {
      setTab(0); // Solo mostrar eventos en vivo
    } else {
      setTab(0); // Empezar con la primera pestaña
    }
  }, [location.pathname, liveOnly]);

  useEffect(() => {
    loadEvents();
  }, []); // Solo cargar una vez al montar el componente

  const loadEvents = async () => {
    try {
      console.log('🔄 Iniciando carga de eventos...');
      setLoading(true);
      setError(null);
      
      const [eventsResponse, liveResponse] = await Promise.all([
        eventService.getEvents({ limit: 50 }),
        eventService.getLiveEvents(),
      ]);

      console.log('📊 Respuesta de eventos:', eventsResponse);
      console.log('🔴 Respuesta de eventos en vivo:', liveResponse);

      if (eventsResponse.success && eventsResponse.data) {
        console.log(`✅ Eventos cargados: ${eventsResponse.data.length}`);
        setAllEvents(eventsResponse.data);
      } else {
        console.log('❌ No se pudieron cargar los eventos:', eventsResponse);
      }

      if (liveResponse.success && liveResponse.data) {
        console.log(`🔴 Eventos en vivo cargados: ${liveResponse.data.events?.length || 0}`);
        setLiveEvents(liveResponse.data.events || []);
      } else {
        console.log('❌ No se pudieron cargar los eventos en vivo:', liveResponse);
      }
    } catch (err: any) {
      console.error('❌ Error al cargar eventos:', err);
      setError('Error al cargar los eventos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const filterEvents = () => {
      let filtered = [...allEvents];

      // Filtrar por búsqueda
      if (searchTerm) {
        filtered = filtered.filter(
          (event) =>
            event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            event.teams.home.toLowerCase().includes(searchTerm.toLowerCase()) ||
            event.teams.away.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      // Filtrar por categoría
      if (categoryFilter) {
        filtered = filtered.filter((event) => event.category === categoryFilter);
      }

      // Separar eventos en vivo y próximos
      const live = filtered.filter((event) => event.isLive);
      const upcoming = filtered.filter((event) => !event.isLive);

      // Ordenar
      const sortEvents = (events: Event[]) => {
        return events.sort((a, b) => {
          switch (sortBy) {
            case 'date':
              return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
            case 'popularity':
              return (b.viewers || 0) - (a.viewers || 0);
            case 'name':
              return a.title.localeCompare(b.title);
            default:
              return 0;
          }
        });
      };

      setLiveEvents(sortEvents(live));
      setUpcomingEvents(sortEvents(upcoming));
    };

    filterEvents();
  }, [allEvents, searchTerm, categoryFilter, sortBy]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTab(newValue);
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

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
    hover: { scale: 1.05, transition: { duration: 0.2 } },
  };

  const EventCard: React.FC<{ event: Event; index: number }> = ({ event, index }) => (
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
            {event.isLive && (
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
            )}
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
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              {event.teams.home} vs {event.teams.away}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <CalendarToday sx={{ fontSize: '1rem', mr: 0.5 }} />
              <Typography variant="body2" color="text.secondary">
                {formatDate(event.startDate)}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Chip
                label={event.category.toUpperCase()}
                size="small"
                sx={{
                  backgroundColor: getCategoryColor(event.category),
                  color: 'white',
                  fontWeight: 'bold',
                }}
              />
              {event.isLive && (
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<LiveTv />}
                  sx={{ borderRadius: 2 }}
                >
                  Ver Ahora
                </Button>
              )}
            </Box>
          </CardContent>
        </Card>
      </motion.div>
    </Grid>
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" sx={{ fontWeight: 'bold', mb: 2 }}>
          Eventos Deportivos
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Descubre y disfruta los mejores eventos deportivos en vivo
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 4 }}>
          {error}
        </Alert>
      )}

      {/* Filtros */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Filter sx={{ mr: 1 }} />
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            Filtros
          </Typography>
        </Box>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              fullWidth
              label="Buscar eventos"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <FormControl fullWidth>
              <InputLabel>Categoría</InputLabel>
              <Select
                value={categoryFilter}
                label="Categoría"
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <MenuItem value="">Todas</MenuItem>
                <MenuItem value="futbol">Fútbol</MenuItem>
                <MenuItem value="basquet">Básquet</MenuItem>
                <MenuItem value="tenis">Tenis</MenuItem>
                <MenuItem value="otro">Otro</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <FormControl fullWidth>
              <InputLabel>Ordenar por</InputLabel>
              <Select
                value={sortBy}
                label="Ordenar por"
                onChange={(e) => setSortBy(e.target.value)}
              >
                <MenuItem value="date">Fecha</MenuItem>
                <MenuItem value="popularity">Popularidad</MenuItem>
                <MenuItem value="name">Nombre</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Tabs - Solo mostrar si no es liveOnly */}
      {!liveOnly && (
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 4 }}>
          <Tabs value={tab} onChange={handleTabChange}>
            <Tab
              icon={<LiveTv />}
              label={`En Vivo (${liveEvents.length})`}
              iconPosition="start"
            />
            <Tab
              icon={<Schedule />}
              label={`Próximos (${upcomingEvents.length})`}
              iconPosition="start"
            />
          </Tabs>
        </Box>
      )}

      {/* Si es liveOnly, mostrar título específico */}
      {liveOnly && (
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h4"
            component="h1"
            sx={{
              fontWeight: 'bold',
              background: 'linear-gradient(45deg, #FF6B35, #FF8C66)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <LiveTv sx={{ color: '#FF6B35' }} />
            Eventos en Vivo ({liveEvents.length})
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Disfruta de las transmisiones deportivas en tiempo real
          </Typography>
        </Box>
      )}

      {/* Eventos en Vivo - Mostrar siempre si es liveOnly o en la pestaña 0 */}
      {(liveOnly || tab === 0) && (
        <>
          {liveEvents.length > 0 ? (
            <Grid container spacing={3}>
              {liveEvents.map((event, index) => (
                <EventCard key={event._id} event={event} index={index} />
              ))}
            </Grid>
          ) : (
            <Box
              sx={{
                textAlign: 'center',
                py: 8,
                background: 'rgba(255, 255, 255, 0.02)',
                borderRadius: 2,
              }}
            >
              <LiveTv sx={{ fontSize: '4rem', mb: 2, opacity: 0.5 }} />
              <Typography variant="h6" color="text.secondary">
                No hay eventos en vivo en este momento
              </Typography>
            </Box>
          )}
        </>
      )}

      {/* Próximos Eventos - Solo mostrar si NO es liveOnly y está en la pestaña 1 */}
      {!liveOnly && (
        <TabPanel value={tab} index={1}>
          {upcomingEvents.length > 0 ? (
            <Grid container spacing={3}>
              {upcomingEvents.map((event, index) => (
                <EventCard key={event._id} event={event} index={index} />
              ))}
            </Grid>
          ) : (
            <Box
              sx={{
                textAlign: 'center',
                py: 8,
                background: 'rgba(255, 255, 255, 0.02)',
                borderRadius: 2,
              }}
            >
              <Schedule sx={{ fontSize: '4rem', mb: 2, opacity: 0.5 }} />
              <Typography variant="h6" color="text.secondary">
                No hay eventos próximos programados
              </Typography>
            </Box>
          )}
        </TabPanel>
      )}
    </Container>
  );
});

export default Events;
