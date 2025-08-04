import { body } from 'express-validator';

// Validaciones para autenticación
export const validateRegister = [
  body('email')
    .isEmail()
    .withMessage('Debe ser un email válido')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('La contraseña debe contener al menos una letra minúscula, una mayúscula y un número'),
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El nombre solo puede contener letras y espacios')
];

export const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Debe ser un email válido')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('La contraseña es requerida')
];

export const validateUpdateProfile = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El nombre solo puede contener letras y espacios'),
  body('preferences.favoriteTeams')
    .optional()
    .isArray()
    .withMessage('Los equipos favoritos deben ser un array'),
  body('preferences.favoriteCategories')
    .optional()
    .isArray()
    .withMessage('Las categorías favoritas deben ser un array'),
  body('preferences.favoriteCategories.*')
    .optional()
    .isIn(['futbol', 'basquet', 'tenis', 'otro'])
    .withMessage('Categoría inválida')
];

// Validaciones para eventos
export const validateCreateEvent = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('El título debe tener entre 3 y 100 caracteres'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('La descripción debe tener entre 10 y 500 caracteres'),
  body('category')
    .isIn(['futbol', 'basquet', 'tenis', 'otro'])
    .withMessage('La categoría debe ser: futbol, basquet, tenis u otro'),
  body('teams.home')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El equipo local debe tener entre 2 y 50 caracteres'),
  body('teams.away')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El equipo visitante debe tener entre 2 y 50 caracteres'),
  body('startDate')
    .isISO8601()
    .withMessage('Fecha de inicio inválida')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('La fecha de inicio debe ser futura');
      }
      return true;
    }),
  body('endDate')
    .isISO8601()
    .withMessage('Fecha de fin inválida')
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.startDate)) {
        throw new Error('La fecha de fin debe ser posterior a la fecha de inicio');
      }
      return true;
    }),
  body('streamUrl')
    .optional()
    .isURL()
    .withMessage('La URL del stream debe ser válida'),
  body('thumbnail')
    .optional()
    .isURL()
    .withMessage('La URL de la imagen debe ser válida')
];

export const validateUpdateEvent = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('El título debe tener entre 3 y 100 caracteres'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('La descripción debe tener entre 10 y 500 caracteres'),
  body('category')
    .optional()
    .isIn(['futbol', 'basquet', 'tenis', 'otro'])
    .withMessage('La categoría debe ser: futbol, basquet, tenis u otro'),
  body('teams.home')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El equipo local debe tener entre 2 y 50 caracteres'),
  body('teams.away')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El equipo visitante debe tener entre 2 y 50 caracteres'),
  body('startDate')
    .optional()
    .isISO8601()
    .withMessage('Fecha de inicio inválida'),
  body('endDate')
    .optional()
    .isISO8601()
    .withMessage('Fecha de fin inválida'),
  body('streamUrl')
    .optional()
    .isURL()
    .withMessage('La URL del stream debe ser válida'),
  body('thumbnail')
    .optional()
    .isURL()
    .withMessage('La URL de la imagen debe ser válida')
];

export const validateStreamUrl = [
  body('streamUrl')
    .isURL()
    .withMessage('La URL del stream debe ser válida')
];
