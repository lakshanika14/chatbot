const Room = require('../models/Room');
const RoomOccupancy = require('../models/RoomOccupancy');
const AuditLog = require('../models/AuditLog');

// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Private
exports.getAllRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ is_active: true });
    
    res.status(200).json({
      success: true,
      count: rooms.length,
      rooms
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error fetching rooms'
    });
  }
};

// @desc    Mark room as occupied
// @route   POST /api/rooms/occupy
// @access  Private
exports.occupyRoom = async (req, res) => {
  try {
    const { room_number, end_time, purpose } = req.body;
    const faculty = req.user;

    // Validate input
    if (!room_number || !end_time) {
      return res.status(400).json({
        success: false,
        error: 'Please provide room number and end time'
      });
    }

    // Check if room exists
    const room = await Room.findOne({ room_number, is_active: true });
    if (!room) {
      return res.status(404).json({
        success: false,
        error: 'Room not found'
      });
    }

    // Check if room is currently occupied
    const currentOccupancy = await RoomOccupancy.findOne({
      room_number,
      is_current: true,
      end_time: { $gt: new Date() }
    });

    if (currentOccupancy) {
      return res.status(400).json({
        success: false,
        error: 'Room is already occupied',
        occupied_by: {
          faculty_name: currentOccupancy.faculty_name,
          department: currentOccupancy.department,
          purpose: currentOccupancy.purpose,
          end_time: currentOccupancy.end_time
        }
      });
    }

    // Parse end time
    const endDateTime = new Date(end_time);
    if (endDateTime <= new Date()) {
      return res.status(400).json({
        success: false,
        error: 'End time must be in the future'
      });
    }

    // Create occupancy record
    const occupancy = await RoomOccupancy.create({
      room_number,
      faculty_id: faculty.faculty_id,
      faculty_name: faculty.name,
      department: faculty.department,
      status: 'occupied',
      purpose: purpose || 'Class',
      start_time: new Date(),
      end_time: endDateTime,
      is_current: true
    });

    // Log action
    await AuditLog.create({
      faculty_id: faculty.faculty_id,
      action: 'mark_occupied',
      room_number,
      details: `Occupied room ${room_number} till ${endDateTime}`,
      ip_address: req.ip
    });

    res.status(201).json({
      success: true,
      message: `Room ${room_number} marked as occupied until ${endDateTime.toLocaleString()}`,
      occupancy: {
        room_number: occupancy.room_number,
        faculty_name: occupancy.faculty_name,
        purpose: occupancy.purpose,
        start_time: occupancy.start_time,
        end_time: occupancy.end_time
      }
    });
  } catch (error) {
    console.error('Occupy room error:', error);
    res.status(500).json({
      success: false,
      error: 'Error occupying room',
      details: error.message
    });
  }
};

// @desc    Check room status
// @route   GET /api/rooms/:room_number/status
// @access  Private
exports.checkRoomStatus = async (req, res) => {
  try {
    const { room_number } = req.params;

    // Check if room exists
    const room = await Room.findOne({ room_number, is_active: true });
    if (!room) {
      return res.status(404).json({
        success: false,
        error: 'Room not found'
      });
    }

    // Check current occupancy
    const occupancy = await RoomOccupancy.findOne({
      room_number,
      is_current: true,
      end_time: { $gt: new Date() }
    });

    // Log query
    await AuditLog.create({
      faculty_id: req.user.faculty_id,
      action: 'query',
      room_number,
      details: `Checked status of room ${room_number}`,
      ip_address: req.ip
    });

    if (occupancy) {
      return res.status(200).json({
        success: true,
        status: 'occupied',
        room: {
          room_number,
          building: room.building,
          floor: room.floor,
          capacity: room.capacity
        },
        occupancy: {
          faculty_name: occupancy.faculty_name,
          department: occupancy.department,
          purpose: occupancy.purpose,
          start_time: occupancy.start_time,
          end_time: occupancy.end_time,
          available_from: occupancy.end_time
        }
      });
    } else {
      return res.status(200).json({
        success: true,
        status: 'free',
        message: `Room ${room_number} is currently available`,
        room: {
          room_number,
          building: room.building,
          floor: room.floor,
          capacity: room.capacity,
          facilities: room.facilities
        }
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error checking room status'
    });
  }
};

// @desc    Release room (mark as free)
// @route   POST /api/rooms/release
// @access  Private
exports.releaseRoom = async (req, res) => {
  try {
    const { room_number } = req.body;
    const faculty = req.user;

    if (!room_number) {
      return res.status(400).json({
        success: false,
        error: 'Please provide room number'
      });
    }

    // Find current occupancy by this faculty
    const occupancy = await RoomOccupancy.findOne({
      room_number,
      faculty_id: faculty.faculty_id,
      is_current: true
    });

    if (!occupancy) {
      return res.status(404).json({
        success: false,
        error: 'You do not have an active booking for this room'
      });
    }

    // Update occupancy
    occupancy.is_current = false;
    occupancy.actual_end_time = new Date();
    occupancy.status = 'free';
    await occupancy.save();

    // Log action
    await AuditLog.create({
      faculty_id: faculty.faculty_id,
      action: 'mark_free',
      room_number,
      details: `Released room ${room_number}`,
      ip_address: req.ip
    });

    res.status(200).json({
      success: true,
      message: `Room ${room_number} has been released and is now available`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error releasing room',
      details: error.message
    });
  }
};

// @desc    Get all available rooms
// @route   GET /api/rooms/available
// @access  Private
exports.getAvailableRooms = async (req, res) => {
  try {
    // Get all active rooms
    const allRooms = await Room.find({ is_active: true });

    // Get currently occupied rooms
    const occupiedRooms = await RoomOccupancy.find({
      is_current: true,
      end_time: { $gt: new Date() }
    });

    const occupiedRoomNumbers = occupiedRooms.map(occ => occ.room_number);

    // Filter available rooms
    const availableRooms = allRooms.filter(
      room => !occupiedRoomNumbers.includes(room.room_number)
    );

    res.status(200).json({
      success: true,
      count: availableRooms.length,
      available_rooms: availableRooms.map(room => ({
        room_number: room.room_number,
        building: room.building,
        floor: room.floor,
        capacity: room.capacity,
        room_type: room.room_type,
        facilities: room.facilities
      }))
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error fetching available rooms'
    });
  }
};

// @desc    Extend room occupancy time
// @route   PUT /api/rooms/extend
// @access  Private
exports.extendOccupancy = async (req, res) => {
  try {
    const { room_number, new_end_time } = req.body;
    const faculty = req.user;

    if (!room_number || !new_end_time) {
      return res.status(400).json({
        success: false,
        error: 'Please provide room number and new end time'
      });
    }

    // Find current occupancy
    const occupancy = await RoomOccupancy.findOne({
      room_number,
      faculty_id: faculty.faculty_id,
      is_current: true
    });

    if (!occupancy) {
      return res.status(404).json({
        success: false,
        error: 'You do not have an active booking for this room'
      });
    }

    const newEndDateTime = new Date(new_end_time);
    if (newEndDateTime <= new Date()) {
      return res.status(400).json({
        success: false,
        error: 'New end time must be in the future'
      });
    }

    // Update end time
    occupancy.end_time = newEndDateTime;
    await occupancy.save();

    // Log action
    await AuditLog.create({
      faculty_id: faculty.faculty_id,
      action: 'extend_time',
      room_number,
      details: `Extended room ${room_number} till ${newEndDateTime}`,
      ip_address: req.ip
    });

    res.status(200).json({
      success: true,
      message: `Room ${room_number} occupancy extended until ${newEndDateTime.toLocaleString()}`,
      new_end_time: newEndDateTime
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error extending occupancy',
      details: error.message
    });
  }
};

// @desc    Get current user's active bookings
// @route   GET /api/rooms/my-bookings
// @access  Private
exports.getMyBookings = async (req, res) => {
  try {
    const faculty = req.user;

    const bookings = await RoomOccupancy.find({
      faculty_id: faculty.faculty_id,
      is_current: true,
      end_time: { $gt: new Date() }
    }).sort({ start_time: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings: bookings.map(booking => ({
        room_number: booking.room_number,
        purpose: booking.purpose,
        start_time: booking.start_time,
        end_time: booking.end_time
      }))
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error fetching bookings'
    });
  }
};

// @desc    Get room occupancy history
// @route   GET /api/rooms/:room_number/history
// @access  Private (Admin only)
exports.getRoomHistory = async (req, res) => {
  try {
    const { room_number } = req.params;

    const history = await RoomOccupancy.find({ room_number })
      .sort({ start_time: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: history.length,
      history
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error fetching room history'
    });
  }
};