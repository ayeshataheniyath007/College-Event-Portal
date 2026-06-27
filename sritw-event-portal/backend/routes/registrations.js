// ============================================================
// Registration Routes - Student event registration management
// ============================================================

const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const crypto = require('crypto');
const Registration = require('../models/Registration');
const Event = require('../models/Event');
const authMiddleware = require('../middleware/auth');
const { sendConfirmationEmail } = require('../utils/email');

// ─── POST /api/registrations/register ────────────────────────
// Register a student for an event
router.post('/register', async (req, res) => {
  try {
    const { eventId, studentId, name, branch, year, email, phone } = req.body;

    // Validate required fields
    if (!eventId || !studentId || !name || !branch || !year || !email) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if registration deadline has passed
    if (new Date() > new Date(event.registrationDeadline)) {
      return res.status(400).json({ error: 'Registration deadline has passed' });
    }

    // Check max participants
    const currentCount = await Registration.countDocuments({ eventId });
    if (currentCount >= event.maxParticipants) {
      return res.status(400).json({ error: 'Event is fully booked' });
    }

    // Check for duplicate registration (same student, same event)
    const existing = await Registration.findOne({
      eventId,
      studentId: studentId.toUpperCase()
    });

    if (existing) {
      return res.status(409).json({
        error: 'You have already registered for this event with this Student ID'
      });
    }

    // Generate unique registration token
    const registrationToken = crypto.randomBytes(16).toString('hex');

    // Generate QR code with registration info
    const qrData = JSON.stringify({
      token: registrationToken,
      studentId: studentId.toUpperCase(),
      eventTitle: event.title,
      name,
      date: event.date
    });
    const qrCode = await QRCode.toDataURL(qrData);

    // Save registration
    const registration = new Registration({
      eventId,
      studentId: studentId.toUpperCase(),
      name,
      branch,
      year,
      email: email.toLowerCase(),
      phone,
      qrCode,
      registrationToken
    });

    await registration.save();

    // Send confirmation email (non-blocking)
    sendConfirmationEmail(email, name, event, registrationToken).catch(err =>
      console.log('Email failed (non-critical):', err.message)
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      registration: {
        ...registration.toObject(),
        eventTitle: event.title,
        eventDate: event.date,
        eventVenue: event.venue
      }
    });

  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        error: 'You have already registered for this event'
      });
    }
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// ─── GET /api/registrations/event/:eventId ────────────────────
// Get all registrations for an event (Admin only)
router.get('/event/:eventId', authMiddleware, async (req, res) => {
  try {
    const registrations = await Registration.find({ eventId: req.params.eventId })
      .populate('eventId', 'title date venue')
      .sort({ createdAt: -1 });

    res.json({ success: true, registrations, count: registrations.length });

  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch registrations' });
  }
});

// ─── GET /api/registrations/student/:studentId ───────────────
// Get all events a student has registered for
router.get('/student/:studentId', async (req, res) => {
  try {
    const registrations = await Registration.find({
      studentId: req.params.studentId.toUpperCase()
    }).populate('eventId').sort({ createdAt: -1 });

    res.json({ success: true, registrations });

  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch student registrations' });
  }
});

// ─── GET /api/registrations/csv/:eventId ─────────────────────
// Download participant list as CSV (Admin only)
router.get('/csv/:eventId', authMiddleware, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const registrations = await Registration.find({ eventId: req.params.eventId })
      .sort({ createdAt: 1 });

    // Build CSV manually
    const headers = ['S.No', 'Student ID', 'Name', 'Branch', 'Year', 'Email', 'Phone', 'Registered At'];
    const rows = registrations.map((r, i) => [
      i + 1,
      r.studentId,
      r.name,
      r.branch,
      r.year,
      r.email,
      r.phone || 'N/A',
      new Date(r.createdAt).toLocaleString()
    ]);

    const csvContent = [
      `SRITW College Event Portal - Participant List`,
      `Event: ${event.title}`,
      `Date: ${new Date(event.date).toDateString()}`,
      `Venue: ${event.venue}`,
      `Total Registrations: ${registrations.length}`,
      '',
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition',
      `attachment; filename="registrations_${event.title.replace(/\s+/g, '_')}.csv"`
    );
    res.send(csvContent);

  } catch (err) {
    res.status(500).json({ error: 'Failed to generate CSV' });
  }
});

// ─── DELETE /api/registrations/:id ───────────────────────────
// Cancel a registration (Admin only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const reg = await Registration.findByIdAndDelete(req.params.id);
    if (!reg) {
      return res.status(404).json({ error: 'Registration not found' });
    }
    res.json({ success: true, message: 'Registration cancelled' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete registration' });
  }
});

// ─── GET /api/registrations/stats/overview ───────────────────
// Get overall stats (Admin only)
router.get('/stats/overview', authMiddleware, async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments({ isActive: true });
    const totalRegistrations = await Registration.countDocuments();
    const upcomingEvents = await Event.countDocuments({
      isActive: true,
      date: { $gte: new Date() }
    });

    // Get registrations per event
    const perEvent = await Registration.aggregate([
      { $group: { _id: '$eventId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      success: true,
      stats: { totalEvents, totalRegistrations, upcomingEvents, perEvent }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

module.exports = router;
