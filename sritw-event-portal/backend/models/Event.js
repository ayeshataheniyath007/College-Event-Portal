// ============================================================
// Event Model - MongoDB Schema for College Events
// ============================================================

const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
    trim: true
  },
  date: {
    type: Date,
    required: [true, 'Event date is required']
  },
  time: {
    type: String,
    default: '10:00 AM'
  },
  venue: {
    type: String,
    required: [true, 'Venue is required'],
    trim: true
  },
  category: {
    type: String,
    enum: ['Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar', 'Hackathon', 'Other'],
    default: 'Other'
  },
  imageUrl: {
    type: String,
    default: '' // URL or base64 image
  },
  registrationDeadline: {
    type: Date,
    required: [true, 'Registration deadline is required']
  },
  maxParticipants: {
    type: Number,
    default: 100
  },
  organizer: {
    type: String,
    default: 'SRITW Department'
  },
  tags: [String],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true // adds createdAt and updatedAt automatically
});

// Virtual field: check if registration is still open
eventSchema.virtual('isRegistrationOpen').get(function () {
  return new Date() < new Date(this.registrationDeadline);
});

// Virtual field: check if event is upcoming
eventSchema.virtual('isUpcoming').get(function () {
  return new Date() < new Date(this.date);
});

// Include virtuals when converting to JSON
eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Event', eventSchema);
