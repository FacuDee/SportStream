import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Box,
  useTheme,
  useMediaQuery,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Home,
  LiveTv,
  Sports,
  Person,
  Logout,
  AdminPanelSettings,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleUserMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = () => {
    logout();
    handleUserMenuClose();
    navigate('/');
  };

  // Función de navegación optimizada para evitar doble renderizado
  const handleNavigation = (path: string) => {
    console.log(`🔄 Navegando a: ${path} desde: ${location.pathname}`);
    
    if (location.pathname === path) {
      console.log('⚠️ Ya estamos en la misma ruta, ignorando navegación...');
      return;
    }
    
    navigate(path);
  };

  const navigationItems = [
    { text: 'Inicio', icon: <Home />, path: '/' },
    { text: 'En Vivo', icon: <LiveTv />, path: '/live' },
    { text: 'Eventos', icon: <Sports />, path: '/events' },
  ];

  const isActivePath = (path: string) => {
    return location.pathname === path;
  };

  const renderNavItems = () => (
    <>
      {navigationItems.map((item) => (
        <Button
          key={item.text}
          color="inherit"
          onClick={() => handleNavigation(item.path)}
          startIcon={item.icon}
          sx={{
            mx: 1,
            borderRadius: 2,
            backgroundColor: isActivePath(item.path) ? 'rgba(255, 107, 53, 0.2)' : 'transparent',
            '&:hover': {
              backgroundColor: 'rgba(255, 107, 53, 0.1)',
            },
          }}
        >
          {item.text}
        </Button>
      ))}
    </>
  );

  return (
    <>
      <AppBar position="sticky" elevation={0}>
        <Toolbar>
          {isMobile && (
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Typography
              variant="h6"
              component="div"
              onClick={() => handleNavigation('/')}
              sx={{
                flexGrow: isMobile ? 1 : 0,
                fontWeight: 'bold',
                cursor: 'pointer',
                background: 'linear-gradient(45deg, #FF6B35, #FF8C66)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontSize: '1.5rem',
              }}
            >
              🏆 SportStream
            </Typography>
          </motion.div>

          {!isMobile && (
            <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center' }}>
              {renderNavItems()}
            </Box>
          )}

          <Box sx={{ flexGrow: isMobile ? 0 : 1 }} />

          {isAuthenticated ? (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {!isMobile && (
                <Typography variant="body2" sx={{ mr: 2, color: 'text.secondary' }}>
                  Hola, {user?.name}
                </Typography>
              )}
              <IconButton onClick={handleUserMenuOpen} size="small">
                <Avatar
                  src={user?.avatar}
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: 'primary.main',
                    fontSize: '0.9rem',
                  }}
                >
                  {user?.name?.charAt(0).toUpperCase()}
                </Avatar>
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleUserMenuClose}
                onClick={handleUserMenuClose}
              >
                <MenuItem onClick={() => handleNavigation('/profile')}>
                  <Person fontSize="small" sx={{ mr: 1 }} />
                  Perfil
                </MenuItem>
                {user?.role === 'admin' && (
                  <MenuItem onClick={() => handleNavigation('/admin')}>
                    <AdminPanelSettings fontSize="small" sx={{ mr: 1 }} />
                    Administrar
                  </MenuItem>
                )}
                <Divider />
                <MenuItem onClick={handleLogout}>
                  <Logout fontSize="small" sx={{ mr: 1 }} />
                  Cerrar Sesión
                </MenuItem>
              </Menu>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                color="inherit"
                onClick={() => handleNavigation('/auth')}
                sx={{ borderRadius: 2 }}
              >
                Iniciar Sesión
              </Button>
              <Button
                variant="contained"
                onClick={() => handleNavigation('/auth')}
                sx={{ borderRadius: 2 }}
              >
                Registrarse
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {isMobile && (
        <Drawer
          variant="temporary"
          anchor="left"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          sx={{ '& .MuiDrawer-paper': { width: 280 } }}
        >
          <Box sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
              🏆 SportStream
            </Typography>
          </Box>
          <Divider />
          <List>
            {navigationItems.map((item) => (
              <ListItem
                key={item.text}
                onClick={() => {
                  handleNavigation(item.path);
                  handleDrawerToggle();
                }}
                sx={{ cursor: 'pointer' }}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItem>
            ))}
          </List>
        </Drawer>
      )}
    </>
  );
};

export default Navbar;
