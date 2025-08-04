const express = require('express');
const path = require('path');
const app = express();
const port = 3001;

// Configurar middleware para logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Servir archivos estáticos desde el directorio build
app.use(express.static(path.join(__dirname, 'build'), {
  maxAge: 0, // Desactivar caché para debugging
  etag: false,
  lastModified: false
}));

// Middleware para evitar caché en rutas de React Router
app.use((req, res, next) => {
  if (req.url.startsWith('/static/')) {
    // Para archivos estáticos, permitir caché
    next();
  } else {
    // Para rutas de React Router, desactivar caché
    res.set({
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    });
    next();
  }
});

// Para todas las rutas (SPA routing), devolver index.html
app.get('*', (req, res) => {
  // Solo servir index.html para rutas que no son archivos estáticos
  if (req.url.startsWith('/static/') || req.url.startsWith('/api/') || 
      req.url.includes('.js') || req.url.includes('.css') || 
      req.url.includes('.png') || req.url.includes('.ico')) {
    console.log(`Archivo estático no encontrado: ${req.url}`);
    return res.status(404).send('Archivo no encontrado');
  }
  
  console.log(`🔄 Sirviendo index.html para ruta de React Router: ${req.url}`);
  res.sendFile(path.join(__dirname, 'build', 'index.html'), (err) => {
    if (err) {
      console.error('❌ Error al servir index.html:', err);
      res.status(500).send('Error interno del servidor');
    } else {
      console.log(`✅ index.html servido correctamente para: ${req.url}`);
    }
  });
});

app.listen(port, () => {
  console.log(`🚀 Frontend sirviendo en http://localhost:${port}`);
  console.log(`📁 Directorio: ${path.join(__dirname, 'build')}`);
  console.log(`🔄 SPA routing habilitado para React Router`);
});
