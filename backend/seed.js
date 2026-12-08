require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'General Dentistry & Implants',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Cosmetic Dentistry',
    consultationFee: 1200,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Kapoor',
    specialization: 'Orthodontics',
    consultationFee: 1500,
    isAvailable: true,
  },
  {
    name: 'Dr. Sneha Verma',
    specialization: 'Periodontics & Gum Care',
    consultationFee: 1000,
    isAvailable: false,
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    for (const doc of SEED_DOCTORS) {
      await Doctor.findOneAndUpdate(
        { name: doc.name },
        { $set: doc },
        { upsert: true, new: true, runValidators: true }
      );
    }
    console.log(`Seeded ${SEED_DOCTORS.length} doctors (1 unavailable).`);

    // Seed a doctor account directly in MongoDB (register endpoint always forces patient)
    const doctorPassword = await bcrypt.hash('Doctor@123', 10);
    await User.findOneAndUpdate(
      { email: 'doctor@medislot.com' },
      {
        $set: {
          name: 'Dr. Aarav Mehta',
          email: 'doctor@medislot.com',
          password: doctorPassword,
          phone: '9876543210',
          role: 'doctor',
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    const patientPassword = await bcrypt.hash('Patient@123', 10);
    await User.findOneAndUpdate(
      { email: 'patient@medislot.com' },
      {
        $set: {
          name: 'Smit Patel',
          email: 'patient@medislot.com',
          password: patientPassword,
          phone: '9123456789',
          role: 'patient',
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log('Seeded accounts:');
    console.log('  Doctor : doctor@medislot.com / Doctor@123');
    console.log('  Patient: patient@medislot.com / Patient@123');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
