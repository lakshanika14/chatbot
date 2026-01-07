/*require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Room = require('../models/Room');
const connectDB = require('../config/database');

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Room.deleteMany({});

    console.log('👥 Creating users...');
    await User.create([
      // In seedDatabase.js
 
     
        faculty_id: 'FAC001',
        name: 'Dr. Kumar',
        email: 'kumar@college.edu',
        phone: '+91-9876543210',
        department: 'CSE',
        role: 'faculty',
        password: 'password123'
      },
      {
        faculty_id: 'ADMIN001',
        name: 'Admin User',
        email: 'admin@college.edu',
        phone: '+91-9876543213',
        department: 'ADMIN',
        role: 'admin',
        password: 'admin123'
      }
    ]);

    console.log('✅ Created 2 users');

    console.log('🏫 Creating rooms...');
    await Room.create([
      { room_number: '401', floor: 4, capacity: 60, facilities: ['projector', 'AC'] },
      { room_number: '402', floor: 4, capacity: 60, facilities: ['projector'] },
      { room_number: '501', floor: 5, capacity: 40, room_type: 'lab', facilities: ['computers', 'AC'] }
    ]);

    console.log('✅ Created 3 rooms');
    console.log('\n🎉 Database seeded!');
    console.log('📝 Login: FAC001 / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

seedDatabase();*/
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Room = require('../models/Room');
const connectDB = require('../config/database');

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Room.deleteMany({});

    console.log('👥 Creating users...');
    const users = await User.create([
  {
    faculty_id: 'CSE001',
    name: 'Dr. Ramesh Kumar',
    email: 'ramesh.kumar.cse@citchennai.net',
    phone: '+91-9876543210',
    department: 'CSE',
    role: 'faculty',
    password: 'password123'
  },
  {
    faculty_id: 'ECE001',
    name: 'Prof. Priya Sharma',
    email: 'priya.sharma.ece@citchennai.net',
    phone: '+91-9876543211',
    department: 'ECE',
    role: 'faculty',
    password: 'password123'
  },
  {
    faculty_id: 'ADMIN001',
    name: 'Admin User',
    email: 'admin@citchennai.net',
    phone: '+91-9876543213',
    department: 'ADMIN',
    role: 'admin',
    password: 'admin123'
  }
]);

console.log('\n📧 Login Credentials (CIT Email):');
console.log('Faculty 1: ramesh.kumar.cse@citchennai.net / password123');
console.log('Faculty 2: priya.sharma.ece@citchennai.net / password123');
console.log('Admin: admin@citchennai.net / admin123');
    console.log(`✅ Created ${users.length} users`);

    console.log('🏫 Creating rooms...');
    const rooms = await Room.create([
      { room_number: '401', floor: 4, capacity: 60, facilities: ['projector', 'AC'] },
      { room_number: '402', floor: 4, capacity: 60, facilities: ['projector'] },
      { room_number: '501', floor: 5, capacity: 40, room_type: 'lab', facilities: ['computers', 'AC'] }
    ]);

    console.log(`✅ Created ${rooms.length} rooms`);
    
     

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

seedDatabase();
