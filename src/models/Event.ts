import mongoose, { Schema, Document } from 'mongoose';

export interface IEventDocument extends Document {
  title: string;
  description: string;
  category: 'futbol' | 'basquet' | 'tenis' | 'otro';
  teams: {
    home: string;
    away: string;
  };
  startDate: Date;
  endDate: Date;
  isLive: boolean;
  streamUrl?: string;
  thumbnail?: string;
  imageUrl?: string;
  createdBy: mongoose.Types.ObjectId;
  viewers?: number;
  maxViewers?: number;
}

const EventSchema: Schema = new Schema({
  title: {
    type: String,
    required: [true, 'El título es obligatorio'],
    trim: true,
    maxlength: [100, 'El título no puede exceder 100 caracteres']
  },
  description: {
    type: String,
    required: [true, 'La descripción es obligatoria'],
    trim: true,
    maxlength: [500, 'La descripción no puede exceder 500 caracteres']
  },
  category: {
    type: String,
    required: [true, 'La categoría es obligatoria'],
    enum: {
      values: ['futbol', 'basquet', 'tenis', 'otro'],
      message: 'La categoría debe ser: futbol, basquet, tenis u otro'
    }
  },
  teams: {
    home: {
      type: String,
      required: [true, 'El equipo local es obligatorio'],
      trim: true,
      maxlength: [50, 'El nombre del equipo no puede exceder 50 caracteres']
    },
    away: {
      type: String,
      required: [true, 'El equipo visitante es obligatorio'],
      trim: true,
      maxlength: [50, 'El nombre del equipo no puede exceder 50 caracteres']
    }
  },
  startDate: {
    type: Date,
    required: [true, 'La fecha de inicio es obligatoria'],
    validate: {
      validator: function(this: IEventDocument, value: Date) {
        return value > new Date();
      },
      message: 'La fecha de inicio debe ser futura'
    }
  },
  endDate: {
    type: Date,
    required: [true, 'La fecha de fin es obligatoria'],
    validate: {
      validator: function(this: IEventDocument, value: Date) {
        return value > this.startDate;
      },
      message: 'La fecha de fin debe ser posterior a la fecha de inicio'
    }
  },
  isLive: {
    type: Boolean,
    default: false
  },
  streamUrl: {
    type: String,
    validate: {
      validator: function(this: IEventDocument, value: string) {
        if (!value) return true; // opcional
        return /^https?:\/\/.+/.test(value);
      },
      message: 'La URL del stream debe ser válida'
    }
  },
  thumbnail: {
    type: String,
    default: null
  },
  imageUrl: {
    type: String,
    validate: {
      validator: function(this: IEventDocument, value: string) {
        if (!value) return true; // opcional
        return /^https?:\/\/.+/.test(value);
      },
      message: 'La URL de la imagen debe ser válida'
    }
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'El creador es obligatorio']
  },
  viewers: {
    type: Number,
    default: 0,
    min: [0, 'El número de espectadores no puede ser negativo']
  },
  maxViewers: {
    type: Number,
    default: 0,
    min: [0, 'El número máximo de espectadores no puede ser negativo']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices para mejorar performance
EventSchema.index({ category: 1, startDate: 1 });
EventSchema.index({ isLive: 1 });
EventSchema.index({ createdBy: 1 });

// Virtual para duración del evento
EventSchema.virtual('duration').get(function(this: IEventDocument) {
  return this.endDate.getTime() - this.startDate.getTime();
});

// Virtual para estado del evento
EventSchema.virtual('status').get(function(this: IEventDocument) {
  const now = new Date();
  if (this.isLive) return 'live';
  if (now < this.startDate) return 'upcoming';
  if (now > this.endDate) return 'finished';
  return 'in-progress';
});

export default mongoose.model<IEventDocument>('Event', EventSchema);
