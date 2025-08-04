import { Request, Response } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import User from '../models/User';
import { AuthRequest, ApiResponse } from '../types';
import { createError, asyncHandler } from '../middleware/errorHandler';

// Generar JWT
const generateToken = (id: string, email: string, role: string): string => {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error('JWT_SECRET no está definido');
  }
  
  return jwt.sign({ id, email, role }, jwtSecret, { expiresIn: '7d' });
};

// @desc    Registrar usuario
// @route   POST /api/auth/register
// @access  Public
export const register = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: 'Datos de entrada inválidos',
      errors: errors.array()
    });
    return;
  }

  const { email, password, name } = req.body;

  // Verificar si el usuario ya existe
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(400).json({
      success: false,
      message: 'El usuario ya existe con este email'
    });
    return;
  }

  // Crear usuario
  const user = await User.create({
    email,
    password,
    name
  });

  // Generar token
  const token = generateToken((user._id as any).toString(), user.email, user.role);

  const response: ApiResponse = {
    success: true,
    message: 'Usuario registrado exitosamente',
    data: {
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token
    }
  };

  res.status(201).json(response);
});

// @desc    Iniciar sesión
// @route   POST /api/auth/login
// @access  Public
export const login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: 'Datos de entrada inválidos',
      errors: errors.array()
    });
    return;
  }

  const { email, password } = req.body;

  // Verificar que el usuario existe con la contraseña
  const user = await User.findOne({ email }).select('+password');
  
  if (!user || !user.isActive) {
    res.status(401).json({
      success: false,
      message: 'Credenciales inválidas'
    });
    return;
  }

  // Verificar contraseña
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    res.status(401).json({
      success: false,
      message: 'Credenciales inválidas'
    });
    return;
  }

  // Generar token
  const token = generateToken((user._id as any).toString(), user.email, user.role);

  const response: ApiResponse = {
    success: true,
    message: 'Sesión iniciada exitosamente',
    data: {
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token
    }
  };

  res.status(200).json(response);
});

// @desc    Obtener perfil del usuario
// @route   GET /api/auth/profile
// @access  Private
export const getProfile = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const user = await User.findById(req.user?.id);
  
  if (!user) {
    res.status(404).json({
      success: false,
      message: 'Usuario no encontrado'
    });
    return;
  }

  const response: ApiResponse = {
    success: true,
    message: 'Perfil obtenido exitosamente',
    data: {
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        preferences: user.preferences,
        createdAt: user.createdAt
      }
    }
  };

  res.status(200).json(response);
});

// @desc    Actualizar perfil del usuario
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: 'Datos de entrada inválidos',
      errors: errors.array()
    });
    return;
  }

  const { name, preferences } = req.body;
  
  const user = await User.findByIdAndUpdate(
    req.user?.id,
    { name, preferences },
    { new: true, runValidators: true }
  );

  if (!user) {
    res.status(404).json({
      success: false,
      message: 'Usuario no encontrado'
    });
    return;
  }

  const response: ApiResponse = {
    success: true,
    message: 'Perfil actualizado exitosamente',
    data: { user }
  };

  res.status(200).json(response);
});
