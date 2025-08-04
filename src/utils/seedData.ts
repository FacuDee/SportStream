import User from '../models/User';
import Event from '../models/Event';
import connectDB from '../config/database';
import dotenv from 'dotenv';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();
    
    console.log('🗑️ Limpiando base de datos...');
    await User.deleteMany({});
    await Event.deleteMany({});
    
    console.log('👥 Creando usuarios de prueba...');
    
    // Usuario administrador
    const adminUser = await User.create({
      name: 'Admin Usuario',
      email: 'admin@transmision.com',
      password: 'Admin123',
      role: 'admin'
    });
    
    // Usuario regular
    const regularUser = await User.create({
      name: 'Usuario Regular',
      email: 'usuario@transmision.com',
      password: 'Usuario123',
      role: 'user'
    });
    
    console.log('⚽ Creando eventos de prueba...');
    
    // Eventos de prueba
    const events = [
      {
        title: 'Real Madrid vs Barcelona',
        description: 'El clásico español más esperado del año. Un enfrentamiento épico entre los dos gigantes del fútbol español.',
        category: 'futbol',
        teams: {
          home: 'Real Madrid',
          away: 'FC Barcelona'
        },
        startDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Mañana
        endDate: new Date(Date.now() + 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000), // Mañana + 2 horas
        isLive: false,
        createdBy: adminUser._id
      },
      {
        title: 'Lakers vs Warriors',
        description: 'Partido de NBA entre Los Angeles Lakers y Golden State Warriors.',
        category: 'basquet',
        teams: {
          home: 'Los Angeles Lakers',
          away: 'Golden State Warriors'
        },
        startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Pasado mañana
        endDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000), // Pasado mañana + 3 horas
        isLive: false,
        createdBy: adminUser._id
      },
      {
        title: 'Federer vs Nadal - Live',
        description: 'Partido en vivo entre dos leyendas del tenis.',
        category: 'tenis',
        teams: {
          home: 'Roger Federer',
          away: 'Rafael Nadal'
        },
        startDate: new Date(Date.now() - 60 * 60 * 1000), // Hace 1 hora
        endDate: new Date(Date.now() + 2 * 60 * 60 * 1000), // En 2 horas
        isLive: true,
        streamUrl: 'https://example.com/stream/federer-nadal',
        viewers: 1250,
        maxViewers: 1500,
        createdBy: adminUser._id
      },
      {
        title: 'Argentina vs Brasil',
        description: 'Superclásico sudamericano por las eliminatorias.',
        category: 'futbol',
        teams: {
          home: 'Argentina',
          away: 'Brasil'
        },
        startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // En una semana
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000), // En una semana + 2 horas
        isLive: false,
        createdBy: regularUser._id
      }
    ];
    
    const createdEvents = await Event.insertMany(events);
    
    console.log('✅ Datos de prueba creados exitosamente!');
    console.log(`👥 Usuarios creados: ${await User.countDocuments()}`);
    console.log(`⚽ Eventos creados: ${await Event.countDocuments()}`);
    
    console.log('\n📧 Credenciales de prueba:');
    console.log('Admin: admin@transmision.com / Admin123');
    console.log('Usuario: usuario@transmision.com / Usuario123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al crear datos de prueba:', error);
    process.exit(1);
  }
};

const deleteData = async () => {
  try {
    await connectDB();
    
    console.log('🗑️ Eliminando todos los datos...');
    await User.deleteMany({});
    await Event.deleteMany({});
    
    console.log('✅ Todos los datos han sido eliminados');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al eliminar datos:', error);
    process.exit(1);
  }
};

// Ejecutar según el argumento de línea de comandos
if (process.argv[2] === '-d') {
  deleteData();
} else {
  seedData();
}
