const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('./models/User');

dotenv.config({ path: require('path').join(__dirname, '../.env') });

async function seedAdmin() {
  await mongoose.connect(process.env.MONGO_URI);

  // Remove any old admin accounts
  await User.deleteMany({ role: 'admin' });

  await User.create({
    name: 'Admin',
    email: 'mindbuddy15@gmail.com',
    password: '123456',
    role: 'admin',
  });

  console.log('Admin user created: mindbuddy15@gmail.com / 123456');
  process.exit(0);
}

seedAdmin().catch((err) => { console.error(err); process.exit(1); });
