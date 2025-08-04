import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import Event from '../models/Event';

// Cargar variables de entorno
dotenv.config();

const seedData = async () => {
  try {
    // Conectar a MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/transmision_deportiva');
    console.log('📊 Conectado a MongoDB');

    // Limpiar datos existentes
    await User.deleteMany({});
    await Event.deleteMany({});
    console.log('🧹 Datos existentes eliminados');

    // Crear usuario administrador
    const admin = await User.create({
      name: 'Administrador',
      email: 'admin@deportes.com',
      password: 'admin123',
      role: 'admin'
    });

    // Crear usuario normal
    const normalUser = await User.create({
      name: 'Juan Pérez',
      email: 'juan@deportes.com',
      password: 'user123',
      role: 'user'
    });

    console.log('👥 Usuarios creados');

    // Crear eventos de ejemplo
    const events = [
      {
        title: 'Real Madrid vs Barcelona - El Clásico',
        description: 'El partido más esperado del año entre los dos gigantes del fútbol español.',
        category: 'futbol',
        imageUrl: 'https://images.unsplash.com/photo-1560272564-c83b66b1ad12?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
        teams: {
          home: 'Real Madrid',
          away: 'Barcelona'
        },
        startDate: new Date(Date.now() + 2 * 60 * 60 * 1000), // En 2 horas
        endDate: new Date(Date.now() + 4 * 60 * 60 * 1000), // En 4 horas
        isLive: true,
        streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        viewers: 45230,
        maxViewers: 50000,
        createdBy: {
          _id: admin._id,
          name: admin.name,
          email: admin.email
        }
      },
      {
        title: 'Lakers vs Warriors - NBA Finals',
        description: 'Final épica de la NBA entre dos equipos legendarios.',
        category: 'basquet',
        imageUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
        teams: {
          home: 'Los Angeles Lakers',
          away: 'Golden State Warriors'
        },
        startDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Mañana
        endDate: new Date(Date.now() + 26 * 60 * 60 * 1000),
        isLive: false,
        viewers: 0,
        maxViewers: 30000,
        createdBy: {
          _id: admin._id,
          name: admin.name,
          email: admin.email
        }
      },
      {
        title: 'Djokovic vs Nadal - Roland Garros',
        description: 'Semifinal legendaria en Roland Garros entre dos maestros del tenis.',
        category: 'tenis',
        imageUrl: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
        teams: {
          home: 'Novak Djokovic',
          away: 'Rafael Nadal'
        },
        startDate: new Date(Date.now() + 48 * 60 * 60 * 1000), // En 2 días
        endDate: new Date(Date.now() + 50 * 60 * 60 * 1000),
        isLive: false,
        viewers: 0,
        maxViewers: 20000,
        createdBy: {
          _id: admin._id,
          name: admin.name,
          email: admin.email
        }
      },
      {
        title: 'Argentina vs Brasil - Copa América',
        description: 'Clásico sudamericano en la final de la Copa América.',
        category: 'futbol',
        imageUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
        teams: {
          home: 'Argentina',
          away: 'Brasil'
        },
        startDate: new Date(Date.now() + 30 * 60 * 1000), // En 30 minutos
        endDate: new Date(Date.now() + 2.5 * 60 * 60 * 1000),
        isLive: true,
        streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        viewers: 72580,
        maxViewers: 80000,
        createdBy: {
          _id: admin._id,
          name: admin.name,
          email: admin.email
        }
      },
      {
        title: 'Manchester United vs Liverpool',
        description: 'Derby inglés en Old Trafford.',
        category: 'futbol',
        imageUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
        teams: {
          home: 'Manchester United',
          away: 'Liverpool'
        },
        startDate: new Date(Date.now() + 72 * 60 * 60 * 1000), // En 3 días
        endDate: new Date(Date.now() + 74 * 60 * 60 * 1000),
        isLive: false,
        viewers: 0,
        maxViewers: 40000,
        createdBy: {
          _id: admin._id,
          name: admin.name,
          email: admin.email
        }
      },
      {
        title: 'Boston Celtics vs Miami Heat',
        description: 'Partido crucial de playoffs de la NBA.',
        category: 'basquet',
        imageUrl: 'https://images.unsplash.com/photo-1519861531473-9200262188bf?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
        teams: {
          home: 'Boston Celtics',
          away: 'Miami Heat'
        },
        startDate: new Date(Date.now() + 96 * 60 * 60 * 1000), // En 4 días
        endDate: new Date(Date.now() + 98 * 60 * 60 * 1000),
        isLive: false,
        viewers: 0,
        maxViewers: 25000,
        createdBy: {
          _id: admin._id,
          name: admin.name,
          email: admin.email
        }
      }
    ];

    await Event.insertMany(events);
    console.log('🏆 Eventos creados exitosamente');

    console.log('\n✅ Base de datos inicializada con éxito!');
    console.log('\n👤 Credenciales de acceso:');
    console.log('📧 Admin: admin@deportes.com / admin123');
    console.log('👥 Usuario: juan@deportes.com / user123');
    console.log('\n🚀 Eventos disponibles:', events.length);
    console.log('📺 Eventos en vivo:', events.filter(e => e.isLive).length);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error al inicializar la base de datos:', error);
    process.exit(1);
  }
};

seedData();
