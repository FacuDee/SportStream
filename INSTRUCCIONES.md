# 🏆 Plataforma de Transmisión Deportiva - Guía de Inicio

## 📋 Requisitos Previos

Antes de ejecutar la aplicación, asegúrate de tener instalado:
- **Node.js** (versión 16 o superior)
- **MongoDB** (versión 4.4 o superior)
- **npm** (viene incluido con Node.js)

## 🚀 Pasos para Ejecutar la Aplicación

### 1. 📂 Navegar al Directorio del Proyecto
```powershell
cd C:\Users\Usuario\Desktop\transmision-deportiva
```

### 2. 🗄️ Iniciar MongoDB
En una nueva terminal (PowerShell):
```powershell
mongod
```
> ⚠️ **Importante**: Deja esta terminal abierta mientras uses la aplicación.

### 3. 🔧 Compilar el Backend
En el directorio principal del proyecto:
```powershell
npm run build
```

### 4. 🌱 Inicializar la Base de Datos (Solo la primera vez o cuando quieras datos frescos)
```powershell
npm run seed
```
> 📝 **Nota**: Este comando creará usuarios de prueba y eventos con imágenes.

### 5. 🖥️ Iniciar el Servidor Backend
```powershell
npm start
```
> 🔗 El backend correrá en: **http://localhost:3002**
> ⚠️ **Importante**: Deja esta terminal abierta.

### 6. 💻 Compilar el Frontend
En una **nueva terminal**, navega al directorio frontend:
```powershell
cd C:\Users\Usuario\Desktop\transmision-deportiva\frontend
npm run build
```

### 7. 🌐 Iniciar el Servidor Frontend
```powershell
serve -s build -l 3001
```
> 🔗 El frontend estará disponible en: **http://localhost:3001**

## 👤 Credenciales de Acceso

### Administrador
- **Email**: `admin@deportes.com`
- **Password**: `admin123`
- **Acceso**: Panel de administración completo

### Usuario Normal
- **Email**: `juan@deportes.com`
- **Password**: `user123`
- **Acceso**: Funcionalidades de usuario estándar

## 🔄 Comandos Útiles

### Reiniciar Datos de la Base de Datos
```powershell
npm run seed
```

### Verificar si los Servicios están Corriendo
```powershell
# Verificar MongoDB (puerto 27017)
netstat -ano | findstr :27017

# Verificar Backend (puerto 3002)
netstat -ano | findstr :3002

# Verificar Frontend (puerto 3001)
netstat -ano | findstr :3001
```

### Detener Servicios
```powershell
# Para detener un servicio, encontrar el PID y ejecutar:
taskkill /PID [NUMERO_PID] /F
```

## 📁 Estructura de Terminales Recomendada

Mantén **4 terminales abiertas**:

1. **Terminal 1** - MongoDB:
   ```powershell
   mongod
   ```

2. **Terminal 2** - Backend:
   ```powershell
   cd C:\Users\Usuario\Desktop\transmision-deportiva
   npm start
   ```

3. **Terminal 3** - Frontend:
   ```powershell
   cd C:\Users\Usuario\Desktop\transmision-deportiva\frontend
   serve -s build -l 3001
   ```

4. **Terminal 4** - Comandos generales (compilar, seed, etc.)

## 🔧 Solución de Problemas Comunes

### Error: Puerto en Uso
Si recibes un error de "puerto en uso", ejecuta:
```powershell
# Para el puerto 3001 (frontend)
netstat -ano | findstr :3001
taskkill /PID [NUMERO_PID] /F

# Para el puerto 3002 (backend)
netstat -ano | findstr :3002
taskkill /PID [NUMERO_PID] /F
```

### Error: MongoDB no Conecta
1. Asegúrate de que MongoDB esté ejecutándose:
   ```powershell
   mongod
   ```
2. Si sigue fallando, reinicia el servicio de MongoDB.

### Error: Credenciales Inválidas
Ejecuta el comando de seed para recrear los usuarios:
```powershell
npm run seed
```

### Recompilar Después de Cambios
Si haces cambios en el código:

**Backend**:
```powershell
npm run build
# Luego reinicia: npm start
```

**Frontend**:
```powershell
cd frontend
npm run build
# Luego reinicia: serve -s build -l 3001
```

## 🌐 URLs de la Aplicación

- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3002
- **Panel Admin**: http://localhost:3001/admin (solo para administradores)

## 📊 Funcionalidades Disponibles

- ✅ Sistema de autenticación (login/registro)
- ✅ Navegación por roles (admin/usuario)
- ✅ Gestión de eventos deportivos
- ✅ Transmisiones en vivo
- ✅ Chat en tiempo real
- ✅ Panel de administración
- ✅ Diseño responsive
- ✅ Imágenes reales de deportes

## 💡 Consejos

- **Siempre inicia MongoDB primero** antes que el backend
- **Mantén las terminales abiertas** mientras uses la aplicación
- **Usa el seed** cuando quieras datos frescos de prueba
- **Revisa los logs** en las terminales si algo no funciona
- **Las imágenes son de Unsplash** y se cargan automáticamente

¡Disfruta tu plataforma de transmisión deportiva! 🏆⚽🏀🎾
