const mongoose = require('mongoose');

const roomOccupancySchema = new mongoose.Schema({
  room_number: {
    type: String,
    required: true
  },
  faculty_id: {
    type: String,
    required: true
  },
  faculty_name: {
    type: String,
    required: true
  },
  department: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['occupied', 'free', 'reserved'],
    default: 'occupied'
  },
  purpose: {
    type: String,
    default: 'Class'
  },
  start_time: {
    type: Date,
    default: Date.now
  },
  end_time: {
    type: Date,
    required: true
  },
  actual_end_time: Date,
  is_current: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('RoomOccupancy', roomOccupancySchema);