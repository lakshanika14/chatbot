const { processMessage } = require('../utils/nlpProcessor');
const Room = require('../models/Room');
const RoomOccupancy = require('../models/RoomOccupancy');
const AuditLog = require('../models/AuditLog');

// Handler functions (define these FIRST)

async function handleCheckStatus(entities, faculty) {
  if (!entities.room_number) {
    return "Please specify a room number. For example: 'Is room 401 free?'";
  }

  const room = await Room.findOne({ room_number: entities.room_number, is_active: true });
  if (!room) {
    return `Room ${entities.room_number} not found in our system.`;
  }

  const occupancy = await RoomOccupancy.findOne({
    room_number: entities.room_number,
    is_current: true,
    end_time: { $gt: new Date() }
  });

  if (occupancy) {
    const endTime = new Date(occupancy.end_time).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
    return `Room ${entities.room_number} is currently OCCUPIED.\n\n` +
           `👤 Faculty: ${occupancy.faculty_name}\n` +
           `🏢 Department: ${occupancy.department}\n` +
           `📋 Purpose: ${occupancy.purpose}\n` +
           `⏰ Available from: ${endTime}`;
  } else {
    return `Room ${entities.room_number} is currently FREE and available for use! 🎉\n\n` +
           `📍 Building: ${room.building}\n` +
           `📊 Floor: ${room.floor}\n` +
           `👥 Capacity: ${room.capacity} people\n` +
           `✨ Facilities: ${room.facilities.join(', ') || 'Basic'}`;
  }
}

// async function handleOccupyRoom(entities, faculty, ip) {
//   if (!entities.room_number) {
//     return "Please specify which room you want to occupy. For example: 'Mark room 401 occupied till 3 PM'";
//   }

//   const room = await Room.findOne({ room_number: entities.room_number, is_active: true });
//   if (!room) {
//     return `Room ${entities.room_number} not found.`;
//   }

//   const currentOccupancy = await RoomOccupancy.findOne({
//     room_number: entities.room_number,
//     is_current: true,
//     end_time: { $gt: new Date() }
//   });

//   if (currentOccupancy) {
//     return `Sorry, Room ${entities.room_number} is already occupied by ${currentOccupancy.faculty_name} till ${new Date(currentOccupancy.end_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}.`;
//   }

//   const endTime = entities.parsed_time || new Date(Date.now() + 60 * 60 * 1000);

//   await RoomOccupancy.create({
//     room_number: entities.room_number,
//     faculty_id: faculty.faculty_id,
//     faculty_name: faculty.name,
//     department: faculty.department,
//     status: 'occupied',
//     purpose: entities.purpose || 'Class',
//     start_time: new Date(),
//     end_time: endTime,
//     is_current: true
//   });

//   await AuditLog.create({
//     faculty_id: faculty.faculty_id,
//     action: 'mark_occupied',
//     room_number: entities.room_number,
//     details: `Occupied via chatbot`,
//     ip_address: ip
//   });

//   const endTimeStr = endTime.toLocaleTimeString('en-US', { 
//     hour: 'numeric', 
//     minute: '2-digit',
//     hour12: true 
//   });

//   return `✅ Success! Room ${entities.room_number} is now marked as OCCUPIED.\n\n` +
//          `👤 Faculty: ${faculty.name}\n` +
//          `📋 Purpose: ${entities.purpose || 'Class'}\n` +
//          `⏰ Until: ${endTimeStr}\n\n` +
//          `You can release it anytime by saying "Release room ${entities.room_number}"`;
// }
async function handleOccupyRoom(entities, faculty, ip) {
  if (!entities.room_number) {
    return "Please specify which room you want to book. For example: 'Book room 401'";
  }

  // Check if room exists
  const room = await Room.findOne({ room_number: entities.room_number, is_active: true });
  if (!room) {
    return `Room ${entities.room_number} not found.`;
  }

  // Check if already occupied
  const currentOccupancy = await RoomOccupancy.findOne({
    room_number: entities.room_number,
    is_current: true,
    end_time: { $gt: new Date() }
  });

  if (currentOccupancy) {
    return `Sorry, Room ${entities.room_number} is already occupied by ${currentOccupancy.faculty_name} till ${new Date(currentOccupancy.end_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}.`;
  }

  // ✅ NEW: Check if time is missing
  if (!entities.parsed_time && !entities.time) {
    return `Sure! Till what time do you need Room ${entities.room_number}?\n\nExamples:\n• "Till 3 PM"\n• "For 2 hours"\n• "Until 5:30 PM"`;
  }

  // ✅ NEW: Check if purpose is missing (optional, can ask or use default)
  // Uncomment below if you want to ask for purpose too:
  /*
  if (!entities.purpose) {
    return `Great! What's the purpose?\n\nExamples:\n• "Class"\n• "Placement Training"\n• "Seminar"\n• "Lab Session"`;
  }
  */

  // Determine end time
  const endTime = entities.parsed_time || new Date(Date.now() + 60 * 60 * 1000);

  // Create occupancy
  await RoomOccupancy.create({
    room_number: entities.room_number,
    faculty_id: faculty.faculty_id,
    faculty_name: faculty.name,
    department: faculty.department,
    status: 'occupied',
    purpose: entities.purpose || 'Class',
    start_time: new Date(),
    end_time: endTime,
    is_current: true
  });

  // Log action
  await AuditLog.create({
    faculty_id: faculty.faculty_id,
    action: 'mark_occupied',
    room_number: entities.room_number,
    details: `Occupied via chatbot`,
    ip_address: ip
  });

  const endTimeStr = endTime.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  });

  const purposeText = entities.purpose ? `for ${entities.purpose}` : '';

  return `✅ Success! Room ${entities.room_number} is now booked.\n\n` +
         `👤 Faculty: ${faculty.name}\n` +
         `📋 Purpose: ${entities.purpose || 'Class'}\n` +
         `⏰ Until: ${endTimeStr}\n\n` +
         `You can release it anytime by saying "Release room ${entities.room_number}"`;
}
async function handleReleaseRoom(entities, faculty, ip) {
  if (!entities.room_number) {
    const userBookings = await RoomOccupancy.find({
      faculty_id: faculty.faculty_id,
      is_current: true
    });

    if (userBookings.length === 0) {
      return "You don't have any active room bookings.";
    } else if (userBookings.length === 1) {
      entities.room_number = userBookings[0].room_number;
    } else {
      const rooms = userBookings.map(b => b.room_number).join(', ');
      return `You have multiple active bookings (${rooms}). Please specify which room to release. For example: "Release room 401"`;
    }
  }

  const occupancy = await RoomOccupancy.findOne({
    room_number: entities.room_number,
    faculty_id: faculty.faculty_id,
    is_current: true
  });

  if (!occupancy) {
    return `You don't have an active booking for room ${entities.room_number}.`;
  }

  occupancy.is_current = false;
  occupancy.actual_end_time = new Date();
  occupancy.status = 'free';
  await occupancy.save();

  await AuditLog.create({
    faculty_id: faculty.faculty_id,
    action: 'mark_free',
    room_number: entities.room_number,
    details: `Released via chatbot`,
    ip_address: ip
  });

  return `✅ Room ${entities.room_number} has been released and is now available for others! 🎉`;
}

async function handleFindAvailable() {
  const allRooms = await Room.find({ is_active: true });
  const occupiedRooms = await RoomOccupancy.find({
    is_current: true,
    end_time: { $gt: new Date() }
  });

  const occupiedRoomNumbers = occupiedRooms.map(occ => occ.room_number);
  const availableRooms = allRooms.filter(room => !occupiedRoomNumbers.includes(room.room_number));

  if (availableRooms.length === 0) {
    return "Sorry, no rooms are currently available. All rooms are occupied.";
  }

  let response = `📍 ${availableRooms.length} room(s) are currently available:\n\n`;
  
  availableRooms.forEach(room => {
    response += `🏫 Room ${room.room_number} - ${room.building}, Floor ${room.floor}\n`;
    response += `   👥 Capacity: ${room.capacity} | Type: ${room.room_type}\n`;
    if (room.facilities.length > 0) {
      response += `   ✨ ${room.facilities.join(', ')}\n`;
    }
    response += '\n';
  });

  return response;
}

async function handleMyBookings(faculty) {
  const bookings = await RoomOccupancy.find({
    faculty_id: faculty.faculty_id,
    is_current: true,
    end_time: { $gt: new Date() }
  }).sort({ start_time: -1 });

  if (bookings.length === 0) {
    return "You don't have any active room bookings currently.";
  }

  let response = `📅 Your Active Bookings (${bookings.length}):\n\n`;
  
  bookings.forEach(booking => {
    const endTime = new Date(booking.end_time).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
    response += `🏫 Room ${booking.room_number}\n`;
    response += `   📋 Purpose: ${booking.purpose}\n`;
    response += `   ⏰ Until: ${endTime}\n\n`;
  });

  return response;
}

async function handleExtendTime(entities, faculty, ip) {
  if (!entities.room_number) {
    return "Please specify which room you want to extend. For example: 'Extend room 401 by 1 hour'";
  }

  const occupancy = await RoomOccupancy.findOne({
    room_number: entities.room_number,
    faculty_id: faculty.faculty_id,
    is_current: true
  });

  if (!occupancy) {
    return `You don't have an active booking for room ${entities.room_number}.`;
  }

  const newEndTime = entities.parsed_time || new Date(occupancy.end_time.getTime() + 60 * 60 * 1000);

  occupancy.end_time = newEndTime;
  await occupancy.save();

  await AuditLog.create({
    faculty_id: faculty.faculty_id,
    action: 'extend_time',
    room_number: entities.room_number,
    details: `Extended via chatbot`,
    ip_address: ip
  });

  const endTimeStr = newEndTime.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  });

  return `✅ Room ${entities.room_number} booking extended until ${endTimeStr}!`;
}

function handleHelp() {
  return `👋 Hi! I'm your Classroom Management Assistant. Here's what I can help you with:\n\n` +
         `📋 Check Room Status:\n` +
         `   • "Is room 401 free?"\n` +
         `   • "Check room 502"\n\n` +
         `🔒 Occupy a Room:\n` +
         `   • "Mark room 401 occupied till 3 PM"\n` +
         `   • "Using room 502 for 2 hours"\n\n` +
         `🔓 Release a Room:\n` +
         `   • "Release room 401"\n` +
         `   • "Done with room 502"\n\n` +
         `🔍 Find Available Rooms:\n` +
         `   • "Which rooms are free?"\n` +
         `   • "Show available rooms"\n\n` +
         `📅 My Bookings:\n` +
         `   • "My bookings"\n` +
         `   • "What rooms am I using?"\n\n` +
         `⏰ Extend Time:\n` +
         `   • "Extend room 401 by 1 hour"\n` +
         `   • "Need room 502 till 5 PM"\n\n` +
         `Just chat naturally and I'll understand! 😊`;
}

function handleUnknown() {
  return `I'm sorry, I didn't quite understand that. 🤔\n\n` +
         `Try asking things like:\n` +
         `• "Is room 401 free?"\n` +
         `• "Mark room 402 occupied till 3 PM"\n` +
         `• "Which rooms are available?"\n` +
         `• "My bookings"\n\n` +
         `Type "help" to see all commands!`;
}

// Main chatbot controller (NOW define this AFTER the helper functions)
exports.processChatMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const faculty = req.user;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a message'
      });
    }

    const nlpResult = processMessage(message);
    const { intent, entities } = nlpResult;

    console.log('📝 User message:', message);
    console.log('🧠 Detected intent:', intent);
    console.log('📊 Entities:', entities);

    let response;

    switch (intent) {
      case 'check_status':
        response = await handleCheckStatus(entities, faculty);
        break;
      
      case 'occupy_room':
        response = await handleOccupyRoom(entities, faculty, req.ip);
        break;
      
      case 'release_room':
        response = await handleReleaseRoom(entities, faculty, req.ip);
        break;
      
      case 'find_available':
        response = await handleFindAvailable();
        break;
      
      case 'my_bookings':
        response = await handleMyBookings(faculty);
        break;
      
      case 'extend_time':
        response = await handleExtendTime(entities, faculty, req.ip);
        break;
      
      case 'help':
        response = handleHelp();
        break;
      
      default:
        response = handleUnknown();
    }

    res.status(200).json({
      success: true,
      intent,
      response
    });

  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({
      success: false,
      error: 'Error processing message',
      response: "Sorry, I encountered an error. Please try again."
    });
  }
};