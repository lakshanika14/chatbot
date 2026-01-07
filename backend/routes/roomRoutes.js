const express = require('express');
const router = express.Router();
const {
  getAllRooms,
  occupyRoom,
  checkRoomStatus,
  releaseRoom,
  getAvailableRooms,
  extendOccupancy,
  getMyBookings,
  getRoomHistory
} = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Room operations
router.get('/', getAllRooms);
router.get('/available', getAvailableRooms);
router.get('/my-bookings', getMyBookings);
router.get('/:room_number/status', checkRoomStatus);
router.get('/:room_number/history', authorize('admin', 'placement_coordinator'), getRoomHistory);

router.post('/occupy', occupyRoom);
router.post('/release', releaseRoom);
router.put('/extend', extendOccupancy);

module.exports = router;