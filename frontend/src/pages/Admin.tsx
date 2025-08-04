import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Switch
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  People,
  Event,
  PlayCircle,
  Analytics
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';

interface AdminStats {
  totalUsers: number;
  totalEvents: number;
  liveEvents: number;
  todayRegistrations: number;
}

interface AdminEvent {
  _id: string;
  title: string;
  category: string;
  status: 'upcoming' | 'live' | 'completed';
  viewers: number;
  startDate: string;
  isLive: boolean;
}

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: string;
  isActive: boolean;
}

const Admin: React.FC = () => {
  const { user } = useAuth();
  console.log('🔍 Usuario en Admin:', user);
  console.log('🔍 Rol del usuario:', user?.role);
  
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalEvents: 0,
    liveEvents: 0,
    todayRegistrations: 0
  });
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [activeTab, setActiveTab] = useState(0);
  const [openEventDialog, setOpenEventDialog] = useState(false);

  useEffect(() => {
    if (user && user.role === 'admin') {
      loadAdminData();
    }
  }, [user]);

  const loadAdminData = async () => {
    try {
      // Simular carga de datos de admin
      // En una implementación real, estas serían llamadas a la API
      setStats({
        totalUsers: 142,
        totalEvents: 25,
        liveEvents: 3,
        todayRegistrations: 8
      });

      setEvents([
        {
          _id: '1',
          title: 'Real Madrid vs Barcelona',
          category: 'futbol',
          status: 'live',
          viewers: 15420,
          startDate: new Date().toISOString(),
          isLive: true
        },
        {
          _id: '2',
          title: 'Lakers vs Warriors',
          category: 'basquet',
          status: 'upcoming',
          viewers: 0,
          startDate: new Date(Date.now() + 3600000).toISOString(),
          isLive: false
        }
      ]);

      setUsers([
        {
          _id: '1',
          name: 'Juan Pérez',
          email: 'juan@deportes.com',
          role: 'user',
          createdAt: new Date().toISOString(),
          isActive: true
        },
        {
          _id: '2',
          name: 'Administrador',
          email: 'admin@deportes.com',
          role: 'admin',
          createdAt: new Date().toISOString(),
          isActive: true
        }
      ]);
    } catch (error) {
      toast.error('Error al cargar datos del panel');
    }
  };

  // Verificar que el usuario sea admin
  if (!user || user.role !== 'admin') {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" color="error" align="center">
          Acceso Denegado
        </Typography>
        <Typography variant="body1" align="center" sx={{ mt: 2 }}>
          No tienes permisos para acceder a esta página.
        </Typography>
      </Container>
    );
  }

  const handleEventToggleLive = (eventId: string) => {
    setEvents(prev => prev.map(event => 
      event._id === eventId 
        ? { ...event, isLive: !event.isLive, status: !event.isLive ? 'live' : 'upcoming' }
        : event
    ));
    toast.success('Estado del evento actualizado');
  };

  const handleUserToggleActive = (userId: string) => {
    setUsers(prev => prev.map(user => 
      user._id === userId 
        ? { ...user, isActive: !user.isActive }
        : user
    ));
    toast.success('Estado del usuario actualizado');
  };

  const StatCard: React.FC<{ title: string; value: number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card sx={{ height: '100%', background: `linear-gradient(135deg, ${color}20, ${color}10)` }}>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography color="textSecondary" gutterBottom variant="h6">
                {title}
              </Typography>
              <Typography variant="h4" component="h2" sx={{ color }}>
                {value.toLocaleString()}
              </Typography>
            </Box>
            <Box sx={{ color }}>
              {icon}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
          <Typography variant="h4" component="h1">
            Panel de Administración
          </Typography>
          <Typography variant="subtitle1" color="textSecondary">
            Bienvenido/a, {user.name}
          </Typography>
        </Box>
      </motion.div>

      {/* Estadísticas */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Total Usuarios"
            value={stats.totalUsers}
            icon={<People sx={{ fontSize: 40 }} />}
            color="#2196f3"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Total Eventos"
            value={stats.totalEvents}
            icon={<Event sx={{ fontSize: 40 }} />}
            color="#4caf50"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="En Vivo"
            value={stats.liveEvents}
            icon={<PlayCircle sx={{ fontSize: 40 }} />}
            color="#f44336"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Registros Hoy"
            value={stats.todayRegistrations}
            icon={<Analytics sx={{ fontSize: 40 }} />}
            color="#ff9800"
          />
        </Grid>
      </Grid>

      {/* Pestañas de contenido */}
      <Paper sx={{ p: 3 }}>
        <Box display="flex" gap={2} mb={3}>
          <Button
            variant={activeTab === 0 ? "contained" : "outlined"}
            onClick={() => setActiveTab(0)}
            startIcon={<Event />}
          >
            Gestionar Eventos
          </Button>
          <Button
            variant={activeTab === 1 ? "contained" : "outlined"}
            onClick={() => setActiveTab(1)}
            startIcon={<People />}
          >
            Gestionar Usuarios
          </Button>
        </Box>

        {/* Gestión de Eventos */}
        {activeTab === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">Eventos</Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setOpenEventDialog(true)}
              >
                Nuevo Evento
              </Button>
            </Box>
            
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Título</TableCell>
                    <TableCell>Categoría</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell>Espectadores</TableCell>
                    <TableCell>En Vivo</TableCell>
                    <TableCell>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {events.map((event) => (
                    <TableRow key={event._id}>
                      <TableCell>{event.title}</TableCell>
                      <TableCell>
                        <Chip label={event.category} size="small" />
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={event.status} 
                          color={event.status === 'live' ? 'error' : event.status === 'upcoming' ? 'warning' : 'success'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{event.viewers.toLocaleString()}</TableCell>
                      <TableCell>
                        <Switch
                          checked={event.isLive}
                          onChange={() => handleEventToggleLive(event._id)}
                          color="error"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => toast.info('Función de edición disponible próximamente')}>
                          <Edit />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => toast.info('Función de eliminación disponible próximamente')}>
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </motion.div>
        )}

        {/* Gestión de Usuarios */}
        {activeTab === 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Typography variant="h6" mb={2}>Usuarios</Typography>
            
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Nombre</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Rol</TableCell>
                    <TableCell>Fecha Registro</TableCell>
                    <TableCell>Activo</TableCell>
                    <TableCell>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user._id}>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Chip 
                          label={user.role} 
                          color={user.role === 'admin' ? 'primary' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(user.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={user.isActive}
                          onChange={() => handleUserToggleActive(user._id)}
                          color="primary"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => toast.info('Función de edición disponible próximamente')}>
                          <Edit />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => toast.info('Función de eliminación disponible próximamente')}>
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </motion.div>
        )}
      </Paper>

      {/* Dialog para crear/editar evento */}
      <Dialog 
        open={openEventDialog} 
        onClose={() => setOpenEventDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Nuevo Evento</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Título del Evento"
            fullWidth
            variant="outlined"
            sx={{ mb: 2 }}
          />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Categoría</InputLabel>
            <Select label="Categoría">
              <MenuItem value="futbol">Fútbol</MenuItem>
              <MenuItem value="basquet">Básquet</MenuItem>
              <MenuItem value="tenis">Tenis</MenuItem>
              <MenuItem value="voley">Vóley</MenuItem>
            </Select>
          </FormControl>
          <TextField
            margin="dense"
            label="Descripción"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Fecha y Hora"
            type="datetime-local"
            fullWidth
            variant="outlined"
            InputLabelProps={{
              shrink: true,
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEventDialog(false)}>Cancelar</Button>
          <Button variant="contained" onClick={() => {
            setOpenEventDialog(false);
            toast.success('Evento creado exitosamente');
          }}>
            Crear
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Admin;
