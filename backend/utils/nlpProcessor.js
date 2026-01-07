// Simple NLP Intent Detection System
// This identifies what the user wants to do from their message

const intentPatterns = {
  // Check room status
  check_status: [
    /is\s+room\s+(\w+)\s+(free|available|occupied)/i,
    /check\s+(room\s+)?(\w+)/i,
    /status\s+of\s+(room\s+)?(\w+)/i,
    /(\w+)\s+(free|available|busy|occupied)/i,
    /room\s+(\w+)\s+status/i
  ],
  
  // Occupy room
  occupy_room: [
    /occupy\s+(room\s+)?(\w+)(\s+till\s+|\s+until\s+|\s+for\s+)?(.+)?/i,
    /mark\s+(room\s+)?(\w+)\s+(occupied|busy)(\s+till\s+|\s+until\s+)?(.+)?/i,
    /using\s+(room\s+)?(\w+)(\s+till\s+|\s+until\s+)?(.+)?/i,
    /book\s+(room\s+)?(\w+)(\s+till\s+|\s+until\s+)?(.+)?/i,
    /i('m|\s+am)\s+(in|using)\s+(room\s+)?(\w+)(\s+till\s+|\s+until\s+)?(.+)?/i
  ],
  
  // Release room
  release_room: [
    /release\s+(room\s+)?(\w+)/i,
    /free\s+(room\s+)?(\w+)/i,
    /done\s+with\s+(room\s+)?(\w+)/i,
    /leaving\s+(room\s+)?(\w+)/i,
    /i('m|\s+am)\s+done/i
  ],
  
  // Find available rooms
  find_available: [
    /which\s+rooms?\s+(are|is)\s+(free|available)/i,
    /show\s+(me\s+)?(free|available)\s+rooms?/i,
    /list\s+(all\s+)?(free|available)\s+rooms?/i,
    /any\s+(free|available)\s+rooms?/i,
    /find\s+(me\s+)?(a\s+)?room/i,
    /available\s+rooms?/i
  ],
  
  // My bookings
  my_bookings: [
    /my\s+(bookings?|rooms?)/i,
    /what\s+rooms?\s+(am\s+i|i('m|\s+am))\s+using/i,
    /show\s+my\s+(bookings?|rooms?)/i,
    /rooms?\s+i('m|\s+am)\s+using/i
  ],
  
  // Extend time
  extend_time: [
    /extend\s+(room\s+)?(\w+)(\s+till\s+|\s+until\s+|\s+by\s+)?(.+)?/i,
    /need\s+(room\s+)?(\w+)\s+(for\s+)?(.+)?\s+more/i,
    /continue\s+(with\s+)?(room\s+)?(\w+)/i
  ],
  
  // Help/Greeting
  help: [
    /^(hi|hello|hey|help|what can you do)/i,
    /how\s+(to|do|can)/i,
    /commands?/i
  ]
};

// Extract entities (room number, time, purpose)
function extractEntities(message) {
  const entities = {
    room_number: null,
    time: null,
    purpose: null
  };

  // Extract room number (e.g., 401, 502, room 401)
  const roomMatch = message.match(/\b(\d{3,4})\b/);
  if (roomMatch) {
    entities.room_number = roomMatch[1];
  }

  // Extract time expressions
  const timePatterns = [
    /(\d{1,2})\s*(am|pm)/i,
    /(\d{1,2}):(\d{2})\s*(am|pm)/i,
    /till\s+(\d{1,2})\s*(am|pm)?/i,
    /until\s+(\d{1,2})\s*(am|pm)?/i,
    /for\s+(\d+)\s*(hour|hrs?|minute|mins?)/i,
    /(\d+)\s*(hour|hrs?)/i
  ];

  for (const pattern of timePatterns) {
    const match = message.match(pattern);
    if (match) {
      entities.time = match[0];
      break;
    }
  }

  // Extract purpose keywords
  const purposes = ['class', 'placement', 'training', 'seminar', 'lab', 'meeting', 'exam'];
  for (const purpose of purposes) {
    if (message.toLowerCase().includes(purpose)) {
      entities.purpose = purpose.charAt(0).toUpperCase() + purpose.slice(1);
      break;
    }
  }

  return entities;
}

// Parse time expressions to datetime
function parseTimeToDateTime(timeStr) {
  const now = new Date();
  
  // Handle "X hours" or "X hrs"
  const hoursMatch = timeStr.match(/(\d+)\s*(hour|hrs?)/i);
  if (hoursMatch) {
    const hours = parseInt(hoursMatch[1]);
    return new Date(now.getTime() + hours * 60 * 60 * 1000);
  }

  // Handle "X minutes" or "X mins"
  const minutesMatch = timeStr.match(/(\d+)\s*(minute|mins?)/i);
  if (minutesMatch) {
    const minutes = parseInt(minutesMatch[1]);
    return new Date(now.getTime() + minutes * 60 * 1000);
  }

  // Handle "3 PM" or "3:30 PM"
  const timeMatch = timeStr.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);
  if (timeMatch) {
    let hours = parseInt(timeMatch[1]);
    const minutes = timeMatch[2] ? parseInt(timeMatch[2]) : 0;
    const meridiem = timeMatch[3].toLowerCase();

    if (meridiem === 'pm' && hours !== 12) hours += 12;
    if (meridiem === 'am' && hours === 12) hours = 0;

    const targetTime = new Date(now);
    targetTime.setHours(hours, minutes, 0, 0);

    // If time is in the past, set it to tomorrow
    if (targetTime < now) {
      targetTime.setDate(targetTime.getDate() + 1);
    }

    return targetTime;
  }

  // Default: 1 hour from now
  return new Date(now.getTime() + 60 * 60 * 1000);
}

// Main function to process user message
function processMessage(message) {
  let intent = 'unknown';
  let confidence = 0;

  // Try to match intent
  for (const [intentName, patterns] of Object.entries(intentPatterns)) {
    for (const pattern of patterns) {
      if (pattern.test(message)) {
        intent = intentName;
        confidence = 0.9;
        break;
      }
    }
    if (intent !== 'unknown') break;
  }

  // Extract entities
  const entities = extractEntities(message);

  // Parse time if present
  if (entities.time) {
    entities.parsed_time = parseTimeToDateTime(entities.time);
  }

  return {
    intent,
    confidence,
    entities,
    original_message: message
  };
}

module.exports = {
  processMessage,
  parseTimeToDateTime
};