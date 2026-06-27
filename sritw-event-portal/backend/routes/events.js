// ============================================================
// Events Routes - CRUD operations for events
// ============================================================

const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const authMiddleware = require('../middleware/auth');

// ─── GET /api/events ─────────────────────────────────────────
// Get all active events (public)
router.get('/', async (req, res) => {
  try {
    const { category, search, upcoming } = req.query;

    let filter = { isActive: true };

    // Filter by category
    if (category && category !== 'All') {
      filter.category = category;
    }

    // Filter only upcoming events
    if (upcoming === 'true') {
      filter.date = { $gte: new Date() };
    }

    let events = await Event.find(filter).sort({ date: 1 });

    // Search by title or description
    if (search) {
      const searchLower = search.toLowerCase();
      events = events.filter(e =>
        e.title.toLowerCase().includes(searchLower) ||
        e.description.toLowerCase().includes(searchLower) ||
        e.venue.toLowerCase().includes(searchLower)
      );
    }

    // Add registration count to each event
    const eventsWithCount = await Promise.all(
      events.map(async (event) => {
        const count = await Registration.countDocuments({ eventId: event._id });
        return { ...event.toJSON(), registrationCount: count };
      })
    );

    res.json({ success: true, events: eventsWithCount });

  } catch (err) {
    console.error('Get events error:', err);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// ─── GET /api/events/:id ──────────────────────────────────────
// Get single event by ID (public)
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const registrationCount = await Registration.countDocuments({ eventId: event._id });

    res.json({
      success: true,
      event: { ...event.toJSON(), registrationCount }
    });

  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// ─── POST /api/events ─────────────────────────────────────────
// Create new event (Admin only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      title, description, date, time, venue,
      category, imageUrl, registrationDeadline,
      maxParticipants, organizer, tags
    } = req.body;

    // Validate required fields
    if (!title || !description || !date || !venue || !registrationDeadline) {
      return res.status(400).json({ error: 'Please fill all required fields' });
    }

    const event = new Event({
      title, description, date, time, venue,
      category, imageUrl, registrationDeadline,
      maxParticipants, organizer,
      tags: tags ? tags.split(',').map(t => t.trim()) : []
    });

    await event.save();

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      event
    });

  } catch (err) {
    console.error('Create event error:', err);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// ─── PUT /api/events/:id ──────────────────────────────────────
// Update event (Admin only)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({ success: true, message: 'Event updated successfully', event });

  } catch (err) {
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// ─── DELETE /api/events/:id ───────────────────────────────────
// Delete event (Admin only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Also delete all registrations for this event
    await Registration.deleteMany({ eventId: req.params.id });

    res.json({ success: true, message: 'Event and all registrations deleted' });

  } catch (err) {
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

// ─── GET /api/events/admin/all ────────────────────────────────
// Get ALL events including inactive (Admin only)
router.get('/admin/all', authMiddleware, async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    const eventsWithCount = await Promise.all(
      events.map(async (event) => {
        const count = await Registration.countDocuments({ eventId: event._id });
        return { ...event.toJSON(), registrationCount: count };
      })
    );
    res.json({ success: true, events: eventsWithCount });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

module.exports = router;
