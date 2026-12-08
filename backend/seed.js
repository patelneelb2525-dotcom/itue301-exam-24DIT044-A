require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (!(await Hub.countDocuments())) {
    await Hub.insertMany([
      { name: 'Vadodara Central Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
      { name: 'Ahmedabad Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
      { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: false }
    ]);
    console.log('Hubs seeded');
  }
  if (!(await Customer.findOne({ email: 'agent@swiftparcel.com' }))) {
    await Customer.create({ name: 'Agent One', email: 'agent@swiftparcel.com', password: await bcrypt.hash('agent123', 10), role: 'agent' });
    console.log('Agent created: agent@swiftparcel.com / agent123');
  }
  await mongoose.disconnect();
})();
