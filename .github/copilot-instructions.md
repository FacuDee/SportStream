<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Plataforma de Transmisión Deportiva - Instrucciones para Copilot

Este es un proyecto de backend para una plataforma de transmisión deportiva construido con Node.js, Express, TypeScript y MongoDB.

## Arquitectura del Proyecto

- **Backend**: Node.js + Express + TypeScript
- **Base de datos**: MongoDB con Mongoose
- **Autenticación**: JWT (JSON Web Tokens)
- **Tiempo real**: Socket.IO para transmisiones en vivo
- **Seguridad**: bcryptjs, helmet, express-rate-limit

## Estructura de Carpetas

- `src/controllers/`: Controladores de la API
- `src/models/`: Modelos de MongoDB/Mongoose
- `src/routes/`: Definición de rutas
- `src/middleware/`: Middleware personalizado
- `src/services/`: Lógica de negocio
- `src/utils/`: Utilidades y helpers

## Funcionalidades Principales

1. **Gestión de Usuarios**: Registro, login, perfiles
2. **Eventos Deportivos**: CRUD de eventos, categorías, equipos
3. **Transmisiones**: Gestión de streams en vivo
4. **Panel Admin**: Administración de contenido

## Convenciones de Código

- Usar TypeScript estricto
- Interfaces para tipos de datos
- Middleware para validación y autenticación
- Manejo centralizado de errores
- Logs estructurados con Morgan
- APIs RESTful con códigos de estado HTTP apropiados

## Seguridad

- Validación de entrada con express-validator
- Rate limiting
- Encriptación de contraseñas con bcryptjs
- Headers de seguridad con helmet
- CORS configurado

Al generar código, seguir estos patrones y convenciones.
