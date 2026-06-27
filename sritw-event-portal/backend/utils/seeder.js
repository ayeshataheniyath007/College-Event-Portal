// ============================================================
// Seeder - Populates database with sample data
// Run: node utils/seeder.js
// ============================================================

require('dotenv').config();
const mongoose = require('mongoose');
const Event = require('../models/Event');
const Admin = require('../models/Admin');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/sritw_events';

const sampleEvents = [
  {
    title: 'National Hackathon 2024',
    description: 'A 24-hour coding hackathon where students compete to build innovative solutions for real-world problems. Teams of 2-4 members. Cash prizes worth ₹50,000!',
    date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
    time: '9:00 AM',
    venue: 'CSE Department Lab, Block A',
    category: 'Hackathon',
    imageUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800',
    registrationDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    maxParticipants: 200,
    organizer: 'CSE Department',
    tags: ['coding', 'hackathon', 'prizes']
  },
  {
    title: 'Cultural Fest - Tarangini 2024',
    description: 'Annual cultural extravaganza with dance, music, drama, and art competitions. Celebrate talent, culture and tradition at SRITW\'s biggest cultural event of the year!',
    date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    time: '10:00 AM',
    venue: 'College Auditorium',
    category: 'Cultural',
    imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800',
    registrationDeadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    maxParticipants: 500,
    organizer: 'Student Cultural Committee',
    tags: ['dance', 'music', 'drama', 'cultural']
  },
  {
    title: 'AI & Machine Learning Workshop',
    description: 'Hands-on workshop on Artificial Intelligence and Machine Learning fundamentals. Learn Python, TensorFlow, and build your first ML model. Certificate provided!',
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    time: '2:00 PM',
    venue: 'Seminar Hall, Block B',
    category: 'Workshop',
    imageUrl: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800',
    registrationDeadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    maxParticipants: 60,
    organizer: 'AI & DS Club',
    tags: ['AI', 'ML', 'Python', 'certificate']
  },
  {
    title: 'Sports Meet 2024',
    description: 'Annual inter-branch sports tournament featuring cricket, volleyball, basketball, badminton, and track events. Show your sportsmanship and win trophies!',
    date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    time: '7:00 AM',
    venue: 'College Sports Ground',
    category: 'Sports',
    imageUrl: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800',
    registrationDeadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    maxParticipants: 300,
    organizer: 'Physical Education Department',
    tags: ['sports', 'cricket', 'volleyball', 'basketball']
  },
  {
    title: 'Industry Expert Talk: Cybersecurity',
    description: 'Guest lecture by cybersecurity experts from TCS and Infosys. Topics include ethical hacking, network security, and career opportunities in cybersecurity.',
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    time: '11:00 AM',
    venue: 'Seminar Hall 1',
    category: 'Seminar',
    imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800',
    registrationDeadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    maxParticipants: 150,
    organizer: 'ECE Department',
    tags: ['cybersecurity', 'hacking', 'career']
  },
  {
    title: 'Technical Paper Presentation',
    description: 'Present your research papers on cutting-edge technical topics. Best papers will be published in the college journal. Open to all departments.',
    date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    time: '9:30 AM',
    venue: 'Conference Hall',
    category: 'Technical',
    imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
    registrationDeadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    maxParticipants: 80,
    organizer: 'Research & Development Cell',
    tags: ['research', 'paper', 'publication']
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Event.deleteMany({});
    await Admin.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Insert sample events
    const events = await Event.insertMany(sampleEvents);
    console.log(`✅ Inserted ${events.length} sample events`);

    // Create default admin
    const admin = new Admin({
      email: process.env.ADMIN_EMAIL || 'admin@sritw.ac.in',
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
      name: 'SRITW Admin'
    });
    await admin.save();
    console.log('✅ Admin account created');
    console.log(`   Email: ${admin.email}`);
    console.log(`   Password: ${process.env.ADMIN_PASSWORD || 'Admin@123'}`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('Run the backend server with: npm run dev');

  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seedDatabase();
