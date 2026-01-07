const cron = require('node-cron');
const RoomOccupancy = require('../models/RoomOccupancy');

// Auto-release expired rooms every 5 minutes
exports.startCronJobs = () => {
  // Run every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    try {
      const result = await RoomOccupancy.updateMany(
        {
          is_current: true,
          end_time: { $lt: new Date() }
        },
        {
          $set: {
            is_current: false,
            status: 'free',
            actual_end_time: new Date()
          }
        }
      );

      if (result.modifiedCount > 0) {
        console.log(`⏰ Auto-released ${result.modifiedCount} expired room(s)`);
      }
    } catch (error) {
      console.error('❌ Error in cron job:', error);
    }
  });

  console.log('✅ Cron jobs started - Auto-releasing expired rooms every 5 minutes');
};