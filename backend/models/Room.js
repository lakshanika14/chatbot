const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  room_number: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  building: {
    type: String,
    default: 'Main Block'
  },
  floor: {
    type: Number,
    required: true
  },
  capacity: {
    type: Number,
    required: true
  },
  room_type: {
    type: String,
    enum: ['classroom', 'lab', 'seminar_hall', 'auditorium'],
    default: 'classroom'
  },
  facilities: [String],
  is_active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Room', roomSchema);