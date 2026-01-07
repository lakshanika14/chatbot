const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  faculty_id: {
    type: String,
    required: true
  },
  action: {
    type: String,
    required: true,
    enum: ['mark_occupied', 'mark_free', 'query', 'extend_time', 'login', 'logout']
  },
  room_number: String,
  details: String,
  ip_address: String,
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('AuditLog', auditLogSchema);